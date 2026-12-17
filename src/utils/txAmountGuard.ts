/**
 * [v7.7.23 DATA LOSS] Transaction amount guard.
 *
 * Report 2026-12-15: 15-20 newly entered/edited records kept their
 * category / sub-category / note but showed amount "-0 L" — the
 * amounts were gone on every device.
 *
 * Root cause chain (code evidence):
 * 1. TransactionModal validated the typed big amount (> 0) but
 *    saved the item-rows total as the amount. Named rows whose
 *    stored row amount was 0/missing (price + quantity present)
 *    made the saved total 0 while the typed amount was fine.
 * 2. useTransactionHandlers accepted amount 0 (no > 0 gate) and
 *    merge-wrote it to the cloud.
 * 3. The cloud listener treats the cloud copy as authoritative,
 *    so the zeroed copy overwrote the good local copy everywhere;
 *    the Postgres hydrate replaced the local list wholesale.
 *
 * This module is the single guard every layer shares:
 * - repairTransactionAmount: a zeroed record whose items / splits /
 *   unitPrice still carry the money gets its amount recomputed
 *   (recovery — never invents a figure: no source, stays 0).
 * - guardTxAgainstZeroOverwrite: a stale/partial payload with
 *   amount 0 or empty items never overwrites a non-zero record.
 * - mergeCloudTransaction: cloud zero/partial vs local non-zero
 *   keeps the local money fields and flags a repair push.
 * - resolveSaveAmount: the saved total is never 0 when the user
 *   typed a positive amount.
 */

export interface TxItemLike {
  name?: string;
  price?: number | string | null;
  quantity?: number | string | null;
  amount?: number | string | null;
}

export interface TxLike {
  id?: string;
  amount?: number | string | null;
  items?: TxItemLike[] | null;
  splits?: Array<{ amount?: number | string | null }> | null;
  unitPrice?: number | string | null;
  quantity?: number | string | null;
  shopName?: string | null;
  source?: string | null;
}

const num = (v: unknown): number => {
  const n = typeof v === 'number' ? v : Number(v);
  return Number.isFinite(n) ? n : 0;
};

/** One row's money: its stored amount, else price x quantity. */
export function itemAmount(item: TxItemLike): number {
  const stored = num(item?.amount);
  if (stored > 0) return stored;
  const derived = num(item?.price) * num(item?.quantity);
  return derived > 0 ? derived : 0;
}

export function itemsTotal(items?: TxItemLike[] | null): number {
  if (!Array.isArray(items)) return 0;
  return items.reduce((sum, item) => sum + itemAmount(item), 0);
}

export function splitsTotal(
  splits?: Array<{ amount?: number | string | null }> | null,
): number {
  if (!Array.isArray(splits)) return 0;
  return splits.reduce((sum, s) => sum + Math.max(0, num(s?.amount)), 0);
}

/** Money still recoverable from the record itself, or 0. */
export function recoverableAmount(tx: TxLike): number {
  const fromItems = itemsTotal(tx?.items);
  if (fromItems > 0) return fromItems;
  const fromSplits = splitsTotal(tx?.splits);
  if (fromSplits > 0) return fromSplits;
  const fromUnit = num(tx?.unitPrice) * num(tx?.quantity);
  return fromUnit > 0 ? fromUnit : 0;
}

/**
 * Recovery: amount 0/missing but items/splits/unitPrice carry the
 * money -> recompute. Non-zero amounts are never touched; a record
 * with no money source stays 0 (no invented figures).
 */
export function repairTransactionAmount<T extends TxLike>(tx: T): T {
  if (!tx || num(tx.amount) > 0) return tx;
  const recovered = recoverableAmount(tx);
  if (recovered <= 0) return tx;
  return { ...tx, amount: recovered };
}

/** Rows with their amount repaired from price x quantity. */
export function repairItemAmounts<T extends TxItemLike>(items: T[]): T[] {
  return items.map((item) =>
    num(item.amount) > 0 ? item : { ...item, amount: itemAmount(item) },
  );
}

/**
 * The amount a save must store: the rows total when it carries
 * money, otherwise the typed amount. Never 0 when the user typed
 * a positive amount.
 */
