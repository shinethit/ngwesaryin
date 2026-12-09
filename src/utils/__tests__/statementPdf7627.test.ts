// [v7.6.27] PDF statement export — pure aggregation for the Reports
// print view. Category % is a share of TOTAL expense; sub-category %
// is a share of the PARENT category (parent = 100%). Split-aware via
// getSplitAttribution, transfers excluded — the same rules the
// Donut chart uses, so statement numbers match on-screen Reports.
// Wiring pins are source-text assertions (no test renderer in this
// repo; vitest node env). NO path comparisons: sources are read via
// new URL(..., import.meta.url).
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import {
  buildStatementData,
  flowShares,
  groupStatementDetails,
  percentOf,
} from '../statementData';
import {
  isIOS,
  isPrintBlockedEnvironment,
  STATEMENT_PREVIEW_HASH,
  STATEMENT_PREVIEW_KEY,
} from '../printFallback';
import type { Category, Transaction } from '../../types';
import {
  VERSION_HISTORY,
  CURRENT_APP_VERSION,
  CURRENT_BUILD_NUMBER,
} from '../../data/versionHistory';

const ANALYTICS_SRC = readFileSync(
  new URL('../../components/AnalyticsView.tsx', import.meta.url),
  'utf8',
);
const PRINT_VIEW_SRC = readFileSync(
  new URL('../../components/StatementPrintView.tsx', import.meta.url),
  'utf8',
);
const CSS_SRC = readFileSync(new URL('../../index.css', import.meta.url), 'utf8');
const FALLBACK_SRC = readFileSync(
  new URL('../printFallback.ts', import.meta.url),
  'utf8',
);
const PREVIEW_SRC = readFileSync(
  new URL('../../components/StatementPrintPreview.tsx', import.meta.url),
  'utf8',
);
const PACKAGE_JSON = readFileSync(
  new URL('../../../package.json', import.meta.url),
  'utf8',
);
const VERSION_JSON = JSON.parse(
  readFileSync(new URL('../../../public/version.json', import.meta.url), 'utf8'),
);

const CATEGORIES: Category[] = [
  {
    id: 'cat_food',
    name: 'အစားအသောက်',
    nameEn: 'Food',
    type: 'expense',
    icon: 'Utensils',
    color: '#f00',
    subCategories: [
      { id: 'sub_snack', name: 'သွားရည်စာ', nameEn: 'Snacks' },
      { id: 'sub_meals', name: 'အစားအစာ', nameEn: 'Meals' },
    ],
  },
  {
    id: 'cat_shopping',
    name: 'ဈေးဝယ်',
    nameEn: 'Shopping',
    type: 'expense',
    icon: 'ShoppingBag',
    color: '#00f',
    subCategories: [],
  },
  {
    id: 'cat_salary',
    name: 'လစာ',
    nameEn: 'Salary',
    type: 'income',
    icon: 'Banknote',
    color: '#0a0',
    subCategories: [],
  },
];

function tx(partial: Partial<Transaction> & { id: string }): Transaction {
  return {
    type: 'expense',
    amount: 0,
    category: 'cat_food',
    walletId: 'w1',
    date: '2026-11-10',
    ...partial,
  } as Transaction;
}

const IDENTITY = (t: Transaction, amount: number) => amount;

describe('percentOf (v7.6.27)', () => {
  it('rounds shares like the Donut chart', () => {
    expect(percentOf(50, 200)).toBe(25);
    expect(percentOf(1, 3)).toBe(33);
    expect(percentOf(2, 3)).toBe(67);
    expect(percentOf(0, 100)).toBe(0);
  });

  it('is null when the denominator is 0 — never NaN', () => {
    expect(percentOf(5, 0)).toBeNull();
    expect(percentOf(0, 0)).toBeNull();
    expect(percentOf(5, -10)).toBeNull();
  });
});

