// [v7.6.07] Split transactions — pure helpers. One record's total
// amount can be divided across several categories (e.g. one
// supermarket receipt: food + household). Budgets, reports and
// charts count each slice under its own category; every total that
// is about the RECORD (day totals, wallet balances, income/expense
// sums, plan-limit counting) keeps using `transaction.amount`
// directly and never touches these helpers.
//
// STORAGE SHAPE (types.ts): `Transaction.splits` is optional.
// A split row is { categoryId, subCategoryId?, amount, note? }.
// [v7.6.64] A row saved from the price x qty form ALSO carries the
// optional breakdown { itemName?, price?, quantity?, unit? } — old
// amount-only rows have none of these and read exactly as before.
// The record's own `category` field is the FIRST split's category
// (the primary), and `subCategoryId` the first split's, so unsplit
// readers see exactly what they saw before. No Firestore rules
// change: the transaction rules validate only id/walletId/amount/
// type/userId/date — there is no field whitelist (firestore.rules
// shared-wallet block ~line 522, owner block ~line 646).
//
// AMOUNTS: split amounts are in the record's wallet currency, like
// `amount`. Callers convert each slice with the same wallet lookup
// they already use for the whole amount (convertToMMK per slice),
// never by converting the total and apportioning it. A row's
// `amount` is ALWAYS price x quantity (the form derives it with the
// same last-two-win anchor rule as shopping rows —
// shoppingItemMath.ts — so a stored amount never disagrees with its
// stored price/quantity; readers that sum amounts never need the
// breakdown).

import type { Transaction, TransactionItem, TransactionSplit } from '../types';
import { parseMyanmarNumber } from './myanmarDigits';
import { findMatchingItemInfo, normalizeItemName } from './itemIntelligence';
import type { UnifiedItemInfo } from './itemIntelligence';

/** One category slice of a record, in the record's wallet currency. */
export interface SplitAttribution {
  categoryId: string;
  subCategoryId?: string;
  amount: number;
  note?: string;
  /** Effective shop for this slice: the row's own shop, else the
   *  record's shop. Undefined when the record names no shop. */
  shopName?: string;
}

/** A form row in the TransactionModal split section. Amounts stay
 *  strings here (Myanmar digits allowed) until save time. `shopName`
 *  is the TYPED row shop; '' means "same as the entry shop" and is
 *  never stored (rowsToSplits drops it). [v7.6.64] `amount` is the
 *  row TOTAL (price x quantity, derived with the shopping-row
 *  anchor rule); `price`/`quantity` are the row's own boxes and
 *  `itemName`/`unit` mirror the shopping-list rows. `quantity`
 *  defaults to '1' and `unit` to the default unit, exactly like a
 *  fresh shopping row. */
/** Default unit for a split row — the same value as
 *  DEFAULT_MENU_UNIT in shopMenuUpdate.ts ('ခု'). Kept as a literal
 *  here because shopMenuUpdate imports this module (cycle). */
export const SPLIT_ROW_DEFAULT_UNIT = 'ခု';
/** The 'အခြား' (Other) unit sentinel — same value as
 *  OTHER_MENU_UNIT in shopMenuUpdate.ts. A row left on the bare
 *  sentinel stores no unit (the default applies on restore). */
export const SPLIT_ROW_OTHER_UNIT = 'အခြား';

export interface SplitFormRow {
  categoryId: string;
  subCategoryId: string;
  amount: string;
  note: string;
  shopName: string;
  itemName: string;
  price: string;
  quantity: string;
  unit: string;
}

const isFiniteNumber = (n: unknown): n is number =>
  typeof n === 'number' && Number.isFinite(n);

/** Kyat amounts have no smaller unit in practice; comparing at 2dp
 *  absorbs binary-float representation noise (e.g. 33333.33 +
 *  66666.67) without tolerating a real 1-kyat difference. */
const toKyat = (n: number): number => Math.round(n * 100) / 100;

const round2 = (n: number): number => Number(n.toFixed(2));

/**
 * [v7.6.64 F-3] The quantity a stored split breakdown / saved item
 * carries. A positive quantity is kept verbatim. A blank/cleared
 * quantity (the anchor rule leaves it cleared — the just-edited
 * field is never re-derived) is DERIVED from the other two numbers
 * when both are positive (amount / price), so the stored triple
 * stays price x quantity = amount instead of falling back to 1
 * and disagreeing with the stored amount (e.g. 12000 x 1 stored
 * against a 24000 total). With no price or no amount to derive
 * from, the quantity is 1, as before. This only fills a blank at
 * SAVE time — the form's anchor rule (typed values never
 * rewritten) is untouched.
 */
