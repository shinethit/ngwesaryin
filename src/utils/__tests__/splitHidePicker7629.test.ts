// [v7.6.29] While splits are on, the top category picker row hides:
// the split rows ARE the category picks (row 1 stays the primary
// through the untouched state sync). Splits off -> the picker renders
// exactly as before. UI-only: no save/sync logic changed.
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
const VERSION_JSON = JSON.parse(
  readFileSync(new URL('../../../public/version.json', import.meta.url), 'utf8'),
);

describe('split-on hides the top category picker (v7.6.29)', () => {
  it('gates the category-picker row on splits being off', () => {
    // [v7.6.65] The picker row lives in CategoryPickerSection.tsx
    // and the split section in SplitEditor.tsx. The gate, trigger
    // and row contents are asserted in the picker file; the
    // picker-before-split order is asserted at the parent
    // call site in TransactionModal.tsx.
    const gate = '{!(splitSectionVisible && splitEnabled) && (';
    expect(PICKER_SRC).toContain(gate);
    const gateIdx = PICKER_SRC.indexOf(gate);
    const buttonIdx = PICKER_SRC.indexOf(
      'onClick={() => setIsCategoryPickerOpen(true)}',
    );
    expect(buttonIdx).toBeGreaterThan(gateIdx);
    expect(SPLIT_SRC).toContain('{/* [v7.6.07] Split across categories');
    const pickerCallIdx = MODAL_SRC.indexOf('<CategoryPickerSection');
    const splitCallIdx = MODAL_SRC.indexOf('<SplitEditor');
    expect(pickerCallIdx).toBeGreaterThan(-1);
    expect(splitCallIdx).toBeGreaterThan(pickerCallIdx);
    // The gated block holds the picker row: trigger + icon tile +
    // the selected sub-category summary line, closed at the last
    // ')}' of the picker file (nothing follows the block there
    // but the fragment close).
    const closeIdx = PICKER_SRC.lastIndexOf(')}');
    expect(closeIdx).toBeGreaterThan(buttonIdx);
    const block = PICKER_SRC.slice(gateIdx, closeIdx + 2);
    expect(block).toContain('setIsCategoryPickerOpen(true)');
    expect(block).toContain('explicitCatObj');
    expect(block).toContain('availableSubCats.find((s) => s.id === subCategoryId)');
    expect(block.trimEnd().endsWith(')}')).toBe(true);
  });

  it('has exactly one top-picker trigger (no duplicate picker added)', () => {
    const hits = PICKER_SRC.split('setIsCategoryPickerOpen(true)').length - 1;
    expect(hits).toBe(1);
    // The trigger lives in the picker file only — never duplicated
    // into the modal shell or the split editor.
    expect(MODAL_SRC.split('setIsCategoryPickerOpen(true)').length - 1).toBe(0);
    expect(SPLIT_SRC.split('setIsCategoryPickerOpen(true)').length - 1).toBe(0);
  });

  it('the picker modal itself is still rendered (only the row hides)', () => {
    expect(MODAL_SRC).toContain(
      '<CategoryPickerModal isOpen={isCategoryPickerOpen}',
    );
  });

  it('the split section gate is unchanged (general, non-transfer only)', () => {
    expect(MODAL_SRC).toContain(
      "const splitSectionVisible = entryModel === 'general' && !isTransferCategory;",
    );
  });
});

describe('the category state sync is untouched (v7.6.29 is UI-only)', () => {
  it('row-1 picks still update the primary picker state', () => {
    expect(MODAL_SRC).toContain(
      'if (index === 0 && (patch.categoryId !== undefined || patch.subCategoryId !== undefined))',
    );
    expect(MODAL_SRC).toContain('if (patch.categoryId !== undefined) setCategoryId(patch.categoryId);');
    expect(MODAL_SRC).toContain('if (patch.subCategoryId !== undefined) setSubCategoryId(patch.subCategoryId);');
  });

  it('primary picks still move split row 1 with them', () => {
    expect(MODAL_SRC).toContain('setSplitRows((prev) => syncSplitRowToPrimary(prev, catId, subId || \'\'));');
  });

  it('turning splits on still seeds row 1 from the primary category', () => {
    expect(MODAL_SRC).toContain('setSplitRows(defaultSplitRows(categoryId, subCategoryId));');
  });

  it('the save still derives the primary category from split row 1', () => {
    expect(MODAL_SRC).toContain('targetCategory = built[0].categoryId;');
    expect(MODAL_SRC).toContain('targetSubCategory = built[0].subCategoryId || undefined;');
  });

  it('editing a split record still restores splits-on', () => {
    expect(MODAL_SRC).toContain('setSplitEnabled(restoredSplits !== null);');
  });
});

