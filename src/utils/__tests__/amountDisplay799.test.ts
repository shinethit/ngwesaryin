// [v7.5.99] Amount-display option: "သိန်းဂဏန်း ဖြတ်မယ် /
// သိန်းဂဏန်း မဖြတ်ဘူး". Display-only — every call site keeps calling
// formatLakhs; the mode only changes how the same stored MMK value
// renders. Formatter tests use a fresh module per test (resetModules
// + dynamic import) over an in-memory localStorage stub, so the
// persisted-mode read is exercised exactly as the browser does it
// and no test can leak mode into another. Source assertions follow
// the repo pattern (new URL, no path comparisons): the components
// have no test renderer here (vitest node env).
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import {
  VERSION_HISTORY,
  CURRENT_APP_VERSION,
  CURRENT_BUILD_NUMBER,
} from '../../data/versionHistory';

// In-memory localStorage stub: installed before any formatters
// module loads (all formatters imports below are dynamic, after
// this stub exists), so readStoredAmountDisplayMode reads it.
const store = new Map<string, string>();
const storageStub = {
  getItem: (k: string): string | null => (store.has(k) ? store.get(k)! : null),
  setItem: (k: string, v: string): void => {
    store.set(k, String(v));
  },
  removeItem: (k: string): void => {
    store.delete(k);
  },
  clear: (): void => {
    store.clear();
  },
};
(globalThis as unknown as { localStorage: unknown }).localStorage = storageStub;

const loadFormatters = async () => {
  vi.resetModules();
  return import('../formatters');
};

beforeEach(() => {
  store.clear();
});

describe('formatLakhs — lakh mode is the default and unchanged (v7.5.99)', () => {
  it('defaults to lakh when no preference is stored', async () => {
    const f = await loadFormatters();
    expect(f.getAmountDisplayMode()).toBe('lakh');
    expect(f.formatLakhs(1507502, 'my')).toBe('15.07502 သိန်း');
    expect(f.formatLakhs(1507502, 'en')).toBe('15.07502 L');
  });

  it('lakh matrix matches the pre-v7.5.99 behaviour byte for byte', async () => {
    const f = await loadFormatters();
    expect(f.formatLakhs(0, 'my')).toBe('0 သိန်း');
    expect(f.formatLakhs(0, 'en')).toBe('0 L');
    expect(f.formatLakhs(650000, 'my')).toBe('6.5 သိန်း');
    expect(f.formatLakhs(7500000, 'my')).toBe('75 သိန်း');
    expect(f.formatLakhs(1110500, 'my')).toBe('11.105 သိန်း');
    expect(f.formatLakhs(1, 'my')).toBe('0.00001 သိန်း');
    expect(f.formatLakhs(100000, 'my')).toBe('1 သိန်း');
    expect(f.formatLakhs(-5200, 'my')).toBe('-0.052 သိန်း');
    expect(f.formatLakhs(-1507502, 'en')).toBe('-15.07502 L');
    expect(f.formatLakhs(1507502.4, 'my')).toBe('15.07502 သိန်း');
    expect(f.formatLakhs(Number.NaN, 'my')).toBe('—');
    expect(f.formatLakhs(Infinity, 'my')).toBe('—');
  });

  it('formatLakhAmount is the verbatim old body, whatever the mode', async () => {
    const f = await loadFormatters();
    f.setAmountDisplayMode('kyat');
    expect(f.formatLakhAmount(1507502, 'my')).toBe('15.07502 သိန်း');
    expect(f.formatLakhAmount(0, 'en')).toBe('0 L');
    expect(f.formatLakhAmount(-5200, 'my')).toBe('-0.052 သိန်း');
  });
});

