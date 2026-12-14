// [v7.7.5] WiseFlow batch 2 — pure, rule-based helpers.
// No LLM, no network, no new synced data: every input is the
// caller's already-local transactions, so all of this works
// offline. Thresholds are exported constants stated in the UI
// where each observation appears.
import type { Transaction } from '../types';
import { normalizeItemName } from './itemIntelligence';
import { normalizeShopName } from './periodInsights';
import { getSplitAttribution } from './transactionSplits';
import { isReconcileTransaction } from './financialHealth';
import { isTransferTransaction } from './walletBalance';
import { shiftLocalDate } from './dateUtils';

// --- 1. Smart categorisation (suggestion only) ------------------
// Learns from the user's OWN past entries: exact normalized item
// name first, then exact normalized shop name. A suggestion is
// offered only with at least 2 supporting records AND a clear
// majority (>=60%) for one category — otherwise silence. The
// caller shows it as a tappable chip; nothing is auto-applied.
export const SUGGEST_MIN_SUPPORT = 2;
export const SUGGEST_MIN_SHARE = 0.6;

export interface CategorySuggestion {
  categoryId: string;
  subCategoryId?: string;
  /** Records backing the winning category. */
  support: number;
  /** All records that matched the typed name. */
  total: number;
  basis: 'item' | 'shop';
}

interface Vote {
  categoryId: string;
  subCategoryId?: string;
  count: number;
}

function pickWinner(votes: Map<string, Vote>, total: number, basis: 'item' | 'shop'): CategorySuggestion | null {
  let best: Vote | null = null;
  for (const v of votes.values()) {
    if (!best || v.count > best.count) best = v;
  }
  if (!best) return null;
  if (best.count < SUGGEST_MIN_SUPPORT) return null;
  if (total <= 0 || best.count / total < SUGGEST_MIN_SHARE) return null;
  return {
    categoryId: best.categoryId,
    subCategoryId: best.subCategoryId,
    support: best.count,
    total,
    basis,
  };
}

export function suggestCategory(args: {
  itemName?: string;
  shopName?: string;
  type: 'income' | 'expense';
  transactions: Transaction[];
  /** Record being edited — never learn from itself. */
  excludeId?: string;
}): CategorySuggestion | null {
  const { type, transactions, excludeId } = args;
  const itemKey = args.itemName ? normalizeItemName(args.itemName).key : '';
  const shopKey = args.shopName ? normalizeShopName(args.shopName) : '';
  if (!itemKey && !shopKey) return null;

  const itemVotes = new Map<string, Vote>();
  const shopVotes = new Map<string, Vote>();
  let itemTotal = 0;
  let shopTotal = 0;
  const vote = (map: Map<string, Vote>, categoryId: string, subCategoryId?: string) => {
    const key = `${categoryId}\u0000${subCategoryId ?? ''}`;
    const entry = map.get(key) || { categoryId, subCategoryId, count: 0 };
    entry.count++;
    map.set(key, entry);
  };

  for (const t of transactions) {
    if (t.type !== type || isTransferTransaction(t) || isReconcileTransaction(t)) continue;
    if (excludeId && t.id === excludeId) continue;
    if (itemKey) {
      const names: string[] = [];
      if (t.note) names.push(t.note);
      for (const item of t.items || []) if (item.name) names.push(item.name);
      for (const s of t.splits || []) if (s.itemName) names.push(s.itemName);
      if (names.some((n) => normalizeItemName(n).key === itemKey)) {
        itemTotal++;
        vote(itemVotes, t.category, t.subCategoryId);
      }
    }
    if (shopKey) {
      const shops = new Set<string>();
      if (t.shopName) shops.add(normalizeShopName(t.shopName));
      for (const s of t.splits || []) if (s.shopName) shops.add(normalizeShopName(s.shopName));
      if (shops.has(shopKey)) {
        // Split-aware: each slice votes for its own category, and
        // the total counts slices too (support can never exceed it).
        for (const slice of getSplitAttribution(t)) {
          shopTotal++;
          vote(shopVotes, slice.categoryId, slice.subCategoryId);
        }
      }
    }
  }
  // Item evidence is more specific than shop evidence.
  return pickWinner(itemVotes, itemTotal, 'item') ?? pickWinner(shopVotes, shopTotal, 'shop');
}

