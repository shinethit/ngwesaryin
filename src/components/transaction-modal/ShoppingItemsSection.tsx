// [v7.6.65] Shopping-list rows, extracted byte-identical from
// TransactionModal.tsx (file split only — UI and behaviour unchanged).
// The vehicle-service rows stay in TransactionModal.tsx; only the
// general-entry Shopping List moved here. All state, handlers and
// logic live in TransactionModal.tsx; this file renders the rows
// from props.
import type { Dispatch, RefObject, SetStateAction } from 'react';
import { ShoppingCart, Trash2 } from 'lucide-react';
import type { TransactionItem } from '../../types';
import type { EntryModel } from '../TransactionModal';
import type { UnifiedItemInfo } from '../../utils/itemIntelligence';
import { formatMMK } from '../../utils/formatters';
import {
  customMenuUnitText,
  menuUnitNeedsCustomInput,
  menuUnitSelectOptions,
  resolveMenuUnitSelectValue,
} from '../../utils/shopMenuUpdate';
import type { Lang } from '../../utils/i18n';
import { labelOf, pick } from '../../utils/i18nText';

export interface ShoppingItemsSectionProps {
  lang: Lang;
  entryModel: EntryModel;
  isTransferCategory: boolean;
  splitEnabled: boolean;
  shoppingItems: TransactionItem[];
  shoppingListContainerRef: RefObject<HTMLDivElement | null>;
  getPastPriceForItem: (
    itemName: string,
  ) => { price: number; date: string } | null;
  findSimilarItemName: (typed: string) => UnifiedItemInfo | null;
  updateShoppingItem: (
    id: string,
    field: keyof TransactionItem,
    val: any,
  ) => void;
  removeShoppingItemRow: (id: string) => void;
  setIsShoppingPriceHistoryOpen: Dispatch<SetStateAction<boolean>>;
  onAutoGenerateShoppingNote: () => void;
  addShoppingItemRow: () => void;
  knownUnits: string[];
}

