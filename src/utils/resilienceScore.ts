// [v7.6.95] Resilience Score — a transparent 0-100 score with
// FIVE visible pillars, computed only from data the app already
// holds. This is NOT the Dashboard's gamified Financial Health
// (utils/financialHealth.ts), which is untouched: this score is
// period-scoped, every formula is shown in the UI, and a pillar
// with no underlying data is EXCLUDED from the average with its
// "no data" state visible — never silently averaged over.
// Framing is resilience, never red-shame: low pillars use neutral
// wording and never guilt a single purchase.

import type { Transaction } from '../types';
import { getSplitAttribution } from './transactionSplits';
import { isReconcileTransaction } from './financialHealth';
import { isTransferTransaction } from './walletBalance';

/**
 * "Essentials" — stated explicitly here AND in the UI (the pillar's
 * "why" panel lists the four categories by name). Shipped category
 * ids only (initialData.ts): Food & Groceries, Bills & Utilities
 * (incl. rent), Health & Medical, Transportation & Travel.
 * EXCLUDED: Vehicle (travel is already covered by Transportation;
 * counting both would double-count commuting), Shopping, Charity,
 * Entertainment, Other Expense, and every custom category
 * (id-based, never name-based). Split slices count under the
 * slice's category.
 */
export const ESSENTIAL_CATEGORY_IDS = [
  'cat_food',
  'cat_utilities',
  'cat_health',
  'cat_transport',
] as const;

export type ResiliencePillarId =
  | 'buffer'
  | 'debt'
  | 'savings'
  | 'discipline'
  | 'pace';

export interface PillarInput {
  labelKey: string;
  value: number;
  kind: 'amount' | 'count' | 'percent';
}

export interface ResiliencePillar {
  id: ResiliencePillarId;
  /** 0-100 when included; null when excluded (no data). */
  score: number | null;
  included: boolean;
  /** Why the pillar is excluded, when it is. */
  noDataReason: 'no-baseline' | 'no-income' | 'no-budgets' | 'no-records' | null;
  /** Exact inputs behind the score, shown in the "why" panel. */
  inputs: PillarInput[];
}

export interface ResilienceInputs {
  periodIncome: number;
  periodExpense: number;
  /** Previous-period expense, or null when there is no previous
   *  period (e.g. the 'all' period). */
  prevPeriodExpense: number | null;
  /** Remaining payable balance (scoped, MMK). */
  payableRemaining: number;
  /** Saved in non-archived pots (derived, MMK). */
  potSaved: number;
  /** Essentials spend in the previous calendar month (MMK). */
  essentialsPrevMonth: number;
  /** Wallet-to-pot transfer expense in the period (MMK). Only
   *  real transactions count; tracking-only pot entries do not. */
  potTransferExpense: number;
  /** Today-anchored budget windows for the discipline pillar. */
  budgets: Array<{ limitMMK: number; spent: number }>;
  /** True when the period holds at least one counted record. */
  hasPeriodRecord: boolean;
}

export interface ResilienceResult {
  /** Mean of included pillar scores, rounded; null when no
   *  pillar is included (no fake number is ever shown). */
  score: number | null;
  pillars: ResiliencePillar[];
}

function clampScore(n: number): number {
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.min(100, Math.round(n)));
}

/** Essentials spend in one calendar month (monthKey 'YYYY-MM'),
 *  split-aware, over the caller's already-scoped transactions. */
export function essentialsSpend(
  transactions: Transaction[],
  monthKey: string,
  convertTxToMMK: (t: Transaction, amount?: number) => number,
): number {
  const essential = new Set<string>(ESSENTIAL_CATEGORY_IDS);
  let total = 0;
  for (const t of transactions) {
    if (t.type !== 'expense' || isTransferTransaction(t)) continue;
    if (isReconcileTransaction(t)) continue;
    if (!t.date || !t.date.startsWith(monthKey)) continue;
    for (const slice of getSplitAttribution(t)) {
      if (essential.has(slice.categoryId)) {
        total += convertTxToMMK(t, slice.amount);
      }
    }
  }
  return total;
}

/** Wallet-to-pot transfer expense inside the caller's
 *  already period-filtered, scoped transactions. */
export function potTransferExpense(
  periodTransactions: Transaction[],
  convertTxToMMK: (t: Transaction, amount?: number) => number,
): number {
  let total = 0;
  for (const t of periodTransactions) {
    if (t.type !== 'expense' || isTransferTransaction(t)) continue;
    if (isReconcileTransaction(t)) continue;
    if (!t.savingsPotId) continue;
    total += convertTxToMMK(t);
  }
  return total;
}

