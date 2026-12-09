// [v7.6.02] Collapsed unit_qty rows show the item name in Line 3
// beside the note (name first, then the quoted note, then the
// x {qty}{unit} chip). Source-text assertions (same pattern as
// unitQtyUnit800.test.ts) — the components have no test renderer
// in this repo (vitest node env, no testing-library); the render
// rule itself is mirrored exactly below and layout behaviour is
// verified by renders.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import {
  VERSION_HISTORY,
  CURRENT_APP_VERSION,
  CURRENT_BUILD_NUMBER,
} from '../../data/versionHistory';

const TXVIEW_SRC = readFileSync(
  new URL('../../components/TransactionsView.tsx', import.meta.url),
  'utf8',
);
const MODAL_SRC = readFileSync(
  new URL('../../components/TransactionModal.tsx', import.meta.url),
  'utf8',
);
const HISTORY_SRC = readFileSync(
  new URL('../../components/ItemPriceHistoryModal.tsx', import.meta.url),
  'utf8',
);
const CAL_SRC = readFileSync(
  new URL('../../components/SmartCalendarCard.tsx', import.meta.url),
  'utf8',
);
const VERSION_JSON = JSON.parse(
  readFileSync(new URL('../../../public/version.json', import.meta.url), 'utf8'),
);

interface RowItem {
  name: string;
  quantity?: number;
  unit?: string;
}

interface RowShape {
  unitPrice?: number;
  note?: string;
  items?: RowItem[];
}

/** The Line 3 rule, copied expression-for-expression from TransactionsView. */
function line3Rule(t: RowShape): { label: string; suppressNote: boolean } {
  const unitQtyItemNames = t.unitPrice
    ? (t.items || [])
        .map((it) => (it.name || '').trim())
        .filter((n) => n.length > 0)
    : [];
  const unitQtyItemLabel =
    unitQtyItemNames.length === 0
      ? ''
      : unitQtyItemNames.length === 1
        ? unitQtyItemNames[0]
        : `${unitQtyItemNames[0]} +${unitQtyItemNames.length - 1} မျိုး`;
  const noteRepeatsItemName =
    unitQtyItemNames.length === 1 &&
    !!t.note &&
    t.note.trim().toLowerCase() === unitQtyItemNames[0].toLowerCase();
  return { label: unitQtyItemLabel, suppressNote: noteRepeatsItemName };
}

