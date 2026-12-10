// [v7.6.78] Statement detail split: the detail list is split into
// Income and Expense sections (income first, each with its own
// subtotal), and each record carries display-only item lines
// (split slices / shopping items) under it. Behaviour via
// buildStatementData + groupStatementDetails + buildStatementHtml
// (the same renderToStaticMarkup path as the share file); wiring
// via source pins (no test renderer in this repo; vitest node
// env). Sources are read via new URL(..., import.meta.url): NO
// path comparisons, so no Windows separator risk.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { buildStatementData, groupStatementDetails } from '../statementData';
import { buildStatementHtml } from '../statementShareFile';
import { formatMMK } from '../formatters';
import type { Category, Transaction } from '../../types';

const PRINT_SRC = readFileSync(
  new URL('../../components/StatementPrintView.tsx', import.meta.url),
  'utf8',
);
const PREVIEW_SRC = readFileSync(
  new URL('../../components/StatementPrintPreview.tsx', import.meta.url),
  'utf8',
);
const SHARE_SRC = readFileSync(new URL('../statementShareFile.ts', import.meta.url), 'utf8');
const CSS_SRC = readFileSync(
  new URL('../../index.css', import.meta.url),
  'utf8',
);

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
  {
    id: 'cat_food',
    name: 'အစားအသောက်',
    nameEn: 'Food',
    type: 'expense',
    subCategories: [{ id: 'sub_meals', name: 'အစားအစာ', nameEn: 'Meals' }],
  } as Category,
  { id: 'cat_shopping', name: 'ဈေးဝယ်', nameEn: 'Shopping', type: 'expense' } as Category,
  { id: 'cat_reconcile', name: 'စာရင်းညှိချက်', nameEn: 'Reconcile', type: 'expense' } as Category,
];

const EMPTY_TEXT_EN = 'No records in this period';
const EMPTY_TEXT_MY = 'ဤကာလအတွင်း မှတ်တမ်းမရှိပါ';

function fixture(convertAmount: (t: Transaction, amt: number) => number = (_t, amt) => amt, lang: 'my' | 'en' = 'en') {
  return buildStatementData({
    transactions: [
      tx({ id: 'in1', type: 'income', amount: 100000, category: 'cat_salary', note: 'Salary Jan' }),
      tx({
        id: 'ex1',
        amount: 90000,
        category: 'cat_food',
        subCategoryId: 'sub_meals',
        splits: [
          { categoryId: 'cat_food', amount: 50000, itemName: 'Rice', price: 25000, quantity: 2, unit: 'ခု' },
          { categoryId: 'cat_shopping', amount: 25000, note: 'Market note' },
          { categoryId: 'cat_food', amount: 15000 },
        ],
        // Splits win even when items also exist: this item must
        // never become a line.
        items: [{ name: 'Ignored item', price: 1, quantity: 1, amount: 90000 }],
      }),
      tx({
        id: 'ex2',
        amount: 30000,
        category: 'cat_shopping',
        items: [
          { name: 'Soap', price: 10000, quantity: 3, amount: 30000, unit: 'ခု' },
          { name: 'Brush', price: 5000, quantity: 1, amount: 5000 },
        ],
      }),
      tx({ id: 'ex3', amount: 20000, category: 'cat_food', note: 'Bus fare' }),
      tx({ id: 'rec1', type: 'income', amount: 7000, category: 'cat_reconcile' }),
      tx({ id: 'rec2', type: 'expense', amount: 3000, category: 'cat_reconcile' }),
    ],
    categories: CATS,
    convertAmount,
    start: null,
    end: null,
    lang,
  });
}

function sections(data: ReturnType<typeof fixture>, generalLabel = 'General') {
  const main = data.details.filter((r) => !r.isReconcile);
  return {
    income: groupStatementDetails(
      { ...data, details: main.filter((r) => r.type === 'income') },
      generalLabel,
    ),
    expense: groupStatementDetails(
      { ...data, details: main.filter((r) => r.type === 'expense') },
      generalLabel,
    ),
  };
}

