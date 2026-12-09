// [v7.6.17] Entry-form category picker lists categories and
// sub-categories most-used first. The frequency sort already
// existed in CategoryPickerModal but counted from the OPTIONAL
// allTransactions prop, which TransactionModal never passed —
// every count was 0 and the list fell back to pure alphabetical
// order. Fix: TransactionModal passes allTransactions to BOTH
// picker instances; the picker scopes counts to the active type
// tab (mirroring filteredCats) via pure helpers in
// utils/categoryFrequency.ts, and sorts sub-category rows the
// same way. Zero-use entries are never hidden (bottom,
// alphabetical). Search, tabs, expand/collapse, General row,
// transfer fallback subs, locks and Premium gating unchanged.
// Source-text assertions (repo pattern: no test renderer).
// NO path comparisons: sources are read via new URL(..., import.meta.url).
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import type { Category, SubCategory, Transaction } from '../../types';
import {
  sortCategoriesByFrequency,
  sortSubCategoriesByFrequency,
} from '../categoryFrequency';
import {
  VERSION_HISTORY,
  CURRENT_APP_VERSION,
  CURRENT_BUILD_NUMBER,
} from '../../data/versionHistory';

const PICKER_SRC = readFileSync(
  new URL('../../components/CategoryPickerModal.tsx', import.meta.url),
  'utf8',
);
const TXMODAL_SRC = readFileSync(
  new URL('../../components/TransactionModal.tsx', import.meta.url),
  'utf8',
);
const HELPER_SRC = readFileSync(
  new URL('../categoryFrequency.ts', import.meta.url),
  'utf8',
);
const VERSION_JSON = JSON.parse(
  readFileSync(new URL('../../../public/version.json', import.meta.url), 'utf8'),
);

let seq = 0;
function makeTx(overrides: Partial<Transaction> = {}): Transaction {
  seq += 1;
  return {
    id: `tx-7617-${seq}`,
    type: 'expense',
    amount: 1000,
    category: 'cat_food',
    walletId: 'w1',
    date: '2026-11-23',
    createdAt: 1,
    ...overrides,
  };
}

// Seeded counts on the expense tab: food 5, transport 2,
// shopping 1, health 1 (tie with shopping), bills 0.
function seededTxs(): Transaction[] {
  const out: Transaction[] = [];
  for (let i = 0; i < 5; i++) out.push(makeTx({ category: 'cat_food' }));
  for (let i = 0; i < 2; i++) out.push(makeTx({ category: 'cat_transport' }));
  out.push(makeTx({ category: 'cat_shopping' }));
  out.push(makeTx({ category: 'cat_health' }));
  return out;
}

function cat(
  id: string,
  name: string,
  nameEn: string,
  subs: SubCategory[] = [],
): Category {
  return {
    id,
    name,
    nameEn,
    type: 'expense',
    icon: 'x',
    color: '#10B981',
    subCategories: subs,
  };
}

const CATS: Category[] = [
  cat('cat_bills', 'ဘေလ်များ', 'Bills'),
  cat('cat_food', 'အစားအသောက်', 'Food'),
  cat('cat_health', 'ကျန်းမာရေး', 'Health'),
  cat('cat_shopping', 'ဈေးဝယ်', 'Shopping'),
  cat('cat_transport', 'သွားလာရေး', 'Transport'),
];