describe('formatLakhs — kyat mode shows full grouped kyat numbers (v7.5.99)', () => {
  it('kyat matrix: grouping, sign-first, zero, nearest-kyat rounding', async () => {
    const f = await loadFormatters();
    f.setAmountDisplayMode('kyat');
    expect(f.getAmountDisplayMode()).toBe('kyat');
    expect(f.formatLakhs(1507502, 'my')).toBe('1,507,502 ကျပ်');
    expect(f.formatLakhs(1507502, 'en')).toBe('1,507,502 MMK');
    expect(f.formatLakhs(-5200, 'my')).toBe('-5,200 ကျပ်');
    expect(f.formatLakhs(-5200, 'en')).toBe('-5,200 MMK');
    expect(f.formatLakhs(0, 'my')).toBe('0 ကျပ်');
    expect(f.formatLakhs(0, 'en')).toBe('0 MMK');
    expect(f.formatLakhs(1507502.6, 'my')).toBe('1,507,503 ကျပ်');
    expect(f.formatLakhs(999.4, 'my')).toBe('999 ကျပ်');
    expect(f.formatLakhs(999.5, 'my')).toBe('1,000 ကျပ်');
    expect(f.formatLakhs(-1507502.6, 'my')).toBe('-1,507,503 ကျပ်');
    expect(f.formatLakhs(123456789, 'my')).toBe('123,456,789 ကျပ်');
    expect(f.formatLakhs(1000, 'my')).toBe('1,000 ကျပ်');
    expect(f.formatLakhs(Number.NaN, 'my')).toBe('—');
  });

  it('formatKyatAmount always renders kyats, whatever the mode', async () => {
    const f = await loadFormatters();
    expect(f.getAmountDisplayMode()).toBe('lakh');
    expect(f.formatKyatAmount(1507502, 'my')).toBe('1,507,502 ကျပ်');
    expect(f.formatKyatAmount(-5200, 'en')).toBe('-5,200 MMK');
    expect(f.formatKyatAmount(0, 'my')).toBe('0 ကျပ်');
  });

  it('formatAbsoluteKyats: absolute grouped whole kyats, no suffix', async () => {
    const f = await loadFormatters();
    expect(f.formatAbsoluteKyats(1507502)).toBe('1,507,502');
    expect(f.formatAbsoluteKyats(-5200)).toBe('5,200');
    expect(f.formatAbsoluteKyats(0)).toBe('0');
    expect(f.formatAbsoluteKyats(1507502.6)).toBe('1,507,503');
    expect(f.formatAbsoluteKyats(Number.NaN)).toBe('0');
  });
});

describe('amount-display persistence — localStorage round-trip (v7.5.99)', () => {
  it('setter writes the key; a fresh module read returns it', async () => {
    const f = await loadFormatters();
    f.setAmountDisplayMode('kyat');
    expect(store.get('ngwe_amount_display')).toBe('kyat');
    const fresh = await loadFormatters();
    expect(fresh.getAmountDisplayMode()).toBe('kyat');
    expect(fresh.formatLakhs(1507502, 'my')).toBe('1,507,502 ကျပ်');
  });

  it('accepts the JSON-quoted form usePersistedState writes', async () => {
    store.set('ngwe_amount_display', '"kyat"');
    const f = await loadFormatters();
    expect(f.getAmountDisplayMode()).toBe('kyat');
  });

  it('accepts the raw string form', async () => {
    store.set('ngwe_amount_display', 'kyat');
    const f = await loadFormatters();
    expect(f.getAmountDisplayMode()).toBe('kyat');
  });

  it('invalid or empty stored values fall back to lakh', async () => {
    store.set('ngwe_amount_display', 'bogus');
    expect((await loadFormatters()).getAmountDisplayMode()).toBe('lakh');
    store.set('ngwe_amount_display', '"bogus"');
    expect((await loadFormatters()).getAmountDisplayMode()).toBe('lakh');
    store.set('ngwe_amount_display', '');
    expect((await loadFormatters()).getAmountDisplayMode()).toBe('lakh');
  });

  it('reset helper restores lakh and clears the stored key', async () => {
    const f = await loadFormatters();
    f.setAmountDisplayMode('kyat');
    expect(store.has('ngwe_amount_display')).toBe(true);
    f.resetAmountDisplayMode();
    expect(f.getAmountDisplayMode()).toBe('lakh');
    expect(store.has('ngwe_amount_display')).toBe(false);
    const fresh = await loadFormatters();
    expect(fresh.getAmountDisplayMode()).toBe('lakh');
  });

  it('clearing the stored key returns a fresh read to lakh (no leakage)', async () => {
    const f = await loadFormatters();
    f.setAmountDisplayMode('kyat');
    store.clear();
    const fresh = await loadFormatters();
    expect(fresh.getAmountDisplayMode()).toBe('lakh');
  });
});

