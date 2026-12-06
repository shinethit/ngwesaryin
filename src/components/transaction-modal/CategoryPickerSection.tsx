// [v7.6.65] Category picker row, extracted byte-identical from
// TransactionModal.tsx (file split only — UI and behaviour unchanged).
// All state, handlers and logic live in TransactionModal.tsx; this
// file renders the row from props.
import type { Dispatch, SetStateAction } from 'react';
import type { Category, SubCategory } from '../../types';
import { CategoryTile, CategoryIcon } from '../CategoryIcon';
import { resolveSubCategoryIconValue } from '../../utils/categoryPictures';
import type { Lang } from '../../utils/i18n';
import { nameOf, pick } from '../../utils/i18nText';

export interface CategoryPickerSectionProps {
  lang: Lang;
  splitSectionVisible: boolean;
  splitEnabled: boolean;
  categoryId: string;
  subCategoryId: string;
  explicitCatObj: Category | undefined;
  selectedCatObj: Category | undefined;
  availableSubCats: SubCategory[];
  setIsCategoryPickerOpen: Dispatch<SetStateAction<boolean>>;
}

export function CategoryPickerSection(props: CategoryPickerSectionProps) {
  const {
    lang,
    splitSectionVisible,
    splitEnabled,
    categoryId,
    subCategoryId,
    explicitCatObj,
    selectedCatObj,
    availableSubCats,
    setIsCategoryPickerOpen,
  } = props;
  return (
    <>
            {/* [v7.6.29] While splits are on, the top category picker
                hides: the split rows ARE the category picks (row 1
                stays the primary through the state sync — untouched).
                Splits off -> the picker renders exactly as before. */}
            {!(splitSectionVisible && splitEnabled) && (
            <button type="button" onClick={() => setIsCategoryPickerOpen(true)} className="w-full flex items-center gap-3 px-4 py-3.5 border-b border-slate-100 hover:bg-slate-50 transition-colors text-left">
              {/* [v7.6.15] Icon/color from the EXPLICITLY picked category
                  only. selectedCatObj falls back to the first /
                  most-used category, so on a neutral fresh open (no
                  category picked yet) this tile used to wear the
                  fallback category's icon/color while the text
                  showed the empty placeholder. explicitCatObj is the
                  same object whenever a category IS picked, so
                  picked-state rendering is unchanged; unpicked
                  state shows the neutral slate + Tag icon. */}
              <CategoryTile
                categoryId={explicitCatObj?.id}
                icon={explicitCatObj?.icon}
                color={explicitCatObj?.color || "#94A3B8"}
                sizeClassName="w-10 h-10"
                roundedClassName="rounded-xl"
                iconClassName="w-5 h-5"
                extraClassName="text-white"
              />
              <div className="flex-1 min-w-0">
                {categoryId ? (
                  <>
                    <div className="text-sm font-bold text-slate-900 truncate">{selectedCatObj ? (nameOf(selectedCatObj, lang)) : ''}</div>
                    {(() => { const sub = availableSubCats.find((s) => s.id === subCategoryId); if (!sub) return null; return (<div className="text-xs text-emerald-700 truncate mt-0.5 flex items-center gap-1">{/* [v7.6.48] Sub-category's own resolved icon; no categoryId. */}<CategoryIcon name={resolveSubCategoryIconValue(sub, selectedCatObj)} className="w-3 h-3 shrink-0" /><span className="truncate">↳ {nameOf(sub, lang)}</span></div>); })()}
                  </>
                ) : <div className="text-sm font-bold text-slate-400">{pick('ကဏ္ဍ ရွေးရန်', 'Select category', lang)}</div>}
              </div>
              <span className="text-slate-300 text-xl shrink-0">›</span>
            </button>
            )}
    </>
  );
}
