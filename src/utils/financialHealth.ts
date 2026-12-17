// [v7.7.38] The financial-health tier/score feature was REMOVED
// (user order 2026-12-17): its three surfaces computed one tier
// name from three different scopes, the Budget instance fed 0
// debts/balance, and its detail link was a dead end. This module
// keeps ONLY the reconcile discriminator, which ~25 files import.
//
// [v7.6.72] Reconcile (Balance Adjustment) transactions are
// corrections, not real income/expense — they must never count in
// totals. The dedicated category id is the single discriminator:
// record-mode reconciles carry it on the transaction itself (the
// sub_rec_* subcategories ride under it), for both the surplus
// (income) and deficit (expense) sides. Direct-mode reconciles
// write no transaction at all, so nothing to exclude.
export const RECONCILE_CATEGORY_ID = 'cat_reconcile';

export function isReconcileTransaction(tx: { category?: string | null }): boolean {
  return tx.category === RECONCILE_CATEGORY_ID;
}
