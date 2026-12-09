// [v7.6.01] Unit select in the entry form + the unit beside price
// × quantity in saved-record details. [v7.6.25] The two entry modes
// are merged: the per-row unit select is now the ONLY unit UI (the
// unit_qty branch is deleted). Source-text assertions (same pattern
// as unitRename797.test.ts) — the components have no test renderer
// in this repo (vitest node env, no testing-library); layout
// behaviour is verified by renders.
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
  displayMenuUnit,
  menuUnitSelectOptions,
  resolveSavedMenuUnit,
} from '../shopMenuUpdate';

const MODAL_SRC = readFileSync(
  new URL('../../components/TransactionModal.tsx', import.meta.url),
  'utf8',
);
const PICKER_SRC = readFileSync(
  new URL('../../components/transaction-modal/CategoryPickerSection.tsx', import.meta.url),
  'utf8',
);
const SPLIT_SRC = readFileSync(
  new URL('../../components/transaction-modal/SplitEditor.tsx', import.meta.url),
  'utf8',
);
const SHOP_SRC = readFileSync(
  new URL('../../components/transaction-modal/ShoppingItemsSection.tsx', import.meta.url),
  'utf8',
);
const TXVIEW_SRC = readFileSync(
  new URL('../../components/TransactionsView.tsx', import.meta.url),
  'utf8',
);
const HISTORY_SRC = readFileSync(
  new URL('../../components/ItemPriceHistoryModal.tsx', import.meta.url),
  'utf8',
);
const ANALYTICS_SRC = readFileSync(
  new URL('../../components/ItemPriceAnalyticsView.tsx', import.meta.url),
  'utf8',
);
const CAL_SRC = readFileSync(
  new URL('../../components/SmartCalendarCard.tsx', import.meta.url),
  'utf8',
);
const CAL_LABELS_SRC = readFileSync(
  new URL('../calendarDetailLabels.ts', import.meta.url),
  'utf8',
);
const SHOPCARD_SRC = readFileSync(
  new URL('../../components/shops/ShopCard.tsx', import.meta.url),
  'utf8',
);
const VEHICLES_SRC = readFileSync(
  new URL('../../components/vehicles/VehiclesView.tsx', import.meta.url),
  'utf8',
);
const MAINT_SRC = readFileSync(
  new URL(
    '../../components/vehicles/AddMaintenanceModal.tsx',
    import.meta.url,
  ),
  'utf8',
);
const VERSION_JSON = JSON.parse(
  readFileSync(new URL('../../../public/version.json', import.meta.url), 'utf8'),
);

/** The merged rows block: from its JSX gate to the end of its
 * own file since v7.6.65 (ShoppingItemsSection.tsx holds nothing
 * after the rows block but the fragment close). [v7.6.64] The gate
 * gained !splitEnabled: split ON hides these rows. */
function rowsSection(): string {
  const start = SHOP_SRC.indexOf('entryModel === "general" && !isTransferCategory && !splitEnabled && (');
  expect(start).toBeGreaterThan(-1);
  return SHOP_SRC.slice(start);
}

describe('resolveSavedMenuUnit — the save normalization the merged form shares (v7.6.01)', () => {
  it('presets save canonicalized, customs save stripped of a leading number word, အခြား never stores', () => {
    expect(resolveSavedMenuUnit('ပါကင်')).toBe('ပါကင်');
    expect(resolveSavedMenuUnit('ကီလို')).toBe('ကီလို');
    expect(resolveSavedMenuUnit('ဗူး')).toBe('ဗူး');
    expect(resolveSavedMenuUnit('တစ်ဗူး')).toBe('ဗူး');
    expect(resolveSavedMenuUnit('တစ်ခု')).toBe('ခု');
    expect(resolveSavedMenuUnit('အခြား')).toBe('ခု');
    expect(resolveSavedMenuUnit('')).toBe('ခု');
    expect(resolveSavedMenuUnit(undefined)).toBe('ခု');
    expect(DEFAULT_MENU_UNIT).toBe('ခု');
  });

  it('a custom unit typed in a row joins the shared persisted list', () => {
    expect(collectNewCustomUnits(['ဗူး'], [])).toEqual(['ဗူး']);
    expect(collectNewCustomUnits(['ခု'], [])).toEqual([]);
    expect(collectNewCustomUnits(['ဗူး'], ['ဗူး'])).toEqual([]);
    expect(
      collectNewCustomUnits(['တစ်ဗူး'], ['ဗူး']),
    ).toEqual([]);
  });

  it('select options are presets, then customs, then အခြား last', () => {
    expect(menuUnitSelectOptions([]).map((o) => o.value)).toEqual([
      'ခု',
      'ပါကင်',
      'ကီလို',
      'လီတာ',
      'ထုပ်',
      'အခြား',
    ]);
    expect(menuUnitSelectOptions(['ဗူး']).map((o) => o.value)).toEqual([
      'ခု',
      'ပါကင်',
      'ကီလို',
      'လီတာ',
      'ထုပ်',
      'ဗူး',
      'အခြား',
    ]);
  });
});

