import { useState, useEffect, useRef, useSyncExternalStore } from 'react';
import type { Dispatch, SetStateAction, MutableRefObject } from 'react';
import { doc, collection, onSnapshot, getDocs } from 'firebase/firestore';
import {
  db,
  safeSetDoc,
  safeDeleteDoc,
  handleFirestoreError,
  OperationType,
  isQuotaExhausted,
  isEntityKindInFlight,
  inFlightEntityKindList,
} from '../lib/firebase';
import { safeGetItem, safeSetItem } from '../utils/storage';
import { normalizeDebtList, normalizeDebtRecord } from '../utils/debtNormalize';
import { syncQueue } from '../lib/syncQueue';
import { areArraysEqual } from '../utils/syncGuards';
import { detectConflicts } from '../utils/conflictResolver';
import { mergeById, mergeByKey, mergeCategoriesById, pruneConfirmedMissing } from '../utils/mergeById';
import {
  markTxDeleted,
  unmarkTxDeleted,
  isTxDeleted,
  markWalletDeleted,
  isWalletDeleted,
  markVehicleLogDeleted,
  unmarkVehicleLogDeleted,
  isVehicleLogDeleted,
  getTombstonedTxIds,
  setTombstonedTxIds,
  parseTombstoneIds,
  getTombstonedEntityKeys,
  setTombstonedEntityKeys,
  fetchEntityTombstones,
  isEntityTombstoned,
  adoptDeletedCategoryIds,
  adoptDeletedBudgetIds,
  getDeletedCategoryIds,
  getDeletedBudgetIds,
  type VehicleLogKind,
} from '../utils/deletedMarkers';
import type {
  BudgetConfig,
  Category,
  Debt,
  FuelLog,
  PlanType,
  ShopContact,
  Transaction,
  TirePressureLog,
  Vehicle,
  VehicleMaintenance,
  Wallet,
} from '../types';

import { INITIAL_WALLETS } from '../data/initialData';
import {
  SAVINGS_POTS_CHANGED_EVENT,
  SAVINGS_POTS_CLOUD_FIELD,
  SAVINGS_POTS_STORAGE_KEY,
  loadLocalSavingsPots,
} from '../utils/savingsPots';
import { decidePotsSnapshot } from '../utils/userDocSync';
import { flushOfflineMutationsV2, pgHydrateLedgerState, usePgCloud } from '../lib/postgresSyncBridge';
import { dedupeVersionedTransactions, mergeCloudTransaction, repairTransactionAmount } from '../utils/txAmountGuard';
import { partitionLocalVoidCopies, serverVoidedTxIds, localRecordEditedAtMs } from '../utils/voidReconciliation';
import { createLedgerStampGate, dispatchLedgerChanged, installAutoSyncTriggers } from '../utils/autoSync';
import { recordSyncPull } from '../utils/syncPullState';
import { apiFetchLedgerChanges, getHasAccessToken, subscribeAccessTokenPresence } from '../lib/postgresApiClient';
import { connectLedgerEvents } from '../lib/ledgerEvents';

interface UseCloudListenersParams {
  user: { uid: string } | null;
  activeWorkspaceId: string | null | undefined;
  activeTab: string;
  plan: PlanType;
  // Snapshot values (read only at mount-time; used only in initial-empty sync)
  transactions: Transaction[];
  debts: Debt[];
  computedWallets: Wallet[];
  categories: Category[];
  budgets: BudgetConfig[];
  shops: ShopContact[];
  vehicles: Vehicle[];
  fuelLogs: FuelLog[];
  vehicleMaintenance: VehicleMaintenance[];
  tirePressureLogs: TirePressureLog[];
  // Setters
  setTransactions: Dispatch<SetStateAction<Transaction[]>>;
  setWallets: Dispatch<SetStateAction<Wallet[]>>;
  setDebts: Dispatch<SetStateAction<Debt[]>>;
  setCategories: Dispatch<SetStateAction<Category[]>>;
  setBudgets: Dispatch<SetStateAction<BudgetConfig[]>>;
  setShops: Dispatch<SetStateAction<ShopContact[]>>;
  setVehicles: Dispatch<SetStateAction<Vehicle[]>>;
  setFuelLogs: Dispatch<SetStateAction<FuelLog[]>>;
  setVehicleMaintenance: Dispatch<SetStateAction<VehicleMaintenance[]>>;
  setTirePressureLogs: Dispatch<SetStateAction<TirePressureLog[]>>;
  setCloudTxIds: Dispatch<SetStateAction<Set<string>>>;
  // Auth context
  syncDataToCloud: (...args: any[]) => Promise<boolean>;
  // Refs shared with App.tsx (owned there, used here)
  debtLocalWriteRef: MutableRefObject<Map<string, number>>;
  walletsLatestRef: MutableRefObject<Wallet[]>;
}

/**
 * Cloud listeners — extracted from App.tsx (Phase 8 refactor).
 * Subscribes to 10 Firestore collections (staggered by 200ms).
 */
/**
 * Reconcile a local list with a cloud snapshot for vehicles / vehicle logs.
 *
 * The old code only ever *added* cloud docs to the local list, so a log
 * deleted on another device — or a log whose cloud delete had failed —
 * stayed local forever, and its odometer came back with it.
 *
 * Rules:
 * - Cloud docs marked deleted on this device are never re-merged.
 * - A local doc that was previously seen in cloud (confirmed) and is now
 *   missing from a *server* snapshot was deleted elsewhere → drop it.
 * - Local docs never seen in cloud (e.g. guest / offline-created logs)
 *   and docs with a pending sync-queue upsert are always kept, so an
 *   empty or cached snapshot can never wipe unsynced data.
 */
function reconcileCloudList<T extends { id: string }>(
  prevLocal: T[],
  cloudDocs: T[],
  kind: VehicleLogKind | 'vehicles',
  confirmed: Set<string>,
  isFromCache: boolean
): T[] {
  const cloudIds = new Set<string>();
  cloudDocs.forEach((d) => {
    if (d && d.id) {
      cloudIds.add(d.id);
      confirmed.add(d.id);
    }
  });

  const isLogKind = kind !== 'vehicles';
  const filteredCloud = cloudDocs.filter((d) => {
    if (!d || !d.id) return false;
    if (isLogKind && isVehicleLogDeleted(kind as VehicleLogKind, d.id)) return false;
    // [v7.6.101 R4] Composite tombstone vetoes the cloud copy too:
    // a stale device re-uploading a deleted vehicle/log doc must
    // not merge it back (prevLocal was already tombstone-filtered;
    // cloudDocs were not, inside this function).
    if (isEntityTombstoned(kind, d.id)) return false;
    return true;
  });
  // A cloud doc that exists again was re-created — clear any stale marker.
  if (isLogKind) {
    filteredCloud.forEach((d) => unmarkVehicleLogDeleted(kind as VehicleLogKind, d.id));
  }

  const map = new Map<string, T>();
  prevLocal.forEach((item) => {
    if (!item || !item.id) return;
    if (isEntityTombstoned(kind, item.id)) return; // [v7.6.101 A-D2]
    const inCloud = cloudIds.has(item.id);
    const wasConfirmed = confirmed.has(item.id) && !inCloud;
    const pending = syncQueue.isEntityPending(kind as any, item.id);
    if (inCloud || !wasConfirmed || pending) {
      map.set(item.id, item);
    } else if (!isFromCache && isLogKind) {
      // Confirmed before, gone from the server snapshot → deleted elsewhere.
      markVehicleLogDeleted(kind as VehicleLogKind, item.id);
    }
    // Otherwise (confirmed + missing from a cached snapshot): keep it by
    // *not* dropping — handled by the `!wasConfirmed` check above only
    // when it was never confirmed; for a cached snapshot we must not drop
    // confirmed docs, so re-add them here.
    if (!inCloud && wasConfirmed && isFromCache) {
      map.set(item.id, item);
    }
  });
  filteredCloud.forEach((d) => {
    if (d && d.id) map.set(d.id, { ...map.get(d.id), ...d } as T);
  });
  return Array.from(map.values());
}

