// [v7.6.75 4-F5 / 4-F6 / 4-F8] SpendingComparison fixes:
// 4-F5 — drill-down rows use the stats' split attribution (slice
// amounts under the drilled category; transfers/reconcile
// excluded), not primary-category whole amounts.
// 4-F6 — the global wallet pick governs the comparison scope; the
// local selector only narrows within it.
// 4-F8 — debt pseudo-categories render readable names in rows and
// CSV (getCategoryDisplayName), never blanks or raw ids.
// Behaviour is pinned through the exported pure helpers; CSV/name
// wiring is pinned by source reads (no test renderer in this repo).
// Same import mocks as the other component-importing tests.
// NO path comparisons: sources are read via new URL.
import { describe, it, expect, vi } from 'vitest';
import { readFileSync } from 'node:fs';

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

import {
  buildSpendingComparisonDrillDownRows,
  buildSpendingComparisonWalletFilter,
} from '../../components/SpendingComparisonView';
import { getCategoryDisplayName } from '../formatters';
import type { Transaction, Wallet } from '../../types';

const convert = (t: Transaction, amount: number) => amount;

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

function wallet(over: Partial<Wallet> & { id: string }): Wallet {
  return {
    name: over.id,
    nameEn: over.id,
    balance: 0,
    color: '#000',
    icon: 'x',
    ...over,
  } as Wallet;
}

describe('drill-down rows follow split attribution (v7.6.75 4-F5)', () => {
  const split = tx({
    id: 'split1',
    amount: 100000,
    category: 'food',
    splits: [
      { categoryId: 'food', amount: 60000 },
      { categoryId: 'transport', amount: 40000 },
    ],
  });
  const plainTransport = tx({ id: 't1', amount: 25000, category: 'transport' });
  const transfer = tx({ id: 'tr', amount: 50000, category: 'transport', isTransfer: true });
  const reconcile = tx({ id: 'rec', amount: 50000, category: 'cat_reconcile' });
  const incomeSplit = tx({
    id: 'inc',
    type: 'income',
    amount: 80000,
    category: 'salary',
    splits: [{ categoryId: 'transport', amount: 80000 }],
  });
  const all = [split, plainTransport, transfer, reconcile, incomeSplit];

  it('a split record contributes only its slice under the drilled category', () => {
    const foodRows = buildSpendingComparisonDrillDownRows(all, 'food', convert);
    expect(foodRows).toEqual([{ tx: split, amount: 60000 }]);
    const transportRows = buildSpendingComparisonDrillDownRows(all, 'transport', convert);
    expect(transportRows).toEqual([
      { tx: split, amount: 40000 },
      { tx: plainTransport, amount: 25000 },
    ]);
  });

  it('rows foot to the stats category amounts', () => {
    const rows = buildSpendingComparisonDrillDownRows(all, 'transport', convert);
    expect(rows.reduce((s, r) => s + r.amount, 0)).toBe(65000);
  });

  it('transfers, reconcile lines and income records never appear', () => {
    const rows = buildSpendingComparisonDrillDownRows([transfer, reconcile, incomeSplit], 'transport', convert);
    expect(rows).toEqual([]);
  });

  it('per-slice conversion is applied', () => {
    const rows = buildSpendingComparisonDrillDownRows([split], 'transport', (_t, amount) => amount * 3);
    expect(rows[0].amount).toBe(120000);
  });

  it('two slices under the same category merge into one row per record', () => {
    const two = tx({
      id: 'two',
      amount: 50000,
      category: 'food',
      splits: [
        { categoryId: 'food', amount: 20000 },
        { categoryId: 'food', amount: 30000 },
      ],
    });
    expect(buildSpendingComparisonDrillDownRows([two], 'food', convert)).toEqual([
      { tx: two, amount: 50000 },
    ]);
  });
});

