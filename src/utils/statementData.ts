// [v7.6.27] PDF statement data — pure aggregation for the Reports
// "PDF စာရင်းရှင်းတမ်း" print view. The numbers MUST match the
// in-app Reports tab, so this reuses the same rules the Donut chart
// uses: split-aware attribution (getSplitAttribution), transfers
// excluded (isTransferTransaction), per-wallet currency conversion
// via an injected converter (the caller passes the same converter
// AnalyticsView uses). No second aggregation path: if Reports math
// changes, this follows it through the shared helpers.
import type { Category, FuelLog, Transaction, TransactionSplit, VehicleMaintenance } from '../types';
import { getSplitAttribution, hasSplits } from './transactionSplits';
import { isTransferTransaction } from './walletBalance';
import { isReconcileTransaction } from './financialHealth'; // [v7.6.73] Reconcile rows are carried in details[] for visibility but excluded from income/expense/categories.
import { getCategoryDisplayName, formatMMK } from './formatters';
// [v7.6.45] Vehicle-log detail labels (Part B) + stale "Starex ()"
// cleanup for names saved before the empty-plate guard.
import { SERVICE_TYPE_CONFIG } from './vehicleAnalytics';
import { cleanStoredVehicleName } from './vehicleNames';
import type { Lang } from './i18n';
import { labelOf, nameOf, pick } from './i18nText';

export interface StatementSubRow {
  /** Empty/undefined sub-category groups under the General label. */
  subCategoryId: string | undefined;
  name: string;
  total: number;
  /** Share of the PARENT category (parent = 100%). Null when the
      parent total is 0 — displayed as '—', never NaN. */
  percent: number | null;
}

export interface StatementCategoryRow {
  categoryId: string;
  name: string;
  total: number;
  /** Share of TOTAL expense. Null when total expense is 0. */
  percent: number | null;
  /** Records touching this category (a split record counts once,
      under its first slice — same as the Donut chart). */
  count: number;
  subs: StatementSubRow[];
}

/** [v7.6.78] One display-only decomposition line under a detail
    row: a split slice or a shopping item of the same record.
    `amount` is converted (MMK) like the parent row; `detail` is
    the STORED price × quantity (native figures, never converted)
    or '' when no price/quantity was stored. These lines are never
    counted anywhere — the parent row keeps the whole-record
    total, and category/income/expense totals are untouched. */
export interface StatementItemLine {
  label: string;
  detail: string;
  amount: number;
}

export interface StatementDetailRow {
  id: string;
  date: string;
  label: string;
  categoryName: string;
  subName: string | null;
  type: 'income' | 'expense';
  /** Converted (MMK) whole-record total. */
  amount: number;
  isSplit: boolean;
  splitCount: number;
  /** [v7.6.73] True when this row is a reconcile (cat_reconcile)
      line: carried in details[] for visibility, excluded from
      income/expense/categories, footed only in its own section. */
  isReconcile: boolean;
  /** [v7.7.63] Statement-scope running balance AFTER this record,
      present only when the running-balance toggle is on and only
      on main (non-reconcile) rows. Absent when off, so a toggle-off
      StatementData is exactly the pre-7.7.63 shape. */
  runningBalance?: number;
  /** [v7.6.78] Display-only item lines under the row (see
      StatementItemLine). Optional: payloads saved before v7.6.78
      (the iOS preview restore path replays stored StatementData)
      carry no field; renderers treat a missing field as no lines. */
  items?: StatementItemLine[];
}

export interface StatementData {
  /** Inclusive YYYY-MM-DD bounds; null = unbounded (all time). */
  start: string | null;
  end: string | null;
  income: number;
  expense: number;
  balance: number;
  /** Expense only, largest first. Zero-spend categories omitted. */
  categories: StatementCategoryRow[];
  /** Income + expense, oldest first. A split record appears ONCE
      with its whole total plus a split marker. Reconcile rows are
      carried here too (isReconcile) for visibility, but the
      summaries above exclude them: the main detail rows foot to
      income - expense = balance, and reconcile rows foot only to
      their own section subtotal in the print view. */
  details: StatementDetailRow[];
  /** [v7.7.63] Present only when the running-balance toggle is on.
      opening = signed sum of the SAME included records (wallet +
      filter scope already applied by the caller, transfers and
      reconcile lines excluded exactly as the totals exclude them)
      dated before the period start; 0 when the period has no start.
      closing = opening + balance (the period net), by construction.
      This is the statement's own cumulative figure, NOT a wallet
      live balance: wallet initial balances and transfers never
      enter statement totals, so they never enter this either. */
  running?: { opening: number; closing: number };
}

