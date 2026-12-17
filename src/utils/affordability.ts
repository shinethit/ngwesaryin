// [v7.6.95] Affordability — the ONE "required this cycle" function
// plus the ONE safe-to-spend function shared by the Analytics
// summary card (#1) and the "Can I afford this?" check (#3).
// There is NO bills entity in this version: when v7.6.96 adds
// bills, it extends the input of requiredThisCycle (debts today,
// bills then) — callers do not change. No Firestore writes here:
// these are read-only computations over data the callers already
// hold. The decision always stays with the user: the verdict is
// wording only, never a block.

import type { BudgetConfig, Transaction, Wallet } from '../types';
import { getBudgetCategoryIds } from '../types';
import { getSplitAttribution } from './transactionSplits';
import {
  budgetPeriodWindow,
  carryOverAmount,
  normalizeBudgetPeriod,
} from './budgetCarryOver';
import { isReconcileTransaction } from './financialHealth';
import { isTransferTransaction, isWalletMatch } from './walletBalance';

/** One debt as the affordability check sees it. remainingMMK is
 *  computed by the caller with the app's existing debt conversion
 *  (max(0, total - paid) through the debt wallet's currency) —
 *  the same formula AnalyticsView uses for its health inputs. */
export interface AffordabilityDebt {
  type: string;
  status: string;
  dueDate?: string;
  remainingMMK: number;
}

