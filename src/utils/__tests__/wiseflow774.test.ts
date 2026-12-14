// [v7.7.4] WiseFlow batch 1 — bills hub (#2), action center (#6),
// typed quick add (#5), requiredThisCycle bills extension.
// No filesystem path comparisons in this file (Windows-safe).
import { describe, expect, it } from 'vitest';
import type { Transaction } from '../../types';
import {
  allBills,
  billsRequiredThisCycle,
  debtBills,
  repeatingBills,
} from '../billsHub';
import { buildActions, type ActionFacts } from '../actionCenter';
import { parseQuickAdd } from '../quickAddParse';
import { quickAddAmountLabel } from '../../components/QuickAddCard';
import { requiredThisCycle } from '../affordability';

let seq = 0;
const tx = (partial: Partial<Transaction>): Transaction => ({
  id: `t${seq++}`,
  type: 'expense',
  amount: 10000,
  category: 'cat_utilities',
  walletId: 'w1',
  date: '2026-11-01',
  note: 'Wifi',
  createdAt: 0,
  ...partial,
});
const identity = (t: Transaction, amount: number = t.amount) => amount;
const TODAY = '2026-12-14';

describe('bills hub: repeating patterns', () => {
  it('finds a monthly pattern with countdown', () => {
    const bills = repeatingBills(
      [tx({ date: '2026-10-20' }), tx({ date: '2026-11-19' })],
      TODAY,
      identity,
    );
    expect(bills).toHaveLength(1);
    expect(bills[0].dueDate).toBe('2026-12-19');
    expect(bills[0].daysUntil).toBe(5);
    expect(bills[0].amountMMK).toBe(10000);
  });

  it('ignores one-off and non-monthly expenses, transfers, reconcile', () => {
    const bills = repeatingBills(
      [
        tx({ note: 'Once', date: '2026-11-01' }),
        tx({ note: 'Weekly', date: '2026-11-01' }),
        tx({ note: 'Weekly', date: '2026-11-08' }),
        tx({ note: 'Transfer', date: '2026-10-01', isTransfer: true }),
        tx({ note: 'Transfer', date: '2026-11-01', isTransfer: true }),
        tx({ note: '', shopName: '', date: '2026-10-01' }),
        tx({ note: '', shopName: '', date: '2026-11-01' }),
      ],
      TODAY,
      identity,
    );
    expect(bills).toHaveLength(0);
  });

  it('flags duplicate name across categories', () => {
    const bills = repeatingBills(
      [
        tx({ date: '2026-10-20' }),
        tx({ date: '2026-11-19' }),
        tx({ date: '2026-10-21', category: 'cat_entertainment' }),
        tx({ date: '2026-11-20', category: 'cat_entertainment' }),
      ],
      TODAY,
      identity,
    );
    expect(bills).toHaveLength(2);
    expect(bills.every((b) => b.leaks.includes('duplicate'))).toBe(true);
  });

  it('flags price-up >= 20% and stale > 14 days overdue', () => {
    const up = repeatingBills(
      [
        tx({ date: '2026-09-15', amount: 10000 }),
        tx({ date: '2026-10-15', amount: 10000 }),
        tx({ date: '2026-11-14', amount: 13000 }),
      ],
      TODAY,
      identity,
    );
    expect(up[0].leaks).toContain('price-up');
    const stale = repeatingBills(
      [tx({ date: '2026-09-01' }), tx({ date: '2026-10-01' })],
      TODAY,
      identity,
    );
    expect(stale[0].daysUntil).toBeLessThan(-14);
    expect(stale[0].leaks).toContain('stale');
  });

  it('debt bills: only active payable with due date and balance', () => {
    const bills = debtBills(
      [
        { id: 'a', personName: 'A', type: 'payable', status: 'active', dueDate: '2026-12-10', walletId: 'w1', remainingMMK: 50000 },
        { id: 'b', personName: 'B', type: 'receivable', status: 'active', dueDate: '2026-12-10', walletId: 'w1', remainingMMK: 50000 },
        { id: 'c', personName: 'C', type: 'payable', status: 'settled', dueDate: '2026-12-10', walletId: 'w1', remainingMMK: 50000 },
        { id: 'd', personName: 'D', type: 'payable', status: 'active', walletId: 'w1', remainingMMK: 50000 },
      ],
      TODAY,
    );
    expect(bills).toHaveLength(1);
    expect(bills[0].daysUntil).toBe(-4);
  });

  it('required extension: repeating due this month counts, debt bills and very stale do not', () => {
    const bills = allBills(
      [
        tx({ date: '2026-10-20' }),
        tx({ date: '2026-11-19' }),
        tx({ note: 'Old', date: '2026-08-01' }),
        tx({ note: 'Old', date: '2026-08-31' }),
        tx({ note: 'NextMonth', date: '2026-11-05' }),
        tx({ note: 'NextMonth', date: '2026-12-05' }),
      ],
      [
        { id: 'a', personName: 'A', type: 'payable', status: 'active', dueDate: '2026-12-20', walletId: 'w1', remainingMMK: 70000 },
      ],
      TODAY,
      identity,
    );
    // Wifi due 2026-12-19 counts 10000; Old is >45d stale, excluded;
    // NextMonth due 2027-01-04, excluded; debt bill excluded here.
    expect(billsRequiredThisCycle(bills, TODAY)).toBe(10000);
    expect(
      requiredThisCycle(
        [{ type: 'payable', status: 'active', dueDate: '2026-12-20', remainingMMK: 70000 }],
        TODAY,
        billsRequiredThisCycle(bills, TODAY),
      ),
    ).toBe(80000);
    // Back-compat: no bills argument = old behaviour.
    expect(
      requiredThisCycle(
        [{ type: 'payable', status: 'active', dueDate: '2026-12-20', remainingMMK: 70000 }],
        TODAY,
      ),
    ).toBe(70000);
  });
});

