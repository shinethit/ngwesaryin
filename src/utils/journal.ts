import type { JournalEntry, JournalTombstone } from '../types';
import { generateEntityId } from './identity';
import { safeGetItem, safeRemoveItem, safeSetItem } from './storage';

// [v7.7.0] Daily Notes (နေ့စဉ်မှတ်စု) pure helpers.
//
// Privacy shape: signed-in entries live only under
// users/{auth.uid}/journalEntries; guest entries live only in the
// guest-scoped local cache. Nothing in this module knows about a
// wallet, a workspace, or a shared-wallet member. The opt-in flag is
// per-device and defaults OFF; turning it off hides the feature and
// stops listeners/writes, but never deletes an entry.

export const JOURNAL_ENABLED_KEY = 'ngwe_journal_enabled';
export const JOURNAL_ENABLED_AT_KEY = 'ngwe_journal_enabled_at';
export const JOURNAL_ENTRIES_KEY = 'ngwe_journal_entries';
export const JOURNAL_DELETED_IDS_KEY = 'ngwe_journal_deleted_ids';
export const JOURNAL_MAX_TEXT_LENGTH = 20000;
export const JOURNAL_PAGE_SIZE = 60;
export const JOURNAL_CACHE_LIMIT = 500;

export interface JournalStorageAdapter {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
  removeItem: (key: string) => void;
}

const defaultStorage: JournalStorageAdapter = {
  getItem: safeGetItem,
  setItem: safeSetItem,
  removeItem: safeRemoveItem,
};

export function loadJournalEnabled(
  storage: JournalStorageAdapter = defaultStorage,
): boolean {
  try {
    const raw = storage.getItem(JOURNAL_ENABLED_KEY);
    if (!raw) return false;
    if (raw === 'true') return true;
    if (raw === 'false') return false;
    return JSON.parse(raw) === true;
  } catch {
    return false;
  }
}

export function saveJournalEnabled(
  enabled: boolean,
  storage: JournalStorageAdapter = defaultStorage,
): void {
  try {
    storage.setItem(JOURNAL_ENABLED_KEY, JSON.stringify(enabled));
  } catch {
    // A failed preference write must not break the app; the in-memory
    // state still reflects the user's choice for this session.
  }
}

export function loadJournalEnabledAt(storage: JournalStorageAdapter = defaultStorage): number {
  try { const n = Number(storage.getItem(JOURNAL_ENABLED_AT_KEY)); return Number.isFinite(n) && n > 0 ? n : 0; } catch { return 0; }
}
export function saveJournalEnabledAt(at: number, storage: JournalStorageAdapter = defaultStorage): void {
  try { storage.setItem(JOURNAL_ENABLED_AT_KEY, String(at)); } catch { /* preference only */ }
}
/**
 * [v7.7.13] Journal on/off sync decision. Root cause of the bug:
 * the flag was per-device localStorage only, so Windows ON never
 * reached iOS. Now users/{uid}.journalEnabled (+UpdatedAt) is
 * cloud truth via onSnapshot, writes are queued (writeUserDocFields),
 * conflict is last-writer-wins by timestamp. Guest stays local.
 */
export type JournalEnabledDecision =
  | { action: 'adopt'; enabled: boolean; at: number }
  | { action: 'upload-local'; enabled: boolean; at: number }
  | { action: 'ignore'; reason: string };