describe('statement type split (v7.6.78)', () => {
  it('income groups hold only income rows, expense groups only expense rows', () => {
    const { income, expense } = sections(fixture());
    expect(income.flatMap((g) => g.subs.flatMap((s) => s.rows.map((r) => r.id)))).toEqual(['in1']);
    expect(expense.flatMap((g) => g.subs.flatMap((s) => s.rows.map((r) => r.id))).sort()).toEqual([
      'ex1',
      'ex2',
      'ex3',
    ]);
    expect(income.map((g) => g.categoryName)).toEqual(['Salary']);
    expect(expense.map((g) => g.categoryName).sort()).toEqual(['Food', 'Shopping']);
  });

  it('the shared HTML orders the Income section before the Expense section', () => {
    const html = buildStatementHtml(fixture(), 'en', 'All wallets', 'No filters applied');
    const detailAt = html.indexOf('Detailed records');
    const incomeAt = html.indexOf('<h3 class="stmt-heading">Income</h3>');
    const expenseAt = html.indexOf('<h3 class="stmt-heading">Expense</h3>');
    expect(detailAt).toBeGreaterThan(-1);
    expect(incomeAt).toBeGreaterThan(detailAt);
    expect(expenseAt).toBeGreaterThan(incomeAt);
  });

  it('each section subtotal equals the summary figure for that type', () => {
    const html = buildStatementHtml(fixture(), 'en', 'All wallets', 'No filters applied');
    expect(html).toContain('Income total');
    expect(html).toContain(`+${formatMMK(100000)}`);
    expect(html).toContain('Expense total');
    expect(html).toContain(`−${formatMMK(140000)}`);
  });

  it('an empty section shows the empty text under its header and no subtotal', () => {
    const incomeOnly = buildStatementData({
      transactions: [tx({ id: 'in1', type: 'income', amount: 100000, category: 'cat_salary' })],
      categories: CATS,
      convertAmount: (_t, amt) => amt,
      start: null,
      end: null,
      lang: 'en',
    });
    const html = buildStatementHtml(incomeOnly, 'en', 'All wallets', 'No filters applied');
    expect(html).toContain('Income total');
    expect(html).toContain(EMPTY_TEXT_EN);
    expect(html).not.toContain('Expense total');
    expect(html).not.toContain('Balance adjustments');
  });

  it('two empty sections each show one empty line and no third copy', () => {
    const empty = buildStatementData({
      transactions: [],
      categories: CATS,
      convertAmount: (_t, amt) => amt,
      start: null,
      end: null,
      lang: 'my',
    });
    const html = buildStatementHtml(empty, 'my', 'All wallets', 'No filters applied');
    expect(html).toContain('ဝင်ငွေစာရင်း');
    expect(html).toContain('ထွက်ငွေစာရင်း');
    expect(html.split(EMPTY_TEXT_MY).length - 1).toBe(2);
    expect(html).not.toContain('ဝင်ငွေ စုစုပေါင်း');
    expect(html).not.toContain('ထွက်ငွေ စုစုပေါင်း');
  });

  it('Myanmar headings and subtotal labels render verbatim', () => {
    const html = buildStatementHtml(fixture((_t, amt) => amt, 'my'), 'my', 'All wallets', 'No filters applied');
    expect(html).toContain('ဝင်ငွေစာရင်း');
    expect(html).toContain('ထွက်ငွေစာရင်း');
    expect(html).toContain('ဝင်ငွေ စုစုပေါင်း');
    expect(html).toContain('ထွက်ငွေ စုစုပေါင်း');
  });
});

