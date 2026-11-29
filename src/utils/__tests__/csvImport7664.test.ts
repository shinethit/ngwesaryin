// [v7.6.64] CSV import parsing: bad rows + duplicates skipped
// with counts, plan limits enforced from the caller's limit
// value (the limits table — never hardcoded here), Myanmar
// digits accepted. Pure helper tests + wiring assertions.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { parseCsvImport } from '../csvImport';
import type { Category, Transaction, Wallet } from '../../types';

const DATA_SRC = readFileSync(
  new URL('../../components/DataManagementView.tsx', import.meta.url),
  'utf8',
);
const APP_SRC = readFileSync(new URL('../../App.tsx', import.meta.url), 'utf8');

const categories: Category[] = [
  { id: 'food', name: 'အစားအသောက်', nameEn: 'Food', type: 'expense', icon: '🍚', color: '#f59e0b' },
  {
    id: 'salary',
    name: 'လစာ',
    nameEn: 'Salary',
    type: 'income',
    icon: '💰',
    color: '#10b981',
    subCategories: [{ id: 'basic', name: 'အခြေခံလစာ', nameEn: 'Basic' }],
  },
];
const wallets: Wallet[] = [
  { id: 'w1', name: 'အိတ်', nameEn: 'Cash', balance: 0, color: '#333', icon: '💵' },
  { id: 'w2', name: 'Bank', nameEn: 'Bank', balance: 0, color: '#333', icon: '🏦' },
];

const existing: Transaction[] = [
  {
    id: 'tx_old',
    type: 'expense',
    amount: 5000,
    category: 'food',
    walletId: 'w1',
    date: '2026-11-10',
    createdAt: 0,
  },
];

