// [v7.6.64 repair] ML category totals are split-aware: a split
// record's slices count under their own categories (the
// getSplitAttribution contract, as in CurrentMonthExpenseDonutChart).
// The exported pure helper is tested directly with real split data
// (the component has no test renderer in this repo — vitest node
// env — per the repo pattern). NO path comparisons in this file.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { computeMlCategoryTotals } from '../../components/MlReportBlock';
import { getCategoryDisplayName } from '../../utils/formatters';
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

// [v7.6.75 4-F2] Debt pseudo-categories (cat_debt_*) are absent from
// INITIAL_CATEGORIES, so catMap has no entry for them. The old
// `type !== 'income'` bucket test sent every debt slice to expense:
// on the review seed the income segments summed to 1,000,000
// against a 1,050,000 denominator and the expense segments to
// 430,000 (113%) against 380,000. Debt slices now bucket by their
// record's type when the category type is unknown, and labels come
// from getCategoryDisplayName (no raw ids).
describe('computeMlCategoryTotals — debt pseudo-categories (v7.6.75 4-F2)', () => {
  const debtSeed: Transaction[] = [
    base({ id: 'inc-salary', type: 'income', amount: 1000000, category: 'salary' }),
    base({ id: 'inc-debt', type: 'income', amount: 50000, category: 'cat_debt_received' }),
    base({ id: 'exp-food', type: 'expense', amount: 380000, category: 'food' }),
  ];

  it('income segments foot to the period income total (1,050,000)', () => {
    const { income, expense } = computeMlCategoryTotals(debtSeed, catMap, convert);
    expect(income.reduce((s, [, a]) => s + a, 0)).toBe(1050000);
    expect(new Map(income)).toEqual(
      new Map([
        ['salary', 1000000],
        ['cat_debt_received', 50000],
      ]),
    );
    expect(expense.reduce((s, [, a]) => s + a, 0)).toBe(380000);
    expect(expense).toEqual([['food', 380000]]);
  });

  it('expense-type debt flows stay in the expense bucket', () => {
    const txs: Transaction[] = [
      base({ id: 'd1', type: 'expense', amount: 200000, category: 'cat_debt_issued' }),
      base({ id: 'd2', type: 'expense', amount: 70000, category: 'cat_debt_payment' }),
      base({ id: 'd3', type: 'income', amount: 90000, category: 'cat_debt_repayment' }),
    ];
    const { income, expense } = computeMlCategoryTotals(txs, catMap, convert);
    expect(new Map(expense)).toEqual(
      new Map([
        ['cat_debt_issued', 200000],
        ['cat_debt_payment', 70000],
      ]),
    );
    expect(income).toEqual([['cat_debt_repayment', 90000]]);
  });

  it('a known category type still wins over the record type', () => {
    // An expense record filed under an income category keeps the
    // old category-type bucketing (unchanged behaviour).
    const tx = base({ id: 'mismatch', type: 'expense', amount: 10000, category: 'salary' });
    const { income, expense } = computeMlCategoryTotals([tx], catMap, convert);
    expect(income).toEqual([['salary', 10000]]);
    expect(expense).toEqual([]);
  });

  it('labels resolve for all four debt categories in both languages, never a raw id', () => {
    const ids = ['cat_debt_issued', 'cat_debt_received', 'cat_debt_repayment', 'cat_debt_payment'];
    for (const id of ids) {
      expect(getCategoryDisplayName(id, [], 'my')).not.toContain('cat_');
      expect(getCategoryDisplayName(id, [], 'en')).not.toContain('cat_');
    }
    expect(getCategoryDisplayName('cat_debt_issued', [], 'my')).toBe('ချေးငွေ ထုတ်ပေးခြင်း');
    expect(getCategoryDisplayName('cat_debt_received', [], 'en')).toBe('Debt Received');
    expect(getCategoryDisplayName('cat_debt_repayment', [], 'my')).toBe('ကြွေးယူသူမှ ပြန်ဆပ်ခြင်း');
    expect(getCategoryDisplayName('cat_debt_payment', [], 'en')).toBe('Repay to Lender');
  });

  it('the report block and the donut use the display-name helper (no raw-id fallback)', () => {
    const mlSrc = readFileSync(new URL('../../components/MlReportBlock.tsx', import.meta.url), 'utf8');
    expect(mlSrc).toContain('getCategoryDisplayName(id, categories, lang)');
    expect(mlSrc).not.toContain('name || id');
    const donutSrc = readFileSync(
      new URL('../../components/CurrentMonthExpenseDonutChart.tsx', import.meta.url),
      'utf8',
    );
    expect(donutSrc).toContain('getCategoryDisplayName(item.categoryId, categories, lang)');
    expect(donutSrc).not.toContain('cat?.nameEn || item.categoryId');
  });
});