const FORMATTERS_SRC = readFileSync(
  new URL('../formatters.ts', import.meta.url),
  'utf8',
);
const CALENDAR_SRC = readFileSync(
  new URL('../../components/SmartCalendarCard.tsx', import.meta.url),
  'utf8',
);
const ACCOUNT_SRC = readFileSync(
  new URL('../../components/AccountModal.tsx', import.meta.url),
  'utf8',
);
const APP_SRC = readFileSync(
  new URL('../../App.tsx', import.meta.url),
  'utf8',
);
const TXMODAL_SRC = readFileSync(
  new URL('../../components/TransactionModal.tsx', import.meta.url),
  'utf8',
);
const STORAGE_SRC = readFileSync(
  new URL('../storage.ts', import.meta.url),
  'utf8',
);

describe('Settings toggle + wiring — same surface and mechanism as language (v7.5.99)', () => {
  it('AccountModal carries both options with the user\u2019s words and live examples', () => {
    expect(ACCOUNT_SRC).toContain('သိန်းဂဏန်း ဖြတ်မယ်');
    expect(ACCOUNT_SRC).toContain('သိန်းဂဏန်း မဖြတ်ဘူး');
    expect(ACCOUNT_SRC).toContain('ဥပမာ: 15.07502 သိန်း');
    expect(ACCOUNT_SRC).toContain('ဥပမာ: 1,507,502 ကျပ်');
    expect(ACCOUNT_SRC).toContain('Show amounts in lakhs');
    expect(ACCOUNT_SRC).toContain('Show full kyat amounts');
    expect(ACCOUNT_SRC).toContain('e.g. 15.07502 lakh');
    expect(ACCOUNT_SRC).toContain('e.g. 1,507,502 MMK');
    expect(ACCOUNT_SRC).toContain('amountDisplayMode');
    expect(ACCOUNT_SRC).toContain('onSetAmountDisplayMode');
    // 44px tap targets.
    expect(ACCOUNT_SRC).toContain('min-h-11');
  });

  it('App holds the mode in usePersistedState and syncs the formatter before re-render', () => {
    expect(APP_SRC).toContain(
      "usePersistedState<AmountDisplayMode>('ngwe_amount_display', 'lakh'",
    );
    expect(APP_SRC).toContain('setAmountDisplayMode(next)');
    expect(APP_SRC).toContain('amountDisplayMode={amountDisplayMode}');
    expect(APP_SRC).toContain(
      'onSetAmountDisplayMode={handleSetAmountDisplayMode}',
    );
  });

  it('the key is device-global like ngwe_lang (local-only, works for guests)', () => {
    expect(STORAGE_SRC).toContain("'ngwe_amount_display'");
  });

  it('formatLakhAmount keeps the 5-decimal lakh body verbatim', () => {
    expect(FORMATTERS_SRC).toContain('formatLakhAmount');
    expect(FORMATTERS_SRC).toContain('Number((Math.abs(amount) / 100000).toFixed(5)).toString()');
    expect(FORMATTERS_SRC).toContain('formatKyatAmount');
    expect(FORMATTERS_SRC).toContain('ngwe_amount_display');
  });
});

describe('Calendar short form + entry hint follow the mode (v7.5.99)', () => {
  it('formatShortLakhs switches to full grouped kyats, keeping its absolute contract', () => {
    expect(CALENDAR_SRC).toContain('getAmountDisplayMode');
    expect(CALENDAR_SRC).toContain('formatAbsoluteKyats(amount)');
    expect(CALENDAR_SRC).toContain('formatShortLakhs(amount)');
    expect(CALENDAR_SRC).toContain('Math.abs(amount)');
    // No toLocaleString-based amount display lives in the calendar:
    // grouping lives in formatters.ts (formatAbsoluteKyats).
    expect(CALENDAR_SRC).not.toContain('toLocaleString');
  });

  it('TransactionModal lakh hint is hidden in kyat mode, unchanged in lakh mode', () => {
    expect(TXMODAL_SRC).toContain("getAmountDisplayMode() === 'lakh'");
    expect(TXMODAL_SRC).toContain(
      'formatLakhs(parseMyanmarNumber(amount) || 0, lang)',
    );
  });
});

