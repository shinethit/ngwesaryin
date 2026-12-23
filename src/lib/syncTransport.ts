/**
 * [v7.6.52] ONE canonical sync transport.
 *
 * Every user-data write or delete in the app executes through
 * executeSyncTask() — either as the immediate attempt inside safe*()
 * (src/lib/firebase.ts) or as the retry engine inside syncQueue's
 * processQueue(). There is no third write path: direct SDK/REST calls
 * for user data outside this module are a bug (see docs/SYNC_MECHANISM.md
 * for the audited list of the remaining direct calls and why each is
 * outside the user-data pipeline).
 *
 * Transport order per task kind (evidence-driven):
 * - Transaction DELETE: REST first. The Firestore SDK's deleteDoc()
 *   silently hangs on iOS Safari WebKit (documented in firebase.ts
 *   since v6.x, confirmed by cross-device tests); the REST DELETE is
 *   immune to it and its ok/404 response IS server confirmation.
 * - Transaction UPSERT: SDK first, REST PATCH fallback (the queue's
 *   long-standing behaviour; the listener + cloudTxIds verify it).
 * - Shared-wallet transaction DELETE: REST first (same WebKit reason),
 *   SDK fallback. Shared-wallet UPSERT: SDK first, REST fallback.
 * - UPSERT confirmation (client-core P0): a resolved SDK setDoc() is
 *   only LOCAL acceptance under offline persistence, never server
 *   confirmation. 'confirmed' requires waitForPendingWrites() server
 *   ack (bounded) or a successful REST fallback (tx/sharedTx). No ack
 *   and no REST success => 'local', queue task stays for retry.
 * - Postgres-owned paths (client-core P0): in a PG session that can
 *   route, a route that does not confirm is 'failed' — NEVER a silent
 *   Firestore fallthrough (split-brain). Non-owned paths
 *   (admin/public/visitors docRef direct) still use Firestore.
 * - Everything else: REST DELETE first (generic document path),
 *   SDK fallback. A resolved SDK call is 'local', NEVER
 *   confirmation — the queue task stays until REST (or the
 *   listener/pull observing the server absence) confirms it.
 *   (v7.6.56: the old "SDK resolve counts as confirmed for these
 *   kinds" asymmetry is gone — it let an offline-accepted delete
 *   drop its queue task while the server never heard it.)
 *
 * Outcomes:
 * - 'confirmed': the server acknowledged the write/delete.
 * - 'local': the SDK accepted the mutation locally (offline
 *   persistence) but the server has NOT confirmed it — for DELETES
 *   (SDK resolve) and for UPSERTS whose waitForPendingWrites() ack
 *   timed out/failed and whose REST fallback (tx/sharedTx) did not
 *   confirm either. The caller MUST keep the queue task so the
 *   mutation is re-attempted until confirmed. For direct safe*
 *   calls with no queue intent (admin / public paths), the
 *   caller treats 'local' as success — there is no queue task
 *   and no listener to confirm later (see safeDeleteDoc).
 * - 'failed': neither transport worked. The caller keeps/queues the
 *   task with backoff; permission-denied failures are flagged so the
 *   queue can dead-letter them instead of retrying forever.
 */

import { doc, setDoc, deleteDoc, waitForPendingWrites } from 'firebase/firestore';
import {
  auth,
  cleanForFirestore,
  db,
  handleFirestoreError,
  isPermissionError,
  isQuotaExhausted,
  OperationType,
  withTimeout,
} from './firebase';
import type { SyncQueueItem } from './syncQueue';
import { isUserDocEntityType } from '../utils/userDocSync';
import { isPostgresEngine } from './dbEngine';
import { isZeroAmountTx, repairTransactionAmount } from '../utils/txAmountGuard';
import { getInMemoryAccessToken } from './postgresApiClient';

export type SyncExecuteOutcome = 'confirmed' | 'local' | 'failed';

export interface SyncExecuteResult {
  outcome: SyncExecuteOutcome;
  /** True when the server confirmation arrived via the REST transport. */
  viaRest?: boolean;
  /** True when the failure is a permission denial (rules will keep denying). */
  permissionDenied?: boolean;
  /** True when the failure is a quota exhaustion. */
  quotaExceeded?: boolean;
  error?: string;
}

const SDK_TIMEOUT_MS = 12000;
/** Bounded wait for the server ack after an SDK upsert resolves locally. */
const SERVER_ACK_TIMEOUT_MS = 6000;