export function decideJournalEnabledSnapshot(input: {
  cloudValue: unknown; cloudAt: unknown;
  localEnabled: boolean; localAt: number; ownWritePending: boolean;
}): JournalEnabledDecision {
  const cloudAt = typeof input.cloudAt === 'number' && Number.isFinite(input.cloudAt) ? input.cloudAt : 0;
  if (typeof input.cloudValue === 'boolean') {
    if (input.ownWritePending && input.localAt >= cloudAt) return { action: 'ignore', reason: 'own-write-pending' };
    if (cloudAt > input.localAt) return { action: 'adopt', enabled: input.cloudValue, at: cloudAt };
    if (cloudAt === input.localAt && input.cloudValue === input.localEnabled) return { action: 'ignore', reason: 'echo' };
    if (input.localAt > cloudAt) return { action: 'upload-local', enabled: input.localEnabled, at: input.localAt };
    return { action: 'adopt', enabled: input.cloudValue, at: cloudAt };
  }
  if (input.cloudValue !== undefined) return { action: 'ignore', reason: 'malformed' };
  // Field absent: a device that already turned it ON migrates up;
  // OFF/absent everywhere stays off (opt-in default preserved).
  if (input.localEnabled) return { action: 'upload-local', enabled: true, at: input.localAt || Date.now() };
  return { action: 'ignore', reason: 'absent' };
}

/**
 * Backup-completeness decisions (audit repair, v7.7.0).
 * `complete` is false when the signed-in cloud fetch failed, so the
 * snapshot may miss cloud-only notes. That must never be silent:
 * a manual export warns, and clear-all asks before deleting.
 */
export type JournalBackupNotice = 'incomplete' | 'contains-notes' | 'none';

export function journalBackupNotice(
  complete: boolean,
  entryCount: number,
): JournalBackupNotice {
  if (!complete) return 'incomplete';
  if (entryCount > 0) return 'contains-notes';
  return 'none';
}

/** Clear-all may proceed only on a complete backup or explicit OK. */
export function shouldProceedAfterIncompleteBackup(
  complete: boolean,
  userConfirmed: boolean,
): boolean {
  return complete || userConfirmed;
}

/** The one gate every journal listener/fetch must pass. */
export function shouldSubscribeJournal(enabled: boolean, uid: string | null): boolean {
  return enabled && !!uid;
}

export function isValidJournalDate(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return false;
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

export function validateJournalText(text: unknown): text is string {
  return (
    typeof text === 'string' &&
    text.trim().length > 0 &&
    text.length <= JOURNAL_MAX_TEXT_LENGTH
  );
}

/**
 * Validate and strip an unknown value to the exact journal entry
 * shape. Extra fields never survive this function, so a local-only
 * marker or a hostile backup field cannot reach Firestore (whose
 * rules also enforce the exact key set).
 */
export function normalizeJournalEntry(value: unknown): JournalEntry | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const raw = value as Record<string, unknown>;
  if (typeof raw.id !== 'string' || !raw.id) return null;
  if (typeof raw.userId !== 'string' || !raw.userId) return null;
  if (!isValidJournalDate(raw.date)) return null;
  if (!validateJournalText(raw.text)) return null;
  if (typeof raw.createdAt !== 'number' || !Number.isFinite(raw.createdAt)) return null;
  if (typeof raw.updatedAt !== 'number' || !Number.isFinite(raw.updatedAt)) return null;
  if (raw.updatedAt < raw.createdAt) return null;
  if (
    typeof raw.revision !== 'number' ||
    !Number.isInteger(raw.revision) ||
    raw.revision < 1
  ) {
    return null;
  }
  return {
    id: raw.id,
    userId: raw.userId,
    date: raw.date,
    text: raw.text,
    createdAt: raw.createdAt,
    updatedAt: raw.updatedAt,
    revision: raw.revision,
  };
}

export function normalizeJournalTombstone(value: unknown): JournalTombstone | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const raw = value as Record<string, unknown>;
  if (typeof raw.id !== 'string' || !raw.id) return null;
  if (typeof raw.userId !== 'string' || !raw.userId) return null;
  if (typeof raw.deletedAt !== 'number' || !Number.isFinite(raw.deletedAt)) return null;
  return { id: raw.id, userId: raw.userId, deletedAt: raw.deletedAt };
}

export function journalEntriesEqual(a: JournalEntry, b: JournalEntry): boolean {
  return (
    a.id === b.id &&
    a.userId === b.userId &&
    a.date === b.date &&
    a.text === b.text &&
    a.createdAt === b.createdAt &&
    a.updatedAt === b.updatedAt &&
    a.revision === b.revision
  );
}

