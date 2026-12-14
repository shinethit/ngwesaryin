// [v7.7.4] WiseFlow #2 — Bills & subscriptions hub, DERIVED ONLY.
// There is no bills entity and no new synced data: a "bill" is
// either (a) an active payable debt with a due date, or (b) a
// repeating expense pattern found in the user's own history
// (same name + category, monthly-ish cadence). The dormant
// RecurringTransaction type (types.ts) has no state, UI or sync
// behind it, so it is NOT revived here — deriving from history
// needs no migration and can never disagree with the records.
// Reminders are in-app only (this card + Action Center); nothing
// is sent anywhere. One-tap paid creates a normal expense through
// the existing creation path (caller side), never automatically.

import type { Transaction } from '../types';
import { isReconcileTransaction } from './financialHealth';
import { isTransferTransaction } from './walletBalance';

export type BillKind = 'debt' | 'repeating';
export type LeakKind = 'duplicate' | 'price-up' | 'stale';

export interface BillItem {
  id: string;
  kind: BillKind;
  name: string;
  /** Expected amount in MMK (converted by caller for debts). */
  amountMMK: number;
  /** Raw amount in the source wallet's currency (repeating only). */
  rawAmount: number;
  categoryId: string;
  walletId: string;
  /** Next expected / due date, YYYY-MM-DD. */
  dueDate: string;
  /** Whole days from today to dueDate; negative = overdue. */
  daysUntil: number;
  occurrences: number;
  lastDate: string | null;
  leaks: LeakKind[];
}

export interface DebtBillInput {
  id: string;
  personName: string;
  type: string;
  status: string;
  dueDate?: string;
  walletId: string;
  remainingMMK: number;
}

const DAY_MS = 86400000;

export function daysBetween(from: string, to: string): number {
  const a = Date.parse(`${from}T00:00:00Z`);
  const b = Date.parse(`${to}T00:00:00Z`);
  if (!Number.isFinite(a) || !Number.isFinite(b)) return 0;
  return Math.round((b - a) / DAY_MS);
}

function addDays(date: string, days: number): string {
  const t = Date.parse(`${date}T00:00:00Z`) + days * DAY_MS;
  return new Date(t).toISOString().slice(0, 10);
}

export function normalizeBillName(raw: string): string {
  return raw.trim().toLowerCase().replace(/\s+/g, ' ');
}

function median(nums: number[]): number {
  const s = [...nums].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
}

/**
 * Repeating expense patterns: group expense records (transfers and
 * reconcile lines excluded) by normalized note-or-shop + category
 * + WALLET (repair MED-3: amounts in different wallets/currencies
 * must never merge into one median — mark-paid writes rawAmount
 * back into walletId, so a cross-currency median would write
 * wrong money).
 * A group is a bill when it has >= 2 records whose median gap is
 * 20-45 days (monthly-ish), at least half its gaps fall in
 * 20-45 days, and no gap is < 10 or > 75 days (repair LOW:
 * irregular [7,53] cadence is not a monthly bill). A shop-only
 * label (no note, e.g. generic monthly shop spend) needs >= 3
 * records — two grocery trips are not a bill. Future-dated
 * records are ignored (a bill cannot be derived from the future).
 * RECENCY CUTOFF (repair HIGH-2): a repeating bill whose expected
 * date is more than 45 days past is treated as ended and is NOT
 * shown at all — an ancient pair (e.g. two payments in 2024)
 * must never sit as a permanently overdue top bill or Action
 * Center priority-1. Within 15-45 days past it shows with the
 * stale leak wording ("check whether you still need it"), which
 * is separate from the overdue countdown. This matches the
 * >45-day exclusion already used for required money.
 * Next expected date = last + median gap.
 * Amount = median of the last up-to-3 amounts (MMK via converter).
 * Leak flags, all from the user's own history:
 *  - duplicate: another bill shares the normalized name (different
 *    category or wallet) — possibly paying the same thing twice.
 *  - price-up: latest amount >= 20% above the median of earlier ones.
 *  - stale: expected date passed by > 14 days with no payment —
 *    check whether it is still needed / still being charged.
 */