export function resolveSplitRowQuantity(price: number, quantity: number, amount: number): number {
  if (quantity > 0) return quantity;
  if (price > 0 && amount > 0) return round2(amount / price);
  return 1;
}

/** True when the record carries at least one split row. */
export function hasSplits(tx: Transaction): boolean {
  return Array.isArray(tx.splits) && tx.splits.length > 0;
}

/**
 * True when an EDIT must actively clear splits in the cloud: the
 * previous record HAD splits and the new payload has none (split
 * section switched off, or every row deleted, or the entry left
 * the general unit_qty mode). A merge write (setDoc { merge: true },
 * the sync-queue replay, the REST PATCH fallback) leaves an
 * omitted field untouched, so merely omitting `splits` resurrects
 * the stale slices on the next pull. The edit handler therefore
 * writes `splits: []` — empty is unsplit by contract (types.ts,
 * hasSplits, getSplitAttribution), and the explicit empty array
 * overwrites the stored slices through every merge path in the
 * SAME write, with no sentinel and no second write. This is the
 * v7.5.93 `items: []` precedent for the identical stale-array
 * problem. New records (no previous splits) and still-split edits
 * return false: no clearing write, behaviour exactly as today.
 */
export function shouldClearSplits(
  prevSplits: TransactionSplit[] | undefined,
  nextSplits: TransactionSplit[] | undefined,
): boolean {
  return (
    Array.isArray(prevSplits) &&
    prevSplits.length > 0 &&
    (!Array.isArray(nextSplits) || nextSplits.length === 0)
  );
}

/**
 * Effective shop for one stored split row: the row's own shop when
 * the user gave it one, else the record's shop. Blank/whitespace-only
 * counts as absent — the form never stores it, and old data never
 * has it.
 */
export function resolveSplitShopName(
  split: TransactionSplit,
  entryShopName: string | undefined,
): string | undefined {
  const row = (split.shopName || '').trim();
  if (row) return row;
  const entry = (entryShopName || '').trim();
  return entry || undefined;
}

/**
 * Per-category attribution of a record. Splits present/non-empty →
 * one attribution per split row (in stored order; the first row is
 * the primary), each carrying its effective shop ([v7.6.41] row shop
 * or the record's shop). Otherwise the whole amount under the
 * record's own category/sub-category — today's behaviour exactly. A
 * split row with a non-finite amount contributes 0 rather than NaN
 * (corrupt stored data must never poison a report total).
 * [v7.6.64] A stored row's price/qty/item-name breakdown is NOT
 * carried here: attribution is category + amount + shop only, so
 * budgets/reports/charts see identical numbers whether a row was
 * saved amount-only or with a breakdown.
 */
export function getSplitAttribution(tx: Transaction): SplitAttribution[] {
  if (hasSplits(tx)) {
    return (tx.splits as TransactionSplit[]).map((s) => ({
      categoryId: s.categoryId || 'other',
      subCategoryId: s.subCategoryId || undefined,
      amount: isFiniteNumber(s.amount) ? s.amount : 0,
      note: s.note || undefined,
      shopName: resolveSplitShopName(s, tx.shopName),
    }));
  }
  return [
    {
      categoryId: tx.category || 'other',
      subCategoryId: tx.subCategoryId || undefined,
      amount: isFiniteNumber(tx.amount) ? tx.amount : 0,
      shopName: (tx.shopName || '').trim() || undefined,
    },
  ];
}

/** One shop's portion of a record: its attributions + their sum. */
export interface SplitShopGroup {
  /** Effective shop name; undefined when the record names no shop. */
  shopName: string | undefined;
  attributions: SplitAttribution[];
  amount: number;
}

/**
 * [v7.6.41] Group a record's attributions by effective shop, in
 * first-seen order; rows sharing a shop merge into one group (their
 * amounts sum — never double-counted: each attribution lands in
 * exactly one group). An unsplit record is one group; a record with
 * no shop anywhere is one group with `shopName: undefined`. Used by
 * the Records list to render one line per shop.
 */
