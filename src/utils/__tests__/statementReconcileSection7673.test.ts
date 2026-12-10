// [v7.6.73] Statement footing: reconcile rows group into a
// SEPARATE "Balance adjustments" section in BOTH the print view AND
// the share-file HTML, with their own subtotal. The mechanism is a
// required isReconcile flag set at build time; grouping happens at
// render. Behaviour via buildStatementData + buildStatementHtml;
// print-view wiring via source pins (no test renderer in this repo;
// vitest node env). Sources are read via new URL(..., import.meta.url):
// NO path comparisons, so no Windows separator risk.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { buildStatementData } from '../statementData';
import { buildStatementHtml } from '../statementShareFile';
import type { Category, Transaction } from '../../types';

const PRINT_SRC = readFileSync(
  new URL('../../components/StatementPrintView.tsx', import.meta.url),
  'utf8',
);
const SHARE_SRC = readFileSync(new URL('../statementShareFile.ts', import.meta.url), 'utf8');

function tx(over: Partial<Transaction> & { id: string }): Transaction {
  return {
    type: 'expense',
    amount: 0,
    category: 'cat_food',
    walletId: 'w1',
    date: '2026-12-01',
    createdAt: 1,
    ...over,
  } as Transaction;
}

const CATS: Category[] = [
  { id: 'cat_salary', name: 'လစာ', nameEn: 'Salary', type: 'income' } as Category,
  { id: 'cat_food', name: 'အစားအသောက်', nameEn: 'Food', type: 'expense' } as Category,
  { id: 'cat_reconcile', name: 'စာရင်းညှိချက်', nameEn: 'Reconcile', type: 'expense' } as Category,
];

function fixture() {
  return buildStatementData({
    transactions: [
      tx({ id: 'in', type: 'income', amount: 100000, category: 'cat_salary' }),
      tx({ id: 'ex', type: 'expense', amount: 60000, category: 'cat_food' }),
      tx({ id: 'rec-up', type: 'income', amount: 50000, category: 'cat_reconcile' }),
      tx({ id: 'rec-down', type: 'expense', amount: 20000, category: 'cat_reconcile' }),
    ],
    categories: CATS,
    convertAmount: (_t, amt) => amt,
    start: null,
    end: null,
    lang: 'en',
  });
}

describe('buildStatementData reconcile footing (v7.6.73)', () => {
  it('excludes both lines from income/expense/balance and flags them', () => {
    const data = fixture();
    expect(data.income).toBe(100000);
    expect(data.expense).toBe(60000);
    expect(data.balance).toBe(40000);
    expect(data.details.filter((r) => r.isReconcile).map((r) => r.id).sort()).toEqual(['rec-down', 'rec-up']);
    expect(data.details.filter((r) => !r.isReconcile)).toHaveLength(2);
    expect(data.categories.find((c) => c.categoryId === 'cat_reconcile')).toBeUndefined();
  });

  it('main rows foot to income - expense = balance; reconcile rows foot to their own net', () => {
    const data = fixture();
    const mainNet = data.details
      .filter((r) => !r.isReconcile)
      .reduce((s, r) => s + (r.type === 'income' ? r.amount : -r.amount), 0);
    expect(mainNet).toBe(data.balance);
    const recNet = data.details
      .filter((r) => r.isReconcile)
      .reduce((s, r) => s + (r.type === 'income' ? r.amount : -r.amount), 0);
    expect(recNet).toBe(30000);
  });

  it('the footing comment states the new truth', () => {
    const stmtSrc = readFileSync(new URL('../statementData.ts', import.meta.url), 'utf8');
    expect(stmtSrc).toContain('the main detail rows foot to');
    expect(stmtSrc).toContain('their own section subtotal in the print view');
    expect(stmtSrc).not.toContain('summary totals still foot to the');
  });
});

describe('print view reconcile section (v7.6.73)', () => {
  it('splits details, groups each part, and computes the signed net', () => {
    expect(PRINT_SRC).toContain('const mainDetails = data.details.filter((r) => !r.isReconcile);');
    expect(PRINT_SRC).toContain('const reconcileDetails = data.details.filter((r) => r.isReconcile);');
    expect(PRINT_SRC).toContain('const reconcileGroups = groupStatementDetails({ ...data, details: reconcileDetails }, generalLabel);');
    expect(PRINT_SRC).toContain('const reconcileNet = reconcileDetails.reduce((s, r) => s + (r.type === \'income\' ? r.amount : -r.amount), 0);');
  });

  it('renders the section only when reconcile rows exist, with verbatim headings', () => {
    expect(PRINT_SRC).toContain('{reconcileDetails.length > 0 && (');
    expect(PRINT_SRC).toContain("pick('လက်ကျန်ငွေ ညှိချက်များ', 'Balance adjustments', lang)");
    expect(PRINT_SRC).toContain("pick('စုစုပေါင်း ညှိချက် (အသား)', 'Net balance adjustments', lang)");
  });

  it('the subtotal row reuses existing classes and tones by sign', () => {
    expect(PRINT_SRC).toContain("className={`stmt-num ${reconcileNet >= 0 ? 'stmt-income' : 'stmt-expense'}`}");
    expect(PRINT_SRC).toContain('{formatMMK(Math.abs(reconcileNet))}');
  });

  it('introduces no new stmt-* class beyond the frozen CSS', () => {
    const used = new Set<string>();
    for (const m of PRINT_SRC.matchAll(/stmt-[a-z-]+/g)) used.add(m[0]);
    for (const cls of used) {
      expect(SHARE_SRC).toContain('.' + cls);
    }
  });
});

describe('share-file HTML carries the section (v7.6.73)', () => {
  it('buildStatementHtml output contains the reconcile heading and subtotal', () => {
    const html = buildStatementHtml(fixture(), 'en', 'All wallets', 'No filters applied');
    expect(html).toContain('Balance adjustments');
    expect(html).toContain('Net balance adjustments');
    expect(html).toContain('30,000');
  });

  it('the share file flows through the same component (no second aggregation)', () => {
    expect(SHARE_SRC).toContain('renderToStaticMarkup');
    expect(SHARE_SRC).toContain('StatementPrintView');
    expect(SHARE_SRC).toContain('[v7.6.73] The balance-adjustments section flows through the same');
  });
});
