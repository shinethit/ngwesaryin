// [v7.6.75 4-F4] MonthlyComparisonCard was not split-aware: it
// accumulated a record's whole amount under its primary category
// (Food 60,000 / Transport 40,000 on the seed instead of 50,000 /
// 50,000). computeMonthlyComparison attributes each slice under
// its own category while the month totals stay whole-record
// totals. The component module needs browser-adjacent imports
// mocked in the node env (storage/firebase/AuthContext — the same
// mocks other component-importing tests use). NO path comparisons.
import { describe, it, expect, vi } from 'vitest';

vi.mock('../../utils/storage', () => ({ safeSetItem: () => {} }));
vi.mock('firebase/firestore', () => ({ doc: () => ({}) }));
vi.mock('../../lib/firebase', () => ({
  db: {},
  safeSetDoc: async () => true,
  safeDeleteDoc: async () => true,
  isQuotaExhausted: () => false,
}));
vi.mock('../../lib/syncQueue', () => ({ syncQueue: { enqueueSharedWalletTx: () => {}, enqueueSharedWalletTxDelete: () => {} } }));
vi.mock('../../lib/sharedWalletService', () => ({
  getSharedWalletDocId: () => '',
  saveSharedWalletTransaction: async () => false,
  deleteSharedWalletTransaction: async () => false,
  recomputeSharedWalletBalance: async () => false,
}));
vi.mock('../../utils/deletedMarkers', () => ({ markTxDeleted: () => {} }));
vi.mock('../../context/AuthContext', () => ({
  useAuth: () => ({ sharedWalletScopeOverrides: {} }),
  AuthProvider: ({ children }: { children: unknown }) => children,
}));

import { computeMonthlyComparison } from '../../components/MonthlyComparisonCard';
import { isReconcileTransaction } from '../financialHealth';
import { isTransferTransaction } from '../walletBalance';
import type { Transaction } from '../../types';

const OPTS = {
  currentMonthKey: '2026-12',
  prevMonthKey: '2026-11',
  comparisonPeriod: 'full' as const,
  currentDay: 31,
  customStartDay: 1,
  customEndDay: 31,
  convertAmount: (t: Transaction, amount: number) => amount,
};

function tx(over: Partial<Transaction> & { id: string }): Transaction {
  return {
    type: 'expense',
    amount: 0,
    category: 'food',
    walletId: 'w1',
    date: '2026-12-10',
    createdAt: 0,
    ...over,
  } as Transaction;
}

describe('computeMonthlyComparison — split attribution (v7.6.75 4-F4)', () => {
  it('split slices land under their own categories (Food 50,000 / Transport 50,000)', () => {
    const split = tx({
      id: 'split1',
      amount: 100000,
      category: 'food',
      splits: [
        { categoryId: 'food', amount: 50000 },
        { categoryId: 'transport', amount: 50000 },
      ],
    });
    const { thisMonthTotal, thisByCategory, prevMonthTotal } = computeMonthlyComparison([split], OPTS);
    expect(thisMonthTotal).toBe(100000);
    expect(thisByCategory).toEqual({ food: 50000, transport: 50000 });
    expect(prevMonthTotal).toBe(0);
  });

  it('the seed shape: a split record plus an unsplit Transport record', () => {
    const txs = [
      tx({
        id: 'split1',
        amount: 100000,
        category: 'food',
        splits: [
          { categoryId: 'food', amount: 50000 },
          { categoryId: 'transport', amount: 50000 },
        ],
      }),
      tx({ id: 't1', amount: 40000, category: 'transport', date: '2026-12-05' }),
    ];
    const { thisByCategory } = computeMonthlyComparison(txs, OPTS);
    expect(thisByCategory).toEqual({ food: 50000, transport: 90000 });
  });

  it('previous-month slices attribute the same way, and unsplit records are unchanged', () => {
    const txs = [
      tx({
        id: 'prev-split',
        amount: 50000,
        category: 'food',
        date: '2026-11-10',
        splits: [
          { categoryId: 'food', amount: 30000 },
          { categoryId: 'transport', amount: 20000 },
        ],
      }),
      tx({ id: 'prev-plain', amount: 25000, category: 'food', date: '2026-11-12' }),
    ];
    const { prevMonthTotal, prevByCategory, thisMonthTotal } = computeMonthlyComparison(txs, OPTS);
    expect(prevMonthTotal).toBe(75000);
    expect(prevByCategory).toEqual({ food: 55000, transport: 20000 });
    expect(thisMonthTotal).toBe(0);
  });

  it('per-slice conversion is used for categories and totals alike', () => {
    const split = tx({
      id: 'fx',
      amount: 100,
      category: 'food',
      splits: [
        { categoryId: 'food', amount: 60 },
        { categoryId: 'transport', amount: 40 },
      ],
    });
    const res = computeMonthlyComparison([split], {
      ...OPTS,
      convertAmount: (_t, amount) => amount * 2,
    });
    expect(res.thisMonthTotal).toBe(200);
    expect(res.thisByCategory).toEqual({ food: 120, transport: 80 });
  });

  it('toDate drops later days, transfers and reconcile lines are excluded', () => {
    const txs = [
      tx({ id: 'late', amount: 99999, category: 'food', date: '2026-12-20' }),
      tx({ id: 'tr', amount: 50000, category: 'cat_transfer', isTransfer: true, date: '2026-12-05' }),
      tx({ id: 'rec', amount: 50000, category: 'cat_reconcile', date: '2026-12-05' }),
      tx({ id: 'ok', amount: 10000, category: 'food', date: '2026-12-05' }),
    ];
    // The component passes the same exclusion as isExcluded; the
    // helper itself only honours what it is given.
    const res = computeMonthlyComparison(txs, {
      ...OPTS,
      comparisonPeriod: 'toDate',
      currentDay: 10,
      isExcluded: (t) => isTransferTransaction(t) || isReconcileTransaction(t),
    });
    expect(res.thisMonthTotal).toBe(10000);
    expect(res.thisByCategory).toEqual({ food: 10000 });
  });

  it('custom day ranges apply to both months', () => {
    const txs = [
      tx({ id: 'in', amount: 10000, category: 'food', date: '2026-12-10' }),
      tx({ id: 'out', amount: 20000, category: 'food', date: '2026-12-20' }),
      tx({ id: 'prev-in', amount: 5000, category: 'food', date: '2026-11-10' }),
    ];
    const res = computeMonthlyComparison(txs, {
      ...OPTS,
      comparisonPeriod: 'custom',
      customStartDay: 8,
      customEndDay: 15,
    });
    expect(res.thisMonthTotal).toBe(10000);
    expect(res.prevMonthTotal).toBe(5000);
  });
});
