// [v7.6.31] Per-wallet category visibility (denylist): a wallet's
// hiddenCategoryIds hides categories from THAT wallet's entry
// pickers only. Pure-helper tests + wiring assertions (the repo
// pattern: components have no test renderer; layout behaviour is
// verified by renders). Source reads use `new URL` — NO path
// comparisons.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import {
  getVisibleCategories,
  isCategoryHiddenForWallet,
  TRANSFER_CATEGORY_ID,
} from '../walletCategories';
import type { Category, Wallet } from '../../types';
import {
  VERSION_HISTORY,
  CURRENT_APP_VERSION,
  CURRENT_BUILD_NUMBER,
} from '../../data/versionHistory';

const VERSION_JSON = JSON.parse(
  readFileSync(new URL('../../../public/version.json', import.meta.url), 'utf8'),
);
const HELPER_SRC = readFileSync(new URL('../walletCategories.ts', import.meta.url), 'utf8');
const TYPES_SRC = readFileSync(new URL('../../types.ts', import.meta.url), 'utf8');
const TXMODAL_SRC = readFileSync(
  new URL('../../components/TransactionModal.tsx', import.meta.url),
  'utf8',
);
const WALLET_MODAL_SRC = readFileSync(
  new URL('../../components/WalletModal.tsx', import.meta.url),
  'utf8',
);
const WALLETS_VIEW_SRC = readFileSync(
  new URL('../../components/WalletsView.tsx', import.meta.url),
  'utf8',
);
const APP_SRC = readFileSync(new URL('../../App.tsx', import.meta.url), 'utf8');
const SHARED_SVC_SRC = readFileSync(
  new URL('../../lib/sharedWalletService.ts', import.meta.url),
  'utf8',
);
const AUTH_CTX_SRC = readFileSync(
  new URL('../../context/AuthContext.tsx', import.meta.url),
  'utf8',
);
const RULES_SRC = readFileSync(new URL('../../../firestore.rules', import.meta.url), 'utf8');

function cat(
  id: string,
  type: 'income' | 'expense',
  subIds: string[] = [],
): Category {
  return {
    id,
    name: id,
    nameEn: id,
    type,
    icon: 'Tag',
    color: '#000000',
    subCategories: subIds.map((sid) => ({ id: sid, name: sid, nameEn: sid })),
  };
}

function wallet(hiddenCategoryIds?: string[]): Wallet {
  return {
    id: 'wallet_1',
    name: 'Personal',
    nameEn: 'Personal',
    balance: 0,
    color: '#10B981',
    icon: 'wallet',
    hiddenCategoryIds,
  };
}

const CATS = [
  cat('cat_food', 'expense', ['sub_food_snack']),
  cat('cat_transport', 'expense'),
  cat('cat_salary', 'income'),
  cat('cat_transfer', 'expense', ['sub_tf_out', 'sub_tf_in']),
];

