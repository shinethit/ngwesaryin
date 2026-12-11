// [v7.6.95] Period insights: previous bounds, top category,
// largest expense, time-of-day buckets (same-day only), creep
// (shop + category, stated thresholds), and the one next move.
import { describe, expect, it } from 'vitest';
import {
  buildNextMove,
  bucketForHour,
  creepGroups,
  hourBuckets,
  inBounds,
  largestExpenseRecord,
  normalizeShopName,
  previousBounds,
  prevMonthKey,
  topCategoryChange,
} from '../periodInsights';
import type { Transaction } from '../../types';

function tx(partial: Partial<Transaction>): Transaction {
  return {
    id: `tx_${Math.random()}`,
    type: 'expense',
    amount: 0,
    category: 'cat_food',
    walletId: 'cash',
    date: '2026-12-05',
    createdAt: 0,
    ...partial,
  } as Transaction;
}
const convert = (t: Transaction, amount: number = t.amount) => amount;

describe('previousBounds + inBounds (v7.6.95)', () => {
  it('returns the previous month for a month window', () => {
    expect(previousBounds({ start: '2026-12-01', end: '2026-12-31' })).toEqual({
      start: '2026-11-01',
      end: '2026-11-30',
    });
  });
  it('returns the previous week for a week window', () => {
    expect(previousBounds({ start: '2026-12-07', end: '2026-12-13' })).toEqual({
      start: '2026-11-30',
      end: '2026-12-06',
    });
  });
  it('returns the previous single day for a day window', () => {
    expect(previousBounds({ start: '2026-12-11', end: '2026-12-11' })).toEqual({
      start: '2026-12-10',
      end: '2026-12-10',
    });
  });
  it('returns null for the unbounded all-time period', () => {
    expect(previousBounds({ start: null, end: null })).toBeNull();
  });
  it('handles a custom-length window', () => {
    expect(previousBounds({ start: '2026-12-05', end: '2026-12-14' })).toEqual({
      start: '2026-11-25',
      end: '2026-12-04',
    });
  });
  it('treats bounds as inclusive and dateless records as unbounded-only', () => {
    expect(inBounds('2026-12-01', { start: '2026-12-01', end: '2026-12-31' })).toBe(true);
    expect(inBounds('2026-11-30', { start: '2026-12-01', end: '2026-12-31' })).toBe(false);
    expect(inBounds('', { start: null, end: null })).toBe(true);
    expect(inBounds('', { start: '2026-12-01', end: '2026-12-31' })).toBe(false);
  });
  it('returns the previous calendar month key across a year boundary', () => {
    expect(prevMonthKey('2027-01-15')).toBe('2026-12');
    expect(prevMonthKey('2026-12-11')).toBe('2026-11');
  });
});

describe('topCategoryChange + largestExpenseRecord (v7.6.95)', () => {
  it('picks the top split-aware category with its change', () => {
    const cur = [
      tx({ amount: 60000, category: 'cat_food', date: '2026-12-05' }),
      tx({
        amount: 50000,
        category: 'cat_shopping',
        date: '2026-12-06',
        splits: [
          { categoryId: 'cat_food', amount: 40000 },
          { categoryId: 'cat_shopping', amount: 10000 },
        ],
      }),
    ];
    const prev = [tx({ amount: 50000, category: 'cat_food', date: '2026-11-05' })];
    expect(topCategoryChange(cur, prev, convert)).toEqual({
      categoryId: 'cat_food',
      amount: 100000,
      prevAmount: 50000,
      changePct: 100,
    });
  });
  it('reports a null change when the category is new this period', () => {
    const cur = [tx({ amount: 10000, category: 'cat_health', date: '2026-12-05' })];
    const top = topCategoryChange(cur, [], convert)!;
    expect(top.changePct).toBeNull();
    expect(top.prevAmount).toBe(0);
  });
  it('returns null with no expense records', () => {
    expect(topCategoryChange([], [], convert)).toBeNull();
  });
  it('finds the largest single expense, skipping transfers and reconciles', () => {
    const txs = [
      tx({ amount: 99999, category: 'cat_food', date: '2026-12-05', isTransfer: true }),
      tx({ amount: 88888, category: 'cat_reconcile', date: '2026-12-05' }),
      tx({ amount: 40000, category: 'cat_food', date: '2026-12-03' }),
      tx({ amount: 55000, category: 'cat_health', date: '2026-12-04' }),
    ];
    expect(largestExpenseRecord(txs, convert)).toEqual({
      amount: 55000,
      categoryId: 'cat_health',
      date: '2026-12-04',
    });
  });
});

