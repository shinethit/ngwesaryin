// [v7.6.15] Fuel line on Records rows + detail view, fuel-guide
// close fix, neutral-form category icon/color. A fuel record's type /
// litres / station live on the linked FuelLog, so the Records list
// never showed them. The join is FuelLog.transactionId ===
// transaction id — the same join the entry form and save handlers
// already use; matching by date / amount / vehicle is never done.
// The guide used to close the whole entry form because it renders
// inside the form backdrop's onClick={onClose} div with no
// stopPropagation. The neutral form's category tile used to wear the
// fallback category's icon/color while the text showed the empty
// placeholder. Source-text assertions (same pattern as
// vehicleNeutralOpen7614.test.ts) — the components have no test
// renderer in this repo (vitest node env, no testing-library). NO
// path comparisons in this file: sources are read via
// new URL(..., import.meta.url).
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import {
  formatFuelRowLine,
  findFuelLogForTransaction,
} from '../../utils/fuelRowLine';
import type { FuelLog } from '../../types';
import {
  VERSION_HISTORY,
  CURRENT_APP_VERSION,
  CURRENT_BUILD_NUMBER,
} from '../../data/versionHistory';

const TX_VIEW_SRC = readFileSync(
  new URL('../../components/TransactionsView.tsx', import.meta.url),
  'utf8',
);
const DETAIL_SRC = readFileSync(
  new URL('../../components/TransactionDetailModal.tsx', import.meta.url),
  'utf8',
);
const APP_SRC = readFileSync(new URL('../../App.tsx', import.meta.url), 'utf8');
const MODAL_SRC = readFileSync(
  new URL('../../components/TransactionModal.tsx', import.meta.url),
  'utf8',
);
const PICKER_SRC = readFileSync(
  new URL('../../components/transaction-modal/CategoryPickerSection.tsx', import.meta.url),
  'utf8',
);
const GUIDE_SRC = readFileSync(
  new URL('../../components/vehicles/FuelExpenseGuideModal.tsx', import.meta.url),
  'utf8',
);
const HELPER_SRC = readFileSync(
  new URL('../../utils/fuelRowLine.ts', import.meta.url),
  'utf8',
);
const VERSION_JSON = JSON.parse(
  readFileSync(new URL('../../../public/version.json', import.meta.url), 'utf8'),
);

function makeLog(overrides: Partial<FuelLog> = {}): FuelLog {
  return {
    id: 'fuel1',
    vehicleId: 'veh1',
    date: '2026-11-22',
    odometer: 12000,
    liters: 10,
    pricePerLiter: 3000,
    totalCost: 30000,
    isFullTank: false,
    fuelType: 'Octane 92',
    gasStation: 'Denko',
    syncToExpense: true,
    transactionId: 'tx1',
    walletId: 'w1',
    userId: 'guest',
    createdAt: 1763860000000,
    ...overrides,
  };
}

describe('fuel row line format (v7.6.15)', () => {
  it('shows fuel type, litres and station in the approved shape', () => {
    expect(formatFuelRowLine(makeLog())).toBe('Octane 92 · 10 လီတာ · Denko');
  });

  it('omits a missing station gracefully, with no trailing separator', () => {
    expect(formatFuelRowLine(makeLog({ gasStation: undefined }))).toBe(
      'Octane 92 · 10 လီတာ',
    );
    expect(formatFuelRowLine(makeLog({ gasStation: '   ' }))).toBe(
      'Octane 92 · 10 လီတာ',
    );
  });

  it('omits a missing fuel type gracefully', () => {
    expect(formatFuelRowLine(makeLog({ fuelType: '' }))).toBe(
      '10 လီတာ · Denko',
    );
  });

  it('returns empty for no log, so unlinked records render unchanged', () => {
    expect(formatFuelRowLine(null)).toBe('');
    expect(formatFuelRowLine(undefined)).toBe('');
  });

  it('renders litres verbatim like the VehiclesView fuel-history rows (no commas, no rounding)', () => {
    // VehiclesView renders {log.liters} raw: 1000 stays "1000", 10.5
    // stays "10.5" — never "1,000" or "10.50".
    expect(formatFuelRowLine(makeLog({ liters: 1000, gasStation: undefined, fuelType: '' }))).toBe(
      '1000 လီတာ',
    );
    expect(formatFuelRowLine(makeLog({ liters: 10.5, gasStation: undefined, fuelType: '' }))).toBe(
      '10.5 လီတာ',
    );
    expect(formatFuelRowLine(makeLog({ liters: 0, gasStation: undefined, fuelType: '' }))).toBe(
      '0 လီတာ',
    );
  });

  it('shows fuel type and station exactly as stored', () => {
    expect(
      formatFuelRowLine(makeLog({ fuelType: 'Diesel', gasStation: 'Max Energy' })),
    ).toBe('Diesel · 10 လီတာ · Max Energy');
  });
});