describe('getVisibleCategories (v7.6.31)', () => {
  it('absent denylist -> all categories visible', () => {
    expect(getVisibleCategories(CATS, wallet(undefined)).map((c) => c.id)).toEqual([
      'cat_food',
      'cat_transport',
      'cat_salary',
      'cat_transfer',
    ]);
  });

  it('empty denylist -> all categories visible', () => {
    expect(getVisibleCategories(CATS, wallet([])).map((c) => c.id)).toEqual([
      'cat_food',
      'cat_transport',
      'cat_salary',
      'cat_transfer',
    ]);
  });

  it('no wallet selected yet -> all categories visible', () => {
    expect(getVisibleCategories(CATS, undefined).map((c) => c.id)).toEqual([
      'cat_food',
      'cat_transport',
      'cat_salary',
      'cat_transfer',
    ]);
    expect(getVisibleCategories(CATS, null).map((c) => c.id)).toHaveLength(4);
  });

  it('hidden ids are excluded', () => {
    const visible = getVisibleCategories(CATS, wallet(['cat_food', 'cat_salary']));
    expect(visible.map((c) => c.id)).toEqual(['cat_transport', 'cat_transfer']);
  });

  it('a new category (in no list) is visible automatically', () => {
    const withNew = [...CATS, cat('cat_brand_new', 'expense')];
    const visible = getVisibleCategories(withNew, wallet(['cat_food']));
    expect(visible.map((c) => c.id)).toContain('cat_brand_new');
    expect(visible.map((c) => c.id)).not.toContain('cat_food');
  });

  it('the edit target category is always included', () => {
    const visible = getVisibleCategories(CATS, wallet(['cat_food']), ['cat_food']);
    expect(visible.map((c) => c.id)).toContain('cat_food');
    // ...and its sub-categories ride along on the category object.
    expect(visible.find((c) => c.id === 'cat_food')?.subCategories).toHaveLength(1);
  });

  it('cat_transfer is never hidden, even when named in the denylist', () => {
    expect(TRANSFER_CATEGORY_ID).toBe('cat_transfer');
    const visible = getVisibleCategories(CATS, wallet(['cat_transfer', 'cat_food']));
    expect(visible.map((c) => c.id)).toContain('cat_transfer');
    expect(visible.map((c) => c.id)).not.toContain('cat_food');
  });

  it('input arrays are never mutated and the result is a new array', () => {
    const catsSnapshot = JSON.stringify(CATS);
    const w = wallet(['cat_food']);
    const hiddenSnapshot = JSON.stringify(w.hiddenCategoryIds);
    const visible = getVisibleCategories(CATS, w, ['cat_food']);
    expect(visible).not.toBe(CATS);
    expect(JSON.stringify(CATS)).toBe(catsSnapshot);
    expect(JSON.stringify(w.hiddenCategoryIds)).toBe(hiddenSnapshot);
    expect(visible.map((c) => c.id)).toEqual(['cat_food', 'cat_transport', 'cat_salary', 'cat_transfer']);
  });

  it('hiding a parent hides it at category level; a sub-category id in the list hides nothing', () => {
    // Parent hidden -> the whole category (subs included) is gone.
    const hidden = getVisibleCategories(CATS, wallet(['cat_food']));
    expect(hidden.map((c) => c.id)).not.toContain('cat_food');
    // A sub id alone is inert: there are no per-sub toggles.
    const subOnly = getVisibleCategories(CATS, wallet(['sub_food_snack']));
    expect(subOnly.map((c) => c.id)).toContain('cat_food');
  });

  it('preserves the caller order', () => {
    const visible = getVisibleCategories(CATS, wallet(['cat_transport']));
    expect(visible.map((c) => c.id)).toEqual(['cat_food', 'cat_salary', 'cat_transfer']);
  });
});

describe('isCategoryHiddenForWallet (v7.6.31)', () => {
  it('false for absent / empty denylist, missing wallet, and other ids', () => {
    expect(isCategoryHiddenForWallet('cat_food', wallet(undefined))).toBe(false);
    expect(isCategoryHiddenForWallet('cat_food', wallet([]))).toBe(false);
    expect(isCategoryHiddenForWallet('cat_food', undefined)).toBe(false);
    expect(isCategoryHiddenForWallet('cat_food', null)).toBe(false);
    expect(isCategoryHiddenForWallet('cat_salary', wallet(['cat_food']))).toBe(false);
    expect(isCategoryHiddenForWallet('', wallet(['cat_food']))).toBe(false);
  });

  it('true only for a listed id', () => {
    expect(isCategoryHiddenForWallet('cat_food', wallet(['cat_food']))).toBe(true);
  });

  it('never true for cat_transfer', () => {
    expect(isCategoryHiddenForWallet('cat_transfer', wallet(['cat_transfer']))).toBe(false);
  });
});

describe('WalletModal wiring (v7.6.31)', () => {
  it('Wallet carries the optional denylist field', () => {
    expect(TYPES_SRC).toContain('hiddenCategoryIds?: string[];');
  });

  it('WalletModal takes a categories prop for the checklist', () => {
    expect(WALLET_MODAL_SRC).toContain('categories?: Category[];');
    expect(WALLET_MODAL_SRC).toContain('categories = [],');
  });

  it('checklist state initializes from walletToEdit on open, and resets for a new wallet', () => {
    expect(WALLET_MODAL_SRC).toContain(
      'setHiddenCategoryIds([...(walletToEdit.hiddenCategoryIds || [])])',
    );
    expect(WALLET_MODAL_SRC).toContain('setHiddenCategoryIds([]);');
  });

  it('both save branches write the denylist EXPLICITLY (merge-clear safe)', () => {
    const writes = WALLET_MODAL_SRC.split('hiddenCategoryIds: [...hiddenCategoryIds],').length - 1;
    expect(writes).toBe(2);
  });

  it('checklist groups expense before income and excludes cat_transfer', () => {
    expect(WALLET_MODAL_SRC).toContain("c.id !== 'cat_transfer'");
    const expenseIdx = WALLET_MODAL_SRC.indexOf('cats: expenseChecklist');
    const incomeIdx = WALLET_MODAL_SRC.indexOf('cats: incomeChecklist');
    expect(expenseIdx).toBeGreaterThan(-1);
    expect(incomeIdx).toBeGreaterThan(expenseIdx);
    expect(WALLET_MODAL_SRC).toContain('max-h-64 overflow-y-auto');
    expect(WALLET_MODAL_SRC).toContain('Select all');
    expect(WALLET_MODAL_SRC).toContain('Clear all');
  });

  it('categories thread App -> WalletsView -> WalletModal', () => {
    expect(APP_SRC).toMatch(/<WalletsView[\s\S]*?categories=\{categories\}/);
    expect(WALLETS_VIEW_SRC).toContain('categories?: Category[];');
    expect(WALLETS_VIEW_SRC).toContain('categories={categories}');
  });
});