export function ShoppingItemsSection(props: ShoppingItemsSectionProps) {
  const {
    lang,
    entryModel,
    isTransferCategory,
    splitEnabled,
    shoppingItems,
    shoppingListContainerRef,
    getPastPriceForItem,
    findSimilarItemName,
    updateShoppingItem,
    removeShoppingItemRow,
    setIsShoppingPriceHistoryOpen,
    onAutoGenerateShoppingNote: autoGenerateShoppingNote,
    addShoppingItemRow,
    knownUnits,
  } = props;
  return (
    <>
            {/* [v7.6.25] One form: the item rows below are the only
                general entry UI — the old unit_qty branch (single
                item + price + qty + unit) is deleted; its unit
                select lives on every row now. Transfers never
                render rows (their amount is the shared total).
                [v7.6.64] Split-on entries never render these rows
                either: the split rows ARE the item breakdown, and
                the parked shopping rows must not drive the total
                or be saved (see toggleSplitSection). */}
            {entryModel === "general" && !isTransferCategory && !splitEnabled && (
              <div className="px-3 py-3 border-b border-slate-100">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-amber-900 flex items-center gap-1.5"><ShoppingCart className="w-3.5 h-3.5" />{pick('ဈေးဝယ်စာရင်း', 'Shopping List', lang)}</span>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => setIsShoppingPriceHistoryOpen(true)} className="text-[10px] font-bold text-violet-700 hover:underline">{pick('ဈေးနှိုင်းယှဉ်', 'History', lang)}</button>
                    <button type="button" onClick={autoGenerateShoppingNote} className="text-[10px] font-bold text-amber-800 hover:underline">✨ {pick('မှတ်ချက်ရေး', 'Note', lang)}</button>
                  </div>
                </div>
                <div ref={shoppingListContainerRef} className="space-y-2 max-h-72 overflow-y-auto overflow-x-hidden pr-1">
                  {shoppingItems.map((item, idx) => {
                    const pastPurchase = getPastPriceForItem(item.name);
                    // [v7.5.60 E-S73] Near-duplicate name suggestion —
                    // shown only when the typed name is close to (but not
                    // exactly) an existing item name.
                    const similarName = item.name.trim() ? findSimilarItemName(item.name) : null;
                    return (
                      <div key={item.id || idx} className="bg-slate-50 rounded-xl p-2.5 space-y-1.5">
                        <div className="flex items-center gap-2">
                          <input type="text" list="db-item-suggestions" value={item.name} onChange={(e) => updateShoppingItem(item.id || "", "name", e.target.value)} placeholder={pick('ပစ္စည်းအမည်', 'Item name', lang)} className="flex-1 min-w-0 text-base font-bold bg-white border border-slate-200 rounded-lg px-2 py-1.5 focus:outline-none" />
                          <button type="button" onClick={() => removeShoppingItemRow(item.id || "")} className="p-1 text-slate-400 hover:text-rose-700 shrink-0"><Trash2 className="w-3.5 h-3.5" /></button>
                        </div>
                        {similarName && (
                          <button type="button" onClick={() => updateShoppingItem(item.id || "", "name", similarName.name)} className="w-full text-left text-[11px] font-semibold text-amber-800 bg-amber-100/80 hover:bg-amber-100 border border-amber-200 rounded-lg px-2 py-1">
                            {lang === 'my'
                              ? `⚠️ ဆင်တူသော အမည် ရှိပါသည်: “${similarName.name}”${similarName.latestPrice > 0 ? ` (${formatMMK(similarName.latestPrice)})` : ''} — နှိပ်၍ သုံးမည်`
                              : `⚠️ Similar name exists: “${similarName.name}”${similarName.latestPrice > 0 ? ` (${formatMMK(similarName.latestPrice)})` : ''} — tap to use it`}
                          </button>
                        )}
                        <div className="grid grid-cols-3 gap-1.5">
                          <input type="text" inputMode="decimal" value={item.price || ""} onChange={(e) => updateShoppingItem(item.id || "", "price", e.target.value)} placeholder={pick('ဈေး', 'Price', lang)} className="min-w-0 w-full text-base font-bold bg-white border border-slate-200 rounded-lg px-2 py-1 focus:outline-none font-mono" />
                          <input type="text" inputMode="decimal" value={item.quantity || ""} onChange={(e) => updateShoppingItem(item.id || "", "quantity", e.target.value)} placeholder={pick('အရေအတွက်', 'Qty', lang)} className="min-w-0 w-full text-base font-bold bg-white border border-slate-200 rounded-lg px-2 py-1 focus:outline-none font-mono text-center" />
                          <input type="text" inputMode="decimal" value={item.amount || ""} onChange={(e) => updateShoppingItem(item.id || "", "amount", e.target.value)} placeholder={pick('စုစုပေါင်း', 'Total', lang)} className="min-w-0 w-full text-base font-bold bg-amber-50 border border-amber-200 rounded-lg px-2 py-1 focus:outline-none font-mono text-right" />
                        </div>
                        {/* [v7.5.82] Per-item unit — the basis of `price`
                            (ခု / ပါကင် / ကီလို …). The menu diff
                            matches by name AND unit, so the same item at
                            a different unit becomes a separate menu line. */}
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] font-bold text-slate-500 shrink-0">{pick('ယူနစ်', 'Unit', lang)}</span>
                          <select
                            value={resolveMenuUnitSelectValue(item.unit, knownUnits)}
                            onChange={(e) => updateShoppingItem(item.id || '', 'unit', e.target.value)}
                            className="flex-1 min-w-0 min-h-[44px] text-sm font-bold bg-white border border-slate-200 rounded-lg px-2 focus:outline-none"
                          >
                            {menuUnitSelectOptions(knownUnits).map((u) => (
                              <option key={u.value} value={u.value}>{labelOf(u, lang)}</option>
                            ))}
                          </select>
                        </div>
                        {/* [v7.5.95 U1] 'အခြား' / a custom unit reveals a
                            free-text input: a stored custom unit shows
                            its text prefilled; the typed text IS the
                            saved unit and reappears next time. */}
                        {menuUnitNeedsCustomInput(item.unit, knownUnits) && (
                          <input
                            type="text"
                            value={customMenuUnitText(item.unit)}
                            onChange={(e) => updateShoppingItem(item.id || '', 'unit', e.target.value)}
                            placeholder={pick('ယူနစ် ရိုက်ထည့်ပါ (ဥပမာ - ဗူး)', 'Type a unit (e.g. per bottle)', lang)}
                            className="w-full min-h-[44px] text-sm font-bold bg-amber-50 border border-amber-200 rounded-lg px-2 focus:outline-none"
                          />
                        )}
                        {pastPurchase && item.price > 0 && (<div className="text-[10px] text-slate-500">{pick('ယခင်:', 'Prev:', lang)} {formatMMK(pastPurchase.price)} ({pastPurchase.date})</div>)}
                      </div>
                    );
                  })}
                </div>
                <button type="button" onClick={() => addShoppingItemRow()} className="w-full mt-2 py-1.5 border-2 border-dashed border-amber-300 rounded-xl text-xs font-bold text-amber-800 hover:bg-amber-50">+ {pick('ပစ္စည်းထပ်ထည့်', 'Add item', lang)}</button>
              </div>
            )}
    </>
  );
}