describe('buildStatementData (v7.6.27)', () => {
  it('totals categories as a share of total expense', () => {
    const data = buildStatementData({
      transactions: [
        tx({ id: 'a', amount: 300, category: 'cat_food', subCategoryId: 'sub_snack' }),
        tx({ id: 'b', amount: 100, category: 'cat_shopping' }),
        tx({ id: 'c', type: 'income', amount: 500, category: 'cat_salary' }),
      ],
      categories: CATEGORIES,
      convertAmount: IDENTITY,
      start: null,
      end: null,
      lang: 'my',
    });
    expect(data.income).toBe(500);
    expect(data.expense).toBe(400);
    expect(data.balance).toBe(100);
    expect(data.categories.map((c) => c.categoryId)).toEqual(['cat_food', 'cat_shopping']);
    expect(data.categories[0].total).toBe(300);
    expect(data.categories[0].percent).toBe(75);
    expect(data.categories[1].percent).toBe(25);
  });

  it('sub-category % uses the parent category as 100%', () => {
    const data = buildStatementData({
      transactions: [
        tx({ id: 'a', amount: 200, category: 'cat_food', subCategoryId: 'sub_snack' }),
        tx({ id: 'b', amount: 100, category: 'cat_food', subCategoryId: 'sub_meals' }),
      ],
      categories: CATEGORIES,
      convertAmount: IDENTITY,
      start: null,
      end: null,
      lang: 'my',
    });
    const food = data.categories[0];
    expect(food.total).toBe(300);
    expect(food.subs).toHaveLength(2);
    expect(food.subs[0]).toMatchObject({ name: 'သွားရည်စာ', total: 200, percent: 67 });
    expect(food.subs[1]).toMatchObject({ name: 'အစားအစာ', total: 100, percent: 33 });
  });

  it('a split record attributes slices per category but appears once in details', () => {
    const data = buildStatementData({
      transactions: [
        tx({
          id: 's',
          amount: 300,
          category: 'cat_food',
          subCategoryId: 'sub_snack',
          splits: [
            { categoryId: 'cat_food', subCategoryId: 'sub_snack', amount: 200 },
            { categoryId: 'cat_shopping', amount: 100 },
          ],
        }),
      ],
      categories: CATEGORIES,
      convertAmount: IDENTITY,
      start: null,
      end: null,
      lang: 'my',
    });
    expect(data.expense).toBe(300);
    expect(data.categories).toHaveLength(2);
    expect(data.categories.find((c) => c.categoryId === 'cat_food')?.total).toBe(200);
    expect(data.categories.find((c) => c.categoryId === 'cat_shopping')?.total).toBe(100);
    expect(data.details).toHaveLength(1);
    expect(data.details[0]).toMatchObject({ amount: 300, isSplit: true, splitCount: 2 });
    // Summary foots to the detail total.
    expect(data.details.reduce((s, d) => s + d.amount, 0)).toBe(data.expense);
  });

  it('excludes transfers from totals, summaries, and details', () => {
    const data = buildStatementData({
      transactions: [
        tx({ id: 'a', amount: 100, category: 'cat_food' }),
        tx({ id: 't1', amount: 999, category: 'cat_transfer', isTransfer: true }),
        tx({ id: 't2', type: 'income', amount: 888, category: 'cat_transfer' }),
      ],
      categories: CATEGORIES,
      convertAmount: IDENTITY,
      start: null,
      end: null,
      lang: 'my',
    });
    expect(data.expense).toBe(100);
    expect(data.income).toBe(0);
    expect(data.details.map((d) => d.id)).toEqual(['a']);
  });

  it('income-only period: no expense sections, percents stay well-defined', () => {
    const data = buildStatementData({
      transactions: [tx({ id: 'a', type: 'income', amount: 500, category: 'cat_salary' })],
      categories: CATEGORIES,
      convertAmount: IDENTITY,
      start: null,
      end: null,
      lang: 'my',
    });
    expect(data.income).toBe(500);
    expect(data.expense).toBe(0);
    expect(data.balance).toBe(500);
    expect(data.categories).toEqual([]);
    expect(data.details).toHaveLength(1);
  });

  it('empty period still builds with zeros and an empty list', () => {
    const data = buildStatementData({
      transactions: [],
      categories: CATEGORIES,
      convertAmount: IDENTITY,
      start: '2026-11-01',
      end: '2026-11-30',
      lang: 'en',
    });
    expect(data).toMatchObject({ income: 0, expense: 0, balance: 0 });
    expect(data.categories).toEqual([]);
    expect(data.details).toEqual([]);
  });

  it('date bounds are inclusive; out-of-range records are dropped', () => {
    const data = buildStatementData({
      transactions: [
        tx({ id: 'before', amount: 1, date: '2026-10-31' }),
        tx({ id: 'start', amount: 2, date: '2026-11-01' }),
        tx({ id: 'mid', amount: 4, date: '2026-11-15' }),
        tx({ id: 'end', amount: 8, date: '2026-11-30' }),
        tx({ id: 'after', amount: 16, date: '2026-12-01' }),
      ],
      categories: CATEGORIES,
      convertAmount: IDENTITY,
      start: '2026-11-01',
      end: '2026-11-30',
      lang: 'my',
    });
    expect(data.details.map((d) => d.id)).toEqual(['start', 'mid', 'end']);
    expect(data.expense).toBe(14);
  });

  it('omits categories with no spend in the period', () => {
    const data = buildStatementData({
      transactions: [tx({ id: 'a', amount: 50, category: 'cat_food' })],
      categories: CATEGORIES,
      convertAmount: IDENTITY,
      start: null,
      end: null,
      lang: 'my',
    });
    expect(data.categories.map((c) => c.categoryId)).toEqual(['cat_food']);
  });

  it('orders details oldest-first and labels items, then note, then category', () => {
    const data = buildStatementData({
      transactions: [
        tx({ id: 'new', amount: 1, date: '2026-11-20', note: 'late note' }),
        tx({
          id: 'old',
          amount: 2,
          date: '2026-11-05',
          note: 'ignored note',
          items: [
            { name: 'Rice', price: 1, quantity: 1, amount: 1 },
            { name: 'Oil', price: 1, quantity: 1, amount: 1 },
            { name: 'Salt', price: 1, quantity: 1, amount: 1 },
          ],
        }),
        tx({ id: 'nonote', amount: 3, date: '2026-11-06', category: 'cat_shopping' }),
      ],
      categories: CATEGORIES,
      convertAmount: IDENTITY,
      start: null,
      end: null,
      lang: 'en',
    });
    expect(data.details.map((d) => d.id)).toEqual(['old', 'nonote', 'new']);
    expect(data.details[0].label).toBe('Rice · Oil · +1');
    expect(data.details[1].label).toBe('Shopping');
    expect(data.details[2].label).toBe('late note');
  });

  it('falls back to the real category name in Myanmar, not the legacy display map', () => {
    // Regression: detailLabel used to pass [] as the category list, so
    // the fallback map supplied the legacy name ('အစားအသောက်နှင့်
    // ကုန်စုံ' for cat_food) instead of the user's category name.
    // In English the two coincide ('Shopping'), which hid the bug.
    const data = buildStatementData({
      transactions: [tx({ id: 'nonote', amount: 3, date: '2026-11-06', category: 'cat_food' })],
      categories: CATEGORIES,
      convertAmount: IDENTITY,
      start: null,
      end: null,
      lang: 'my',
    });
    expect(data.details).toHaveLength(1);
    expect(data.details[0].label).toBe('အစားအသောက်');
    expect(data.details[0].categoryName).toBe('အစားအသောက်');
  });

  it('groups a missing sub-category under General', () => {
    const data = buildStatementData({
      transactions: [tx({ id: 'a', amount: 70, category: 'cat_food' })],
      categories: CATEGORIES,
      convertAmount: IDENTITY,
      start: null,
      end: null,
      lang: 'my',
    });
    expect(data.categories[0].subs).toHaveLength(1);
    expect(data.categories[0].subs[0].name).toBe('အထွေထွေ');
    expect(data.categories[0].subs[0].percent).toBe(100);
  });

  it('converts each slice through the injected converter', () => {
    const data = buildStatementData({
      transactions: [
        tx({ id: 'usd', amount: 10, walletId: 'w-usd', category: 'cat_food' }),
        tx({ id: 'mmk', amount: 5000, walletId: 'w1', category: 'cat_food' }),
      ],
      categories: CATEGORIES,
      convertAmount: (t, amount) => (t.walletId === 'w-usd' ? amount * 4000 : amount),
      start: null,
      end: null,
      lang: 'my',
    });
    expect(data.expense).toBe(45000);
  });
});