describe('collapsed unit_qty row shows the item name beside the note (v7.6.02)', () => {
  it('name differs from the note: both render, name first', () => {
    const r = line3Rule({
      unitPrice: 5000,
      note: 'နားထည့်ဆေးရည်',
      items: [{ name: 'နားထည့်ဆေးရည် (ညဘက်)', quantity: 1, unit: 'ခု' }],
    });
    // The note merely contains the name here, so both must show.
    expect(r.label).toBe('နားထည့်ဆေးရည် (ညဘက်)');
    expect(r.suppressNote).toBe(false);
  });

  it('name differs from the note (screenshot shape): name + quoted note + chip', () => {
    const r = line3Rule({
      unitPrice: 5000,
      note: 'ညဘက်သုံး',
      items: [{ name: 'နားထည့်ဆေးရည်', quantity: 1, unit: 'ခု' }],
    });
    expect(r.label).toBe('နားထည့်ဆေးရည်');
    expect(r.suppressNote).toBe(false);
  });

  it('name equals the note exactly: name once, quoted note suppressed', () => {
    const r = line3Rule({
      unitPrice: 5000,
      note: 'နားထည့်ဆေးရည်',
      items: [{ name: 'နားထည့်ဆေးရည်', quantity: 1, unit: 'ခု' }],
    });
    expect(r.label).toBe('နားထည့်ဆေးရည်');
    expect(r.suppressNote).toBe(true);
  });

  it('dedup is trim + case-insensitive: whitespace and case variants suppress', () => {
    expect(
      line3Rule({
        unitPrice: 5000,
        note: '  နားထည့်ဆေးရည်  ',
        items: [{ name: 'နားထည့်ဆေးရည်', quantity: 1, unit: 'ခု' }],
      }).suppressNote,
    ).toBe(true);
    expect(
      line3Rule({
        unitPrice: 5000,
        note: '  vitamin c ',
        items: [{ name: 'Vitamin C', quantity: 1, unit: 'ဗူး' }],
      }).suppressNote,
    ).toBe(true);
    expect(
      line3Rule({
        unitPrice: 5000,
        note: 'VITAMIN C',
        items: [{ name: 'vitamin c', quantity: 1, unit: 'ဗူး' }],
      }).suppressNote,
    ).toBe(true);
  });

  it('a note that merely contains the name is NOT suppressed', () => {
    const r = line3Rule({
      unitPrice: 5000,
      note: 'နားထည့်ဆေးရည် (ညဘက်)',
      items: [{ name: 'နားထည့်ဆေးရည်', quantity: 1, unit: 'ခု' }],
    });
    expect(r.label).toBe('နားထည့်ဆေးရည်');
    expect(r.suppressNote).toBe(false);
  });

  it('name present, no note: name shows, nothing to suppress', () => {
    const r = line3Rule({
      unitPrice: 5000,
      items: [{ name: 'နားထည့်ဆေးရည်', quantity: 1, unit: 'ခု' }],
    });
    expect(r.label).toBe('နားထည့်ဆေးရည်');
    expect(r.suppressNote).toBe(false);
  });

  it('empty / whitespace-only names: no name span, row unchanged', () => {
    expect(
      line3Rule({ unitPrice: 5000, note: 'မှတ်ချက်', items: [{ name: '' }] }).label,
    ).toBe('');
    expect(
      line3Rule({ unitPrice: 5000, items: [{ name: '   ' }] }).label,
    ).toBe('');
    expect(line3Rule({ unitPrice: 5000, items: [] }).label).toBe('');
    expect(line3Rule({ unitPrice: 5000 }).label).toBe('');
  });

  it('defensive multi-item case: first name + remaining count, blanks filtered', () => {
    expect(
      line3Rule({
        unitPrice: 5000,
        items: [
          { name: 'အင်ဂျင်ဝိုင်', quantity: 1 },
          { name: 'ဘရိတ်', quantity: 1 },
          { name: 'ဖီလ်တာ', quantity: 1 },
        ],
      }).label,
    ).toBe('အင်ဂျင်ဝိုင် +2 မျိုး');
    expect(
      line3Rule({
        unitPrice: 5000,
        items: [{ name: 'အင်ဂျင်ဝိုင်' }, { name: '  ' }, { name: 'ဘရိတ်' }],
      }).label,
    ).toBe('အင်ဂျင်ဝိုင် +1 မျိုး');
    // Multi-name rows never dedup against the note: the displayed
    // label carries the +N suffix, so it cannot equal the note.
    expect(
      line3Rule({
        unitPrice: 5000,
        note: 'အင်ဂျင်ဝိုင်',
        items: [{ name: 'အင်ဂျင်ဝိုင်' }, { name: 'ဘရိတ်' }],
      }).suppressNote,
    ).toBe(false);
  });
});

describe('the name renders only in the unitPrice branch (v7.6.02)', () => {
  it('shopping-list and direct rows get no name label', () => {
    // No unitPrice: the shopping branch — items exist but the label
    // stays empty, so the buttons render exactly as before.
    expect(
      line3Rule({
        note: 'ဆန်',
        items: [
          { name: 'ဆန်', quantity: 2 },
          { name: 'ဆီ', quantity: 1 },
        ],
      }).label,
    ).toBe('');
    // Direct mode has no unitPrice and no items: nothing to label.
    expect(line3Rule({ note: 'ထမင်း' }).label).toBe('');
  });

  it('source: the name span sits in Line 3 before the note span and the chip', () => {
    const nameIdx = TXVIEW_SRC.indexOf('{isFirstLine && unitQtyItemLabel && (');
    expect(nameIdx).toBeGreaterThan(-1);
    const noteIdx = TXVIEW_SRC.indexOf('"{t.note}"', nameIdx);
    expect(noteIdx).toBeGreaterThan(nameIdx);
    const chipIdx = TXVIEW_SRC.indexOf('x {t.items[0]?.quantity', noteIdx);
    expect(chipIdx).toBeGreaterThan(noteIdx);
    // The name span is plain text: semibold slate, not italic, not quoted.
    const nameSpan = TXVIEW_SRC.slice(nameIdx, TXVIEW_SRC.indexOf('</span>', nameIdx));
    expect(nameSpan).toContain('text-slate-700 font-semibold text-[11px]');
    expect(nameSpan).not.toContain('italic');
    expect(nameSpan).not.toContain('"{');
    // The quoted note span is suppressed exactly when it repeats the name.
    expect(TXVIEW_SRC).toContain('t.note && !noteRepeatsItemName && (');
    expect(TXVIEW_SRC).toContain(
      't.note.trim().toLowerCase() === unitQtyItemNames[0].toLowerCase()',
    );
    // The label is gated on unitPrice: shopping rows never reach it.
    expect(TXVIEW_SRC).toContain('const unitQtyItemNames = t.unitPrice');
  });

  it('source: shopping buttons and the unit_qty chip are unchanged', () => {
    expect(TXVIEW_SRC).toContain('ဈေးနှိုင်းယှဉ်');
    expect(TXVIEW_SRC).toContain('စျေးဝယ်စာရင်း');
    expect(TXVIEW_SRC).toContain('displayMenuUnit(t.items[0]?.unit)');
    expect(TXVIEW_SRC).toContain('t.items[0]?.unit.trim()');
    // hasLine3Content needs no change: items already gate Line 3.
    expect(TXVIEW_SRC).toContain('!!t.note ||');
    expect(TXVIEW_SRC).toContain('(t.items && t.items.length > 0) ||');
  });

  it('sweep: Smart Calendar still shows item names; HistoryModal note fix intact', () => {
    expect(CAL_SRC).toContain('resolveCalendarDetailLine(fuelLine, t.items, lang)');
    expect(HISTORY_SRC).toContain('displayMenuUnit(item.unit)');
    expect(HISTORY_SRC).not.toContain('x${item.quantity} ခု');
    // The saved-note generator now includes each item's unit (v7.6.05);
    // its name x quantity shape is unchanged.
    expect(MODAL_SRC).toContain('autoGenerateShoppingNote');
    expect(MODAL_SRC).toContain('x${i.quantity}');
  });
});