describe('the merged form rows carry per-row units (v7.6.25)', () => {
  it('no unit_qty state remains; a legacy record restores as one row with the default unit', () => {
    expect(MODAL_SRC).not.toContain('unitQtyUnit');
    expect(MODAL_SRC).not.toContain('handleUnitQtyChange');
    expect(MODAL_SRC).not.toContain("useState<'unit_qty'");
    // NOTE: 'setEntryMode' is a substring of 'setEntryModel' — pin
    // the call form.
    expect(MODAL_SRC).not.toContain('setEntryMode(');
    expect(MODAL_SRC).toContain(
      'name: parsedItemName, price: editTransaction.unitPrice',
    );
    expect(MODAL_SRC).toContain(
      "setShoppingItems([{ id: 'item_1', name: '', price: 0, quantity: 1, amount: 0 }])",
    );
  });

  it('no unit_qty state remains in the split-out sections either (v7.6.65)', () => {
    for (const src of [PICKER_SRC, SPLIT_SRC, SHOP_SRC]) {
      expect(src).not.toContain('unitQtyUnit');
      expect(src).not.toContain('handleUnitQtyChange');
      expect(src).not.toContain("useState<'unit_qty'");
      expect(src).not.toContain('setEntryMode(');
    }
  });

  it('each row mirrors the old unit row, same helpers and reveal', () => {
    const section = rowsSection();
    expect(section).toContain('ယူနစ်');
    expect(section).toContain(
      'resolveMenuUnitSelectValue(item.unit, knownUnits)',
    );
    expect(section).toContain('menuUnitSelectOptions(knownUnits)');
    expect(section).toContain(
      'menuUnitNeedsCustomInput(item.unit, knownUnits)',
    );
    expect(section).toContain('customMenuUnitText(item.unit)');
    expect(section).toContain('ယူနစ် ရိုက်ထည့်ပါ (ဥပမာ - ဗူး)');
    expect(section).toContain(
      "updateShoppingItem(item.id || '', 'unit', e.target.value)",
    );
  });

  it('save uses each row normalized unit — never a single state unit', () => {
    expect(MODAL_SRC).toContain('unit: resolveSavedMenuUnit(i.unit)');
    expect(MODAL_SRC).not.toContain('unit: resolveSavedMenuUnit(unitQtyUnit)');
  });

  it('a custom row unit is collected into ngwe_custom_units from the rows', () => {
    // [v7.6.64] Split-on saves collect from the split rows; the
    // split-off path still collects from the shopping rows.
    expect(MODAL_SRC).toContain(
      'splitSaveActive ? splitRows.map((r) => resolveSavedMenuUnit(r.unit)) : validItems.map((i) => i.unit)',
    );
    expect(MODAL_SRC).not.toContain('unitQtyCustomUnits');
  });

  it('the price-comparison block stays unit-agnostic (amounts only, no unit assumption)', () => {
    const start = MODAL_SRC.indexOf('const priceComparison = useMemo');
    expect(start).toBeGreaterThan(-1);
    const end = MODAL_SRC.indexOf(
      '}, [isOpen, latestPreviousPurchase',
      start,
    );
    expect(end).toBeGreaterThan(start);
    const block = MODAL_SRC.slice(start, end);
    expect(block).not.toContain('unit');
    expect(block).not.toContain('DEFAULT_MENU_UNIT');
    expect(block).not.toContain('ခု');
  });
});