describe('statement print wiring (v7.6.27)', () => {
  it('Reports has a PDF button, a statement period, and a print portal', () => {
    expect(ANALYTICS_SRC).toContain('PDF ထုတ်ယူမည်');
    expect(ANALYTICS_SRC).toContain('Export PDF');
    expect(ANALYTICS_SRC).toContain('ngwe-print-root');
    expect(ANALYTICS_SRC).toContain('StatementPrintView');
    expect(ANALYTICS_SRC).toContain('buildStatementData');
    expect(ANALYTICS_SRC).toContain('createPortal');
    expect(ANALYTICS_SRC).toContain('afterprint');
    expect(ANALYTICS_SRC).toContain('window.print');
    expect(ANALYTICS_SRC).toContain('statementPeriod');
  });

  it('the print view renders the donut, the stacked-column chart, the regrouped detail, and the split marker', () => {
    expect(PRINT_VIEW_SRC).toContain('စာရင်းရှင်းတမ်း');
    expect(PRINT_VIEW_SRC).toContain('Statement');
    expect(PRINT_VIEW_SRC).toContain('ခွဲရေး');
    expect(PRINT_VIEW_SRC).toContain('formatMMK');
    expect(PRINT_VIEW_SRC).toContain('stmt-donut');
    expect(PRINT_VIEW_SRC).toContain('stmt-chart-svg');
    expect(PRINT_VIEW_SRC).not.toContain('stmt-bar-fill');
    expect(PRINT_VIEW_SRC).toContain('stmt-group-row');
    expect(PRINT_VIEW_SRC).toContain('stmt-subhead-row');
    expect(PRINT_VIEW_SRC).toContain('groupStatementDetails');
    expect(PRINT_VIEW_SRC).toContain('flowShares');
    expect(PRINT_VIEW_SRC).not.toContain('stmt-totals');
    expect(PRINT_VIEW_SRC).not.toContain('stmt-cat-row');
    expect(PRINT_VIEW_SRC).not.toContain('stmt-date-row');
  });

  it('print CSS hides app chrome, shows only the statement, and forces A4', () => {
    expect(CSS_SRC).toContain('@media print');
    expect(CSS_SRC).toContain('body > *:not(#ngwe-print-root)');
    expect(CSS_SRC).toContain('#ngwe-print-root');
    expect(CSS_SRC).toContain('break-inside: avoid');
    expect(CSS_SRC).toContain('@page');
    expect(CSS_SRC).toContain('size: A4');
    expect(CSS_SRC).toContain('#ngwe-preview-root');
    expect(CSS_SRC).toContain('stmt-no-print');
    expect(CSS_SRC).toContain('stmt-chart-svg');
    expect(CSS_SRC).toContain('stmt-donut-balance');
  });

  it('adds no PDF/image library dependency', () => {
    expect(PACKAGE_JSON).not.toContain('jspdf');
    expect(PACKAGE_JSON).not.toContain('html2canvas');
    expect(PACKAGE_JSON).not.toContain('html-to-image');
  });

  it('prints synchronously in the tap gesture and falls back on iOS standalone', () => {
    expect(ANALYTICS_SRC).toContain('flushSync');
    expect(ANALYTICS_SRC).toContain('isPrintBlockedEnvironment');
    expect(ANALYTICS_SRC).toContain('StatementPrintPreview');
    expect(ANALYTICS_SRC).toContain('saveStatementPreview');
    expect(ANALYTICS_SRC).toContain('isPrintPreviewHash');
    expect(FALLBACK_SRC).toContain('display-mode: standalone');
    expect(FALLBACK_SRC).toContain('navigator.standalone');
    expect(PREVIEW_SRC).toContain('ngwe-preview-root');
    expect(PREVIEW_SRC).toContain('Open in browser');
    expect(PREVIEW_SRC).toContain('Browser မှာ ဖွင့်မည်');
    expect(PREVIEW_SRC).toContain('stmt-no-print');
  });
});

