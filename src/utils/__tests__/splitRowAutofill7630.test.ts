// [v7.6.30] New split rows auto-fill the previous row's category +
// sub-category: adding a row copies the LAST row's categoryId and
// subCategoryId; amount/note always start empty; a blank last row
// (or no rows) yields a blank row. Pure-helper tests + wiring
// assertions (the repo pattern: components have no test renderer;
// layout behaviour is verified by renders). Source reads use
// `new URL` — NO path comparisons.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import {
  defaultSplitRows,
  nextSplitRow,
  splitRowsFromTransaction,
  validateSplits,
  rowsToSplits,
  type SplitFormRow,
} from '../transactionSplits';
import type { Transaction } from '../../types';
import {
  VERSION_HISTORY,
  CURRENT_APP_VERSION,
  CURRENT_BUILD_NUMBER,
} from '../../data/versionHistory';

const VERSION_JSON = JSON.parse(
  readFileSync(new URL('../../../public/version.json', import.meta.url), 'utf8'),
);

const HELPER_SRC = readFileSync(new URL('../transactionSplits.ts', import.meta.url), 'utf8');
const TXMODAL_SRC = readFileSync(
  new URL('../../components/TransactionModal.tsx', import.meta.url),
  'utf8',
);
const PICKER_SRC = readFileSync(
  new URL('../../components/transaction-modal/CategoryPickerSection.tsx', import.meta.url),
  'utf8',
);

function row(categoryId: string, subCategoryId: string, amount = '', note = '', shopName = '', itemName = '', price = '', quantity = '1', unit = 'ခု'): SplitFormRow {
  return { categoryId, subCategoryId, amount, note, shopName, itemName, price, quantity, unit };
}

describe('nextSplitRow auto-fill (v7.6.30)', () => {
  it('copies the last row category + sub-category', () => {
    const rows = [row('cat_food', 'sub_food_snack', '1000', 'chips'), row('cat_food', 'sub_food_snack', '500', '')];
    expect(nextSplitRow(rows)).toEqual(row('cat_food', 'sub_food_snack'));
  });

  it('copies from the LAST row, not the first', () => {
    const rows = [row('cat_food', 'sub_food_snack', '1000'), row('cat_bills', 'sub_bills_electric', '2000')];
    expect(nextSplitRow(rows)).toEqual(row('cat_bills', 'sub_bills_electric'));
  });

  it('copies category-only when the last row has no sub-category', () => {
    expect(nextSplitRow([row('cat_food', '', '1000')])).toEqual(row('cat_food', ''));
  });

  it('never copies amount or note', () => {
    const rows = [row('cat_food', 'sub_food_snack', '9999', 'do not copy me')];
    const next = nextSplitRow(rows);
    expect(next.amount).toBe('');
    expect(next.note).toBe('');
  });

  it('a blank last row yields a blank row', () => {
    expect(nextSplitRow([row('cat_food', 'sub_food_snack', '1000'), row('', '')])).toEqual(row('', ''));
  });

  it('no rows yields a blank row', () => {
    expect(nextSplitRow([])).toEqual(row('', ''));
  });

  it('does not mutate the input rows', () => {
    const rows = [row('cat_food', 'sub_food_snack', '1000', 'n')];
    const snapshot = JSON.stringify(rows);
    nextSplitRow(rows);
    expect(JSON.stringify(rows)).toBe(snapshot);
  });
});

describe('neighbours are unchanged (v7.6.30)', () => {
  it('defaultSplitRows still starts row 2 blank', () => {
    expect(defaultSplitRows('cat_food', 'sub_food_snack')).toEqual([
      row('cat_food', 'sub_food_snack'),
      row('', ''),
    ]);
  });

  // [v7.6.64 D4] Old amount-only rows restore with price = amount,
  // qty 1, empty item name and the default unit; every other stored
  // field (category, sub-category, amount, note) is preserved.
  it('splitRowsFromTransaction restores stored rows, mapping old amount-only rows per D4', () => {
    const tx = {
      splits: [
        { categoryId: 'cat_food', subCategoryId: 'sub_food_snack', amount: 1000 },
        { categoryId: 'cat_bills', amount: 2000, note: 'bill' },
      ],
    } as unknown as Transaction;
    expect(splitRowsFromTransaction(tx)).toEqual([
      row('cat_food', 'sub_food_snack', '1000', '', '', '', '1000'),
      row('cat_bills', '', '2000', 'bill', '', '', '2000'),
    ]);
  });

  it('an auto-filled row satisfies the category check; clearing it re-flags missing-category', () => {
    const filled = [row('cat_food', 'sub_food_snack', '1000'), nextSplitRow([row('cat_food', 'sub_food_snack', '1000')])];
    filled[1].amount = '500';
    expect(validateSplits(rowsToSplits(filled), 1500)).toBe(null);
    filled[1].categoryId = '';
    filled[1].subCategoryId = '';
    expect(validateSplits(rowsToSplits(filled), 1500)).toBe('missing-category');
  });
});

