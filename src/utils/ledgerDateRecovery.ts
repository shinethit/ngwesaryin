// [v7.7.54] Recovery for the server ledger DATE error
// ("invalid input syntax for type date: \"1\"") that dead-lettered
// Postgres ledger writes. Pure planning logic so it is unit-testable.
export const LEDGER_DATE_RECOVERY_INTERVAL_MS = 6 * 60 * 60 * 1000;
export function isLedgerDateError(error?: string | null): boolean {
  return /invalid input syntax for type date/i.test(error || '');
}
// [v7.7.64] The two failures the v7.7.64 server fix removes:
// WORKSPACE_ACCESS_DENIED from the Firebase-uid/Postgres-account
// identity mismatch, and serialization/deadlock 500s from parallel
// same-wallet upserts. Records dead-lettered by either must come
// back on their own once the fix is live — bounded by the same
// once-per-interval plan below, never a loop, never a delete.
export function isRecoverableLedgerError(error?: string | null): boolean {
  const e = error || '';
  return isLedgerDateError(e)
    || /WORKSPACE_ACCESS_DENIED/.test(e)
    || /could not serialize access|40001|40P01|deadlock detected/i.test(e)
    // [v7.7.90] journalEnabled/globalWalletPick had no PG storage, so
    // their queued writes failed honest-false and dead-lettered.
    // Storage exists now — those tasks must replay (server LWW by
    // timestamp makes a stale replay harmless) instead of sitting
    // in the failed list forever.
    || /Postgres route did not confirm/.test(e)
    // [v7.8.1] Pre-2026 (and post-2027) dated records failed server
    // partition maintenance: 42501 "permission denied for schema
    // public", surfaced as FORBIDDEN / LEDGER_POST_FAILED, and the
    // record dead-lettered (looked deleted after hydrate). Server
    // fix is live with this release — replay those tasks on their
    // own. Plain FORBIDDEN only: WALLET_ACCESS_DENIED (a genuine
    // foreign-wallet refusal) must stay dead-lettered.
    || /permission denied for schema/i.test(e)
    || /(^|\b)FORBIDDEN(\b|$)/.test(e)
    || /LEDGER_POST_FAILED/.test(e);
}
export function isRecoverableDeadLetter(item: RecoveryItem): boolean {
  return isRecoverableLedgerError(item.lastError)
    || item.entityType === 'globalWalletPick'
    || item.entityType === 'journalEnabled';
}
export interface RecoveryItem { id: string; lastError?: string; entityType?: string; entityId?: string }
export function planDeadLetterRecovery<T extends RecoveryItem>(deadLetter: T[], queuedIds: Set<string>, now: number, lastRecoveryAt: number): { requeue: T[]; keep: T[]; due: boolean } {
  const due = !lastRecoveryAt || now - lastRecoveryAt >= LEDGER_DATE_RECOVERY_INTERVAL_MS;
  if (!due) return { requeue: [], keep: [...deadLetter], due };
  const requeue: T[] = []; const keep: T[] = [];
  for (const item of deadLetter) {
    if (isRecoverableDeadLetter(item) && !queuedIds.has(item.id)) requeue.push(item); else keep.push(item);
  }
  return { requeue, keep, due };
}
export function missingTxsToEnqueue<T extends { id: string }>(txs: T[], cloudTxIds: Set<string>, busyIds: Set<string>): T[] {
  const seen = new Set<string>();
  return txs.filter((t) => t?.id && !cloudTxIds.has(t.id) && !busyIds.has(t.id) && !seen.has(t.id) && (seen.add(t.id), true));
}
