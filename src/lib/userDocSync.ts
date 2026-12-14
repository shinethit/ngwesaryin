// [v7.6.101] Queued writes for root-document fields (users/{uid}).
//
// Every savingsPots / savingsTarget / dailySpendingLimit write goes
// through this ONE path: the durable sync queue, entityId = uid,
// data = the field map. The queue persists across restarts, retries
// with bounded backoff, dead-letters after the retry budget, and is
// visible in the existing SyncStatusDrawer — so a failed or offline
// write is surfaced in the existing sync state instead of being
// swallowed by .catch(()=>{}) as the old unqueued 2-segment
// safeSetDoc calls were.
//
// Why not make safeSetDoc queue every 2-segment users/{uid} write?
// That path is also used for OTHER users' documents (admin flows);
// silently queueing those under the signed-in user's queue would
// replay them with the wrong identity and target. The explicit
// entity types here can only ever write the owner's own document
// (see resolveTaskDocRef in syncTransport.ts).

import { syncQueue } from './syncQueue';
import type { UserDocEntityType } from '../utils/userDocSync';

export type { UserDocEntityType };

/**
 * Queue a merge write of `fields` into users/{uid}. Returns false
 * only when there is no uid to write for (guest — callers keep the
 * local-only behaviour and never call this).
 */
export function writeUserDocFields(
  uid: string,
  group: UserDocEntityType,
  fields: Record<string, unknown>,
): boolean {
  if (!uid) return false;
  return syncQueue.enqueue(group, uid, 'upsert', uid, fields) !== '';
}

/** True while this device's own write for the group is still queued. */
export function isUserDocWritePending(uid: string, group: UserDocEntityType): boolean {
  return syncQueue.isEntityPending(group, uid);
}

/** True when the group's write gave up and sits in the dead-letter list. */
export function isUserDocWriteFailed(uid: string, group: UserDocEntityType): boolean {
  return syncQueue.isEntityInDeadLetter(group, uid);
}

/**
 * Subscribe to the group's write state ('pending' | 'failed' |
 * 'synced') so cards can show honest sync state. Fires immediately
 * with the current state, then on every queue change.
 */
export function subscribeUserDocWriteState(
  uid: string,
  group: UserDocEntityType,
  listener: (state: 'pending' | 'failed' | 'synced') => void,
): () => void {
  const emit = () => {
    if (isUserDocWriteFailed(uid, group)) listener('failed');
    else if (isUserDocWritePending(uid, group)) listener('pending');
    else listener('synced');
  };
  const unsubscribe = syncQueue.subscribe(emit);
  emit();
  return unsubscribe;
}
