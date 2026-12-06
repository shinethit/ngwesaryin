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
  ).replace(/\r\n/g, '\n');
  const analyticsSrc = readFileSync(
    new URL('../../components/AnalyticsView.tsx', import.meta.url),
    'utf8',
  ).replace(/\r\n/g, '\n');
  const budgetSrc = readFileSync(
    new URL('../../components/BudgetAnalyticsView.tsx', import.meta.url),
    'utf8',
  ).replace(/\r\n/g, '\n');

  // [v7.6.73] Still ONE shared predicate everywhere; the call-site
  // counts grew by the new sum-site gates (Dashboard S-03/S-04,
  // AnalyticsView S-13/S-14/S-16/S-17, BudgetAnalyticsView S-27/S-28/S-29).
  // [v7.6.75 4-F3] AnalyticsView grows by 2 more: the summary-table
  // income/expense counts now exclude reconcile lines too.
  // [v7.6.75 Option 1] Dashboard drops from 5 to 3: heroHealth no
  // longer filters in place — it reuses totalIncome/totalExpense,
  // so the predicate appears once (import) + once in each row sum.
  // The exclusion itself is unchanged and still applied upstream.
  // [v7.6.81] AnalyticsView grows by 2 more: the Savings card's
  // selected-period income/expense sums (periodIncome/periodExpense)
  // exclude reconcile lines with the SAME shared predicate, so the
  // card's period figure never counts a reconcile adjustment.
  it('all three call sites use the ONE shared predicate (per-file call-site counts pinned)', () => {
    const expected: Record<string, number> = { Dashboard: 3, AnalyticsView: 11, BudgetAnalyticsView: 9 };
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

  it('Dashboard hero row sums exclude reconciles (heroHealth reuses those sums — Option 1)', () => {
    expect(dashboardSrc).toContain(
      "if (t.type !== 'income') return false;\n    if (isReconcileTransaction(t)) return false;",
    );
    expect(dashboardSrc).toContain(
      "if (t.type !== 'expense') return false;\n    if (isReconcileTransaction(t)) return false;",
    );
    expect(dashboardSrc).toContain(
      'calculateFinancialHealth(totalIncome, totalExpense, totalPayable, totalReceivable, totalWalletBalance)',
    );
  });
});

// [v7.6.75 Option 1] The Dashboard hero health badge follows the
// SELECTED period: its flow inputs are the hero row's own
// period-filtered sums (totalIncome/totalExpense), not all-time
// scoped sums. Scoring (calculateFinancialHealth) is UNTOUCHED —
// only the inputs change. The balance argument stays all-time and
// the debt arguments stay scopedActiveDebts. The E-S68 no-data
// guard reads the same period metrics, so an empty selected period
// shows no-data instead of a false 100%.
describe('hero health follows the selected period (v7.6.75 Option 1)', () => {
  const dashboardSrc = readFileSync(
    new URL('../../components/Dashboard.tsx', import.meta.url),
    'utf8',
  ).replace(/\r\n/g, '\n');

  function heroHealthBlock(): string {
    const start = dashboardSrc.indexOf('const heroHealth = useMemo');
    expect(start).toBeGreaterThan(-1);
    const end = dashboardSrc.indexOf(']);', start);
    expect(end).toBeGreaterThan(start);
    return dashboardSrc.slice(start, end + 3);
  }

  it('heroHealth feeds calculateFinancialHealth the hero row sums, not all-time sums', () => {
    const block = heroHealthBlock();
    expect(block).toContain(
      'calculateFinancialHealth(totalIncome, totalExpense, totalPayable, totalReceivable, totalWalletBalance)',
    );
    expect(block).not.toContain('allTimeIncome');
    expect(block).not.toContain('allTimeExpense');
    expect(block).not.toContain('scopedTransactions');
    expect(block).toContain('totalIncome, totalExpense, scopedActiveDebts, convertDebtToMMK, totalWalletBalance');
  });

  it('December shape (user screenshot: +3.05 lakh in, -0.807 out, +2.623 balance) reads a positive badge', () => {
    const r = calculateFinancialHealth(305000, 80700, 0, 0, 262300);
    expect(r.tier).toBe('super_surplus');
    expect(r.score).toBe(119);
    expect(r.scoreDisplay).toBe('+119%');
    expect(r.metrics.totalIncome).toBe(305000);
    expect(r.metrics.totalExpense).toBe(80700);
  });

  it('the same balance with all-time flows still reads negative (period switch is what changes the badge)', () => {
    const r = calculateFinancialHealth(672500, 4550102, 0, 0, 262300);
    expect(r.tier).toBe('negative');
    expect(r.score).toBe(-100);
    expect(r.scoreDisplay).toBe('-100%');
  });

  it('a negative-flow month reads negative under the unchanged formula', () => {
    const r = calculateFinancialHealth(100000, 150000, 0, 0, 262300);
    expect(r.tier).toBe('negative');
    expect(r.score).toBe(-25);
    expect(r.scoreDisplay).toBe('-25%');
  });

  it('an empty selected period yields zero period metrics, so the E-S68 no-data guard fires (never a false 100%)', () => {
    const r = calculateFinancialHealth(0, 0, 0, 0, 262300);
    expect(r.metrics.totalIncome).toBe(0);
    expect(r.metrics.totalExpense).toBe(0);
    expect(r.metrics.totalPayableDebt).toBe(0);
    expect(r.metrics.totalReceivableDebt).toBe(0);
    // The scorer alone would read perfect on a bare balance; the
    // heroHasNoData guard (heroHealth.metrics, all four zero) is
    // what suppresses it in the UI.
    expect(r.tier).toBe('perfect');
    const guard = dashboardSrc.slice(
      dashboardSrc.indexOf('const heroHasNoData'),
      dashboardSrc.indexOf('const heroHasNoData') + 400,
    );
    expect(guard).toContain('heroHealth.metrics.totalIncome === 0');
    expect(guard).toContain('heroHealth.metrics.totalExpense === 0');
    expect(guard).toContain('heroHealth.metrics.totalPayableDebt === 0');
    expect(guard).toContain('heroHealth.metrics.totalReceivableDebt === 0');
  });

  it('positive-flow months keep their unchanged tiers', () => {
    expect(calculateFinancialHealth(100000, 60000, 0, 0, 0).tier).toBe('good');
    expect(calculateFinancialHealth(100000, 80000, 0, 0, 0).tier).toBe('moderate');
  });
});
