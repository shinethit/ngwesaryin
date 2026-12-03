// [v7.6.75 4-F3] FinancialSummaryTable amounts exclude reconcile
// lines (FinancialSummaryTable.tsx) but the counts passed from
// AnalyticsView did not, so the inflow/outflow cards read 3 income
// / 8 expense against amounts built from 2 / 7 records on the seed.
// The counts now use the same exclusion. Behaviour is pinned by
// running the agreed filter over the seed shape; wiring is pinned
// by reading the call site (the repo pattern — no test renderer).
// NO path comparisons: sources are read via new URL.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { isReconcileTransaction } from '../financialHealth';
import { isTransferTransaction } from '../walletBalance';
import type { Transaction } from '../../types';

function tx(over: Partial<Transaction> & { id: string }): Transaction {
  return {
    type: 'expense',
    amount: 10000,
    category: 'food',
    walletId: 'w1',
    date: '2026-12-01',
    createdAt: 0,
    ...over,
  } as Transaction;
}

// The review seed shape: 2 ordinary income + 1 reconcile income +
// 1 transfer income; 7 ordinary expense + 1 reconcile expense.
const SEED: Transaction[] = [
  tx({ id: 'i1', type: 'income', category: 'salary' }),
  tx({ id: 'i2', type: 'income', category: 'salary' }),
  tx({ id: 'i-rec', type: 'income', category: 'cat_reconcile', amount: 5000 }),
  tx({ id: 'i-tr', type: 'income', category: 'cat_transfer', isTransfer: true }),
  ...Array.from({ length: 7 }, (_, i) => tx({ id: `e${i + 1}`, type: 'expense', category: 'food' })),
  tx({ id: 'e-rec', type: 'expense', category: 'cat_reconcile', amount: 3000 }),
];

function summaryCounts(txs: Transaction[]): { incomeCount: number; expenseCount: number } {
  return {
    incomeCount: txs.filter((t) => t.type === 'income' && !isTransferTransaction(t) && !isReconcileTransaction(t)).length,
    expenseCount: txs.filter((t) => t.type === 'expense' && !isTransferTransaction(t) && !isReconcileTransaction(t)).length,
  };
}

describe('FinancialSummaryTable counts exclude reconcile lines (v7.6.75 4-F3)', () => {
  it('counts 2 income and 7 expense on the seed shape', () => {
    expect(summaryCounts(SEED)).toEqual({ incomeCount: 2, expenseCount: 7 });
  });

  it('the AnalyticsView call site applies the same exclusion as the amounts', () => {
    const src = readFileSync(new URL('../../components/AnalyticsView.tsx', import.meta.url), 'utf8');
    const incomeLine = src.split('\n').find((l) => l.includes('incomeCount='));
    const expenseLine = src.split('\n').find((l) => l.includes('expenseCount='));
    expect(incomeLine).toBeDefined();
    expect(expenseLine).toBeDefined();
    expect(incomeLine).toContain('isReconcileTransaction');
    expect(expenseLine).toContain('isReconcileTransaction');
    expect(incomeLine).toContain('isTransferTransaction');
    expect(expenseLine).toContain('isTransferTransaction');
  });
});