describe('parseCsvImport', () => {
  it('parses a header row plus valid rows, including Myanmar digits and Burmese types', () => {
    const csv = [
      'ရက်စွဲ,အမျိုးအစား,ကဏ္ဍ,ကဏ္ဍခွဲ,ပိုက်ဆံအိတ်,ပမာဏ,မှတ်ချက်',
      '2026-11-20,ထွက်ငွေ,အစားအသောက်,,အိတ်,၅၀၀၀,မနက်စာ',
      '2026-11-21,income,Salary,Basic,Bank,100000,November pay',
    ].join('\n');
    const r = parseCsvImport(csv, {
      categories,
      wallets,
      existingTransactions: [],
      maxTransactions: 150,
      today: new Date(2026, 10, 27),
    });
    expect(r.totalRows).toBe(2);
    expect(r.valid).toHaveLength(2);
    expect(r.valid[0]).toMatchObject({
      date: '2026-11-20',
      type: 'expense',
      category: 'food',
      walletId: 'w1',
      amount: 5000,
      note: 'မနက်စာ',
    });
    expect(r.valid[1]).toMatchObject({
      date: '2026-11-21',
      type: 'income',
      category: 'salary',
      subCategoryId: 'basic',
      walletId: 'w2',
      amount: 100000,
    });
    expect(r.invalid).toHaveLength(0);
    expect(r.duplicates).toHaveLength(0);
  });

  it('handles quoted fields with commas and doubled quotes', () => {
    const csv = '2026-11-20,expense,food,,w1,5000,"lunch, with ""quotes"""';
    const r = parseCsvImport(csv, {
      categories,
      wallets,
      existingTransactions: [],
      maxTransactions: 150,
      today: new Date(2026, 10, 27),
    });
    expect(r.valid).toHaveLength(1);
    expect(r.valid[0].note).toBe('lunch, with "quotes"');
  });

  it('rejects impossible dates, bad amounts and unknown categories', () => {
    const csv = [
      '2026-02-30,expense,food,,w1,5000,bad date',
      '2026-11-20,expense,food,,w1,0,zero amount',
      '2026-11-20,expense,food,,w1,abc,not a number',
      '2026-11-20,expense,unknown-cat,,w1,5000,unknown category',
      '2026-11-20,expense,food,bad-sub,w1,5000,sub of another category',
    ].join('\n');
    const r = parseCsvImport(csv, {
      categories,
      wallets,
      existingTransactions: [],
      maxTransactions: 150,
      today: new Date(2026, 10, 27),
    });
    expect(r.valid).toHaveLength(0);
    expect(r.invalid).toHaveLength(5);
    expect(r.invalid[0].reason).toContain('ရက်စွဲ');
    expect(r.invalid[4].reason).toContain('ကဏ္ဍခွဲ');
  });

  it('skips duplicates against existing records and within the file', () => {
    const csv = [
      '2026-11-10,expense,food,,w1,5000,',
      '2026-11-11,expense,food,,w1,7000,tea',
      '2026-11-11,expense,food,,w1,7000,tea',
    ].join('\n');
    const r = parseCsvImport(csv, {
      categories,
      wallets,
      existingTransactions: existing,
      maxTransactions: 150,
      today: new Date(2026, 10, 27),
    });
    expect(r.valid).toHaveLength(1);
    expect(r.duplicates).toHaveLength(2);
    expect(r.duplicates[0].reason).toContain('ထပ်နေ');
  });

  it('enforces the monthly limit only for current-calendar-month rows', () => {
    const csv = [
      // 2 current-month rows: 1 existing this month + limit 2 → only 1 fits.
      '2026-11-20,expense,food,,w1,5000,first',
      '2026-11-21,expense,food,,w1,6000,second',
      // Last month's row is not limited by this month's cap.
      '2026-10-05,expense,food,,w1,9000,old',
    ].join('\n');
    const r = parseCsvImport(csv, {
      categories,
      wallets,
      existingTransactions: existing,
      maxTransactions: 2,
      today: new Date(2026, 10, 27),
    });
    expect(r.valid.map((v) => v.note)).toEqual(['first', 'old']);
    expect(r.limitSkipped).toHaveLength(1);
    expect(r.limitSkipped[0].reason).toContain('ကန့်သတ်');
  });

  it('falls back to the first wallet when the wallet column is blank', () => {
    const csv = '2026-11-20,expense,food,,,5000,no wallet';
    const r = parseCsvImport(csv, {
      categories,
      wallets,
      existingTransactions: [],
      maxTransactions: 150,
      today: new Date(2026, 10, 27),
    });
    expect(r.valid).toHaveLength(1);
    expect(r.valid[0].walletId).toBe('w1');
  });

  it('rejects a named wallet that matches no wallet, by name or id', () => {
    // [v7.6.64 repair] A named-but-unknown wallet is invalid with a
    // plain reason — it must NOT silently fall back to the first
    // wallet and put the money in the wrong wallet.
    const csv = [
      '2026-11-20,expense,food,,No Such Wallet,5000,unknown name',
      '2026-11-20,expense,food,,w99,5000,unknown id',
    ].join('\n');
    const r = parseCsvImport(csv, {
      categories,
      wallets,
      existingTransactions: [],
      maxTransactions: 150,
      today: new Date(2026, 10, 27),
    });
    expect(r.valid).toHaveLength(0);
    expect(r.invalid).toHaveLength(2);
    expect(r.invalid[0].reason).toContain('ပိုက်ဆံအိတ်');
    expect(r.invalid[1].reason).toContain('ပိုက်ဆံအိတ်');
  });

  it('resolves a known wallet by id and by name', () => {
    const csv = [
      '2026-11-20,expense,food,,w2,5000,by id',
      '2026-11-21,expense,food,,Bank,6000,by name',
    ].join('\n');
    const r = parseCsvImport(csv, {
      categories,
      wallets,
      existingTransactions: [],
      maxTransactions: 150,
      today: new Date(2026, 10, 27),
    });
    expect(r.valid).toHaveLength(2);
    expect(r.valid[0].walletId).toBe('w2');
    expect(r.valid[1].walletId).toBe('w2');
  });
});

describe('csv import wiring', () => {
  it('DataManagementView previews with counts and a confirm step', () => {
    expect(DATA_SRC).toContain('parseCsvImport');
    expect(DATA_SRC).toContain('ထည့်မည်');
    expect(DATA_SRC).toContain('onImportCsvTransactions');
  });

  it('App imports through the existing store + sync path', () => {
    expect(APP_SRC).toContain('handleImportCsvTransactions');
    expect(APP_SRC).toContain('syncQueue.enqueueBatch');
    expect(APP_SRC).toContain('tx_csv_');
  });
});
