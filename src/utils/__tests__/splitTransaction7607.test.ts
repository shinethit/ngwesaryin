// [v7.6.07] Split transactions — one record's total divided across
// categories. Pure-helper tests + wiring assertions (the repo
// pattern: components have no test renderer; layout behaviour is
// verified by renders). Source reads use `new URL` — NO path
// comparisons.
//
// Investigation locked in here:
// - Transaction.category is the record's category field (there is
//   NO `categoryId` on Transaction); a split row carries
//   `categoryId` and the record's `category` is the FIRST split's.
// - firestore.rules validates only id/walletId/amount/type/userId/
//   date on transaction create/update (shared-wallet block ~line
//   522, owner block ~line 646) with NO field whitelist, so the new
//   optional `splits` field needs NO rules change — the rules file
//   does not mention `splits` at all.
// - Plan-limit counting is `.length` over transaction records
//   (countCalendarMonthTransactions), so one split record counts
//   once. Day totals (TransactionsView groups) and wallet balances
//   (walletBalance) sum `t.amount` directly — unchanged.
// - Aggregation sites routed split-aware: Donut, Trend chart,
//   BudgetAnalyticsView, CurrentMonthBudgetSummaryCard,
//   NotificationModal, App badge, SpendingComparisonView (category,
//   sub-category + Free pool), MonthlySummaryChart category cost,
//   AdminPanel benchmarks (category + sub-category).
// - Deliberately whole-amount: FinancialSummaryTable (wallet sums,
//   no category grouping), SmartCalendarCard day detail (per-record
//   display), record filters/counts (primary category = record
//   identity), Price Compare / item intelligence (excluded by spec),
//   sync/merge (field carried by spread, no logic change).
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import type { Transaction } from '../../types';
import {
  defaultSplitRows,
  fillRemainderAmount,
  getSplitAttribution,
  hasSplits,
  rowsToSplits,
  shouldClearSplits,
  splitAmountMatching,
  splitRemainder,
  splitRowsFromTransaction,
  splitsTotal,
  syncSplitRowToPrimary,
  validateSplits,
} from '../transactionSplits';
import {
  VERSION_HISTORY,
  CURRENT_APP_VERSION,
  CURRENT_BUILD_NUMBER,
} from '../../data/versionHistory';

const VERSION_JSON = JSON.parse(
  readFileSync(new URL('../../../public/version.json', import.meta.url), 'utf8'),
);

const TYPES_SRC = readFileSync(new URL('../../types.ts', import.meta.url), 'utf8');
const HELPER_SRC = readFileSync(new URL('../transactionSplits.ts', import.meta.url), 'utf8');
const TXMODAL_SRC = readFileSync(
  new URL('../../components/TransactionModal.tsx', import.meta.url),
  'utf8',
);
const TXVIEW_SRC = readFileSync(
  new URL('../../components/TransactionsView.tsx', import.meta.url),
  'utf8',
);
const RULES_SRC = readFileSync(
  new URL('../../../firestore.rules', import.meta.url),
  'utf8',
);
const HANDLERS_SRC = readFileSync(
  new URL('../../hooks/useTransactionHandlers.ts', import.meta.url),
  'utf8',
);
const SHARED_SVC_SRC = readFileSync(
  new URL('../../lib/sharedWalletService.ts', import.meta.url),
  'utf8',
);
const WALLET_BALANCE_SRC = readFileSync(new URL('../walletBalance.ts', import.meta.url), 'utf8');

function makeTx(overrides: Partial<Transaction> = {}): Transaction {
  return {
    id: 'tx_1',
    type: 'expense',
    amount: 100000,
    category: 'cat_food',
    walletId: 'cash',
    date: '2026-11-22',
    createdAt: 1,
    ...overrides,
  };
}