/** Latest first: date, then written time, then id for stability. */
export function sortJournalEntriesLatest(entries: JournalEntry[]): JournalEntry[] {
  return [...entries].sort(
    (a, b) =>
      b.date.localeCompare(a.date) ||
      b.createdAt - a.createdAt ||
      b.updatedAt - a.updatedAt ||
      a.id.localeCompare(b.id),
  );
}

/** Written order inside one day. */
export function sortJournalEntriesForDay(entries: JournalEntry[]): JournalEntry[] {
  return [...entries].sort(
    (a, b) => a.createdAt - b.createdAt || a.updatedAt - b.updatedAt || a.id.localeCompare(b.id),
  );
}

export function journalEntriesForDate(entries: JournalEntry[], date: string): JournalEntry[] {
  return sortJournalEntriesForDay(entries.filter((entry) => entry.date === date));
}

export function journalCountByDate(entries: JournalEntry[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const entry of entries) counts.set(entry.date, (counts.get(entry.date) || 0) + 1);
  return counts;
}

export interface JournalDateGroup {
  date: string;
  entries: JournalEntry[];
}

export function groupJournalEntriesByDate(entries: JournalEntry[]): JournalDateGroup[] {
  const groups = new Map<string, JournalEntry[]>();
  for (const entry of sortJournalEntriesLatest(entries)) {
    const list = groups.get(entry.date) || [];
    list.push(entry);
    groups.set(entry.date, list);
  }
  return [...groups.entries()].map(([date, groupEntries]) => ({
    date,
    entries: sortJournalEntriesForDay(groupEntries),
  }));
}

export function searchJournalEntries(entries: JournalEntry[], query: string): JournalEntry[] {
  const needle = query.trim().toLowerCase();
  if (!needle) return sortJournalEntriesLatest(entries);
  return sortJournalEntriesLatest(
    entries.filter(
      (entry) =>
        entry.text.toLowerCase().includes(needle) || entry.date.includes(needle),
    ),
  );
}

export interface JournalMergeResult {
  merged: JournalEntry[];
  added: JournalEntry[];
  skippedTombstoned: string[];
  skippedInvalid: number;
  reIded: Array<{ fromId: string; toId: string }>;
}

/**
 * Merge incoming entries into existing ones without ever overwriting
 * an existing diary entry: tombstoned ids are skipped, invalid rows
 * are counted, and an id collision with different content keeps both
 * by re-id-ing the incoming copy.
 */
export function mergeJournalEntries(
  existing: JournalEntry[],
  incoming: unknown[],
  options: {
    targetUserId: string;
    tombstonedIds?: ReadonlySet<string>;
    idFactory?: () => string;
  },
): JournalMergeResult {
  const tombstonedIds = options.tombstonedIds || new Set<string>();
  const idFactory = options.idFactory || (() => generateEntityId('journal'));
  const byId = new Map<string, JournalEntry>();
  for (const entry of existing) {
    const normalized = normalizeJournalEntry(entry);
    if (normalized && !tombstonedIds.has(normalized.id)) byId.set(normalized.id, normalized);
  }
  const added: JournalEntry[] = [];
  const skippedTombstoned: string[] = [];
  const reIded: Array<{ fromId: string; toId: string }> = [];
  let skippedInvalid = 0;

  for (const raw of incoming) {
    const normalized = normalizeJournalEntry(raw);
    if (!normalized) {
      skippedInvalid += 1;
      continue;
    }
    if (tombstonedIds.has(normalized.id)) {
      skippedTombstoned.push(normalized.id);
      continue;
    }
    const candidate: JournalEntry = { ...normalized, userId: options.targetUserId };
    const current = byId.get(candidate.id);
    if (!current) {
      byId.set(candidate.id, candidate);
      added.push(candidate);
      continue;
    }
    if (journalEntriesEqual(current, candidate)) continue;
    let nextId = idFactory();
    while (!nextId || byId.has(nextId) || tombstonedIds.has(nextId)) nextId = idFactory();
    const copy: JournalEntry = { ...candidate, id: nextId };
    byId.set(copy.id, copy);
    added.push(copy);
    reIded.push({ fromId: candidate.id, toId: copy.id });
  }

  return {
    merged: sortJournalEntriesLatest([...byId.values()]),
    added,
    skippedTombstoned,
    skippedInvalid,
    reIded,
  };
}