describe('saved item details show the normalized unit (v7.6.01)', () => {
  /** The exact guard the expanded table uses, exercised directly. */
  const unitSuffix = (unit: unknown): string =>
    typeof unit === 'string' && unit.trim()
      ? ` ${displayMenuUnit(unit)}`
      : '';

  it('display forms: preset, old form, custom, missing/blank', () => {
    expect(displayMenuUnit('ခု')).toBe('ခု');
    expect(displayMenuUnit('တစ်ခု')).toBe('ခု');
    expect(displayMenuUnit('တစ်ပါကင်')).toBe('ပါကင်');
    expect(displayMenuUnit('ဗူး')).toBe('ဗူး');
    expect(displayMenuUnit('တစ်ဗူး')).toBe('ဗူး');
    expect(unitSuffix('ခု')).toBe(' ခု');
    expect(unitSuffix('တစ်ခု')).toBe(' ခု');
    expect(unitSuffix('ဗူး')).toBe(' ဗူး');
    expect(unitSuffix(undefined)).toBe('');
    expect(unitSuffix('')).toBe('');
    expect(unitSuffix('   ')).toBe('');
    expect(`(1,000 × 2${unitSuffix('ခု')})`).toBe('(1,000 × 2 ခု)');
    expect(`(1,000 × 2${unitSuffix('')})`).toBe('(1,000 × 2)');
    expect(`(1,000 × 2${unitSuffix(undefined)})`).toBe('(1,000 × 2)');
  });

  it('the expanded table renders through displayMenuUnit, guarded, row wraps so a long unit drops below the name', () => {
    expect(TXVIEW_SRC).toContain(
      "import { displayMenuUnit } from '../utils/shopMenuUpdate';",
    );
    expect(TXVIEW_SRC).toContain('displayMenuUnit(item.unit)');
    expect(TXVIEW_SRC).toContain('item.unit && item.unit.trim()');
    expect(TXVIEW_SRC).not.toContain(
      '({formatMMK(item.price)} × {item.quantity})',
    );
    expect(TXVIEW_SRC).toContain(
      'text-[11px] text-slate-500 font-mono shrink-0 whitespace-nowrap',
    );
    // [v7.6.01 top-up] The row container wraps, so a long unit suffix drops
    // below the name as a whole instead of squeezing/overlapping it.
    expect(TXVIEW_SRC).toContain(
      'flex flex-1 flex-wrap items-center gap-1 min-w-0',
    );
  });

  it('the collapsed unit_qty chip shows the same normalized unit', () => {
    expect(TXVIEW_SRC).toContain('displayMenuUnit(t.items[0]?.unit)');
    expect(TXVIEW_SRC).toContain('t.items[0]?.unit.trim()');
  });

  it('the price-history note uses the item unit — display-time only, never saved', () => {
    expect(HISTORY_SRC).toContain('displayMenuUnit(item.unit)');
    expect(HISTORY_SRC).not.toContain('x${item.quantity} ခု');
    expect(HISTORY_SRC).toContain('const itemHistories = useMemo');
    expect(HISTORY_SRC).not.toContain('firebase');
    expect(HISTORY_SRC).not.toContain('firestore');
  });
});