describe('getSplitAttribution', () => {
  it('falls back to the whole amount under the record category', () => {
    const tx = makeTx({ amount: 50000, category: 'cat_food', subCategoryId: 'sub_a' });
    expect(getSplitAttribution(tx)).toEqual([
      { categoryId: 'cat_food', subCategoryId: 'sub_a', amount: 50000, note: undefined },
    ]);
    // No category at all resolves to 'other', like the donut/trend code.
    expect(getSplitAttribution(makeTx({ category: '' }))[0].categoryId).toBe('other');
  });

  it('returns one attribution per split row, in stored order', () => {
    const tx = makeTx({
      splits: [
        { categoryId: 'cat_food', subCategoryId: 'sub_a', amount: 60000 },
        { categoryId: 'cat_household', amount: 40000, note: 'soap' },
      ],
    });
    expect(getSplitAttribution(tx)).toEqual([
      { categoryId: 'cat_food', subCategoryId: 'sub_a', amount: 60000, note: undefined },
      { categoryId: 'cat_household', subCategoryId: undefined, amount: 40000, note: 'soap' },
    ]);
  });

  it('an empty splits array falls back to whole-amount behaviour', () => {
    expect(getSplitAttribution(makeTx({ splits: [] }))).toHaveLength(1);
    expect(getSplitAttribution(makeTx({ splits: [] }))[0].amount).toBe(100000);
  });

  it('duplicate categories are NOT merged — aggregation sums them', () => {
    const tx = makeTx({
      splits: [
        { categoryId: 'cat_food', amount: 30000 },
        { categoryId: 'cat_food', subCategoryId: 'sub_b', amount: 20000 },
      ],
    });
    const attrs = getSplitAttribution(tx);
    expect(attrs).toHaveLength(2);
    expect(splitAmountMatching(tx, (a) => a.categoryId === 'cat_food')).toBe(50000);
  });

  it('a non-finite split amount contributes 0, never NaN', () => {
    const tx = makeTx({
      splits: [
        { categoryId: 'cat_food', amount: NaN },
        { categoryId: 'cat_household', amount: 40000 },
      ],
    });
    expect(splitAmountMatching(tx, () => true)).toBe(40000);
  });
});

describe('splitsTotal / splitRemainder', () => {
  it('sums split amounts; absent splits total 0', () => {
    expect(splitsTotal([{ categoryId: 'a', amount: 60000 }, { categoryId: 'b', amount: 40000 }])).toBe(100000);
    expect(splitsTotal(undefined)).toBe(0);
    expect(splitsTotal([])).toBe(0);
  });

  it('remainder is total minus splits', () => {
    expect(splitRemainder(100000, [{ categoryId: 'a', amount: 60000 }])).toBe(40000);
    expect(splitRemainder(100000, [{ categoryId: 'a', amount: 100000 }])).toBe(0);
    expect(splitRemainder(100000, undefined)).toBe(100000);
  });
});

describe('validateSplits', () => {
  const balanced = [
    { categoryId: 'cat_food', amount: 60000 },
    { categoryId: 'cat_household', amount: 40000 },
  ];

  it('accepts balanced splits summing exactly to the total', () => {
    expect(validateSplits(balanced, 100000)).toBeNull();
  });

  it('rejects an unbalanced sum — even 1 kyat off, no tolerance', () => {
    expect(validateSplits(balanced, 99999)).toBe('unbalanced');
    expect(validateSplits(balanced, 100001)).toBe('unbalanced');
    expect(validateSplits([{ categoryId: 'a', amount: 99999 }], 100000)).toBe('unbalanced');
  });

  it('rejects empty splits', () => {
    expect(validateSplits([], 100000)).toBe('empty');
    expect(validateSplits(undefined, 100000)).toBe('empty');
  });

  it('rejects a row without a category', () => {
    expect(validateSplits([{ categoryId: '', amount: 100000 }], 100000)).toBe('missing-category');
  });

  it('rejects zero and negative amounts', () => {
    expect(validateSplits([{ categoryId: 'a', amount: 0 }], 0)).toBe('non-positive-amount');
    expect(validateSplits([{ categoryId: 'a', amount: -5000 }], -5000)).toBe('non-positive-amount');
    expect(
      validateSplits(
        [
          { categoryId: 'a', amount: 60000 },
          { categoryId: 'b', amount: 0 },
        ],
        60000,
      ),
    ).toBe('non-positive-amount');
  });

  it('float representation noise does not unbalance a kyat-exact split', () => {
    // 33333.33 + 66666.67 is not exactly 100000 in binary floats.
    expect(
      validateSplits(
        [
          { categoryId: 'a', amount: 33333.33 },
          { categoryId: 'b', amount: 66666.67 },
        ],
        100000,
      ),
    ).toBeNull();
  });

  it('a single row equal to the total is valid', () => {
    expect(validateSplits([{ categoryId: 'a', amount: 100000 }], 100000)).toBeNull();
  });
});