const VERSION_JSON = JSON.parse(
  readFileSync(new URL('../../../public/version.json', import.meta.url), 'utf8'),
);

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
    expect(entry.titleMy).toBe(
      "စုငွေအိုးထဲ ပိုက်ဆံအိတ်ကနေ တိုက်ရိုက် ပို့နိုင်ပြီ၊ ကဏ္ဍခွဲ ပျောက်တာ ပြင်ပြီး၊ ဆိုင်စုံ အားလုံး တစ်ခါတည်း ပေါင်းနိုင်ပြီ",
    );
    expect(entry.titleEn).toBe(
      "Send to a savings pot straight from a wallet, lost sub-categories fixed, and merge all duplicate shops at once",
    );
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

// [v7.5.99 top-up] Coordinator verification findings: calendar figures
// must wrap (not truncate) in kyat mode; mode-conditional labels;
// currency-ambiguous surfaces stay lakh-only; sibling lakh previews
// hide in kyat mode like the entry-form hint.
describe('v7.5.99 top-up — calendar wrap, labels, exemptions, preview gating', () => {
  const readSrc = (rel: string): string =>
    readFileSync(new URL(rel, import.meta.url), 'utf8');

  it('calendar day cells and summary tiles wrap in kyat mode, truncate in lakh mode', () => {
    const src = readSrc('../../components/SmartCalendarCard.tsx');
    expect(src).toContain('isKyatMode');
    expect(src).toContain('break-all leading-tight');
    // Lakh path keeps truncate rendering.
    expect(src).toContain("'truncate'");
  });

  it('calendar subtitle and amount header switch wording with the mode', () => {
    const src = readSrc('../../components/SmartCalendarCard.tsx');
    expect(src).toContain('ပမာဏ (ကျပ်)');
    expect(src).toContain('Amount (kyat)');
    expect(src).toContain('ကျပ်ဂဏန်း အပြည့်အစုံ');
    expect(src).toContain('ပမာဏ (သိန်း)');
  });

  it('dashboard total label switches wording with the mode', () => {
    const src = readSrc('../../components/Dashboard.tsx');
    expect(src).toContain('စုစုပေါင်း (ကျပ်ဖြင့်)');
    expect(src).toContain('Total (kyat)');
    expect(src).toContain('getAmountDisplayMode');
  });

  it('currency-ambiguous surfaces alias formatLakhs to the lakh-only form', () => {
    for (const rel of [
      '../../components/AdminPanel.tsx',
      '../../components/SyncStatusDrawer.tsx',
      '../../components/NotificationModal.tsx',
    ]) {
      expect(readSrc(rel)).toContain('formatLakhAmount as formatLakhs');
    }
  });

  it('sibling lakh previews hide in kyat mode (entry-hint parity)', () => {
    for (const rel of [
      '../../components/DebtModal.tsx',
      '../../components/RepaymentModal.tsx',
      '../../components/MonthlySavingsTarget.tsx',
      '../../components/ReconcileBalanceModal.tsx',
      '../../components/WalletModal.tsx',
    ]) {
      expect(readSrc(rel)).toContain("getAmountDisplayMode() === 'lakh'");
    }
    // Previews themselves are kept (hidden conditionally, not deleted).
    expect(readSrc('../../components/DebtModal.tsx')).toContain('≈ {formatLakhs(v, lang)}');
    expect(readSrc('../../components/RepaymentModal.tsx')).toContain('≈ {formatLakhs(parsedAmount, lang)}');
  });

  it('WalletsView MMK totals stay mode-aware (proper display, not a bypass)', () => {
    expect(readSrc('../../components/WalletsView.tsx')).toContain(
      "code === 'MMK' ? formatLakhs(data.total, lang)",
    );
  });
});