export type JournalSaveDecision =
  | { status: 'save'; revision: number }
  | { status: 'conflict'; current: JournalEntry }
  | { status: 'missing' };

/**
 * Editor conflict rule: the editor remembers the revision it opened.
 * If the current entry moved past that revision with different
 * content, saving must ask (keep both / replace / discard) instead
 * of silently overwriting the other device's words.
 */
export function decideJournalSave(
  current: JournalEntry | undefined,
  baseRevision: number,
  draft: { date: string; text: string },
  forceReplace = false,
): JournalSaveDecision {
  if (!current) return { status: 'missing' };
  if (
    !forceReplace &&
    current.revision > baseRevision &&
    (current.date !== draft.date || current.text !== draft.text)
  ) {
    return { status: 'conflict', current };
  }
  return { status: 'save', revision: current.revision + 1 };
}

/**
 * Offline divergence: both devices edited the same entry and the
 * cloud copy won the race to the server. The losing local text is
 * preserved as its own entry — diary words are never silently lost.
 */
export function preserveDivergentJournalEntry(
  local: JournalEntry,
  cloud: JournalEntry,
  idFactory: () => string = () => generateEntityId('journal'),
  now: number = Date.now(),
): JournalEntry | null {
  if (local.id !== cloud.id) return null;
  if (local.date === cloud.date && local.text === cloud.text) return null;
  return {
    id: idFactory(),
    userId: cloud.userId,
    date: local.date,
    text: local.text,
    createdAt: Math.max(local.createdAt, now),
    updatedAt: Math.max(local.updatedAt, now),
    revision: 1,
  };
}

/**
 * Cap the local cache at the latest entries. Pending (not yet
 * synced) entries are always kept: eviction must never lose the
 * only copy of a note. Eviction never deletes cloud data.
 */
export function capJournalCache(
  entries: JournalEntry[],
  limit: number = JOURNAL_CACHE_LIMIT,
  preserveIds: ReadonlySet<string> = new Set<string>(),
): JournalEntry[] {
  const sorted = sortJournalEntriesLatest(entries);
  if (sorted.length <= limit) return sorted;
  const kept: JournalEntry[] = [];
  const keptIds = new Set<string>();
  for (const entry of sorted) {
    if (preserveIds.has(entry.id)) {
      kept.push(entry);
      keptIds.add(entry.id);
    }
  }
  for (const entry of sorted) {
    if (kept.length >= limit) break;
    if (keptIds.has(entry.id)) continue;
    kept.push(entry);
    keptIds.add(entry.id);
  }
  return sortJournalEntriesLatest(kept);
}