describe('form-row helpers', () => {
  it('defaultSplitRows gives 2 rows, row 1 mirroring the primary category', () => {
    const rows = defaultSplitRows('cat_food', 'sub_a');
    expect(rows).toHaveLength(2);
    expect(rows[0]).toEqual({ categoryId: 'cat_food', subCategoryId: 'sub_a', amount: '', note: '', shopName: '', itemName: '', price: '', quantity: '1', unit: 'ခု' });
    expect(rows[1]).toEqual({ categoryId: '', subCategoryId: '', amount: '', note: '', shopName: '', itemName: '', price: '', quantity: '1', unit: 'ခု' });
  });

  it('splitRowsFromTransaction restores rows; old records restore to null (section off)', () => {
    const rows = splitRowsFromTransaction(
      makeTx({
        splits: [
          { categoryId: 'cat_food', subCategoryId: 'sub_a', amount: 60000, note: 'lunch' },
          { categoryId: 'cat_household', amount: 40000 },
        ],
      }),
    );
    // [v7.6.64 D4] Old amount-only rows restore price = amount,
    // quantity = 1, unit the default, item name empty.
    expect(rows).toEqual([
      { categoryId: 'cat_food', subCategoryId: 'sub_a', amount: '60000', note: 'lunch', shopName: '', itemName: '', price: '60000', quantity: '1', unit: 'ခု' },
      { categoryId: 'cat_household', subCategoryId: '', amount: '40000', note: '', shopName: '', itemName: '', price: '40000', quantity: '1', unit: 'ခု' },
    ]);
    expect(splitRowsFromTransaction(makeTx({}))).toBeNull();
    expect(splitRowsFromTransaction(makeTx({ splits: [] }))).toBeNull();
  });

  it('rowsToSplits parses Myanmar digits and trims notes; empty sub/note omitted', () => {
    const splits = rowsToSplits([
      { categoryId: 'cat_food', subCategoryId: 'sub_a', amount: '၆၀၀၀၀', note: '  lunch  ', shopName: '', itemName: '', price: '', quantity: '1', unit: 'ခု' },
      { categoryId: 'cat_household', subCategoryId: '', amount: '', note: '', shopName: '', itemName: '', price: '', quantity: '1', unit: 'ခု' },
    ]);
    expect(splits[0]).toEqual({ categoryId: 'cat_food', subCategoryId: 'sub_a', amount: 60000, note: 'lunch' });
    expect(splits[1]).toEqual({ categoryId: 'cat_household', amount: 0 });
    // The invalid second row survives so validateSplits rejects it.
    expect(validateSplits(splits, 60000)).toBe('non-positive-amount');
  });

  it('fillRemainderAmount fills total minus the OTHER rows only', () => {
    const rows = [
      { categoryId: 'a', subCategoryId: '', amount: '60000', note: '', shopName: '', itemName: '', price: '', quantity: '1', unit: 'ခု' },
      { categoryId: 'b', subCategoryId: '', amount: '', note: '', shopName: '', itemName: '', price: '', quantity: '1', unit: 'ခု' },
    ];
    expect(fillRemainderAmount(100000, rows, 1)).toBe('40000');
    // Filling row 1 counts row 2's amount, not its own.
    expect(fillRemainderAmount(100000, rows, 0)).toBe('100000');
    // Nothing left (others already cover the total) → ''.
    expect(
      fillRemainderAmount(
        100000,
        [
          { categoryId: 'a', subCategoryId: '', amount: '100000', note: '', shopName: '', itemName: '', price: '', quantity: '1', unit: 'ခု' },
          { categoryId: 'b', subCategoryId: '', amount: '40000', note: '', shopName: '', itemName: '', price: '', quantity: '1', unit: 'ခု' },
        ],
        1,
      ),
    ).toBe('');
  });

  it('syncSplitRowToPrimary moves only row 1', () => {
    const rows = [
      { categoryId: 'old', subCategoryId: 'old_sub', amount: '100', note: '', shopName: '', itemName: '', price: '', quantity: '1', unit: 'ခု' },
      { categoryId: 'keep', subCategoryId: 'keep_sub', amount: '200', note: '', shopName: '', itemName: '', price: '', quantity: '1', unit: 'ခု' },
    ];
    expect(syncSplitRowToPrimary(rows, 'cat_food', 'sub_a')).toEqual([
      { categoryId: 'cat_food', subCategoryId: 'sub_a', amount: '100', note: '', shopName: '', itemName: '', price: '', quantity: '1', unit: 'ခု' },
      { categoryId: 'keep', subCategoryId: 'keep_sub', amount: '200', note: '', shopName: '', itemName: '', price: '', quantity: '1', unit: 'ခု' },
    ]);
    expect(syncSplitRowToPrimary([], 'cat_food', '')).toEqual([]);
  });
});