/** Whole-number percent, rounded like the Donut chart. Null when
    the denominator is 0 (v7.5.74 percent-null convention). */
export function percentOf(part: number, whole: number): number | null {
  if (!(whole > 0)) return null;
  return Math.round((part / whole) * 100);
}

/** Income-vs-expense shares of the total money flow, for the
    statement pie/donut chart (v7.6.36). The balance is NOT a
    slice — it is income minus expense — so only two shares
    exist; the balance is shown as the chart's centre label. */
export function flowShares(
  income: number,
  expense: number,
): { incomeShare: number; expenseShare: number } {
  const total = income + expense;
  if (!(total > 0)) return { incomeShare: 0, expenseShare: 0 };
  return { incomeShare: income / total, expenseShare: expense / total };
}

export interface StatementDetailGroup {
  /** Resolved display name of the sub-category; the General label
      when the record has no sub-category. */
  subName: string;
  rows: StatementDetailRow[];
}

export interface StatementCategoryGroup {
  /** Resolved display name of the category. */
  categoryName: string;
  subs: StatementDetailGroup[];
}

/** Group detail rows category → sub-category → records (v7.6.36).
    Category order follows the bar-chart section (data.categories,
    total desc); categories that appear only in the detail list
    (income categories — the chart is expense-only) follow after,
    ordered by their group total desc. Sub-category order follows
    the chart's sub order for charted categories, otherwise group
    total desc. Records keep the date-ascending order of
    data.details within each sub-group (the sort is stable and
    rows are appended in details order). */
export function groupStatementDetails(
  data: Pick<StatementData, 'categories' | 'details'>,
  generalLabel: string,
): StatementCategoryGroup[] {
  const chartOrder = new Map<string, number>();
  const chartSubs = new Map<string, string[]>();
  data.categories.forEach((cat, i) => {
    chartOrder.set(cat.name, i);
    chartSubs.set(cat.name, cat.subs.map((s) => s.name));
  });

  const byCat = new Map<string, Map<string, StatementDetailRow[]>>();
  for (const row of data.details) {
    let subs = byCat.get(row.categoryName);
    if (!subs) {
      subs = new Map();
      byCat.set(row.categoryName, subs);
    }
    const subKey = row.subName ?? generalLabel;
    const rows = subs.get(subKey);
    if (rows) rows.push(row);
    else subs.set(subKey, [row]);
  }

  const sum = (rows: StatementDetailRow[]) =>
    rows.reduce((s, r) => s + r.amount, 0);

  const groups: StatementCategoryGroup[] = Array.from(byCat.entries()).map(
    ([categoryName, subs]) => {
      const chartSubOrder = chartSubs.get(categoryName);
      const subGroups: StatementDetailGroup[] = Array.from(subs.entries()).map(
        ([subName, rows]) => ({ subName, rows }),
      );
      subGroups.sort((a, b) => {
        if (chartSubOrder) {
          const ai = chartSubOrder.indexOf(a.subName);
          const bi = chartSubOrder.indexOf(b.subName);
          if (ai !== -1 || bi !== -1) return (ai === -1 ? 999 : ai) - (bi === -1 ? 999 : bi);
        }
        return sum(b.rows) - sum(a.rows) || a.subName.localeCompare(b.subName);
      });
      return { categoryName, subs: subGroups };
    },
  );

  groups.sort((a, b) => {
    const ai = chartOrder.get(a.categoryName);
    const bi = chartOrder.get(b.categoryName);
    if (ai !== undefined || bi !== undefined) {
      return (ai === undefined ? 999 : ai) - (bi === undefined ? 999 : bi);
    }
    const at = a.subs.reduce((s, g) => s + sum(g.rows), 0);
    const bt = b.subs.reduce((s, g) => s + sum(g.rows), 0);
    return bt - at || a.categoryName.localeCompare(b.categoryName);
  });

  return groups;
}

function generalLabel(lang: Lang): string {
  return pick('အထွေထွေ', 'General', lang);
}

