// [v7.6.64 F-2] Price Compare split attribution: a split-saved item
// is compared under its own ROW's category/sub-category/shop (from
// the stored breakdown), not the record's primary category/entry
// shop. [v7.6.79] The counts below rolled with the splits branch: the
// stored breakdown is now ALSO read by the splits branch (a second
// `tx.splits` read, a fourth record push). The matcher call itself
// is still exactly once, in the shopping-items loop only.
// The matcher is the shared pure helper exported by
// ItemPriceHistoryModal and used by both Price Compare readers;
// its disambiguation rule is IDENTICAL to Team A's F-1 direct match
// in attributeItemsToShops (same normalized name, then stored
// amount at kyat precision, then unit, then first row). Runtime
// assertions on the helper (real split fixtures) + source-text
// wiring assertions on both views (the repo pattern: components
// have no test renderer). Source reads use `new URL` — NO path
// comparisons.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import {
  findSplitRowForItem,
} from '../../components/ItemPriceHistoryModal';
import { resolveSplitShopName } from '../transactionSplits';
import type { TransactionSplit } from '../../types';

const ANALYTICS_SRC = readFileSync(
  new URL('../../components/ItemPriceAnalyticsView.tsx', import.meta.url),
  'utf8',
);
const HISTORY_SRC = readFileSync(
  new URL('../../components/ItemPriceHistoryModal.tsx', import.meta.url),
  'utf8',
);

function row(overrides: Partial<TransactionSplit> & { categoryId: string; amount: number }): TransactionSplit {
  return { ...overrides };
}