describe('hourBuckets (v7.6.95)', () => {
  const at = (date: string, h: number, m = 0) => {
    const [y, mo, d] = date.split('-').map(Number);
    return new Date(y, mo - 1, d, h, m).getTime();
  };
  it('buckets hours with the stated boundaries', () => {
    expect(bucketForHour(22)).toBe('late-night');
    expect(bucketForHour(5)).toBe('late-night');
    expect(bucketForHour(6)).toBe('morning');
    expect(bucketForHour(11)).toBe('morning');
    expect(bucketForHour(12)).toBe('afternoon');
    expect(bucketForHour(17)).toBe('afternoon');
    expect(bucketForHour(18)).toBe('evening');
    expect(bucketForHour(21)).toBe('evening');
  });
  it('counts same-day records only and excludes backdated ones', () => {
    const txs = [
      tx({ amount: 10000, date: '2026-12-05', createdAt: at('2026-12-05', 23) }),
      tx({ amount: 20000, date: '2026-12-05', createdAt: at('2026-12-05', 9) }),
      tx({ amount: 30000, date: '2026-12-05', createdAt: at('2026-12-01', 23) }),
      tx({ amount: 40000, date: '2026-12-05', createdAt: 0 }),
    ];
    const r = hourBuckets(txs, convert);
    expect(r.timedCount).toBe(2);
    expect(r.excludedCount).toBe(2);
    expect(r.buckets.find((b) => b.id === 'late-night')!.amount).toBe(10000);
    expect(r.buckets.find((b) => b.id === 'morning')!.amount).toBe(20000);
  });
  it('flags a late-night cluster only at 25% share with 3+ timed records', () => {
    const mk = (amount: number, h: number) =>
      tx({ amount, date: '2026-12-05', createdAt: at('2026-12-05', h) });
    expect(hourBuckets([mk(30000, 23), mk(30000, 9), mk(30000, 13)], convert).lateNightCluster).toBe(true);
    expect(hourBuckets([mk(15000, 23), mk(30000, 9), mk(30000, 13)], convert).lateNightCluster).toBe(false);
    expect(hourBuckets([mk(30000, 23), mk(30000, 9)], convert).lateNightCluster).toBe(false);
  });
});