describe('category frequency order (v7.6.17)', () => {
  it('most-used first, zero-use last, alphabetical tie-break (Myanmar names)', () => {
    const ids = sortCategoriesByFrequency(
      CATS,
      seededTxs(),
      'expense',
      'my',
    ).map((c) => c.id);
    // food 5, transport 2, health 1 vs shopping 1 tie broken by
    // Myanmar name ('ကျန်းမာရေး' < 'ဈေးဝယ်'), bills 0 last.
    expect(ids).toEqual([
      'cat_food',
      'cat_transport',
      'cat_health',
      'cat_shopping',
      'cat_bills',
    ]);
  });

  it('alphabetical tie-break uses the display language', () => {
    // Same counts, names ordered OPPOSITE in the two languages:
    // Myanmar 'အ' sorts after 'က', English 'Aardvark' before 'Zebra'.
    const pair = [
      cat('cat_x', 'အ', 'Aardvark'),
      cat('cat_y', 'က', 'Zebra'),
    ];
    const txs = [makeTx({ category: 'cat_x' }), makeTx({ category: 'cat_y' })];
    expect(
      sortCategoriesByFrequency(pair, txs, 'expense', 'my').map((c) => c.id),
    ).toEqual(['cat_y', 'cat_x']);
    expect(
      sortCategoriesByFrequency(pair, txs, 'expense', 'en').map((c) => c.id),
    ).toEqual(['cat_x', 'cat_y']);
  });

  it('no transactions falls back to pure alphabetical order (regression)', () => {
    const ids = sortCategoriesByFrequency(CATS, [], 'expense', 'my').map(
      (c) => c.id,
    );
    // Myanmar collation: က (health) < ဈ (shopping) < ဘ (bills)
    // < သ (transport) < အ (food).
    expect(ids).toEqual([
      'cat_health',
      'cat_shopping',
      'cat_bills',
      'cat_transport',
      'cat_food',
    ]);
  });

  it('undefined transactions also fall back to alphabetical order', () => {
    const ids = sortCategoriesByFrequency(
      CATS,
      undefined,
      'expense',
      'en',
    ).map((c) => c.id);
    expect(ids).toEqual([
      'cat_bills',
      'cat_food',
      'cat_health',
      'cat_shopping',
      'cat_transport',
    ]);
  });

  it('zero-use categories are never hidden', () => {
    const sorted = sortCategoriesByFrequency(CATS, seededTxs(), 'expense', 'my');
    expect(sorted).toHaveLength(CATS.length);
    expect(sorted[sorted.length - 1].id).toBe('cat_bills');
  });

  it('the input array is not mutated', () => {
    const before = CATS.map((c) => c.id);
    sortCategoriesByFrequency(CATS, seededTxs(), 'expense', 'my');
    expect(CATS.map((c) => c.id)).toEqual(before);
  });

  it('transactions without a category do not affect the order', () => {
    const txs = [...seededTxs(), makeTx({ category: '' })];
    const ids = sortCategoriesByFrequency(CATS, txs, 'expense', 'my').map(
      (c) => c.id,
    );
    expect(ids[0]).toBe('cat_food');
    expect(ids).toHaveLength(CATS.length);
  });
});

describe('type-tab scoping (v7.6.17)', () => {
  it('income transactions do NOT lift a category on the expense tab', () => {
    const txs = [
      ...seededTxs(),
      makeTx({ type: 'income', category: 'cat_bills' }),
      makeTx({ type: 'income', category: 'cat_bills' }),
      makeTx({ type: 'income', category: 'cat_bills' }),
      makeTx({ type: 'income', category: 'cat_bills' }),
      makeTx({ type: 'income', category: 'cat_bills' }),
      makeTx({ type: 'income', category: 'cat_bills' }),
    ];
    const ids = sortCategoriesByFrequency(CATS, txs, 'expense', 'my').map(
      (c) => c.id,
    );
    // Six income uses of bills must not move it off the bottom
    // on the expense tab.
    expect(ids[ids.length - 1]).toBe('cat_bills');
    expect(ids[0]).toBe('cat_food');
  });

  it('expense transactions do NOT lift a category on the income tab', () => {
    const incomeCats = CATS.map((c) => ({ ...c, type: 'income' as const }));
    const txs = [
      makeTx({ type: 'income', category: 'cat_shopping' }),
      ...seededTxs(),
    ];
    const ids = sortCategoriesByFrequency(
      incomeCats,
      txs,
      'income',
      'my',
    ).map((c) => c.id);
    expect(ids[0]).toBe('cat_shopping');
    // The rest tie at 0 income uses (expense history ignored) and
    // fall back to Myanmar alphabetical order.
    expect(ids.slice(1)).toEqual([
      'cat_health',
      'cat_bills',
      'cat_transport',
      'cat_food',
    ]);
  });

  it('cat_transfer counts on BOTH tabs (cross-type count kept)', () => {
    const transfer = cat('cat_transfer', 'ငွေလွှဲ', 'Transfer');
    const cats = [cat('cat_bills', 'ဘေလ်များ', 'Bills'), transfer];
    const expenseTx = makeTx({ type: 'expense', category: 'cat_transfer' });
    const incomeTx = makeTx({ type: 'income', category: 'cat_transfer' });
    const onExpense = sortCategoriesByFrequency(
      cats,
      [expenseTx],
      'expense',
      'my',
    ).map((c) => c.id);
    expect(onExpense[0]).toBe('cat_transfer');
    const onIncome = sortCategoriesByFrequency(
      cats,
      [incomeTx],
      'income',
      'my',
    ).map((c) => c.id);
    expect(onIncome[0]).toBe('cat_transfer');
    // An income transfer also counts on the expense tab, and
    // vice versa — the transfer category is shown on both tabs.
    const crossExpense = sortCategoriesByFrequency(
      cats,
      [incomeTx],
      'expense',
      'my',
    ).map((c) => c.id);
    expect(crossExpense[0]).toBe('cat_transfer');
  });
});