function resolveCategoryName(
  categoryId: string,
  categories: Category[],
  lang: Lang,
): string {
  // getSplitAttribution normalises an empty category to 'other' —
  // that is the General bucket, not a real category id.
  if (!categoryId || categoryId === 'other') return generalLabel(lang);
  return getCategoryDisplayName(categoryId, categories, lang);
}

function resolveSubName(
  categoryId: string,
  subCategoryId: string | undefined,
  categories: Category[],
  lang: Lang,
): string {
  if (!subCategoryId) return generalLabel(lang);
  const cat = categories.find((c) => c.id === categoryId);
  const sub = cat?.subCategories?.find((s) => s.id === subCategoryId);
  if (!sub) return generalLabel(lang);
  return nameOf(sub, lang);
}

function detailLabel(
  tx: Transaction,
  categories: Category[],
  lang: Lang,
  fuelLogs?: FuelLog[],
  maintenanceLogs?: VehicleMaintenance[],
): string {
  const names = (tx.items || [])
    .map((i) => i.name)
    .filter((n) => typeof n === 'string' && n.trim().length > 0);
  if (names.length > 0) {
    const first = names.slice(0, 2).join(' · ');
    return names.length > 2 ? `${first} · +${names.length - 2}` : first;
  }
  const note = tx.note?.trim();
  if (note) return note;
  // [v7.6.73] Income "Received from": when a record has no items and
  // no note, the source is the detail label. When both note and
  // source exist, the note wins (single-label surface).
  const src = tx.source?.trim();
  if (src) return src;
  // [v7.6.45] A note-less fuel/maintenance record still has its
  // detail in the linked vehicle log — resolve it at display time
  // instead of falling back to the bare category name (the user saw
  // four bare "စက်သုံးဆီ" rows for fills that do have FuelLog
  // records). The entry-form auto-note (useTransactionHandlers)
  // covers NEW saves; this covers older saves.
  const vehicleLabel = vehicleDetailLabel(tx, fuelLogs, maintenanceLogs, lang);
  if (vehicleLabel) return vehicleLabel;
  // Pass the real category list: with [] the display-name helper falls
  // back to its legacy hardcoded map (e.g. 'အစားအသောက်နှင့် ကုန်စုံ'
  // for cat_food) instead of the user's actual category name.
  return resolveCategoryName(tx.category, categories, lang);
}

// [v7.6.45] Display-time vehicle detail for note-less, item-less
// transactions. The join is by transactionId, with the synthetic
// `tx_fuel_` / `tx_maint_` id as a fallback for logs saved before
// the link was stamped (the VehiclesView handlers create the
// transaction with exactly that id when no transactionId is set).
function findFuelLogForTx(
  fuelLogs: FuelLog[] | undefined,
  txId: string,
): FuelLog | undefined {
  if (!fuelLogs) return undefined;
  return fuelLogs.find(
    (f) => f.transactionId === txId || txId === `tx_fuel_${f.id}`,
  );
}

function findMaintenanceLogForTx(
  maintenanceLogs: VehicleMaintenance[] | undefined,
  txId: string,
): VehicleMaintenance | undefined {
  if (!maintenanceLogs) return undefined;
  return maintenanceLogs.find(
    (m) => m.transactionId === txId || txId === `tx_maint_${m.id}`,
  );
}

function vehicleDetailLabel(
  tx: Transaction,
  fuelLogs: FuelLog[] | undefined,
  maintenanceLogs: VehicleMaintenance[] | undefined,
  lang: Lang,
): string {
  const fuel = findFuelLogForTx(fuelLogs, tx.id);
  if (fuel) {
    const name = cleanStoredVehicleName(fuel.vehicleName);
    const liters = Number(fuel.liters) || 0;
    const price = Number(fuel.pricePerLiter) || 0;
    const measure =
      liters > 0
        ? price > 0
          ? `${liters.toLocaleString('en-US')} L @ ${price.toLocaleString('en-US')} Ks`
          : `${liters.toLocaleString('en-US')} L`
        : '';
    const station = (fuel.gasStation || '').trim();
    const parts = [name, measure].filter(Boolean);
    if (parts.length === 0) return '';
    return parts.join(' — ') + (station ? ` (${station})` : '');
  }
  const maint = findMaintenanceLogForTx(maintenanceLogs, tx.id);
  if (maint) {
    const name = cleanStoredVehicleName(maint.vehicleName);
    const config = SERVICE_TYPE_CONFIG[maint.serviceType];
    const serviceLabel = config
      ? labelOf(config, lang)
      : maint.serviceType;
    const title = (maint.title || '').trim();
    const workshop = (maint.workshopName || '').trim();
    const parts = [name, serviceLabel, title].filter(Boolean);
    if (parts.length === 0) return '';
    return parts.join(' — ') + (workshop ? ` (${workshop})` : '');
  }
  return '';
}