export function computeResilienceScore(input: ResilienceInputs): ResilienceResult {
  const pillars: ResiliencePillar[] = [];

  // 1. Emergency buffer: pots saved vs ~1 month of essentials.
  if (input.essentialsPrevMonth > 0) {
    pillars.push({
      id: 'buffer',
      score: clampScore((input.potSaved / input.essentialsPrevMonth) * 100),
      included: true,
      noDataReason: null,
      inputs: [
        { labelKey: 'potSaved', value: input.potSaved, kind: 'amount' },
        { labelKey: 'essentialsPrevMonth', value: input.essentialsPrevMonth, kind: 'amount' },
      ],
    });
  } else {
    pillars.push({
      id: 'buffer',
      score: null,
      included: false,
      noDataReason: 'no-baseline',
      inputs: [
        { labelKey: 'potSaved', value: input.potSaved, kind: 'amount' },
        { labelKey: 'essentialsPrevMonth', value: input.essentialsPrevMonth, kind: 'amount' },
      ],
    });
  }

  // 2. Debt health: payable remaining vs period income. No payable
  // balance is a known state (the debts list is empty), so it
  // scores 100 — but only when the period holds a record or a
  // payable balance exists; a brand-new empty book shows no score.
  if (input.hasPeriodRecord || input.payableRemaining > 0) {
    let score: number;
    if (input.payableRemaining <= 0) {
      score = 100;
    } else if (input.periodIncome <= 0) {
      score = 0;
    } else {
      score = clampScore((1 - input.payableRemaining / input.periodIncome) * 100);
    }
    pillars.push({
      id: 'debt',
      score,
      included: true,
      noDataReason: null,
      inputs: [
        { labelKey: 'payableRemaining', value: input.payableRemaining, kind: 'amount' },
        { labelKey: 'periodIncome', value: input.periodIncome, kind: 'amount' },
      ],
    });
  } else {
    pillars.push({
      id: 'debt',
      score: null,
      included: false,
      noDataReason: 'no-records',
      inputs: [
        { labelKey: 'payableRemaining', value: input.payableRemaining, kind: 'amount' },
        { labelKey: 'periodIncome', value: input.periodIncome, kind: 'amount' },
      ],
    });
  }

  // 3. Savings rate: pot transfers vs income. Needs an income
  // denominator; zero transfers with income is a real 0%.
  if (input.periodIncome > 0) {
    pillars.push({
      id: 'savings',
      score: clampScore((input.potTransferExpense / input.periodIncome) * 100),
      included: true,
      noDataReason: null,
      inputs: [
        { labelKey: 'potTransfers', value: input.potTransferExpense, kind: 'amount' },
        { labelKey: 'periodIncome', value: input.periodIncome, kind: 'amount' },
      ],
    });
  } else {
    pillars.push({
      id: 'savings',
      score: null,
      included: false,
      noDataReason: 'no-income',
      inputs: [
        { labelKey: 'potTransfers', value: input.potTransferExpense, kind: 'amount' },
        { labelKey: 'periodIncome', value: input.periodIncome, kind: 'amount' },
      ],
    });
  }

  // 4. Budget discipline: budgets kept (spent <= limit) over the
  // today-anchored windows. Needs at least one budget with a
  // limit or spend; configured-but-empty budgets carry no signal.
  const activeBudgets = input.budgets.filter((b) => b.limitMMK > 0 || b.spent > 0);
  if (activeBudgets.length > 0) {
    const kept = activeBudgets.filter((b) => b.spent <= b.limitMMK).length;
    pillars.push({
      id: 'discipline',
      score: clampScore((kept / activeBudgets.length) * 100),
      included: true,
      noDataReason: null,
      inputs: [
        { labelKey: 'budgetsKept', value: kept, kind: 'count' },
        { labelKey: 'budgetsTotal', value: activeBudgets.length, kind: 'count' },
      ],
    });
  } else {
    pillars.push({
      id: 'discipline',
      score: null,
      included: false,
      noDataReason: 'no-budgets',
      inputs: [
        { labelKey: 'budgetsKept', value: 0, kind: 'count' },
        { labelKey: 'budgetsTotal', value: 0, kind: 'count' },
      ],
    });
  }

  // 5. Spending pace vs the previous period. Linear, disclosed:
  // same spend = 100, 1.5x = 75, 2x = 50, 3x = 0.
  if (input.prevPeriodExpense !== null && input.prevPeriodExpense > 0) {
    const ratio = input.periodExpense / input.prevPeriodExpense;
    pillars.push({
      id: 'pace',
      score: clampScore(150 - 50 * ratio),
      included: true,
      noDataReason: null,
      inputs: [
        { labelKey: 'periodExpense', value: input.periodExpense, kind: 'amount' },
        { labelKey: 'prevExpense', value: input.prevPeriodExpense, kind: 'amount' },
      ],
    });
  } else {
    pillars.push({
      id: 'pace',
      score: null,
      included: false,
      noDataReason: 'no-baseline',
      inputs: [
        { labelKey: 'periodExpense', value: input.periodExpense, kind: 'amount' },
        { labelKey: 'prevExpense', value: input.prevPeriodExpense ?? 0, kind: 'amount' },
      ],
    });
  }

  const included = pillars.filter((p) => p.included && p.score !== null);
  const score =
    included.length > 0
      ? Math.round(included.reduce((s, p) => s + (p.score ?? 0), 0) / included.length)
      : null;
  return { score, pillars };
}