/** Parse a queue task into its Firestore document reference. */
export function resolveTaskDocRef(
  entityType: string,
  entityId: string,
  effectiveUid: string
): any {
  if (entityType === 'sharedWallets') {
    const parts = entityId.split('/');
    if (parts.length === 1 && parts[0]) {
      return doc(db, 'sharedWallets', parts[0]);
    }
    if (
      parts.length === 3 &&
      (parts[1] === 'transactions' || parts[1] === 'debts') &&
      parts[0] &&
      parts[2]
    ) {
      return doc(db, 'sharedWallets', parts[0], parts[1], parts[2]);
    }
    throw new Error(`Invalid sharedWallets entityId: ${entityId}`);
  }
  // [v7.6.101] Root-document fields merge into users/{uid} itself —
  // entityId is the uid and must equal the effective uid, so a queued
  // task can never write another user's document.
  if (isUserDocEntityType(entityType)) {
    if (entityId !== effectiveUid) {
      throw new Error(`Invalid ${entityType} entityId: ${entityId}`);
    }
    return doc(db, 'users', effectiveUid);
  }
  return doc(db, 'users', effectiveUid, entityType, entityId);
}

function isSharedTxTask(task: SyncQueueItem): { sharedDocId: string; txId: string } | null {
  if (task.entityType !== 'sharedWallets') return null;
  const parts = task.entityId.split('/');
  if (parts.length === 3 && parts[1] === 'transactions' && parts[0] && parts[2]) {
    return { sharedDocId: parts[0], txId: parts[2] };
  }
  return null;
}

function restErrorIsPermission(message: string): boolean {
  return message.includes('403') || message.toLowerCase().includes('permission');
}

function restErrorIsQuota(message: string): boolean {
  return (
    message.includes('429') ||
    message.includes('Quota') ||
    message.includes('RESOURCE_EXHAUSTED')
  );
}

export async function executeSyncTask(
  task: SyncQueueItem & { docRef?: any }
): Promise<SyncExecuteResult> {
  const effectiveUid = task.targetUid || auth.currentUser?.uid;
  // A caller-supplied docRef (safe* for admin/public paths) does not
  // need a uid; queue tasks always carry targetUid.
  if (!effectiveUid && !task.docRef) {
    return { outcome: 'failed', error: 'User not authenticated' };
  }
  if (isQuotaExhausted()) {
    return { outcome: 'failed', error: 'Quota exhausted', quotaExceeded: true };
  }

  const path =
    task.docRef?.path ||
    (task.entityType === 'sharedWallets'
      ? `sharedWallets/${task.entityId}`
      : isUserDocEntityType(task.entityType)
        ? `users/${effectiveUid}`
        : `users/${effectiveUid}/${task.entityType}/${task.entityId}`);
  const opType = task.operation === 'delete' ? OperationType.DELETE : OperationType.WRITE;

  // [v7.6.101] A root-document task must NEVER delete: the document is
  // the user record itself. Field removal is a merge write, not a delete.
  if (task.operation === 'delete' && isUserDocEntityType(task.entityType)) {
    return { outcome: 'failed', error: `${task.entityType} tasks cannot delete the user document` };
  }

  // [v7.7.23 DATA LOSS] A transaction upsert carrying no money
  // (amount 0 and nothing recoverable from items/splits) must
  // never reach the server — it would overwrite the good record
  // on every device. Repair from items/splits when possible.
  const isTxUpsert =
    task.operation === 'upsert' &&
    (task.entityType === 'transactions' || isSharedTxTask(task));
  if (isTxUpsert && task.data) {
    task = { ...task, data: repairTransactionAmount(task.data) };
    if (isZeroAmountTx(task.data)) {
      return { outcome: 'failed', error: 'Refusing zero-amount transaction write (data-loss guard)' };
    }
  }

  // Dual-engine PostgreSQL routing for signed-in PG sessions.
  // [v7.7.90] FAIL-CLOSED: on a PG host a PG-owned path must never
  // fall through to Firestore — including when the PG token is
  // missing (exchange failed / refresh lost). That fallthrough was
  // split-brain: the record landed in Firestore, PG reads on the
  // other device never saw it, and it looked like sync loss. The
  // queue keeps the task and retries until a token exists.
  if (isPostgresEngine()) {
    try {
      // isPostgresOwnedPath is exported by postgresDocRouter (client-core
      // P0 part B); typed optional so this module also compiles/runs
      // against a router build that predates it — without it, the legacy
      // Firestore fallthrough below is kept.
      const router = (await import('./postgresDocRouter')) as typeof import('./postgresDocRouter') & {
        isPostgresOwnedPath?: (path: string) => boolean;
      };
      const { canRouteDocToPostgres, routeDeleteDocToPostgres, routeSetDocToPostgres, isPostgresOwnedPath } = router;
      if (!getInMemoryAccessToken() || !canRouteDocToPostgres()) {
        if (typeof isPostgresOwnedPath === 'function' && isPostgresOwnedPath(path)) {
          return {
            outcome: 'failed',
            error: `Postgres route did not confirm ${task.operation} for ${path}; no PG session token, refusing Firestore fallthrough for Postgres-owned path`,
          };
        }
      } else {
        let routed = false;
        if (task.operation === 'delete') {
          routed = await routeDeleteDocToPostgres(path, task.idempotencyKey);
        } else {
          const payload =
            isUserDocEntityType(task.entityType)
              ? task.data || {}
              : task.entityType === 'sharedWallets'
                ? task.data || { id: task.entityId }
                : task.data || { id: task.entityId, userId: effectiveUid };
          routed = await routeSetDocToPostgres(path, payload, task.idempotencyKey);
        }
        if (routed) return { outcome: 'confirmed', viaRest: true };
        // [client-core P0] A PG-owned path that the PG route did not
        // confirm must NEVER fall through to Firestore — that writes
        // the record to the wrong engine (split-brain) while PG reads
        // never see it. Fail so the queue retries / dead-letters.
        // Non-owned paths (admin/public/visitors docRef direct) keep
        // the Firestore path below.
        if (typeof isPostgresOwnedPath === 'function' && isPostgresOwnedPath(path)) {
          return {
            outcome: 'failed',
            error: `Postgres route did not confirm ${task.operation} for ${path}; refusing Firestore fallthrough for Postgres-owned path`,
          };
        }
      }
    } catch (pgErr: any) {
      console.warn('[syncTransport] Postgres route failed:', pgErr?.message || pgErr);
      return {
        outcome: 'failed',
        error: pgErr instanceof Error ? pgErr.message : String(pgErr),
        // [v7.8.1] Propagate the denial: dropping it here made a
        // 403 FORBIDDEN retry 10x instead of dead-lettering after
        // PERMISSION_MAX_RETRIES, and hid it from recovery.
        permissionDenied: isPermissionError(pgErr),
      };
    }
  }

  if (task.operation === 'delete') {
    return executeDelete(task, effectiveUid || '', path, opType);
  }
  return executeUpsert(task, effectiveUid || '', path, opType);
}

