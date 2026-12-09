// [v7.6.20] Smart Calendar day detail shows the same detail as the
// Records list: a fuel-linked record shows the fuel line WITH the
// per-litre rate, a multi-item record shows qty/unit/price per item,
// and the shop shows on non-fuel rows. The note fallback, the
// calendar cells and the amounts are untouched. Pure-function tests
// plus source-text assertions (same pattern as fuelRowLine7615 —
// the components have no test renderer in this repo; vitest node
// env, no testing-library). NO path comparisons in this file:
// sources are read via new URL(..., import.meta.url).
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import {
  formatFuelRowLine,
  formatFuelRowLineWithRate,
  findFuelLogForTransaction,
} from '../../utils/fuelRowLine';
import {
  formatCalendarDetailItems,
  formatCalendarDetailItemsDetailed,
  resolveCalendarDetailLine,
  resolveCalendarDetailMainLabel,
} from '../../utils/calendarDetailLabels';
import type { FuelLog, TransactionItem } from '../../types';
import {
  VERSION_HISTORY,
  CURRENT_APP_VERSION,
  CURRENT_BUILD_NUMBER,
} from '../../data/versionHistory';

const CAL_SRC = readFileSync(
  new URL('../../components/SmartCalendarCard.tsx', import.meta.url),
  'utf8',
);
const DASH_SRC = readFileSync(
  new URL('../../components/Dashboard.tsx', import.meta.url),
  'utf8',
);
const APP_SRC = readFileSync(new URL('../../App.tsx', import.meta.url), 'utf8');
const TX_VIEW_SRC = readFileSync(
  new URL('../../components/TransactionsView.tsx', import.meta.url),
  'utf8',
);
const DETAIL_SRC = readFileSync(
  new URL('../../components/TransactionDetailModal.tsx', import.meta.url),
  'utf8',
);
const VERSION_JSON = JSON.parse(
  readFileSync(new URL('../../../public/version.json', import.meta.url), 'utf8'),
);

function makeLog(overrides: Partial<FuelLog> = {}): FuelLog {
  return {
    id: 'fuel1',
    vehicleId: 'veh1',
    date: '2026-11-23',
    odometer: 12000,
    liters: 2.23,
    pricePerLiter: 4035,
    totalCost: 9000,
    isFullTank: false,
    fuelType: 'Octane 95',
    gasStation: '103',
    syncToExpense: true,
    transactionId: 'tx1',
    walletId: 'w1',
    userId: 'guest',
    createdAt: 1763860000000,
    ...overrides,
  };
}

function makeItem(overrides: Partial<TransactionItem> = {}): TransactionItem {
  return {
    name: 'DexOph',
    price: 500,
    quantity: 1,
    amount: 500,
    unit: 'ခု',
    ...overrides,
  };
}

describe('calendar fuel line with rate (v7.6.20)', () => {
  it('shows fuel type, litres, rate and station in the approved shape', () => {
    expect(formatFuelRowLineWithRate(makeLog())).toBe(
      'Octane 95 · 2.23 လီတာ · 4035/လီတာ · 103',
    );
  });

  it('omits a missing or zero rate gracefully, with no trailing separator', () => {
    expect(formatFuelRowLineWithRate(makeLog({ pricePerLiter: 0 }))).toBe(
      'Octane 95 · 2.23 လီတာ · 103',
    );
    expect(
      formatFuelRowLineWithRate(
        makeLog({ pricePerLiter: undefined as unknown as number }),
      ),
    ).toBe('Octane 95 · 2.23 လီတာ · 103');
  });

  it('renders the rate verbatim like the litres (no commas, no rounding)', () => {
    expect(
      formatFuelRowLineWithRate(
        makeLog({
          pricePerLiter: 10000,
          fuelType: '',
          gasStation: undefined,
          liters: 1000,
        }),
      ),
    ).toBe('1000 လီတာ · 10000/လီတာ');
    expect(
      formatFuelRowLineWithRate(
        makeLog({ pricePerLiter: 3150.5, fuelType: '', gasStation: undefined }),
      ),
    ).toBe('2.23 လီတာ · 3150.5/လီတာ');
  });

  it('returns empty for no log, so unlinked records render unchanged', () => {
    expect(formatFuelRowLineWithRate(null)).toBe('');
    expect(formatFuelRowLineWithRate(undefined)).toBe('');
  });

  it('the Records variant is unchanged: no rate, same shape as v7.6.15', () => {
    expect(formatFuelRowLine(makeLog())).toBe('Octane 95 · 2.23 လီတာ · 103');
    expect(formatFuelRowLine(makeLog({ pricePerLiter: 0 }))).toBe(
      'Octane 95 · 2.23 လီတာ · 103',
    );
  });

  it('the join is still transactionId only', () => {
    const logs = [
      makeLog({ id: 'fuelA', transactionId: 'txA' }),
      makeLog({ id: 'fuelB', transactionId: 'txB' }),
    ];
    expect(findFuelLogForTransaction(logs, 'txB')).toBe(logs[1]);
    expect(findFuelLogForTransaction(undefined, 'txB')).toBeUndefined();
  });
});

