// [v7.6.101] User-document field sync — the ONE decision path for the
// fields that live on the root document users/{uid} instead of a
// subcollection: the savingsPots array, the monthly savings target
// scalars (savingsTargetDefault / savingsTargetEnabled) and the daily
// spending limit scalar (dailySpendingLimit).
//
// Root cause this closes: those fields were read once with getDoc on
// mount, a stored local value won over the cloud value, and writes
// were unqueued 2-segment safeSetDoc calls whose failure was
// swallowed — so a delete/edit on one device never reached another
// device that already had a local value, and that device's next
// whole-array write resurrected the deleted pot in the cloud.
//
// The fix keeps the storage shape (no migration, no rules change, no
// tombstone): the cloud field is the single truth, adopted on every
// onSnapshot delivery; writes go through the durable sync queue (see
// src/lib/userDocSync.ts) so a failed/offline write retries with the
// queue's bounded backoff and survives a restart. Concurrent edits on
// two devices remain last-writer-wins per whole field — the pending
// guard below only stops a snapshot from clobbering this device's
// own still-unconfirmed write.

import { sanitizeSavingsPots, type SavingsPot } from './savingsPots';

/**
 * Sync-queue entity types for root-document fields. entityId is the
 * uid; data is the field map to merge into users/{uid}. One type per
 * field group so a queued pots write and a queued scalar write can
 * never replace each other in the queue's dedup.
 */
export const USER_DOC_ENTITY_TYPES = [
  'savingsPots',
  'savingsTarget',
  'dailySpendingLimit',
  // [v7.6.101 audit] Same root-doc pattern for the other user-owned
  // root fields found divergent: custom gas-station list (was
  // localStorage-only) and shared-wallet scope overrides (was an
  // unqueued read-modify-write).
  'customGasStations',
  'sharedWalletScope',
  'deletedCategories',
  'deletedBudgets',
  'journalEnabled',
  // [v7.7.38] The ONE global wallet pick (globalWalletIds /
  // globalWalletExplicit / globalWalletUpdatedAt on users/{uid}).
  'globalWalletPick',
] as const;

export type UserDocEntityType = (typeof USER_DOC_ENTITY_TYPES)[number];

export function isUserDocEntityType(entityType: string): entityType is UserDocEntityType {
  return (USER_DOC_ENTITY_TYPES as readonly string[]).includes(entityType);
}

/**
 * Queue payload for a root-document write: field maps MERGE (a queued
 * {savingsTargetEnabled} followed by {savingsTargetDefault} must land
 * both), and no id/userId is ever stamped — the payload lands on the
 * user document itself, where those keys do not belong.
 */
export function mergeUserDocQueueData(
  previous: Record<string, unknown> | undefined,
  next: Record<string, unknown>,
): Record<string, unknown> {
  return { ...(previous ?? {}), ...next };
}

export type PotsSnapshotDecision =
  | { action: 'adopt'; pots: SavingsPot[] }
  | { action: 'migrate'; pots: SavingsPot[] }
  | { action: 'ignore'; reason: 'echo' | 'own-write-pending' | 'absent' | 'malformed' | 'already-migrated' };

export interface PotsSnapshotInput {
  /** Raw cloud field value; undefined = field absent on the document. */
  cloudValue: unknown;
  /** This device's current local list. */
  localPots: SavingsPot[];
  /** Canonical JSON of the last array this device wrote, if any. */
  lastWrittenJson: string | null;
  /** True while this device's own pots write is still in the sync queue. */
  ownWritePending: boolean;
  /** True once a migration upload has already been queued this session. */
  migrationDone: boolean;
}

/**
 * Decide what one users/{uid} snapshot means for the pots list.
 * - Cloud array present = truth: adopt it (sanitized), even when a
 *   local list exists — the old local-wins rule is gone.
 * - Equal to our own last write = echo: ignore (already shown).
 * - Differing while our own write is still queued = stale server
 *   state or a concurrent remote write; our queued write is the
 *   last writer either way, so hold local state until it confirms.
 *   A differing snapshot AFTER confirmation is a remote change and
 *   is adopted by the first rule.
 * - Field absent + local non-empty = first-sign-in migration upload,
 *   once. An existing cloud array is NEVER overwritten by local.
 * - Field present but not an array = malformed: ignore, never wipe
 *   local, never overwrite cloud.
 */
