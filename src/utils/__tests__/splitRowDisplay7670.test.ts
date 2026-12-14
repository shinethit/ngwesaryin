// [v7.6.70] One line per SPLIT ROW in the Records list, and the
// duplicate bottom Shop Name field hidden while split is on.
//
// Pure-helper tests + source-text wiring assertions (the repo
// pattern: components have no test renderer; layout behaviour is
// verified by renders). Source reads use `new URL` — NO path
// comparisons.
//
// Locked in here:
// - The list renders one line per stored split row (stored order),
//   from getSplitAttribution — never one line per shop group.
//   Rows sharing a shop still get separate lines; unsplit records
//   keep exactly one line, as today.
// - Each split row-line shows its own category, its own effective
//   shop pill, its own stored item name (never inferred) with its
//   stored price x qty x unit, its own amount, and the split badge
//   on EVERY line.
// - The whole-record Shopping List table is suppressed ONLY when
//   every item exactly covers a stored row (normalized name +
//   kyat-exact amount) and every amount-bearing row is named.
//   Otherwise the table stays on line 1, labeled as the record
//   total. splitShopGroups stays intact for its other readers.
// - The record-level Shop Name field hides while split is on; the
//   typed value is never cleared and the save-path entry-shop
//   fallback is unchanged.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import type { Transaction, TransactionSplit } from '../../types';
import {
  getSplitAttribution,
  splitItemsExactlyCovered,
  splitShopGroups,
} from '../transactionSplits';

const read = (rel: string) =>
  readFileSync(new URL(rel, import.meta.url), 'utf8');
const TX_VIEW_SRC = read('../../components/TransactionsView.tsx');
const MODAL_SRC = read('../../components/TransactionModal.tsx');

function makeTx(overrides: Partial<Transaction> = {}): Transaction {
  return {
    id: 'tx_1',
    type: 'expense',
    amount: 19000,
    category: 'cat_food',
    walletId: 'cash',
    date: '2026-11-28',
    createdAt: 1,
    ...overrides,
  };
}

function row(overrides: Partial<TransactionSplit>): TransactionSplit {
  return { categoryId: 'cat_food', amount: 0, ...overrides };
}

// The user's exact 28 Nov record: ဇာမဏီ bought ဆန်ပြုတ်, Mr. Chef
// bought စာကလေး ကြေးအိုး — one record, two rows, two shops.
function userCaseTx(): Transaction {
  return makeTx({
    category: 'cat_food',
    subCategoryId: 'sub_lunch',
    shopName: 'ဇာမဏီ',
    splits: [
      row({
        categoryId: 'cat_food',
        subCategoryId: 'sub_lunch',
        amount: 4000,
        shopName: 'ဇာမဏီ',
        itemName: 'ဆန်ပြုတ်',
        price: 4000,
        quantity: 1,
        unit: 'ခု',
      }),
      row({
        categoryId: 'cat_food',
        subCategoryId: 'sub_dinner',
        amount: 15000,
        shopName: 'Mr. Chef',
        itemName: 'စာကလေး ကြေးအိုး',
        price: 15000,
        quantity: 1,
        unit: 'ခု',
      }),
    ],
    items: [
      { name: 'ဆန်ပြုတ်', price: 4000, quantity: 1, amount: 4000, unit: 'ခု' },
      { name: 'စာကလေး ကြေးအိုး', price: 15000, quantity: 1, amount: 15000, unit: 'ခု' },
    ],
  });
}

