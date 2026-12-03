// [v7.6.72] Reconcile (Balance Adjustment) transactions are corrections,
// not real income/expense: they must NOT move the financial-health
// tier/score at any calculateFinancialHealth call site (Dashboard hero,
// Analytics, Budget). The displayed totals (Records month in/out/net,
// Analytics totals/breakdown, budget cards) are OUT of scope and stay
// untouched — the sites sum health-only inputs separately.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import {
  calculateFinancialHealth,
  isReconcileTransaction,
  RECONCILE_CATEGORY_ID,
} from '../financialHealth';

type MiniTx = {
  type: 'income' | 'expense';
  amount: number;
  category?: string | null;
  isTransfer?: boolean;
};

// Mirrors the three call sites exactly: type + not-a-transfer + not-a
// reconcile. Amounts are MMK, as convertTxToMMK returns for MMK wallets.
function healthSums(txs: MiniTx[]): { income: number; expense: number } {
  return {
    income: txs
      .filter((t) => t.type === 'income' && !t.isTransfer && !isReconcileTransaction(t))
      .reduce((s, t) => s + t.amount, 0),
    expense: txs
      .filter((t) => t.type === 'expense' && !t.isTransfer && !isReconcileTransaction(t))
      .reduce((s, t) => s + t.amount, 0),
  };
}

function rawSums(txs: MiniTx[]): { income: number; expense: number } {
  return {
    income: txs.filter((t) => t.type === 'income' && !t.isTransfer).reduce((s, t) => s + t.amount, 0),
    expense: txs.filter((t) => t.type === 'expense' && !t.isTransfer).reduce((s, t) => s + t.amount, 0),
  };
}

function healthOf(txs: MiniTx[]) {
  const { income, expense } = healthSums(txs);
  return calculateFinancialHealth(income, expense, 0, 0, 0);
}

function rawHealthOf(txs: MiniTx[]) {
  const { income, expense } = rawSums(txs);
  return calculateFinancialHealth(income, expense, 0, 0, 0);
}

const BASE_A: MiniTx[] = [
  { type: 'income', amount: 100000, category: 'cat_salary' },
  { type: 'expense', amount: 60000, category: 'cat_food' },
];

describe('isReconcileTransaction (v7.6.72)', () => {
  it('the shared category id is cat_reconcile', () => {
    expect(RECONCILE_CATEGORY_ID).toBe('cat_reconcile');
  });

  it('matches the reconcile category in both directions (surplus + deficit subcategories ride under it)', () => {
    expect(isReconcileTransaction({ category: 'cat_reconcile' })).toBe(true);
    expect(isReconcileTransaction({ category: 'cat_reconcile' })).toBe(true);
  });

  it('does not match other categories, near-miss ids, or a missing category', () => {
    expect(isReconcileTransaction({ category: 'cat_food' })).toBe(false);
    expect(isReconcileTransaction({ category: 'cat_salary' })).toBe(false);
    expect(isReconcileTransaction({ category: 'cat_reconcile_extra' })).toBe(false);
    expect(isReconcileTransaction({ category: undefined })).toBe(false);
    expect(isReconcileTransaction({ category: null })).toBe(false);
    expect(isReconcileTransaction({})).toBe(false);
  });
});