export function decidePotsSnapshot(input: PotsSnapshotInput): PotsSnapshotDecision {
  const { cloudValue, localPots, lastWrittenJson, ownWritePending, migrationDone } = input;
  if (Array.isArray(cloudValue)) {
    const cloudPots = sanitizeSavingsPots(cloudValue);
    if (lastWrittenJson !== null && JSON.stringify(cloudPots) === lastWrittenJson) {
      return { action: 'ignore', reason: 'echo' };
    }
    if (ownWritePending) {
      return { action: 'ignore', reason: 'own-write-pending' };
    }
    return { action: 'adopt', pots: cloudPots };
  }
  if (cloudValue !== undefined) {
    return { action: 'ignore', reason: 'malformed' };
  }
  if (ownWritePending) {
    return { action: 'ignore', reason: 'own-write-pending' };
  }
  if (localPots.length === 0) {
    return { action: 'ignore', reason: 'absent' };
  }
  if (migrationDone) {
    return { action: 'ignore', reason: 'already-migrated' };
  }
  return { action: 'migrate', pots: localPots };
}

export type ScalarSnapshotDecision<T> =
  | { action: 'adopt'; value: T }
  | { action: 'migrate'; value: T }
  | { action: 'ignore'; reason: 'echo' | 'own-write-pending' | 'absent' | 'malformed' | 'already-migrated' };

export interface ScalarSnapshotInput<T> {
  /** Raw cloud field value; undefined = field absent. */
  cloudValue: unknown;
  /** Validate/coerce the raw cloud value; null = malformed. */
  parse: (value: unknown) => T | null;
  /** This device's local value to migrate up, or null when none stored. */
  localValue: T | null;
  /** Canonical JSON of the last value this device wrote, if any. */
  lastWrittenJson: string | null;
  ownWritePending: boolean;
  migrationDone: boolean;
}

/** Same truth/echo/pending/migration rules as pots, for one scalar field. */
export function decideScalarSnapshot<T>(input: ScalarSnapshotInput<T>): ScalarSnapshotDecision<T> {
  const { cloudValue, parse, localValue, lastWrittenJson, ownWritePending, migrationDone } = input;
  if (cloudValue !== undefined) {
    const parsed = parse(cloudValue);
    if (parsed === null) {
      return { action: 'ignore', reason: 'malformed' };
    }
    if (lastWrittenJson !== null && JSON.stringify(parsed) === lastWrittenJson) {
      return { action: 'ignore', reason: 'echo' };
    }
    if (ownWritePending) {
      return { action: 'ignore', reason: 'own-write-pending' };
    }
    return { action: 'adopt', value: parsed };
  }
  if (ownWritePending) {
    return { action: 'ignore', reason: 'own-write-pending' };
  }
  if (localValue === null) {
    return { action: 'ignore', reason: 'absent' };
  }
  if (migrationDone) {
    return { action: 'ignore', reason: 'already-migrated' };
  }
  return { action: 'migrate', value: localValue };
}

/** savingsTargetDefault / dailySpendingLimit: finite number >= 0. */
export function parseNonNegativeNumber(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : null;
}

/** customGasStations: array of non-empty strings, deduped, order kept. */
export function parseStringList(value: unknown): string[] | null {
  if (!Array.isArray(value)) return null;
  const out: string[] = [];
  for (const entry of value) {
    if (typeof entry !== 'string') continue;
    const trimmed = entry.trim();
    if (trimmed !== '' && !out.includes(trimmed)) out.push(trimmed);
  }
  return out;
}

/** savingsTargetEnabled: a real boolean only. */
export function parseBoolean(value: unknown): boolean | null {
  return typeof value === 'boolean' ? value : null;
}

