// [v7.6.64] Split rows carry price x quantity = total (D2/D3).
//
// Pure-helper tests + source-text wiring assertions (the repo
// pattern: components have no test renderer; layout behaviour is
// verified by renders). Source reads use `new URL` — NO path
// comparisons.
//
// Locked in here:
// - A split row's total follows the SAME deriveShoppingItem
//   last-two-win anchor rule as shopping rows (no second rule).
// - Stored shape: TransactionSplit gains OPTIONAL itemName /
//   price / quantity / unit only; old amount-only rows still read,
//   and edit restore maps them per D4 (price = amount, qty 1,
//   total = amount, item name empty, unit = default).
// - Named rows become saved items and go DIRECTLY to their own
//   row shop for Menu/Price Compare (no category inference, no
//   double-count); unnamed rows yield no menu candidate but are
//   still saved as split slices; unsplit entries keep the
//   attributeItemsToShops inference path.
// - Split ON hides the Shopping List and parks its items (never
//   cleared); saving while split is on uses ONLY the split rows;
//   split OFF saves exactly as before (validItems path).
// - The fill-remainder button fills price = remainder, qty = 1,
//   amount = remainder together; unbalanced/empty splits are
//   blocked with the form error beside Save.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import type { Transaction, TransactionSplit } from '../../types';
import {
  defaultSplitRows,
  fillRemainderAmount,
  nextSplitRow,
  resolveSplitRowQuantity,
  rowsToSplits,
  splitRowItems,
  splitRowMenuCandidates,
  splitRowsFromTransaction,
  type SplitFormRow,
} from '../transactionSplits';
import { deriveShoppingItem, defaultShoppingEditOrder } from '../shoppingItemMath';