export function splitShopGroups(tx: Transaction): SplitShopGroup[] {
  const groups: SplitShopGroup[] = [];
  const byKey = new Map<string, SplitShopGroup>();
  for (const a of getSplitAttribution(tx)) {
    const key = a.shopName || '';
    let g = byKey.get(key);
    if (!g) {
      g = { shopName: a.shopName, attributions: [], amount: 0 };
      byKey.set(key, g);
      groups.push(g);
    }
    g.attributions.push(a);
    g.amount += a.amount;
  }
  return groups;
}

/**
 * [v7.6.41] Attribute a record's items to shops for menu updates.
 * Stored items carry no shop and no category, and split rows carry
 * no items — so when a record's split rows name DIFFERENT shops,
 * items are attributed by inferred category: the item's category
 * (from the user's own purchase history, the same matcher the entry
 * form uses) matched against the split rows' categories; the first
 * matching row's shop wins. Items with no category match, and every
 * item of an unsplit or single-shop record, go to the entry shop.
 * The menu prompt still shows the user every row before anything is
 * written, so a wrong inference is skipped, not silently applied.
 * Returns shops in first-seen order, each with at least one item.
 * `splits` is the record's STORED splits (or undefined when
 * unsplit); row shops resolve through resolveSplitShopName.
 * [v7.6.64 F-1 repair] DIRECT MATCH FIRST: a stored split row saved
 * from the price x qty form carries its own item name
 * (`s.itemName`), so an item whose normalized name matches that
 * row goes DIRECTLY to the row's effective shop — the same shop
 * the live save prompt chose (splitRowMenuCandidates). The
 * category inference below is only the fallback for rows/items
 * without a stored name (old amount-only splits, parked shopping
 * items). Without this, the Menu re-apply path
 * (collectLatestItemsByShop) re-inferred every item from purchase
 * history and a first-time item in a non-primary row landed on the
 * entry/primary shop's Menu instead of its own row's shop. Each
 * item is still placed in exactly one bucket — never
 * double-counted, never dropped: the direct match only chooses
 * WHICH bucket, and unmatched items keep today's fallback.
 */
export function attributeItemsToShops(
  items: TransactionItem[],
  splits: TransactionSplit[] | undefined,
  entryShopName: string,
  suggestions: UnifiedItemInfo[],
): Map<string, TransactionItem[]> {
  const byShop = new Map<string, TransactionItem[]>();
  const put = (shop: string, item: TransactionItem) => {
    const list = byShop.get(shop);
    if (list) list.push(item);
    else byShop.set(shop, [item]);
  };
  const usable = (items || []).filter((i) => (i.name || '').trim());
  if (usable.length === 0) return byShop;
  const entryShop = (entryShopName || '').trim();
  const rows = (Array.isArray(splits) && splits.length > 0 ? splits : []).map((s) => ({
    categoryId: s.categoryId || 'other',
    shopName: resolveSplitShopName(s, entryShop),
    // [v7.6.64 F-1] The stored breakdown's own item name / amount /
    // unit, when the row has one (amount-only rows have none).
    itemName: (s.itemName || '').trim(),
    amount: isFiniteNumber(s.amount) ? s.amount : 0,
    unit: (s.unit || '').trim(),
  }));
  const distinctShops = new Set(rows.map((r) => r.shopName || ''));
  if (rows.length === 0 || distinctShops.size <= 1) {
    // One shop (or none) for the whole record: today's behaviour —
    // every item goes to the entry shop, no inference involved.
    const shop = rows[0]?.shopName || entryShop;
    if (shop) for (const item of usable) put(shop, item);
    return byShop;
  }
  for (const item of usable) {
    // [v7.6.64 F-1] Direct match: the stored row that names this
    // item (same normalized name — the app's own normalizer, so
    // "ဆန် 1 ပြည်" matches a stored "ဆန်"). Same name in several
    // rows disambiguates by stored amount first (a split-saved
    // item's amount IS its row total), then by unit, then by row
    // order — deterministic, first row wins remaining ties.
    const itemKey = normalizeItemName(item.name).key;
    let direct: (typeof rows)[number] | undefined;
    if (itemKey) {
      let bestScore = -1;
      for (const r of rows) {
        if (!r.itemName || normalizeItemName(r.itemName).key !== itemKey) continue;
        const amountMatch = toKyat(r.amount) === toKyat(item.amount || 0) ? 2 : 0;
        const unitMatch =
          r.unit && (item.unit || '').trim() && r.unit === (item.unit || '').trim() ? 1 : 0;
        const score = amountMatch + unitMatch;
        if (score > bestScore) {
          bestScore = score;
          direct = r;
        }
      }
    }
    if (direct) {
      put(direct.shopName || entryShop || '', item);
      continue;
    }
    const match = findMatchingItemInfo(item.name, suggestions);
    const row = match?.categoryId
      ? rows.find((r) => r.categoryId === match.categoryId)
      : undefined;
    put(row?.shopName || entryShop || '', item);
  }
  // A blank-shop bucket (no shop anywhere) carries nothing a menu
  // update can use — drop it so no empty candidate is built.
  byShop.delete('');
  return byShop;
}