describe('global wallet pick governs the comparison scope (v7.6.75 4-F6)', () => {
  const wallets = [
    wallet({ id: 'w1' }),
    wallet({ id: 'w2' }),
    wallet({ id: 'w3', includeInTotals: false }),
  ];
  const txs = [
    tx({ id: 'a', walletId: 'w1' }),
    tx({ id: 'b', walletId: 'w2' }),
    tx({ id: 'c', walletId: 'w3' }),
    tx({ id: 'd', walletId: 'unknown-wallet' }),
  ];

  it('no pick: local all = included wallets, unknown wallets kept', () => {
    const f = buildSpendingComparisonWalletFilter(null, 'all', wallets, {});
    expect(txs.filter(f).map((t) => t.id)).toEqual(['a', 'b', 'd']);
  });

  it('no pick: a single local wallet wins, even a separate one', () => {
    const f = buildSpendingComparisonWalletFilter(null, 'w3', wallets, {});
    expect(txs.filter(f).map((t) => t.id)).toEqual(['c']);
  });

  it('a global pick narrows local all to the picked set', () => {
    const f = buildSpendingComparisonWalletFilter(['w1'], 'all', wallets, {});
    expect(txs.filter(f).map((t) => t.id)).toEqual(['a']);
  });

  // [v7.7.38] The local filter is IGNORED while a global pick
  // exists (selector hidden + reset): the pick alone governs.
  it('a local wallet outside the global pick is ignored, pick governs', () => {
    const f = buildSpendingComparisonWalletFilter(['w1'], 'w2', wallets, {});
    expect(txs.filter(f).map((t) => t.id)).toEqual(['a']);
  });

  it('a local wallet inside the global pick does not narrow it', () => {
    const f = buildSpendingComparisonWalletFilter(['w1', 'w2'], 'w2', wallets, {});
    expect(txs.filter(f).map((t) => t.id)).toEqual(['a', 'b']);
  });

  it('the global pick admits a separate wallet the local all would exclude', () => {
    const f = buildSpendingComparisonWalletFilter(['w3'], 'all', wallets, {});
    expect(txs.filter(f).map((t) => t.id)).toEqual(['c']);
  });

  it('BudgetAnalyticsView threads the pick and per-budget math stays unscoped', () => {
    const src = readFileSync(new URL('../../components/BudgetAnalyticsView.tsx', import.meta.url), 'utf8');
    expect(src).toContain('globalWalletIds={pickedWalletIds ? [...pickedWalletIds] : null}');
    expect(src).toContain('const monthTransactionsAll = React.useMemo(() => {');
    expect(src).toContain('return transactions.filter((t) => t.date.startsWith(selectedMonth));');
    const compareSrc = readFileSync(
      new URL('../../components/SpendingComparisonView.tsx', import.meta.url),
      'utf8',
    );
    expect(compareSrc).toContain('buildSpendingComparisonWalletFilter(');
    expect(compareSrc).toContain('globalWalletIds?: string[] | null;');
  });
});

describe('debt-category names in rows and CSV (v7.6.75 4-F8)', () => {
  it('all four debt categories have readable names in both languages', () => {
    expect(getCategoryDisplayName('cat_debt_issued', [], 'my')).toBe('ချေးငွေ ထုတ်ပေးခြင်း');
    expect(getCategoryDisplayName('cat_debt_issued', [], 'en')).toBe('Debt Issued');
    expect(getCategoryDisplayName('cat_debt_received', [], 'my')).toBe('ချေးငွေ ရယူခြင်း');
    expect(getCategoryDisplayName('cat_debt_received', [], 'en')).toBe('Debt Received');
    expect(getCategoryDisplayName('cat_debt_repayment', [], 'my')).toBe('ကြွေးယူသူမှ ပြန်ဆပ်ခြင်း');
    expect(getCategoryDisplayName('cat_debt_repayment', [], 'en')).toBe('Borrower Repays');
    expect(getCategoryDisplayName('cat_debt_payment', [], 'my')).toBe('ကြွေးရှင်ထံ ပြန်ဆပ်ခြင်း');
    expect(getCategoryDisplayName('cat_debt_payment', [], 'en')).toBe('Repay to Lender');
  });

  it('rows, chart, highlights and CSV use the display-name helper — no blank/raw-id fallback', () => {
    const src = readFileSync(
      new URL('../../components/SpendingComparisonView.tsx', import.meta.url),
      'utf8',
    );
    expect(src).toContain('getCategoryDisplayName(c.categoryId, categories, lang)');
    expect(src).toContain('getCategoryDisplayName(item.categoryId, categories, lang)');
    expect(src).toContain('getCategoryDisplayName(activeHighlights.highestIncreaseCat.categoryId, categories, lang)');
    expect(src).not.toContain('c.category?.name || c.categoryId');
    expect(src).not.toContain('{lang === \'my\' ? item.category?.name : item.category?.nameEn}');
  });
});