const TXMODAL_SRC = readFileSync(
  new URL('../../components/TransactionModal.tsx', import.meta.url),
  'utf8',
).replace(/\r\n/g, '\n');
const SPLIT_SRC = readFileSync(
  new URL('../../components/transaction-modal/SplitEditor.tsx', import.meta.url),
  'utf8',
).replace(/\r\n/g, '\n');
const SHOP_SRC = readFileSync(
  new URL('../../components/transaction-modal/ShoppingItemsSection.tsx', import.meta.url),
  'utf8',
).replace(/\r\n/g, '\n');
const TYPES_SRC = readFileSync(new URL('../../types.ts', import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const HELPER_SRC = readFileSync(new URL('../transactionSplits.ts', import.meta.url), 'utf8').replace(/\r\n/g, '\n');

function row(patch: Partial<SplitFormRow>): SplitFormRow {
  return {
    categoryId: 'cat-food',
    subCategoryId: '',
    amount: '',
    note: '',
    shopName: '',
    itemName: '',
    price: '',
    quantity: '1',
    unit: 'ခု',
    ...patch,
  };
}

function storedTx(splits: TransactionSplit[]): Transaction {
  return {
    id: 'tx1',
    walletId: 'w1',
    amount: 32000,
    type: 'expense',
    category: 'cat-food',
    date: '2026-11-29',
    splits,
  } as Transaction;
}

describe('split row price x quantity (v7.6.64 D2/D3)', () => {
  it('derives the row total from price x quantity with the shared anchor rule', () => {
    // The anchor rule tracks edit history: typing the price first,
    // then the quantity, makes both known and derives the amount.
    const afterPrice = deriveShoppingItem(
      { price: 2000, quantity: 1, amount: 0 },
      'price',
      defaultShoppingEditOrder(),
    );
    // The seed order ['quantity'] (qty defaults to 1) means typing
    // the price first already derives the amount from qty 1.
    expect(afterPrice.derivedField).toBe('amount');
    expect(afterPrice.values.amount).toBe(2000);
    const derived = deriveShoppingItem(
      { price: 2000, quantity: 3, amount: 0 },
      'quantity',
      afterPrice.order,
    );
    expect(derived.derivedField).toBe('amount');
    expect(derived.values.amount).toBe(6000);
    // Typing the total alone derives the price (restored-row order).
    const byTotal = deriveShoppingItem(
      { price: 0, quantity: 2, amount: 5000 },
      'amount',
      ['price', 'quantity'],
    );
    expect(byTotal.derivedField).toBe('price');
    expect(byTotal.values.price).toBe(2500);
  });

  it('stores the breakdown only when a price was typed (amount-only rows keep the old shape)', () => {
    const splits = rowsToSplits([
      row({ amount: '20000', itemName: 'ဆန်', price: '10000', quantity: '2', unit: 'အိတ်' }),
      row({ amount: '12000' }),
    ]);
    expect(splits[0]).toEqual({
      categoryId: 'cat-food',
      amount: 20000,
      itemName: 'ဆန်',
      price: 10000,
      quantity: 2,
      unit: 'အိတ်',
    });
    expect(splits[1]).toEqual({ categoryId: 'cat-food', amount: 12000 });
    expect('price' in splits[1]).toBe(false);
    expect('itemName' in splits[1]).toBe(false);
  });

  it('defaults a missing quantity to 1 when a price is stored', () => {
    const splits = rowsToSplits([row({ amount: '5000', price: '5000', quantity: '' })]);
    expect(splits[0].quantity).toBe(1);
  });

  it('restores old amount-only splits per D4 (price = amount, qty 1, name empty, default unit)', () => {
    const rows = splitRowsFromTransaction(storedTx([{ categoryId: 'cat-food', amount: 32000 }]));
    expect(rows).toHaveLength(1);
    expect(rows![0]).toMatchObject({
      amount: '32000',
      price: '32000',
      quantity: '1',
      itemName: '',
      unit: 'ခု',
    });
  });

  it('restores a stored breakdown exactly', () => {
    const rows = splitRowsFromTransaction(
      storedTx([
        {
          categoryId: 'cat-food',
          amount: 20000,
          itemName: 'ဆန်',
          price: 10000,
          quantity: 2,
          unit: 'အိတ်',
        },
      ]),
    );
    expect(rows![0]).toMatchObject({
      amount: '20000',
      itemName: 'ဆန်',
      price: '10000',
      quantity: '2',
      unit: 'အိတ်',
    });
  });

  it('carries the unit to the next row but never the amount, price or item name', () => {
    const next = nextSplitRow([
      row({ amount: '20000', itemName: 'ဆန်', price: '10000', quantity: '2', unit: 'အိတ်', shopName: 'Shop A' }),
    ]);
    expect(next.unit).toBe('အိတ်');
    expect(next.shopName).toBe('Shop A');
    expect(next.amount).toBe('');
    expect(next.price).toBe('');
    expect(next.itemName).toBe('');
    expect(next.quantity).toBe('1');
  });

  it('defaults new rows to quantity 1 and the default unit', () => {
    const rows = defaultSplitRows('cat-food', '');
    expect(rows).toHaveLength(2);
    for (const r of rows) {
      expect(r.quantity).toBe('1');
      expect(r.unit).toBe('ခု');
      expect(r.price).toBe('');
      expect(r.itemName).toBe('');
    }
  });

  it('fill-remainder is the displayed top amount minus the OTHER rows', () => {
    const rows = [
      row({ amount: '20000' }),
      row({ amount: '' }),
    ];
    expect(fillRemainderAmount(32000, rows, 1)).toBe('12000');
    // Already balanced under D3: no-op.
    expect(fillRemainderAmount(20000, rows, 1)).toBe('');
    // Nothing left: no-op.
    expect(fillRemainderAmount(10000, rows, 1)).toBe('');
  });
});

describe('split rows as saved items and menu candidates', () => {
  it('named rows with a positive total become saved items; unnamed rows do not', () => {
    const items = splitRowItems([
      row({ amount: '20000', itemName: 'ဆန်', price: '10000', quantity: '2', unit: 'အိတ်' }),
      row({ amount: '12000' }),
      row({ amount: '0', itemName: 'အလကား' }),
    ]);
    expect(items).toHaveLength(1);
    expect(items[0]).toEqual({ name: 'ဆန်', price: 10000, quantity: 2, amount: 20000, unit: 'အိတ်' });
  });

  it('each named row goes directly to its own row shop; rows sharing a shop merge once', () => {
    const byShop = splitRowMenuCandidates(
      [
        row({ amount: '20000', itemName: 'ဆန်', shopName: 'Shop A' }),
        row({ amount: '5000', itemName: 'ဆီ', shopName: 'Shop B' }),
        row({ amount: '3000', itemName: 'ဆား', shopName: 'Shop A' }),
        row({ amount: '4000' }),
        row({ amount: '1000', itemName: 'ပဲ' }),
      ],
      'Entry Shop',
    );
    expect([...byShop.keys()]).toEqual(['Shop A', 'Shop B', 'Entry Shop']);
    expect(byShop.get('Shop A')!.map((i) => i.name)).toEqual(['ဆန်', 'ဆား']);
    expect(byShop.get('Shop B')!.map((i) => i.name)).toEqual(['ဆီ']);
    expect(byShop.get('Entry Shop')!.map((i) => i.name)).toEqual(['ပဲ']);
  });

  it('rows with no shop anywhere yield no candidate, like the inference blank-shop drop', () => {
    const byShop = splitRowMenuCandidates(
      [row({ amount: '20000', itemName: 'ဆန်' })],
      '',
    );
    expect(byShop.size).toBe(0);
  });

  it('a named row with a blank quantity becomes an item / candidate at quantity 1, like its stored slice', () => {
    const items = splitRowItems([row({ amount: '5000', itemName: 'ဆန်', price: '', quantity: '' })]);
    expect(items).toHaveLength(1);
    expect(items[0].quantity).toBe(1);
    const byShop = splitRowMenuCandidates(
      [row({ amount: '5000', itemName: 'ဆန်', price: '', quantity: '', shopName: 'Shop A' })],
      'Entry Shop',
    );
    expect(byShop.get('Shop A')![0].quantity).toBe(1);
  });

  it('a cleared quantity derives from amount / price at save time, so the stored triple stays consistent (F-3)', () => {
    // Clear-qty edge: price 12000 and total 24000 are known, the
    // quantity box was cleared (the anchor rule never re-derives
    // the just-edited field, so the form still shows it blank).
    // The stored slice, item and candidate must all carry qty 2:
    // 12000 x 2 = 24000, never the stale default 12000 x 1.
    const cleared = row({ amount: '24000', itemName: 'ဆန်', price: '12000', quantity: '' });
    const splits = rowsToSplits([cleared]);
    expect(splits[0].price).toBe(12000);
    expect(splits[0].quantity).toBe(2);
    expect(splits[0].amount).toBe(24000);
    expect(splits[0].price! * splits[0].quantity!).toBe(splits[0].amount);
    const items = splitRowItems([cleared]);
    expect(items[0].quantity).toBe(2);
    expect(items[0].price * items[0].quantity).toBe(items[0].amount);
    const byShop = splitRowMenuCandidates(
      [row({ ...cleared, shopName: 'Shop A' })],
      'Entry Shop',
    );
    expect(byShop.get('Shop A')![0].quantity).toBe(2);
    // A positive quantity is kept verbatim; with no price/amount
    // to derive from, the quantity is 1 as before.
    expect(resolveSplitRowQuantity(12000, 3, 24000)).toBe(3);
    expect(resolveSplitRowQuantity(0, 0, 5000)).toBe(1);
    expect(resolveSplitRowQuantity(12000, 0, 0)).toBe(1);
  });
});

describe('split wiring in TransactionModal (source text)', () => {
  it('the Shopping List renders only when split is off', () => {
    expect(SHOP_SRC).toContain(
      '{entryModel === "general" && !isTransferCategory && !splitEnabled && (',
    );
    expect(SHOP_SRC).toContain('ဈေးဝယ်စာရင်း');
  });

  it('the price-comparison hint is gated off while split is on', () => {
    expect(TXMODAL_SRC).toContain(
      '{entryModel === "general" && !splitEnabled && !potTransferOn && latestPreviousPurchase',
    );
  });

  it('every split row carries an item-name field, price/qty/total boxes and tiny labels', () => {
    expect(SPLIT_SRC).toContain('value={row.itemName}');
    expect(SPLIT_SRC).toContain("updateSplitRowItemName(idx, e.target.value)");
    expect(SPLIT_SRC).toContain("updateSplitRowNumeric(idx, 'price', e.target.value)");
    expect(SPLIT_SRC).toContain("updateSplitRowNumeric(idx, 'quantity', e.target.value)");
    expect(SPLIT_SRC).toContain("updateSplitRowNumeric(idx, 'amount', e.target.value)");
    expect(SPLIT_SRC).toContain("'ဈေး', 'Price'");
    expect(SPLIT_SRC).toContain("'အရေအတွက်', 'Quantity'");
    expect(SPLIT_SRC).toContain("'စုစုပေါင်း', 'Total'");
  });

  it('numeric split edits use the shared anchor rule and re-derive the top amount', () => {
    const fn = TXMODAL_SRC.slice(
      TXMODAL_SRC.indexOf('const updateSplitRowNumeric'),
      TXMODAL_SRC.indexOf('const updateSplitRowItemName'),
    );
    expect(fn).toContain('deriveShoppingItem(parsed, field, prevOrder)');
    expect(fn).toContain('deriveTopAmountFromSplitRows(next)');
    expect(fn).not.toContain('setTimeout');
  });

  it('the fill-remainder button writes price = remainder, qty 1 and amount together', () => {
    const fn = TXMODAL_SRC.slice(
      TXMODAL_SRC.indexOf('const fillSplitRowRemainder'),
      TXMODAL_SRC.indexOf('const handleSubmit'),
    );
    expect(fn).toContain('fillRemainderAmount(splitTotalAmount, splitRows, index)');
    expect(fn).toContain("price: filled, quantity: '1', amount: filled");
    expect(SPLIT_SRC).toContain("'ကျန်', 'Rest'");
  });

  it('toggling split on parks the shopping items — it never clears them', () => {
    const fn = TXMODAL_SRC.slice(
      TXMODAL_SRC.indexOf('const toggleSplitSection'),
      TXMODAL_SRC.indexOf('const updateSplitRow ='),
    );
    expect(fn).toContain('setSplitEnabled(on)');
    expect(fn).toContain('PARKED');
    expect(fn).not.toContain('setShoppingItems');
  });

  it('saving while split is on uses ONLY the split rows and overrides the top amount from them', () => {
    expect(TXMODAL_SRC).toContain(
      'const splitSaveActive = entryModel === \'general\' && splitEnabled && !isTransferLike && splitRows.length > 0;',
    );
    expect(TXMODAL_SRC).toContain(
      'finalAmount = rowsToSplits(splitRows).reduce((sum, s) => sum + s.amount, 0);',
    );
    // [v7.6.73] Split-on items branch by save kind: income rows keep
    // names with the unit stripped; expense rows keep the menu-unit
    // resolution exactly as before.
    expect(TXMODAL_SRC).toContain('txItems = isIncomeSave');
    expect(TXMODAL_SRC).toContain('const { unit: _incomeUnit, ...rest } = i;');
    expect(TXMODAL_SRC).toContain(': splitRowItems(splitRows).map((i) => ({ ...i, unit: resolveSavedMenuUnit(i.unit) }));');
    // Split OFF keeps today's shopping-items save path.
    expect(TXMODAL_SRC).toContain('txItems = validItems.length > 0 ? validItems : undefined;');
  });

  it('an unbalanced or empty split is blocked with the form error beside Save', () => {
    // [v7.6.64 D3 repair] Validation compares the slices to the
    // DISPLAYED top amount (numAmount), not to finalAmount: the
    // save path already overrode finalAmount from the row sum, so
    // validating against it could never fail and a top amount
    // edited after the rows saved silently unbalanced.
    expect(TXMODAL_SRC).toContain('const splitError = validateSplits(built, numAmount);');
    expect(TXMODAL_SRC).not.toContain('validateSplits(built, finalAmount)');
    expect(TXMODAL_SRC).toContain('setFormError(');
    expect(TXMODAL_SRC).toContain('ခွဲရေးတန်းတိုင်းတွင် ကဏ္ဍ ရွေးချယ်ပေးပါ');
    expect(TXMODAL_SRC).toContain('ခွဲရေးပမာဏတိုင်းသည် ၀ ထက် ကြီးရပါမည်');
  });

  it('named split rows go directly to their row shop; unsplit entries keep the inference path', () => {
    expect(TXMODAL_SRC).toContain('splitRowMenuCandidates(splitRows, typedShopName)');
    expect(TXMODAL_SRC).toContain('attributeItemsToShops(');
    // The inference call sits in the non-split branch (after the split branch).
    const splitBranch = TXMODAL_SRC.indexOf('splitRowMenuCandidates(splitRows, typedShopName)');
    const inferenceCall = TXMODAL_SRC.indexOf(
      'attributeItemsToShops(\n            txItems,',
    );
    expect(inferenceCall).toBeGreaterThan(splitBranch);
  });

  it('the stored shape extends TransactionSplit with OPTIONAL breakdown fields only', () => {
    const iface = TYPES_SRC.slice(
      TYPES_SRC.indexOf('export interface TransactionSplit'),
      TYPES_SRC.indexOf('export interface', TYPES_SRC.indexOf('export interface TransactionSplit') + 10),
    );
    expect(iface).toContain('itemName?: string;');
    expect(iface).toContain('price?: number;');
    expect(iface).toContain('quantity?: number;');
    expect(iface).toContain('unit?: string;');
    expect(iface).toContain('amount: number;');
  });

  it('the footer shows the split sum and the remainder', () => {
    expect(SPLIT_SRC).toContain("'ခွဲပြီး', 'Split'");
    expect(SPLIT_SRC).toContain('splitRowsTotal');
    expect(SPLIT_SRC).toContain('splitRemaining');
  });

  it('the helper documents the unnamed-row rule instead of inventing menu names', () => {
    expect(HELPER_SRC).toContain('yield no candidate: a menu line needs a name');
    expect(HELPER_SRC).toContain('Unnamed rows produce NO item');
  });
});
