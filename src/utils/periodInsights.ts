// [v7.6.95] Period insights — previous-period bounds, the top
// category's change, time-of-day buckets, recurring-amount creep,
// the largest single expense, and the ONE rule-based next move.
// All pure; all thresholds are exported constants stated in the
// UI where the observation appears. No LLM, no new data: every
// input is the caller's already-scoped transactions.

import type { Transaction } from '../types';
import { getSplitAttribution } from './transactionSplits';
import { isReconcileTransaction } from './financialHealth';
import { isTransferTransaction } from './walletBalance';
import { getLocalDateString, shiftLocalDate } from './dateUtils';
import type { StatementBounds } from './statementPeriod';

export function inBounds(date: string, bounds: StatementBounds): boolean {
  if (!date) return bounds.start === null && bounds.end === null;
  if (bounds.start !== null && date < bounds.start) return false;
  if (bounds.end !== null && date > bounds.end) return false;
  return true;
}

/** The same-length period immediately before `bounds`, or null
 *  for the unbounded ('all') period — there is no previous all.
 *  One calendar exception: a bounds span of exactly one calendar
 *  month compares with the previous CALENDAR month (Nov 1–30 for
 *  Dec 1–31), not a same-day-count window ending the day before
 *  (Oct 31–Nov 30), because months have different lengths. Every
 *  other shape shifts by its own day count. */
export function previousBounds(bounds: StatementBounds): StatementBounds | null {
  if (bounds.start === null || bounds.end === null) return null;
  const parse = (s: string): Date =>
    new Date(Number(s.slice(0, 4)), Number(s.slice(5, 7)) - 1, Number(s.slice(8, 10)));
  const fmt = (d: Date): string => {
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  };
  const startD = parse(bounds.start);
  const endD = parse(bounds.end);
  // Exactly one calendar month: first day to last day of one month.
  const lastOfStartMonth = new Date(startD.getFullYear(), startD.getMonth() + 1, 0);
  if (startD.getDate() === 1 && fmt(endD) === fmt(lastOfStartMonth)) {
    const prevFirst = new Date(startD.getFullYear(), startD.getMonth() - 1, 1);
    const prevLast = new Date(startD.getFullYear(), startD.getMonth(), 0);
    return { start: fmt(prevFirst), end: fmt(prevLast) };
  }
  const days = Math.round((endD.getTime() - startD.getTime()) / 86400000) + 1;
  const prevEnd = shiftLocalDate(bounds.start, -1);
  const prevStart = shiftLocalDate(prevEnd, -(days - 1));
  return { start: prevStart, end: prevEnd };
}

/** Calendar-month key ('YYYY-MM') of the month before `today`. */
export function prevMonthKey(today: string): string {
  const [y, m] = today.split('-').map(Number);
  const d = new Date(y, m - 2, 1);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
}

export interface TopCategoryChange {
  categoryId: string;
  amount: number;
  prevAmount: number;
  /** Percent change vs previous period, or null when the previous
   *  amount is 0 (no percentage exists — never fabricated). */
  changePct: number | null;
}

/** Top expense category in the current period (split-aware),
 *  with its previous-period amount for the change line. */
export function topCategoryChange(
  currentTx: Transaction[],
  prevTx: Transaction[],
  convertTxToMMK: (t: Transaction, amount?: number) => number,
): TopCategoryChange | null {
  const sums = (txs: Transaction[]): Map<string, number> => {
    const map = new Map<string, number>();
    for (const t of txs) {
      if (t.type !== 'expense' || isTransferTransaction(t)) continue;
      if (isReconcileTransaction(t)) continue;
      for (const slice of getSplitAttribution(t)) {
        map.set(
          slice.categoryId,
          (map.get(slice.categoryId) || 0) + convertTxToMMK(t, slice.amount),
        );
      }
    }
    return map;
  };
  const cur = sums(currentTx);
  const prev = sums(prevTx);
  let top: TopCategoryChange | null = null;
  for (const [categoryId, amount] of cur) {
    if (!top || amount > top.amount) {
      const prevAmount = prev.get(categoryId) || 0;
      top = {
        categoryId,
        amount,
        prevAmount,
        changePct: prevAmount > 0 ? ((amount - prevAmount) / prevAmount) * 100 : null,
      };
    }
  }
  return top;
}