describe('splitAmountMatching (budget / General-pool math)', () => {
  const tx = makeTx({
    splits: [
      { categoryId: 'cat_food', amount: 60000 },
      { categoryId: 'cat_household', amount: 40000 },
    ],
  });

  it('sums only matching slices; unsplit records match whole-or-nothing', () => {
    expect(splitAmountMatching(tx, (a) => a.categoryId === 'cat_food')).toBe(60000);
    expect(splitAmountMatching(tx, (a) => a.categoryId === 'cat_other')).toBe(0);
    const unsplit = makeTx({ amount: 70000, category: 'cat_food' });
    expect(splitAmountMatching(unsplit, (a) => a.categoryId === 'cat_food')).toBe(70000);
    expect(splitAmountMatching(unsplit, (a) => a.categoryId === 'cat_household')).toBe(0);
  });

  it('General-pool predicate takes the unbudgeted slices only', () => {
    const budgeted = new Set(['cat_food']);
    expect(splitAmountMatching(tx, (a) => !budgeted.has(a.categoryId))).toBe(40000);
    const unsplitBudgeted = makeTx({ amount: 70000, category: 'cat_food' });
    expect(splitAmountMatching(unsplitBudgeted, (a) => !budgeted.has(a.categoryId))).toBe(0);
    const unsplitFree = makeTx({ amount: 70000, category: 'cat_household' });
    expect(splitAmountMatching(unsplitFree, (a) => !budgeted.has(a.categoryId))).toBe(70000);
  });
});

describe('type shape', () => {
  it('splits is optional — old records without it are valid', () => {
    const oldTx: Transaction = makeTx({});
    expect('splits' in oldTx).toBe(false);
    expect(hasSplits(oldTx)).toBe(false);
    const splitTx: Transaction = makeTx({ splits: [{ categoryId: 'a', amount: 1 }] });
    expect(hasSplits(splitTx)).toBe(true);
  });

  it('types.ts declares the optional splits field on Transaction', () => {
    expect(TYPES_SRC).toContain('splits?: TransactionSplit[]');
    expect(TYPES_SRC).toContain('interface TransactionSplit');
    expect(TYPES_SRC).toContain('categoryId: string;');
  });
});