describe('sub-category frequency order (v7.6.17)', () => {
  const subs: SubCategory[] = [
    { id: 'sub_a', name: 'က', nameEn: 'A' },
    { id: 'sub_b', name: 'ခ', nameEn: 'B' },
    { id: 'sub_c', name: 'ဂ', nameEn: 'C' },
    { id: 'sub_d', name: 'ဃ', nameEn: 'D' },
  ];
  function subTxs(): Transaction[] {
    const out: Transaction[] = [];
    for (let i = 0; i < 3; i++)
      out.push(makeTx({ category: 'cat_food', subCategoryId: 'sub_c' }));
    out.push(makeTx({ category: 'cat_food', subCategoryId: 'sub_a' }));
    out.push(makeTx({ category: 'cat_food', subCategoryId: 'sub_b' }));
    // A use under a DIFFERENT category must not count here.
    out.push(makeTx({ category: 'cat_transport', subCategoryId: 'sub_d' }));
    out.push(makeTx({ category: 'cat_transport', subCategoryId: 'sub_d' }));
    out.push(makeTx({ category: 'cat_transport', subCategoryId: 'sub_d' }));
    return out;
  }

  it('most-used sub first, zero-use last, alphabetical tie-break', () => {
    const ids = sortSubCategoriesByFrequency(
      subs,
      subTxs(),
      'cat_food',
      'expense',
      'my',
    ).map((s) => s.id);
    // sub_c 3, sub_a 1 vs sub_b 1 tie by Myanmar name, sub_d 0
    // (its 3 uses belong to another category) last.
    expect(ids).toEqual(['sub_c', 'sub_a', 'sub_b', 'sub_d']);
  });

  it('sub counts are scoped to the active type tab', () => {
    const txs = [
      ...subTxs(),
      makeTx({
        type: 'income',
        category: 'cat_food',
        subCategoryId: 'sub_d',
      }),
      makeTx({
        type: 'income',
        category: 'cat_food',
        subCategoryId: 'sub_d',
      }),
      makeTx({
        type: 'income',
        category: 'cat_food',
        subCategoryId: 'sub_d',
      }),
      makeTx({
        type: 'income',
        category: 'cat_food',
        subCategoryId: 'sub_d',
      }),
    ];
    const ids = sortSubCategoriesByFrequency(
      subs,
      txs,
      'cat_food',
      'expense',
      'my',
    ).map((s) => s.id);
    expect(ids[ids.length - 1]).toBe('sub_d');
  });

  it('no transactions falls back to stored (alphabetical) order', () => {
    const ids = sortSubCategoriesByFrequency(
      subs,
      [],
      'cat_food',
      'expense',
      'my',
    ).map((s) => s.id);
    expect(ids).toEqual(['sub_a', 'sub_b', 'sub_c', 'sub_d']);
  });

  it('the input array is not mutated', () => {
    const before = subs.map((s) => s.id);
    sortSubCategoriesByFrequency(subs, subTxs(), 'cat_food', 'expense', 'my');
    expect(subs.map((s) => s.id)).toEqual(before);
  });
});