describe('statement item lines (v7.6.78)', () => {
  it('split slices render in order with the fallback-label chain', () => {
    const row = fixture().details.find((r) => r.id === 'ex1');
    expect(row?.items?.map((l) => l.label)).toEqual(['Rice', 'Market note', 'Food']);
    expect(row?.items?.map((l) => l.detail)).toEqual(['2 × 25,000 MMK ခု', '', '']);
    expect(row?.items?.map((l) => l.amount)).toEqual([50000, 25000, 15000]);
    expect(row?.isSplit).toBe(true);
    expect(row?.splitCount).toBe(3);
  });

  it('an unnamed slice falls back to the resolved category name in Myanmar too', () => {
    const data = fixture((_t, amt) => amt, 'my');
    const row = data.details.find((r) => r.id === 'ex1');
    expect(row?.items?.[2].label).toBe('အစားအသောက်');
  });

  it('a non-split record yields one line per shopping item, in order', () => {
    const row = fixture().details.find((r) => r.id === 'ex2');
    expect(row?.items?.map((l) => l.label)).toEqual(['Soap', 'Brush']);
    expect(row?.items?.map((l) => l.detail)).toEqual(['3 × 10,000 MMK ခု', '1 × 5,000 MMK']);
    expect(row?.items?.map((l) => l.amount)).toEqual([30000, 5000]);
  });

  it('lines are shown as stored with no invented balancing adjustment', () => {
    const row = fixture().details.find((r) => r.id === 'ex2');
    // Lines sum to 35,000 against a 30,000 record total (legacy
    // coverage): the parent row keeps the whole-record total and
    // no adjustment line is invented.
    expect(row?.amount).toBe(30000);
    expect(row?.items?.reduce((s, l) => s + l.amount, 0)).toBe(35000);
  });

  it('records with neither splits nor items have no lines', () => {
    const data = fixture();
    expect(data.details.find((r) => r.id === 'in1')?.items).toEqual([]);
    expect(data.details.find((r) => r.id === 'ex3')?.items).toEqual([]);
  });

  it('line amounts use the same convertAmount converter (multi-currency)', () => {
    const data = buildStatementData({
      transactions: [
        tx({
          id: 'usd1',
          walletId: 'w-usd',
          amount: 100,
          splits: [
            { categoryId: 'cat_food', amount: 60, itemName: 'A', price: 30, quantity: 2 },
            { categoryId: 'cat_food', amount: 40, note: 'B' },
          ],
        }),
        tx({
          id: 'usd2',
          walletId: 'w-usd',
          amount: 50,
          items: [{ name: 'C', price: 25, quantity: 2, amount: 50 }],
        }),
      ],
      categories: CATS,
      // Foreign-wallet amounts double on conversion; the stored
      // unit price stays native in the detail text.
      convertAmount: (t, amt) => (t.walletId === 'w-usd' ? amt * 2 : amt),
      start: null,
      end: null,
      lang: 'en',
    });
    expect(data.expense).toBe(300);
    const usd1 = data.details.find((r) => r.id === 'usd1');
    expect(usd1?.amount).toBe(200);
    expect(usd1?.items?.map((l) => l.amount)).toEqual([120, 80]);
    expect(usd1?.items?.[0].detail).toBe('2 × 30 MMK');
    const usd2 = data.details.find((r) => r.id === 'usd2');
    expect(usd2?.amount).toBe(100);
    expect(usd2?.items?.[0].amount).toBe(100);
    expect(usd2?.items?.[0].detail).toBe('2 × 25 MMK');
  });
});

describe('statement totals unchanged by the split (v7.6.78)', () => {
  it('income, expense, balance and category totals match hand-computed figures', () => {
    const data = fixture();
    expect(data.income).toBe(100000);
    expect(data.expense).toBe(140000);
    expect(data.balance).toBe(-40000);
    expect(data.categories.map((c) => [c.name, c.total])).toEqual([
      ['Food', 85000],
      ['Shopping', 55000],
    ]);
    // The detail rows foot to the same totals: no double counting
    // from the display-only lines.
    const main = data.details.filter((r) => !r.isReconcile);
    expect(main.filter((r) => r.type === 'income').reduce((s, r) => s + r.amount, 0)).toBe(100000);
    expect(main.filter((r) => r.type === 'expense').reduce((s, r) => s + r.amount, 0)).toBe(140000);
  });
});

