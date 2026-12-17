// [v7.6.65] Split-rows editor, extracted byte-identical from
// TransactionModal.tsx (file split only — UI and behaviour unchanged).
// All state, handlers and logic live in TransactionModal.tsx; this
// file renders the editor from props.
import type { Dispatch, SetStateAction } from 'react';
import { Trash2, Store } from 'lucide-react';
import type { Category } from '../../types';
import type { SplitFormRow } from '../../utils/transactionSplits';
import { formatMMK } from '../../utils/formatters';
import {
  customMenuUnitText,
  menuUnitNeedsCustomInput,
  menuUnitSelectOptions,
  resolveMenuUnitSelectValue,
} from '../../utils/shopMenuUpdate';
import { CategoryTile } from '../CategoryIcon';
import { HeadingInfoButton, useHeadingInfo } from '../HeadingInfo';
import type { Lang } from '../../utils/i18n';
import { labelOf, nameOf, pick, pickTpl } from '../../utils/i18nText';

export interface SplitEditorProps {
  lang: Lang;
  categories: Category[];
  splitSectionVisible: boolean;
  splitEnabled: boolean;
  toggleSplitSection: (on: boolean) => void;
  splitRows: SplitFormRow[];
  setSplitPickerRow: Dispatch<SetStateAction<number | null>>;
  removeSplitRow: (index: number) => void;
  updateSplitRow: (index: number, patch: Partial<SplitFormRow>) => void;
  updateSplitRowItemName: (index: number, val: string) => void;
  updateSplitRowNumeric: (
    index: number,
    field: 'price' | 'quantity' | 'amount',
    rawValue: string,
  ) => void;
  fillSplitRowRemainder: (index: number) => void;
  addSplitRow: () => void;
  shopSuggestionsFor: (query: string) => Array<{ id: string; name: string }>;
  knownUnits: string[];
  splitRowsTotal: number;
  splitRemaining: number;
  splitTotalAmount: number;
  // [v7.6.73] The separate income form: split rows show item name +
  // price/qty/total + category only — no unit select, no per-row
  // shop. Parked row values stay in state and are stripped at save.
  isIncomeForm: boolean;
}

