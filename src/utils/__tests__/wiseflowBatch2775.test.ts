// [v7.7.10] WiseFlow batch 2 pins: smart categorisation
// (suggestion only), PWA shortcut parsing, minimal mode key,
// habit stats, emergency-fund estimate, small leaks, CSV scope,
// plus wiring pins and the Windows backslash-path case.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import type { Transaction } from '../../types';
import {
  MINIMAL_MODE_STORAGE_KEY,
  emergencyEstimate,
  filterCsvScope,
  habitStats,
  parseShortcutAction,
  smallLeaks,
  suggestCategory,
} from '../wiseflowBatch2';

function normalizeTestPath(p: string): string {
  return p.replace(/\\/g, '/');
}

const read = (rel: string): string =>
  readFileSync(new URL(rel, import.meta.url), 'utf8');

let seq = 0;
function tx(partial: Partial<Transaction>): Transaction {
  seq++;
  return {
    id: `tx${seq}`,
    type: 'expense',
    amount: 1000,
    category: 'cat_food',
    walletId: 'w1',
    date: '2026-12-01',
    createdAt: seq,
    ...partial,
  };
}
const mmk = (t: Transaction, amount?: number): number => amount ?? t.amount;

describe('smart categorisation (suggestion only)', () => {
  const history = [
    tx({ note: 'Coffee', category: 'cat_food', subCategoryId: 'sub_coffee' }),
    tx({ note: 'coffee 1', category: 'cat_food', subCategoryId: 'sub_coffee' }),
    tx({ note: 'Coffee', category: 'cat_other' }),
    tx({ shopName: 'City Mart', category: 'cat_grocery' }),
    tx({ shopName: 'city  mart', category: 'cat_grocery' }),
    tx({ note: 'Rice', category: 'cat_grocery' }),
  ];
  it('suggests from item name with support and majority', () => {
    const s = suggestCategory({ itemName: 'Coffee', type: 'expense', transactions: history });
    expect(s).toMatchObject({ categoryId: 'cat_food', support: 2, total: 3, basis: 'item' });
  });
  it('falls back to shop name', () => {
    const s = suggestCategory({ shopName: 'City Mart', type: 'expense', transactions: history });
    expect(s).toMatchObject({ categoryId: 'cat_grocery', support: 2, basis: 'shop' });
  });
  it('stays silent below support or majority thresholds', () => {
    expect(suggestCategory({ itemName: 'Rice', type: 'expense', transactions: history })).toBeNull();
    const split = [
      tx({ note: 'Tea', category: 'cat_a' }),
      tx({ note: 'Tea', category: 'cat_b' }),
      tx({ note: 'Tea', category: 'cat_c' }),
    ];
    expect(suggestCategory({ itemName: 'Tea', type: 'expense', transactions: split })).toBeNull();
  });
  it('never learns from the record being edited or the other type', () => {
    const only = [tx({ id: 'self', note: 'Coffee', category: 'cat_food' }), tx({ note: 'Coffee', category: 'cat_food' })];
    expect(
      suggestCategory({ itemName: 'Coffee', type: 'expense', transactions: only, excludeId: 'self' }),
    ).toBeNull();
    expect(suggestCategory({ itemName: 'Coffee', type: 'income', transactions: history })).toBeNull();
  });
  it('the chip is tap-to-apply, never auto-applied', () => {
    const src = read('../../components/TransactionModal.tsx');
    expect(src).toContain('data-category-suggestion');
    expect(src).toContain('showCategorySuggestion');
    const chip = src.slice(src.indexOf('data-category-suggestion'));
    expect(chip.slice(0, 400)).toContain('onClick');
    expect(chip.slice(0, 400)).toContain('setCategoryId(categorySuggestion.categoryId)');
  });
});

describe('PWA shortcuts + minimal mode', () => {
  it('parses only the two known actions', () => {
    expect(parseShortcutAction('?action=add-expense')).toBe('add-expense');
    expect(parseShortcutAction('?action=add-income')).toBe('add-income');
    expect(parseShortcutAction('?action=admin')).toBeNull();
    expect(parseShortcutAction('')).toBeNull();
  });
  it('manifest declares both shortcuts and App consumes them once', () => {
    const manifest = JSON.parse(read('../../../public/manifest.webmanifest'));
    const urls = manifest.shortcuts.map((s: { url: string }) => s.url);
    expect(urls).toEqual(['/?action=add-expense', '/?action=add-income']);
    const app = read('../../App.tsx');
    expect(app).toContain('parseShortcutAction(window.location.search)');
    expect(app).toContain("url.searchParams.delete('action')");
  });
  it('minimal mode is a device-local toggle hiding only the quick grid', () => {
    expect(MINIMAL_MODE_STORAGE_KEY).toBe('ngwe_minimal_mode');
    const dash = read('../../components/Dashboard.tsx');
    expect(dash).toContain('loadMinimalMode');
    expect(dash).toContain('data-quick-access-toggle');
    expect(dash).toContain('aria-expanded={!minimalMode}');
  });
});