async function executeDelete(
  task: SyncQueueItem & { docRef?: any },
  effectiveUid: string,
  path: string,
  opType: OperationType
): Promise<SyncExecuteResult> {
  const sharedTx = isSharedTxTask(task);

  // Transaction deletes: REST first (immune to the iOS WebKit hang).
  if (task.entityType === 'transactions' || sharedTx) {
    try {
      const { deleteTransactionDirectHttp, deleteSharedTransactionDirectHttp } =
        await import('./directFirestoreHttp');
      const restRes = sharedTx
        ? await deleteSharedTransactionDirectHttp(sharedTx.sharedDocId, sharedTx.txId)
        : await deleteTransactionDirectHttp(task.entityId, effectiveUid);
      if (restRes.success) {
        return { outcome: 'confirmed', viaRest: true };
      }
      console.warn('[syncTransport] REST delete failed, falling back to SDK:', restRes.error);
      if (restRes.error && restErrorIsPermission(restRes.error)) {
        return {
          outcome: 'failed',
          error: restRes.error,
          permissionDenied: true,
        };
      }
    } catch (restErr: any) {
      console.warn('[syncTransport] REST delete threw, falling back to SDK:', restErr?.message || restErr);
    }
  } else {
    // [v7.6.56] Every other delete: generic REST DELETE first, same
    // shape as the transaction path (ok/404 = confirmed, 403 =
    // permission-denied). The transaction/shared branches above are
    // left byte-for-byte alone — they are the proven paths.
    try {
      const { deleteDocumentDirectHttp } = await import('./directFirestoreHttp');
      const restRes = await deleteDocumentDirectHttp(path);
      if (restRes.success) {
        return { outcome: 'confirmed', viaRest: true };
      }
      console.warn('[syncTransport] REST delete failed, falling back to SDK:', restRes.error);
      if (restRes.error && restErrorIsPermission(restRes.error)) {
        return {
          outcome: 'failed',
          error: restRes.error,
          permissionDenied: true,
        };
      }
    } catch (restErr: any) {
      console.warn('[syncTransport] REST delete threw, falling back to SDK:', restErr?.message || restErr);
    }
  }

  try {
    const docRef = task.docRef || resolveTaskDocRef(task.entityType, task.entityId, effectiveUid);
    await withTimeout(deleteDoc(docRef), SDK_TIMEOUT_MS);
    // [v7.6.56] An SDK resolve is NEVER server confirmation for a
    // delete (offline persistence resolves locally while the
    // server never hears it) — for ANY entity kind. The queue task
    // stays until REST (or the listener) confirms; direct safe*
    // calls without a queue intent map 'local' back to success.
    return { outcome: 'local' };
  } catch (err: any) {
    handleFirestoreError(err, opType, path);
    const message = err instanceof Error ? err.message : String(err);
    return {
      outcome: 'failed',
      error: message,
      permissionDenied: isPermissionError(err),
      quotaExceeded: message.includes('resource-exhausted') || message.includes('Quota'),
    };
  }
}