export const REPEATING_STALE_CUTOFF_DAYS = 45;
export function repeatingBills(
  transactions: Transaction[],
  today: string,
  convertTxToMMK: (t: Transaction, amount?: number) => number,
): BillItem[] {
  const groups = new Map<string, Transaction[]>();
  for (const t of transactions) {
    if (t.type !== 'expense' || isTransferTransaction(t)) continue;
    if (isReconcileTransaction(t) || t.savingsPotId) continue;
    if (!t.date || !(t.amount > 0)) continue;
    if (t.date > today) continue; // future-dated: not a pattern yet
    const label = (t.note || t.shopName || '').trim();
    if (!label) continue;
    const key = `${normalizeBillName(label)}|${t.category}|${t.walletId}`;
    const arr = groups.get(key);
    if (arr) arr.push(t);
    else groups.set(key, [t]);
  }

  const bills: BillItem[] = [];
  for (const [key, rows] of groups) {
    if (rows.length < 2) continue;
    // Shop-only label (generic spend at a shop, no note): require
    // a stronger pattern before calling it a bill.
    const shopOnly = rows.every((t) => !(t.note || '').trim());
    if (shopOnly && rows.length < 3) continue;
    const sorted = [...rows].sort((a, b) => (a.date < b.date ? -1 : 1));
    const gaps: number[] = [];
    for (let i = 1; i < sorted.length; i++) {
      gaps.push(daysBetween(sorted[i - 1].date, sorted[i].date));
    }
    const gap = median(gaps);
    if (gap < 20 || gap > 45) continue;
    const inCadence = gaps.filter((g) => g >= 20 && g <= 45).length;
    if (inCadence * 2 < gaps.length) continue;
    if (gaps.some((g) => g < 10 || g > 75)) continue;
    const last = sorted[sorted.length - 1];
    const recent = sorted.slice(-3);
    const amountMMK = median(recent.map((t) => convertTxToMMK(t)));
    const dueDate = addDays(last.date, Math.round(gap));
    const daysUntil = daysBetween(today, dueDate);
    if (daysUntil < -REPEATING_STALE_CUTOFF_DAYS) continue; // ended
    const leaks: LeakKind[] = [];
    if (sorted.length >= 3) {
      const earlier = sorted.slice(0, -1).map((t) => convertTxToMMK(t));
      const base = median(earlier);
      if (base > 0 && convertTxToMMK(last) >= base * 1.2) leaks.push('price-up');
    }
    if (daysUntil < -14) leaks.push('stale');
    bills.push({
      id: `rep:${key}`,
      kind: 'repeating',
      name: (last.note || last.shopName || '').trim(),
      amountMMK,
      rawAmount: median(recent.map((t) => t.amount)),
      categoryId: last.category,
      walletId: last.walletId,
      dueDate,
      daysUntil,
      occurrences: sorted.length,
      lastDate: last.date,
      leaks,
    });
  }

  // Duplicate pass: same normalized name on 2+ bills.
  const byName = new Map<string, number>();
  for (const b of bills) {
    const n = normalizeBillName(b.name);
    byName.set(n, (byName.get(n) ?? 0) + 1);
  }
  for (const b of bills) {
    if ((byName.get(normalizeBillName(b.name)) ?? 0) > 1 && !b.leaks.includes('duplicate')) {
      b.leaks.push('duplicate');
    }
  }
  return bills;
}

/** Payable debts with a due date, as bills. Settled/receivable/
 *  no-due-date debts are not bills (same rule as requiredThisCycle). */
export function debtBills(debts: DebtBillInput[], today: string): BillItem[] {
  const out: BillItem[] = [];
  for (const d of debts) {
    if (d.type !== 'payable' || d.status !== 'active' || !d.dueDate) continue;
    if (!(d.remainingMMK > 0)) continue;
    out.push({
      id: `debt:${d.id}`,
      kind: 'debt',
      name: d.personName,
      amountMMK: d.remainingMMK,
      rawAmount: d.remainingMMK,
      categoryId: '',
      walletId: d.walletId,
      dueDate: d.dueDate,
      daysUntil: daysBetween(today, d.dueDate),
      occurrences: 0,
      lastDate: null,
      leaks: [],
    });
  }
  return out;
}

/** All bills, soonest (most overdue) first. */
export function allBills(
  transactions: Transaction[],
  debts: DebtBillInput[],
  today: string,
  convertTxToMMK: (t: Transaction, amount?: number) => number,
): BillItem[] {
  const bills = [...debtBills(debts, today), ...repeatingBills(transactions, today, convertTxToMMK)];
  // Debt + repeating with the same name may be ONE obligation seen
  // twice: flag duplicate on both (billsRequiredThisCycle then
  // excludes the repeating copy so required money counts it once,
  // via the debt).
  const debtNames = new Set(
    bills.filter((b) => b.kind === 'debt').map((b) => normalizeBillName(b.name)),
  );
  for (const b of bills) {
    const n = normalizeBillName(b.name);
    const clash = b.kind === 'repeating'
      ? debtNames.has(n)
      : bills.some((o) => o.kind === 'repeating' && normalizeBillName(o.name) === n);
    if (clash && !b.leaks.includes('duplicate')) b.leaks.push('duplicate');
  }
  return bills.sort((a, b) => a.daysUntil - b.daysUntil || b.amountMMK - a.amountMMK);
}

/** Repeating bills still to pay before this calendar month ends
 *  (overdue ones included) — the input that extends
 *  requiredThisCycle. Debt bills are excluded here because
 *  requiredThisCycle already counts those debts; counting both
 *  would double-count. A repeating bill whose expected date is
 *  more than one cycle stale (>45 days overdue) is treated as
 *  probably-ended and NOT counted as required money. */
export function billsRequiredThisCycle(bills: BillItem[], today: string): number {
  const [y, m] = today.split('-').map(Number);
  const last = new Date(y, m, 0);
  const pad = (n: number) => String(n).padStart(2, '0');
  const monthEnd = `${last.getFullYear()}-${pad(last.getMonth() + 1)}-${pad(last.getDate())}`;
  const debtNames = new Set(
    bills.filter((b) => b.kind === 'debt').map((b) => normalizeBillName(b.name)),
  );
  let total = 0;
  for (const b of bills) {
    if (b.kind !== 'repeating') continue;
    if (debtNames.has(normalizeBillName(b.name))) continue; // counted via debt
    if (b.dueDate > monthEnd) continue;
    if (b.daysUntil < -45) continue;
    if (Number.isFinite(b.amountMMK) && b.amountMMK > 0) total += b.amountMMK;
  }
  return total;
}
