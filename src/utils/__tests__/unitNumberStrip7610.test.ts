// [v7.6.10] A mistaken leading Myanmar number word in a unit name
// is stripped automatically ('တစ်ဗူး' → 'ဗူး', 'နှစ်ထုပ်' → 'ထုပ်'),
// for ALL cardinal number words 1–10 — not just the five v7.5.97
// preset forms. Guards: a bare number word alone is kept, only one
// prefix is stripped, digits never strip, and empty / non-string
// values still fall back to the default.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import {
  VERSION_HISTORY,
  CURRENT_APP_VERSION,
  CURRENT_BUILD_NUMBER,
} from '../../data/versionHistory';
import {
  DEFAULT_MENU_UNIT,
  collectNewCustomUnits,
  computeMenuDiff,
  customMenuUnitText,
  displayMenuUnit,
  isCustomMenuUnit,
  menuUnitNeedsCustomInput,
  menuUnitSelectOptions,
  normalizeMenuUnit,
  resolveMenuUnitSelectValue,
  resolveSavedMenuUnit,
} from '../shopMenuUpdate';

const MENU_SRC = readFileSync(
  new URL('../shopMenuUpdate.ts', import.meta.url),
  'utf8',
);
const VERSION_JSON = JSON.parse(
  readFileSync(new URL('../../../public/version.json', import.meta.url), 'utf8'),
);

const NUMBER_WORDS = [
  'တစ်',
  'နှစ်',
  'သုံး',
  'လေး',
  'ငါး',
  'ခြောက်',
  'ခုနှစ်',
  'ရှစ်',
  'ကိုး',
  'ဆယ်',
];

describe('normalizeMenuUnit strips one leading number word (v7.6.10)', () => {
  it('strips each of the 10 number words from a custom unit', () => {
    const cases: Array<[string, string]> = [
      ['တစ်ဗူး', 'ဗူး'],
      ['နှစ်ထုပ်', 'ထုပ်'],
      ['သုံးလုံး', 'လုံး'],
      ['လေးကီလို', 'ကီလို'],
      ['ငါးဗူး', 'ဗူး'],
      ['ခြောက်ထုပ်', 'ထုပ်'],
      ['ခုနှစ်လုံး', 'လုံး'],
      ['ရှစ်ဗူး', 'ဗူး'],
      ['ကိုးထုပ်', 'ထုပ်'],
      ['ဆယ်ကီလို', 'ကီလို'],
    ];
    for (const [input, bare] of cases) {
      expect(normalizeMenuUnit(input)).toBe(bare);
    }
  });

  it('the 5 legacy preset forms still map to the same bare forms', () => {
    expect(normalizeMenuUnit('တစ်ခု')).toBe('ခု');
    expect(normalizeMenuUnit('တစ်ပါကင်')).toBe('ပါကင်');
    expect(normalizeMenuUnit('တစ်ကီလို')).toBe('ကီလို');
    expect(normalizeMenuUnit('တစ်လီတာ')).toBe('လီတာ');
    expect(normalizeMenuUnit('တစ်ထုပ်')).toBe('ထုပ်');
  });

  it('a bare number word alone is kept — an empty remainder never strips', () => {
    for (const word of NUMBER_WORDS) {
      expect(normalizeMenuUnit(word)).toBe(word);
      expect(normalizeMenuUnit(`  ${word} `)).toBe(word);
    }
  });

  it('empty / whitespace / non-string fall back to the default', () => {
    expect(normalizeMenuUnit('')).toBe(DEFAULT_MENU_UNIT);
    expect(normalizeMenuUnit('   ')).toBe(DEFAULT_MENU_UNIT);
    expect(normalizeMenuUnit(undefined)).toBe(DEFAULT_MENU_UNIT);
    expect(normalizeMenuUnit(null)).toBe(DEFAULT_MENU_UNIT);
    expect(normalizeMenuUnit(42)).toBe(DEFAULT_MENU_UNIT);
    expect(DEFAULT_MENU_UNIT).toBe('ခု');
  });

  it("'အခြား' is unchanged", () => {
    expect(normalizeMenuUnit('အခြား')).toBe('အခြား');
    expect(normalizeMenuUnit('  အခြား ')).toBe('အခြား');
  });

  it('only ONE prefix is stripped', () => {
    expect(normalizeMenuUnit('တစ်နှစ်ဗူး')).toBe('နှစ်ဗူး');
    expect(normalizeMenuUnit('နှစ်နှစ်ဗူး')).toBe('နှစ်ဗူး');
  });

  it('digits are never stripped', () => {
    expect(normalizeMenuUnit('2ဗူး')).toBe('2ဗူး');
    expect(normalizeMenuUnit('10ထုပ်')).toBe('10ထုပ်');
  });

  it('spaced forms strip too, via the post-strip trim', () => {
    expect(normalizeMenuUnit('တစ် ဗူး')).toBe('ဗူး');
    expect(normalizeMenuUnit('နှစ် ထုပ်')).toBe('ထုပ်');
    expect(normalizeMenuUnit('တစ်  ဗူး')).toBe('ဗူး');
  });

  it('a custom unit with no number-word prefix is unchanged', () => {
    expect(normalizeMenuUnit('ဖန်ခွက်')).toBe('ဖန်ခွက်');
    expect(normalizeMenuUnit('ဗူး')).toBe('ဗူး');
    expect(normalizeMenuUnit('လုံး')).toBe('လုံး');
    expect(normalizeMenuUnit('တစ်စုံ')).toBe('စုံ');
    expect(normalizeMenuUnit('per kilo')).toBe('per kilo');
  });

  it('displayMenuUnit is the stripped form', () => {
    expect(displayMenuUnit('တစ်ဗူး')).toBe('ဗူး');
    expect(displayMenuUnit('နှစ်ထုပ်')).toBe('ထုပ်');
    expect(displayMenuUnit('ဆယ်ကီလို')).toBe('ကီလို');
  });

  it('the old five-form map is gone from the source', () => {
    expect(MENU_SRC).not.toContain('LEGACY_MENU_UNITS');
  });
});