describe('Version bump to v7.6.29 (build 343)', () => {
  it('version surfaces agree on v7.6.29 / build 343', () => {
    expect(CURRENT_APP_VERSION).toBe('v7.6.84');
    expect(CURRENT_BUILD_NUMBER).toBe(398);
    expect(VERSION_JSON.version).toBe('v7.6.84');
    expect(VERSION_JSON.buildNumber).toBe(398);
    const entry = VERSION_HISTORY[0];
    expect(entry.version).toBe('v7.6.84');
    expect(entry.buildNumber).toBe(398);
    expect(entry.changesMy[0]).toBe("ဘာကြောင့် ဖြစ်ရတာလဲ — ပိုက်ဆံအိတ် ပြင်တဲ့ဖောင်က လက်ကျန်ငွေ ပြောင်းတိုင်း ရက်စွဲနဲ့ ခြေရာခံစာကြောင်း ဘာမှ မကျန်ခဲ့သလို၊ စာရင်းညှိတဲ့ဖောင်ကလည်း စာကြောင်းရဲ့ ရက်စွဲကို UTC နေ့နဲ့ အလိုအလျောက် သတ်မှတ်ခဲ့တာမို့ မြန်မာအချိန် မနက်စောစော (၀၀:၀၀–၀၆:၂၉) ညှိရင် မနေ့က ရက်စွဲ ဖြစ်သွားပါတယ်။ ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — ဖောင်နှစ်ခုလုံးမှာ ရက်စွဲ ရွေးလို့ ရပါပြီ (ပုံမှန်အားဖြင့် ဒီနေ့၊ ဒေသရက်စွဲ — အတိတ်ရက်စွဲ ရွေးနိုင်ပြီး အနာဂတ် ရက်စွဲ ရွေးလို့ မရပါ) — လက်ကျန် ပြောင်းတိုင်း ရက်စွဲပါတဲ့ ညှိချက်စာကြောင်း တစ်ကြောင်း မြင်ရပြီး ဘယ်စုစုပေါင်းမှာမှ ထည့်မတွက်ပါ — ဂဏန်း အတူတူ ပြန်ရိုက်ရင် စာကြောင်း မရေးပါ — အနှုတ် လက်ကျန်ကိုတော့ ပြင်တဲ့ဖောင်နဲ့ မဟုတ်ဘဲ စာရင်းညှိတဲ့ လမ်းကြောင်းကပဲ သတ်မှတ်ရပါမယ်။ စမ်းသပ်စစ်ဆေးမှု ရလဒ် — ရက်စွဲ ရွေးတာ၊ အနာဂတ် ရက်စွဲ ငြင်းတာ၊ အတိတ်ရက်စွဲ စာကြောင်း စုစုပေါင်း မပြောင်းတာ၊ ဂဏန်း အတူတူ ပြန်ရိုက်တာ၊ ကန့်သတ်ချက် ရောက်နေချိန် ပိတ်တာတွေကို မြန်မာ/အင်္ဂလိပ်၊ ဖုန်းအကျယ် နှစ်မျိုးမှာ စစ်ဆေးအတည်ပြုထားပါတယ် — အတိတ်ရက်စွဲ စာကြောင်းက ကန့်သတ်ချက် ရေတွက်မှုထဲ နောက်ပိုင်း မပါတာနဲ့ မျှဝေထားတဲ့ ပိုက်ဆံအိတ်မှာ တခြားသူ ညှိတဲ့ စာကြောင်းက ပိုင်ရှင်ဘက် လက်ကျန်ကို မရွှေ့တာတို့က အရင်အတိုင်း ကန့်သတ်ချက်အဖြစ် ကျန်နေပါတယ်။");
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

  it('the fix-script guard is raw string equality: accepts exactly 7.6.29/7.6.29, rejects the mangled form', () => {
    const FROM_VERSION = '7.6.29';
    const TO_VERSION = '7.6.30';
    const guardFails = (pkgVersion: string): boolean =>
      pkgVersion !== FROM_VERSION && pkgVersion !== TO_VERSION;
    // The mangled form is built from TO_VERSION, never written as a
    // literal, so the shipped identity can never be confused with
    // it by a grep or by the guard.
    const mangled = TO_VERSION.replace(/0$/, '');
    expect(mangled).not.toBe(TO_VERSION);
    expect(TO_VERSION).toBe('7.6.30');
    expect(guardFails('7.6.29')).toBe(false);
    expect(guardFails('7.6.30')).toBe(false);
    expect(guardFails(mangled)).toBe(true);
    expect(guardFails('7.6.3')).toBe(true);
    expect(guardFails('')).toBe(true);
  });
});