async function executeUpsert(
  task: SyncQueueItem & { docRef?: any },
  effectiveUid: string,
  path: string,
  opType: OperationType
): Promise<SyncExecuteResult> {
  const sharedTx = isSharedTxTask(task);
  let sdkError: any = null;
  // [client-core P0] True when setDoc resolved (local acceptance under
  // offline persistence) but the server ack did not arrive. The write
  // is on-device, so an unconfirmed outcome is 'local', never 'failed'.
  let ackFailed = false;

  try {
    const docRef = task.docRef || resolveTaskDocRef(task.entityType, task.entityId, effectiveUid);
    const payload =
      isUserDocEntityType(task.entityType)
        ? cleanForFirestore(task.data || {})
        : task.entityType === 'sharedWallets'
          ? cleanForFirestore(task.data || { id: task.entityId })
        : cleanForFirestore(task.data || { id: task.entityId, userId: effectiveUid });
    await withTimeout(setDoc(docRef, payload, { merge: true }), SDK_TIMEOUT_MS);
    // A resolved setDoc is only local acceptance — 'confirmed' needs
    // the server ack. waitForPendingWrites always exists in the
    // production SDK; the typeof guard only covers test mocks that
    // omit it, which keep the pre-P0 'confirmed' behaviour.
    if (typeof waitForPendingWrites !== 'function') {
      return { outcome: 'confirmed' };
    }
    try {
      await withTimeout(
        waitForPendingWrites(db),
        SERVER_ACK_TIMEOUT_MS,
        'Firestore server acknowledgement timed out — saved on this device, will sync when it recovers'
      );
      return { outcome: 'confirmed' };
    } catch (ackErr: any) {
      ackFailed = true;
      console.warn(
        '[syncTransport] Upsert accepted locally, no server ack; trying REST fallback / keeping queue task:',
        ackErr?.message || ackErr
      );
    }
  } catch (err: any) {
    sdkError = err;
    handleFirestoreError(err, opType, path);
  }

  // REST fallback for transaction upserts (SDK threw, or resolved
  // locally without a server ack).
  if (task.entityType === 'transactions' && task.data) {
    try {
      const { pushTransactionsDirectHttp } = await import('./directFirestoreHttp');
      const httpRes = await pushTransactionsDirectHttp([task.data], effectiveUid);
      if (httpRes.success || httpRes.succeededIds.includes(task.entityId)) {
        console.log(`[syncTransport] Recovered tx ${task.entityId} via direct HTTPS REST push!`);
        return { outcome: 'confirmed', viaRest: true };
      }
      // When the SDK already accepted the write locally (ackFailed),
      // a REST failure is not 'failed' — fall through to 'local' so
      // the queue keeps the task instead of dead-lettering it.
      if (!ackFailed && httpRes.quotaExceeded) {
        return { outcome: 'failed', error: httpRes.error, quotaExceeded: true };
      }
      if (!ackFailed && httpRes.error && restErrorIsPermission(httpRes.error)) {
        return { outcome: 'failed', error: httpRes.error, permissionDenied: true };
      }
      if (!ackFailed && httpRes.error && restErrorIsQuota(httpRes.error)) {
        return { outcome: 'failed', error: httpRes.error, quotaExceeded: true };
      }
    } catch (httpErr: any) {
      console.warn('[syncTransport] Direct HTTP fallback attempt:', httpErr?.message || httpErr);
    }
  }

  // REST fallback for shared-wallet transaction upserts.
  if (sharedTx && task.data) {
    try {
      const { pushSharedTransactionDirectHttp } = await import('./directFirestoreHttp');
      const httpRes = await pushSharedTransactionDirectHttp(sharedTx.sharedDocId, task.data);
      if (httpRes.success) {
        return { outcome: 'confirmed', viaRest: true };
      }
      if (!ackFailed && httpRes.error && restErrorIsPermission(httpRes.error)) {
        return { outcome: 'failed', error: httpRes.error, permissionDenied: true };
      }
      if (!ackFailed && httpRes.error && restErrorIsQuota(httpRes.error)) {
        return { outcome: 'failed', error: httpRes.error, quotaExceeded: true };
      }
    } catch (httpErr: any) {
      console.warn('[syncTransport] Shared REST fallback attempt:', httpErr?.message || httpErr);
    }
  }

  // [client-core P0] Locally accepted, server never confirmed, REST
  // (tx/sharedTx) did not confirm either: 'local' — caller keeps the
  // queue task. Non-tx upserts land here directly after a missed ack.
  if (ackFailed) {
    return { outcome: 'local' };
  }

  const message = sdkError instanceof Error ? sdkError.message : String(sdkError);
  return {
    outcome: 'failed',
    error: message,
    permissionDenied: isPermissionError(sdkError),
  };
}
