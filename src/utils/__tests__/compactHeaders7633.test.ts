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
    expect(CURRENT_APP_VERSION).toBe('v7.6.84');
    expect(CURRENT_BUILD_NUMBER).toBe(398);
    expect(VERSION_JSON.version).toBe('v7.6.84');
    expect(VERSION_JSON.buildNumber).toBe(398);
    const entry = VERSION_HISTORY[0];
    expect(entry.version).toBe('v7.6.84');
    expect(entry.buildNumber).toBe(398);
    expect(entry.releaseDate).toBe('2026-12-05');
    expect(entry.tag).toBe('fix');
    expect(entry.titleMy).toBe("လက်ကျန်ပြောင်းတိုင်း ရက်စွဲပါတဲ့ ညှိချက်စာကြောင်း ကျန်အောင် ပြင်ဆင်ခြင်း");
    expect(entry.titleEn).toBe("Balance changes now leave a visible, dated adjustment line");
    expect(entry.changesMy).toEqual(VERSION_JSON.changesMy);
    expect(entry.changesEn).toEqual(VERSION_JSON.changesEn);
    expect(entry.changesMy).toHaveLength(1);
    expect(entry.changesEn).toHaveLength(1);
    expect(entry.changesMy[0]).toBe(
      "ဘာကြောင့် ဖြစ်ရတာလဲ — ပိုက်ဆံအိတ် ပြင်တဲ့ဖောင်က လက်ကျန်ငွေ ပြောင်းတိုင်း ရက်စွဲနဲ့ ခြေရာခံစာကြောင်း ဘာမှ မကျန်ခဲ့သလို၊ စာရင်းညှိတဲ့ဖောင်ကလည်း စာကြောင်းရဲ့ ရက်စွဲကို UTC နေ့နဲ့ အလိုအလျောက် သတ်မှတ်ခဲ့တာမို့ မြန်မာအချိန် မနက်စောစော (၀၀:၀၀–၀၆:၂၉) ညှိရင် မနေ့က ရက်စွဲ ဖြစ်သွားပါတယ်။ ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — ဖောင်နှစ်ခုလုံးမှာ ရက်စွဲ ရွေးလို့ ရပါပြီ (ပုံမှန်အားဖြင့် ဒီနေ့၊ ဒေသရက်စွဲ — အတိတ်ရက်စွဲ ရွေးနိုင်ပြီး အနာဂတ် ရက်စွဲ ရွေးလို့ မရပါ) — လက်ကျန် ပြောင်းတိုင်း ရက်စွဲပါတဲ့ ညှိချက်စာကြောင်း တစ်ကြောင်း မြင်ရပြီး ဘယ်စုစုပေါင်းမှာမှ ထည့်မတွက်ပါ — ဂဏန်း အတူတူ ပြန်ရိုက်ရင် စာကြောင်း မရေးပါ — အနှုတ် လက်ကျန်ကိုတော့ ပြင်တဲ့ဖောင်နဲ့ မဟုတ်ဘဲ စာရင်းညှိတဲ့ လမ်းကြောင်းကပဲ သတ်မှတ်ရပါမယ်။ စမ်းသပ်စစ်ဆေးမှု ရလဒ် — ရက်စွဲ ရွေးတာ၊ အနာဂတ် ရက်စွဲ ငြင်းတာ၊ အတိတ်ရက်စွဲ စာကြောင်း စုစုပေါင်း မပြောင်းတာ၊ ဂဏန်း အတူတူ ပြန်ရိုက်တာ၊ ကန့်သတ်ချက် ရောက်နေချိန် ပိတ်တာတွေကို မြန်မာ/အင်္ဂလိပ်၊ ဖုန်းအကျယ် နှစ်မျိုးမှာ စစ်ဆေးအတည်ပြုထားပါတယ် — အတိတ်ရက်စွဲ စာကြောင်းက ကန့်သတ်ချက် ရေတွက်မှုထဲ နောက်ပိုင်း မပါတာနဲ့ မျှဝေထားတဲ့ ပိုက်ဆံအိတ်မှာ တခြားသူ ညှိတဲ့ စာကြောင်းက ပိုင်ရှင်ဘက် လက်ကျန်ကို မရွှေ့တာတို့က အရင်အတိုင်း ကန့်သတ်ချက်အဖြစ် ကျန်နေပါတယ်။",
    );
    expect(entry.changesEn[0]).toBe(
      "Root cause — editing a wallet balance left no date and no trace, and the reconcile form dated its line with the UTC day, so reconciles in the early morning in Myanmar time (00:00–06:29 MMT) were dated yesterday. How it was fixed — both forms now carry a date (default today, local calendar date; earlier dates allowed; future dates blocked) — every balance change now leaves a visible, dated adjustment line that is never counted in any total — saving the same value writes no line — and a negative balance still goes through Reconcile, not the edit form. Verification — picking a date, future-date rejection, backdated lines leaving every total unchanged, same-value saves, and blocking at the plan limit were checked in Myanmar and English at two phone widths — the known limits stand: a backdated line is not counted in later plan-limit tallies, and a collaborator’s line on a shared wallet does not move the owner’s stored balance.",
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

