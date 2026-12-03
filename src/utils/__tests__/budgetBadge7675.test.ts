// [v7.6.75 4-F1] Bell-badge budget math must use
// getBudgetCategoryIds, like the NotificationModal: a multi-category
// budget sums spending across ALL its categories, and the General
// pool excludes every explicitly budgeted category (including
// secondary ones). The numeric tests run the shared primitives the
// badge and modal both use (getSplitAttribution /
// splitAmountMatching / getBudgetCategoryIds) over the two review
// variants; the wiring tests pin the badge region in App.tsx to the
// same two lines the modal uses. Source reads use `new URL` — NO
// path comparisons.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { getBudgetCategoryIds, type BudgetConfig, type Transaction } from '../../types';
import { getSplitAttribution, splitAmountMatching } from '../transactionSplits';
import { isReconcileTransaction } from '../financialHealth';
import { isTransferTransaction } from '../walletBalance';

const APP_SRC = readFileSync(new URL('../../App.tsx', import.meta.url), 'utf8');
const MODAL_SRC = readFileSync(
  new URL('../../components/NotificationModal.tsx', import.meta.url),
  'utf8',
);

const CURRENT_MONTH = '2026-12';

const tx = (over: Partial<Transaction>): Transaction => ({
  id: 't1', type: 'expense', amount: 10000, category: 'cat_food', walletId: 'cash',
  date: `${CURRENT_MONTH}-05`, createdAt: 0,
  ...over,
});

// Review variants A + B in one fixture set (all December, MMK):
//   food (primary) 50,000; transport (secondary) 50,000;
//   unbudgeted 280,000. Budget B1: food + transport, limit 100,000.
//   General budget: limit 320,000.
// Fixed math: B1 spent 100,000 = 100%; General 280,000 = 87.5% -> 88%.
// Old (primary-only) math: B1 spent 50,000 = 50%; General 330,000 = 103%.
const BUDGETS: BudgetConfig[] = [
  { id: 'b1', categoryId: 'cat_food', categoryIds: ['cat_food', 'cat_transport'], calcType: 'fixed', value: 100000, walletId: 'all' },
  { id: 'bg', categoryId: 'cat_general_unbudgeted', calcType: 'fixed', value: 320000, walletId: 'all' },
];

const TXS: Transaction[] = [
  tx({ id: 'e1', amount: 50000, category: 'cat_food' }),
  tx({ id: 'e2', amount: 50000, category: 'cat_transport' }),
  tx({ id: 'e3', amount: 280000, category: 'cat_other' }),
  // A split record whose secondary-category slice must count too:
  // food slice 0 here would change the totals, so this record is
  // split across the SAME two categories with amounts folded into
  // the variant figures via a separate assertion below.
  tx({ id: 'e4', amount: 30000, category: 'cat_food', splits: [
    { categoryId: 'cat_transport', amount: 30000 },
  ] }),
];

// The badge/modal shared computation, in the fixed shape: current
// month, expense, no transfers, no reconcile lines, split-aware.
function spentByCategory(txs: Transaction[]): Record<string, number> {
  const out: Record<string, number> = {};
  txs
    .filter((t) => t.type === 'expense' && !isTransferTransaction(t) && !isReconcileTransaction(t) && t.date.startsWith(CURRENT_MONTH))
    .forEach((t) => {
      getSplitAttribution(t).forEach((slice) => {
        out[slice.categoryId] = (out[slice.categoryId] || 0) + slice.amount;
      });
    });
  return out;
}

function fixedSpent(budgets: BudgetConfig[], txs: Transaction[]): Map<string, number> {
  const explicit = new Set(
    budgets.flatMap((b) => getBudgetCategoryIds(b)).filter((id) => id !== 'cat_general_unbudgeted'),
  );
  const byCat = spentByCategory(txs);
  const generalPool = txs
    .filter((t) => t.type === 'expense' && !isTransferTransaction(t) && !isReconcileTransaction(t) && t.date.startsWith(CURRENT_MONTH))
    .reduce((sum, t) => sum + splitAmountMatching(t, (a) => !explicit.has(a.categoryId)), 0);
  const result = new Map<string, number>();
  for (const b of budgets) {
    result.set(
      b.categoryId,
      b.categoryId === 'cat_general_unbudgeted'
        ? generalPool
        : getBudgetCategoryIds(b).reduce((sum, id) => sum + (byCat[id] || 0), 0),
    );
  }
  return result;
}