describe('totals that must NOT change', () => {
  it('plan-limit counting is record-length based (one split record counts once)', () => {
    expect(HANDLERS_SRC).toContain(
      'return txs.filter((t) => t.date && t.date >= start && countsTowardMyLimit(t)).length;',
    );
    // The counting expression itself never touches splits (D1 adds a
    // splits import to this file, so a whole-file absence check no
    // longer holds — scope the assertion to the counting line).
    const countingLine = HANDLERS_SRC.split('\n').find((l) =>
      l.includes('countsTowardMyLimit(t)).length'),
    );
    expect(countingLine).toBeDefined();
    expect(countingLine).not.toContain('splits');
  });

  it('wallet balances sum t.amount directly', () => {
    expect(WALLET_BALANCE_SRC).toContain('const amt = Number(t.amount) || 0;');
  });

  it('day totals in the transaction list sum t.amount directly', () => {
    expect(TXVIEW_SRC).toContain('convertToMMK(t.amount, walletMap.get(t.walletId)?.currency');
  });

  it('firestore.rules needs no change — no field whitelist on transactions, no splits mention', () => {
    expect(RULES_SRC).not.toContain('splits');
    expect(HELPER_SRC).toContain('there is no field whitelist');
  });
});

describe('aggregation wiring (one assertion per routed site)', () => {
  const sites: Array<[string, string]> = [
    ['Donut', '../../components/CurrentMonthExpenseDonutChart.tsx'],
    ['Trend', '../../components/CategorySpendingTrendLineChart.tsx'],
    ['BudgetAnalyticsView', '../../components/BudgetAnalyticsView.tsx'],
    ['BudgetSummaryCard', '../../components/CurrentMonthBudgetSummaryCard.tsx'],
    ['NotificationModal', '../../components/NotificationModal.tsx'],
    ['App badge', '../../App.tsx'],
    ['SpendingComparisonView', '../../components/SpendingComparisonView.tsx'],
    ['MonthlySummaryChart', '../../components/MonthlySummaryChart.tsx'],
    ['AdminPanel', '../../components/AdminPanel.tsx'],
  ];
  it.each(sites)('%s routes split-aware amounts', (_name, rel) => {
    const src = readFileSync(new URL(rel, import.meta.url), 'utf8');
    expect(src).toContain('transactionSplits');
    expect(src.includes('getSplitAttribution') || src.includes('splitAmountMatching')).toBe(true);
  });

  it('FinancialSummaryTable stays whole-amount (wallet sums, no category grouping)', () => {
    const src = readFileSync(
      new URL('../../components/FinancialSummaryTable.tsx', import.meta.url),
      'utf8',
    );
    expect(src).not.toContain('getSplitAttribution');
    expect(src).not.toContain('transactionSplits');
  });
});

describe('form wiring', () => {
  it('TransactionModal has the split section, validation gate and payload spread', () => {
    expect(TXMODAL_SRC).toContain('splitEnabled');
    // [v7.6.64 D3 repair] Validation reads the displayed top amount
    // (numAmount), not the row-derived finalAmount (which could
    // never fail the check).
    expect(TXMODAL_SRC).toContain('validateSplits(built, numAmount)');
    expect(TXMODAL_SRC).toContain('...(validSplits ? { splits: validSplits } : {})');
    expect(TXMODAL_SRC).toContain('splitSectionVisible');
    expect(TXMODAL_SRC).toContain('splitRowsFromTransaction(editTransaction)');
    expect(TXMODAL_SRC).toContain('handlePrimaryCategorySelect');
    expect(TXMODAL_SRC).toContain('splitPickerRow !== null');
    // Two pickers: the primary one and the per-row one.
    expect(TXMODAL_SRC.match(/<CategoryPickerModal/g)?.length).toBe(2);
    // Splits only in general non-transfer entries: the gate names
    // the model, the toggle and the transfer exclusion.
    expect(TXMODAL_SRC).toContain(
      "entryModel === 'general' && splitEnabled && !isTransferTx && splitRows.length > 0",
    );
    // Toggling off / deleting all rows clears splits on save: the
    // payload spread is conditional and the section-off path writes
    // no splits key.
    expect(TXMODAL_SRC).toContain('splits: validSplits');
    expect(TXMODAL_SRC).not.toContain('splits: undefined');
  });

  it('TransactionsView shows the split badge on collapsed rows', () => {
    expect(TXVIEW_SRC).toContain('hasSplits(t)');
    expect(TXVIEW_SRC).toContain('မျိုး ခွဲ');
    expect(TXVIEW_SRC).toContain('Split ×');
  });
});

