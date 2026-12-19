import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import {
  collection,
  doc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  startAfter,
  where,
  type DocumentData,
  type QueryDocumentSnapshot,
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { syncQueue } from '../lib/syncQueue';
import { isPostgresEngine } from '../lib/dbEngine';
import {
  getHasAccessToken,
  getInMemoryAccessToken,
  subscribeAccessTokenPresence,
} from '../lib/postgresApiClient';
import { LEDGER_CHANGED_EVENT, createCoalescedRefresh } from '../utils/autoSync';
import { pgFetchJournalEntries } from '../lib/postgresSyncBridge';
import type { JournalEntry, JournalTombstone } from '../types';
import { generateEntityId } from '../utils/identity';
import {
  JOURNAL_PAGE_SIZE,
  clearLocalJournalCache,
  currentJournalMonthKey,
  decideJournalSave,
  isValidJournalDate,
  journalEntriesEqual,
  journalMonthRange,
  mergeJournalEntries,
  normalizeJournalEntry,
  normalizeJournalTombstone,
  preserveDivergentJournalEntry,
  readLocalJournalDeletedIds,
  readLocalJournalEntries,
  shouldSubscribeJournal,
  sortJournalEntriesLatest,
  validateJournalText,
  writeLocalJournalDeletedIds,
  writeLocalJournalEntries,
} from '../utils/journal';

// [v7.7.0] Daily Notes state + sync.
//
// OPT-IN CONTRACT: when `enabled` is false this hook attaches NO
// Firestore listener, performs NO journal fetch, and writes NO
// journal data; the exposed entry list is empty even though cached
// or cloud entries still exist untouched. Re-enabling reads them
// back. Turning off never deletes anything.
//
// PRIVACY CONTRACT: every cloud path is built from the signed-in
// user's own uid (users/{uid}/journalEntries). There is no wallet
// or workspace input to this hook, by design. Guest entries never
// leave the guest-scoped local cache until an explicit merge.

export type JournalSyncState = 'guest' | 'saved' | 'syncing' | 'failed';
export type JournalNoticeKind =
  | 'conflict-kept-both'
  | 'sync-failed'
  | 'import-skipped-deleted';

export interface JournalImportOutcome {
  added: JournalEntry[];
  skippedTombstoned: string[];
  skippedInvalid: number;
}

export interface JournalBackupSnapshot {
  entries: JournalEntry[];
  complete: boolean;
}

interface UseJournalOptions {
  enabled: boolean;
  uid: string | null;
  isGuest: boolean;
  onNotice?: (kind: JournalNoticeKind, count?: number) => void;
}

interface ScopedEntries {
  scope: string;
  entries: JournalEntry[];
}

function entryFromDoc(snapshot: QueryDocumentSnapshot<DocumentData>): JournalEntry | null {
  return normalizeJournalEntry(snapshot.data());
}

export function useJournal({ enabled, uid, isGuest, onNotice }: UseJournalOptions) {
  const scope = isGuest ? 'guest' : uid || 'signed-out';
  const [scoped, setScoped] = useState<ScopedEntries>({ scope: '', entries: [] });
  const [monthKey, setMonthKey] = useState<string>(() => currentJournalMonthKey());
  const [queueTick, setQueueTick] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [searchedAll, setSearchedAll] = useState(false);
  const [searchingAll, setSearchingAll] = useState(false);

  const entriesRef = useRef<JournalEntry[]>([]);
  const scopeRef = useRef(scope);
  const enabledRef = useRef(enabled);
  const uidRef = useRef(uid);
  const isGuestRef = useRef(isGuest);
  const onNoticeRef = useRef(onNotice);
  const deletedIdsRef = useRef<Set<string>>(new Set());
  // Local edits not yet confirmed by the cloud, keyed by entry id:
  // the revision the edit was based on. Lets a stale cloud snapshot
  // be ignored while a truly divergent cloud edit is preserved.
  const pendingBaseRef = useRef<Map<string, number>>(new Map());
  const cloudKnownRef = useRef<Set<string>>(new Set());
  const listCursorRef = useRef<QueryDocumentSnapshot<DocumentData> | null>(null);
  const listStartedRef = useRef(false);
  const syncFailedNotifiedRef = useRef<Set<string>>(new Set());

  scopeRef.current = scope;
  enabledRef.current = enabled;
  uidRef.current = uid;
  isGuestRef.current = isGuest;
  onNoticeRef.current = onNotice;

  // [v7.7.72] Reactive PG token presence, same fix v7.7.70 gave
  // useCloudListeners: the journal effects used to read the RAM
  // token ONCE, so a token that landed after the Firebase user
  // (slow exchange / late cookie refresh) left notes/plans on the
  // Firestore branch — no PG fetch, no auto-refresh — all session.
  // Presence in the deps re-runs the effects when the token
  // arrives. The latch keeps a transient token null (refresh
  // fail) from bouncing this uid back to Firestore: the PG fetch
  // fails soft on cached entries and recovers on the next pull.
  const hasPgToken = useSyncExternalStore(
    subscribeAccessTokenPresence,
    getHasAccessToken,
    getHasAccessToken,
  );
  const pgBranchLatchRef = useRef<string | null>(null);
  const isPgJournalActive = (ownerUid: string): boolean => {
    if (!isPostgresEngine()) return false;
    if (getInMemoryAccessToken()) pgBranchLatchRef.current = ownerUid;
    return pgBranchLatchRef.current === ownerUid;
  };

  const pendingIds = useCallback((): Set<string> => {
    const ids = new Set<string>();
    for (const item of syncQueue.getQueue()) {
      if (item.entityType === 'journalEntries') ids.add(item.entityId);
    }
    for (const item of syncQueue.getFailedItems()) {
      if (item.entityType === 'journalEntries') ids.add(item.entityId);
    }
    return ids;
  }, []);

  const persistCache = useCallback((entries: JournalEntry[]) => {
    writeLocalJournalEntries(entries, pendingIds());
  }, [pendingIds]);

  const commitEntries = useCallback(
    (next: JournalEntry[], forScope: string = scopeRef.current) => {
      const deleted = deletedIdsRef.current;
      const clean = sortJournalEntriesLatest(
        next.filter((entry) => !deleted.has(entry.id)),
      );
      entriesRef.current = clean;
      setScoped({ scope: forScope, entries: clean });
      persistCache(clean);
      return clean;
    },
    [persistCache],
  );

  const enqueueEntry = useCallback((entry: JournalEntry, baseRevision: number) => {
    const ownerUid = uidRef.current;
    if (!ownerUid || isGuestRef.current) return;
    pendingBaseRef.current.set(entry.id, baseRevision);
    // Exact-shape payload only: rules reject any extra key.
    syncQueue.enqueue('journalEntries', entry.id, 'upsert', ownerUid, {
      id: entry.id,
      userId: ownerUid,
      date: entry.date,
      text: entry.text,
      createdAt: entry.createdAt,
      updatedAt: entry.updatedAt,
      revision: entry.revision,
    });
  }, []);

  // Scope/enable lifecycle: load the scoped cache when enabled;
  // expose nothing and write nothing when disabled. A scope change
  // (account switch / sign-out) drops the previous account's
  // in-memory entries immediately — the render guard below also
  // refuses to expose entries tagged with another scope.
  useEffect(() => {
    deletedIdsRef.current = readLocalJournalDeletedIds();
    listCursorRef.current = null;
    listStartedRef.current = false;
    setHasMore(false);
    setSearchedAll(false);
    if (!enabled) {
      entriesRef.current = [];
      setScoped({ scope, entries: [] });
      return;
    }
    const cached = readLocalJournalEntries().filter(
      (entry) => !deletedIdsRef.current.has(entry.id),
    );
    entriesRef.current = cached;
    setScoped({ scope, entries: cached });
  }, [enabled, scope]);

  // Queue state -> per-entry sync badges + one sync-failed notice
  // per entry (never the note text).
  useEffect(() => {
    if (!enabled) return;
    return syncQueue.subscribe(() => {
      setQueueTick((tick) => tick + 1);
      for (const item of syncQueue.getFailedItems()) {
        if (item.entityType !== 'journalEntries') continue;
        if (syncFailedNotifiedRef.current.has(item.entityId)) continue;
        syncFailedNotifiedRef.current.add(item.entityId);
        onNoticeRef.current?.('sync-failed');
      }
    });
  }, [enabled]);

  // Merge cloud rows into local state with conflict preservation.
  const mergeCloudEntries = useCallback(
    (cloudEntries: JournalEntry[], pruneMonth?: { start: string; end: string }) => {
      if (!enabledRef.current) return;
      const ownerUid = uidRef.current;
      if (!ownerUid || isGuestRef.current) return;
      const byId = new Map<string, JournalEntry>();
      for (const entry of entriesRef.current) byId.set(entry.id, entry);
      const cloudIds = new Set<string>();
      const preserved: JournalEntry[] = [];

      for (const cloud of cloudEntries) {
        if (cloud.userId !== ownerUid) continue;
        if (deletedIdsRef.current.has(cloud.id)) continue;
        cloudIds.add(cloud.id);
        cloudKnownRef.current.add(cloud.id);
        const local = byId.get(cloud.id);
        if (!local) {
          byId.set(cloud.id, cloud);
          continue;
        }
        if (journalEntriesEqual(local, cloud)) {
          pendingBaseRef.current.delete(cloud.id);
          syncFailedNotifiedRef.current.delete(cloud.id);
          byId.set(cloud.id, cloud);
          continue;
        }
        const baseRevision = pendingBaseRef.current.get(cloud.id);
        if (baseRevision !== undefined && cloud.revision <= baseRevision) {
          // Stale cloud copy of an entry we are editing: keep local.
          continue;
        }
        if (baseRevision !== undefined && local.revision > baseRevision) {
          // Both sides moved: keep both, lose nothing.
          const copy = preserveDivergentJournalEntry(local, cloud);
          byId.set(cloud.id, cloud);
          pendingBaseRef.current.delete(cloud.id);
          if (copy) {
            byId.set(copy.id, copy);
            preserved.push(copy);
          }
          continue;
        }
        // No local edit in flight: the cloud copy is newer truth.
        byId.set(cloud.id, cloud);
      }

      if (pruneMonth) {
        // Only entries this device previously saw from the cloud,
        // inside the listened month, and not pending locally may be
        // pruned by absence. Entries outside the month, cache-only
        // entries and pending edits are never pruned here.
        const pending = pendingIds();
        for (const [id, entry] of [...byId.entries()]) {
          if (cloudIds.has(id)) continue;
          if (entry.date < pruneMonth.start || entry.date >= pruneMonth.end) continue;
          if (!cloudKnownRef.current.has(id)) continue;
          if (pending.has(id) || pendingBaseRef.current.has(id)) continue;
          byId.delete(id);
          cloudKnownRef.current.delete(id);
        }
      }

      commitEntries([...byId.values()]);
      for (const copy of preserved) enqueueEntry(copy, 0);
      if (preserved.length > 0) onNoticeRef.current?.('conflict-kept-both', preserved.length);
    },
    [commitEntries, enqueueEntry, pendingIds],
  );

  // Month listener for the Smart Calendar markers/panel.
  useEffect(() => {
    if (!shouldSubscribeJournal(enabled, uid) || isGuest) return;
    const ownerUid = uid as string;
    const range = journalMonthRange(monthKey);
    if (isPgJournalActive(ownerUid)) {
      let cancelled = false;
      const runPgFetch = async () => {
        try {
          const { entries: rows, tombstones: tombstoneIds } = await pgFetchJournalEntries({
            startDate: range.start,
            endDate: range.end,
          });
          if (cancelled || scopeRef.current !== ownerUid || !enabledRef.current) return;
          if (Array.isArray(tombstoneIds) && tombstoneIds.length > 0) {
            let changed = false;
            for (const tid of tombstoneIds) {
              if (!deletedIdsRef.current.has(tid)) {
                deletedIdsRef.current.add(tid);
                changed = true;
              }
              cloudKnownRef.current.delete(tid);
              pendingBaseRef.current.delete(tid);
            }
            if (changed) writeLocalJournalDeletedIds(deletedIdsRef.current);
          }
          mergeCloudEntries(rows, range);
        } catch {
          // Offline / cached entries stay usable.
        }
      };
      // [v7.7.72] Auto-refresh leg: 'ngwe:ledger-changed' is
      // announced by useCloudListeners on every automatic
      // remote-change pull (SSE, light-check, the periodic full
      // pull, focus / visible / online), so a note or plan from
      // another device appears within seconds instead of waiting
      // for manual sync. Single-flight + throttled with a trailing
      // re-run, so an SSE burst coalesces into one month fetch per
      // window and a change landing mid-fetch is never dropped.
      // Pending local edits stay protected inside
      // mergeCloudEntries: a stale cloud copy never overwrites an
      // edit in flight, a truly divergent edit keeps both, and
      // prune-by-absence never touches pending entries.
      const refresher = createCoalescedRefresh(runPgFetch);
      refresher.request();
      const onRefresh = () => { refresher.request(); };
      window.addEventListener('online', onRefresh);
      window.addEventListener('ngwe:pg-sync-request', onRefresh);
      window.addEventListener(LEDGER_CHANGED_EVENT, onRefresh);
      return () => {
        cancelled = true;
        refresher.dispose();
        window.removeEventListener('online', onRefresh);
        window.removeEventListener('ngwe:pg-sync-request', onRefresh);
        window.removeEventListener(LEDGER_CHANGED_EVENT, onRefresh);
      };
    }
    const monthQuery = query(
      collection(db, 'users', ownerUid, 'journalEntries'),
      where('date', '>=', range.start),
      where('date', '<', range.end),
    );
    const unsubscribe = onSnapshot(
      monthQuery,
      (snapshot) => {
        if (scopeRef.current !== ownerUid || !enabledRef.current) return;
        const rows = snapshot.docs
          .map(entryFromDoc)
          .filter((entry): entry is JournalEntry => !!entry);
        mergeCloudEntries(rows, range);
      },
      () => {
        // Listener errors (e.g. rules not deployed yet) fail closed:
        // local entries stay, nothing leaks, nothing is lost.
      },
    );
    return unsubscribe;
    // hasPgToken: a late PG token must re-run this effect and move
    // the journal onto the PG branch [v7.7.72].
  }, [enabled, uid, isGuest, monthKey, mergeCloudEntries, hasPgToken]);

  // Tombstone listener: a delete on another device removes the
  // entry here and blocks any local re-push.
  useEffect(() => {
    if (!shouldSubscribeJournal(enabled, uid) || isGuest) return;
    // PG month fetch carries tombstones too — including when the
    // token arrived late or is transiently null (latch) [v7.7.72].
    if (isPgJournalActive(uid as string)) return;
    const ownerUid = uid as string;
    const unsubscribe = onSnapshot(
      collection(db, 'users', ownerUid, 'journalTombstones'),
      (snapshot) => {
        if (scopeRef.current !== ownerUid || !enabledRef.current) return;
        let changed = false;
        for (const docSnapshot of snapshot.docs) {
          const tombstone = normalizeJournalTombstone(docSnapshot.data());
          if (!tombstone || tombstone.userId !== ownerUid) continue;
          if (!deletedIdsRef.current.has(tombstone.id)) {
            deletedIdsRef.current.add(tombstone.id);
            changed = true;
          }
          cloudKnownRef.current.delete(tombstone.id);
          pendingBaseRef.current.delete(tombstone.id);
        }
        if (changed) {
          writeLocalJournalDeletedIds(deletedIdsRef.current);
          commitEntries(entriesRef.current);
        }
      },
      () => {
        // Fail closed, as above.
      },
    );
    return unsubscribe;
    // hasPgToken: see the month effect — a late token drops this
    // Firestore tombstone listener for the PG fetch [v7.7.72].
  }, [enabled, uid, isGuest, commitEntries, hasPgToken]);

  const loadListPage = useCallback(async () => {
    if (!enabledRef.current || isGuestRef.current || !uidRef.current) return;
    if (loadingMore) return;
    setLoadingMore(true);
    try {
      const ownerUid = uidRef.current;
      if (isPostgresEngine() && getInMemoryAccessToken()) {
        const { entries: rows, tombstones: tombstoneIds } = await pgFetchJournalEntries();
        if (scopeRef.current !== ownerUid || !enabledRef.current) return;
        for (const tid of tombstoneIds || []) {
          deletedIdsRef.current.add(tid);
        }
        listStartedRef.current = true;
        setHasMore(false);
        mergeCloudEntries(rows);
        return;
      }
      const base = collection(db, 'users', ownerUid, 'journalEntries');
      const pageQuery = listCursorRef.current
        ? query(base, orderBy('date', 'desc'), startAfter(listCursorRef.current), limit(JOURNAL_PAGE_SIZE))
        : query(base, orderBy('date', 'desc'), limit(JOURNAL_PAGE_SIZE));
      const snapshot = await getDocs(pageQuery);
      if (scopeRef.current !== ownerUid || !enabledRef.current) return;
      listStartedRef.current = true;
      listCursorRef.current = snapshot.docs[snapshot.docs.length - 1] || listCursorRef.current;
      setHasMore(snapshot.docs.length >= JOURNAL_PAGE_SIZE);
      mergeCloudEntries(
        snapshot.docs.map(entryFromDoc).filter((entry): entry is JournalEntry => !!entry),
      );
    } catch {
      // Offline / rules-not-deployed: cached entries remain usable.
    } finally {
      setLoadingMore(false);
    }
  }, [loadingMore, mergeCloudEntries]);

  const searchAllNotes = useCallback(async () => {
    if (!enabledRef.current || isGuestRef.current || !uidRef.current) return;
    if (searchingAll) return;
    setSearchingAll(true);
    try {
      const ownerUid = uidRef.current;
      if (isPostgresEngine() && getInMemoryAccessToken()) {
        const { entries: rows, tombstones: tombstoneIds } = await pgFetchJournalEntries();
        if (scopeRef.current !== ownerUid || !enabledRef.current) return;
        for (const tid of tombstoneIds || []) {
          deletedIdsRef.current.add(tid);
        }
        mergeCloudEntries(rows);
        setSearchedAll(true);
        setHasMore(false);
        return;
      }
      const snapshot = await getDocs(collection(db, 'users', ownerUid, 'journalEntries'));
      if (scopeRef.current !== ownerUid || !enabledRef.current) return;
      mergeCloudEntries(
        snapshot.docs.map(entryFromDoc).filter((entry): entry is JournalEntry => !!entry),
      );
      setSearchedAll(true);
      setHasMore(false);
    } catch {
      // Keep searching what is loaded; the button stays available.
    } finally {
      setSearchingAll(false);
    }
  }, [searchingAll, mergeCloudEntries]);

  const createEntry = useCallback(
    (
      date: string,
      text: string,
      // [v7.7.57] Deterministic spawn (a repeating plan's next
      // occurrence): the caller names the entry, so tick/untick/
      // re-tick and two devices at once all mean the SAME entry.
      fixed?: { id: string; createdAt: number },
    ): JournalEntry | null => {
      if (!enabledRef.current) return null;
      if (!isValidJournalDate(date) || !validateJournalText(text)) return null;
      if (fixed) {
        // Already here (however it was edited since) or deleted
        // on purpose: never duplicate it, never resurrect it.
        if (deletedIdsRef.current.has(fixed.id)) return null;
        const existing = entriesRef.current.find((e) => e.id === fixed.id);
        if (existing) return existing;
      }
      const now = fixed ? fixed.createdAt : Date.now();
      const entry: JournalEntry = {
        id: fixed ? fixed.id : generateEntityId('journal'),
        userId: isGuestRef.current ? 'guest' : (uidRef.current as string),
        date,
        text,
        createdAt: now,
        updatedAt: now,
        revision: 1,
      };
      if (!entry.userId) return null;
      commitEntries([entry, ...entriesRef.current]);
      enqueueEntry(entry, 0);
      return entry;
    },
    [commitEntries, enqueueEntry],
  );

  const updateEntry = useCallback(
    (
      entryId: string,
      draft: { date: string; text: string },
      baseRevision: number,
      forceReplace = false,
    ): { status: 'saved'; entry: JournalEntry } | { status: 'conflict'; current: JournalEntry } | { status: 'missing' } => {
      if (!enabledRef.current) return { status: 'missing' };
      if (!isValidJournalDate(draft.date) || !validateJournalText(draft.text)) {
        return { status: 'missing' };
      }
      const current = entriesRef.current.find((entry) => entry.id === entryId);
      const decision = decideJournalSave(current, baseRevision, draft, forceReplace);
      if (decision.status !== 'save' || !current) {
        return decision.status === 'conflict'
          ? { status: 'conflict', current: decision.current }
          : { status: 'missing' };
      }
      const updated: JournalEntry = {
        ...current,
        date: draft.date,
        text: draft.text,
        updatedAt: Math.max(Date.now(), current.updatedAt),
        revision: decision.revision,
      };
      commitEntries(entriesRef.current.map((entry) => (entry.id === entryId ? updated : entry)));
      enqueueEntry(updated, current.revision);
      return { status: 'saved', entry: updated };
    },
    [commitEntries, enqueueEntry],
  );

  /** Keep-both from the editor conflict dialog: draft becomes its own entry. */
  const saveDraftAsSeparate = useCallback(
    (date: string, text: string): JournalEntry | null => createEntry(date, text),
    [createEntry],
  );

  const deleteEntry = useCallback(
    (entryId: string) => {
      if (!enabledRef.current) return;
      const existing = entriesRef.current.find((entry) => entry.id === entryId);
      deletedIdsRef.current.add(entryId);
      writeLocalJournalDeletedIds(deletedIdsRef.current);
      pendingBaseRef.current.delete(entryId);
      cloudKnownRef.current.delete(entryId);
      commitEntries(entriesRef.current.filter((entry) => entry.id !== entryId));
      const ownerUid = uidRef.current;
      if (ownerUid && !isGuestRef.current && existing) {
        const tombstone: JournalTombstone = {
          id: entryId,
          userId: ownerUid,
          deletedAt: Date.now(),
        };
        // Tombstone first, then the hard delete. Both queue offline
        // and before rules deploy (fail-closed, no loss).
        syncQueue.enqueue('journalTombstones', entryId, 'upsert', ownerUid, { ...tombstone });
        syncQueue.enqueue('journalEntries', entryId, 'delete', ownerUid);
      }
    },
    [commitEntries],
  );

  const fetchTombstoneIds = useCallback(async (): Promise<Set<string>> => {
    const ids = new Set<string>(deletedIdsRef.current);
    const ownerUid = uidRef.current;
    if (!ownerUid || isGuestRef.current) return ids;
    if (isPostgresEngine() && getInMemoryAccessToken()) {
      try {
        const { tombstones: tombstoneIds } = await pgFetchJournalEntries();
        for (const tid of tombstoneIds || []) ids.add(tid);
      } catch {
        // Local markers still apply.
      }
      return ids;
    }
    try {
      const snapshot = await getDocs(collection(db, 'users', ownerUid, 'journalTombstones'));
      for (const docSnapshot of snapshot.docs) {
        const tombstone = normalizeJournalTombstone(docSnapshot.data());
        if (tombstone && tombstone.userId === ownerUid) ids.add(tombstone.id);
      }
    } catch {
      // Local markers still apply; cloud check retries next import.
    }
    return ids;
  }, []);

  const importEntries = useCallback(
    async (incoming: unknown[]): Promise<JournalImportOutcome> => {
      if (!enabledRef.current) {
        return { added: [], skippedTombstoned: [], skippedInvalid: incoming.length };
      }
      const tombstonedIds = await fetchTombstoneIds();
      const targetUserId = isGuestRef.current ? 'guest' : (uidRef.current as string);
      const result = mergeJournalEntries(entriesRef.current, incoming, {
        targetUserId,
        tombstonedIds,
      });
      commitEntries(result.merged);
      for (const entry of result.added) enqueueEntry(entry, 0);
      if (result.skippedTombstoned.length > 0) {
        onNoticeRef.current?.('import-skipped-deleted', result.skippedTombstoned.length);
      }
      return {
        added: result.added,
        skippedTombstoned: result.skippedTombstoned,
        skippedInvalid: result.skippedInvalid,
      };
    },
    [commitEntries, enqueueEntry, fetchTombstoneIds],
  );

  /**
   * Explicit backup collection (user pressed export / clear-all).
   * Merges state + scoped cache and, when signed in, one explicit
   * owner fetch so cloud-only entries are not missed just because
   * this device has journal off or a capped cache. This is not a
   * listener and never runs on its own.
   */
  const collectForBackup = useCallback(async (): Promise<JournalBackupSnapshot> => {
    const byId = new Map<string, JournalEntry>();
    for (const entry of readLocalJournalEntries()) byId.set(entry.id, entry);
    for (const entry of entriesRef.current) byId.set(entry.id, entry);
    let complete = true;
    const ownerUid = uidRef.current;
    if (ownerUid && !isGuestRef.current) {
      if (isPostgresEngine() && getInMemoryAccessToken()) {
        try {
          const { entries: rows, tombstones: tombstoneIds } = await pgFetchJournalEntries();
          const tombstoned = new Set<string>(tombstoneIds || []);
          for (const entry of rows) {
            if (entry && entry.userId === ownerUid && !tombstoned.has(entry.id)) {
              byId.set(entry.id, entry);
            }
          }
          for (const id of tombstoned) byId.delete(id);
        } catch {
          complete = false;
        }
      } else {
        try {
          const [entriesSnapshot, tombstonesSnapshot] = await Promise.all([
            getDocs(collection(db, 'users', ownerUid, 'journalEntries')),
            getDocs(collection(db, 'users', ownerUid, 'journalTombstones')),
          ]);
          const tombstoned = new Set<string>();
          for (const docSnapshot of tombstonesSnapshot.docs) {
            const tombstone = normalizeJournalTombstone(docSnapshot.data());
            if (tombstone && tombstone.userId === ownerUid) tombstoned.add(tombstone.id);
          }
          for (const docSnapshot of entriesSnapshot.docs) {
            const entry = entryFromDoc(docSnapshot);
            if (entry && entry.userId === ownerUid && !tombstoned.has(entry.id)) {
              byId.set(entry.id, entry);
            }
          }
          for (const id of tombstoned) byId.delete(id);
        } catch {
          complete = false;
        }
      }
    }
    for (const id of deletedIdsRef.current) byId.delete(id);
    return { entries: sortJournalEntriesLatest([...byId.values()]), complete };
  }, []);

  /** Clear-all / purge leg: local cache, markers, queue payloads. */
  const clearLocalJournal = useCallback(() => {
    entriesRef.current = [];
    deletedIdsRef.current = new Set();
    pendingBaseRef.current.clear();
    cloudKnownRef.current.clear();
    listCursorRef.current = null;
    listStartedRef.current = false;
    setScoped({ scope: scopeRef.current, entries: [] });
    setHasMore(false);
    setSearchedAll(false);
    clearLocalJournalCache();
    syncQueue.purgeEntityTypes(
      ['journalEntries', 'journalTombstones'],
      isGuestRef.current ? undefined : uidRef.current || undefined,
    );
  }, []);

  const entries = useMemo<JournalEntry[]>(() => {
    if (!enabled) return [];
    if (scoped.scope !== scope) return [];
    return scoped.entries;
  }, [enabled, scoped, scope]);

  const syncStateById = useMemo<Map<string, JournalSyncState>>(() => {
    void queueTick;
    const states = new Map<string, JournalSyncState>();
    for (const entry of entries) {
      if (isGuest) states.set(entry.id, 'guest');
      else if (syncQueue.isEntityInDeadLetter('journalEntries', entry.id)) states.set(entry.id, 'failed');
      else if (syncQueue.isEntityPending('journalEntries', entry.id)) states.set(entry.id, 'syncing');
      else states.set(entry.id, 'saved');
    }
    return states;
  }, [entries, isGuest, queueTick]);

  return {
    entries,
    monthKey,
    setMonthKey,
    hasMore,
    loadingMore,
    searchedAll,
    searchingAll,
    syncStateById,
    loadListPage,
    searchAllNotes,
    createEntry,
    updateEntry,
    saveDraftAsSeparate,
    deleteEntry,
    importEntries,
    collectForBackup,
    clearLocalJournal,
    listStarted: listStartedRef.current,
  };
}