describe('findSplitRowForItem direct match (v7.6.64 F-2)', () => {
  it('an item named in a Shop-B row returns that row — category + row shop, not the record primary/entry', () => {
    const splits = [
      row({ categoryId: 'cat_food', amount: 30000, itemName: 'Rice', price: 30000, quantity: 1 }),
      row({ categoryId: 'cat_vehicle', subCategoryId: 'sub_veh_fuel', amount: 20000, shopName: 'Shop B', itemName: 'Petrol', price: 20000, quantity: 1, unit: 'လီတာ' }),
    ];
    const match = findSplitRowForItem({ name: 'Petrol', amount: 20000, unit: 'လီတာ' }, splits);
    expect(match?.categoryId).toBe('cat_vehicle');
    expect(match?.subCategoryId).toBe('sub_veh_fuel');
    expect(resolveSplitShopName(match!, 'Shop A')).toBe('Shop B');
  });

  it('a blank row shop inherits the entry shop, exactly like Records lines', () => {
    const splits = [
      row({ categoryId: 'cat_food', amount: 60000, itemName: 'Rice', price: 60000, quantity: 1 }),
    ];
    const match = findSplitRowForItem({ name: 'Rice', amount: 60000 }, splits);
    expect(match?.categoryId).toBe('cat_food');
    expect(resolveSplitShopName(match!, 'Shop A')).toBe('Shop A');
    expect(resolveSplitShopName(match!, undefined)).toBeUndefined();
  });

  it('the same name in two rows disambiguates by stored amount', () => {
    const splits = [
      row({ categoryId: 'cat_food', amount: 6000, itemName: 'Rice', price: 6000, quantity: 1, unit: 'ပြည်' }),
      row({ categoryId: 'cat_household', amount: 18000, shopName: 'Shop B', itemName: 'Rice', price: 18000, quantity: 1, unit: 'ပြည်' }),
    ];
    expect(findSplitRowForItem({ name: 'Rice', amount: 6000, unit: 'ပြည်' }, splits)?.categoryId).toBe('cat_food');
    expect(findSplitRowForItem({ name: 'Rice', amount: 18000, unit: 'ပြည်' }, splits)?.categoryId).toBe('cat_household');
    expect(resolveSplitShopName(findSplitRowForItem({ name: 'Rice', amount: 18000, unit: 'ပြည်' }, splits)!, 'Shop A')).toBe('Shop B');
  });

  it('unit breaks a tie when amounts are equal; amount beats unit when they disagree', () => {
    const splits = [
      row({ categoryId: 'cat_food', amount: 5000, itemName: 'Rice', price: 5000, quantity: 1, unit: 'ပြည်' }),
      row({ categoryId: 'cat_household', amount: 5000, shopName: 'Shop B', itemName: 'Rice', price: 5000, quantity: 1, unit: 'ကီလို' }),
    ];
    // Same amount: the unit-matching row wins.
    expect(findSplitRowForItem({ name: 'Rice', amount: 5000, unit: 'ကီလို' }, splits)?.categoryId).toBe('cat_household');
    // Amount match (2) outranks unit match (1): first row wins.
    expect(findSplitRowForItem({ name: 'Rice', amount: 5000, unit: 'ပြည်' }, splits)?.categoryId).toBe('cat_food');
    const amountVsUnit = [
      row({ categoryId: 'cat_food', amount: 5000, itemName: 'Rice', price: 5000, quantity: 1, unit: 'ပြည်' }),
      row({ categoryId: 'cat_household', amount: 9000, shopName: 'Shop B', itemName: 'Rice', price: 9000, quantity: 1, unit: 'ကီလို' }),
    ];
    expect(findSplitRowForItem({ name: 'Rice', amount: 5000, unit: 'ကီလို' }, amountVsUnit)?.categoryId).toBe('cat_food');
  });

  it('a full tie keeps the first row (deterministic, never a later row)', () => {
    const splits = [
      row({ categoryId: 'cat_food', amount: 5000, itemName: 'Rice', price: 5000, quantity: 1, unit: 'ပြည်' }),
      row({ categoryId: 'cat_household', amount: 5000, shopName: 'Shop B', itemName: 'Rice', price: 5000, quantity: 1, unit: 'ပြည်' }),
    ];
    expect(findSplitRowForItem({ name: 'Rice', amount: 5000, unit: 'ပြည်' }, splits)?.categoryId).toBe('cat_food');
  });

  it('the normalized name matches across quantity/unit spellings and Myanmar digits', () => {
    const splits = [
      row({ categoryId: 'cat_food', amount: 10000, itemName: 'ဆန်', price: 10000, quantity: 1 }),
    ];
    expect(findSplitRowForItem({ name: 'ဆန် 1 ပြည်', amount: 10000 }, splits)?.categoryId).toBe('cat_food');
    expect(findSplitRowForItem({ name: 'ဆန် ၁ ပြည်', amount: 10000 }, splits)?.categoryId).toBe('cat_food');
  });

  it('kyat rounding absorbs float noise but not a real 1-kyat difference', () => {
    const splits = [
      row({ categoryId: 'cat_food', amount: 10000.004, itemName: 'Rice', price: 10000, quantity: 1 }),
      row({ categoryId: 'cat_household', amount: 10001, shopName: 'Shop B', itemName: 'Rice', price: 10001, quantity: 1 }),
    ];
    expect(findSplitRowForItem({ name: 'Rice', amount: 10000 }, splits)?.categoryId).toBe('cat_food');
  });

  it('a non-finite stored amount reads as 0, like the F-1 row map', () => {
    const splits = [row({ categoryId: 'cat_food', amount: Number.NaN, itemName: 'Rice' })];
    expect(findSplitRowForItem({ name: 'Rice', amount: 0 }, splits)?.categoryId).toBe('cat_food');
  });

  it('unnamed rows, old amount-only splits and no splits never match — record fields stay verbatim', () => {
    const unnamed = [
      row({ categoryId: 'cat_food', amount: 60000 }),
      row({ categoryId: 'cat_fuel', amount: 40000, shopName: 'Shop B' }),
    ];
    expect(findSplitRowForItem({ name: 'ဓာတ်ဆီ', amount: 40000 }, unnamed)).toBeUndefined();
    expect(findSplitRowForItem({ name: 'Rice', amount: 1000 }, undefined)).toBeUndefined();
    expect(findSplitRowForItem({ name: 'Rice', amount: 1000 }, [])).toBeUndefined();
    expect(findSplitRowForItem({ name: 'Mango', amount: 1000 }, unnamed)).toBeUndefined();
    expect(findSplitRowForItem({ name: '   ', amount: 1000 }, unnamed)).toBeUndefined();
  });
});