export function readLocalJournalEntries(
  storage: JournalStorageAdapter = defaultStorage,
): JournalEntry[] {
  try {
    const raw = storage.getItem(JOURNAL_ENTRIES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const entries: JournalEntry[] = [];
    for (const item of parsed) {
      const entry = normalizeJournalEntry(item);
      if (entry) entries.push(entry);
    }
    return sortJournalEntriesLatest(entries);
  } catch {
    return [];
  }
}

export function writeLocalJournalEntries(
  entries: JournalEntry[],
  preserveIds: ReadonlySet<string> = new Set<string>(),
  storage: JournalStorageAdapter = defaultStorage,
): void {
  try {
    const capped = capJournalCache(
      entries
        .map((entry) => normalizeJournalEntry(entry))
        .filter((entry): entry is JournalEntry => !!entry),
      JOURNAL_CACHE_LIMIT,
      preserveIds,
    );
    storage.setItem(JOURNAL_ENTRIES_KEY, JSON.stringify(capped));
  } catch {
    // Cache failure (quota) must not break finance persistence.
  }
}

export function readLocalJournalDeletedIds(
  storage: JournalStorageAdapter = defaultStorage,
): Set<string> {
  try {
    const raw = storage.getItem(JOURNAL_DELETED_IDS_KEY);
    if (!raw) return new Set<string>();
    const parsed = JSON.parse(raw);
    return new Set<string>(
      Array.isArray(parsed) ? parsed.filter((id) => typeof id === 'string' && id) : [],
    );
  } catch {
    return new Set<string>();
  }
}

export function writeLocalJournalDeletedIds(
  ids: ReadonlySet<string>,
  storage: JournalStorageAdapter = defaultStorage,
): void {
  try {
    storage.setItem(JOURNAL_DELETED_IDS_KEY, JSON.stringify([...ids]));
  } catch {
    // See writeLocalJournalEntries.
  }
}

export function clearLocalJournalCache(
  storage: JournalStorageAdapter = defaultStorage,
): void {
  try {
    storage.removeItem(JOURNAL_ENTRIES_KEY);
    storage.removeItem(JOURNAL_DELETED_IDS_KEY);
  } catch {
    // Explicit clear-all continues with its other legs.
  }
}

const JOURNAL_MONTHS_MY = [
  'ဇန်နဝါရီ', 'ဖေဖော်ဝါရီ', 'မတ်', 'ဧပြီ', 'မေ', 'ဇွန်',
  'ဇူလိုင်', 'သြဂုတ်', 'စက်တင်ဘာ', 'အောက်တိုဘာ', 'နိုဝင်ဘာ', 'ဒီဇင်ဘာ',
];
const JOURNAL_MONTHS_EN = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
const JOURNAL_WEEKDAYS_MY = [
  'တနင်္ဂနွေ', 'တနင်္လာ', 'အင်္ဂါ', 'ဗုဒ္ဓဟူး', 'ကြာသပတေး', 'သောကြာ', 'စနေ',
];
const JOURNAL_WEEKDAYS_EN = [
  'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday',
];

/** "ဧပြီ ၁၃ ရက် · အင်္ဂါ" / "13 April · Tuesday" (th/zh fall back to EN). */
export function formatJournalDateLabel(date: string, lang: string): string {
  if (!isValidJournalDate(date)) return date;
  const [year, month, day] = date.split('-').map(Number);
  const weekday = new Date(year, month - 1, day).getDay();
  if (lang === 'my') {
    const digits = String(day).replace(/\d/g, (d) => '၀၁၂၃၄၅၆၇၈၉'[Number(d)]);
    return `${JOURNAL_MONTHS_MY[month - 1]} ${digits} ရက် · ${JOURNAL_WEEKDAYS_MY[weekday]}`;
  }
  return `${day} ${JOURNAL_MONTHS_EN[month - 1]} · ${JOURNAL_WEEKDAYS_EN[weekday]}`;
}

export function formatJournalTime(epochMs: number): string {
  const date = new Date(epochMs);
  if (Number.isNaN(date.getTime())) return '';
  const hours = date.getHours();
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const suffix = hours >= 12 ? 'PM' : 'AM';
  const hour12 = hours % 12 === 0 ? 12 : hours % 12;
  return `${hour12}:${minutes} ${suffix}`;
}

export function journalMonthRange(monthKey: string): { start: string; end: string } {
  const [year, month] = monthKey.split('-').map(Number);
  const start = `${year}-${String(month).padStart(2, '0')}-01`;
  const next = new Date(year, month, 1);
  const end = `${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, '0')}-01`;
  return { start, end };
}

export function currentJournalMonthKey(now: Date = new Date()): string {
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}
