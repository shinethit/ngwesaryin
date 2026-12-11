// [v7.6.95] Resilience Score: five pillars, exclude-and-show,
// average over included pillars only, never a fake number.
import { describe, expect, it } from 'vitest';
import {
  ESSENTIAL_CATEGORY_IDS,
  computeResilienceScore,
  essentialsSpend,
  potTransferExpense,
  type ResilienceInputs,
} from '../resilienceScore';
import type { Transaction } from '../../types';

function baseInput(partial: Partial<ResilienceInputs>): ResilienceInputs {
  return {
    periodIncome: 500000,
    periodExpense: 300000,
    prevPeriodExpense: 250000,
    payableRemaining: 0,
    potSaved: 100000,
    essentialsPrevMonth: 200000,
    potTransferExpense: 50000,
    budgets: [{ limitMMK: 100000, spent: 80000 }],
    hasPeriodRecord: true,
    ...partial,
  };
}

describe('computeResilienceScore (v7.6.95)', () => {
  it('averages all five included pillars', () => {
    // buffer 50, debt 100, savings 10, discipline 100, pace 90
    const r = computeResilienceScore(baseInput({}));
    expect(r.pillars.map((p) => p.score)).toEqual([50, 100, 10, 100, 90]);
    expect(r.score).toBe(70);
  });
  it('excludes the buffer pillar when there is no essentials baseline', () => {
    const r = computeResilienceScore(baseInput({ essentialsPrevMonth: 0 }));
    const buffer = r.pillars.find((p) => p.id === 'buffer')!;
    expect(buffer.included).toBe(false);
    expect(buffer.score).toBeNull();
    expect(buffer.noDataReason).toBe('no-baseline');
    // (100 + 10 + 100 + 90) / 4 = 75
    expect(r.score).toBe(75);
  });
  it('excludes the pace pillar when there is no previous period', () => {
    const r = computeResilienceScore(baseInput({ prevPeriodExpense: null }));
    expect(r.pillars.find((p) => p.id === 'pace')!.included).toBe(false);
    // (50 + 100 + 10 + 100) / 4 = 65
    expect(r.score).toBe(65);
  });
  it('excludes the pace pillar when the previous expense is zero', () => {
    const r = computeResilienceScore(baseInput({ prevPeriodExpense: 0 }));
    expect(r.pillars.find((p) => p.id === 'pace')!.included).toBe(false);
  });
  it('excludes the savings pillar when there is no income', () => {
    const r = computeResilienceScore(baseInput({ periodIncome: 0, potTransferExpense: 0 }));
    expect(r.pillars.find((p) => p.id === 'savings')!.included).toBe(false);
    expect(r.pillars.find((p) => p.id === 'savings')!.noDataReason).toBe('no-income');
  });
  it('scores zero savings when income exists but nothing was moved to pots', () => {
    const r = computeResilienceScore(baseInput({ potTransferExpense: 0 }));
    expect(r.pillars.find((p) => p.id === 'savings')!.score).toBe(0);
  });
  it('scores debt 100 with no payable balance, and 0 when debt exceeds income', () => {
    expect(computeResilienceScore(baseInput({ payableRemaining: 0 })).pillars[1].score).toBe(100);
    expect(computeResilienceScore(baseInput({ payableRemaining: 600000 })).pillars[1].score).toBe(0);
    expect(computeResilienceScore(baseInput({ payableRemaining: 250000 })).pillars[1].score).toBe(50);
  });
  it('scores debt 0 when there is payable debt but no income', () => {
    const r = computeResilienceScore(baseInput({ periodIncome: 0, payableRemaining: 10000, potTransferExpense: 0 }));
    expect(r.pillars.find((p) => p.id === 'debt')!.score).toBe(0);
  });
  it('excludes discipline when no budget carries a limit or spend', () => {
    const r = computeResilienceScore(baseInput({ budgets: [{ limitMMK: 0, spent: 0 }] }));
    expect(r.pillars.find((p) => p.id === 'discipline')!.included).toBe(false);
    expect(r.pillars.find((p) => p.id === 'discipline')!.noDataReason).toBe('no-budgets');
  });
  it('counts a budget kept exactly at its limit', () => {
    const r = computeResilienceScore(
      baseInput({
        budgets: [
          { limitMMK: 100000, spent: 100000 },
          { limitMMK: 100000, spent: 100001 },
        ],
      }),
    );
    expect(r.pillars.find((p) => p.id === 'discipline')!.score).toBe(50);
  });
  it('clamps the buffer pillar at 100 when pots exceed a month of essentials', () => {
    const r = computeResilienceScore(baseInput({ potSaved: 500000, essentialsPrevMonth: 200000 }));
    expect(r.pillars.find((p) => p.id === 'buffer')!.score).toBe(100);
  });
  it('scores pace 100 at equal spend, 75 at 1.5x, 0 at 3x', () => {
    expect(computeResilienceScore(baseInput({ periodExpense: 250000 })).pillars[4].score).toBe(100);
    expect(computeResilienceScore(baseInput({ periodExpense: 375000 })).pillars[4].score).toBe(75);
    expect(computeResilienceScore(baseInput({ periodExpense: 750000 })).pillars[4].score).toBe(0);
  });
  it('returns no score at all when every pillar is excluded', () => {
    const r = computeResilienceScore(
      baseInput({
        periodIncome: 0,
        periodExpense: 0,
        prevPeriodExpense: null,
        payableRemaining: 0,
        essentialsPrevMonth: 0,
        potTransferExpense: 0,
        budgets: [],
        hasPeriodRecord: false,
      }),
    );
    expect(r.score).toBeNull();
    expect(r.pillars.every((p) => !p.included)).toBe(true);
  });
  it('defines exactly the four essentials categories', () => {
    expect([...ESSENTIAL_CATEGORY_IDS]).toEqual([
      'cat_food',
      'cat_utilities',
      'cat_health',
      'cat_transport',
    ]);
  });
});