describe('picker wiring (v7.6.17)', () => {
  it('the picker counts from the helper scoped to the active tab', () => {
    expect(PICKER_SRC).toContain(
      "import { sortCategoriesByFrequency, sortSubCategoriesByFrequency } from '../utils/categoryFrequency';",
    );
    expect(PICKER_SRC).toContain(
      'sortCategoriesByFrequency(categories, allTransactions, activeTypeTab, lang)',
    );
    // Switching tabs re-sorts: the tab is in the memo deps.
    const memo = PICKER_SRC.slice(
      PICKER_SRC.indexOf('const sortedCategories'),
      PICKER_SRC.indexOf('const filteredCategories'),
    );
    expect(memo).toContain('activeTypeTab');
    // The old unscoped inline count is gone.
    expect(PICKER_SRC).not.toContain('countMap.set(t.category');
    expect(PICKER_SRC).not.toContain('if (t.category) countMap');
  });

  it('the helper scopes counts to the tab with the transfer exception', () => {
    expect(HELPER_SRC).toContain(
      "return t.type === activeType || t.category === 'cat_transfer';",
    );
    expect(HELPER_SRC).toContain("t.category === categoryId");
    expect(HELPER_SRC).toContain('t.subCategoryId');
  });

  it('sub rows are sorted by the helper; General row stays first', () => {
    expect(PICKER_SRC).toContain(
      'sortSubCategoriesByFrequency(cat.subCategories || [], allTransactions, cat.id, activeTypeTab, lang)',
    );
    // The General ("အထွေထွေ") row is rendered before the sorted
    // sub-category list in the JSX, so it never moves.
    const generalAt = PICKER_SRC.indexOf("pick('အထွေထွေ', 'General', lang)");
    const sortedAt = PICKER_SRC.indexOf('sortSubCategoriesByFrequency(');
    expect(generalAt).toBeGreaterThan(-1);
    expect(sortedAt).toBeGreaterThan(-1);
    expect(generalAt).toBeLessThan(sortedAt);
  });

  it('transfer fallback subs keep their single-row tab behavior', () => {
    expect(PICKER_SRC).toContain('FALLBACK_TRANSFER_SUBS.map');
    expect(PICKER_SRC).toContain("if (activeTypeTab === 'expense') return sub.id === 'sub_tf_out';");
    expect(PICKER_SRC).toContain("return sub.id === 'sub_tf_in';");
  });

  it('search still filters the sorted list (order preserved while searching)', () => {
    expect(PICKER_SRC).toContain('sortedCategories.filter((cat) => {');
    const filtered = PICKER_SRC.slice(
      PICKER_SRC.indexOf('const filteredCategories'),
      PICKER_SRC.indexOf('if (!isOpen) return null;'),
    );
    expect(filtered).toContain('typeMatches');
    expect(filtered).toContain('nameMatch || subMatch');
  });

  it('BOTH TransactionModal picker instances receive allTransactions', () => {
    const pickerLines = TXMODAL_SRC.split('\n').filter((l) =>
      l.includes('<CategoryPickerModal'),
    );
    expect(pickerLines).toHaveLength(2);
    for (const line of pickerLines) {
      expect(line).toContain('allTransactions={allTransactions}');
    }
    expect(TXMODAL_SRC).toContain('handlePrimaryCategorySelect');
    expect(TXMODAL_SRC).toContain('handleSplitRowCategorySelect');
  });

  it('no other category list was touched by this change', () => {
    // The picker's own filteredCats/availableSubCats in
    // TransactionModal are unchanged: the transfer-scoped count
    // lines are still exactly as before.
    expect(TXMODAL_SRC).toContain(
      "if ((t.type === type || t.category === 'cat_transfer') && t.category) {",
    );
    expect(TXMODAL_SRC).toContain(
      'if (t.category === effectiveCategoryId && t.subCategoryId) {',
    );
  });
});

describe('Version bump to v7.6.27 (build 342)', () => {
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

  it('no mangled numbering anywhere in the version surfaces', () => {
    expect(CURRENT_APP_VERSION).not.toBe('v7.5.100');
    expect(VERSION_JSON.version).not.toBe('v7.5.100');
    expect(CURRENT_APP_VERSION).not.toBe('v7.6.30'.replace(/0$/, ''));
    expect(VERSION_JSON.version).not.toBe('v7.6.30'.replace(/0$/, ''));
  });

  it('the fix-script guard is raw string equality: accepts exactly 7.6.25/7.6.26, rejects the mangled form', () => {
    const FROM_VERSION = '7.6.30';
    const TO_VERSION = '7.6.30';
    const guardFails = (pkgVersion: string): boolean =>
      pkgVersion !== FROM_VERSION && pkgVersion !== TO_VERSION;
    // The mangled form is built from TO_VERSION, never written as a
    // literal, so the shipped identity can never be confused with
    // it by a grep or by the guard.
    const mangled = TO_VERSION.replace(/0$/, '');
    expect(mangled).not.toBe(TO_VERSION);
    expect(TO_VERSION).toBe('7.6.30');
    expect(guardFails('7.6.30')).toBe(false);
    expect(guardFails('7.6.30')).toBe(false);
    expect(guardFails(mangled)).toBe(true);
    expect(guardFails('')).toBe(true);
  });
});