const calmFacts: ActionFacts = {
  overdueBillName: null,
  overdueDays: 0,
  dueSoonBillName: null,
  dueSoonDays: 0,
  leakBillName: null,
  overPaceBudgetName: null,
  safeNegative: false,
  budgetCount: 2,
  periodExpense: 1000,
  bufferScore: 80,
  hasOpenPot: true,
};

describe('action center', () => {
  it('calm state yields exactly the all-calm line', () => {
    expect(buildActions(calmFacts)).toEqual([
      { kind: 'all-calm', name: null, days: 0 },
    ]);
  });
  it('caps at 3 in priority order', () => {
    const actions = buildActions({
      ...calmFacts,
      overdueBillName: 'Wifi',
      overdueDays: -3,
      safeNegative: true,
      dueSoonBillName: 'Rent',
      dueSoonDays: 2,
      leakBillName: 'Netflix',
      overPaceBudgetName: 'Food',
    });
    expect(actions.map((a) => a.kind)).toEqual([
      'bill-overdue',
      'safe-negative',
      'bill-due-soon',
    ]);
    expect(actions[0].days).toBe(3);
  });
  it('no-budget only when there is spending', () => {
    expect(
      buildActions({ ...calmFacts, budgetCount: 0, periodExpense: 0 })[0].kind,
    ).toBe('all-calm');
    expect(
      buildActions({ ...calmFacts, budgetCount: 0 })[0].kind,
    ).toBe('no-budget');
  });
});

const CATS = [
  { id: 'cat_food', name: 'အစားအသောက်နှင့် ကုန်စုံ', nameEn: 'Food & Groceries', type: 'expense' },
  { id: 'cat_transport', name: 'ခရီးစရိတ်', nameEn: 'Transportation', type: 'expense' },
  { id: 'cat_salary', name: 'လစာ', nameEn: 'Salary', type: 'income' },
];

describe('typed quick add parser', () => {
  it('Burmese numerals + keyword category', () => {
    const p = parseQuickAdd('ကော်ဖီ ၅၀၀၀', CATS);
    expect(p).toMatchObject({ amount: 5000, type: 'expense', categoryId: 'cat_food', ambiguous: false });
    expect(p.note).toBe('ကော်ဖီ');
  });
  it('comma groups and k shorthand', () => {
    expect(parseQuickAdd('taxi 5,000', CATS).amount).toBe(5000);
    expect(parseQuickAdd('taxi 5k', CATS)).toMatchObject({ amount: 5000, categoryId: 'cat_transport' });
    expect(parseQuickAdd('groceries 1,250,000', CATS).amount).toBe(1250000);
  });
  it('lakh / သိန်း multiplier and income flip', () => {
    expect(parseQuickAdd('လစာ ၅ သိန်း', CATS)).toMatchObject({
      amount: 500000,
      type: 'income',
      categoryId: 'cat_salary',
    });
    expect(parseQuickAdd('salary 2 lakh', CATS).amount).toBe(200000);
  });
  it('two different amounts are flagged ambiguous, never silent', () => {
    const p = parseQuickAdd('coffee 2 cups 5000', CATS);
    expect(p.ambiguous).toBe(true);
    expect(p.reason).toBe('two-amounts');
    expect(p.amount).toBe(5000);
  });
  it('no amount is flagged; unknown category stays null for the user to pick', () => {
    const p = parseQuickAdd('something nice', CATS);
    expect(p).toMatchObject({ amount: null, ambiguous: true, reason: 'no-amount', categoryId: null });
  });
  it('same amount repeated is not ambiguous', () => {
    expect(parseQuickAdd('wifi 10000 10000', CATS).ambiguous).toBe(false);
  });
});

