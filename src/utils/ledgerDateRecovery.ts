// [v7.7.54] Recovery for the server ledger DATE error
// ("invalid input syntax for type date: \"1\"") that dead-lettered
// Postgres ledger writes. Pure planning logic so it is unit-testable.
export const LEDGER_DATE_RECOVERY_INTERVAL_MS = 6 * 60 * 60 * 1000;
export function isLedgerDateError(error?: string | null): boolean {
  return /invalid input syntax for type date/i.test(error || '');
}
export interface RecoveryItem { id: string; lastError?: string; entityType?: string; entityId?: string }
export function planDeadLetterRecovery<T extends RecoveryItem>(deadLetter: T[], queuedIds: Set<string>, now: number, lastRecoveryAt: number): { requeue: T[]; keep: T[]; due: boolean } {
  const due = !lastRecoveryAt || now - lastRecoveryAt >= LEDGER_DATE_RECOVERY_INTERVAL_MS;
  if (!due) return { requeue: [], keep: [...deadLetter], due };
  const requeue: T[] = []; const keep: T[] = [];
  for (const item of deadLetter) {
    if (isLedgerDateError(item.lastError) && !queuedIds.has(item.id)) requeue.push(item); else keep.push(item);
  }
  return { requeue, keep, due };
}
export function missingTxsToEnqueue<T extends { id: string }>(txs: T[], cloudTxIds: Set<string>, busyIds: Set<string>): T[] {
  const seen = new Set<string>();
  return txs.filter((t) => t?.id && !cloudTxIds.has(t.id) && !busyIds.has(t.id) && !seen.has(t.id) && (seen.add(t.id), true));
}