describe('reconcile lines stay out of both sections (v7.6.78)', () => {
  it('reconcile rows are flagged, excluded from totals, and absent from both sections', () => {
    const data = fixture();
    const { income, expense } = sections(data);
    const sectionIds = [
      ...income.flatMap((g) => g.subs.flatMap((s) => s.rows.map((r) => r.id))),
      ...expense.flatMap((g) => g.subs.flatMap((s) => s.rows.map((r) => r.id))),
    ];
    expect(sectionIds).not.toContain('rec1');
    expect(sectionIds).not.toContain('rec2');
    expect(data.details.filter((r) => r.isReconcile).map((r) => r.id).sort()).toEqual(['rec1', 'rec2']);
    expect(data.categories.find((c) => c.categoryId === 'cat_reconcile')).toBeUndefined();
  });

  it('the shared HTML keeps the reconcile section separate, after the expense section', () => {
    const html = buildStatementHtml(fixture(), 'en', 'All wallets', 'No filters applied');
    const expenseAt = html.indexOf('<h3 class="stmt-heading">Expense</h3>');
    const reconcileAt = html.indexOf('Balance adjustments');
    expect(reconcileAt).toBeGreaterThan(expenseAt);
    expect(html).toContain('Net balance adjustments');
    expect(html).toContain(`+${formatMMK(4000)}`);
    // Reconcile amounts appear only at/after the reconcile heading.
    expect(html.indexOf(formatMMK(7000))).toBeGreaterThan(reconcileAt);
    expect(html.indexOf(formatMMK(3000))).toBeGreaterThan(reconcileAt);
  });
});

describe('statement HTML carries the item lines (v7.6.78)', () => {
  it('sub-rows render with labels, price x qty text and signed amounts', () => {
    const html = buildStatementHtml(fixture(), 'en', 'All wallets', 'No filters applied');
    expect(html).toContain('Rice');
    expect(html).toContain('2 × 25,000 MMK ခု');
    expect(html).toContain('Market note');
    expect(html).toContain('Soap');
    expect(html).toContain('3 × 10,000 MMK ခု');
    // The split annotation on the parent row is kept.
    expect(html).toContain('Split ×3');
  });

  it('the print view splits details by type, shares row rendering, and adds only the item classes', () => {
    expect(PRINT_SRC).toContain('const incomeGroups = groupStatementDetails({ ...data, details: mainDetails.filter((r) => r.type === \'income\') }, generalLabel);');
    expect(PRINT_SRC).toContain('const expenseGroups = groupStatementDetails({ ...data, details: mainDetails.filter((r) => r.type === \'expense\') }, generalLabel);');
    expect(PRINT_SRC).toContain("pick('ဝင်ငွေစာရင်း', 'Income', lang)");
    expect(PRINT_SRC).toContain("pick('ထွက်ငွေစာရင်း', 'Expense', lang)");
    expect(PRINT_SRC).toContain("pick('ဝင်ငွေ စုစုပေါင်း', 'Income total', lang)");
    expect(PRINT_SRC).toContain("pick('ထွက်ငွေ စုစုပေါင်း', 'Expense total', lang)");
    expect(PRINT_SRC).toContain('<DetailRows groups={incomeGroups} lang={lang} />');
    expect(PRINT_SRC).toContain('<DetailRows groups={expenseGroups} lang={lang} />');
    expect(PRINT_SRC).toContain('<DetailRows groups={reconcileGroups} lang={lang} />');
    expect(PRINT_SRC).not.toContain('groups.length');
    expect(PRINT_SRC).toContain('stmt-item-row');
    expect(PRINT_SRC).toContain('stmt-item-label');
    expect(PRINT_SRC).toContain('stmt-item-detail');
    // No hooks, state or browser APIs in the shared renderer.
    expect(PRINT_SRC).not.toContain('useState');
    expect(PRINT_SRC).not.toContain('useEffect');
  });

  it('the preview reuses the print view with no duplicated detail table', () => {
    expect(PREVIEW_SRC).toContain('StatementPrintView');
    expect(PREVIEW_SRC).toContain('<StatementPrintView data={data} lang={lang} walletScopeLabel={walletScopeLabel} filterScopeLabel={filterScopeLabel} />');
    expect(PREVIEW_SRC).not.toContain('stmt-table');
    expect(PREVIEW_SRC).not.toContain('stmt-item-row');
  });

  it('every stmt-* class the print view uses has a rule in the frozen share CSS and the app CSS', () => {
    const used = new Set<string>();
    for (const m of PRINT_SRC.matchAll(/stmt-[a-z-]+/g)) used.add(m[0]);
    expect(used).toContain('stmt-item-row');
    expect(used).toContain('stmt-item-label');
    expect(used).toContain('stmt-item-detail');
    for (const cls of used) {
      expect(SHARE_SRC, `missing frozen rule for .${cls}`).toContain(`.${cls}`);
      expect(CSS_SRC, `missing app CSS rule for .${cls}`).toContain(`.${cls}`);
    }
  });
});