describe('splitItemsExactlyCovered (v7.6.70)', () => {
  it("the user's exact case is exactly covered — the table is redundant", () => {
    expect(splitItemsExactlyCovered(userCaseTx())).toBe(true);
  });

  it('an unnamed amount-bearing row keeps the table', () => {
    const tx = userCaseTx();
    tx.splits = [
      row({ categoryId: 'cat_food', amount: 4000 }),
      row({
        categoryId: 'cat_food',
        amount: 15000,
        shopName: 'Mr. Chef',
        itemName: 'စာကလေး ကြေးအိုး',
        price: 15000,
        quantity: 1,
      }),
    ];
    expect(splitItemsExactlyCovered(tx)).toBe(false);
  });

  it('an amount mismatch keeps the table — no guessing', () => {
    const tx = userCaseTx();
    tx.items = [
      { name: 'ဆန်ပြုတ်', price: 4500, quantity: 1, amount: 4500, unit: 'ခု' },
      { name: 'စာကလေး ကြေးအိုး', price: 15000, quantity: 1, amount: 15000, unit: 'ခု' },
    ];
    expect(splitItemsExactlyCovered(tx)).toBe(false);
  });

  it('an item with no matching row keeps the table (inference-only)', () => {
    const tx = userCaseTx();
    tx.items = [
      ...tx.items!,
      { name: 'ခေါက်ဆွဲ', price: 3000, quantity: 1, amount: 3000, unit: 'ခု' },
    ];
    expect(splitItemsExactlyCovered(tx)).toBe(false);
  });

  it('an unsplit record never counts as covered', () => {
    const tx = makeTx({
      items: [
        { name: 'ဆန်ပြုတ်', price: 4000, quantity: 1, amount: 4000, unit: 'ခု' },
      ],
    });
    expect(splitItemsExactlyCovered(tx)).toBe(false);
  });

  it('a blank-named item keeps the table', () => {
    const tx = userCaseTx();
    tx.items = [
      ...tx.items!,
      { name: '  ', price: 1000, quantity: 1, amount: 1000, unit: 'ခု' },
    ];
    expect(splitItemsExactlyCovered(tx)).toBe(false);
  });

  it('a single-shop multi-row record can be exactly covered', () => {
    const tx = makeTx({
      shopName: 'ဇာမဏီ',
      splits: [
        row({ categoryId: 'cat_food', amount: 4000, shopName: 'ဇာမဏီ', itemName: 'ဆန်ပြုတ်', price: 4000, quantity: 1 }),
        row({ categoryId: 'cat_food', amount: 6000, shopName: 'ဇာမဏီ', itemName: 'ပဲ', price: 6000, quantity: 1 }),
      ],
      items: [
        { name: 'ဆန်ပြုတ်', price: 4000, quantity: 1, amount: 4000, unit: 'ခု' },
        { name: 'ပဲ', price: 6000, quantity: 1, amount: 6000, unit: 'ခု' },
      ],
    });
    expect(splitItemsExactlyCovered(tx)).toBe(true);
  });

  it('two identical name + amount rows cover two identical items', () => {
    const tx = makeTx({
      splits: [
        row({ categoryId: 'cat_food', amount: 4000, shopName: 'ဇာမဏီ', itemName: 'ဆန်ပြုတ်', price: 4000, quantity: 1 }),
        row({ categoryId: 'cat_food', amount: 4000, shopName: 'Mr. Chef', itemName: 'ဆန်ပြုတ်', price: 4000, quantity: 1 }),
      ],
      items: [
        { name: 'ဆန်ပြုတ်', price: 4000, quantity: 1, amount: 4000, unit: 'ခု' },
        { name: 'ဆန်ပြုတ်', price: 4000, quantity: 1, amount: 4000, unit: 'ခု' },
      ],
    });
    expect(splitItemsExactlyCovered(tx)).toBe(true);
  });

  it('a zero-amount unnamed row does not break coverage', () => {
    const tx = userCaseTx();
    tx.splits = [
      ...tx.splits!,
      row({ categoryId: 'cat_food', amount: 0 }),
    ];
    expect(splitItemsExactlyCovered(tx)).toBe(true);
  });

  it('a record with splits but no items is vacuously covered (no table renders anyway)', () => {
    const tx = makeTx({
      splits: [row({ categoryId: 'cat_food', amount: 4000, itemName: 'ဆန်ပြုတ်', price: 4000, quantity: 1 })],
    });
    expect(splitItemsExactlyCovered(tx)).toBe(true);
  });
});