describe('TransactionModal wiring (v7.6.31)', () => {
  it('computes the visible list from the form selected wallet, always including the current + split categories', () => {
    expect(TXMODAL_SRC).toContain('getVisibleCategories(categories, selectedWallet, [');
    expect(TXMODAL_SRC).toContain('...splitRows.map((r) => r.categoryId)');
  });

  it('both CategoryPickerModal instances receive the visible list', () => {
    const count = TXMODAL_SRC.split('categories={visibleCategories}').length - 1;
    expect(count).toBe(2);
  });

  it('filteredCats and the effectiveCategoryId fallback use the visible list', () => {
    expect(TXMODAL_SRC).toContain('const cats = visibleCategories.filter(');
    expect(TXMODAL_SRC).toContain('}, [visibleCategories, type, allTransactions, lang]);');
    expect(TXMODAL_SRC).toContain(
      "const effectiveCategoryId = categoryId ? categoryId : (filteredCats[0]?.id || '');",
    );
  });

  it('the v7.6.14 explicit-category vehicle gate is untouched (neutral fresh open)', () => {
    expect(TXMODAL_SRC).toContain(
      'const explicitCatObj = categoryId ? categories.find((c) => c.id === categoryId) : undefined;',
    );
  });

  it('CategoryPickerModal itself is untouched — the list is filtered at the call site', () => {
    const pickerSrc = readFileSync(
      new URL('../../components/CategoryPickerModal.tsx', import.meta.url),
      'utf8',
    );
    expect(pickerSrc).not.toContain('hiddenCategoryIds');
    expect(pickerSrc).not.toContain('getVisibleCategories');
  });
});

describe('shared-wallet mirror + rules (v7.6.31)', () => {
  it('the shared payload carries the denylist and both publishers write it explicitly', () => {
    expect(SHARED_SVC_SRC).toContain('hiddenCategoryIds?: string[];');
    expect(SHARED_SVC_SRC).toContain('hiddenCategoryIds: [...(wallet.hiddenCategoryIds || [])]');
    expect(AUTH_CTX_SRC).toContain('hiddenCategoryIds: [...(wallet.hiddenCategoryIds || [])]');
  });

  it('firestore.rules has NO field whitelist for wallet docs — no rules change needed', () => {
    expect(RULES_SRC).toContain('match /wallets/{walletId}');
    expect(RULES_SRC).not.toContain('hiddenCategoryIds');
  });
});

describe('Version bump to v7.6.41 (build 355)', () => {
  it('version surfaces agree on v7.6.31 / build 345', () => {
    expect(CURRENT_APP_VERSION).toBe('v7.6.89');
    expect(CURRENT_BUILD_NUMBER).toBe(403);
    expect(VERSION_JSON.version).toBe('v7.6.89');
    expect(VERSION_JSON.buildNumber).toBe(403);
    const entry = VERSION_HISTORY[0];
    expect(entry.version).toBe('v7.6.89');
    expect(entry.buildNumber).toBe(403);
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
    expect([...entry.changesMy, ...entry.changesEn].join(' ')).not.toContain('Admin');
  });

  it('the helper module exports the documented API', () => {
    expect(HELPER_SRC).toContain('export function getVisibleCategories');
    expect(HELPER_SRC).toContain('export function isCategoryHiddenForWallet');
  });

  // Regression: the v7.6.31 checklist useMemos were first placed AFTER
  // `if (!isOpen) return null;` — opening the modal then ran more hooks
  // than the closed render and React threw error #310 (whole-app crash).
  // The early return must sit after every hook call in the component.
  it('WalletModal runs no hooks after its isOpen early return', () => {
    const returns = WALLET_MODAL_SRC.split('if (!isOpen) return null;');
    expect(returns).toHaveLength(2);
    const afterReturn = returns[1];
    expect(afterReturn).not.toMatch(/use(State|Effect|Memo|Callback|Ref)\s*\(/);
  });
});