describe('flowShares (v7.6.36)', () => {
  it('splits the flow between income and expense only', () => {
    expect(flowShares(300, 100)).toEqual({ incomeShare: 0.75, expenseShare: 0.25 });
    expect(flowShares(500, 0)).toEqual({ incomeShare: 1, expenseShare: 0 });
    expect(flowShares(0, 400)).toEqual({ incomeShare: 0, expenseShare: 1 });
  });

  it('is zeroed when there is no flow — never NaN', () => {
    expect(flowShares(0, 0)).toEqual({ incomeShare: 0, expenseShare: 0 });
  });
});

describe('groupStatementDetails (v7.6.36)', () => {
  const general = 'အထွေထွေ';
  function grouped() {
    const data = buildStatementData({
      transactions: [
        tx({ id: 'f1', amount: 300, date: '2026-11-02', category: 'cat_food', subCategoryId: 'sub_meals' }),
        tx({ id: 'f2', amount: 100, date: '2026-11-01', category: 'cat_food', subCategoryId: 'sub_snack' }),
        tx({ id: 'f3', amount: 50, date: '2026-11-03', category: 'cat_food' }),
        tx({ id: 's1', amount: 200, date: '2026-11-02', category: 'cat_shopping' }),
        tx({ id: 'i1', type: 'income', amount: 900, date: '2026-11-01', category: 'cat_salary' }),
        tx({ id: 'i2', type: 'income', amount: 100, date: '2026-11-04', category: 'cat_salary' }),
      ],
      categories: CATEGORIES,
      convertAmount: IDENTITY,
      start: null,
      end: null,
      lang: 'my',
    });
    return groupStatementDetails(data, general);
  }

  it('orders categories by chart order, then income-only categories by total desc', () => {
    const groups = grouped();
    expect(groups.map((g) => g.categoryName)).toEqual([
      'အစားအသောက်',
      'ဈေးဝယ်',
      'လစာ',
    ]);
  });

  it('orders sub-categories by chart order and groups missing subs under General', () => {
    const groups = grouped();
    const food = groups[0];
    expect(food.subs.map((s) => s.subName)).toEqual(['အစားအစာ', 'သွားရည်စာ', 'အထွေထွေ']);
    expect(food.subs[2].rows.map((r) => r.id)).toEqual(['f3']);
  });

  it('keeps records date-ascending inside each sub-group', () => {
    const groups = grouped();
    const salary = groups[2];
    expect(salary.subs).toHaveLength(1);
    expect(salary.subs[0].subName).toBe('အထွေထွေ');
    expect(salary.subs[0].rows.map((r) => r.id)).toEqual(['i1', 'i2']);
  });

  it('keeps every detail row exactly once', () => {
    const groups = grouped();
    const ids = groups.flatMap((g) => g.subs.flatMap((s) => s.rows.map((r) => r.id)));
    expect(ids.sort()).toEqual(['f1', 'f2', 'f3', 'i1', 'i2', 's1']);
  });
});

