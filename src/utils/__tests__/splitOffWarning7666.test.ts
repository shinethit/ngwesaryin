// [v7.6.66] Split-off loss in the parked split rows: the sums of
// the unnamed and named rows, or null when no money would be lost
// (all named, all unnamed, or a zero on the losing side). The
// warning dialog fires exactly when the helper returns non-null.
import { describe, it, expect } from 'vitest';
import {
  splitOffWarningAmounts,
  type SplitFormRow,
} from '../../utils/transactionSplits';

const row = (over: Partial<SplitFormRow>): SplitFormRow => ({
  categoryId: 'c1',
  subCategoryId: '',
  amount: '0',
  note: '',
  shopName: '',
  itemName: '',
  price: '',
  quantity: '',
  unit: '',
  ...over,
});

describe('splitOffWarningAmounts (v7.6.66 B2)', () => {
  it('returns both sums for the seeded case (named 24,000 + unnamed 16,000)', () => {
    expect(
      splitOffWarningAmounts([
        row({ itemName: 'ထမင်း', amount: '24000' }),
        row({ itemName: '', amount: '16000' }),
      ]),
    ).toEqual({ unnamed: 16000, named: 24000 });
  });

  it('sums several rows on each side', () => {
    expect(
      splitOffWarningAmounts([
        row({ itemName: 'a', amount: '1000' }),
        row({ itemName: 'b', amount: '2000' }),
        row({ itemName: '', amount: '500' }),
        row({ itemName: '  ', amount: '700' }),
      ]),
    ).toEqual({ unnamed: 1200, named: 3000 });
  });

  it('returns null when every row is named', () => {
    expect(
      splitOffWarningAmounts([
        row({ itemName: 'a', amount: '1000' }),
        row({ itemName: 'b', amount: '2000' }),
      ]),
    ).toBeNull();
  });

  it('returns null when every row is unnamed (the total survives: no warning)', () => {
    expect(
      splitOffWarningAmounts([
        row({ itemName: '', amount: '1000' }),
        row({ itemName: '', amount: '2000' }),
      ]),
    ).toBeNull();
  });

  it('returns null when the unnamed side is zero', () => {
    expect(
      splitOffWarningAmounts([
        row({ itemName: 'a', amount: '1000' }),
        row({ itemName: '', amount: '0' }),
      ]),
    ).toBeNull();
  });

  it('returns null when the named side is zero', () => {
    expect(
      splitOffWarningAmounts([
        row({ itemName: 'a', amount: '0' }),
        row({ itemName: '', amount: '1000' }),
      ]),
    ).toBeNull();
  });

  it('returns null for no rows', () => {
    expect(splitOffWarningAmounts([])).toBeNull();
  });

  it('parses Myanmar digits in the row total', () => {
    expect(
      splitOffWarningAmounts([
        row({ itemName: 'ထမင်း', amount: '၂၄၀၀၀' }),
        row({ itemName: '', amount: '၁၆၀၀၀' }),
      ]),
    ).toEqual({ unnamed: 16000, named: 24000 });
  });

  it('treats a whitespace-only name as unnamed', () => {
    expect(
      splitOffWarningAmounts([
        row({ itemName: 'a', amount: '100' }),
        row({ itemName: '   ', amount: '50' }),
      ]),
    ).toEqual({ unnamed: 50, named: 100 });
  });
});
