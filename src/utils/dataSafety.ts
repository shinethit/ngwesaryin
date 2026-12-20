// [v7.7.76] Pure data-safety decisions for the P0 fixes, kept out of
// the components so every rule is behaviour-tested directly.

/** AM-02: a direct HTTPS push confirms ONLY the ids the server
 *  actually accepted (succeededIds), never everything attempted.
 *  Partial success keeps its confirmed subset and names the
 *  remainder, so no surface can claim "all synced" while records
 *  are still unconfirmed. Ids the server returns that were never
 *  attempted are ignored; duplicates collapse. */
export function planDirectPushConfirmation(
  attemptedIds: readonly string[],
  succeededIds: readonly string[],
): { confirmedIds: string[]; remainderIds: string[]; complete: boolean } {
  const attempted = [...new Set(attemptedIds.filter(Boolean))];
  const succeeded = new Set(succeededIds);
  const confirmedIds = attempted.filter((id) => succeeded.has(id));
  const remainderIds = attempted.filter((id) => !succeeded.has(id));
  return { confirmedIds, remainderIds, complete: remainderIds.length === 0 };
}

/** AM-03: "keep mine" succeeds ONLY when the queue reports this
 *  exact entity in succeededEntityIds. Absence from the active
 *  queue is NOT success — a dead-lettered restore also leaves the
 *  active queue, and treating it as restored could lose the only
 *  visible local copy. */
export function conflictKeepMineOutcome(args: {
  entityType: string;
  entityId: string;
  succeededEntityIds: readonly { entityType: string; entityId: string }[];
  inDeadLetter: boolean;
  stillPending: boolean;
}): 'success' | 'dead-letter' | 'pending' | 'unconfirmed' {
  if (args.succeededEntityIds.some(
    (e) => e.entityType === args.entityType && e.entityId === args.entityId,
  )) return 'success';
  if (args.inDeadLetter) return 'dead-letter';
  if (args.stillPending) return 'pending';
  return 'unconfirmed';
}

/** AM-01: clearing the sync queue discards every pending upsert
 *  and delete for the target account, so it always needs an
 *  explicit confirm naming the exact count. Without a target uid
 *  clearQueue() would discard EVERY account's queue — the plan
 *  counts that honestly too. */
export function queueClearPlan(
  items: readonly { targetUid?: string }[],
  targetUid?: string,
): { count: number; requiresConfirm: boolean } {
  const count = targetUid
    ? items.filter((i) => i.targetUid === targetUid).length
    : items.length;
  return { count, requiresConfirm: count > 0 };
}

/** AM-05: which wallet the debt form opens on. An EDIT always
 *  seeds the debt's OWN wallet — the global pick must never move
 *  a debt (or reinterpret its amount in another currency) just
 *  because the form was opened. Only a NEW debt follows the pick.
 *  A deleted own wallet keeps its id (the form shows it as the
 *  current, missing wallet) instead of silently jumping to the
 *  first wallet. */
export function seedDebtWalletId(args: {
  editingWalletId?: string | null;
  initialWalletId?: string | null;
  walletIds: readonly string[];
}): string {
  if (args.editingWalletId) return args.editingWalletId;
  if (args.initialWalletId && args.walletIds.includes(args.initialWalletId)) {
    return args.initialWalletId;
  }
  return args.walletIds[0] || 'cash';
}

/** AM-05: explicitly moving an edited debt to a wallet in a
 *  DIFFERENT currency would silently reinterpret the amount, the
 *  paid amount and every repayment. Rates exist in the app, but
 *  no existing flow converts a whole debt history, so the safe
 *  rule is to block that save with a clear message. Same-currency
 *  moves, staying put, and new debts are unaffected. */
export function debtCurrencyChangeBlocked(args: {
  isEditing: boolean;
  originalCurrency?: string | null;
  selectedCurrency?: string | null;
}): boolean {
  if (!args.isEditing) return false;
  const from = (args.originalCurrency || 'MMK').toUpperCase();
  const to = (args.selectedCurrency || 'MMK').toUpperCase();
  return from !== to;
}

/** AM-06: a synchronous latch. State alone cannot stop a second
 *  Enter in the same tick (the disabled button re-renders later);
 *  tryAcquire() flips a plain boolean immediately, so the guarded
 *  mutation runs at most once until release() in a finally. */
export interface SyncLatch {
  tryAcquire: () => boolean;
  release: () => void;
  readonly held: boolean;
}
export function createSyncLatch(): SyncLatch {
  let held = false;
  return {
    tryAcquire() {
      if (held) return false;
      held = true;
      return true;
    },
    release() { held = false; },
    get held() { return held; },
  };
}

/** AM-04: ONE builder for the full backup payload. The plain JSON
 *  export and the encrypted (E2EE) export both serialise exactly
 *  this object, so the encrypted backup can never again omit fuel,
 *  maintenance, tire logs, Daily Notes or the extras while the
 *  copy promises the full dataset. Key order mirrors the previous
 *  JSON export; import is a per-collection patch, so old backups
 *  with fewer keys still restore. */
export interface FullBackupParts {
  transactions: unknown;
  debts: unknown;
  wallets: unknown;
  categories: unknown;
  budgets: unknown;
  shops: unknown;
  vehicles: unknown;
  fuelLogs: unknown;
  vehicleMaintenance: unknown;
  tirePressureLogs: unknown;
  savingsTargets: unknown;
  deletedMarkers: unknown;
  journalEntries: unknown;
  savingsPots: unknown;
  customUnits: unknown;
  customGasStations: unknown;
  dailySpendingLimit: unknown;
  plan: unknown;
  lang: unknown;
}
export function buildFullBackupPayload(parts: FullBackupParts): FullBackupParts {
  return {
    transactions: parts.transactions,
    debts: parts.debts,
    wallets: parts.wallets,
    categories: parts.categories,
    budgets: parts.budgets,
    shops: parts.shops,
    vehicles: parts.vehicles,
    fuelLogs: parts.fuelLogs,
    vehicleMaintenance: parts.vehicleMaintenance,
    tirePressureLogs: parts.tirePressureLogs,
    savingsTargets: parts.savingsTargets,
    deletedMarkers: parts.deletedMarkers,
    journalEntries: parts.journalEntries,
    savingsPots: parts.savingsPots,
    customUnits: parts.customUnits,
    customGasStations: parts.customGasStations,
    dailySpendingLimit: parts.dailySpendingLimit,
    plan: parts.plan,
    lang: parts.lang,
  };
}
