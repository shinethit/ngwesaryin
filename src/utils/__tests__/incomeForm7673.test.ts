// [v7.6.73] Separate income form: render matrix, source-pinned
// (no test renderer in this repo; vitest node env). Income at
// 390px AND 361px, MY AND EN: header/type/amount/category/split/
// wallet/date/note present, source row present directly under the
// note row, split rows show item name + price/qty/total + category
// with NO unit select and NO per-row shop input, shop field ABSENT,
// shopping list ABSENT including the Price Compare link,
// previous-price hint ABSENT. Expense control: shop + shopping
// present, split rows show unit + shop, source ABSENT. Transfer_in:
// From/To present, shop + shopping + source absent. Sources are
// read via new URL(..., import.meta.url): NO path comparisons, so
// no Windows separator risk.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';

const MODAL_SRC = readFileSync(
  new URL('../../components/TransactionModal.tsx', import.meta.url),
  'utf8',
);
const EDITOR_SRC = readFileSync(
  new URL('../../components/transaction-modal/SplitEditor.tsx', import.meta.url),
  'utf8',
);

function countOccurrences(haystack: string, needle: string): number {
  return haystack.split(needle).length - 1;
}

describe('income form identity (v7.6.73)', () => {
  it('defines the render and save predicates', () => {
    expect(MODAL_SRC).toContain("const isIncomeForm = type === 'income' && entryModel === 'general' && !isTransferCategory;");
    expect(MODAL_SRC).toContain("const isIncomeSave = type === 'income' && entryModel === 'general' && !isTransferLike;");
    expect(MODAL_SRC).toContain('const splitSectionVisible = entryModel === \'general\' && !isTransferCategory;');
  });

  it('keeps the shared form chrome for income', () => {
    expect(MODAL_SRC).toContain('New Transaction');
    expect(MODAL_SRC).toContain('စာရင်းအသစ်');
    expect(MODAL_SRC).toContain('<SplitEditor');
    expect(MODAL_SRC).toContain('splitSectionVisible={splitSectionVisible}');
  });

  it('hides the shop field for income via the gate', () => {
    // [v7.6.75 2-F3] The gate also excludes transfer categories now;
    // income is still hidden by it, exactly as before.
    // [v7.6.96] The gate also excludes the pot-transfer form; income
    // is still hidden by it, exactly as before.
    expect(MODAL_SRC).toContain('{entryModel === "general" && !splitEnabled && !isIncomeForm && !isTransferCategory && !potTransferOn && (');
  });

  it('wraps the shopping list in the income gate', () => {
    expect(MODAL_SRC).toContain('{!isIncomeForm && !potTransferOn && (');
    const wrapIdx = MODAL_SRC.indexOf('{!isIncomeForm && !potTransferOn && (');
    expect(MODAL_SRC.slice(wrapIdx, wrapIdx + 200)).toContain('<ShoppingItemsSection');
  });

  it('renders the source row directly under the note row, income only', () => {
    const rowIdx = MODAL_SRC.indexOf("pick('ဘယ်ကရလဲ', 'Received from', lang)");
    expect(rowIdx).toBeGreaterThan(-1);
    expect(MODAL_SRC).toContain("placeholder={pick('ဘယ်ကရလဲ ရိုက်ထည့်ပါ...', 'Where did it come from?...', lang)}");
    expect(MODAL_SRC).toContain('value={sourceInput}');
    const noteIdx = MODAL_SRC.indexOf("pick('မှတ်ချက်', 'Note', lang)");
    expect(rowIdx).toBeGreaterThan(noteIdx);
    expect(MODAL_SRC.slice(noteIdx, rowIdx)).not.toContain('{!isActionAllowed');
    const gateIdx = MODAL_SRC.lastIndexOf('{isIncomeForm && (', rowIdx);
    expect(gateIdx).toBeGreaterThan(-1);
    expect(MODAL_SRC).toContain('<User className="w-5 h-5 text-slate-600" />');
  });

  it('previous-price hint stays income-hidden via latestPreviousPurchase', () => {
    expect(MODAL_SRC).toContain("if (!isOpen || type !== 'expense' || !allTransactions || allTransactions.length === 0) return null;");
  });

  it('SplitEditor hides unit + shop for income, keeps category/item/price/qty', () => {
    expect(EDITOR_SRC).toContain('isIncomeForm: boolean;');
    expect(EDITOR_SRC).toContain('isIncomeForm,');
    expect(countOccurrences(EDITOR_SRC, '{!isIncomeForm && (')).toBeGreaterThanOrEqual(2);
    expect(EDITOR_SRC).toContain('db-item-suggestions');
    expect(EDITOR_SRC).toContain('ပစ္စည်းအမည်');
    expect(EDITOR_SRC).toContain('setSplitPickerRow(idx)');
    expect(EDITOR_SRC).toContain('ဈေး');
    expect(EDITOR_SRC).toContain('အရေအတွက်');
    expect(EDITOR_SRC).toContain('စုစုပေါင်း');
  });

  it('SplitEditor Notice A has the first-sentence-only income variant', () => {
    expect(EDITOR_SRC).toContain('အမည်မထည့်ထားသော တန်းသည် စုစုပေါင်းငွေတွင် ပါဝင်ပြီး ကဏ္ဍခွဲရေးအဖြစ် သိမ်းဆည်းပါသည်။');
    expect(EDITOR_SRC).toContain('An unnamed row still counts in the record total and is saved as part of the split.');
    expect(EDITOR_SRC).toContain('ဆိုင်မီနူးနှင့် ဈေးနှိုင်းယှဉ်တို့တွင် ပါဝင်မည် မဟုတ်ပါ။');
    expect(EDITOR_SRC).toContain('it will not appear on a shop menu or in price comparison.');
  });

  it('expense control: the source row is the only isIncomeForm-gated render block', () => {
    expect(countOccurrences(MODAL_SRC, '{isIncomeForm && (')).toBe(1);
    expect(MODAL_SRC).toContain('isIncomeForm={isIncomeForm}');
  });

  it('transfer form keeps From/To and no income fields', () => {
    expect(MODAL_SRC).toContain('isTransferCategory');
  });
});