describe('iOS print fallback detection (v7.6.36)', () => {
  const base = {
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15',
    maxTouchPoints: 5,
    hasPrintFunction: true,
  };

  it('blocks print for iOS standalone (display-mode and legacy flag)', () => {
    expect(isPrintBlockedEnvironment({ ...base, standalone: false, displayModeStandalone: true })).toBe(true);
    expect(isPrintBlockedEnvironment({ ...base, standalone: true, displayModeStandalone: false })).toBe(true);
  });

  it('does not block iOS Safari browser mode', () => {
    expect(isPrintBlockedEnvironment({ ...base, standalone: false, displayModeStandalone: false })).toBe(false);
  });

  it('does not block Android standalone or desktop', () => {
    expect(
      isPrintBlockedEnvironment({
        userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 Chrome/120 Mobile Safari/537.36',
        standalone: false,
        displayModeStandalone: true,
        maxTouchPoints: 5,
        hasPrintFunction: true,
      }),
    ).toBe(false);
    expect(
      isPrintBlockedEnvironment({
        userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36',
        standalone: false,
        displayModeStandalone: false,
        maxTouchPoints: 0,
        hasPrintFunction: true,
      }),
    ).toBe(false);
  });

  it('blocks when there is no print function at all', () => {
    expect(
      isPrintBlockedEnvironment({ ...base, standalone: false, displayModeStandalone: false, hasPrintFunction: false }),
    ).toBe(true);
  });

  it('treats iPadOS desktop-mode UAs as iOS', () => {
    expect(isIOS({ userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15) AppleWebKit/605.1.15', maxTouchPoints: 5 })).toBe(true);
    expect(isIOS({ userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15) AppleWebKit/605.1.15', maxTouchPoints: 0 })).toBe(false);
  });

  it('uses a stable storage key and hash for the restore link', () => {
    expect(STATEMENT_PREVIEW_KEY).toBe('ngwe_statement_preview');
    expect(STATEMENT_PREVIEW_HASH).toBe('#ngwe-print-preview');
  });
});

// ---------- Version bump to v7.6.41 (build 355) ----------

describe('Version bump to v7.6.41 (build 355)', () => {
  it('version constants and history entry match version.json', () => {
    expect(CURRENT_APP_VERSION).toBe('v7.6.89');
    expect(CURRENT_BUILD_NUMBER).toBe(403);
    expect(VERSION_JSON.version).toBe('v7.6.89');
    expect(VERSION_JSON.buildNumber).toBe(403);
    const entry = VERSION_HISTORY[0];
    expect(entry.version).toBe('v7.6.89');
    expect(entry.buildNumber).toBe(403);
    expect(entry.releaseDate).toBe('2026-12-08');
    expect(entry.tag).toBe('feature');
    expect(entry.titleMy).toBe("စုငွေအိုးထဲ ပိုက်ဆံအိတ်ကနေ တိုက်ရိုက် ပို့နိုင်ပြီ၊ ကဏ္ဍခွဲ ပျောက်တာ ပြင်ပြီး၊ ဆိုင်စုံ အားလုံး တစ်ခါတည်း ပေါင်းနိုင်ပြီ");
    expect(entry.titleEn).toBe("Send to a savings pot straight from a wallet, lost sub-categories fixed, and merge all duplicate shops at once");
    expect(entry.changesMy).toEqual(VERSION_JSON.changesMy);
    expect(entry.changesEn).toEqual(VERSION_JSON.changesEn);
    expect(entry.changesMy).toHaveLength(1);
    expect(entry.changesEn).toHaveLength(1);
    expect(entry.changesMy[0]).toBe(
      "ဘာကြောင့် ဖြစ်ရတာလဲ — စုငွေအိုးထဲ ငွေပို့တဲ့ ရွေးစရာက အိုးကတ်ထဲမှာသာ ရှိပြီး ပိုက်ဆံအိတ်ဘက်ကနေ ပို့လို့ မရခဲ့သလို၊ ခေါင်းစဉ်ဘေးက ရှင်းပြချက်စာကလည်း ပိုက်ဆံအိတ်လက်ကျန်ကို လုံးဝ မထိဘူးလို့ မှားယွင်းစွာ ရေးထားခဲ့ပါတယ်။ ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — ပိုက်ဆံအိတ် ကတ်တိုင်းမှာ \"အိုးထဲ ပို့မည်\" ခလုတ် ထည့်လိုက်ပါပြီ — အိုးရွေး၊ ပမာဏထည့်၊ ပို့လိုက်ရုံနဲ့ အရင်က အိုးကတ်ထဲက လမ်းကြောင်းအတိုင်း မှတ်တမ်းအစစ်နဲ့ အိုးလက်ကျန် နှစ်ခုလုံး တက်ပါတယ် — အိုးဖောင်မှာလည်း \"ခြေရာခံခြင်းသာ (ပိုက်ဆံအိတ် မထိပါ)\" နဲ့ \"ပိုက်ဆံအိတ်မှ လွှဲမည်\" ဆိုတဲ့ ရွေးချယ်မှု နှစ်ခုကို သိမ်းခင်မှာ ရှင်းရှင်းလင်းလင်း ပြပြီး ပုံသေကတော့ ခြေရာခံခြင်းသာ အတိုင်း ကျန်ပါတယ် — ခေါင်းစဉ်စာကိုလည်း ပိုက်ဆံအိတ် ရွေးရင် ငွေ တကယ် ရွေ့တယ်လို့ ပြင်လိုက်ပါတယ်။ စမ်းသပ်စစ်ဆေးမှု ရလဒ် — ပိုက်ဆံအိတ်ကနေ ပို့တဲ့ လမ်းကြောင်းကို အလိုအလျောက် စမ်းသပ်မှုများနဲ့ အတည်ပြုထားပါတယ် — ဖုန်းအစစ်မှာ ပိုက်ဆံအိတ်ကနေ အိုးထဲ တိုက်ရိုက် ပို့တာ စစ်ဆေးရန် ကျန်နေပါသေးတယ်။ ဘာကြောင့် ဖြစ်ရတာလဲ — Premium နဲ့ ကဏ္ဍခွဲ အသစ်ထည့်ပြီးမှ Cloud က ဟောင်းနေတဲ့ ကဏ္ဍမှတ်တမ်း ရောက်လာရင် ပေါင်းစည်းမှုက ကဏ္ဍခွဲစာရင်း အလုံးလိုက် အစားထိုးပစ်လို့ အသစ်ထည့်ထားတဲ့ ကဏ္ဍခွဲ ပျောက်သွားခဲ့ပါတယ် — ခေတ္တစောင့်ဆိုင်းနေတဲ့ ပေးပို့မှုရှိရှိ၊ မရှိရှိ အတူတူ ဖြစ်ခဲ့ပါတယ်။ ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — ကဏ္ဍပေါင်းစည်းမှု နှစ်နေရာလုံးမှာ ကဏ္ဍခွဲတွေကို id အလိုက် ပေါင်းစည်းလိုက်ပါပြီ (ပြည်တွင်း ∪ Cloud) — စာသားကွက်တွေ ကွဲရင် အသစ်ဆုံး မှတ်တမ်းကို ယူပါတယ် — တခြား အရာတွေရဲ့ ပေါင်းစည်းမှုကို လုံးဝ မထိပါ — ပြီးတော့ ကဏ္ဍရွေးတဲ့ နေရာမှာ Premium မဟုတ်သူတွေအတွက်လည်း \"ကဏ္ဍခွဲ ထည် (Premium)\" ဆိုတဲ့ သော့ခတ်ထားတဲ့ အတန်းကို ပြပေးလို့ နှိပ်ရင် အဆင့်မြှင့်တဲ့ ဝင်းဒိုး ပွင့်ပါတယ် (ကန့်သတ်ချက် အဓိပ္ပာယ် လုံးဝ မပြောင်းပါ)။ စမ်းသပ်စစ်ဆေးမှု ရလဒ် — ပေါင်းစည်းမှု စည်းမျဉ်းအသစ်ကို ပေးပို့မှု အခြေအနေ သုံးမျိုးလုံး၊ Cloud ဟောင်း/အသစ်၊ cache မှ ရောက်လာတဲ့ အခြေအနေတွေနဲ့ အလိုအလျောက် စမ်းသပ်မှုများနဲ့ အတည်ပြုထားပါတယ် — အသုံးပြုသူရဲ့ ဖုန်းမှာ Cloud ဟောင်းကြောင့် ပျောက်ခဲ့တဲ့ ဖြစ်ရပ် အတည်ပြုရန် ကျန်နေပါသေးတယ်။ ဘာကြောင့် ဖြစ်ရတာလဲ — အသေးစိတ်ဖြည့်ဖို့ \"အခု ဖြည့်မည်\" နှိပ်လိုက်ရင် ဆိုင်များစာမျက်နှာကို ဖွင့်တဲ့ အချက်ပြမှုက ဆိုင်များမြင်ကွင်း ပထမဆုံး ဖွင့်တဲ့ အချိန်မှာ နားထောင်သူ မရှိသေးလို့ ဆုံးရှုံးသွားပြီး ဆိုင်စာရင်း အကုန်လုံးပေါ်တဲ့ စာမျက်နှာမှာသာ ရပ်နေခဲ့ပါတယ်။ ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — ဖြည့်ရမယ့် ဆိုင်နာမည်ကို မျက်နှာပြင် အခြေအနေအဖြစ် သယ်သွားပြီး ဆိုင်များမြင်ကွင်း ဖွင့်လာတာနဲ့ အဲဒီဆိုင်ရဲ့ အသေးစိတ်ဖောင်ကို တိုက်ရိုက် ဖွင့်ပေးပါတယ် — ရှိပြီးသား ဆိုင်မှတ်တမ်းဆို အဲဒီမှတ်တမ်းကို ပြင်ဖို့ ဖွင့်ပြီး၊ မရှိသေးရင် နာမည်ဖြည့်ပြီးသား ဖောင်အသစ် ဖွင့်ပါတယ် — သတိပေးချက်စနစ်ကိုယ်တိုင် လုံးဝ မပြောင်းပါ။ စမ်းသပ်စစ်ဆေးမှု ရလဒ် — ဆိုင်များ tab ကို တစ်ခါမှ မဖွင့်ဖူးတဲ့ အခြေအနေကနေ \"အခု ဖြည့်မည်\" နှိပ်တာ အဲဒီဆိုင်ရဲ့ ဖောင်ကို ဖွင့်ကြောင်း အလိုအလျောက် စမ်းသပ်မှုနဲ့ အတည်ပြုထားပါတယ်။ ဘာကြောင့် ဖြစ်ရတာလဲ — ထပ်နေတဲ့ ဆိုင်တွေကို တစ်စုံချင်းသာ ပေါင်းလို့ ရခဲ့လို့ ဆိုင်စုံများများ ထပ်နေရင် တစ်စုံချင်း အကြိမ်ကြိမ် လုပ်ရပါတယ်။ ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — \"အားလုံး ပေါင်းမည်\" ခလုတ် အသစ် ထည့်လိုက်ပါပြီ — စကင်ဖတ်ပြီး ပေါင်းလို့ရတဲ့ စုံတစ်ခု တွေ့မှ ဖွင့်ပါတယ် — ပေါင်းမယ့် စုံအားလုံးနဲ့ ပေါင်း၍ မရတဲ့ စုံတွေကို အကြောင်းပြချက်နဲ့တကွ တစ်စုတည်း ပြပြီး အရေအတွက်ပါတဲ့ အတည်ပြုချက်တစ်ခု တောင်းပြီးမှ ပေါင်းပါတယ် — ဖုန်း တူတာ ဒါမှမဟုတ် မြို့နယ် တူတာ မရှိတဲ့ စုံကို ဘယ်တော့မှ မပေါင်းပါ — သုံးဆိုင်ထပ်နေတဲ့ အုပ်စုတွေကို တစ်စုံချင်း အစဉ်လိုက် ပေါင်းပြီး အုပ်စုတိုင်းကြားမှာ အချက်အလက်ကို ပြန်ဖတ်ပါတယ် — ပေါင်းပြီး / ပေါင်း၍ မရ ဘယ်နှစ်စုံဆိုတာ အကျဉ်းချုပ် ပြပါတယ် — စကင်ဖတ်ခြင်းက တောင်းဆိုမှသာ ဖြစ်ပြီး အလိုအလျောက် စကင်ဖတ်/ပေါင်းခြင်း လုံးဝ မရှိပါ။ စမ်းသပ်စစ်ဆေးမှု ရလဒ် — အားလုံးပေါင်းတဲ့ အစီအစဉ်၊ ထောက်ခံချက် စစ်ဆေးမှုနဲ့ သုံးဆိုင်အုပ်စု ပေါင်းစည်းမှုတို့ကို အလိုအလျောက် စမ်းသပ်မှုများနဲ့ အတည်ပြုထားပါတယ် — အစစ်အမှန် ထပ်နေတဲ့ ဆိုင်စုံတွေနဲ့ ဖုန်းပေါ်မှာ တိုက်ရိုက် စစ်ဆေးရန် ကျန်နေပါသေးတယ်။",
    );
    expect(entry.changesEn[0]).toBe(
      "Root cause — the only way to send money to a savings pot lived inside the pot card, with no path from a wallet, and the heading text wrongly said wallet balances are untouched. How it was fixed — every wallet card now has a \"Send to pot\" button: pick a pot, enter an amount, and the same real-transaction + pot-balance path the pot card uses runs — the pot entry form now also shows the choice plainly before saving, \"Tracking only (no wallet)\" versus \"Send from a wallet\", keeping tracking-only as the default, and the heading text now says picking a wallet really moves the money. Verification — the wallet-side path is covered by automated tests; sending to a pot from a wallet on a real phone is still owed. Root cause — on Premium, a newly added sub-category vanished when a stale cloud category doc arrived, because the merge replaced the whole sub-category list — in every sync-queue state, pending, dead-letter or none. How it was fixed — both category merges now union sub-categories by id (local ∪ cloud), with the newer (updatedAt, version) doc winning scalar fields; no other entity's merge is touched — and the category picker now shows non-Premium users a locked \"Add sub (Premium)\" row that opens the upsell modal (the limits contract is unchanged). Verification — the new merge rules are covered by automated tests across all three queue states, stale and fresh cloud docs, and cached snapshots; confirming the stale-cloud occurrence on the user's phone is still owed. Root cause — tapping \"Fill now\" fired the open-form event in the same tick as the tab switch, before the lazily mounted Shops view had any listener, so the tap landed on the all-shops list. How it was fixed — the shop name to fill is now carried in state and the Shops view opens THAT shop's form the moment it mounts: the existing record for editing, or a pre-filled new form when no record exists — the fill-details prompt system itself is unchanged. Verification — a Fill-now tap from a never-visited Shops tab opening that shop's form is covered by an automated test. Root cause — duplicate shops could only be merged one pair at a time, so many duplicates meant many repeated rounds. How it was fixed — a new \"Merge all\" action, enabled only after a scan found at least one mergeable pair, shows ONE summary list of every pair to merge plus refused pairs with their reasons, takes ONE confirmation carrying the counts, never merges a pair without a shared phone or matching township, merges groups of 3+ pairwise in order with a rescan between groups, and reports merged / refused counts — scanning stays on-demand, with no auto-scan and no auto-merge. Verification — the merge-all plan, the safeguard and 3-shop chaining are covered by automated tests; checking real duplicate pairs on a phone is still owed.",
    );
  });

  it('change log has no Admin content and releasedAt is present-only', () => {
    expect(VERSION_JSON.changesMy.join(' ')).not.toContain('Admin');
    expect(VERSION_JSON.changesEn.join(' ')).not.toContain('Admin');
    expect(JSON.stringify(VERSION_HISTORY[0])).not.toContain('Admin');
    expect(typeof VERSION_JSON.releasedAt).toBe('string');
    expect(VERSION_JSON.releasedAt.length).toBeGreaterThan(0);
  });
});