/**
 * [v7.6.70] Is the whole-record Shopping List table redundant for
 * this split record? TRUE only when EVERY item in `tx.items`
 * matches (normalized name + kyat-exact amount) an as-yet-unused
 * stored split row, AND every amount-bearing row is named — so
 * each row-line already shows everything the table would show,
 * with its own shop. Anything else (an unmatched item, an
 * unnamed amount-bearing row, an unsplit record) keeps the table:
 * the list never guesses an item onto a line, and never hides
 * item detail the lines do not carry. The kept table's header is
 * labeled as the record total (TransactionsView). A blank-named
 * item can match no row, so it keeps the table too. Two stored
 * rows sharing one name + amount each cover one item (multiset
 * matching) — the lines show the name on both rows either way,
 * so hiding the table loses nothing visible.
 */
export function splitItemsExactlyCovered(tx: Transaction): boolean {
  if (!hasSplits(tx)) return false;
  const splits = tx.splits as TransactionSplit[];
  for (const s of splits) {
    const amount = isFiniteNumber(s.amount) ? s.amount : 0;
    if (amount > 0 && !(s.itemName || '').trim()) return false;
  }
  const items = tx.items || [];
  const rowKeys = new Map<string, number>();
  for (const s of splits) {
    const name = (s.itemName || '').trim();
    if (!name) continue;
    const key = normalizeItemName(name).key;
    if (!key) continue;
    const k = key + '|' + toKyat(isFiniteNumber(s.amount) ? s.amount : 0);
    rowKeys.set(k, (rowKeys.get(k) ?? 0) + 1);
  }
  for (const it of items) {
    const name = (it.name || '').trim();
    if (!name) return false;
    const key = normalizeItemName(name).key;
    if (!key) return false;
    const k = key + '|' + toKyat(isFiniteNumber(it.amount) ? it.amount : 0);
    const remaining = rowKeys.get(k) ?? 0;
    if (remaining <= 0) return false;
    rowKeys.set(k, remaining - 1);
  }
  return true;
}

/** Sum of the given splits' amounts (0 for absent/empty). */
export function splitsTotal(splits: TransactionSplit[] | undefined): number {
  if (!Array.isArray(splits)) return 0;
  return splits.reduce((sum, s) => sum + (isFiniteNumber(s.amount) ? s.amount : 0), 0);
}

/** Total minus the splits' sum — the amount still unassigned. */
export function splitRemainder(total: number, splits: TransactionSplit[] | undefined): number {
  return toKyat(total) - toKyat(splitsTotal(splits));
}

/** Validation failure reason, or null when the splits are saveable:
 *  at least one row, every row has a category, every amount > 0, and
 *  the slices sum EXACTLY to the record total (kyat-exact at 2dp;
 *  no looser tolerance). */
export type SplitValidationError =
  | 'empty'
  | 'missing-category'
  | 'non-positive-amount'
  | 'unbalanced';

export function validateSplits(
  splits: TransactionSplit[] | undefined,
  total: number,
): SplitValidationError | null {
  if (!Array.isArray(splits) || splits.length === 0) return 'empty';
  if (splits.some((s) => !s.categoryId)) return 'missing-category';
  if (splits.some((s) => !isFiniteNumber(s.amount) || s.amount <= 0)) return 'non-positive-amount';
  if (toKyat(splitsTotal(splits)) !== toKyat(total)) return 'unbalanced';
  return null;
}