export function resolveSaveAmount(
  typedAmount: number,
  rows?: TxItemLike[] | null,
  extra = 0,
): number {
  const rowsTotal = itemsTotal(rows) + Math.max(0, num(extra));
  if (rowsTotal > 0) return rowsTotal;
  return Math.max(0, num(typedAmount));
}

/**
 * Never let a stale/partial payload zero out a record: when the
 * incoming amount is 0/missing (after repair from its own items)
 * and the existing record has money, keep the existing amount —
 * and its items/splits when the incoming ones are empty. Every
 * other incoming field still wins (category edits etc. apply).
 */
export function guardTxAgainstZeroOverwrite<T extends TxLike>(
  incoming: T,
  existing?: TxLike | null,
): T {
  const repaired = repairTransactionAmount(incoming);
  if (!existing || num(repaired.amount) > 0) return repaired;
  const existingAmount = num(existing.amount) > 0
    ? num(existing.amount)
    : recoverableAmount(existing);
  if (existingAmount <= 0) return repaired;
  const guarded: T = { ...repaired, amount: existingAmount };
  if ((!guarded.items || guarded.items.length === 0) && existing.items?.length) {
    guarded.items = existing.items;
  }
  if ((!guarded.splits || guarded.splits.length === 0) && existing.splits?.length) {
    guarded.splits = existing.splits;
  }
  return guarded;
}

/**
 * Merge a cloud copy into local state. A cloud copy that is zeroed
 * or partial must not overwrite a good local copy; when the local
 * money survives, needsRepairPush tells the caller to re-push the
 * repaired record so the cloud copy heals too.
 */
export function mergeCloudTransaction<T extends TxLike>(
  local: T | undefined | null,
  cloud: T,
): { tx: T; needsRepairPush: boolean } {
  const repairedCloud = repairTransactionAmount(cloud);
  if (!local) {
    return { tx: repairedCloud, needsRepairPush: num(cloud.amount) <= 0 && num(repairedCloud.amount) > 0 };
  }
  const merged = guardTxAgainstZeroOverwrite(repairedCloud, local);
  // Old cloud rows predate shop_name/source columns: keep the local
  // values and re-push so the cloud copy heals.
  let healedField = false;
  if (!merged.shopName && local.shopName) { merged.shopName = local.shopName; healedField = true; }
  if (!merged.source && local.source) { merged.source = local.source; healedField = true; }
  const needsRepairPush =
    (num(merged.amount) > 0 && num(cloud.amount) !== num(merged.amount)) || healedField;
  return { tx: merged, needsRepairPush };
}

/** True when a transaction payload carries no money at all. */
export function isZeroAmountTx(tx: TxLike): boolean {
  return num(tx?.amount) <= 0 && recoverableAmount(tx) <= 0;
}

/** Base identity of a transaction id: server edit versioning appends
 * `_vN` (tx_1 -> tx_1_v2). Client ids are UUID-based and never end
 * in `_v<digits>` legitimately, so stripping is safe. */
export function baseTxId(id: string): string {
  return String(id || '').replace(/_v\d+$/, '');
}

function txVersion(tx: { id?: string; version?: number | string | null }): number {
  const fromField = num(tx?.version);
  if (fromField > 0) return fromField;
  const m = /_v(\d+)$/.exec(String(tx?.id || ''));
  return m ? Number(m[1]) : 1;
}

/**
 * Collapse versioned duplicates: rows sharing a base id (local tx_1
 * plus cloud tx_1_v2/_v3 from the old hydrate merge) keep only the
 * highest version, normalized to the base id. Cleans existing
 * duplicates on the next pull; unrelated rows untouched.
 */
export function dedupeVersionedTransactions<T extends TxLike & { version?: number | string | null }>(
  list: T[],
): T[] {
  const byBase = new Map<string, T>();
  const order: string[] = [];
  for (const tx of list) {
    if (!tx || !tx.id) continue;
    const base = baseTxId(tx.id);
    const existing = byBase.get(base);
    if (!existing) {
      byBase.set(base, tx.id === base ? tx : { ...tx, id: base });
      order.push(base);
    } else if (txVersion(tx) > txVersion(existing)) {
      byBase.set(base, { ...tx, id: base });
    }
  }
  return order.map((base) => byBase.get(base)!);
}
