// [v7.6.75 2-F1] Re-toggling split ON restores the parked rows.
//
// Pure-helper tests + source-text wiring assertions (the repo
// pattern: components have no test renderer; the dialog flow is
// verified by renders). Source reads use `new URL` — NO path
// comparisons.
//
// Locked in here:
// - Switching split back ON after split OFF + Cancel restores the
//   parked rows verbatim (named + unnamed amounts intact), so the
//   split-off warning gate — which reads those rows — still sees
//   the real amounts and fires again.
// - Fresh defaults are seeded ONLY when nothing is parked (empty
//   rows: a fresh open or an unsplit record); row 1 of restored
//   rows re-syncs to the primary category, as a primary pick does.
// - A split-on save from restored rows still totals the full
//   amount (24,000 in the repro), never the named-only subtotal.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import {
  defaultSplitRows,
  rowsToSplits,
  splitOffWarningAmounts,
  splitRowsFromTransaction,
  splitRowsOnToggleOn,
  type SplitFormRow,
} from '../transactionSplits';
import type { Transaction, TransactionSplit } from '../../types';

const read = (rel: string) =>
  readFileSync(new URL(rel, import.meta.url), 'utf8');
const MODAL_SRC = read('../../components/TransactionModal.tsx');

function makeTx(overrides: Partial<Transaction> = {}): Transaction {
  return {
    id: 'tx_1',
    type: 'expense',
    amount: 24000,
    category: 'cat_food',
    walletId: 'cash',
    date: '2026-12-02',
    createdAt: 1,
    ...overrides,
  };
}

const split = (over: Partial<TransactionSplit>): TransactionSplit => ({
  categoryId: 'cat_food',
  amount: 0,
  ...over,
});

describe('splitRowsOnToggleOn (v7.6.75 2-F1)', () => {
  it('restores the repro parked rows intact: named 15,000 + unnamed 9,000', () => {
    const parked = splitRowsFromTransaction(
      makeTx({
        splits: [
          split({ amount: 15000, itemName: 'ဆန်', price: 15000, quantity: 1 }),
          split({ amount: 9000, price: 9000, quantity: 1 }),
        ],
      }),
    );
    expect(parked).not.toBeNull();
    const restored = splitRowsOnToggleOn(parked as SplitFormRow[], 'cat_food', '');
    expect(restored).toEqual(parked);
    expect(restored[0].itemName).toBe('ဆန်');
    expect(restored[0].amount).toBe('15000');
    expect(restored[1].itemName).toBe('');
    expect(restored[1].amount).toBe('9000');
  });

  it('the restored rows still trip the split-off gate and still sum to the full total', () => {
    const parked = splitRowsFromTransaction(
      makeTx({
        splits: [
          split({ amount: 15000, itemName: 'ဆန်', price: 15000, quantity: 1 }),
          split({ amount: 9000, price: 9000, quantity: 1 }),
        ],
      }),
    ) as SplitFormRow[];
    const restored = splitRowsOnToggleOn(parked, 'cat_food', '');
    // OFF -> Cancel -> ON -> OFF -> Save: the gate must fire again.
    expect(splitOffWarningAmounts(restored)).toEqual({ unnamed: 9000, named: 15000 });
    // Saving with split ON recomputes the total from the rows.
    expect(rowsToSplits(restored).reduce((sum, s) => sum + s.amount, 0)).toBe(24000);
  });

  it('is idempotent across repeated OFF/ON cycles', () => {
    const parked = splitRowsFromTransaction(
      makeTx({
        splits: [
          split({ amount: 15000, itemName: 'ဆန်', price: 15000, quantity: 1 }),
          split({ amount: 9000, price: 9000, quantity: 1 }),
        ],
      }),
    ) as SplitFormRow[];
    const once = splitRowsOnToggleOn(parked, 'cat_food', '');
    const twice = splitRowsOnToggleOn(once, 'cat_food', '');
    expect(twice).toEqual(once);
  });

  it('seeds fresh defaults only when nothing is parked', () => {
    expect(splitRowsOnToggleOn([], 'cat_food', 'sub_food_snack')).toEqual(
      defaultSplitRows('cat_food', 'sub_food_snack'),
    );
  });

  it('re-syncs row 1 to the primary category picked while split was off, leaving other rows untouched', () => {
    const parked: SplitFormRow[] = [
      { categoryId: 'cat_old', subCategoryId: 'sub_old', amount: '15000', note: '', shopName: '', itemName: 'ဆန်', price: '15000', quantity: '1', unit: 'ခု' },
      { categoryId: 'cat_other', subCategoryId: '', amount: '9000', note: '', shopName: '', itemName: '', price: '9000', quantity: '1', unit: 'ခု' },
    ];
    const restored = splitRowsOnToggleOn(parked, 'cat_food', 'sub_food_snack');
    expect(restored[0].categoryId).toBe('cat_food');
    expect(restored[0].subCategoryId).toBe('sub_food_snack');
    expect(restored[1].categoryId).toBe('cat_other');
    expect(restored[0].amount).toBe('15000');
    expect(restored[1].amount).toBe('9000');
  });

  it('keeps blank parked defaults instead of re-seeding them', () => {
    const parked = defaultSplitRows('cat_food', '');
    expect(splitRowsOnToggleOn(parked, 'cat_food', '')).toEqual(parked);
  });

  it('keeps all-unnamed parked rows intact (the gate stays null by design, the rows survive)', () => {
    const parked: SplitFormRow[] = [
      { categoryId: 'cat_food', subCategoryId: '', amount: '10000', note: '', shopName: '', itemName: '', price: '10000', quantity: '1', unit: 'ခု' },
    ];
    const restored = splitRowsOnToggleOn(parked, 'cat_food', '');
    expect(restored).toEqual(parked);
    expect(splitOffWarningAmounts(restored)).toBeNull();
  });
});

describe('toggleSplitSection wiring (v7.6.75 2-F1 source)', () => {
  const toggleFn = MODAL_SRC.slice(
    MODAL_SRC.indexOf('const toggleSplitSection'),
    MODAL_SRC.indexOf('const updateSplitRow ='),
  );

  it('restores parked rows through the helper instead of unconditionally seeding defaults', () => {
    expect(toggleFn).toContain('setSplitEnabled(on)');
    expect(toggleFn).toContain('splitRowsOnToggleOn(splitRows, categoryId, subCategoryId)');
    expect(toggleFn).toContain('if (splitRows.length === 0)');
  });

  it('still seeds fresh defaults for the no-parked-rows case', () => {
    expect(toggleFn).toContain('setSplitRows(defaultSplitRows(categoryId, subCategoryId));');
  });

  it('the split-off gate still reads the (parked) split rows', () => {
    expect(MODAL_SRC).toContain('splitOffWarningAmounts(splitRows)');
  });
});