describe('F-2 wiring in both Price Compare readers (v7.6.64)', () => {
  it('both views import the shared matcher and the row-shop resolver', () => {
    expect(HISTORY_SRC).toContain('export function findSplitRowForItem(');
    expect(HISTORY_SRC).toContain("import { resolveSplitShopName } from '../utils/transactionSplits';");
    expect(ANALYTICS_SRC).toContain("import { findSplitRowForItem } from './ItemPriceHistoryModal';");
    // [v7.6.79] Price Compare also imports hasSplits for the splits
    // branch and its guards; the history modal does not.
    expect(ANALYTICS_SRC).toContain("import { hasSplits, resolveSplitShopName } from '../utils/transactionSplits';");
  });

  it('the row matcher is still called exactly once, in the shopping-items loop; the splits branch reads the breakdown directly', () => {
    const call = 'const splitRow = findSplitRowForItem(item, tx.splits);';
    expect(ANALYTICS_SRC.split(call).length - 1).toBe(1);
    expect(HISTORY_SRC.split(call).length - 1).toBe(1);
    // [v7.6.79] The stored breakdown is read twice in Price Compare:
    // the matcher call above, and the splits branch's own iteration
    // (`tx.splits as TransactionSplit[]`). The history modal is
    // unchanged — it has no splits branch and still reads it once.
    expect(ANALYTICS_SRC.split('tx.splits').length - 1).toBe(2);
    expect(HISTORY_SRC.split('tx.splits').length - 1).toBe(1);
  });

  it('each view builds its record from the matched row, falling back to the record fields', () => {
    expect(ANALYTICS_SRC).toContain('const recordCategoryId = splitRow ? splitRow.categoryId || tx.category : tx.category;');
    expect(ANALYTICS_SRC).toContain('const recordShopName = splitRow ? resolveSplitShopName(splitRow, tx.shopName) : tx.shopName;');
    expect(ANALYTICS_SRC).toContain('categoryId: recordCategoryId,');
    expect(ANALYTICS_SRC).toContain('shopName: recordShopName,');
    expect(HISTORY_SRC).toContain('const recordCategoryId = splitRow ? splitRow.categoryId || tx.category : tx.category;');
    expect(HISTORY_SRC).toContain('const recordSubCategoryId = splitRow ? splitRow.subCategoryId : tx.subCategoryId;');
    expect(HISTORY_SRC).toContain('const recordShopName = splitRow ? resolveSplitShopName(splitRow, tx.shopName) : tx.shopName;');
    expect(HISTORY_SRC).toContain('categoryId: recordCategoryId,');
    expect(HISTORY_SRC).toContain('subCategoryId: recordSubCategoryId,');
    expect(HISTORY_SRC).toContain('shopName: recordShopName,');
  });

  it('group keys stay name+unit and group-level category stays first-record-wins', () => {
    expect(ANALYTICS_SRC).toContain("const mapKey = normalized + '|' + norm.unit;");
    expect(HISTORY_SRC).toContain('const key = `${norm.key}|${norm.unit}`;');
    // Group creation still uses the record fields (unchanged).
    expect(ANALYTICS_SRC).toContain('categoryId: tx.category,');
    expect(HISTORY_SRC).toContain('categoryId: tx.category,');
  });

  it('branches 2/3 (no-items trip totals) are untouched — still record-level fields', () => {
    // Exactly two remaining record-level shop attributions per file:
    // the sub-category branch and the note branch. Branch 1 now uses
    // recordShopName, so a third occurrence would mean a branch was
    // missed or a new one was added.
    expect(ANALYTICS_SRC.split('shopName: tx.shopName').length - 1).toBe(2);
    expect(HISTORY_SRC.split('shopName: tx.shopName').length - 1).toBe(2);
  });

  it('no double-count: exactly one record push per branch — three old branches plus the v7.6.79 splits branch in Price Compare', () => {
    expect(ANALYTICS_SRC.split('.records.push({').length - 1).toBe(4);
    expect(HISTORY_SRC.split('.records.push({').length - 1).toBe(3);
  });

  it('neither view reads the form helper — only the stored breakdown', () => {
    expect(ANALYTICS_SRC).not.toContain('splitRowItems');
    expect(HISTORY_SRC).not.toContain('splitRowItems');
  });
});