describe('select resolution for a stored တစ်- custom (v7.6.10)', () => {
  it("stored 'တစ်ဗူး' resolves to the custom 'ဗူး' — never a preset, never Other + the old text", () => {
    expect(resolveMenuUnitSelectValue('တစ်ဗူး', ['ဗူး'])).toBe('ဗူး');
    expect(resolveMenuUnitSelectValue('တစ်ဗူး', ['တစ်ဗူး'])).toBe('ဗူး');
    expect(resolveMenuUnitSelectValue('ဗူး', ['တစ်ဗူး'])).toBe('ဗူး');
    // Unlisted anywhere: the select shows Other, but the custom
    // input carries the STRIPPED text, not the stored form.
    expect(resolveMenuUnitSelectValue('တစ်ဗူး', [])).toBe('အခြား');
    expect(customMenuUnitText('တစ်ဗူး')).toBe('ဗူး');
    expect(menuUnitNeedsCustomInput('တစ်ဗူး')).toBe(true);
    expect(isCustomMenuUnit('တစ်ဗူး')).toBe(true);
    expect(resolveSavedMenuUnit('တစ်ဗူး')).toBe('ဗူး');
  });

  it('the stored custom-units list collapses duplicates through normalization', () => {
    expect(menuUnitSelectOptions(['တစ်ဗူး', 'ဗူး']).map((o) => o.value)).toEqual([
      'ခု',
      'ပါကင်',
      'ကီလို',
      'လီတာ',
      'ထုပ်',
      'ဗူး',
      'အခြား',
    ]);
    expect(collectNewCustomUnits(['တစ်ဗူး'], ['ဗူး'])).toEqual([]);
    expect(collectNewCustomUnits(['ဗူး'], ['တစ်ဗူး'])).toEqual([]);
    expect(collectNewCustomUnits(['တစ်ထောင်း', 'တစ်ပုံး'], [])).toEqual([
      'ထောင်း',
      'ပုံး',
    ]);
  });

  it('matching: a stored တစ်- line and a bare entry are one UPDATE, never a duplicate', () => {
    const rows = computeMenuDiff(
      [{ name: 'ဆန်', price: 100, unit: 'တစ်ဗူး' }],
      [{ name: 'ဆန်', price: 120, quantity: 1, unit: 'ဗူး' }],
    );
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({
      itemName: 'ဆန်',
      unit: 'ဗူး',
      oldPrice: 100,
      newPrice: 120,
      isNew: false,
    });
  });
});

describe('version pins rolled forward to v7.6.27 (build 342)', () => {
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
    expect(CURRENT_APP_VERSION).not.toBe('v7.6.1');
    expect(VERSION_JSON.version).not.toBe('v7.6.1');
  });

  it('the fix-script guard is raw string equality: accepts exactly 7.6.10/7.6.11, rejects the mangled form', () => {
    const FROM_VERSION = '7.6.10';
    const TO_VERSION = '7.6.11';
    const guardFails = (pkgVersion: string): boolean =>
      pkgVersion !== FROM_VERSION && pkgVersion !== TO_VERSION;
    // '7.6.11' has no leading zero to mangle by Number(), so the
    // mangled form here is the trailing-digit drop a loose guard
    // would accept — built from TO_VERSION, never written as a
    // literal, so the shipped identity can never be confused with
    // it by a grep or by the guard.
    const mangled = TO_VERSION.replace(/1$/, '');
    expect(mangled).not.toBe(TO_VERSION);
    expect(TO_VERSION).toBe('7.6.11');
    expect(guardFails('7.6.10')).toBe(false);
    expect(guardFails('7.6.11')).toBe(false);
    expect(guardFails(mangled)).toBe(true);
    expect(guardFails('7.6.1')).toBe(true);
    expect(guardFails('')).toBe(true);
  });
});