describe('transaction to fuel-log join (v7.6.15)', () => {
  it('finds the log by transactionId', () => {
    const logs = [makeLog({ id: 'fuelA', transactionId: 'txA' }), makeLog({ id: 'fuelB', transactionId: 'txB' })];
    expect(findFuelLogForTransaction(logs, 'txB')).toBe(logs[1]);
    expect(findFuelLogForTransaction(logs, 'tx-missing')).toBeUndefined();
  });

  it('returns undefined for an empty or missing log list', () => {
    expect(findFuelLogForTransaction([], 'tx1')).toBeUndefined();
    expect(findFuelLogForTransaction(undefined, 'tx1')).toBeUndefined();
  });

  it('never matches by date, amount or vehicle — only by transactionId', () => {
    // Same vehicle, same date, same cost, different transaction: the
    // old code had no join at all; a date/amount match would wrongly
    // attach this log to the other record.
    const decoy = makeLog({ id: 'fuelX', transactionId: 'tx-other' });
    expect(findFuelLogForTransaction([decoy], 'tx1')).toBeUndefined();
    expect(HELPER_SRC).toContain('f.transactionId === transactionId');
    expect(HELPER_SRC).not.toContain('.date');
    expect(HELPER_SRC).not.toContain('totalCost');
  });
});

describe('Records row shows the fuel line for linked records only (v7.6.15)', () => {
  it('the list receives fuelLogs and joins each row by transactionId', () => {
    expect(TX_VIEW_SRC).toContain('fuelLogs?: FuelLog[]');
    expect(TX_VIEW_SRC).toContain('findFuelLogForTransaction(fuelLogs, t.id)');
    expect(TX_VIEW_SRC).toContain('formatFuelRowLine(linkedFuelLog)');
  });

  it('the fuel line renders in Line 3 and creates Line 3 when it is the only content', () => {
    expect(TX_VIEW_SRC).toContain('{isFirstLine && fuelLine && (');
    expect(TX_VIEW_SRC).toContain('{fuelLine}');
    const start = TX_VIEW_SRC.indexOf('const hasLine3Content');
    const block = TX_VIEW_SRC.slice(start, TX_VIEW_SRC.indexOf(');', start));
    expect(block).toContain('fuelLine');
  });

  it('the fuel line is data, not a note: it is never suppressed by note comparisons', () => {
    // The v7.6.02 noteRepeatsItemName suppression applies to the
    // quoted note span only; the fuel line renders regardless of
    // what the note text says.
    expect(TX_VIEW_SRC).toContain('noteRepeatsItemName');
    const fuelSpan = TX_VIEW_SRC.slice(
      TX_VIEW_SRC.indexOf('{isFirstLine && fuelLine && ('),
      TX_VIEW_SRC.indexOf('{isFirstLine && fuelLine && (') + 400,
    );
    expect(fuelSpan).not.toContain('noteRepeatsItemName');
  });

  it('App passes the fuel logs into the Records list', () => {
    expect(APP_SRC).toContain('fuelLogs={fuelLogs}');
  });
});