describe('row-line source is the stored rows, in order (v7.6.70)', () => {
  it('getSplitAttribution yields one attribution per row, stored order, per-row shop + category + amount', () => {
    const atts = getSplitAttribution(userCaseTx());
    expect(atts).toHaveLength(2);
    expect(atts[0]).toEqual({
      categoryId: 'cat_food',
      subCategoryId: 'sub_lunch',
      amount: 4000,
      note: undefined,
      shopName: 'ဇာမဏီ',
    });
    expect(atts[1]).toEqual({
      categoryId: 'cat_food',
      subCategoryId: 'sub_dinner',
      amount: 15000,
      note: undefined,
      shopName: 'Mr. Chef',
    });
  });

  it('an unsplit record yields exactly one attribution', () => {
    expect(getSplitAttribution(makeTx({}))).toHaveLength(1);
  });

  it('splitShopGroups is intact for its other readers', () => {
    const groups = splitShopGroups(userCaseTx());
    expect(groups).toHaveLength(2);
    expect(groups[0].shopName).toBe('ဇာမဏီ');
    expect(groups[0].amount).toBe(4000);
    expect(groups[1].shopName).toBe('Mr. Chef');
    expect(groups[1].amount).toBe(15000);
  });
});

describe('Records list renders one line per split row (v7.6.70 source)', () => {
  it('the list iterates attributions, not shop groups', () => {
    expect(TX_VIEW_SRC).toContain('getSplitAttribution(t)');
    expect(TX_VIEW_SRC).toContain('storedRows[groupIdx]');
    expect(TX_VIEW_SRC).not.toContain('splitShopGroups(t)');
    expect(TX_VIEW_SRC).not.toContain('const shopGroups');
  });

  it('each line reads its own row amount, shop and stored item name', () => {
    expect(TX_VIEW_SRC).toContain('convertToMMK(attribution.amount,');
    expect(TX_VIEW_SRC).toContain('attribution.shopName');
    expect(TX_VIEW_SRC).toContain("row?.itemName");
    expect(TX_VIEW_SRC).toContain('formatMMK(rowPrice ?? 0)');
  });

  it('the split badge renders on every line, not first-line-only', () => {
    const badgeIdx = TX_VIEW_SRC.indexOf('မျိုး ခွဲ');
    expect(badgeIdx).toBeGreaterThan(-1);
    const badgeWindow = TX_VIEW_SRC.slice(Math.max(0, badgeIdx - 700), badgeIdx);
    expect(badgeWindow).toContain('{hasSplits(t) && (');
    expect(badgeWindow).not.toContain('isFirstLine && hasSplits(t)');
  });

  it('the whole-record table is suppressed only on exact cover, and the kept table is labeled as the record total', () => {
    expect(TX_VIEW_SRC).toContain('!(isSplitRecord && itemsExactlyCovered)');
    expect(TX_VIEW_SRC).toContain(
      'ဝယ်ယူခဲ့သည့် ပစ္စည်းအသေးစိတ် (မှတ်တမ်းစုစုပေါင်း):',
    );
    expect(TX_VIEW_SRC).toContain('Itemized Purchases (record total):');
  });
});

describe('duplicate Shop Name field hidden while split is on (v7.6.70 source)', () => {
  it('the record-level shop field renders only when split is off', () => {
    const labelIdx = MODAL_SRC.indexOf("pick('ဆိုင်အမည်', 'Shop Name', lang)");
    expect(labelIdx).toBeGreaterThan(-1);
    const gateWindow = MODAL_SRC.slice(Math.max(0, labelIdx - 1000), labelIdx);
    expect(gateWindow).toContain('!splitEnabled');
  });

  it('the typed value and the save-path entry-shop fallback are untouched', () => {
    expect(MODAL_SRC).toContain('setShopName(e.target.value)');
    expect(MODAL_SRC).toContain(
      'splitRowMenuCandidates(splitRows, typedShopName)',
    );
  });
});
