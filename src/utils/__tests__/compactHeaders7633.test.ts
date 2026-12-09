// [v7.6.33] Compact & Modernized headers/stat strips: the big header
// cards and count-tile grids on Categories, Wallets, Data Management
// (and the Budget header, same pattern) become slim single rows and
// one-line summary strips. NO information and NO button is removed —
// every count, badge, chip and action stays; only density changes.
// Wallets' dark total-balance banner stays with all its lines.
// Source-text assertions follow the established pattern (no test
// renderer in this repo; vitest node env). NO path comparisons:
// sources are read via new URL(..., import.meta.url).
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import {
  VERSION_HISTORY,
  CURRENT_APP_VERSION,
  CURRENT_BUILD_NUMBER,
} from '../../data/versionHistory';

const CAT_SRC = readFileSync(
  new URL('../../components/CategoriesView.tsx', import.meta.url),
  'utf8',
);
const WAL_SRC = readFileSync(
  new URL('../../components/WalletsView.tsx', import.meta.url),
  'utf8',
);
const DM_SRC = readFileSync(
  new URL('../../components/DataManagementView.tsx', import.meta.url),
  'utf8',
);
const BUD_SRC = readFileSync(
  new URL('../../components/BudgetAnalyticsView.tsx', import.meta.url),
  'utf8',
);
const VEH_SRC = readFileSync(
  new URL('../../components/vehicles/VehiclesView.tsx', import.meta.url),
  'utf8',
);
const VERSION_JSON = JSON.parse(
  readFileSync(new URL('../../../public/version.json', import.meta.url), 'utf8'),
);

function block(src: string, start: string, end: string): string {
  const s = src.indexOf(start);
  expect(s).toBeGreaterThan(-1);
  const e = src.indexOf(end, s);
  expect(e).toBeGreaterThan(s);
  return src.slice(s, e);
}

describe('Categories compact header + stat strip (v7.6.33)', () => {
  it('the header is one slim row: icon + title + badge + the same two actions, no description', () => {
    const head = block(CAT_SRC, 'Header — compact single row', 'Free Plan Lock Notice');
    expect(head).toContain('px-3 py-2.5');
    expect(head).toContain('ကဏ္ဍများနှင့် ကဏ္ဍခွဲများ');
    expect(head).toContain('Categories & Sub-Categories');
    expect(head).toContain('Premium Unlocked');
    expect(head).toContain('Free View Only');
    expect(head).toContain('ကဏ္ဍများ ပေါင်းစပ်ရှင်းလင်းရန်');
    expect(head).toContain('ကဏ္ဍအသစ် ထည့်မည်');
    expect(head).not.toContain('ဝင်ငွေ၊ ထွက်ငွေ အဓိကကဏ္ဍ');
    expect(head).not.toContain('p-5 sm:p-6');
  });

  it('the four stat tiles are one strip showing all four counts', () => {
    const strip = block(CAT_SRC, 'Stats Summary Strip', 'Filter Tabs and Search Bar');
    expect(strip).toContain('{categories.length}');
    expect(strip).toContain('{totalSubCategoriesCount}');
    expect(strip).toContain("c.type === 'expense'");
    expect(strip).toContain("c.type === 'income'");
    expect(strip).toContain('ကဏ္ဍ စုစုပေါင်း');
    expect(strip).toContain('ကဏ္ဍခွဲ စုစုပေါင်း');
    expect(strip).toContain('ထွက်ငွေ ကဏ္ဍများ');
    expect(strip).toContain('ဝင်ငွေ ကဏ္ဍများ');
    expect(strip).toContain('Total Categories');
    expect(strip).toContain('Expense Categories');
    expect(strip).not.toContain('Stats Summary Bar');
    expect(strip).not.toContain('grid-cols-2 sm:grid-cols-4');
  });
});