describe('detailed item line (v7.6.20)', () => {
  it('shows name with price, quantity and unit per item', () => {
    expect(formatCalendarDetailItemsDetailed([makeItem()], 'my')).toBe(
      'DexOph (500 MMK × 1 ခု)',
    );
    expect(
      formatCalendarDetailItemsDetailed(
        [makeItem({ name: 'Rice', price: 2500, quantity: 2, unit: 'ကီလို' })],
        'en',
      ),
    ).toBe('Rice (2,500 MMK × 2 ကီလို)');
  });

  it('omits the unit cleanly when the stored unit is blank', () => {
    expect(
      formatCalendarDetailItemsDetailed(
        [makeItem({ unit: '' }), makeItem({ name: 'Oil', unit: '   ' })],
        'my',
      ),
    ).toBe('DexOph (500 MMK × 1) · Oil (500 MMK × 1)');
  });

  it('keeps the first-2 + N-more truncation of the names-only line', () => {
    const items = [makeItem(), makeItem({ name: 'B' }), makeItem({ name: 'C' })];
    expect(formatCalendarDetailItemsDetailed(items, 'my')).toBe(
      'DexOph (500 MMK × 1 ခု) · B (500 MMK × 1 ခု) · +1 မျိုး',
    );
    expect(formatCalendarDetailItemsDetailed(items, 'en')).toContain('+1 more');
  });

  it('returns null when there is nothing nameable, so the note fallback applies', () => {
    expect(formatCalendarDetailItemsDetailed(undefined, 'my')).toBeNull();
    expect(formatCalendarDetailItemsDetailed([], 'my')).toBeNull();
    expect(
      formatCalendarDetailItemsDetailed(
        [makeItem({ name: '' }), makeItem({ name: '   ' })],
        'my',
      ),
    ).toBeNull();
  });

  it('the names-only helper is unchanged', () => {
    expect(
      formatCalendarDetailItems([makeItem(), makeItem({ name: 'B' })], 'my'),
    ).toBe('DexOph · B');
    expect(resolveCalendarDetailMainLabel('sub_x', undefined, 'ယာဉ်', 'my')).toBe(
      'ယာဉ်',
    );
  });
});

describe('day-detail line precedence (v7.6.20)', () => {
  it('the fuel line wins over the item line when a log is linked', () => {
    const fuelLine = formatFuelRowLineWithRate(makeLog());
    expect(resolveCalendarDetailLine(fuelLine, [makeItem()], 'my')).toBe(fuelLine);
  });

  it('falls through to the detailed item line when the fuel line is empty', () => {
    expect(resolveCalendarDetailLine('', [makeItem()], 'my')).toBe(
      'DexOph (500 MMK × 1 ခု)',
    );
  });

  it('returns null when there is neither a fuel line nor nameable items', () => {
    expect(resolveCalendarDetailLine('', undefined, 'my')).toBeNull();
    expect(resolveCalendarDetailLine('', [], 'en')).toBeNull();
  });
});

describe('calendar wiring (v7.6.20)', () => {
  it('the card takes fuelLogs and joins each day-detail row by transactionId', () => {
    expect(CAL_SRC).toContain('fuelLogs?: FuelLog[]');
    expect(CAL_SRC).toContain('findFuelLogForTransaction(fuelLogs, t.id)');
    expect(CAL_SRC).toContain('formatFuelRowLineWithRate(linkedFuelLog)');
    expect(CAL_SRC).toContain('resolveCalendarDetailLine(fuelLine, t.items, lang)');
  });

  it('the shop line renders on non-fuel rows only', () => {
    expect(CAL_SRC).toContain('{shopLine}');
    expect(CAL_SRC).toContain('t.shopName');
    const gate = CAL_SRC.slice(
      CAL_SRC.indexOf('const shopLine'),
      CAL_SRC.indexOf('const shopLine') + 120,
    );
    expect(gate).toContain('!fuelLine');
  });

  it('Dashboard threads fuelLogs through with its call signature otherwise intact', () => {
    expect(DASH_SRC).toContain('fuelLogs?: FuelLog[]');
    expect(DASH_SRC).toContain('fuelLogs={fuelLogs}');
    expect(DASH_SRC).toContain('transactions={scopedTransactions}');
  });

  it('App passes its fuelLogs state into Dashboard', () => {
    const start = APP_SRC.indexOf('<Dashboard');
    const block = APP_SRC.slice(start, APP_SRC.indexOf('/>', start));
    expect(block).toContain('fuelLogs={fuelLogs}');
  });

  it('no fuelLogs prop still renders: the card defaults it to an empty list', () => {
    expect(CAL_SRC).toContain('fuelLogs = [],');
  });

  it('the note fallback keeps its quotes and italics', () => {
    expect(CAL_SRC).toContain('"{t.note}"');
    expect(CAL_SRC).toContain('truncate italic');
  });

  it('calendar cells and amounts are untouched', () => {
    expect(CAL_SRC).toContain('fmtCell(t.amount)');
    expect(CAL_SRC).toContain('formatShortLakhs');
  });

  it('the Records list and detail view keep the rateless fuel line', () => {
    expect(TX_VIEW_SRC).toContain('formatFuelRowLine(linkedFuelLog)');
    expect(TX_VIEW_SRC).not.toContain('formatFuelRowLineWithRate');
    expect(DETAIL_SRC).toContain('formatFuelRowLine(fuelLog)');
    expect(DETAIL_SRC).not.toContain('formatFuelRowLineWithRate');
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