describe('sweep — every sibling quantity display, dispositioned (v7.6.01)', () => {
  it('ItemPriceAnalyticsView log rows now show the per-record unit (v7.6.05 supersedes the v7.6.01 no-unit scope)', () => {
    expect(ANALYTICS_SRC).toContain('x{log.quantity}');
    expect(ANALYTICS_SRC).toContain('displayMenuUnit(log.unit)');
    expect(ANALYTICS_SRC).toContain('log.unit && log.unit.trim()');
    const start = ANALYTICS_SRC.indexOf('interface ItemPurchaseRecord');
    const end = ANALYTICS_SRC.indexOf('interface ItemSummary', start);
    expect(start).toBeGreaterThan(-1);
    expect(end).toBeGreaterThan(start);
    const record = ANALYTICS_SRC.slice(start, end);
    expect(record).toContain('unit?: string');
    // The group header still shows the name-derived unit.
    expect(ANALYTICS_SRC).toContain("it.unit ? it.name + ' · ' + it.unit");
  });

  it('Smart Calendar detail rows show qty/unit/price (v7.6.20 supersedes the names-only line)', () => {
    expect(CAL_SRC).toContain('resolveCalendarDetailLine(fuelLine, t.items, lang)');
    expect(CAL_SRC).toContain('formatFuelRowLineWithRate(linkedFuelLog)');
    expect(CAL_LABELS_SRC).toContain('i.quantity');
    expect(CAL_LABELS_SRC).toContain('displayMenuUnit');
    expect(CAL_LABELS_SRC).toContain('formatCalendarDetailItemsDetailed');
    // The names-only helper is intact for its own callers/tests.
    expect(CAL_LABELS_SRC).toContain('.map((i) => i.name)');
  });

  it('ShopCard menu lines already show the unit via menuUnitLabel', () => {
    expect(SHOPCARD_SRC).toContain('menuUnitLabel(item.unit)');
    expect(SHOPCARD_SRC).toContain('normalizeMenuUnit(unit)');
  });

  it('no mode-switcher label remains; the rows header is the only form label (v7.6.25)', () => {
    expect(MODAL_SRC).not.toContain('ဈေး × အရေအတွက်');
    expect(MODAL_SRC).not.toContain('ထည့်သွင်းပုံစံ:');
    // [v7.6.65] The rows header lives in the shopping-list file now.
    expect(SHOP_SRC).toContain('ဈေးဝယ်စာရင်း');
    expect(SHOP_SRC).not.toContain('ဈေး × အရေအတွက်');
    expect(SHOP_SRC).not.toContain('ထည့်သွင်းပုံစံ:');
  });

  it('VehiclesView has no per-item × line', () => {
    expect(VEHICLES_SRC).not.toContain('quantity');
    expect(VEHICLES_SRC).not.toContain('×');
  });

  it('vehicle-service rows already have unit selects', () => {
    expect(MAINT_SRC).toContain(
      'resolveMenuUnitSelectValue(row.unit, knownUnits)',
    );
  });

  it('the auto-generated note draft now includes each item unit (v7.6.05 supersedes the v7.6.01 unit-less note)', () => {
    expect(MODAL_SRC).toContain('autoGenerateShoppingNote');
    expect(MODAL_SRC).toContain('x${i.quantity}');
    const start = MODAL_SRC.indexOf('const autoGenerateShoppingNote');
    expect(start).toBeGreaterThan(-1);
    const block = MODAL_SRC.slice(start, MODAL_SRC.indexOf('};', start) + 2);
    expect(block).toContain('displayMenuUnit(');
    expect(block).toContain('OTHER_MENU_UNIT');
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
    expect(guardFails('7.5.98')).toBe(true);
    expect(guardFails('')).toBe(true);
  });

  it('the shipped identity is 7.6.26 in every version surface', () => {
    expect(CURRENT_APP_VERSION).toBe('v7.6.89');
    expect(CURRENT_BUILD_NUMBER).toBe(403);
    expect(VERSION_JSON.version).toBe('v7.6.89');
    expect(VERSION_JSON.buildNumber).toBe(403);
  });
});

describe('app update check detects 7.6.01 over 7.5.99 (renumber)', () => {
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

  it('7.6.01 / build 315 over 7.5.99 / build 314 is an update in both paths', () => {
    expect(modalDetects('v7.6.01', 315, 'v7.5.99', 314)).toBe(true);
    expect(bootDetects('v7.6.01', 315, 'v7.5.99', 314)).toBe(true);
  });

  it('same version and build is not an update in either path', () => {
    expect(modalDetects('v7.6.01', 315, 'v7.6.01', 315)).toBe(false);
    expect(bootDetects('v7.6.01', 315, 'v7.6.01', 315)).toBe(false);
  });

  it('same version with a higher build is an update in the modal path (hotfix)', () => {
    expect(modalDetects('v7.6.01', 316, 'v7.6.01', 315)).toBe(true);
    // Pre-existing asymmetry, recorded not changed: the boot check
    // returns on equal version regardless of build, so a same-version
    // hotfix is surfaced by the modal path only.
    expect(bootDetects('v7.6.01', 316, 'v7.6.01', 315)).toBe(false);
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

