// [v7.6.75 1-F2] Records search must match split-row item names.
// A split record's rows print their item names (t.splits[].itemName);
// searching one must find the record, exactly as a shopping-list
// item name (t.items[].name) already does. Source reads use
// `new URL` — NO path comparisons.
import { describe, it, expect } from 'vitest';
import {
  buildTransactionSearchIndex,
  normalizeTransactionSearchQuery,
  transactionSearchEntryMatches,
} from '../transactionSearch';
import type { Category, Transaction, Wallet } from '../../types';

const CATS = new Map<string, Category>([
  ['cat_food', { id: 'cat_food', name: 'အစားအသောက်', nameEn: 'Food', type: 'expense', icon: 'x', color: '#000' }],
  ['cat_shopping', { id: 'cat_shopping', name: 'ဈေးဝယ်', nameEn: 'Shopping', type: 'expense', icon: 'x', color: '#000' }],
]);
const SUBS = new Map<string, { name: string; nameEn: string }>();
const WALLETS = new Map<string, Wallet>([
  ['cash', { id: 'cash', name: 'ငွေသား', nameEn: 'Cash' } as Wallet],
]);

const tx = (over: Partial<Transaction>): Transaction => ({
  id: 't1', type: 'expense', amount: 90000, category: 'cat_food', walletId: 'cash', date: '2026-12-02',
  createdAt: 0,
  ...over,
});

// The v7.6.74 review repro record: rows named Rice (Shop A) and
// Soap (Shop B), note "Market".
const SPLIT_RECORD = tx({
  id: 'split1',
  note: 'Market',
  shopName: 'Shop A',
  splits: [
    { categoryId: 'cat_food', amount: 60000, itemName: 'Rice', price: 20000, quantity: 3, unit: 'ခု' },
    { categoryId: 'cat_shopping', amount: 30000, itemName: 'Soap', price: 15000, quantity: 2, unit: 'ခု', shopName: 'Shop B' },
  ],
});

// A shopping-list record, for the already-working contrast case.
const ITEMS_RECORD = tx({
  id: 'items1',
  amount: 3200,
  note: 'Weekly shop',
  items: [{ name: 'Rice', price: 3200, quantity: 1, amount: 3200, unit: 'kg' }],
});

// A split record whose rows carry no item names: must not match
// every query, and must not break the note/shop matches.
const UNNAMED_SPLIT_RECORD = tx({
  id: 'split2',
  note: 'Unnamed rows',
  splits: [
    { categoryId: 'cat_food', amount: 10000 },
    { categoryId: 'cat_shopping', amount: 5000, shopName: 'Shop C' },
  ],
});

const INDEX = buildTransactionSearchIndex(
  [SPLIT_RECORD, ITEMS_RECORD, UNNAMED_SPLIT_RECORD],
  CATS,
  SUBS as never,
  WALLETS,
);

function matches(id: string, rawQuery: string): boolean {
  const entry = INDEX.find((e) => e.tx.id === id)!;
  const { query, queryNoComma } = normalizeTransactionSearchQuery(rawQuery);
  return transactionSearchEntryMatches(entry, query, queryNoComma);
}

describe('transaction search — split-row item names (1-F2)', () => {
  it('indexes split-row item names on the entry', () => {
    const entry = INDEX.find((e) => e.tx.id === 'split1')!;
    expect(entry.splitItemNames).toContain('rice');
    expect(entry.splitItemNames).toContain('soap');
  });

  it('matches a split-row item name (Rice / Soap), case-insensitively', () => {
    expect(matches('split1', 'Rice')).toBe(true);
    expect(matches('split1', 'rice')).toBe(true);
    expect(matches('split1', 'Soap')).toBe(true);
    expect(matches('split1', 'SOAP')).toBe(true);
  });

  it('keeps the controlled contrast matches working: note and split-row shop', () => {
    expect(matches('split1', 'Market')).toBe(true);
    expect(matches('split1', 'Shop B')).toBe(true);
    expect(matches('split1', 'Shop A')).toBe(true);
  });

  it('keeps shopping-list item names matching', () => {
    expect(matches('items1', 'Rice')).toBe(true);
  });

  it('non-matching terms still miss, including on the split record', () => {
    expect(matches('split1', 'Banana')).toBe(false);
    expect(matches('split1', 'Noodle')).toBe(false);
    expect(matches('items1', 'Soap')).toBe(false);
  });

  it('split rows without item names match by note/shop but not by an absent name', () => {
    expect(matches('split2', 'Unnamed rows')).toBe(true);
    expect(matches('split2', 'Shop C')).toBe(true);
    expect(matches('split2', 'Rice')).toBe(false);
  });

  it('a split-row name does not leak onto other records', () => {
    expect(matches('items1', 'Soap')).toBe(false);
    expect(matches('split2', 'Soap')).toBe(false);
  });
});