/**
 * [v7.7.38] Global wallet pick sync decision. The pick was
 * localStorage-only, so a pick on one device never reached another.
 * Now users/{uid}.globalWalletIds + globalWalletExplicit +
 * globalWalletUpdatedAt is cloud truth via onSnapshot, writes are
 * queued (writeUserDocFields), conflict is last-writer-wins by
 * timestamp — the same shape as the journalEnabled flag. Guest
 * stays local-only (callers never write or listen).
 *
 * - Cloud newer than local: adopt (ids + explicit + timestamp).
 * - Local newer than cloud: upload-local (this device's pick wins).
 * - Equal timestamps: ignore either way. Identical = echo of our
 *   own write. Differing at the same timestamp is a simultaneous
 *   pick or this device's stale-id prune of the same pick —
 *   adopting would re-add pruned ids and loop prune/adopt forever,
 *   so each device keeps its pick until the next real pick.
 * - Own write still queued and local is at least as new: ignore —
 *   a snapshot must not clobber the still-unconfirmed local pick.
 * - Cloud fields absent: a device that has ever picked (ids,
 *   explicit, or a reset timestamp) migrates its pick up; a device
 *   that never picked uploads nothing (untouched default preserved).
 * - Malformed cloud fields: ignore — never wipe the local pick,
 *   never overwrite the cloud.
 */
export interface GlobalWalletPick {
  ids: string[];
  explicit: boolean;
  at: number;
}

export type GlobalWalletPickDecision =
  | ({ action: 'adopt' } & GlobalWalletPick)
  | ({ action: 'upload-local' } & GlobalWalletPick)
  | { action: 'ignore'; reason: 'echo' | 'tie' | 'own-write-pending' | 'absent' | 'malformed' };

export interface GlobalWalletPickSnapshotInput {
  /** Raw cloud globalWalletIds; undefined = field absent. */
  cloudIds: unknown;
  /** Raw cloud globalWalletExplicit; undefined = field absent. */
  cloudExplicit: unknown;
  /** Raw cloud globalWalletUpdatedAt; undefined = field absent. */
  cloudAt: unknown;
  localIds: string[];
  localExplicit: boolean;
  /** Persisted local pick timestamp; 0 = never picked on this device. */
  localAt: number;
  ownWritePending: boolean;
  /** Injectable clock for the absent-cloud migration timestamp. */
  now?: number;
}

export function decideGlobalWalletPickSnapshot(
  input: GlobalWalletPickSnapshotInput,
): GlobalWalletPickDecision {
  const { localIds, localExplicit, localAt, ownWritePending } = input;
  const cloudPresent =
    input.cloudIds !== undefined ||
    input.cloudExplicit !== undefined ||
    input.cloudAt !== undefined;
  if (cloudPresent) {
    const ids = parseStringList(input.cloudIds);
    const explicit = parseBoolean(input.cloudExplicit);
    const at =
      typeof input.cloudAt === 'number' && Number.isFinite(input.cloudAt) && input.cloudAt >= 0
        ? input.cloudAt
        : null;
    if (ids === null || explicit === null || at === null) {
      return { action: 'ignore', reason: 'malformed' };
    }
    if (ownWritePending && localAt >= at) {
      return { action: 'ignore', reason: 'own-write-pending' };
    }
    if (at > localAt) return { action: 'adopt', ids, explicit, at };
    if (localAt > at) {
      return { action: 'upload-local', ids: localIds, explicit: localExplicit, at: localAt };
    }
    const samePick =
      explicit === localExplicit &&
      ids.length === localIds.length &&
      ids.every((id, i) => id === localIds[i]);
    if (samePick) return { action: 'ignore', reason: 'echo' };
    return { action: 'ignore', reason: 'tie' };
  }
  if (ownWritePending) return { action: 'ignore', reason: 'own-write-pending' };
  if (localIds.length === 0 && !localExplicit && localAt === 0) {
    return { action: 'ignore', reason: 'absent' };
  }
  return {
    action: 'upload-local',
    ids: localIds,
    explicit: localExplicit,
    at: localAt || input.now || Date.now(),
  };
}