/**
 * Sum of the attributions matching a predicate, in the record's
 * wallet currency. The fallback (unsplit record) is the whole
 * amount when its single attribution matches, else 0 — so budget
 * "spent in these categories" and "everything else" (General pool)
 * both stay exact.
 */
export function splitAmountMatching(
  tx: Transaction,
  matches: (a: SplitAttribution) => boolean,
): number {
  return getSplitAttribution(tx)
    .filter(matches)
    .reduce((sum, a) => sum + a.amount, 0);
}

/** The two default rows when the split section is switched on:
 *  row 1 mirrors the record's current primary category, row 2 is
 *  blank for the user to pick. Both rows inherit the entry shop
 *  (shopName ''). [v7.6.64] Both start with an empty price, quantity
 *  '1' and the default unit — the same starting state as a fresh
 *  shopping row — so typing a price alone derives the row total. */
export function defaultSplitRows(categoryId: string, subCategoryId: string): SplitFormRow[] {
  return [
    { categoryId, subCategoryId, amount: '', note: '', shopName: '', itemName: '', price: '', quantity: '1', unit: SPLIT_ROW_DEFAULT_UNIT },
    { categoryId: '', subCategoryId: '', amount: '', note: '', shopName: '', itemName: '', price: '', quantity: '1', unit: SPLIT_ROW_DEFAULT_UNIT },
  ];
}

/** [v7.6.75 2-F1] Rows restored when the split section is switched
 *  back ON: the PARKED rows survive toggling off (the B2 comment at
 *  the split-off gate promises "toggle split back on and nothing is
 *  lost"), so switching on must restore them — row 1 re-synced to
 *  the primary category, exactly as a primary pick syncs it — and
 *  must only seed fresh defaults when no rows are parked (a fresh
 *  open or an unsplit record). Seeding defaults over parked rows
 *  wiped the unnamed row, blinded the split-off gate, and let the
 *  next save silently drop its amount. */
export function splitRowsOnToggleOn(
  parkedRows: SplitFormRow[],
  categoryId: string,
  subCategoryId: string,
): SplitFormRow[] {
  if (parkedRows.length === 0) return defaultSplitRows(categoryId, subCategoryId);
  return syncSplitRowToPrimary(parkedRows, categoryId, subCategoryId);
}

/** [v7.6.30] The row appended by "Add row": copies the LAST row's
 *  category + sub-category, so the user only re-picks when the
 *  category changes. [v7.6.41] The last row's shop carries over too
 *  (same-shop splits are the common case). [v7.6.64] The last row's
 *  unit carries over for the same reason. Amount, note, item name
 *  and price NEVER carry over (always start empty); quantity resets
 *  to '1'. A blank last row (or no rows at all) yields a blank row,
 *  exactly as before. The copied fields stay fully editable —
 *  starting values, not links. */
export function nextSplitRow(rows: SplitFormRow[]): SplitFormRow {
  const last = rows[rows.length - 1];
  return {
    categoryId: last?.categoryId || '',
    subCategoryId: last?.subCategoryId || '',
    amount: '',
    note: '',
    shopName: last?.shopName || '',
    itemName: '',
    price: '',
    quantity: '1',
    unit: last?.unit || SPLIT_ROW_DEFAULT_UNIT,
  };
}

/** Restore a stored split record into form rows (edit mode), or
 *  null when the record has no splits (section stays off). A stored
 *  row shop restores verbatim — even when it equals the entry shop:
 *  it was typed explicitly, so it must not silently become
 *  "inherit" and follow a later entry-shop edit. Rows that inherited
 *  (nothing stored) restore as '' and keep following the entry shop.
 *  [v7.6.64 D4] Rows stored WITH a price x qty breakdown restore it
 *  exactly (item name, price, quantity, unit). OLD amount-only rows
 *  (no stored breakdown) restore with the D4 rule: price = amount,
 *  quantity = 1, total = amount, item name empty, unit the default —
 *  so the row total is unchanged and the first price/qty edit
 *  re-derives from it, exactly like a restored shopping row. */