// --- 2. PWA shortcut action --------------------------------------
// Manifest shortcuts open /?action=add-expense | add-income.
// Anything else is ignored (never an open redirect / tab name).
export type ShortcutAction = 'add-expense' | 'add-income';

export function parseShortcutAction(search: string): ShortcutAction | null {
  try {
    const action = new URLSearchParams(search).get('action');
    return action === 'add-expense' || action === 'add-income' ? action : null;
  } catch {
    return null;
  }
}

// --- 2b. Minimal mode (device-local preference only) -------------
export const MINIMAL_MODE_STORAGE_KEY = 'ngwe_minimal_mode';

export function loadMinimalMode(): boolean {
  try {
    return typeof localStorage !== 'undefined' && localStorage.getItem(MINIMAL_MODE_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

export function saveMinimalMode(on: boolean): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(MINIMAL_MODE_STORAGE_KEY, on ? '1' : '0');
    }
  } catch {
    // A blocked storage write must never break the toggle itself.
  }
}

// --- 3. Habit layer (calm consistency, no guilt) -----------------
export interface HabitStats {
  /** Distinct days with at least one record, last 7 days incl. today. */
  loggedDays7: number;
  /** Distinct logged days, last 28 days incl. today. */
  loggedDays28: number;
  /** Consecutive logged days ending today or yesterday. A missed
   *  today does not break it until the day is over. */
  currentStreak: number;
  loggedToday: boolean;
}

export function habitStats(transactions: Transaction[], today: string): HabitStats {
  const days = new Set<string>();
  for (const t of transactions) {
    if (!t.date || isTransferTransaction(t) || isReconcileTransaction(t)) continue;
    days.add(t.date);
  }
  const countWindow = (n: number): number => {
    let c = 0;
    for (let i = 0; i < n; i++) if (days.has(shiftLocalDate(today, -i))) c++;
    return c;
  };
  let streak = 0;
  let cursor = days.has(today) ? today : shiftLocalDate(today, -1);
  while (days.has(cursor)) {
    streak++;
    cursor = shiftLocalDate(cursor, -1);
  }
  return {
    loggedDays7: countWindow(7),
    loggedDays28: countWindow(28),
    currentStreak: streak,
    loggedToday: days.has(today),
  };
}

// --- 4. Emergency-fund estimator + what-if -----------------------
// Target = (average monthly expense over the last up-to-6
// COMPLETE calendar months that have expense records) x chosen
// months. Assumptions are returned so the UI can state them;
// this is arithmetic on the user's own history, not advice.
export const EMERGENCY_LOOKBACK_MONTHS = 6;

export interface EmergencyEstimate {
  /** Complete months that actually had expense records. */
  monthsUsed: number;
  avgMonthlyExpense: number;
  target: number;
  currentSaved: number;
  gap: number;
  /** Whole months at monthlySave to close the gap; null when no
   *  monthly amount is chosen or there is no history. 0 = met. */
  monthsToTarget: number | null;
}