export function useCloudListeners({
  user,
  activeWorkspaceId,
  activeTab,
  plan,
  transactions,
  debts,
  computedWallets,
  categories,
  budgets,
  shops,
  vehicles,
  fuelLogs,
  vehicleMaintenance,
  tirePressureLogs,
  setTransactions,
  setWallets,
  setDebts,
  setCategories,
  setBudgets,
  setShops,
  setVehicles,
  setFuelLogs,
  setVehicleMaintenance,
  setTirePressureLogs,
  setCloudTxIds,
  syncDataToCloud,
  debtLocalWriteRef,
  walletsLatestRef,
}: UseCloudListenersParams) {
  // NOTE: isCloudLoaded, hasInitialSyncedRef, isRemoteUpdateRef are declared
  //       inside the extracted block (below). Only walletPushRequestedRef
  //       lived outside the block in App.tsx — declare it here.
  const walletPushRequestedRef = useRef<Set<string>>(new Set());

  // Live Real-Time Firestore Synchronization for personal / active workspace
  const [isCloudLoaded, setIsCloudLoaded] = useState(false);
  const hasInitialSyncedRef = useRef(false);
  const isRemoteUpdateRef = useRef(false);
  // Ids ever seen in a cloud snapshot, per collection — used by
  // reconcileCloudList to tell "deleted elsewhere" apart from
  // "never synced yet" (guest / offline logs must never be dropped).
  const confirmedIdsRef = useRef<Record<string, Set<string>>>({
    vehicles: new Set<string>(),
    fuelLogs: new Set<string>(),
    vehicleMaintenance: new Set<string>(),
    tirePressureLogs: new Set<string>(),
    // [v7.6.56] Same confirmed-ids idea for the five collections
    // below, which never pruned at all (F7) — wallets, debts,
    // categories, budgets and shops deleted on another client came
    // back after a reload.
    wallets: new Set<string>(),
    debts: new Set<string>(),
    categories: new Set<string>(),
    budgets: new Set<string>(),
    shops: new Set<string>(),
  });
  // [v7.5.56 C] Personal-transactions listener must NOT drop
  // shared-only transactions (finding 6). Same confirmed-ids idea as
  // reconcileCloudList, plus a separate shared set unioned into the
  // rebuild below: a tx is dropped only when it was confirmed in a
  // SERVER personal snapshot before and is now missing from one.
  const confirmedTxIdsRef = useRef<Set<string>>(new Set<string>());
  const sharedTxsRef = useRef<Map<string, Transaction>>(new Map());
  // The snapshot callback closes over mount-time props — keep a fresh
  // wallet list for the shared-wallet check (same pattern as App's
  // walletsLatestRef).
  const computedWalletsRef = useRef<Wallet[]>(computedWallets);
  computedWalletsRef.current = computedWallets;
  // [v7.0.5] Vehicle listeners are always active — lazy gate removed.
  // Previously, vehicles only loaded when user visited the Vehicles tab,
  // which broke fuel/service entry forms that need the vehicle list upfront.
  void activeTab; // keep API param used
  // [v7.7.70] Reactive PG token presence: if the Firebase user lands
  // before the PG token (slow exchange / late cookie refresh), the
  // branch effect below re-runs when the token arrives instead of
  // staying on the Firestore branch (no auto-pull) all session.
  const hasPgToken = useSyncExternalStore(
    subscribeAccessTokenPresence,
    getHasAccessToken,
    getHasAccessToken,
  );
  // Latch: once this uid entered the PG branch, a transient token
  // null (refresh fail) must not bounce the session to Firestore —
  // PG hydrate recovers via 401-refresh on the next poll.
  const pgBranchLatchRef = useRef<string | null>(null);

  useEffect(() => {
    hasInitialSyncedRef.current = false;
    confirmedTxIdsRef.current = new Set<string>();
    sharedTxsRef.current = new Map<string, Transaction>();
    walletPushRequestedRef.current = new Set<string>();
    confirmedIdsRef.current = {
      vehicles: new Set<string>(),
      fuelLogs: new Set<string>(),
      vehicleMaintenance: new Set<string>(),
      tirePressureLogs: new Set<string>(),
      wallets: new Set<string>(),
      debts: new Set<string>(),
      categories: new Set<string>(),
      budgets: new Set<string>(),
      shops: new Set<string>(),
    };

    if (!user) {
      setIsCloudLoaded(false);
      return;
    }

    if (usePgCloud()) pgBranchLatchRef.current = user.uid;
    if (usePgCloud() || pgBranchLatchRef.current === user.uid) {
      let cancelled = false;
      const runPgHydrate = async () => {
        // [auto-sync] Entity kinds with queued local work at fetch
        // START: their wholesale setters below are skipped this
        // pass, so a frequent auto-pull can never clobber an edit
        // whose push has not landed yet (transactions already
        // merge per-record and keep pending local copies).
        // [v7.8.1] Busy = queued OR dead-lettered OR an immediate
        // safeSetDoc still in flight — at fetch start or now. The
        // old queue-only check let a stale snapshot wholesale-
        // replace debts (and every other kind) whose write had
        // not landed yet, erasing the just-added record locally.
        const fetchStartedAt = Date.now();
        const pendingAtStart = new Set<string>([
          ...syncQueue.getQueue().map((q) => q.entityType),
          ...syncQueue.getFailedItems().map((q) => q.entityType),
          ...inFlightEntityKindList(),
        ]);
        const kindBusy = (...kinds: string[]) =>
          kinds.some((k) => pendingAtStart.has(k) || syncQueue.hasKindWork(k as any) || isEntityKindInFlight(k));
        try {
          const { state, fromCache } = await pgHydrateLedgerState(user.uid, activeWorkspaceId);
          // [v7.7.70] A cached vault snapshot is NOT server truth:
          // it must never confirm ids, prune previously-confirmed
          // records, or purge void copies — a stale cache treated
          // as truth clobbers newer local/server state. Merge
          // additively only; the next live pull reconciles.
          if (cancelled) return false;
          isRemoteUpdateRef.current = true;
          if (Array.isArray(state.wallets) && state.wallets.length > 0 && !kindBusy('wallets', 'sharedWallets')) {
            setWallets(state.wallets);
          }
          if (Array.isArray(state.transactions)) {
            // [v7.7.23 DATA LOSS] Never replace the local list
            // wholesale: a zeroed/partial cloud copy must not
            // overwrite a good local record, and a local-only
            // record that was never confirmed in the cloud
            // (entered offline, queue still pending) must survive
            // the hydrate. Only a previously-confirmed record now
            // missing from the server counts as deleted elsewhere.
            const cloudTxs = state.transactions.map((tx: any) => repairTransactionAmount(tx));
            const nextIds = new Set(cloudTxs.map((tx: any) => tx.id));
            const previouslyConfirmed = confirmedTxIdsRef.current;
            const repairPushes: any[] = [];
            // [v7.7.67] Server-confirmed void copies: purge the local
            // record and cancel its queued/dead-lettered tasks, even
            // on a cold load where previouslyConfirmed is empty and
            // even while a queue task is pending (that pending task
            // is exactly what kept 209/210 stuck). Absence from the
            // cloud snapshot alone never purges — only an explicit
            // void/tombstone confirmation from the server does.
            const voidedIds = fromCache ? new Set<string>() : serverVoidedTxIds(state);
            let voidPurgeIds: string[] = [];
            setTransactions((prevLocal) => {
              const localById = new Map(prevLocal.filter((tx) => tx && tx.id).map((tx) => [tx.id, tx]));
              const merged = cloudTxs.map((cloudTx: any) => {
                const { tx, needsRepairPush } = mergeCloudTransaction(localById.get(cloudTx.id), cloudTx);
                if (needsRepairPush) repairPushes.push(tx);
                return tx;
              });
              // [v7.8.1] Never purge a dead-lettered record or a
              // local copy edited after this fetch started: the
              // void snapshot is older than that local work, and
              // discardEntity below would destroy its only copy.
              const protectIds = prevLocal
                .filter((tx) => tx && tx.id && (
                  syncQueue.isEntityInDeadLetter('transactions', tx.id)
                  || localRecordEditedAtMs(tx) > fetchStartedAt
                ))
                .map((tx) => tx.id);
              const { purgeIds } = partitionLocalVoidCopies(
                prevLocal.filter((tx) => tx && tx.id),
                nextIds,
                voidedIds,
                protectIds,
              );
              voidPurgeIds = purgeIds;
              const purgeSet = new Set(purgeIds);
              prevLocal.forEach((tx) => {
                if (!tx || !tx.id || nextIds.has(tx.id)) return;
                if (purgeSet.has(tx.id)) return;
                if (isTxDeleted(tx.id) || syncQueue.isDeleteBlocked('transactions', tx.id)) return;
                // [v7.8.1] Dead-lettered = not confirmed-gone:
                // its write was refused, so absence from the
                // snapshot must keep the local copy (recovery
                // requeues it), exactly like a pending write.
                if (!fromCache && previouslyConfirmed.has(tx.id) && !syncQueue.isEntityPending('transactions', tx.id) && !syncQueue.isEntityInDeadLetter('transactions', tx.id)) return;
                merged.push(repairTransactionAmount(tx));
              });
              const sorted = dedupeVersionedTransactions(merged).sort(
                (a: any, b: any) => new Date(b.date || b.createdAt).getTime() - new Date(a.date || a.createdAt).getTime()
              );
              safeSetItem('ngwe_transactions', JSON.stringify(sorted));
              return sorted;
            });
            voidPurgeIds.forEach((id) => syncQueue.discardEntity('transactions', id));
            if (!fromCache) {
              confirmedTxIdsRef.current = nextIds;
              setCloudTxIds(nextIds);
            }
            // Heal zeroed cloud copies from the surviving local money.
            repairPushes.forEach((tx) => {
              syncQueue.enqueue('transactions', tx.id, 'upsert', activeWorkspaceId || user.uid, { ...tx, userId: activeWorkspaceId || user.uid });
            });
          }
          if (Array.isArray(state.debts) && !kindBusy('debts')) setDebts(normalizeDebtList(state.debts));
          if (Array.isArray(state.categories) && state.categories.length > 0 && !kindBusy('categories')) setCategories(state.categories);
          if (Array.isArray(state.budgets) && !kindBusy('budgets')) setBudgets(state.budgets);
          if (Array.isArray(state.shops) && !kindBusy('shops')) setShops(state.shops);
          if (Array.isArray(state.vehicles) && !kindBusy('vehicles')) setVehicles(state.vehicles);
          if (Array.isArray(state.fuelLogs) && !kindBusy('fuelLogs')) setFuelLogs(state.fuelLogs);
          if (Array.isArray(state.vehicleMaintenance) && !kindBusy('vehicleMaintenance')) setVehicleMaintenance(state.vehicleMaintenance);
          if (Array.isArray(state.tirePressureLogs) && !kindBusy('tirePressureLogs')) setTirePressureLogs(state.tirePressureLogs);
          if (Array.isArray(state.savingsPots)) {
            const json = JSON.stringify(state.savingsPots);
            if (safeGetItem(SAVINGS_POTS_STORAGE_KEY) !== json) {
              safeSetItem(SAVINGS_POTS_STORAGE_KEY, json);
              try {
                window.dispatchEvent(new CustomEvent(SAVINGS_POTS_CHANGED_EVENT));
              } catch {}
            }
            if (typeof window !== 'undefined') {
              window.dispatchEvent(new CustomEvent('ngwe:pg-savings-hydrated', { detail: state.savingsPots }));
            }
          }
          if (state.accountPrefs && typeof window !== 'undefined') {
            if (Array.isArray(state.accountPrefs.deletedCategoryIds)) {
              const dead = adoptDeletedCategoryIds(
                state.accountPrefs.deletedCategoryIds,
                syncQueue.isEntityPending('deletedCategories', user.uid),
              );
              setCategories((prev) => {
                const n = prev.filter((c) => !dead.has(c.id));
                if (n.length !== prev.length) safeSetItem('ngwe_categories', JSON.stringify(n));
                return n;
              });
            }
            if (Array.isArray(state.accountPrefs.deletedBudgetIds)) {
              const dead = adoptDeletedBudgetIds(
                state.accountPrefs.deletedBudgetIds,
                syncQueue.isEntityPending('deletedBudgets', user.uid),
              );
              setBudgets((prev) => {
                const n = prev.filter((b) => !dead.has(b.categoryId));
                if (n.length !== prev.length) safeSetItem('ngwe_budgets', JSON.stringify(n));
                return n;
              });
            }
            window.dispatchEvent(
              new CustomEvent('ngwe:pg-account-prefs-hydrated', { detail: state.accountPrefs }),
            );
          }
          setIsCloudLoaded(true);
          // [v7.7.92] Honest pull state for the sync drawer, and the
          // stamp gate's verdict: only LIVE Cloud data counts as a
          // successful hydrate — a cached snapshot must never
          // advance the change stamp or pose as fresh.
          recordSyncPull({ ok: !fromCache, fromCache });
          return !fromCache;
        } catch (err) {
          // [v7.7.90] Never silent: a failed pull looked exactly like
          // "no new records" on the other device. Surface it (App
          // toasts once per burst) and let the poll/SSE retry.
          console.warn('[useCloudListeners] PG hydrate failed:', err);
          if (!cancelled) {
            setIsCloudLoaded(true);
            recordSyncPull({ ok: false });
            if (typeof window !== 'undefined') {
              window.dispatchEvent(new CustomEvent('ngwe:pg-hydrate-error', {
                detail: { message: err instanceof Error ? err.message : String(err) },
              }));
            }
          }
          return false;
        }
      };

      // [auto-sync] THE missing leg. This branch used to hydrate
      // once at mount, then only on 'online' or manual sync — the
      // Firestore onSnapshot realtime pull was lost in the PG
      // migration, so another device's record simply never
      // appeared until the user synced by hand. Now: poll every
      // 15s while visible+online, and push+pull immediately on
      // focus / tab-visible / back-online. Single-flight with a
      // trailing re-run, so a trigger during a slow hydrate is
      // honoured right after it instead of dropped. The push is
      // fired, not awaited — a slow queue must not delay the pull
      // (pending kinds are protected inside runPgHydrate).
      // [v7.7.92] Returns whether the LAST hydrate brought live
      // Cloud data. A call during a slow hydrate queues the
      // trailing re-run and shares its promise, so the stamp gate
      // always judges a pull that STARTED after its change signal.
      let hydratePromise: Promise<boolean> | null = null;
      let hydrateQueued = false;
      const autoSyncNow = (): Promise<boolean> => {
        if (cancelled) return Promise.resolve(false);
        void syncQueue.processQueue();
        if (hydratePromise) { hydrateQueued = true; return hydratePromise; }
        hydratePromise = (async () => {
          let live = false;
          try {
            do {
              hydrateQueued = false;
              live = await runPgHydrate();
            } while (hydrateQueued && !cancelled);
          } finally {
            hydratePromise = null;
          }
          return live;
        })();
        return hydratePromise;
      };
      autoSyncNow();
      const onOnline = () => {
        void flushOfflineMutationsV2(activeWorkspaceId || user.uid).then(() => autoSyncNow());
      };
      // Manual sync needs no ledger-changed announcement: the
      // journal hook already listens for 'ngwe:pg-sync-request'
      // itself. Every AUTOMATIC remote-change pull below announces
      // 'ngwe:ledger-changed' instead [v7.7.72], because the ledger
      // hydrate does not carry journal/planner entries — without
      // the announcement a note from another device waited for
      // manual sync / back-online / remount. The journal side
      // coalesces bursts, so announcing on every trigger is cheap.
      const onSyncReq = () => autoSyncNow();
      // [v7.7.70] Light-check gate for the interval poll: pull the
      // full state only when the server stamp moved. A full pull
      // still runs every 5th interval (stamp does not cover every
      // domain kind) and on focus/visible/online/manual/SSE.
      // [v7.7.92] The stamp advances ONLY after a live pull
      // succeeds (createLedgerStampGate) — a failed or cached
      // hydrate keeps the old stamp, so the next light-check still
      // sees the change instead of losing it until the full pull.
      const stampGate = createLedgerStampGate(() => autoSyncNow());
      let intervalCount = 0;
      const intervalSync = () => {
        if (cancelled) return;
        void syncQueue.processQueue();
        intervalCount++;
        if (!stampGate.current() || intervalCount % 5 === 0) {
          autoSyncNow();
          dispatchLedgerChanged('interval-full');
          return;
        }
        void apiFetchLedgerChanges(stampGate.current())
          .then(({ changed, stamp }) => {
            if (cancelled) return;
            if (changed && !cancelled) dispatchLedgerChanged('light-check');
            void stampGate.onLightCheck({ changed, stamp });
          })
          .catch(() => {
            if (!cancelled) {
              autoSyncNow();
              dispatchLedgerChanged('light-check-failed');
            }
          });
      };
      const uninstallAuto = installAutoSyncTriggers({
        run: (reason) => {
          if (reason === 'online') {
            onOnline();
            dispatchLedgerChanged('online');
          } else if (reason === 'interval') intervalSync();
          else {
            autoSyncNow();
            dispatchLedgerChanged(reason);
          }
        },
      });
      // [v7.7.70] SSE push leg: a mutation on another device pulls
      // within seconds instead of waiting for the poll. Direct
      // pull, no light-check gate (stamp can false-negative).
      // [v7.7.72] The stamp/stream already cover journal entries
      // and their voids — announce, so notes/plans ride the same
      // instant leg as the ledger.
      const disconnectEvents = connectLedgerEvents({
        onChanged: () => {
          autoSyncNow();
          dispatchLedgerChanged('sse');
        },
        onReady: (stamp) => {
          // [v7.7.90] Reconnect gap: mutations during the disconnect
          // produced no event — pull now instead of waiting for the
          // poll. [v7.7.92] The pull goes through the stamp gate on
          // EVERY ready (first connect included: the initial
          // hydrate may have been cached, failed, or raced a change
          // this stamp already covers), and the stamp advances only
          // if that pull was live. The dispatch reason stays
          // 'sse-reconnect' so journal/planner listeners are
          // unchanged.
          if (cancelled) return;
          dispatchLedgerChanged('sse-reconnect');
          void stampGate.onReady(stamp);
        },
      });
      window.addEventListener('ngwe:pg-sync-request', onSyncReq);
      return () => {
        cancelled = true;
        uninstallAuto();
        disconnectEvents();
        window.removeEventListener('ngwe:pg-sync-request', onSyncReq);
      };
    }

    const targetUid = activeWorkspaceId || user.uid;

    const unsubscribers: (() => void)[] = [];
    const timers: NodeJS.Timeout[] = [];

    // 1. Transactions
      timers.push(setTimeout(() => {
        unsubscribers.push(onSnapshot(collection(db, 'users', targetUid, 'transactions'), { includeMetadataChanges: true }, (snap) => {
          isRemoteUpdateRef.current = true;
          const deletedIds: string[] = [];
          snap.docChanges().forEach((change) => {
            if (change.type === 'removed') {
              deletedIds.push(change.doc.id);
              markTxDeleted(change.doc.id);
            }
          });

          const confirmedServerTxIds = new Set<string>();
          const confirmedServerTxs: Transaction[] = [];
          const localPendingTxs: Transaction[] = [];

          let savedConfirmedIds = new Set<string>();
          try {
            const saved = safeGetItem('ngwe_cloud_tx_ids');
            if (saved) savedConfirmedIds = new Set<string>(JSON.parse(saved));
          } catch {}

          snap.forEach((d) => {
            const t = { id: d.id, ...d.data() } as Transaction;
            // [v7.5.56 C] Record every id seen in a SERVER snapshot so
            // the merge below can tell "deleted elsewhere" from "never
            // in the personal collection" (shared-only / unsynced txs).
            if (!snap.metadata.fromCache && t && t.id) confirmedTxIdsRef.current.add(t.id);
            // [v7.0.6 SAFE] remap deprecated custom category on read
            if (t && t.category === 'cat_custom_1789797767607') t.category = 'cat_vehicle';
            if (t && t.id && !deletedIds.includes(t.id) && !isTxDeleted(t.id) && !syncQueue.isDeleteBlocked('transactions', t.id)) {
              const isPendingInQueue = syncQueue.isEntityPending('transactions', t.id);
              const isConfirmed = (!d.metadata.hasPendingWrites || savedConfirmedIds.has(t.id)) && !isPendingInQueue;

              if (isConfirmed) {
                confirmedServerTxIds.add(t.id);
                // [v7.6.52] Never clear the marker while a delete is
                // outstanding: a server sighting that raced an
                // in-flight delete must not resurrect the record.
                if (!syncQueue.isEntityPendingDelete('transactions', t.id) && !syncQueue.isEntityInDeadLetter('transactions', t.id)) {
                  unmarkTxDeleted(t.id);
                }
                confirmedServerTxs.push(t);
              } else {
                localPendingTxs.push(t);
              }
            }
          });

          setCloudTxIds(confirmedServerTxIds);
          safeSetItem('ngwe_cloud_tx_ids', JSON.stringify(Array.from(confirmedServerTxIds)));

          setTransactions((prevLocal) => {
            detectConflicts('transactions', prevLocal, confirmedServerTxs, user?.uid);
            // [v7.5.56 C] Refresh the separate shared set from local
            // state: txs whose wallet is shared live outside the
            // personal collection, so the personal snapshot never
            // contains them — they must be unioned back in, not dropped.
            const sharedWalletIds = new Set<string>();
            computedWalletsRef.current.forEach((w) => {
              if (w.isSharedFromOther || (w.sharedWith?.length || 0) > 0) {
                sharedWalletIds.add(w.id);
                if (w.sharedDocId) {
                  sharedWalletIds.add(w.sharedDocId);
                  sharedWalletIds.add(`shared_${w.sharedDocId}`);
                }
                if (w.originalId) sharedWalletIds.add(w.originalId);
              }
            });
            const prevIds = new Set(prevLocal.map((t) => t.id));
            prevLocal.forEach((t) => {
              if (!t || !t.id) return;
              if (deletedIds.includes(t.id) || isTxDeleted(t.id)) {
                sharedTxsRef.current.delete(t.id);
                return;
              }
              if (sharedWalletIds.has(t.walletId)) sharedTxsRef.current.set(t.id, t);
            });
            // Prune shared-set entries that left local state (deleted
            // elsewhere via the App shared listener) — otherwise the
            // union below would resurrect them.
            Array.from(sharedTxsRef.current.keys()).forEach((sid) => {
              if (!prevIds.has(sid)) sharedTxsRef.current.delete(sid);
            });

            const map = new Map<string, Transaction>();
            confirmedServerTxs.forEach((cloudTx) => {
              if (cloudTx && cloudTx.id && !deletedIds.includes(cloudTx.id)) {
                // [v7.7.23 DATA LOSS] Cloud is authoritative EXCEPT
                // for money: a zeroed/partial cloud copy never
                // overwrites a good local amount/items, and the
                // surviving local money is re-pushed to heal the
                // cloud copy (recovery path).
                const localTx = prevLocal.find(t => t.id === cloudTx.id);
                if (!syncQueue.isEntityPending('transactions', cloudTx.id)) {
                  const { tx, needsRepairPush } = mergeCloudTransaction(localTx, cloudTx);
                  map.set(cloudTx.id, tx as Transaction);
                  if (needsRepairPush) {
                    syncQueue.enqueue('transactions', tx.id, 'upsert', targetUid, { ...tx, userId: targetUid });
                  }
                } else {
                  map.set(cloudTx.id, localTx || repairTransactionAmount(cloudTx));
                }
              }
            });

            localPendingTxs.forEach((t) => {
              if (t && t.id && !map.has(t.id) && !isTxDeleted(t.id) && !deletedIds.includes(t.id)) {
                map.set(t.id, t);
              }
            });

            prevLocal.forEach((t) => {
              if (!t || !t.id) return;
              if (deletedIds.includes(t.id)) return;
              if (isTxDeleted(t.id)) return;
              if (syncQueue.isDeleteBlocked('transactions', t.id)) return;
              if (map.has(t.id)) return;
              const isPendingUpsert = syncQueue
                .getQueue()
                .some((q) => q.entityType === 'transactions' && q.entityId === t.id && q.operation === 'upsert');
              if (isPendingUpsert) {
                map.set(t.id, t);
                return;
              }
              // [v7.5.56 C] Drop a local tx ONLY when it was confirmed
              // in a server snapshot before and is now missing from a
              // server snapshot (deleted elsewhere). A tx never seen in
              // the personal collection — a shared-only tx (finding 6)
              // or an unsynced local tx — is always kept. A cached
              // snapshot never drops anything.
              const wasConfirmed = confirmedTxIdsRef.current.has(t.id);
              const confirmedMissing =
                wasConfirmed && !confirmedServerTxIds.has(t.id) && !snap.metadata.fromCache;
              if (!confirmedMissing) {
                map.set(t.id, t);
              } else if (!(t.walletId && t.walletId.startsWith('shared_'))) {
                // [v7.6.52] The delete elsewhere is confirmed: the
                // local delete task must not retry a delete that
                // already landed. (The REST executor also confirms
                // via 404; this is the listener's copy.)
                syncQueue.remove('transactions', t.id);
                unmarkTxDeleted(t.id);
              }
            });

            // [v7.5.56 C] Union the separate shared set with the
            // personal set (cloud wins on id collision — confirmed txs
            // were already put in the map above).
            sharedTxsRef.current.forEach((t, sid) => {
              if (t && t.id && !map.has(sid) && !isTxDeleted(sid) && !deletedIds.includes(sid) && !syncQueue.isDeleteBlocked('transactions', sid)) {
                map.set(sid, t);
              }
            });

            const merged = Array.from(map.values()).sort(
              (a, b) => new Date(b.date || b.createdAt).getTime() - new Date(a.date || a.createdAt).getTime()
            );
            if (areArraysEqual(prevLocal, merged)) return prevLocal;
            safeSetItem('ngwe_transactions', JSON.stringify(merged));
            return merged;
          });

          if (snap.empty && !isCloudLoaded && !hasInitialSyncedRef.current) {
            hasInitialSyncedRef.current = true;
            const savedTxs = safeGetItem('ngwe_transactions');
            if (savedTxs && savedTxs !== '[]') {
              const ownWallets = computedWallets.filter((w) => !w.isSharedFromOther && !w.id.startsWith('shared_'));
              syncDataToCloud(transactions, debts, ownWallets, categories, budgets, plan, undefined, shops, vehicles, fuelLogs, vehicleMaintenance, tirePressureLogs);
            }
          }
          setIsCloudLoaded(true);
        }, (err) => handleFirestoreError(err, OperationType.LIST, `users/${targetUid}/transactions`)));
      }, 0));

      // [v7.6.52] Tombstone listener: ids deleted on ANY device.
      // Learning a tombstone prunes the local record at once and
      // refreshes the local tombstone cache, so a later push or
      // reconcile on this device cannot resurrect it.
      timers.push(setTimeout(() => {
        unsubscribers.push(onSnapshot(collection(db, 'users', targetUid, 'tombstones'), (snap) => {
          const ids = snap.docs.map((d) => d.id);
          if (ids.length === 0) return;
          // [v7.6.101 A-D2] Composite entity tombstones: update entity cache
          // and prune every matching local list (ghost-after-reload fix).
          const parsed = parseTombstoneIds(ids);
          if (parsed.entityKeys.length) setTombstonedEntityKeys([...new Set([...getTombstonedEntityKeys(), ...parsed.entityKeys])]);
          const prune = (setter:any, type:string, key:string) => { const dead=new Set(parsed.byType[type]||[]); if(!dead.size) return; setter((prev:any[])=>{ const next=prev.filter((x:any)=>x&&!dead.has(x.id)); if(next.length!==prev.length) safeSetItem(key,JSON.stringify(next)); return next; }); };
          prune(setDebts,'debts','ngwe_debts'); prune(setWallets,'wallets','ngwe_wallets'); prune(setShops,'shops','ngwe_shops');
          prune(setVehicles,'vehicles','ngwe_vehicles'); prune(setFuelLogs,'fuelLogs','ngwe_fuel_logs');
          prune(setVehicleMaintenance,'vehicleMaintenance','ngwe_vehicle_maintenance'); prune(setTirePressureLogs,'tirePressureLogs','ngwe_tire_logs');
          (parsed.byType['wallets']||[]).forEach((id)=>markWalletDeleted(id));
          setTombstonedTxIds([...new Set([...getTombstonedTxIds(), ...parsed.txIds])]);
          parsed.txIds.forEach((id) => markTxDeleted(id));
          setTransactions((prev) => {
            const pruned = prev.filter((t) => t && t.id && !parsed.txIds.includes(t.id));
            if (pruned.length !== prev.length) {
              ids.forEach((id) => sharedTxsRef.current.delete(id));
              safeSetItem('ngwe_transactions', JSON.stringify(pruned));
              return pruned;
            }
            return prev;
          });
        }, (err) => handleFirestoreError(err, OperationType.LIST, `users/${targetUid}/tombstones`)));
      }, 0));

      // 2. Wallets
      timers.push(setTimeout(() => {
        unsubscribers.push(onSnapshot(collection(db, 'users', targetUid, 'wallets'), (snap) => {
          isRemoteUpdateRef.current = true;
          const deletedWalletIds: string[] = [];
          snap.docChanges().forEach((change) => {
            if (change.type === 'removed') {
              deletedWalletIds.push(change.doc.id);
              markWalletDeleted(change.doc.id);
            } else if (change.doc.id.startsWith('shared_') || change.doc.data()?.isSharedFromOther) {
              safeDeleteDoc(doc(db, 'users', targetUid, 'wallets', change.doc.id)).catch(() => null);
            }
          });

          // [v7.6.56] Record every server-snapshot id as confirmed
          // and keep the RAW snapshot id set: a sighting proves
          // presence even when the doc is filtered out of the merge.
          const walletSnapshotIds = new Set(snap.docs.map((d) => d.id));
          if (!snap.metadata.fromCache) {
            snap.docs.forEach((d) => { if (d.id) confirmedIdsRef.current.wallets.add(d.id); });
          }
          const isConfirmedMissingWallet = (id: string) => !snap.metadata.fromCache && confirmedIdsRef.current.wallets.has(id) && !walletSnapshotIds.has(id);

          const cloudWallets = snap.docs
            .map((d) => ({ id: d.id, ...d.data() } as Wallet))
            .filter((w) => w && w.id && !w.id.startsWith('shared_') && !w.isSharedFromOther && !deletedWalletIds.includes(w.id) && !syncQueue.isDeleteBlocked('wallets', w.id));

          const unpushedWallets: Wallet[] = [];
          walletsLatestRef.current.forEach((w) => {
            if (w && w.id && !w.isSharedFromOther && !w.id.startsWith('shared_') && !isWalletDeleted(w.id) && !deletedWalletIds.includes(w.id) && !syncQueue.isDeleteBlocked('wallets', w.id)) {
              if (!cloudWallets.some((cw) => cw.id === w.id) && !isConfirmedMissingWallet(w.id)) {
                const pushKey = `${targetUid}:${w.id}`;
                if (!walletPushRequestedRef.current.has(pushKey)) {
                  walletPushRequestedRef.current.add(pushKey);
                  unpushedWallets.push(w);
                }
              }
            }
          });

          if (unpushedWallets.length > 0 && targetUid && !isQuotaExhausted()) {
            // [v7.6.101 A-D5] Fetch server tombstones BEFORE repair-push so a
            // wallet deleted while this device was closed is never re-uploaded.
            fetchEntityTombstones(targetUid).then(() => {
              unpushedWallets.filter((w) => !isEntityTombstoned('wallets', w.id)).forEach((w) => {
                safeSetDoc(doc(db, 'users', targetUid, 'wallets', w.id), { ...w, userId: targetUid }, { merge: true }).then((ok) => { if (!ok) console.warn('[v7.6.101] wallet repair write queued/failed for', w.id); });
              });
            }).catch(()=>{});
          }

          setWallets((prevLocal) => {
            detectConflicts('wallets', prevLocal, cloudWallets, user?.uid);
            // [v7.6.56] Prune wallets deleted elsewhere (reload hole)
            // BEFORE the merge — shared wallets and wallets with
            // outstanding work are never pruned.
            const prunedPrev = pruneConfirmedMissing(prevLocal, walletSnapshotIds, confirmedIdsRef.current.wallets, (w) => w.id, (w) => Boolean(w.isSharedFromOther) || w.id.startsWith('shared_') || syncQueue.isEntityPending('wallets', w.id) || syncQueue.isEntityInDeadLetter('wallets', w.id), snap.metadata.fromCache);
            const merged = mergeById(prunedPrev, cloudWallets);
            const sharedFromOther = prevLocal.filter((w) => (w.isSharedFromOther || w.id.startsWith('shared_')) && !deletedWalletIds.includes(w.id));
            const finalWallets = [...merged, ...sharedFromOther];
            if (finalWallets.length === 0) return INITIAL_WALLETS;
            if (areArraysEqual(prevLocal, finalWallets)) return prevLocal;
            safeSetItem('ngwe_wallets', JSON.stringify(finalWallets));
            return finalWallets;
          });
        }, (err) => handleFirestoreError(err, OperationType.LIST, `users/${targetUid}/wallets`)));
      }, 200));

      // 3. Debts
      timers.push(setTimeout(() => {
        unsubscribers.push(onSnapshot(collection(db, 'users', targetUid, 'debts'), (snap) => {
          isRemoteUpdateRef.current = true;
          // [v7.6.56] Confirmed-ids recording for the prune below.
          const debtSnapshotIds = new Set(snap.docs.map((d) => d.id));
          if (!snap.metadata.fromCache) {
            snap.docs.forEach((d) => { if (d.id) confirmedIdsRef.current.debts.add(d.id); });
          }
          const cloudDebts = snap.docs.map((d) => ({ id: d.id, ...d.data() } as Debt));
          setDebts((prevLocal) => {
            // [v7.6.56] Prune debts deleted elsewhere (reload hole)
            // BEFORE the merge — debts with outstanding work are
            // never pruned.
            const prunedPrev = pruneConfirmedMissing(prevLocal.filter((d)=>!isEntityTombstoned('debts',d.id)), debtSnapshotIds, confirmedIdsRef.current.debts, (d) => d.id, (d) => syncQueue.isEntityPending('debts', d.id) || syncQueue.isEntityInDeadLetter('debts', d.id), snap.metadata.fromCache);
            // [v6.3.3] Skip cloud entries for IDs we just wrote locally (cloud lag protection)
            const now = Date.now();
            const filtered = cloudDebts
              .filter((d) => {
                const ts = debtLocalWriteRef.current.get(d.id);
                return !(ts && (now - ts) < 20000) && !syncQueue.isDeleteBlocked('debts', d.id);
              })
              .map((d) => normalizeDebtRecord(d as any));
            // GC expired entries
            Array.from(debtLocalWriteRef.current.entries()).forEach(([id, ts]) => {
              if (now - ts > 20000) debtLocalWriteRef.current.delete(id);
            });
            detectConflicts('debts', prunedPrev, filtered, user?.uid);
            const merged = mergeById(prunedPrev, filtered);
            if (areArraysEqual(prevLocal, merged)) return prevLocal;
            safeSetItem('ngwe_debts', JSON.stringify(merged));
            return merged;
          });
        }, (err) => handleFirestoreError(err, OperationType.LIST, `users/${targetUid}/debts`)));
      }, 400));

      // 4. Categories
      timers.push(setTimeout(() => {
        unsubscribers.push(onSnapshot(collection(db, 'users', targetUid, 'categories'), (snap) => {
          isRemoteUpdateRef.current = true;
          // [v7.6.56] Confirmed-ids recording for the prune below.
          const categorySnapshotIds = new Set(snap.docs.map((d) => d.id));
          if (!snap.metadata.fromCache) {
            snap.docs.forEach((d) => { if (d.id) confirmedIdsRef.current.categories.add(d.id); });
          }
          // [v7.0.6 SAFE] filter out deprecated custom category from cloud
          const cloudCats = snap.docs
            .map((d) => ({ id: d.id, ...d.data() } as Category))
            .filter((c) => c.id !== 'cat_custom_1789797767607' && !getDeletedCategoryIds().has(c.id) && !syncQueue.isDeleteBlocked('categories', c.id));
          setCategories((prevLocal) => {
            detectConflicts('categories', prevLocal, cloudCats, user?.uid);
            // [v7.6.56] Prune categories deleted elsewhere (reload
            // hole) BEFORE the merge.
            const prunedPrev = pruneConfirmedMissing(prevLocal.filter((c)=>!getDeletedCategoryIds().has(c.id)), categorySnapshotIds, confirmedIdsRef.current.categories, (c) => c.id, (c) => syncQueue.isEntityPending('categories', c.id) || syncQueue.isEntityInDeadLetter('categories', c.id), snap.metadata.fromCache);
            // [v7.6.89] Categories merge by UNION, not replacement:
            // mergeById's `{...existing, ...item}` let a stale cloud
            // doc erase a locally added sub-category in every queue
            // state. mergeCategoriesById unions subCategories by id
            // and lets the newer (updatedAt, version) doc win scalars.
            const merged = mergeCategoriesById(prunedPrev, cloudCats);
            if (areArraysEqual(prevLocal, merged)) return prevLocal;
            safeSetItem('ngwe_categories', JSON.stringify(merged));
            return merged;
          });
        }, (err) => handleFirestoreError(err, OperationType.LIST, `users/${targetUid}/categories`)));
      }, 600));

      // 5. Budgets
      timers.push(setTimeout(() => {
        unsubscribers.push(onSnapshot(collection(db, 'users', targetUid, 'budgets'), (snap) => {
          isRemoteUpdateRef.current = true;
          // [v7.6.56] Confirmed-ids recording for the prune below —
          // budgets merge by categoryId, so record both the doc id
          // and the categoryId as confirmed keys.
          const budgetSnapshotKeys = new Set<string>();
          snap.docs.forEach((d) => {
            budgetSnapshotKeys.add(d.id);
            const catId = (d.data() as { categoryId?: string } | undefined)?.categoryId;
            if (catId) budgetSnapshotKeys.add(catId);
          });
          if (!snap.metadata.fromCache) {
            budgetSnapshotKeys.forEach((k) => confirmedIdsRef.current.budgets.add(k));
          }
          const cloudBudgets = snap.docs.map((d) => ({ id: d.id, ...d.data() } as unknown as BudgetConfig)).filter((b) => !getDeletedBudgetIds().has(b.categoryId||b.id) && !syncQueue.isDeleteBlocked('budgets', b.id));
          setBudgets((prevLocal) => {
            detectConflicts('budgets', prevLocal, cloudBudgets, user?.uid);
            // [v7.6.56] Prune budgets deleted elsewhere (reload hole)
            // BEFORE the mergeByKey — keyed by categoryId.
            const prunedPrev = pruneConfirmedMissing(prevLocal.filter((b)=>!getDeletedBudgetIds().has(b.categoryId||b.id)), budgetSnapshotKeys, confirmedIdsRef.current.budgets, (b) => b.categoryId || b.id, (b) => syncQueue.isEntityPending('budgets', b.categoryId || b.id) || syncQueue.isEntityInDeadLetter('budgets', b.categoryId || b.id), snap.metadata.fromCache);
            const merged = mergeByKey(prunedPrev, cloudBudgets);
            if (areArraysEqual(prevLocal, merged)) return prevLocal;
            safeSetItem('ngwe_budgets', JSON.stringify(merged));
            return merged;
          });
        }, (err) => handleFirestoreError(err, OperationType.LIST, `users/${targetUid}/budgets`)));
      }, 800));

      // 6. Shops
      timers.push(setTimeout(() => {
        unsubscribers.push(onSnapshot(collection(db, 'users', targetUid, 'shops'), (snap) => {
          isRemoteUpdateRef.current = true;
          // [v7.6.56] Confirmed-ids recording for the prune below.
          const shopSnapshotIds = new Set(snap.docs.map((d) => d.id));
          if (!snap.metadata.fromCache) {
            snap.docs.forEach((d) => { if (d.id) confirmedIdsRef.current.shops.add(d.id); });
          }
          const cloudShops = snap.docs.map((d) => ({ id: d.id, ...d.data() } as ShopContact)).filter((x) => !syncQueue.isDeleteBlocked('shops', x.id));
          setShops((prevLocal) => {
            detectConflicts('shops', prevLocal, cloudShops, user?.uid);
            const map = new Map<string, ShopContact>();
            // [v7.6.56] Prune shops deleted elsewhere (reload hole)
            // BEFORE the merge — shops with outstanding work are
            // never pruned.
            const prunedPrev = pruneConfirmedMissing(prevLocal.filter((s)=>!isEntityTombstoned('shops',s.id)), shopSnapshotIds, confirmedIdsRef.current.shops, (s) => s.id, (s) => syncQueue.isEntityPending('shops', s.id) || syncQueue.isEntityInDeadLetter('shops', s.id), snap.metadata.fromCache);
            prunedPrev.forEach((s) => { if (s && s.id) map.set(s.id, s); });
            cloudShops.forEach((s) => { if (s && s.id) map.set(s.id, { ...map.get(s.id), ...s }); });
            const merged = Array.from(map.values());
            if (areArraysEqual(prevLocal, merged)) return prevLocal;
            safeSetItem('ngwe_shops', JSON.stringify(merged));
            return merged;
          });
        }, (err) => handleFirestoreError(err, OperationType.LIST, `users/${targetUid}/shops`)));
      }, 1000));

    return () => {
      timers.forEach(clearTimeout);
      unsubscribers.forEach(unsub => unsub());
    };
  }, [user?.uid, activeWorkspaceId, hasPgToken]);

  // [v7.0.5] Vehicle listeners — always active.
  useEffect(() => {
    if (!user) return;

    const targetUid = activeWorkspaceId || user.uid;
    const unsubscribers: (() => void)[] = [];
    const timers: NodeJS.Timeout[] = [];

      // 7. Vehicles
      timers.push(setTimeout(() => {
        unsubscribers.push(onSnapshot(collection(db, 'users', targetUid, 'vehicles'), { includeMetadataChanges: true }, (snap) => {
          isRemoteUpdateRef.current = true;
          const cloudVehicles = snap.docs.map((d) => ({ id: d.id, ...d.data() } as Vehicle)).filter((v) => !syncQueue.isDeleteBlocked('vehicles', v.id));
          setVehicles((prevLocal) => {
            detectConflicts('vehicles', prevLocal, cloudVehicles, user?.uid);
            const merged = reconcileCloudList(prevLocal, cloudVehicles, 'vehicles', confirmedIdsRef.current.vehicles, snap.metadata.fromCache);
            if (areArraysEqual(prevLocal, merged)) return prevLocal;
            safeSetItem('ngwe_vehicles', JSON.stringify(merged));
            return merged;
          });
        }, (err) => handleFirestoreError(err, OperationType.LIST, `users/${targetUid}/vehicles`)));
      }, 1200));

      // 8. Fuel Logs
      timers.push(setTimeout(() => {
        unsubscribers.push(onSnapshot(collection(db, 'users', targetUid, 'fuelLogs'), { includeMetadataChanges: true }, (snap) => {
          isRemoteUpdateRef.current = true;
          const cloudLogs = snap.docs.map((d) => ({ id: d.id, ...d.data() } as FuelLog)).filter((f) => !syncQueue.isDeleteBlocked('fuelLogs', f.id));
          setFuelLogs((prevLocal) => {
            detectConflicts('fuelLogs', prevLocal, cloudLogs, user?.uid);
            const merged = reconcileCloudList(prevLocal, cloudLogs, 'fuelLogs', confirmedIdsRef.current.fuelLogs, snap.metadata.fromCache);
            if (areArraysEqual(prevLocal, merged)) return prevLocal;
            safeSetItem('ngwe_fuel_logs', JSON.stringify(merged));
            return merged;
          });
        }, (err) => handleFirestoreError(err, OperationType.LIST, `users/${targetUid}/fuelLogs`)));
      }, 1400));

      // 9. Maintenance
      timers.push(setTimeout(() => {
        unsubscribers.push(onSnapshot(collection(db, 'users', targetUid, 'vehicleMaintenance'), { includeMetadataChanges: true }, (snap) => {
          isRemoteUpdateRef.current = true;
          const cloudMaint = snap.docs.map((d) => ({ id: d.id, ...d.data() } as VehicleMaintenance)).filter((m) => !syncQueue.isDeleteBlocked('vehicleMaintenance', m.id));
          setVehicleMaintenance((prevLocal) => {
            detectConflicts('vehicleMaintenance', prevLocal, cloudMaint, user?.uid);
            const merged = reconcileCloudList(prevLocal, cloudMaint, 'vehicleMaintenance', confirmedIdsRef.current.vehicleMaintenance, snap.metadata.fromCache);
            if (areArraysEqual(prevLocal, merged)) return prevLocal;
            safeSetItem('ngwe_vehicle_maintenance', JSON.stringify(merged));
            return merged;
          });
        }, (err) => handleFirestoreError(err, OperationType.LIST, `users/${targetUid}/vehicleMaintenance`)));
      }, 1600));

      // 10. Tires
      timers.push(setTimeout(() => {
        unsubscribers.push(onSnapshot(collection(db, 'users', targetUid, 'tirePressureLogs'), { includeMetadataChanges: true }, (snap) => {
          isRemoteUpdateRef.current = true;
          const cloudTires = snap.docs.map((d) => ({ id: d.id, ...d.data() } as TirePressureLog)).filter((t) => !syncQueue.isDeleteBlocked('tirePressureLogs', t.id));
          setTirePressureLogs((prevLocal) => {
            detectConflicts('tirePressureLogs', prevLocal, cloudTires, user?.uid);
            const merged = reconcileCloudList(prevLocal, cloudTires, 'tirePressureLogs', confirmedIdsRef.current.tirePressureLogs, snap.metadata.fromCache);
            if (areArraysEqual(prevLocal, merged)) return prevLocal;
            safeSetItem('ngwe_tire_logs', JSON.stringify(merged));
            return merged;
          });
        }, (err) => handleFirestoreError(err, OperationType.LIST, `users/${targetUid}/tirePressureLogs`)));
      }, 1800));

      // 11. [v7.6.101] Savings pots (root-document array on the AUTH
      // user's own doc — never workspace-scoped). Adopt-only here so
      // the stored list is current even when the Budget tab (and its
      // SavingsPots listener) was never opened this session: the
      // wallet send-to-pot and entry-form paths read this same local
      // list, and a stale list there would resurrect a pot deleted
      // on another device. Migration upload stays in SavingsPots.
      unsubscribers.push(onSnapshot(doc(db, 'users', user.uid), { includeMetadataChanges: true }, (snap) => {
        const data = snap.exists() ? (snap.data() as Record<string, unknown>) : {};
        // [v7.6.101 A-D6 + F1 repair] Adopt deleted category/budget
        // markers as cloud truth (replace; own-write-pending guard
        // inside adopt), prune lists. When adopt REMOVES a marker
        // (entity re-created on another device), the entity doc may
        // already have been filtered out by its collection listener
        // before this root snapshot arrived — nothing would
        // re-trigger that listener, so fetch the just-unmarked docs
        // once and merge them back. If the doc lands after this
        // fetch instead, its listener fires with the marker already
        // gone. Both orders end visible.
        if (Array.isArray(data.deletedCategoryIds)) {
          const before = getDeletedCategoryIds();
          const dead = adoptDeletedCategoryIds(data.deletedCategoryIds as string[], syncQueue.isEntityPending('deletedCategories', user.uid));
          setCategories((prev) => { const n = prev.filter((c) => !dead.has(c.id)); if (n.length !== prev.length) safeSetItem('ngwe_categories', JSON.stringify(n)); return n; });
          const unmarked = [...before].filter((id) => !dead.has(id));
          if (unmarked.length > 0) {
            getDocs(collection(db, 'users', targetUid, 'categories')).then((snap) => {
              const back = snap.docs.map((d) => ({ id: d.id, ...d.data() } as Category))
                .filter((c) => unmarked.includes(c.id) && !getDeletedCategoryIds().has(c.id) && !syncQueue.isDeleteBlocked('categories', c.id));
              if (back.length === 0) return;
              setCategories((prev) => { const merged = mergeCategoriesById(prev, back); safeSetItem('ngwe_categories', JSON.stringify(merged)); return merged; });
            }).catch((err) => handleFirestoreError(err, OperationType.LIST, `users/${targetUid}/categories`));
          }
        }
        if (Array.isArray(data.deletedBudgetIds)) {
          const before = getDeletedBudgetIds();
          const dead = adoptDeletedBudgetIds(data.deletedBudgetIds as string[], syncQueue.isEntityPending('deletedBudgets', user.uid));
          setBudgets((prev) => { const n = prev.filter((b) => !dead.has(b.categoryId)); if (n.length !== prev.length) safeSetItem('ngwe_budgets', JSON.stringify(n)); return n; });
          const unmarked = [...before].filter((id) => !dead.has(id));
          if (unmarked.length > 0) {
            getDocs(collection(db, 'users', targetUid, 'budgets')).then((snap) => {
              const back = snap.docs.map((d) => ({ id: d.id, ...d.data() } as unknown as BudgetConfig))
                .filter((b) => unmarked.includes(b.categoryId || b.id) && !getDeletedBudgetIds().has(b.categoryId || b.id) && !syncQueue.isDeleteBlocked('budgets', b.id));
              if (back.length === 0) return;
              setBudgets((prev) => { const merged = mergeByKey(prev, back); safeSetItem('ngwe_budgets', JSON.stringify(merged)); return merged; });
            }).catch((err) => handleFirestoreError(err, OperationType.LIST, `users/${targetUid}/budgets`));
          }
        }
        const decision = decidePotsSnapshot({
          cloudValue: data[SAVINGS_POTS_CLOUD_FIELD],
          localPots: loadLocalSavingsPots(),
          lastWrittenJson: null,
          ownWritePending: syncQueue.isEntityPending('savingsPots', user.uid),
          migrationDone: true,
        });
        if (decision.action !== 'adopt') return;
        const json = JSON.stringify(decision.pots);
        if (safeGetItem(SAVINGS_POTS_STORAGE_KEY) === json) return;
        safeSetItem(SAVINGS_POTS_STORAGE_KEY, json);
        try {
          window.dispatchEvent(new CustomEvent(SAVINGS_POTS_CHANGED_EVENT));
        } catch {
          /* ignore */
        }
      }, (err) => handleFirestoreError(err, OperationType.LIST, `users/${user.uid}`)));
    return () => {
      timers.forEach(clearTimeout);
      unsubscribers.forEach(unsub => unsub());
    };
  }, [user?.uid, activeWorkspaceId]);


  return { isCloudLoaded };
}
