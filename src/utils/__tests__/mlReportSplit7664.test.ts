// [v7.6.64 repair] ML category totals are split-aware: a split
// record's slices count under their own categories (the
// getSplitAttribution contract, as in CurrentMonthExpenseDonutChart).
// The exported pure helper is tested directly with real split data
// (the component has no test renderer in this repo — vitest node
// env — per the repo pattern). NO path comparisons in this file.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { computeMlCategoryTotals } from '../../components/MlReportBlock';
import type { Category, Transaction } from '../../types';

const categories: Category[] = [
  { id: 'food', name: 'အစားအသောက်', nameEn: 'Food', type: 'expense', icon: '🍚', color: '#f59e0b' },
  { id: 'fuel', name: 'ဆီ', nameEn: 'Fuel', type: 'expense', icon: '⛽', color: '#ef4444' },
  { id: 'salary', name: 'လစာ', nameEn: 'Salary', type: 'income', icon: '💰', color: '#10b981' },
];
const catMap = new Map(categories.map((c) => [c.id, c]));
const convert = (t: Transaction, amount?: number): number => amount ?? t.amount;

const base = (overrides: Partial<Transaction>): Transaction =>
  ({
    id: 'tx1',
    type: 'expense',
    amount: 100000,
    category: 'food',
    walletId: 'w1',
    date: '2026-11-20',
    createdAt: 0,
    ...overrides,
  }) as Transaction;

describe('computeMlCategoryTotals', () => {
  it('attributes split slices to their own categories', () => {
    const split = base({
      amount: 100000,
      category: 'food',
      splits: [
        { categoryId: 'food', amount: 60000 },
        { categoryId: 'fuel', amount: 40000 },
      ],
    });
    const { expense, income } = computeMlCategoryTotals([split], catMap, convert);
    expect(income).toEqual([]);
    expect(new Map(expense)).toEqual(
      new Map([
        ['food', 60000],
        ['fuel', 40000],
      ]),
    );
    // The whole record is still 100,000 once: slices sum to the total.
    expect(expense.reduce((s, [, a]) => s + a, 0)).toBe(100000);
  });

  it('counts an unsplit record whole under its primary category', () => {
    const { expense } = computeMlCategoryTotals([base({})], catMap, convert);
    expect(expense).toEqual([['food', 100000]]);
  });

  it('splits income records too, and excludes transfers', () => {
    const splitIncome = base({
      id: 'tx2',
      type: 'income',
      amount: 50000,
      category: 'salary',
      splits: [{ categoryId: 'salary', amount: 50000 }],
    });
    const transfer = base({
      id: 'tx3',
      type: 'expense',
      amount: 99999,
      isTransfer: true,
      category: 'cat_transfer',
    });
    const { income, expense } = computeMlCategoryTotals([splitIncome, transfer], catMap, convert);
    expect(income).toEqual([['salary', 50000]]);
    expect(expense).toEqual([]);
  });

  it('converts each slice with the per-slice amount', () => {
    const seen: number[] = [];
    const tracking = (t: Transaction, amount?: number): number => {
      seen.push(amount ?? t.amount);
      return amount ?? t.amount;
    };
    computeMlCategoryTotals(
      [base({ splits: [{ categoryId: 'food', amount: 60000 }, { categoryId: 'fuel', amount: 40000 }] })],
      catMap,
      tracking,
    );
    expect(seen).toEqual([60000, 40000]);
  });
});

describe('ML net-details -0 normalisation', () => {
  it('the bucket normalises a zero net to positive zero', () => {
    const ML_SRC = readFileSync(
      new URL('../../components/MlReportBlock.tsx', import.meta.url),
      'utf8',
    );
    expect(ML_SRC).toContain('net: net === 0 ? 0 : net');
    const normalise = (n: number): number => (n === 0 ? 0 : n);
    expect(Object.is(normalise(-0), 0)).toBe(true);
    expect(Object.is(normalise(0), 0)).toBe(true);
  });
});