export function splitRowsFromTransaction(tx: Transaction): SplitFormRow[] | null {
  if (!hasSplits(tx)) return null;
  return (tx.splits as TransactionSplit[]).map((s) => {
    const amount = s.amount > 0 ? String(s.amount) : '';
    const hasBreakdown = isFiniteNumber(s.price) && (s.price as number) > 0;
    return {
      categoryId: s.categoryId || '',
      subCategoryId: s.subCategoryId || '',
      amount,
      note: s.note || '',
      shopName: (s.shopName || '').trim(),
      itemName: (s.itemName || '').trim(),
      price: hasBreakdown
        ? String(s.price)
        : amount,
      quantity: hasBreakdown && isFiniteNumber(s.quantity) && (s.quantity as number) > 0
        ? String(s.quantity)
        : '1',
      unit: (s.unit || '').trim() || SPLIT_ROW_DEFAULT_UNIT,
    };
  });
}

/** Form rows → stored splits. Never drops a row: an empty category
 *  or a zero/blank amount survives as-is so validateSplits can
 *  reject it with the right reason at save time. A blank row shop
 *  (inherit) is never stored — the row reads the entry shop back.
 *  [v7.6.64] The price x qty breakdown is stored ONLY when the row
 *  has a real price (> 0): then price, quantity (default 1 when the
 *  box is blank/invalid) and unit travel with the row, and the item
 *  name travels when named. Amount-only rows (no price typed) keep
 *  the exact old stored shape — old readers and old records are
 *  unaffected, and D4 restores them on edit. A bare 'အခြား' unit
 *  sentinel stores no unit (the default applies on restore). */
export function rowsToSplits(rows: SplitFormRow[]): TransactionSplit[] {
  return rows.map((r) => {
    const price = parseMyanmarNumber(r.price) || 0;
    const quantity = parseMyanmarNumber(r.quantity) || 0;
    const amount = parseMyanmarNumber(r.amount) || 0;
    const unit = (r.unit || '').trim();
    return {
      categoryId: r.categoryId,
      ...(r.subCategoryId ? { subCategoryId: r.subCategoryId } : {}),
      amount,
      ...(r.note.trim() ? { note: r.note.trim() } : {}),
      ...(r.shopName.trim() ? { shopName: r.shopName.trim() } : {}),
      ...(r.itemName.trim() ? { itemName: r.itemName.trim() } : {}),
      ...(price > 0
        ? {
            price,
            // [v7.6.64 F-3] A cleared quantity derives from
            // amount / price so the stored triple stays consistent.
            quantity: resolveSplitRowQuantity(price, quantity, amount),
            ...(unit && unit !== SPLIT_ROW_OTHER_UNIT ? { unit } : {}),
          }
        : {}),
    };
  });
}

/**
 * [v7.6.64] Split rows as stored transaction items: one item per
 * NAMED row with a positive total (name, price, quantity, amount =
 * row total, unit). Unnamed rows produce NO item — there is no name
 * to learn, compare or put on a menu; their amount/category/shop
 * still travel in the splits themselves. The caller resolves the
 * unit (resolveSavedMenuUnit) exactly as for shopping items. Used
 * for `Transaction.items` on a split-on save, so item history and
 * price comparison keep learning split purchases.
 */
export function splitRowItems(rows: SplitFormRow[]): TransactionItem[] {
  return rows
    .filter((r) => (r.itemName || '').trim() && (parseMyanmarNumber(r.amount) || 0) > 0)
    .map((r) => {
      // [v7.6.64 F-3] Same stored quantity as rowsToSplits: a
      // cleared quantity derives from amount / price, so the
      // saved item (the Records price x qty line reads it) agrees
      // with its split slice.
      const price = parseMyanmarNumber(r.price) || 0;
      const quantity = parseMyanmarNumber(r.quantity) || 0;
      const amount = parseMyanmarNumber(r.amount) || 0;
      return {
        name: r.itemName.trim(),
        price,
        quantity: resolveSplitRowQuantity(price, quantity, amount),
        amount,
        unit: (r.unit || '').trim() || SPLIT_ROW_DEFAULT_UNIT,
      };
    });
}

/**
 * [v7.6.66 B2] Split-off loss in the PARKED split rows: the sums
 * of the unnamed rows' amounts and the named rows' amounts, or
 * null when no money would actually be lost. Turning split off
 * and saving drops the unnamed amounts entirely (the slices are
 * cleared and the saved total is recomputed from the named rows
 * only) — but only when BOTH kinds of row carry money: with no
 * named row the recompute is skipped and the typed total
 * survives, and with no unnamed row nothing is dropped. The
 * caller gates the warning on non-null, so the dialog fires
 * exactly when money would be lost. Amounts parse exactly as
 * rowsToSplits parses them (parseMyanmarNumber on the row's
 * displayed total).
 */