function monthEnd(today: string): string {
  const [y, m] = today.split('-').map(Number);
  const last = new Date(y, m, 0);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${last.getFullYear()}-${pad(last.getMonth() + 1)}-${pad(last.getDate())}`;
}

/**
 * Money that MUST go out before the cycle ends: active payable
 * debts that are already overdue (dueDate before today) or due
 * between today and the end of this calendar month. A debt with
 * NO dueDate is never counted — it has no due date to be due by,
 * and the UI says so in the breakdown. Receivable debts and
 * settled debts never count.
 */
export function requiredThisCycle(
  debts: AffordabilityDebt[],
  today: string,
  // [v7.7.4] WiseFlow #2 bills extension: repeating bills still to
  // pay this cycle (utils/billsHub billsRequiredThisCycle). Debt
  // bills are NOT in this figure — the debts above already count
  // them, so adding both would double-count.
  repeatingBillsMMK: number = 0,
): number {
  const end = monthEnd(today);
  let total = 0;
  for (const d of debts) {
    if (d.type !== 'payable') continue;
    if (d.status !== 'active') continue;
    if (!d.dueDate) continue;
    if (d.dueDate > end) continue;
    if (Number.isFinite(d.remainingMMK) && d.remainingMMK > 0) {
      total += d.remainingMMK;
    }
  }
  if (Number.isFinite(repeatingBillsMMK) && repeatingBillsMMK > 0) {
    total += repeatingBillsMMK;
  }
  return total;
}

export interface SafeToSpendResult {
  /**
   * [v7.7.38] What is safe to spend: balance minus required minus
   * remaining budget commitments, CLAMPED at 0. A negative "safe to
   * spend" is meaningless (user order 2026-12-17) — the overshoot
   * is reported separately as `shortfall`, never as a negative
   * safe amount.
   */
  safe: number;
  /** How far balance falls short of required + commitments (>= 0). */
  shortfall: number;
  /** Balance minus required (before budget commitments), raw. */
  afterRequired: number;
}

export function safeToSpend(
  balanceMMK: number,
  requiredMMK: number,
  remainingCommitmentsMMK: number,
): SafeToSpendResult {
  const balance = Number.isFinite(balanceMMK) ? balanceMMK : 0;
  const required = Number.isFinite(requiredMMK) ? requiredMMK : 0;
  const commitments = Number.isFinite(remainingCommitmentsMMK)
    ? remainingCommitmentsMMK
    : 0;
  const raw = balance - required - commitments;
  return {
    safe: Math.max(0, raw),
    shortfall: Math.max(0, -raw),
    afterRequired: balance - required,
  };
}

export type AffordabilityVerdict = 'comfortable' | 'tight' | 'over' | 'no-amount';

/**
 * Plain-words verdict for one amount. 'comfortable' = the amount
 * fits inside the safe-to-spend figure. 'over' = the amount alone
 * exceeds balance-minus-required (it cannot be paid even ignoring
 * the rest of the cycle's budgets). Everything between is 'tight'.
 * An empty/invalid/zero amount has no verdict — the breakdown
 * alone is shown.
 */
export function affordabilityVerdict(
  amountMMK: number,
  safe: SafeToSpendResult,
  balanceMMK: number,
  requiredMMK: number,
): AffordabilityVerdict {
  if (!Number.isFinite(amountMMK) || amountMMK <= 0) return 'no-amount';
  if (safe.safe > 0 && amountMMK <= safe.safe) return 'comfortable';
  if (amountMMK > balanceMMK - requiredMMK) return 'over';
  return 'tight';
}

/** Sum of what the budgets still commit: max(0, limit - spent). */
export function remainingBudgetCommitments(
  figures: Array<{ limitMMK: number; spent: number }>,
): number {
  let total = 0;
  for (const f of figures) {
    if (!Number.isFinite(f.limitMMK) || !Number.isFinite(f.spent)) continue;
    total += Math.max(0, f.limitMMK - f.spent);
  }
  return total;
}

export interface TodayBudgetFigure {
  budget: BudgetConfig;
  windowStart: string;
  windowEnd: string;
  spent: number;
  /** This window's own limit, before carry-over. */
  baseLimitMMK: number;
  /** Effective limit: own limit + carried-over unused amount. */
  limitMMK: number;
  budgetBaseIncome: number;
}

/**
 * Today-anchored twin of BudgetAnalyticsView's windowFigures:
 * the SAME rules (split-aware slices, the budget's own walletId,
 * transfers + reconcile excluded, % budgets on their own wallet's
 * window income, carry-over of the previous window's unused part
 * only), but anchored on TODAY instead of the selected month.
 * Used for the safe-to-spend commitments and the affordability
 * check, where a past/future selected month would be the wrong
 * window. BudgetAnalyticsView's own selected-month math is
 * untouched.
 */
export function todayBudgetFigures(
  budgets: BudgetConfig[],
  transactions: Transaction[],
  wallets: Wallet[],
  walletMap: Map<string, Wallet>,
  convertTxToMMK: (t: Transaction, amount?: number) => number,
  today: string,
): TodayBudgetFigure[] {
  const explicitBudgetedCatIds = new Set(
    budgets
      .flatMap((x) => getBudgetCategoryIds(x))
      .filter((id) => id !== 'cat_general_unbudgeted'),
  );
  const windowFigures = (
    b: BudgetConfig,
    startDate: string,
    endDate: string,
    budgetCatIds: string[],
    isGeneral: boolean,
  ): { spent: number; baseLimitMMK: number; budgetBaseIncome: number } => {
    let spent = 0;
    for (const t of transactions) {
      if (!t.date || t.date < startDate || t.date > endDate) continue;
      if (t.type !== 'expense' || isTransferTransaction(t)) continue;
      if (isReconcileTransaction(t)) continue;
      const targetW =
        b.walletId && b.walletId !== 'all' ? walletMap.get(b.walletId) : undefined;
      const matchesWallet =
        !b.walletId ||
        b.walletId === 'all' ||
        (targetW ? isWalletMatch(targetW, t.walletId) : t.walletId === b.walletId);
      if (!matchesWallet) continue;
      for (const slice of getSplitAttribution(t)) {
        const amtMMK = convertTxToMMK(t, slice.amount);
        if (isGeneral) {
          if (!explicitBudgetedCatIds.has(slice.categoryId)) {
            spent += amtMMK;
          }
        } else if (budgetCatIds.includes(slice.categoryId)) {
          spent += amtMMK;
        }
      }
    }
    const budgetBaseIncome = transactions
      .filter((t) => t.date && t.date >= startDate && t.date <= endDate)
      .filter((t) => {
        if (t.type !== 'income' || isTransferTransaction(t) || isReconcileTransaction(t)) return false;
        if (!b.walletId || b.walletId === 'all') return true;
        const targetW = walletMap.get(b.walletId);
        return targetW ? isWalletMatch(targetW, t.walletId) : t.walletId === b.walletId;
      })
      .reduce((sum, t) => sum + convertTxToMMK(t), 0);
    const baseLimitMMK =
      b.calcType === 'percentage'
        ? Math.round((budgetBaseIncome * b.value) / 100)
        : b.value;
    return { spent, baseLimitMMK, budgetBaseIncome };
  };

  return budgets.map((b) => {
    const isGeneral = b.categoryId === 'cat_general_unbudgeted';
    const budgetCatIds = getBudgetCategoryIds(b);
    const period = normalizeBudgetPeriod(b.period);
    const window = budgetPeriodWindow(period, today);
    const current = windowFigures(b, window.start, window.end, budgetCatIds, isGeneral);
    const previous = windowFigures(b, window.prevStart, window.prevEnd, budgetCatIds, isGeneral);
    const carried = carryOverAmount(previous.baseLimitMMK, previous.spent, b.carryOver);
    return {
      budget: b,
      windowStart: window.start,
      windowEnd: window.end,
      spent: current.spent,
      baseLimitMMK: current.baseLimitMMK,
      limitMMK: current.baseLimitMMK + carried,
      budgetBaseIncome: current.budgetBaseIncome,
    };
  });
}