describe('creepGroups (v7.6.95)', () => {
  const shopTx = (shopName: string, category: string, date: string, amount: number, sliceShop?: string) =>
    tx({
      amount,
      category,
      shopName,
      date,
      splits: sliceShop !== undefined ? [{ categoryId: category, amount, shopName: sliceShop }] : undefined,
    });
  it('flags a shop rising 20%+ with a 10,000+ increase', () => {
    const txs = [
      shopTx('Corner Cafe', 'cat_food', '2026-11-10', 50000),
      shopTx('Corner Cafe', 'cat_food', '2026-12-05', 70000),
    ];
    const [g] = creepGroups(txs, convert, '2026-12-11');
    expect(g.shopName).toBe('Corner Cafe');
    expect(g.pct).toBe(40);
    expect(g.increase).toBe(20000);
  });
  it('does not flag a rise below the percent threshold or the floor', () => {
    const txs = [
      shopTx('Shop A', 'cat_food', '2026-11-10', 100000),
      shopTx('Shop A', 'cat_food', '2026-12-05', 110000),
      shopTx('Shop B', 'cat_food', '2026-11-10', 1000),
      shopTx('Shop B', 'cat_food', '2026-12-05', 2000),
    ];
    expect(creepGroups(txs, convert, '2026-12-11')).toEqual([]);
  });
  it('treats the same shop in different categories as different groups', () => {
    const txs = [
      shopTx('Mega Mart', 'cat_food', '2026-11-10', 50000),
      shopTx('Mega Mart', 'cat_food', '2026-12-05', 70000),
      shopTx('Mega Mart', 'cat_shopping', '2026-11-10', 50000),
      shopTx('Mega Mart', 'cat_shopping', '2026-12-05', 51000),
    ];
    const groups = creepGroups(txs, convert, '2026-12-11');
    expect(groups).toHaveLength(1);
    expect(groups[0].categoryId).toBe('cat_food');
  });
  it('normalizes shop-name spelling and case into one group', () => {
    expect(normalizeShopName('  Corner   CAFE ')).toBe('corner cafe');
    const txs = [
      shopTx('Corner Cafe', 'cat_food', '2026-11-10', 50000),
      shopTx('corner  cafe', 'cat_food', '2026-12-05', 70000),
    ];
    expect(creepGroups(txs, convert, '2026-12-11')).toHaveLength(1);
  });
  it('excludes records with no shop name entirely', () => {
    const txs = [
      tx({ amount: 50000, category: 'cat_food', date: '2026-11-10' }),
      tx({ amount: 90000, category: 'cat_food', date: '2026-12-05' }),
    ];
    expect(creepGroups(txs, convert, '2026-12-11')).toEqual([]);
  });
  it('uses the split slice shop, not the record shop, for a slice', () => {
    const txs = [
      shopTx('Record Shop', 'cat_food', '2026-11-10', 50000),
      shopTx('Record Shop', 'cat_food', '2026-12-05', 50000, 'Slice Shop'),
    ];
    // Slice Shop has no previous month, Record Shop did not rise.
    expect(creepGroups(txs, convert, '2026-12-11')).toEqual([]);
  });
  it('caps the list at three, largest increase first', () => {
    const txs: Transaction[] = [];
    for (let i = 0; i < 5; i++) {
      txs.push(shopTx(`Shop ${i}`, 'cat_food', '2026-11-10', 50000));
      txs.push(shopTx(`Shop ${i}`, 'cat_food', '2026-12-05', 50000 + (i + 1) * 20000));
    }
    const groups = creepGroups(txs, convert, '2026-12-11');
    expect(groups).toHaveLength(3);
    expect(groups[0].shopName).toBe('Shop 4');
  });
});

describe('buildNextMove (v7.6.95)', () => {
  const facts = {
    overPaceBudgetName: null,
    creepShopName: null,
    lateNightCluster: false,
    budgetCount: 1,
    periodExpense: 100000,
    aheadBudgetName: null,
    hasOpenPot: false,
  };
  it('prefers the over-pace budget over every other signal', () => {
    expect(
      buildNextMove({ ...facts, overPaceBudgetName: 'Food', creepShopName: 'Cafe', lateNightCluster: true }),
    ).toEqual({ kind: 'review-budget', name: 'Food' });
  });
  it('prefers creep over the late-night signal', () => {
    expect(buildNextMove({ ...facts, creepShopName: 'Cafe', lateNightCluster: true })).toEqual({
      kind: 'review-shop',
      name: 'Cafe',
    });
  });
  it('returns the late-night move when only that signal fires', () => {
    expect(buildNextMove({ ...facts, lateNightCluster: true })).toEqual({ kind: 'late-night' });
  });
  it('suggests creating a budget only when none exists and there is spend', () => {
    expect(buildNextMove({ ...facts, budgetCount: 0 })).toEqual({ kind: 'create-budget' });
    expect(buildNextMove({ ...facts, budgetCount: 0, periodExpense: 0 })).toBeNull();
  });
  it('suggests moving the leftover to a pot only when a pot is open', () => {
    expect(buildNextMove({ ...facts, aheadBudgetName: 'Food', hasOpenPot: true })).toEqual({
      kind: 'move-to-pot',
      name: 'Food',
    });
    expect(buildNextMove({ ...facts, aheadBudgetName: 'Food', hasOpenPot: false })).toBeNull();
  });
  it('returns null — inventing nothing — when nothing matches', () => {
    expect(buildNextMove(facts)).toBeNull();
    expect(buildNextMove({ ...facts, periodExpense: 0 })).toBeNull();
  });
});