export function splitOffWarningAmounts(
  rows: SplitFormRow[],
): { unnamed: number; named: number } | null {
  let unnamed = 0;
  let named = 0;
  for (const r of rows) {
    const amount = parseMyanmarNumber(r.amount) || 0;
    if (amount <= 0) continue;
    if ((r.itemName || '').trim()) named += amount;
    else unnamed += amount;
  }
  return unnamed > 0 && named > 0 ? { unnamed, named } : null;
}

/**
 * [v7.6.64] Menu-update candidates for a split-on save: each NAMED
 * row's item goes DIRECTLY to that row's effective shop (the row's
 * own shop, else the entry shop) — no category inference, because
 * the row already says where it was bought. One candidate per shop
 * in first-seen order; rows sharing a shop merge (each row lands in
 * exactly one shop bucket — never double-counted). Unnamed rows
 * yield no candidate: a menu line needs a name, and inventing one
 * from the row's category would put an item the user did not buy
 * on a menu. Rows with no shop anywhere (blank row shop + blank
 * entry shop) yield no candidate either, exactly like
 * attributeItemsToShops' blank-shop drop. Unsplit entries and the
 * shop-menu reapply path keep using attributeItemsToShops — which
 * now direct-matches stored named rows itself (F-1), so re-apply
 * agrees with this live-save path row for row.
 */
export function splitRowMenuCandidates(
  rows: SplitFormRow[],
  entryShopName: string,
): Map<string, TransactionItem[]> {
  const byShop = new Map<string, TransactionItem[]>();
  const entryShop = (entryShopName || '').trim();
  for (const r of rows) {
    if (!(r.itemName || '').trim()) continue;
    if ((parseMyanmarNumber(r.amount) || 0) <= 0) continue;
    const shop = (r.shopName || '').trim() || entryShop;
    if (!shop) continue;
    // [v7.6.64 F-3] Same stored quantity as rowsToSplits /
    // splitRowItems: a cleared quantity derives from amount /
    // price, never 0 and never a stale 1 against the amount.
    const price = parseMyanmarNumber(r.price) || 0;
    const quantity = parseMyanmarNumber(r.quantity) || 0;
    const amount = parseMyanmarNumber(r.amount) || 0;
    const item: TransactionItem = {
      name: r.itemName.trim(),
      price,
      quantity: resolveSplitRowQuantity(price, quantity, amount),
      amount,
      unit: (r.unit || '').trim() || SPLIT_ROW_DEFAULT_UNIT,
    };
    const list = byShop.get(shop);
    if (list) list.push(item);
    else byShop.set(shop, [item]);
  }
  return byShop;
}

/**
 * "Remaining → this row": the amount that would make this row
 * absorb everything not assigned to the OTHER rows. Returns '' when
 * the remainder is not positive (nothing left to fill).
 * [v7.6.64 D3] `total` is the DISPLAYED top amount at tap time.
 * When split rows drive the total the form is already balanced, so
 * the remainder is 0 and this is a no-op; when the user typed a
 * larger amount before splitting, it fills the gap. The modal
 * writes the result as price = remainder, quantity = 1 AND amount =
 * remainder together, so the row total re-derives to the same top
 * amount — writing the amount alone would leave price/qty stale.
 */
export function fillRemainderAmount(total: number, rows: SplitFormRow[], index: number): string {
  const others = rows.reduce(
    (sum, r, i) => (i === index ? sum : sum + (parseMyanmarNumber(r.amount) || 0)),
    0,
  );
  const remainder = toKyat(total) - toKyat(others);
  return remainder > 0 ? String(remainder) : '';
}

/** Keep row 1 in sync with the primary category picker (two-way:
 *  the modal calls this when the primary pick changes, and updates
 *  the primary state when row 1 changes). Other rows untouched. */
export function syncSplitRowToPrimary(
  rows: SplitFormRow[],
  categoryId: string,
  subCategoryId: string,
): SplitFormRow[] {
  if (rows.length === 0) return rows;
  return rows.map((r, i) =>
    i === 0 ? { ...r, categoryId, subCategoryId } : r,
  );
}
