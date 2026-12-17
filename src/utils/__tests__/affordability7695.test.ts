// [v7.6.95] Affordability: the ONE requiredThisCycle function,
// the ONE safeToSpend function, verdicts, commitments, and the
// today-anchored budget figures twin.
import { describe, expect, it } from 'vitest';
import {
  affordabilityVerdict,
  remainingBudgetCommitments,
  requiredThisCycle,
  safeToSpend,
  todayBudgetFigures,
  type AffordabilityDebt,
} from '../affordability';
import type { BudgetConfig, Transaction, Wallet } from '../../types';
import { buildWalletMap } from '../walletBalance';

function debt(partial: Partial<AffordabilityDebt>): AffordabilityDebt {
  return { type: 'payable', status: 'active', remainingMMK: 0, ...partial };
}

describe('requiredThisCycle (v7.6.95)', () => {
  const today = '2026-12-11';
  it('counts overdue debts and debts due before month-end', () => {
    const total = requiredThisCycle(
      [
        debt({ dueDate: '2026-12-01', remainingMMK: 50000 }),
        debt({ dueDate: '2026-12-20', remainingMMK: 30000 }),
        debt({ dueDate: '2026-12-31', remainingMMK: 10000 }),
      ],
      today,
    );
    expect(total).toBe(90000);
  });
  it('excludes debts due next month', () => {
    expect(
      requiredThisCycle([debt({ dueDate: '2027-01-05', remainingMMK: 99999 })], today),
    ).toBe(0);
  });
  it('excludes debts with no due date, receivables, and settled debts', () => {
    const total = requiredThisCycle(
      [
        debt({ remainingMMK: 50000 }),
        debt({ type: 'receivable', dueDate: '2026-12-15', remainingMMK: 50000 }),
        debt({ status: 'settled', dueDate: '2026-12-15', remainingMMK: 50000 }),
        debt({ dueDate: '2026-12-15', remainingMMK: 0 }),
      ],
      today,
    );
    expect(total).toBe(0);
  });
  it('counts a debt due exactly today', () => {
    expect(
      requiredThisCycle([debt({ dueDate: '2026-12-11', remainingMMK: 7000 })], today),
    ).toBe(7000);
  });
  it('ignores negative remaining amounts', () => {
    expect(
      requiredThisCycle([debt({ dueDate: '2026-12-15', remainingMMK: -5000 })], today),
    ).toBe(0);
  });
  it('uses the calendar month-end for a short month', () => {
    expect(
      requiredThisCycle([debt({ dueDate: '2026-02-28', remainingMMK: 1000 })], '2026-02-10'),
    ).toBe(1000);
    expect(
      requiredThisCycle([debt({ dueDate: '2026-03-01', remainingMMK: 1000 })], '2026-02-10'),
    ).toBe(0);
  });
});

describe('safeToSpend + verdicts (v7.6.95)', () => {
  it('subtracts required and commitments from the balance', () => {
    expect(safeToSpend(200000, 50000, 80000)).toEqual({ safe: 70000, shortfall: 0, afterRequired: 150000 });
  });
  it('never goes negative: clamps to 0 and reports the shortfall (v7.7.38)', () => {
    const r = safeToSpend(30000, 50000, 80000);
    expect(r.safe).toBe(0);
    expect(r.shortfall).toBe(100000);
    expect(r.afterRequired).toBe(-20000);
  });
  it('is comfortable inside the safe figure', () => {
    expect(affordabilityVerdict(50000, safeToSpend(200000, 50000, 80000), 200000, 50000)).toBe('comfortable');
  });
  it('is tight between safe and balance-minus-required', () => {
    expect(affordabilityVerdict(100000, safeToSpend(200000, 50000, 80000), 200000, 50000)).toBe('tight');
  });
  it('is over when the amount alone exceeds balance-minus-required', () => {
    expect(affordabilityVerdict(160000, safeToSpend(200000, 50000, 80000), 200000, 50000)).toBe('over');
  });
  it('has no verdict for an empty or invalid amount', () => {
    const safe = safeToSpend(200000, 50000, 80000);
    expect(affordabilityVerdict(0, safe, 200000, 50000)).toBe('no-amount');
    expect(affordabilityVerdict(NaN, safe, 200000, 50000)).toBe('no-amount');
  });
  it('is over, never comfortable, when over budget (safe clamped to 0)', () => {
    const safe = safeToSpend(30000, 50000, 80000);
    expect(affordabilityVerdict(1000, safe, 30000, 50000)).toBe('over');
  });
});

describe('remainingBudgetCommitments (v7.6.95)', () => {
  it('sums only the positive remainders', () => {
    expect(
      remainingBudgetCommitments([
        { limitMMK: 100000, spent: 60000 },
        { limitMMK: 50000, spent: 80000 },
        { limitMMK: 0, spent: 0 },
      ]),
    ).toBe(40000);
  });
  it('is zero with no budgets', () => {
    expect(remainingBudgetCommitments([])).toBe(0);
  });
});

const WALLET: Wallet = {
  id: 'cash',
  name: 'Cash',
  nameEn: 'Cash',
  balance: 0,
  color: '#000000',
  icon: 'wallet',
  currency: 'MMK',
};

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

