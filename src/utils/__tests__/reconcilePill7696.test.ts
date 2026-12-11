// [v7.6.96] Reconcile direction pill, presentation only: both
// creation sites stamp subCategoryId, the existing pill mechanism
// (getSplitAttribution -> TransactionsView / detail modal) surfaces
// it, and the totals exclusion — which reads the category only —
// is unchanged. No migration: old lines without subCategoryId
// simply show no pill. Sources are read via new URL(...,
// import.meta.url) with CRLF normalisation.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { INITIAL_CATEGORIES } from '../../data/initialData';
import { isReconcileTransaction } from '../financialHealth';
import { getSplitAttribution } from '../transactionSplits';
import type { Transaction } from '../../types';

function normalizeTestPath(p: string): string {
  return p.replace(/\\/g, '/');
}

const readSrc = (rel: string): string =>
  readFileSync(new URL(normalizeTestPath(rel), import.meta.url), 'utf8').replace(/\r\n/g, '\n');

function countOcc(text: string, sub: string): number {
  return sub === '' ? 0 : text.split(sub).length - 1;
}

function reconcileTx(subCategoryId: string | undefined, type: 'income' | 'expense'): Transaction {
  return {
    id: 'reconcile_1',
    type,
    amount: 5000,
    category: 'cat_reconcile',
    ...(subCategoryId ? { subCategoryId } : {}),
    date: '2026-12-11',
    walletId: 'cash',
    createdAt: 1000,
  } as Transaction;
}

describe('reconcile direction stamp (v7.6.96)', () => {
  it('both creation sites stamp the direction sub-category', () => {
    const src = readSrc('../../hooks/useWalletHandlers.ts');
    expect(
      countOcc(src, "subCategoryId: isIncome ? 'sub_rec_surplus' : 'sub_rec_deficit'"),
    ).toBe(2);
    expect(countOcc(src, "category: 'cat_reconcile'")).toBe(2);
  });

  it('the seeded reconcile category keeps its expense placement and both direction sub-categories', () => {
    const cat = INITIAL_CATEGORIES.find((c) => c.id === 'cat_reconcile');
    expect(cat).toBeDefined();
    expect(cat!.type).toBe('expense');
    const surplus = cat!.subCategories?.find((s) => s.id === 'sub_rec_surplus');
    const deficit = cat!.subCategories?.find((s) => s.id === 'sub_rec_deficit');
    expect(surplus?.name).toBe('ပိုငွေညှိချက်');
    expect(surplus?.nameEn).toBe('Surplus Adjustment');
    expect(deficit?.name).toBe('လိုငွေညှိချက်');
    expect(deficit?.nameEn).toBe('Deficit Adjustment');
  });

  it('the pill mechanism carries the stamped sub-category for both directions', () => {
    const surplus = getSplitAttribution(reconcileTx('sub_rec_surplus', 'income'));
    expect(surplus).toHaveLength(1);
    expect(surplus[0].categoryId).toBe('cat_reconcile');
    expect(surplus[0].subCategoryId).toBe('sub_rec_surplus');
    const deficit = getSplitAttribution(reconcileTx('sub_rec_deficit', 'expense'));
    expect(deficit).toHaveLength(1);
    expect(deficit[0].categoryId).toBe('cat_reconcile');
    expect(deficit[0].subCategoryId).toBe('sub_rec_deficit');
  });

  it('an old line without the stamp carries no sub-category (no pill, no backfill)', () => {
    const old = getSplitAttribution(reconcileTx(undefined, 'income'));
    expect(old).toHaveLength(1);
    expect(old[0].subCategoryId).toBeUndefined();
  });

  it('totals exclusion is unchanged: it reads the category only', () => {
    expect(isReconcileTransaction(reconcileTx('sub_rec_surplus', 'income'))).toBe(true);
    expect(isReconcileTransaction(reconcileTx('sub_rec_deficit', 'expense'))).toBe(true);
    expect(isReconcileTransaction(reconcileTx(undefined, 'income'))).toBe(true);
    expect(
      isReconcileTransaction({ category: 'cat_expense_other' } as Transaction),
    ).toBe(false);
  });

  it('the balance absorb into initialBalance is untouched', () => {
    const src = readSrc('../../hooks/useWalletHandlers.ts');
    expect(src).toContain('initialBalance: (storedWallet.initialBalance ?? 0) + difference');
  });

  it('the list and detail views render the sub-category pill from the attribution', () => {
    const list = readSrc('../../components/TransactionsView.tsx');
    expect(list).toContain('getSplitAttribution(t)');
    expect(list).toContain('nameOf(subCat, lang)');
    const detail = readSrc('../../components/TransactionDetailModal.tsx');
    expect(detail).toContain("pick('ကဏ္ဍခွဲ:', 'Sub-category:', lang)");
    expect(detail).toContain('nameOf(subCat, lang)');
  });

  it('Windows backslash paths normalise to slash paths', () => {
    expect(normalizeTestPath('src\\hooks\\useWalletHandlers.ts')).toBe(
      'src/hooks/useWalletHandlers.ts',
    );
  });
});
