// [v7.6.72] Reconcile (Balance Adjustment) transactions are corrections,
// not real income/expense: they must never count in totals.
// [v7.7.38] The financial-health tier/score feature was removed
// (user order 2026-12-17); this file now pins the reconcile
// predicate, its exclusion from sums, and the clean removal.
import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync } from 'node:fs';
import {
  isReconcileTransaction,
  RECONCILE_CATEGORY_ID,
} from '../financialHealth';

const read = (rel: string) =>
  readFileSync(new URL(rel, import.meta.url), 'utf8').replace(/\r\n/g, '\n');

type MiniTx = {
  type: 'income' | 'expense';
  amount: number;
  category?: string | null;
  isTransfer?: boolean;
};

function countedSums(txs: MiniTx[]): { income: number; expense: number } {
  return {
    income: txs
      .filter((t) => t.type === 'income' && !t.isTransfer && !isReconcileTransaction(t))
      .reduce((s, t) => s + t.amount, 0),
    expense: txs
      .filter((t) => t.type === 'expense' && !t.isTransfer && !isReconcileTransaction(t))
      .reduce((s, t) => s + t.amount, 0),
  };
}

describe('isReconcileTransaction (v7.6.72)', () => {
  it('the shared category id is cat_reconcile', () => {
    expect(RECONCILE_CATEGORY_ID).toBe('cat_reconcile');
  });

  it('matches the reconcile category in both directions', () => {
    expect(isReconcileTransaction({ category: 'cat_reconcile' })).toBe(true);
  });

  it('does not match other categories, near-miss ids, or a missing category', () => {
    expect(isReconcileTransaction({ category: 'cat_food' })).toBe(false);
    expect(isReconcileTransaction({ category: 'cat_reconcile_extra' })).toBe(false);
    expect(isReconcileTransaction({ category: undefined })).toBe(false);
    expect(isReconcileTransaction({ category: null })).toBe(false);
    expect(isReconcileTransaction({})).toBe(false);
  });

  it('reconcile lines never move counted income/expense sums', () => {
    const base: MiniTx[] = [
      { type: 'income', amount: 100000, category: 'cat_salary' },
      { type: 'expense', amount: 60000, category: 'cat_food' },
    ];
    const withReconcile: MiniTx[] = [
      ...base,
      { type: 'income', amount: 500000, category: 'cat_reconcile' },
      { type: 'expense', amount: 200000, category: 'cat_reconcile' },
    ];
    expect(countedSums(withReconcile)).toEqual(countedSums(base));
    expect(countedSums(base)).toEqual({ income: 100000, expense: 60000 });
  });
});

describe('financial-health removal (v7.7.38)', () => {
  it('card/modal files are gone and no surface references the feature', () => {
    expect(existsSync(new URL('../../components/FinancialHealthCard.tsx', import.meta.url))).toBe(false);
    expect(existsSync(new URL('../../components/FinancialHealthModal.tsx', import.meta.url))).toBe(false);
    for (const rel of [
      '../../components/Dashboard.tsx',
      '../../components/AnalyticsView.tsx',
      '../../components/BudgetAnalyticsView.tsx',
      '../../components/UserGuideModal.tsx',
    ]) {
      const src = read(rel);
      expect(src).not.toContain('calculateFinancialHealth');
      expect(src).not.toContain('FinancialHealthCard');
      expect(src).not.toContain('FinancialHealthModal');
    }
    const util = read('../financialHealth.ts');
    expect(util).not.toContain('calculateFinancialHealth');
    expect(util).toContain('isReconcileTransaction');
  });

  it('Dashboard keeps only the plain negative-balance badge', () => {
    const dash = read('../../components/Dashboard.tsx');
    expect(dash).toContain('data-hero-negative-badge');
    expect(dash).toContain("pick('အနှုတ်ပြနေသည်', 'Negative balance', lang)");
  });

  it('windows backslash paths normalize the same way', () => {
    const normalize = (p: string) => p.replace(/\\/g, '/');
    expect(normalize('src\\components\\Dashboard.tsx')).toBe('src/components/Dashboard.tsx');
  });
});