export function emergencyEstimate(args: {
  transactions: Transaction[];
  convertTxToMMK: (t: Transaction, amount?: number) => number;
  today: string;
  months: number;
  monthlySave: number;
  currentSaved: number;
}): EmergencyEstimate {
  const { transactions, convertTxToMMK, today, months, monthlySave, currentSaved } = args;
  const curKey = today.slice(0, 7);
  const byMonth = new Map<string, number>();
  for (const t of transactions) {
    if (t.type !== 'expense' || isTransferTransaction(t) || isReconcileTransaction(t)) continue;
    if (!t.date) continue;
    const key = t.date.slice(0, 7);
    if (key >= curKey) continue; // complete months only
    byMonth.set(key, (byMonth.get(key) || 0) + convertTxToMMK(t));
  }
  const keys = [...byMonth.keys()].sort().slice(-EMERGENCY_LOOKBACK_MONTHS);
  const monthsUsed = keys.length;
  const avg = monthsUsed > 0 ? keys.reduce((s, k) => s + (byMonth.get(k) || 0), 0) / monthsUsed : 0;
  const target = Math.round(avg * Math.max(0, months));
  const gap = Math.max(0, target - Math.max(0, currentSaved));
  const monthsToTarget =
    monthsUsed === 0 ? null : gap === 0 ? 0 : monthlySave > 0 ? Math.ceil(gap / monthlySave) : null;
  return {
    monthsUsed,
    avgMonthlyExpense: Math.round(avg),
    target,
    currentSaved: Math.max(0, currentSaved),
    gap,
    monthsToTarget,
  };
}

// --- 5. Small-leak creep (extends shipped time-of-day/creep) -----
// Frequent small expenses in the last 30 days, grouped by
// normalized note (else shop) + category. Calm observation only.
export const LEAK_WINDOW_DAYS = 30;
export const LEAK_MIN_COUNT = 4;
export const LEAK_MAX_AVG_MMK = 10000;
export const LEAK_MAX_LINES = 3;

export interface SmallLeak {
  label: string;
  categoryId: string;
  count: number;
  total: number;
  avg: number;
}

export function smallLeaks(
  transactions: Transaction[],
  convertTxToMMK: (t: Transaction, amount?: number) => number,
  today: string,
): SmallLeak[] {
  const from = shiftLocalDate(today, -(LEAK_WINDOW_DAYS - 1));
  const acc = new Map<string, SmallLeak>();
  for (const t of transactions) {
    if (t.type !== 'expense' || isTransferTransaction(t) || isReconcileTransaction(t)) continue;
    if (!t.date || t.date < from || t.date > today) continue;
    const rawLabel = (t.note || '').trim() || (t.shopName || '').trim();
    if (!rawLabel) continue;
    const key = `${normalizeShopName(rawLabel)}\u0000${t.category}`;
    const entry = acc.get(key) || { label: rawLabel, categoryId: t.category, count: 0, total: 0, avg: 0 };
    entry.count++;
    entry.total += convertTxToMMK(t);
    acc.set(key, entry);
  }
  const leaks: SmallLeak[] = [];
  for (const entry of acc.values()) {
    entry.avg = entry.count > 0 ? entry.total / entry.count : 0;
    if (entry.count >= LEAK_MIN_COUNT && entry.avg <= LEAK_MAX_AVG_MMK && entry.total > 0) {
      leaks.push(entry);
    }
  }
  leaks.sort((a, b) => b.total - a.total);
  return leaks.slice(0, LEAK_MAX_LINES);
}

// --- 6. CSV export scope (UX/scope only; quoting untouched) ------
export type CsvScope = 'all' | 'thisMonth' | 'lastMonth' | 'thisYear';

export function filterCsvScope(transactions: Transaction[], scope: CsvScope, today: string): Transaction[] {
  if (scope === 'all') return transactions;
  const curKey = today.slice(0, 7);
  const [y, m] = today.split('-').map(Number);
  const prev = new Date(y, m - 2, 1);
  const prevKey = `${prev.getFullYear()}-${String(prev.getMonth() + 1).padStart(2, '0')}`;
  const yearKey = today.slice(0, 4);
  return transactions.filter((t) => {
    if (!t.date) return false;
    if (scope === 'thisMonth') return t.date.slice(0, 7) === curKey;
    if (scope === 'lastMonth') return t.date.slice(0, 7) === prevKey;
    return t.date.slice(0, 4) === yearKey;
  });
}