describe('splits cleared on edit (D1: merge writes keep an omitted field)', () => {
  const two = [
    { categoryId: 'cat_food', amount: 60000 },
    { categoryId: 'cat_household', amount: 40000 },
  ];
  it('shouldClearSplits fires only for had-splits → now-none', () => {
    expect(shouldClearSplits(two, undefined)).toBe(true);
    expect(shouldClearSplits(two, [])).toBe(true);
    expect(shouldClearSplits(two, two)).toBe(false);
    expect(shouldClearSplits(two, [{ categoryId: 'cat_food', amount: 100000 }])).toBe(false);
    expect(shouldClearSplits(undefined, undefined)).toBe(false);
    expect(shouldClearSplits([], undefined)).toBe(false);
    expect(shouldClearSplits(undefined, two)).toBe(false);
    expect(shouldClearSplits([], two)).toBe(false);
  });

  it('an empty splits array is unsplit everywhere (the clearing value)', () => {
    const tx = makeTx({ splits: [] });
    expect(hasSplits(tx)).toBe(false);
    expect(splitRowsFromTransaction(tx)).toBeNull();
    expect(getSplitAttribution(tx)).toHaveLength(1);
  });

  it('the edit handler writes splits: [] into the same updatedTx both cloud paths persist', () => {
    // Exactly one clearing site, decided from the edit source vs the
    // new payload — never on the new-record path (no previous splits).
    expect(HANDLERS_SRC).toContain(
      'shouldClearSplits(editingTransaction.splits, sanitizedTx.splits)',
    );
    expect(HANDLERS_SRC.match(/shouldClearSplits\(/g)?.length).toBe(1);
    expect(HANDLERS_SRC).toContain('{ splits: [] }');
    expect(HANDLERS_SRC).toContain("import { shouldClearSplits } from '../utils/transactionSplits'");
    // Owner doc: the merge persistDoc writes updatedTx (carrying []).
    expect(HANDLERS_SRC).toContain('...updatedTx,');
    // Shared-wallet doc: the checked shared save also receives
    // updatedTx, so the same [] reaches the shared copy + its mirror.
    expect(HANDLERS_SRC).toContain('saveSharedTxChecked(newWallet, updatedTx, postBal)');
    // Shared service persists the tx it is given by spread, so []
    // survives into the canonical doc and the owner mirror.
    expect(SHARED_SVC_SRC).toContain('let txForShared: Transaction = { ...tx, walletId: docIdToUse }');
    expect(SHARED_SVC_SRC).toContain('safeSetDoc(txRef, cleanForFirestore(txForShared), { merge: true })');
    // No sentinel anywhere in the SPLITS-clearing path: deleteField
    // must never pass through the safe* wrappers (cleanForFirestore
    // corrupts it) — the splits fix uses no sentinel at all. The
    // ONLY code use of deleteField() in this file is the [v7.6.49]
    // labor-clear (raw updateDoc, best-effort, maintenance-edit
    // path only) — it never touches a splits write, and no safe*
    // or persistDoc call carries a sentinel.
    expect(HANDLERS_SRC.match(/laborCost: deleteField\(\)/g)).toHaveLength(1);
    expect(HANDLERS_SRC).not.toMatch(/safeSetDoc\([^)]*deleteField/);
    expect(HANDLERS_SRC).not.toMatch(/persistDoc\([^)]*deleteField/);
    const laborIdx = HANDLERS_SRC.indexOf('Clearing labor must actively delete the field');
    expect(laborIdx).toBeGreaterThan(-1);
    expect(HANDLERS_SRC.slice(laborIdx)).toContain('updateDoc(doc(db,');
  });
});

describe('Version bump to v7.6.27 (build 342)', () => {  it('version constants and history entry match version.json', () => {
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