describe('Wallets compact header + tightened banner (v7.6.33)', () => {
  it('the header is one slim row: title + count chip + Rates + Add, no description', () => {
    const head = block(WAL_SRC, 'Header — compact single row', 'Total Net Assets Banner');
    expect(head).toContain('px-3 py-2.5');
    expect(head).toContain('ပိုက်ဆံအိတ်များနှင့် ဘဏ်အကောင့်များ');
    expect(head).toContain('Wallets & Bank Accounts');
    expect(head).toContain('ပိုက်ဆံအိတ်');
    expect(head).toContain('ငွေလဲနှုန်းများ');
    expect(head).toContain('အကောင့်သစ်');
    expect(head).not.toContain('ငွေသား၊ KPay');
    expect(head).not.toContain('p-5 sm:p-6');
  });

  it('the dark balance banner keeps every line and both buttons, only tighter', () => {
    const banner = block(WAL_SRC, 'Total Net Assets Banner', 'Expandable Exchange Rates');
    expect(banner).toContain('p-3.5 sm:p-4 rounded-2xl');
    expect(banner).toContain('စာရင်းညှိမည်');
    expect(banner).toContain('ငွေလွှဲမည်');
    expect(banner).toContain('ယင်းအထဲက မျှဝေထားသော အကောင့်');
    expect(banner).toContain('သီးသန့် (မရောပါ)');
    expect(banner).toContain('အကောင့်အားလုံး စုစုပေါင်း');
    expect(banner).toContain('currencyBreakdown');
    expect(banner).not.toContain('p-6 rounded-3xl');
  });
});

describe('Data Management compact header + counts strip (v7.6.33)', () => {
  it('the header is one slim row with the badge; the seven tiles are one strip with all counts', () => {
    const head = block(DM_SRC, 'Header — compact single row', 'Cloud Sync Status');
    expect(head).toContain('ဒေတာ စီမံခန့်ခွဲမှု');
    expect(head).toContain('Data Management & Reset');
    expect(head).toContain('Premium Active');
    expect(head).not.toContain('သင့်စာရင်းဒေတာများကို သိမ်းဆည်းခြင်း');
    expect(head).not.toContain('Live Stored Data Counts Grid');
    expect(head).not.toContain('grid-cols-2 sm:grid-cols-4 lg:grid-cols-7');
    for (const [label, expr, unit] of [
      ['စာရင်းမှတ်တမ်း', '{transactions.length}', 'records'],
      ['အကြွေးစာရင်း', '{debts.length}', 'entries'],
      ['ပိုက်ဆံအိတ်များ', '{wallets.length}', 'accounts'],
      ['ကဏ္ဍများ', '{categories.length}', 'categories'],
      ['ဘတ်ဂျက်သတ်မှတ်ချက်', '{budgets.length}', 'targets'],
      ['ယာဉ်များ', '{vehicles.length}', 'vehicles'],
      ['ဆိုင်များ', '{shops.length}', 'shops'],
    ] as const) {
      expect(head).toContain(label);
      expect(head).toContain(expr);
      expect(head).toContain(unit);
    }
  });

  it('the Cloud Sync card below is untouched', () => {
    expect(DM_SRC).toContain('Cloud Sync အခြေအနေ');
    expect(DM_SRC).toContain('Cloud Sync Status');
    expect(DM_SRC).toContain('cloudTxIds');
  });
});

describe('Budget header compacted, the rest of the sweep left alone (v7.6.33)', () => {
  it('the Budget header is one slim row with every control kept, no description', () => {
    const head = block(BUD_SRC, 'Header & Controls — compact single row', 'Plan & Category Quota Indicator');
    expect(head).toContain('px-3 py-2.5');
    expect(head).toContain('လစဉ် ဘတ်ဂျက် စီမံခန့်ခွဲမှု');
    expect(head).toContain('Monthly Budget Management');
    expect(head).toContain('ဘတ်ဂျက် ထိန်းချုပ်စနစ်');
    expect(head).toContain('type="month"');
    expect(head).toContain('+ ဘတ်ဂျက်ကဏ္ဍ အသစ်ထည့်မည်');
    expect(head).toContain('ရောထားသည်');
    expect(head).toContain('သီးသန့်');
    expect(head).toContain('အားလုံး');
    expect(head).not.toContain('ဝင်ငွေ၏ ရာခိုင်နှုန်း');
    expect(head).not.toContain('p-5 rounded-2xl');
  });

  it('Vehicles metrics were already ultra-compact and Shops has no header banner — both untouched', () => {
    expect(VEH_SRC).toContain('Key metrics — ultra-compact single-row cards');
    expect(VEH_SRC).not.toContain('compact single row [v7.6.33]');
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