describe('version identity 7.6.02 — fix-script guard is raw string equality (renumber)', () => {
  // Mirrors the generated fix script's guard in shape:
  //   pkgVersion !== FROM_VERSION && pkgVersion !== TO_VERSION → fail.
  // FROM_VERSION / TO_VERSION are plain strings read from package.json;
  // no parseInt / tuple / semver normalization anywhere in the guard.
  const FROM_VERSION = '7.6.01';
  const TO_VERSION = '7.6.02';
  const guardFails = (pkgVersion: string): boolean =>
    pkgVersion !== FROM_VERSION && pkgVersion !== TO_VERSION;
  // The mangled form a numeric normalizer would produce — built from
  // TO_VERSION, never written as a literal, so the shipped identity can
  // never be confused with it by a grep or by the guard.
  const mangled = TO_VERSION.split('.').map(Number).join('.');

  it('numeric normalization would mangle the 02 segment, so it must never be used', () => {
    expect(mangled).not.toBe(TO_VERSION);
    expect(TO_VERSION).toBe('7.6.02');
  });

  it('accepts exactly 7.6.01 (fresh run) and exactly 7.6.02 (re-run)', () => {
    expect(guardFails('7.6.01')).toBe(false);
    expect(guardFails('7.6.02')).toBe(false);
  });

  it('rejects the mangled form and anything else', () => {
    expect(guardFails(mangled)).toBe(true);
    expect(guardFails('7.6.01 ')).toBe(true);
    expect(guardFails('')).toBe(true);
  });

  it('the shipped identity is 7.6.26 in every version surface', () => {
    expect(CURRENT_APP_VERSION).toBe('v7.6.89');
    expect(CURRENT_BUILD_NUMBER).toBe(403);
    expect(VERSION_JSON.version).toBe('v7.6.89');
    expect(VERSION_JSON.buildNumber).toBe(403);
  });
});

describe('app update check detects 7.6.02 over 7.6.01 (renumber)', () => {
  // Mirrors the two live paths exactly:
  //  VersionHistoryModal.tsx:60 — cloudV !== CURRENT_APP_VERSION || cloudB > CURRENT_BUILD_NUMBER
  //  App.tsx:622-623 — cloudVersion === CURRENT_APP_VERSION → return;
  //  cloudBuild <= CURRENT_BUILD_NUMBER → return
  const modalDetects = (cloudV: string, cloudB: number, localV: string, localB: number): boolean =>
    cloudV !== localV || cloudB > localB;
  const bootDetects = (cloudV: string, cloudB: number, localV: string, localB: number): boolean => {
    if (cloudV === localV) return false;
    if (cloudB && cloudB <= localB) return false;
    return true;
  };

  it('7.6.02 / build 316 over 7.6.01 / build 315 is an update in both paths', () => {
    expect(modalDetects('v7.6.02', 316, 'v7.6.01', 315)).toBe(true);
    expect(bootDetects('v7.6.02', 316, 'v7.6.01', 315)).toBe(true);
  });

  it('same version and build is not an update in either path', () => {
    expect(modalDetects('v7.6.02', 316, 'v7.6.02', 316)).toBe(false);
    expect(bootDetects('v7.6.02', 316, 'v7.6.02', 316)).toBe(false);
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
});