function oldSpent(budgets: BudgetConfig[], txs: Transaction[]): Map<string, number> {
  const explicit = new Set(
    budgets.map((b) => b.categoryId).filter((id) => id !== 'cat_general_unbudgeted'),
  );
  const byCat = spentByCategory(txs);
  const generalPool = txs
    .filter((t) => t.type === 'expense' && !isTransferTransaction(t) && !isReconcileTransaction(t) && t.date.startsWith(CURRENT_MONTH))
    .reduce((sum, t) => sum + splitAmountMatching(t, (a) => !explicit.has(a.categoryId)), 0);
  const result = new Map<string, number>();
  for (const b of budgets) {
    result.set(
      b.categoryId,
      b.categoryId === 'cat_general_unbudgeted' ? generalPool : (byCat[b.categoryId] || 0),
    );
  }
  return result;
}

describe('bell-badge budget math — multi-category budgets (4-F1)', () => {
  it('variant A: a multi-category budget sums primary + secondary spending (100,000 = 100%)', () => {
    const plain = TXS.filter((t) => t.id !== 'e4');
    expect(fixedSpent(BUDGETS, plain).get('cat_food')).toBe(100000);
    expect(oldSpent(BUDGETS, plain).get('cat_food')).toBe(50000);
  });

  it('variant B: the General pool excludes secondary-category spending (280,000 = 88%, not 330,000 = 103%)', () => {
    const plain = TXS.filter((t) => t.id !== 'e4');
    expect(fixedSpent(BUDGETS, plain).get('cat_general_unbudgeted')).toBe(280000);
    expect(Math.round((280000 / 320000) * 100)).toBe(88);
    expect(oldSpent(BUDGETS, plain).get('cat_general_unbudgeted')).toBe(330000);
    expect(Math.round((330000 / 320000) * 100)).toBe(103);
  });

  it('split slices in a secondary category count toward the budget', () => {
    // e4 is a 30,000 record whose only slice is transport (secondary).
    expect(fixedSpent(BUDGETS, TXS).get('cat_food')).toBe(130000);
    expect(fixedSpent(BUDGETS, TXS).get('cat_general_unbudgeted')).toBe(280000);
  });

  it('a single-category budget is unchanged by the fix (resolves to [categoryId])', () => {
    const single: BudgetConfig[] = [
      { id: 's1', categoryId: 'cat_food', calcType: 'fixed', value: 100000, walletId: 'all' },
    ];
    const plain = TXS.filter((t) => t.id !== 'e4');
    expect(fixedSpent(single, plain).get('cat_food')).toBe(50000);
    expect(oldSpent(single, plain).get('cat_food')).toBe(50000);
  });

  it('App.tsx badge region builds the explicit set from getBudgetCategoryIds', () => {
    const badgeStart = APP_SRC.indexOf('// Budget warnings');
    const badgeEnd = APP_SRC.indexOf('// Vehicle tire pressure checks', badgeStart);
    expect(badgeStart).toBeGreaterThan(-1);
    expect(badgeEnd).toBeGreaterThan(badgeStart);
    const region = APP_SRC.slice(badgeStart, badgeEnd);
    expect(region).toContain('budgets.flatMap((b) => getBudgetCategoryIds(b))');
    expect(region).toContain('getBudgetCategoryIds(budget).reduce((sum, id) => sum + (spendingByCategory[id] || 0), 0)');
    expect(region).not.toContain('spendingByCategory[budget.categoryId]');
    expect(region).not.toContain('budgets.map((b) => b.categoryId)');
  });

  it('NotificationModal uses the same two lines, so badge and modal agree', () => {
    expect(MODAL_SRC).toContain('budgets.flatMap((b) => getBudgetCategoryIds(b))');
    expect(MODAL_SRC).toContain('getBudgetCategoryIds(budget).reduce((sum, id) => sum + (spendingByCategory[id] || 0), 0)');
  });

  it('App.tsx imports getBudgetCategoryIds from ./types', () => {
    expect(APP_SRC).toContain('getBudgetCategoryIds,');
  });
});