export interface LargestExpense {
  amount: number;
  categoryId: string;
  date: string;
}

export function largestExpenseRecord(
  periodTx: Transaction[],
  convertTxToMMK: (t: Transaction, amount?: number) => number,
): LargestExpense | null {
  let top: LargestExpense | null = null;
  for (const t of periodTx) {
    if (t.type !== 'expense' || isTransferTransaction(t)) continue;
    if (isReconcileTransaction(t)) continue;
    const amount = convertTxToMMK(t);
    if (!top || amount > top.amount) {
      top = { amount, categoryId: t.category, date: t.date };
    }
  }
  return top;
}

// --- Time of day -------------------------------------------------------
// Records carry no entry-time field (types.ts: date is YYYY-MM-DD;
// createdAt is the record-creation epoch). The hour is therefore
// taken ONLY from same-day records, where createdAt's local date
// equals the record date; backdated records are excluded and the
// excluded count is shown. Buckets are stated here and in the UI.
export const HOUR_BUCKETS = [
  { id: 'late-night', startHour: 22, endHour: 6 },
  { id: 'morning', startHour: 6, endHour: 12 },
  { id: 'afternoon', startHour: 12, endHour: 18 },
  { id: 'evening', startHour: 18, endHour: 22 },
] as const;

export type HourBucketId = (typeof HOUR_BUCKETS)[number]['id'];

/** Late-night share of timed spend at/above which the observation
 *  is shown. */
export const LATE_NIGHT_SHARE_THRESHOLD = 0.25;
/** Minimum timed records for any time-of-day observation. */
export const MIN_TIMED_RECORDS = 3;

export function bucketForHour(hour: number): HourBucketId {
  if (hour >= 22 || hour < 6) return 'late-night';
  if (hour < 12) return 'morning';
  if (hour < 18) return 'afternoon';
  return 'evening';
}

export interface HourBucketResult {
  buckets: Array<{ id: HourBucketId; amount: number; count: number }>;
  timedCount: number;
  excludedCount: number;
  timedTotal: number;
  lateNightShare: number;
  lateNightCluster: boolean;
}

export function hourBuckets(
  periodTx: Transaction[],
  convertTxToMMK: (t: Transaction, amount?: number) => number,
): HourBucketResult {
  const buckets: Array<{ id: HourBucketId; amount: number; count: number }> =
    HOUR_BUCKETS.map((b) => ({ id: b.id, amount: 0, count: 0 }));
  let timedCount = 0;
  let excludedCount = 0;
  for (const t of periodTx) {
    if (t.type !== 'expense' || isTransferTransaction(t)) continue;
    if (isReconcileTransaction(t)) continue;
    // Same-day only: the creation date must equal the record date.
    if (!Number.isFinite(t.createdAt) || getLocalDateString(t.createdAt) !== t.date) {
      excludedCount++;
      continue;
    }
    const hour = new Date(t.createdAt).getHours();
    const bucket = buckets.find((b) => b.id === bucketForHour(hour));
    if (!bucket) continue;
    bucket.amount += convertTxToMMK(t);
    bucket.count++;
    timedCount++;
  }
  const timedTotal = buckets.reduce((s, b) => s + b.amount, 0);
  const lateNight = buckets.find((b) => b.id === 'late-night');
  const lateNightShare = timedTotal > 0 ? (lateNight?.amount ?? 0) / timedTotal : 0;
  return {
    buckets,
    timedCount,
    excludedCount,
    timedTotal,
    lateNightShare,
    lateNightCluster:
      timedCount >= MIN_TIMED_RECORDS && lateNightShare >= LATE_NIGHT_SHARE_THRESHOLD,
  };
}