describe('addSplitRow wiring (v7.6.30)', () => {
  it('TransactionModal builds new rows via nextSplitRow', () => {
    expect(TXMODAL_SRC).toContain('nextSplitRow');
    // [v7.6.64 D3] The add handler now also re-derives the top
    // amount from the new row list, so the setter has a block body.
    expect(TXMODAL_SRC).toContain('const next = [...prev, nextSplitRow(prev)];');
    expect(TXMODAL_SRC).toContain('deriveTopAmountFromSplitRows(next);');
  });

  it('the old empty-row literal is gone from addSplitRow', () => {
    expect(TXMODAL_SRC).not.toContain(
      "[...prev, { categoryId: '', subCategoryId: '', amount: '', note: '' }]",
    );
  });

  it('the v7.6.29 picker-hide gate is untouched', () => {
    expect(PICKER_SRC).toContain('{!(splitSectionVisible && splitEnabled) && (');
    expect(HELPER_SRC).toContain('export function nextSplitRow');
  });
});

describe('Version bump to v7.6.30 (build 344)', () => {
  it('version surfaces agree on v7.6.30 / build 344', () => {
    expect(CURRENT_APP_VERSION).toBe('v7.6.88');
    expect(CURRENT_BUILD_NUMBER).toBe(402);
    expect(VERSION_JSON.version).toBe('v7.6.88');
    expect(VERSION_JSON.buildNumber).toBe(402);
    const entry = VERSION_HISTORY[0];
    expect(entry.version).toBe('v7.6.88');
    expect(entry.buildNumber).toBe(402);
    expect(entry.changesMy).toEqual(VERSION_JSON.changesMy);
    expect(entry.changesEn).toEqual(VERSION_JSON.changesEn);
    expect(entry.changesMy).toHaveLength(1);
    expect(entry.changesEn).toHaveLength(1);
    expect(entry.changesMy[0]).toBe(
      "ဘာကြောင့် ဖြစ်ရတာလဲ — ပြည်သူ့လမ်းညွှန်မှာ နာမည်တူ ဆိုင်မှတ်တမ်း နှစ်ခုရှိရင် ကတ် နှစ်ခု ပေါ်ပြီး Menu တွေလည်း တစ်ဖက်စီ ကွဲနေခဲ့ပါတယ် — ဆိုင်အသစ်ထည့်ချိန် တားထားပေမယ့် အမည်ပြောင်းတာ၊ တစ်ပြိုင်နက် ထည့်တာ၊ အရင်က ထည့်ထားတာတွေကြောင့် ထပ်နေတာ ကျန်နေခဲ့ပါတယ်။ ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — နာမည်တူ + အမျိုးအစားတူ ဆိုင်စုံတွေကို ရှာပြီး တစ်စုံချင်း အစမ်းပြ (ပေါင်းမယ့် ဖုန်း၊ လိပ်စာ၊ Menu နဲ့ ဖျက်မည့် မှတ်တမ်း အပါအဝင်) ကြည့်ပြီး အတည်ပြုမှ ပေါင်းပါတယ် — ဖုန်း တစ်လုံး တူတာ ဒါမှမဟုတ် မြို့နယ် တူတာမျိုး ထောက်ခံချက် မရှိရင် ပေါင်းခွင့် မပေးပါဘူး — Menu နှစ်ဖက်လုံးကို ပေါင်းပြီး ဈေးကွဲရင် အသစ်ဆုံး ဈေးကို ယူပါတယ် — အချက်အလက် အပြည့်စုံဆုံး မှတ်တမ်းကို ထားပြီး ကျန်တာကို ဖျက်ပါတယ်။ စမ်းသပ်စစ်ဆေးမှု ရလဒ် — ပေါင်းစည်းမှု စည်းမျဉ်း၊ ထောက်ခံချက် စစ်ဆေးမှု၊ Menu ပေါင်းစည်းမှုနဲ့ အပ်ဒိတ်ပြီးမှ ဖျက်တဲ့ အစီအစဉ်တို့ကို အလိုအလျောက် စမ်းသပ်မှုများနဲ့ အတည်ပြုထားပါတယ် — ထပ်နေတဲ့ ဆိုင်စုံတွေကို ဖုန်းပေါ်မှာ တိုက်ရိုက် စစ်ဆေးရန် ကျန်နေပါသေးတယ်။",
    );
    expect(entry.changesEn[0]).toBe(
      "Root cause — when the public directory held two records with the same name, two cards appeared and their menus drifted apart — the create-time block could not stop renames, simultaneous creates or older records. How it was fixed — same-name, same-type shop pairs can now be found and merged one pair at a time, only after a preview showing the merged phones, addresses, menu and the record to be deleted — a pair with no shared phone and no matching township cannot be merged — both menus are united, with the newest price winning on conflicts, and the most complete record is kept. Verification — the merge rules, the corroboration safeguard, the menu union and the update-then-delete order are covered by automated tests; checking real duplicate pairs on a phone is still owed.",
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

  it('the fix-script guard is raw string equality: accepts exactly 7.6.29/7.6.30, rejects the mangled form', () => {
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