function finiteAmount(n: unknown): number {
  return typeof n === 'number' && Number.isFinite(n) ? n : 0;
}

/** [v7.6.78] Stored price × quantity text, verbatim native
    figures: "2 × 5,000 MMK ခု" (quantity × formatMMK(price), unit
    appended when present). '' when either side was not stored
    with a positive value (amount-only split rows, zero-priced
    items) — never derived from the amount, and the unit price is
    never converted: only the line amount goes through
    convertAmount. */
function priceQtyDetail(
  price: unknown,
  quantity: unknown,
  unit: string | undefined,
): string {
  if (typeof price !== 'number' || !Number.isFinite(price) || !(price > 0)) return '';
  if (typeof quantity !== 'number' || !Number.isFinite(quantity) || !(quantity > 0)) return '';
  const u = (unit || '').trim();
  return `${quantity.toLocaleString('en-US')} × ${formatMMK(price)}${u ? ` ${u}` : ''}`;
}

/** [v7.6.78] Item lines for one record, in stored order. Splits
    win when hasSplits is true, even if tx.items also exists —
    never both lists for one record. getSplitAttribution drops
    the breakdown fields (itemName / price / quantity / note /
    unit) by design (attribution is category + amount + shop
    only), so split lines are built from tx.splits directly,
    gated by hasSplits. No name is ever invented: an unnamed
    slice falls back to its note, then to its resolved category
    name. No forced balancing: line amounts are shown as
    stored/converted, even when they do not sum to the record
    total. */
function buildItemLines(
  tx: Transaction,
  categories: Category[],
  lang: Lang,
  convertAmount: (tx: Transaction, amount: number) => number,
): StatementItemLine[] {
  if (hasSplits(tx)) {
    return (tx.splits as TransactionSplit[]).map((slice) => {
      const itemName = (slice.itemName || '').trim();
      const note = (slice.note || '').trim();
      return {
        label:
          itemName ||
          note ||
          resolveCategoryName(slice.categoryId || '', categories, lang),
        detail: priceQtyDetail(slice.price, slice.quantity, slice.unit),
        amount: convertAmount(tx, finiteAmount(slice.amount)),
      };
    });
  }
  const items = tx.items || [];
  if (items.length === 0) return [];
  return items.map((item) => ({
    label: (item.name || '').trim(),
    detail: priceQtyDetail(item.price, item.quantity, item.unit),
    amount: convertAmount(tx, finiteAmount(item.amount)),
  }));
}

function inPeriod(tx: Transaction, start: string | null, end: string | null): boolean {
  // YYYY-MM-DD strings compare lexicographically. A dateless record
  // belongs to no bounded period but is included when unbounded.
  if (!tx.date) return start === null && end === null;
  if (start !== null && tx.date < start) return false;
  if (end !== null && tx.date > end) return false;
  return true;
}