function tx(partial: Partial<Transaction>): Transaction {
  return {
    id: `tx_${Math.random()}`,
    type: 'expense',
    amount: 0,
    category: 'cat_food',
    walletId: 'cash',
    date: '2026-11-10',
    createdAt: 0,
    ...partial,
  } as Transaction;
}

describe('essentialsSpend + potTransferExpense (v7.6.95)', () => {
  const convert = (t: Transaction, amount: number = t.amount) => amount;
  it('sums essentials in the month, split-aware, excluding vehicle/shopping', () => {
    const txs = [
      tx({ amount: 50000, category: 'cat_food', date: '2026-11-05' }),
      tx({ amount: 40000, category: 'cat_utilities', date: '2026-11-06' }),
      tx({ amount: 99999, category: 'cat_vehicle', date: '2026-11-07' }),
      tx({ amount: 99999, category: 'cat_shopping', date: '2026-11-07' }),
      tx({ amount: 50000, category: 'cat_food', date: '2026-12-05' }),
      tx({
        amount: 60000,
        category: 'cat_food',
        date: '2026-11-08',
        splits: [
          { categoryId: 'cat_health', amount: 40000 },
          { categoryId: 'cat_entertainment', amount: 20000 },
        ],
      }),
    ];
    expect(essentialsSpend(txs, '2026-11', convert)).toBe(50000 + 40000 + 40000);
  });
  it('counts only wallet-to-pot transfer transactions', () => {
    const txs = [
      tx({ amount: 30000, category: 'cat_expense_other', date: '2026-12-05', savingsPotId: 'pot_1' }),
      tx({ amount: 30000, category: 'cat_expense_other', date: '2026-12-05' }),
      tx({ type: 'income', amount: 30000, category: 'cat_income_other', date: '2026-12-05', savingsPotId: 'pot_1' }),
      tx({ amount: 30000, category: 'cat_reconcile', date: '2026-12-05', savingsPotId: 'pot_1' }),
    ];
    expect(potTransferExpense(txs, convert)).toBe(30000);
  });
  it('excludes transfer transactions from essentials', () => {
    const txs = [tx({ amount: 50000, category: 'cat_food', date: '2026-11-05', isTransfer: true })];
    expect(essentialsSpend(txs, '2026-11', convert)).toBe(0);
  });
});