describe('repair HIGH-2/MED-3/LOW: bills recency, wallet key, cadence', () => {
  it('ancient 2024 pair is not a bill at all (auditor probe)', () => {
    const bills = repeatingBills(
      [tx({ date: '2024-01-01' }), tx({ date: '2024-01-31' })],
      TODAY,
      identity,
    );
    expect(bills).toHaveLength(0);
    expect(billsRequiredThisCycle(bills, TODAY)).toBe(0);
  });
  it('stale within 45 days still shows with stale leak; beyond 45 it ends', () => {
    const stale = repeatingBills(
      [tx({ date: '2026-09-01' }), tx({ date: '2026-10-01' })],
      TODAY,
      identity,
    );
    expect(stale).toHaveLength(1);
    expect(stale[0].daysUntil).toBe(-44);
    expect(stale[0].leaks).toContain('stale');
    const ended = repeatingBills(
      [tx({ date: '2026-08-20' }), tx({ date: '2026-09-19' })],
      TODAY,
      identity,
    );
    expect(ended).toHaveLength(0);
  });
  it('cross-wallet same name/category never merges (THB+MMK probe)', () => {
    const bills = repeatingBills(
      [
        tx({ walletId: 'thb', amount: 500, date: '2026-10-20' }),
        tx({ walletId: 'thb', amount: 500, date: '2026-11-19' }),
        tx({ walletId: 'mmk', amount: 60000, date: '2026-10-20' }),
        tx({ walletId: 'mmk', amount: 60000, date: '2026-11-19' }),
      ],
      TODAY,
      identity,
    );
    expect(bills).toHaveLength(2);
    const thb = bills.find((b) => b.walletId === 'thb');
    const mmk = bills.find((b) => b.walletId === 'mmk');
    expect(thb?.rawAmount).toBe(500);
    expect(mmk?.rawAmount).toBe(60000);
    expect(bills.every((b) => b.leaks.includes('duplicate'))).toBe(true);
  });
  it('irregular gaps [7,53] and future-dated pair are not bills', () => {
    expect(
      repeatingBills(
        [
          tx({ date: '2026-10-01' }),
          tx({ date: '2026-10-08' }),
          tx({ date: '2026-11-30' }),
        ],
        TODAY,
        identity,
      ),
    ).toHaveLength(0);
    expect(
      repeatingBills(
        [tx({ date: '2027-01-01' }), tx({ date: '2027-01-31' })],
        TODAY,
        identity,
      ),
    ).toHaveLength(0);
  });
  it('shop-only generic spend needs 3 records to become a bill', () => {
    const shop = (date: string) =>
      tx({ note: '', shopName: 'City Mart', category: 'cat_food', date });
    expect(repeatingBills([shop('2026-10-20'), shop('2026-11-19')], TODAY, identity)).toHaveLength(0);
    expect(
      repeatingBills([shop('2026-09-20'), shop('2026-10-20'), shop('2026-11-19')], TODAY, identity),
    ).toHaveLength(1);
  });
  it('debt + repeating same name: duplicate flagged, required counts once', () => {
    const bills = allBills(
      [tx({ date: '2026-10-20' }), tx({ date: '2026-11-19' })],
      [{ id: 'a', personName: 'Wifi', type: 'payable', status: 'active', dueDate: '2026-12-19', walletId: 'w1', remainingMMK: 10000 }],
      TODAY,
      identity,
    );
    expect(bills).toHaveLength(2);
    expect(bills.every((b) => b.leaks.includes('duplicate'))).toBe(true);
    expect(billsRequiredThisCycle(bills, TODAY)).toBe(0);
  });
});

describe('repair MED-4: quick add currency + parser silent cases', () => {
  it('amount label follows wallet currency', () => {
    expect(quickAddAmountLabel('MMK', 'en')).toBe('Amount (kyat)');
    expect(quickAddAmountLabel(undefined, 'en')).toBe('Amount (kyat)');
    expect(quickAddAmountLabel('THB', 'en')).toBe('Amount (THB)');
    expect(quickAddAmountLabel('USD', 'my')).toContain('USD');
    expect(quickAddAmountLabel('THB', 'my')).not.toContain('ကျပ်');
  });
  it('5kg is a weight, not 5,000', () => {
    const p = parseQuickAdd('taxi 5kg rice', CATS);
    expect(p.amount).not.toBe(5000);
    expect(p).toMatchObject({ amount: null, ambiguous: true, reason: 'no-amount' });
    expect(parseQuickAdd('taxi 5k', CATS).amount).toBe(5000);
    expect(parseQuickAdd('taxi 5 k', CATS).amount).toBe(5000);
  });
  it('income tax is an expense; real income still flips', () => {
    expect(parseQuickAdd('income tax 5000', CATS)).toMatchObject({ amount: 5000, type: 'expense' });
    expect(parseQuickAdd('income 500000', CATS).type).toBe('income');
    expect(parseQuickAdd('salary 500000', CATS).type).toBe('income');
  });
  it('malformed commas and huge amounts are flagged, never silent', () => {
    expect(parseQuickAdd('coffee 5,00', CATS)).toMatchObject({ ambiguous: true, reason: 'check-amount' });
    expect(parseQuickAdd('coffee 5,000', CATS)).toMatchObject({ amount: 5000, ambiguous: false });
    expect(parseQuickAdd('coffee 500000000000000', CATS)).toMatchObject({ ambiguous: true, reason: 'check-amount' });
  });
});
