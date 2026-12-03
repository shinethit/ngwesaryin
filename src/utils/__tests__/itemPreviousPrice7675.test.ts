// [v7.6.75 2-F2] ONE previous-price figure: the row hint must show
// the same unit price the footer computes.
//
// The row hint, the datalist labels and the footer fallback all read
// `latestPrice` from getAllItemSuggestions, while the footer first
// scans item/unit matches directly (unit prices) before note
// matches (line totals). A note-path record must therefore never
// displace a unit price for the same item — otherwise one record
// whose note repeats its item name records 10,000 (item 10,000 x 2)
// and then overwrites it with 20,000 (the whole amount), and the
// two hints on one screen disagree 2x.
import { describe, it, expect } from 'vitest';
import {
  findMatchingItemInfo,
  getAllItemSuggestions,
} from '../itemIntelligence';
import type { Transaction, TransactionItem } from '../../types';

function makeTx(overrides: Partial<Transaction> = {}): Transaction {
  return {
    id: 'tx_1',
    type: 'expense',
    amount: 20000,
    category: 'cat_food',
    walletId: 'cash',
    date: '2026-12-02',
    createdAt: 1,
    ...overrides,
  };
}

function item(name: string, price: number, quantity = 1): TransactionItem {
  return { name, price, quantity, unit: '', amount: price * quantity };
}

const priceOf = (txns: Transaction[], name: string) =>
  findMatchingItemInfo(name, getAllItemSuggestions(txns, []))?.latestPrice;

describe('previous price is a unit price, not a line total (v7.6.75 2-F2)', () => {
  it('repro: item 10,000 x 2 with the note repeating the item name stays 10,000', () => {
    const txns = [
      makeTx({
        amount: 20000,
        note: 'ဆန်',
        items: [item('ဆန်', 10000, 2)],
      }),
    ];
    const found = findMatchingItemInfo('ဆန်', getAllItemSuggestions(txns, []));
    expect(found?.latestPrice).toBe(10000);
    expect(found?.source).toBe('shopping_item');
  });

  it('unitPrice x quantity record: the note path does not overwrite the unit price with the total', () => {
    const txns = [
      makeTx({ amount: 20000, unitPrice: 10000, quantity: 2, note: 'ဆန်' }),
    ];
    const found = findMatchingItemInfo('ဆန်', getAllItemSuggestions(txns, []));
    expect(found?.latestPrice).toBe(10000);
    expect(found?.source).toBe('unit_price');
  });

  it('a newer note-only record does not displace an older unit price', () => {
    const txns = [
      makeTx({ id: 't1', date: '2026-12-01', amount: 20000, items: [item('ဆန်', 10000, 2)] }),
      makeTx({ id: 't2', date: '2026-12-02', amount: 20000, note: 'ဆန်' }),
    ];
    const found = findMatchingItemInfo('ဆန်', getAllItemSuggestions(txns, []));
    expect(found?.latestPrice).toBe(10000);
    expect(found?.latestDate).toBe('2026-12-01');
  });

  it('same-date note and item records agree whichever order they arrive in', () => {
    const noteTx = makeTx({ id: 'tN', amount: 20000, note: 'ဆန်' });
    const itemTx = makeTx({ id: 'tI', amount: 20000, items: [item('ဆန်', 10000, 2)] });
    expect(priceOf([noteTx, itemTx], 'ဆန်')).toBe(10000);
    expect(priceOf([itemTx, noteTx], 'ဆန်')).toBe(10000);
  });

  it('multi-row record: each item keeps its own unit price when the note repeats one name', () => {
    const txns = [
      makeTx({
        amount: 25000,
        note: 'ဆန်',
        items: [item('ဆန်', 10000, 2), item('ဆပ်ပြာ', 5000, 1)],
      }),
    ];
    expect(priceOf(txns, 'ဆန်')).toBe(10000);
    expect(priceOf(txns, 'ဆပ်ပြာ')).toBe(5000);
  });

  it('note-only purchases are still learned when no unit price exists', () => {
    const txns = [makeTx({ amount: 20000, note: 'ဆန်' })];
    const found = findMatchingItemInfo('ဆန်', getAllItemSuggestions(txns, []));
    expect(found?.latestPrice).toBe(20000);
    expect(found?.source).toBe('note');
  });

  it('a newer unit price displaces an older note total', () => {
    const txns = [
      makeTx({ id: 't1', date: '2026-12-01', amount: 20000, note: 'ဆန်' }),
      makeTx({ id: 't2', date: '2026-12-02', amount: 12000, items: [item('ဆန်', 12000, 1)] }),
    ];
    const found = findMatchingItemInfo('ဆန်', getAllItemSuggestions(txns, []));
    expect(found?.latestPrice).toBe(12000);
    expect(found?.source).toBe('shopping_item');
    expect(found?.latestDate).toBe('2026-12-02');
  });

  it('newer unit prices still displace older unit prices (same-class behaviour unchanged)', () => {
    const txns = [
      makeTx({ id: 't1', date: '2026-12-01', amount: 20000, items: [item('ဆန်', 10000, 2)] }),
      makeTx({ id: 't2', date: '2026-12-02', amount: 12000, items: [item('ဆန်', 12000, 1)] }),
    ];
    expect(priceOf(txns, 'ဆန်')).toBe(12000);
  });
});