export function SplitEditor(props: SplitEditorProps) {
  const {
    lang,
    categories,
    splitSectionVisible,
    splitEnabled,
    toggleSplitSection,
    splitRows,
    setSplitPickerRow,
    removeSplitRow,
    updateSplitRow,
    updateSplitRowItemName,
    updateSplitRowNumeric,
    fillSplitRowRemainder,
    addSplitRow,
    shopSuggestionsFor,
    knownUnits,
    splitRowsTotal,
    splitRemaining,
    splitTotalAmount,
    isIncomeForm,
  } = props;
  // [v7.6.66 Notice A] Per-heading explanation state for the split
  // heading (same v7.6.64 HeadingInfo pattern as every other
  // heading): opening it never opens any other heading.
  const splitInfo = useHeadingInfo();
  return (
    <>
            {/* [v7.6.07] Split across categories — general
                entries only. The toggle starts two rows (row 1 mirrors
                the primary category); each row picks its own category
                + amount, and the slices must sum exactly to the total
                before saving. */}
            {splitSectionVisible && (
              <div className="px-4 py-3 border-b border-slate-100 space-y-2">
                {/* [v7.6.66 Notice A] The heading is a plain row, not
                    one button: a button may not nest inside a
                    button, and the info icon is a button of its
                    own. The label button and the switch button
                    both toggle split, exactly as the single
                    toggle button did before. */}
                <div className="w-full flex items-center justify-between gap-2 min-h-[44px] text-left">
                  <div className="flex items-center gap-1 min-w-0">
                    <button
                      type="button"
                      onClick={() => toggleSplitSection(!splitEnabled)}
                      className="text-xs font-bold text-slate-700 text-left"
                    >
                      {pick('ကဏ္ဍခွဲရေးခြင်း', 'Split across categories', lang)}
                    </button>
                    <HeadingInfoButton info={splitInfo} lang={lang} />
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleSplitSection(!splitEnabled)}
                    aria-pressed={splitEnabled}
                    aria-label={pick('ကဏ္ဍခွဲရေးခြင်း', 'Split across categories', lang)}
                    className="shrink-0"
                  >
                    <span className={'relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ' + (splitEnabled ? 'bg-violet-600' : 'bg-slate-300')}>
                      <span className={'inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ' + (splitEnabled ? 'translate-x-5' : 'translate-x-0.5')} />
                    </span>
                  </button>
                </div>
                {splitInfo.open && (
                  <p className="text-xs text-slate-500 font-normal">{lang === 'my' ? (isIncomeForm ? 'အမည်မထည့်ထားသော တန်းသည် စုစုပေါင်းငွေတွင် ပါဝင်ပြီး ကဏ္ဍခွဲရေးအဖြစ် သိမ်းဆည်းပါသည်။' : 'အမည်မထည့်ထားသော တန်းသည် စုစုပေါင်းငွေတွင် ပါဝင်ပြီး ကဏ္ဍခွဲရေးအဖြစ် သိမ်းဆည်းပါသည်။ သို့သော် ပစ္စည်းအမည် မပါသဖြင့် ဆိုင်မီနူးနှင့် ဈေးနှိုင်းယှဉ်တို့တွင် ပါဝင်မည် မဟုတ်ပါ။') : (isIncomeForm ? 'An unnamed row still counts in the record total and is saved as part of the split.' : 'An unnamed row still counts in the record total and is saved as part of the split. But without an item name it will not appear on a shop menu or in price comparison.')}</p>
                )}
                {splitEnabled && (
                  <>
                    <div className="space-y-2">
                      {splitRows.map((row, idx) => {
                        const rowCat = categories.find((c) => c.id === row.categoryId);
                        const rowSub = rowCat?.subCategories?.find((s) => s.id === row.subCategoryId);
                        return (
                          <div key={idx} className="bg-slate-50 rounded-xl p-2.5 space-y-1.5">
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => setSplitPickerRow(idx)}
                                className="flex-1 min-w-0 flex items-center gap-2 px-2 py-1.5 bg-white border border-slate-200 rounded-lg text-left min-h-[44px]"
                              >
                                <CategoryTile
                                  categoryId={rowCat?.id}
                                  icon={rowCat?.icon}
                                  color={rowCat?.color || '#94A3B8'}
                                  sizeClassName="w-6 h-6"
                                  roundedClassName="rounded-lg"
                                  iconClassName="w-3.5 h-3.5"
                                  extraClassName="text-white"
                                />
                                <span className="min-w-0 flex-1">
                                  {row.categoryId ? (
                                    <>
                                      <span className="block text-xs font-bold text-slate-900 truncate">{(rowCat ? (nameOf(rowCat, lang) || row.categoryId) : row.categoryId)}</span>
                                      {rowSub && <span className="block text-[11px] text-emerald-700 truncate">↳ {nameOf(rowSub, lang)}</span>}
                                    </>
                                  ) : (
                                    <span className="block text-xs font-bold text-slate-400">{pick('ကဏ္ဍ ရွေးရန်', 'Select category', lang)}</span>
                                  )}
                                </span>
                                <span className="text-slate-300 shrink-0">›</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => removeSplitRow(idx)}
                                aria-label={pickTpl('တန်း {0} ဖျက်မည်', 'Remove row {0}', lang, idx + 1)}
                                className="shrink-0 p-2 text-slate-400 hover:text-rose-700"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                            {/* [v7.6.64 D2] Item-name field in EVERY
                                split row: full-width, directly under
                                the category picker, above the
                                price/qty/total boxes — mirroring the
                                shopping-list rows. */}
                            <input
                              type="text"
                              list="db-item-suggestions"
                              value={row.itemName}
                              onChange={(e) => updateSplitRowItemName(idx, e.target.value)}
                              placeholder={pick('ပစ္စည်းအမည်', 'Item name', lang)}
                              aria-label={pickTpl('တန်း {0} ပစ္စည်းအမည်', 'Row {0} item name', lang, idx + 1)}
                              className="w-full text-base font-bold bg-white border border-slate-200 rounded-lg px-2 py-1.5 focus:outline-none"
                            />
                            {/* [v7.6.64 D1] Tiny numeric labels above
                                the split-row boxes, kept as approved
                                (shopping rows carry no labels; the
                                split rows keep these three). */}
                            <div className="grid grid-cols-3 gap-1.5 text-[10px] font-bold text-slate-500">
                              <span>{pick('ဈေး', 'Price', lang)}</span>
                              <span className="text-center">{pick('အရေအတွက်', 'Quantity', lang)}</span>
                              <span className="text-right">{pick('စုစုပေါင်း', 'Total', lang)}</span>
                            </div>
                            <div className="grid grid-cols-3 gap-1.5">
                              <input
                                type="text"
                                inputMode="decimal"
                                value={row.price}
                                onChange={(e) => updateSplitRowNumeric(idx, 'price', e.target.value)}
                                placeholder={pick('ဈေး', 'Price', lang)}
                                aria-label={pickTpl('တန်း {0} ဈေး', 'Row {0} price', lang, idx + 1)}
                                className="min-w-0 w-full text-base font-bold bg-white border border-slate-200 rounded-lg px-2 py-1 focus:outline-none font-mono"
                              />
                              <input
                                type="text"
                                inputMode="decimal"
                                value={row.quantity}
                                onChange={(e) => updateSplitRowNumeric(idx, 'quantity', e.target.value)}
                                placeholder={pick('အရေအတွက်', 'Qty', lang)}
                                aria-label={pickTpl('တန်း {0} အရေအတွက်', 'Row {0} quantity', lang, idx + 1)}
                                className="min-w-0 w-full text-base font-bold bg-white border border-slate-200 rounded-lg px-2 py-1 focus:outline-none font-mono text-center"
                              />
                              <input
                                type="text"
                                inputMode="decimal"
                                value={row.amount}
                                onChange={(e) => updateSplitRowNumeric(idx, 'amount', e.target.value)}
                                placeholder={pick('စုစုပေါင်း', 'Total', lang)}
                                aria-label={pickTpl('ခွဲရေးပမာဏ {0}', 'Split amount {0}', lang, idx + 1)}
                                className="min-w-0 w-full text-base font-bold bg-amber-50 border border-amber-200 rounded-lg px-2 py-1 focus:outline-none font-mono text-right"
                              />
                            </div>
                            {/* [v7.6.64] Unit select from the same
                                known-units list as the shopping rows,
                                with the ကျန် (fill-remainder) button
                                kept at its right end. */}
                            {/* [v7.6.73] Income split rows show no
                                unit block: the value stays parked in
                                row state and is stripped at save. */}
                            {!isIncomeForm && (
                            <div className="flex items-center gap-2">
                              <span className="text-[11px] font-bold text-slate-500 shrink-0">{pick('ယူနစ်', 'Unit', lang)}</span>
                              <select
                                value={resolveMenuUnitSelectValue(row.unit, knownUnits)}
                                onChange={(e) => updateSplitRow(idx, { unit: e.target.value })}
                                aria-label={pickTpl('တန်း {0} ယူနစ်', 'Row {0} unit', lang, idx + 1)}
                                className="flex-1 min-w-0 min-h-[44px] text-sm font-bold bg-white border border-slate-200 rounded-lg px-2 focus:outline-none"
                              >
                                {menuUnitSelectOptions(knownUnits).map((u) => (
                                  <option key={u.value} value={u.value}>{labelOf(u, lang)}</option>
                                ))}
                              </select>
                              <button
                                type="button"
                                onClick={() => fillSplitRowRemainder(idx)}
                                title={pick('ကျန်ငွေကို ဤတန်းတွင် ထည့်မည်', 'Fill this row with the remaining amount', lang)}
                                className="shrink-0 min-h-[44px] px-2 rounded-lg bg-violet-50 hover:bg-violet-100 border border-violet-200 text-violet-800 text-[11px] font-bold"
                              >
                                {pick('ကျန်', 'Rest', lang)}
                              </button>
                            </div>
                            )}
                            {!isIncomeForm && menuUnitNeedsCustomInput(row.unit, knownUnits) && (
                              <input
                                type="text"
                                value={customMenuUnitText(row.unit)}
                                onChange={(e) => updateSplitRow(idx, { unit: e.target.value })}
                                placeholder={pick('ယူနစ် ရိုက်ထည့်ပါ (ဥပမာ - ဗူး)', 'Type a unit (e.g. per bottle)', lang)}
                                className="w-full min-h-[44px] text-sm font-bold bg-amber-50 border border-amber-200 rounded-lg px-2 focus:outline-none"
                              />
                            )}
                            <input
                              type="text"
                              value={row.note}
                              onChange={(e) => updateSplitRow(idx, { note: e.target.value })}
                              placeholder={pick('မှတ်ချက် (မထည့်လည်းရ)', 'Note (optional)', lang)}
                              className="w-full text-xs font-bold bg-white border border-slate-200 rounded-lg px-2 py-2 focus:outline-none"
                            />
                            {/* [v7.6.73] Income split rows show no
                                per-row shop: the value stays parked in
                                row state and is stripped at save. */}
                            {!isIncomeForm && (
                              <>
                            {/* [v7.6.41] Per-row shop: blank = this row
                                was bought at the entry shop above; a
                                typed/picked name makes this row its own
                                shop (Records shows it on its own line,
                                and that shop's Menu gets this row's
                                items). Same shop list + typed-name
                                handling as the entry shop field. */}
                            <div className="flex items-center gap-1.5 bg-white border border-slate-200 rounded-lg px-2 focus-within:border-violet-400">
                              <Store className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                              <input
                                type="text"
                                list={`shop-suggestions-split-${idx}`}
                                autoComplete="off"
                                value={row.shopName}
                                onKeyDown={(e) => { if (e.key === 'Enter') e.preventDefault(); }}
                                onChange={(e) => updateSplitRow(idx, { shopName: e.target.value })}
                                placeholder={pick('ဆိုင် (မထည့်ရင် အထက်က ဆိုင်အမည်)', 'Shop (blank = entry shop above)', lang)}
                                aria-label={pickTpl('တန်း {0} ဆိုင်', 'Row {0} shop', lang, idx + 1)}
                                className="w-full min-h-[40px] text-xs font-bold bg-transparent border-0 focus:outline-none"
                              />
                            </div>
                            <datalist id={`shop-suggestions-split-${idx}`}>
                              {shopSuggestionsFor(row.shopName).map((s) => (
                                <option key={s.id} value={s.name} />
                              ))}
                            </datalist>
                              </>
                            )}
                          </div>
                        );
                      })}
                    </div>
                    <div className="flex items-center justify-between gap-2 text-xs font-bold flex-wrap">
                      <span className="text-slate-500">
                        {pick('ခွဲပြီး', 'Split', lang)}: {formatMMK(splitRowsTotal)} · {pick('ကျန်', 'Remaining', lang)}: <span className={splitRemaining === 0 ? 'text-emerald-700' : 'text-rose-700'}>{formatMMK(splitRemaining)}</span>
                      </span>
                      <button type="button" onClick={addSplitRow} className="px-2.5 py-1.5 rounded-lg border-2 border-dashed border-emerald-300 text-emerald-800 hover:bg-emerald-50">
                        + {pick('တန်းထပ်ထည့်', 'Add row', lang)}
                      </button>
                    </div>
                    {splitRemaining !== 0 && splitTotalAmount > 0 && (
                      <div className="text-[11px] font-bold text-rose-700">
                        {pick('ခွဲရေးပမာဏ စုစုပေါင်းသည် စုစုပေါင်းပမာဏနှင့် အတိအကျ တူရပါမည်', 'Split amounts must add up exactly to the total amount.', lang)}
                      </div>
                    )}
                  </>
                )}
              </div>
            )}
    </>
  );
}