describe('reconcile exclusion from financial health (v7.6.72)', () => {
  it('surplus case: a huge reconcile income does not lift the tier (base = good 95%)', () => {
    const base = healthOf(BASE_A);
    expect(base.tier).toBe('good');
    expect(base.score).toBe(95);
    expect(base.scoreDisplay).toBe('95%');

    const withReconcile = healthOf([
      ...BASE_A,
      { type: 'income', amount: 500000, category: 'cat_reconcile' },
    ]);
    expect(withReconcile.tier).toBe(base.tier);
    expect(withReconcile.score).toBe(base.score);
    expect(withReconcile.scoreDisplay).toBe(base.scoreDisplay);

    // Non-vacuous: without the exclusion the same tx WOULD change the tier.
    const raw = rawHealthOf([
      ...BASE_A,
      { type: 'income', amount: 500000, category: 'cat_reconcile' },
    ]);
    expect(raw.tier).toBe('super_surplus');
    expect(raw.tier).not.toBe(base.tier);
  });

  it('deficit case: a huge reconcile expense does not drag the tier to negative (base = moderate 75%)', () => {
    const baseTx: MiniTx[] = [
      { type: 'income', amount: 100000, category: 'cat_salary' },
      { type: 'expense', amount: 80000, category: 'cat_food' },
    ];
    const base = healthOf(baseTx);
    expect(base.tier).toBe('moderate');
    expect(base.score).toBe(75);
    expect(base.scoreDisplay).toBe('75%');

    const withReconcile = healthOf([
      ...baseTx,
      { type: 'expense', amount: 200000, category: 'cat_reconcile' },
    ]);
    expect(withReconcile.tier).toBe(base.tier);
    expect(withReconcile.score).toBe(base.score);
    expect(withReconcile.scoreDisplay).toBe(base.scoreDisplay);

    const raw = rawHealthOf([
      ...baseTx,
      { type: 'expense', amount: 200000, category: 'cat_reconcile' },
    ]);
    expect(raw.tier).toBe('negative');
    expect(raw.tier).not.toBe(base.tier);
  });

  it('mixed case: reconcile income AND expense together leave tier + scoreDisplay identical', () => {
    const base = healthOf(BASE_A);
    const withBoth = healthOf([
      ...BASE_A,
      { type: 'income', amount: 500000, category: 'cat_reconcile' },
      { type: 'expense', amount: 10000, category: 'cat_reconcile' },
    ]);
    expect(withBoth.tier).toBe(base.tier);
    expect(withBoth.score).toBe(base.score);
    expect(withBoth.scoreDisplay).toBe(base.scoreDisplay);

    const raw = rawHealthOf([
      ...BASE_A,
      { type: 'income', amount: 500000, category: 'cat_reconcile' },
      { type: 'expense', amount: 10000, category: 'cat_reconcile' },
    ]);
    expect(raw.tier).toBe('super_surplus');
    expect(raw.tier).not.toBe(base.tier);
  });

  it('reconcile-only data scores no_data (no real flows), never a fake tier', () => {
    const only = healthOf([
      { type: 'income', amount: 50000, category: 'cat_reconcile' },
      { type: 'expense', amount: 30000, category: 'cat_reconcile' },
    ]);
    expect(only.tier).toBe('no_data');
    expect(only.scoreDisplay).toBe('—');
  });

  it('balance and debt inputs still count (unchanged): a negative wallet balance still reads negative', () => {
    const { income, expense } = healthSums(BASE_A);
    const withNegativeBalance = calculateFinancialHealth(income, expense, 0, 0, -50000);
    expect(withNegativeBalance.tier).toBe('negative');
    const withDebt = calculateFinancialHealth(income, expense, 900000, 0, 0);
    expect(withDebt.score).toBeLessThan(95);
  });
});

describe('health call-site pins (v7.6.72)', () => {
  const dashboardSrc = readFileSync(
    new URL('../../components/Dashboard.tsx', import.meta.url),
    'utf8',
  );
  const analyticsSrc = readFileSync(
    new URL('../../components/AnalyticsView.tsx', import.meta.url),
    'utf8',
  );
  const budgetSrc = readFileSync(
    new URL('../../components/BudgetAnalyticsView.tsx', import.meta.url),
    'utf8',
  );

  // [v7.6.73] Still ONE shared predicate everywhere; the call-site
  // counts grew by the new sum-site gates (Dashboard S-03/S-04,
  // AnalyticsView S-13/S-14/S-16/S-17, BudgetAnalyticsView S-27/S-28/S-29).
  it('all three call sites use the ONE shared predicate (per-file call-site counts pinned)', () => {
    const expected: Record<string, number> = { Dashboard: 5, AnalyticsView: 7, BudgetAnalyticsView: 9 };
    for (const [name, src] of [
      ['Dashboard', dashboardSrc],
      ['AnalyticsView', analyticsSrc],
      ['BudgetAnalyticsView', budgetSrc],
    ] as const) {
      const hits = src.match(/isReconcileTransaction/g) ?? [];
      expect(hits.length, `${name} predicate uses`).toBe(expected[name]);
      expect(src).toMatch(/import \{[^}]*isReconcileTransaction[^}]*\} from '\.\.\/utils\/financialHealth'/);
    }
  });

  it('Analytics health uses health-only sums, never the displayed totals', () => {
    expect(analyticsSrc).toContain('calculateFinancialHealth(healthIncome, healthExpense,');
    expect(analyticsSrc).not.toContain('calculateFinancialHealth(totalIncome, totalExpense');
    // Displayed totals untouched: the summary cards still read totalIncome/totalExpense.
    expect(analyticsSrc).toContain('income={totalIncome}');
    expect(analyticsSrc).toContain('expense={totalExpense}');
  });

  it('Budget health uses health-only month sums, never the displayed month income', () => {
    expect(budgetSrc).toContain('calculateFinancialHealth(healthMonthlyIncome, healthMonthlyExpense)');
    expect(budgetSrc).not.toContain('calculateFinancialHealth(monthlyIncome, monthlyExpense)');
    // Displayed header card untouched: still reads monthlyIncome.
    expect(budgetSrc).toContain('formatLakhs(monthlyIncome, lang)');
  });

  it('Dashboard hero sums exclude reconciles in place (its sums feed nothing else)', () => {
    expect(dashboardSrc).toContain(
      ".filter((t) => t.type === 'income' && !isTransferTransaction(t) && !isReconcileTransaction(t))",
    );
    expect(dashboardSrc).toContain(
      ".filter((t) => t.type === 'expense' && !isTransferTransaction(t) && !isReconcileTransaction(t))",
    );
  });
});