// --- Recurring-amount creep --------------------------------------------
// Identity = (normalized shop name, category id). Records/slices
// with no shop name are excluded — grouping by category alone
// would conflate all unshopped spend. Thresholds are stated here
// and in the UI: +20% month-on-month AND at least 10,000 MMK more.
export const CREEP_PCT_THRESHOLD = 20;
export const CREEP_MIN_INCREASE_MMK = 10000;
export const CREEP_MAX_LINES = 3;

export interface CreepGroup {
  /** First-seen display spelling of the shop name. */
  shopName: string;
  categoryId: string;
  prevAmount: number;
  curAmount: number;
  increase: number;
  pct: number;
}

export function normalizeShopName(name: string): string {
  return name.trim().replace(/\s+/g, ' ').toLowerCase();
}

export function creepGroups(
  scopedTx: Transaction[],
  convertTxToMMK: (t: Transaction, amount?: number) => number,
  today: string,
): CreepGroup[] {
  const curKey = today.slice(0, 7);
  const prevKey = prevMonthKey(today);
  interface Acc {
    shopName: string;
    categoryId: string;
    prev: number;
    cur: number;
  }
  const acc = new Map<string, Acc>();
  for (const t of scopedTx) {
    if (t.type !== 'expense' || isTransferTransaction(t)) continue;
    if (isReconcileTransaction(t)) continue;
    if (!t.date) continue;
    const monthKey = t.date.slice(0, 7);
    if (monthKey !== curKey && monthKey !== prevKey) continue;
    for (const slice of getSplitAttribution(t)) {
      const rawShop = (slice.shopName || '').trim();
      if (!rawShop) continue;
      const key = `${normalizeShopName(rawShop)}\u0000${slice.categoryId}`;
      const entry = acc.get(key) || {
        shopName: rawShop,
        categoryId: slice.categoryId,
        prev: 0,
        cur: 0,
      };
      const amt = convertTxToMMK(t, slice.amount);
      if (monthKey === curKey) entry.cur += amt;
      else entry.prev += amt;
      acc.set(key, entry);
    }
  }
  const flagged: CreepGroup[] = [];
  for (const entry of acc.values()) {
    if (entry.prev <= 0) continue;
    const increase = entry.cur - entry.prev;
    const pct = (increase / entry.prev) * 100;
    if (pct >= CREEP_PCT_THRESHOLD && increase >= CREEP_MIN_INCREASE_MMK) {
      flagged.push({
        shopName: entry.shopName,
        categoryId: entry.categoryId,
        prevAmount: entry.prev,
        curAmount: entry.cur,
        increase,
        pct,
      });
    }
  }
  flagged.sort((a, b) => b.increase - a.increase);
  return flagged.slice(0, CREEP_MAX_LINES);
}

// --- One next move ------------------------------------------------------

export type NextMoveKind =
  | 'review-budget'
  | 'review-shop'
  | 'late-night'
  | 'create-budget'
  | 'move-to-pot';

export interface NextMove {
  kind: NextMoveKind;
  /** Budget group name (review-budget / move-to-pot) or shop name
   *  (review-shop). Absent for the other kinds. */
  name?: string;
}

export interface NextMoveFacts {
  overPaceBudgetName?: string | null;
  creepShopName?: string | null;
  lateNightCluster: boolean;
  budgetCount: number;
  periodExpense: number;
  aheadBudgetName?: string | null;
  hasOpenPot: boolean;
}

/** Exactly ONE move, first match in priority order wins. When no
 *  rule matches, there is no move — the card shows steady text
 *  and invents nothing. */
export function buildNextMove(facts: NextMoveFacts): NextMove | null {
  if (facts.overPaceBudgetName) {
    return { kind: 'review-budget', name: facts.overPaceBudgetName };
  }
  if (facts.creepShopName) {
    return { kind: 'review-shop', name: facts.creepShopName };
  }
  if (facts.lateNightCluster) {
    return { kind: 'late-night' };
  }
  if (facts.budgetCount === 0 && facts.periodExpense > 0) {
    return { kind: 'create-budget' };
  }
  if (facts.aheadBudgetName && facts.hasOpenPot) {
    return { kind: 'move-to-pot', name: facts.aheadBudgetName };
  }
  return null;
}