describe('habit layer (calm)', () => {
  it('counts logged days and streak ending today or yesterday', () => {
    const txs = [
      tx({ date: '2026-12-14' }),
      tx({ date: '2026-12-13' }),
      tx({ date: '2026-12-12' }),
      tx({ date: '2026-12-01' }),
    ];
    expect(habitStats(txs, '2026-12-14')).toEqual({
      loggedDays7: 3,
      loggedDays28: 4,
      currentStreak: 3,
      loggedToday: true,
    });
    // A missed today does not break the streak until the day ends.
    expect(habitStats(txs, '2026-12-15').currentStreak).toBe(3);
    expect(habitStats(txs, '2026-12-16').currentStreak).toBe(0);
  });
});

describe('emergency-fund estimate + what-if', () => {
  const txs = [
    tx({ date: '2026-10-05', amount: 300000 }),
    tx({ date: '2026-11-05', amount: 500000 }),
    tx({ date: '2026-12-05', amount: 999999 }), // current month: excluded
    tx({ date: '2026-11-06', amount: 100000, isTransfer: true }),
  ];
  it('averages complete months only and computes gap/months', () => {
    const est = emergencyEstimate({
      transactions: txs,
      convertTxToMMK: mmk,
      today: '2026-12-14',
      months: 3,
      monthlySave: 200000,
      currentSaved: 400000,
    });
    expect(est).toEqual({
      monthsUsed: 2,
      avgMonthlyExpense: 400000,
      target: 1200000,
      currentSaved: 400000,
      gap: 800000,
      monthsToTarget: 4,
    });
  });
  it('no history means no fabricated target', () => {
    const est = emergencyEstimate({
      transactions: [],
      convertTxToMMK: mmk,
      today: '2026-12-14',
      months: 3,
      monthlySave: 200000,
      currentSaved: 0,
    });
    expect(est.monthsUsed).toBe(0);
    expect(est.monthsToTarget).toBeNull();
  });
});

describe('small-leak creep', () => {
  it('flags frequent small spending in the last 30 days', () => {
    const txs = [
      ...Array.from({ length: 5 }, (_, i) => tx({ date: `2026-12-0${i + 1}`, note: 'Tea', amount: 2000 })),
      tx({ date: '2026-11-01', note: 'Tea', amount: 2000 }), // outside window
      ...Array.from({ length: 4 }, () => tx({ date: '2026-12-10', note: 'Big', amount: 50000 })),
    ];
    const leaks = smallLeaks(txs, mmk, '2026-12-14');
    expect(leaks).toHaveLength(1);
    expect(leaks[0]).toMatchObject({ label: 'Tea', count: 5, total: 10000 });
  });
});

describe('CSV scope', () => {
  const txs = [
    tx({ date: '2026-12-02' }),
    tx({ date: '2026-11-02' }),
    tx({ date: '2026-01-02' }),
    tx({ date: '2025-12-02' }),
  ];
  it('filters by period, all = unchanged', () => {
    expect(filterCsvScope(txs, 'all', '2026-12-14')).toHaveLength(4);
    expect(filterCsvScope(txs, 'thisMonth', '2026-12-14')).toHaveLength(1);
    expect(filterCsvScope(txs, 'lastMonth', '2026-12-14')).toHaveLength(1);
    expect(filterCsvScope(txs, 'thisYear', '2026-12-14')).toHaveLength(3);
    // January: last month is December of the previous year.
    expect(filterCsvScope(txs, 'lastMonth', '2026-01-15')).toHaveLength(1);
  });
  it('scope UI keeps the Premium gate and the same exporter', () => {
    const src = read('../../components/DataManagementView.tsx');
    expect(src).toContain('data-csv-scope');
    expect(src).toContain('buildCsvExportData(csvScopedTransactions, categories, wallets)');
    expect(src).toContain("if (plan !== 'premium')");
  });
});

describe('wiring + Windows paths', () => {
  it('Analytics mounts habit + fund cards and passes leaks', () => {
    const src = read('../../components/AnalyticsView.tsx');
    expect(src).toContain('<HabitCard');
    expect(src).toContain('<EmergencyFundCard');
    expect(src).toContain('leaks={leakData}');
  });
  it('Windows backslash paths normalise to slash paths', () => {
    expect(normalizeTestPath('src\\utils\\wiseflowBatch2.ts')).toBe('src/utils/wiseflowBatch2.ts');
    expect(normalizeTestPath('src\\components\\WiseFlowBatch2Cards.tsx')).toBe(
      'src/components/WiseFlowBatch2Cards.tsx',
    );
  });
});