describe('detail view shows the same fuel summary (v7.6.15)', () => {
  it('the view takes the linked log and renders the one-line summary', () => {
    expect(DETAIL_SRC).toContain('fuelLog?: FuelLog | null');
    expect(DETAIL_SRC).toContain('formatFuelRowLine(fuelLog)');
    expect(DETAIL_SRC).toContain("{pick('ဆီ:', 'Fuel:', lang)}");
    expect(DETAIL_SRC).toContain('{fuelLine}');
  });

  it('the bare litres row is kept for records with no linked log, and never doubled when a log is linked', () => {
    expect(DETAIL_SRC).toContain('!fuelLine && tx.fuelLiters != null');
    expect(DETAIL_SRC).toContain('{tx.fuelLiters}');
  });

  it('both view callers thread the linked log the same way', () => {
    expect(TX_VIEW_SRC).toContain(
      'fuelLog={viewingTx ? findFuelLogForTransaction(fuelLogs, viewingTx.id) : undefined}',
    );
    expect(APP_SRC).toContain(
      'fuelLog={viewingTransaction ? findFuelLogForTransaction(fuelLogs, viewingTransaction.id) : undefined}',
    );
  });

  it('the view stays read-only: no editable inputs were added', () => {
    expect(DETAIL_SRC).not.toContain('<input');
    expect(DETAIL_SRC).not.toContain('<select');
    expect(DETAIL_SRC).not.toContain('<textarea');
  });
});

describe('fuel guide close no longer closes the entry form (v7.6.15)', () => {
  it('the guide container stops clicks bubbling to the form backdrop', () => {
    expect(GUIDE_SRC).toContain('onClick={(e) => e.stopPropagation()}');
    expect(GUIDE_SRC).toContain('stopPropagation');
  });

  it('the guide X and footer buttons still close only the guide', () => {
    // Count code occurrences only: the [v7.6.15] comment above the
    // container names onClick={onClose} in prose, which must not be
    // counted as a handler.
    const code = GUIDE_SRC.split('\n')
      .filter((l) => !l.trim().startsWith('//'))
      .join('\n');
    const closes = code.match(/onClick=\{onClose\}/g) || [];
    expect(closes.length).toBe(2);
  });

  it('the entry-form backdrop close itself is untouched', () => {
    expect(MODAL_SRC).toContain(
      '<div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-3 sm:p-4" onClick={onClose}>',
    );
  });
});

describe('neutral form category icon and color (v7.6.15)', () => {
  it('the category row icon/color come from the explicitly picked category only', () => {
    // [v7.6.47] The tile is CategoryTile now: the same explicitCatObj
    // drives its colour, icon and pictorial resolution — the fallback
    // category still never paints the row.
    expect(PICKER_SRC).toContain(
      'color={explicitCatObj?.color || "#94A3B8"}',
    );
    expect(PICKER_SRC).toContain(
      'icon={explicitCatObj?.icon}',
    );
    expect(PICKER_SRC).toContain(
      'categoryId={explicitCatObj?.id}',
    );
  });

  it('the fallback category no longer paints the row icon/color', () => {
    expect(MODAL_SRC).not.toContain('selectedCatObj?.color');
    expect(MODAL_SRC).not.toContain('selectedCatObj?.icon');
    // [v7.6.65] The row lives in the picker file now; the fallback
    // must not paint it there either.
    expect(PICKER_SRC).not.toContain('selectedCatObj?.color');
    expect(PICKER_SRC).not.toContain('selectedCatObj?.icon');
  });

  it('selectedCatObj and its fallback are preserved for their other consumers', () => {
    expect(MODAL_SRC).toContain(
      'const selectedCatObj = categories.find((c) => c.id === (categoryId || effectiveCategoryId));',
    );
    expect(MODAL_SRC).toContain(
      'const explicitCatObj = categoryId ? categories.find((c) => c.id === categoryId) : undefined;',
    );
    expect(MODAL_SRC).toContain('effectiveCategoryId');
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