describe('todayBudgetFigures (v7.6.95)', () => {
  const wallets = [WALLET];
  const walletMap = buildWalletMap(wallets);
  const convert = (t: Transaction, amount: number = t.amount) => amount;

  it('computes a monthly group figure for today’s window', () => {
    const budgets: BudgetConfig[] = [
      { id: 'b1', categoryId: 'cat_food', categoryIds: ['cat_food', 'cat_shopping'], calcType: 'fixed', value: 100000, walletId: 'all' },
    ];
    const transactions = [
      tx({ amount: 30000, category: 'cat_food', date: '2026-12-05' }),
      tx({ amount: 20000, category: 'cat_shopping', date: '2026-12-06' }),
      tx({ amount: 99999, category: 'cat_health', date: '2026-12-06' }),
      tx({ amount: 50000, category: 'cat_food', date: '2026-11-20' }),
    ];
    const [fig] = todayBudgetFigures(budgets, transactions, wallets, walletMap, convert, '2026-12-11');
    expect(fig.spent).toBe(50000);
    expect(fig.limitMMK).toBe(100000);
    expect(fig.windowStart).toBe('2026-12-01');
    expect(fig.windowEnd).toBe('2026-12-31');
  });
  it('counts split slices under their own categories', () => {
    const budgets: BudgetConfig[] = [
      { id: 'b1', categoryId: 'cat_food', calcType: 'fixed', value: 100000, walletId: 'all' },
    ];
    const transactions = [
      tx({
        amount: 50000,
        category: 'cat_food',
        date: '2026-12-05',
        splits: [
          { categoryId: 'cat_food', amount: 30000 },
          { categoryId: 'cat_health', amount: 20000 },
        ],
      }),
    ];
    const [fig] = todayBudgetFigures(budgets, transactions, wallets, walletMap, convert, '2026-12-11');
    expect(fig.spent).toBe(30000);
  });
  it('bases a % budget on its own wallet’s window income', () => {
    const budgets: BudgetConfig[] = [
      { id: 'b1', categoryId: 'cat_food', calcType: 'percentage', value: 50, walletId: 'all' },
    ];
    const transactions = [
      tx({ type: 'income', amount: 200000, category: 'cat_salary', date: '2026-12-03' }),
      tx({ type: 'income', amount: 100000, category: 'cat_salary', date: '2026-11-03' }),
    ];
    const [fig] = todayBudgetFigures(budgets, transactions, wallets, walletMap, convert, '2026-12-11');
    expect(fig.budgetBaseIncome).toBe(200000);
    expect(fig.limitMMK).toBe(100000);
  });
  it('carries over only the previous window’s unused part', () => {
    const budgets: BudgetConfig[] = [
      { id: 'b1', categoryId: 'cat_food', calcType: 'fixed', value: 100000, walletId: 'all', carryOver: true },
    ];
    const transactions = [
      tx({ amount: 60000, category: 'cat_food', date: '2026-11-10' }),
      tx({ amount: 10000, category: 'cat_food', date: '2026-12-05' }),
    ];
    const [fig] = todayBudgetFigures(budgets, transactions, wallets, walletMap, convert, '2026-12-11');
    expect(fig.limitMMK).toBe(140000);
    expect(fig.spent).toBe(10000);
  });
  it('never deducts a previous overspend', () => {
    const budgets: BudgetConfig[] = [
      { id: 'b1', categoryId: 'cat_food', calcType: 'fixed', value: 100000, walletId: 'all', carryOver: true },
    ];
    const transactions = [tx({ amount: 150000, category: 'cat_food', date: '2026-11-10' })];
    const [fig] = todayBudgetFigures(budgets, transactions, wallets, walletMap, convert, '2026-12-11');
    expect(fig.limitMMK).toBe(100000);
  });
  it('excludes transfers and reconcile lines', () => {
    const budgets: BudgetConfig[] = [
      { id: 'b1', categoryId: 'cat_food', calcType: 'fixed', value: 100000, walletId: 'all' },
    ];
    const transactions = [
      tx({ amount: 40000, category: 'cat_food', date: '2026-12-05', isTransfer: true }),
      tx({ amount: 40000, category: 'cat_reconcile', date: '2026-12-05' }),
    ];
    const [fig] = todayBudgetFigures(budgets, transactions, wallets, walletMap, convert, '2026-12-11');
    expect(fig.spent).toBe(0);
  });
  it('scopes spend to the budget’s own wallet', () => {
    const budgets: BudgetConfig[] = [
      { id: 'b1', categoryId: 'cat_food', calcType: 'fixed', value: 100000, walletId: 'cash' },
    ];
    const transactions = [
      tx({ amount: 30000, category: 'cat_food', date: '2026-12-05', walletId: 'cash' }),
      tx({ amount: 30000, category: 'cat_food', date: '2026-12-05', walletId: 'other' }),
    ];
    const [fig] = todayBudgetFigures(budgets, transactions, wallets, walletMap, convert, '2026-12-11');
    expect(fig.spent).toBe(30000);
  });
});