export function buildStatementData(args: {
  transactions: Transaction[];
  categories: Category[];
  /** (tx, native amount) -> MMK. The caller passes AnalyticsView's
      wallet-aware converter so multi-currency records convert
      exactly as the on-screen totals do. */
  convertAmount: (tx: Transaction, amount: number) => number;
  start: string | null;
  end: string | null;
  lang: Lang;
  /** [v7.6.45] Vehicle logs for the display-time detail fallback
      (note-less fuel/maintenance rows). Optional — callers without
      the logs keep the previous category-name fallback. */
  fuelLogs?: FuelLog[];
  maintenanceLogs?: VehicleMaintenance[];
  /** [v7.7.63] Optional running-balance column (user order,
      default OFF). Off = no running fields at all. */
  showRunningBalance?: boolean;
}): StatementData {
  const { transactions, categories, convertAmount, start, end, lang, fuelLogs, maintenanceLogs, showRunningBalance } = args;

  let income = 0;
  let expense = 0;
  let opening = 0;
  const catMap = new Map<string, { total: number; count: number; subs: Map<string, number> }>();
  const details: StatementDetailRow[] = [];

  for (const tx of transactions) {
    if (isTransferTransaction(tx)) continue;
    if (!inPeriod(tx, start, end)) {
      // [v7.7.63] Opening balance: the same inclusion rules as the
      // totals below (transfers already skipped above, reconcile
      // lines excluded, same currency converter, and the caller
      // has already applied the wallet pick + Smart Filters to
      // `transactions`), for records dated strictly before the
      // period start. No start = nothing is before it (opening 0);
      // a dateless record belongs to no bounded period, so it is
      // never in the opening either; records after the end are
      // simply not in this statement.
      if (showRunningBalance && start !== null && tx.date && tx.date < start && !isReconcileTransaction(tx)) {
        opening += tx.type === 'income' ? convertAmount(tx, tx.amount) : -convertAmount(tx, tx.amount);
      }
      continue;
    }
    // [v7.6.73] Reconcile rows are carried in details[] for
    // visibility (isReconcile) but excluded from income/expense
    // and from the category map: the main sections foot to
    // income - expense = balance, and reconcile rows foot only
    // to their own section subtotal in the print view. A
    // NON-reconcile record carrying a cat_reconcile split slice
    // stays countable, including its reconcile slice.
    const isRec = isReconcileTransaction(tx);
    const total = convertAmount(tx, tx.amount);
    if (!isRec) {
      if (tx.type === 'income') income += total;
      else expense += total;
    }

    if (!isRec && tx.type === 'expense') {
      getSplitAttribution(tx).forEach((slice, sliceIdx) => {
        const sliceTotal = convertAmount(tx, slice.amount);
        const entry = catMap.get(slice.categoryId) || { total: 0, count: 0, subs: new Map() };
        entry.total += sliceTotal;
        if (sliceIdx === 0) entry.count += 1;
        const subKey = slice.subCategoryId || '';
        entry.subs.set(subKey, (entry.subs.get(subKey) || 0) + sliceTotal);
        catMap.set(slice.categoryId, entry);
      });
    }

    details.push({
      id: tx.id,
      date: tx.date || '',
      label: detailLabel(tx, categories, lang, fuelLogs, maintenanceLogs),
      categoryName: resolveCategoryName(tx.category, categories, lang),
      subName: tx.subCategoryId
        ? resolveSubName(tx.category, tx.subCategoryId, categories, lang)
        : null,
      type: tx.type,
      amount: total,
      isSplit: hasSplits(tx),
      splitCount: tx.splits?.length ?? 0,
      isReconcile: isRec,
      // [v7.6.78] Display-only decomposition; totals above are
      // computed without these lines (no double counting).
      items: buildItemLines(tx, categories, lang, convertAmount),
    });
  }

  details.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));

  // [v7.7.63] Running balance in chronological order: `details`
  // is already date-ascending (stable, so same-day records keep
  // the app's own order; dateless all-time records sort first,
  // exactly as they print). Reconcile rows carry no running
  // balance and do not move it — the totals exclude them too.
  let running: StatementData['running'];
  if (showRunningBalance) {
    let cursor = opening;
    for (const row of details) {
      if (row.isReconcile) continue;
      cursor += row.type === 'income' ? row.amount : -row.amount;
      row.runningBalance = cursor;
    }
    running = { opening, closing: cursor };
  }

  const categoryRows: StatementCategoryRow[] = Array.from(catMap.entries())
    // Zero-spend categories never appear in the statement.
    .filter(([, entry]) => entry.total > 0)
    .map(([categoryId, entry]) => {
      const subs: StatementSubRow[] = Array.from(entry.subs.entries())
        .filter(([, subTotal]) => subTotal > 0)
        .map(([subKey, subTotal]) => ({
          subCategoryId: subKey || undefined,
          name: resolveSubName(categoryId, subKey || undefined, categories, lang),
          total: subTotal,
          percent: percentOf(subTotal, entry.total),
        }))
        .sort((a, b) => b.total - a.total || a.name.localeCompare(b.name));
      return {
        categoryId,
        name: resolveCategoryName(categoryId, categories, lang),
        total: entry.total,
        percent: percentOf(entry.total, expense),
        count: entry.count,
        subs,
      };
    })
    .sort((a, b) => b.total - a.total || a.name.localeCompare(b.name));

  return {
    start,
    end,
    income,
    expense,
    balance: income - expense,
    categories: categoryRows,
    details,
    ...(running ? { running } : {}),
  };
}
