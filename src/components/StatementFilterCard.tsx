// [v7.6.92] Smart Filters card for the Report PDF statement export
// (Reports sub-tab only, between MlReportBlock and the Statement
// card). The filters scope the STATEMENT PDF only: changing them
// never touches the on-screen cards, MlReportBlock, or the period
// card, and never auto-regenerates the PDF — only the PDF button
// press computes, like the period behaviour today. No gating
// checks anywhere here: the statement has no account-tier gate,
// and Free users must be able to filter their old
// custom-category records.
// The category picker below is filter-only: multi-select with
// checkboxes, expandable sub-categories, search, Done/Close only.
// It never reuses CategoryPickerModal (single-select, creates
// sub-categories behind a paid gate, locks custom categories
// for Free, type-tabbed). It shows cat_transfer / cat_reconcile
// never, creates nothing, and never gates icons —
// CategoryTile rendering only, every icon for every account.
import React, { useEffect, useMemo, useState } from 'react';
import { ChevronDown, ChevronRight, Search, X } from 'lucide-react';
import type { Category, Transaction } from '../types';
import { getSplitAttribution } from '../utils/transactionSplits';
import { CategoryTile } from './CategoryIcon';
import type { Lang } from '../utils/i18n';
import { nameOf, pick, pickTpl } from '../utils/i18nText';
import {
  countActiveStatementFilters,
  DEFAULT_STATEMENT_FILTERS,
  statementFilterCategoryNames,
  type PdfTypeFilter,
  type StatementFilters,
} from '../utils/statementFilters';

export interface StatementFilterCardProps {
  filters: StatementFilters;
  onChange: (next: StatementFilters) => void;
  categories: Category[];
  /** Scoped transactions, for the picker's usage ordering only. */
  transactions: Transaction[];
  /** Shop options derived from the scoped transactions. */
  shopOptions: string[];
  lang: Lang;
}

// Categories that can never be picked: transfers never appear in
// a statement, and reconcile rows are a separate section that a
// category selection correctly hides — offering either as a
// choice would mislead.
const HIDDEN_PICKER_CATEGORY_IDS = new Set(['cat_transfer', 'cat_reconcile']);

function toggleId(ids: string[], id: string): string[] {
  return ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id];
}

/**
 * Usage ordering across BOTH types at once (the picker shows
 * income and expense categories together — the entry-form
 * frequency helper is single-tab-scoped and would demote every
 * income category). Counts come from attribution slices, so a
 * split record counts toward each category it touches. Zero-use
 * categories are never hidden: they stay at the bottom,
 * alphabetically by display name.
 */
function orderCategoriesForPicker(
  categories: Category[],
  transactions: Transaction[],
  lang: Lang,
): Category[] {
  const counts = new Map<string, number>();
  for (const tx of transactions) {
    for (const slice of getSplitAttribution(tx)) {
      counts.set(slice.categoryId, (counts.get(slice.categoryId) || 0) + 1);
    }
  }
  return [...categories].sort((a, b) => {
    const diff = (counts.get(b.id) || 0) - (counts.get(a.id) || 0);
    if (diff !== 0) return diff;
    return nameOf(a, lang).localeCompare(nameOf(b, lang));
  });
}

export const StatementCategoryFilterPicker: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  categories: Category[];
  transactions: Transaction[];
  filters: StatementFilters;
  onChange: (next: StatementFilters) => void;
  lang: Lang;
}> = ({ isOpen, onClose, categories, transactions, filters, onChange, lang }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (isOpen) {
      setSearchQuery('');
      setExpandedIds(new Set());
    }
  }, [isOpen]);

  const ordered = useMemo(
    () => orderCategoriesForPicker(
      categories.filter((c) => !HIDDEN_PICKER_CATEGORY_IDS.has(c.id)),
      transactions,
      lang,
    ),
    [categories, transactions, lang],
  );

  const isSearching = searchQuery.trim().length > 0;
  const visible = useMemo(() => {
    if (!isSearching) return ordered;
    const q = searchQuery.trim().toLowerCase();
    return ordered.filter((cat) => {
      const nameMatch =
        (cat.name && cat.name.toLowerCase().includes(q)) ||
        (cat.nameEn && cat.nameEn.toLowerCase().includes(q));
      const subMatch = cat.subCategories?.some(
        (sub) =>
          (sub.name && sub.name.toLowerCase().includes(q)) ||
          (sub.nameEn && sub.nameEn.toLowerCase().includes(q)),
      );
      return nameMatch || subMatch;
    });
  }, [ordered, isSearching, searchQuery]);

  if (!isOpen) return null;

  const toggleExpand = (catId: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(catId)) next.delete(catId);
      else next.add(catId);
      return next;
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-3 sm:p-4" onClick={onClose}>
      <div className="bg-white w-full sm:max-w-md rounded-3xl shadow-2xl flex flex-col max-h-[85vh] overflow-hidden" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label={pick('ကဏ္ဍ ရွေးမည်', 'Choose categories', lang)}>
        <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between shrink-0">
          <h3 className="font-bold text-slate-900 text-base">
            {pick('ကဏ္ဍ ရွေးမည်', 'Choose categories', lang)}
          </h3>
          <button type="button" onClick={onClose} aria-label={pick('ပိတ်မည်', 'Close', lang)} className="w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-500 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-3 pt-3 pb-2 shrink-0">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder={pick('ရှာဖွေရန်...', 'Search', lang)}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-8 py-2.5 text-base bg-slate-100 border-0 rounded-full focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white"
            />
            {searchQuery && (
              <button type="button" onClick={() => setSearchQuery('')} aria-label={pick('ရှင်းမည်', 'Clear', lang)} className="absolute right-2 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full hover:bg-slate-200 flex items-center justify-center cursor-pointer">
                <X className="w-3 h-3 text-slate-500" />
              </button>
            )}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto overflow-x-hidden px-3 pb-2 space-y-2">
          {visible.length === 0 && (
            <div className="py-12 text-center text-slate-400">
              <Search className="w-10 h-10 mx-auto mb-3 opacity-40" />
              <p className="text-sm font-medium">
                {pick('ရှာဖွေမှု ရလဒ် မတွေ့ပါ', 'No matching categories', lang)}
              </p>
            </div>
          )}

          {visible.map((cat) => {
            const subs = cat.subCategories || [];
            const hasSubs = subs.length > 0;
            const isExpanded = isSearching || expandedIds.has(cat.id);
            const catChecked = filters.categoryIds.includes(cat.id);
            const catName = nameOf(cat, lang);
            return (
              <div key={cat.id} className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
                <div className="flex items-center gap-2 px-2 py-2">
                  {hasSubs ? (
                    <button
                      type="button"
                      onClick={() => toggleExpand(cat.id)}
                      aria-expanded={isExpanded}
                      aria-label={catName}
                      className="w-8 h-8 shrink-0 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-500 cursor-pointer"
                    >
                      {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                    </button>
                  ) : (
                    <span className="w-8 h-8 shrink-0" aria-hidden="true" />
                  )}
                  <input
                    type="checkbox"
                    checked={catChecked}
                    onChange={() => onChange({ ...filters, categoryIds: toggleId(filters.categoryIds, cat.id) })}
                    aria-label={catName}
                    className="w-5 h-5 shrink-0 accent-indigo-600 cursor-pointer"
                  />
                  <CategoryTile categoryId={cat.id} icon={cat.icon} color={cat.color} sizeClassName="w-9 h-9" roundedClassName="rounded-xl" iconClassName="w-4 h-4" />
                  <button
                    type="button"
                    onClick={() => {
                      if (hasSubs) toggleExpand(cat.id);
                      else onChange({ ...filters, categoryIds: toggleId(filters.categoryIds, cat.id) });
                    }}
                    className="min-w-0 flex-1 text-left text-sm font-bold text-slate-900 truncate cursor-pointer"
                  >
                    {catName}
                  </button>
                </div>
                {isExpanded && subs.map((sub) => {
                  const subChecked = filters.subCategoryIds.includes(sub.id);
                  const subName = nameOf(sub, lang);
                  return (
                    <label key={sub.id} className="flex items-center gap-2 pl-12 pr-2 py-2 border-t border-slate-100 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={subChecked}
                        onChange={() => onChange({ ...filters, subCategoryIds: toggleId(filters.subCategoryIds, sub.id) })}
                        aria-label={`${catName} › ${subName}`}
                        className="w-5 h-5 shrink-0 accent-indigo-600 cursor-pointer"
                      />
                      <span className="min-w-0 flex-1 text-left text-sm text-slate-700 truncate">
                        <span className="text-slate-400">{pick('ကဏ္ဍခွဲ', 'Sub-category', lang)} · </span>
                        {subName}
                      </span>
                    </label>
                  );
                })}
              </div>
            );
          })}
        </div>

        <div className="px-3 py-3 border-t border-slate-100 flex gap-2 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2.5 rounded-xl border border-slate-300 text-slate-700 font-bold text-sm cursor-pointer"
          >
            {pick('ပိတ်မည်', 'Close', lang)}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm cursor-pointer"
          >
            {pick('ပြီးပါပြီ', 'Done', lang)}
          </button>
        </div>
      </div>
    </div>
  );
};

export const StatementFilterCard: React.FC<StatementFilterCardProps> = ({
  filters,
  onChange,
  categories,
  transactions,
  shopOptions,
  lang,
}) => {
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const activeCount = countActiveStatementFilters(filters);
  const selectedNames = statementFilterCategoryNames(filters, categories, lang);
  const typeChoices: { value: PdfTypeFilter; my: string; en: string }[] = [
    { value: 'all', my: 'အားလုံး', en: 'All' },
    { value: 'income', my: 'ဝင်ငွေ', en: 'Income' },
    { value: 'expense', my: 'ထွက်ငွေ', en: 'Expense' },
  ];

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-2.5 space-y-1.5">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold text-slate-700">{pick('စစ်ထုတ်မှုများ', 'Filters', lang)}</span>
        {activeCount > 0 && (
          <span className="min-w-5 h-5 px-1.5 rounded-full bg-indigo-600 text-white text-[11px] font-bold flex items-center justify-center">
            {activeCount}
          </span>
        )}
      </div>

      <div className="flex items-center gap-2">
        <span className="text-xs font-bold text-slate-600 shrink-0 w-16">{pick('အမျိုးအစား', 'Type', lang)}</span>
        <div className="flex flex-wrap gap-1.5">
          {typeChoices.map((choice) => (
            <button
              key={choice.value}
              type="button"
              onClick={() => onChange({ ...filters, type: choice.value })}
              aria-pressed={filters.type === choice.value}
              className={`px-3 py-1.5 rounded-full border text-xs font-bold transition-colors cursor-pointer ${
                filters.type === choice.value
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-500 border-slate-200 hover:text-slate-800'
              }`}
            >
              {pick(choice.my, choice.en, lang)}
            </button>
          ))}
        </div>
      </div>

      <div>
        <button
          type="button"
          onClick={() => setIsPickerOpen(true)}
          className="w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-sm font-bold text-slate-700 hover:border-slate-300 cursor-pointer"
        >
          <span className="truncate">{pick('ကဏ္ဍ ရွေးမည်', 'Choose categories', lang)}</span>
          <ChevronRight className="w-4 h-4 shrink-0 text-slate-400" />
        </button>
        {selectedNames.length > 0 && (
          <p className="text-xs text-slate-500 px-1 pt-1 break-words">
            {selectedNames.length <= 2
              ? selectedNames.join(', ')
              : pickTpl('{0} ခု ရွေးထားသည်', '{0} selected', lang, selectedNames.length)}
          </p>
        )}
      </div>

      <div className="flex items-center gap-2">
        <label htmlFor="stmt-filter-shop" className="text-xs font-bold text-slate-600 shrink-0 w-16">
          {pick('ဆိုင်', 'Shop', lang)}
        </label>
        <select
          id="stmt-filter-shop"
          value={filters.shopName}
          onChange={(e) => onChange({ ...filters, shopName: e.target.value })}
          className="min-w-0 flex-1 min-h-[44px] border border-slate-200 rounded-lg px-2 text-sm bg-white focus:outline-none cursor-pointer"
        >
          <option value="">{pick('ဆိုင်အားလုံး', 'All shops', lang)}</option>
          {shopOptions.map((shop) => (
            <option key={shop} value={shop}>
              {shop}
            </option>
          ))}
        </select>
      </div>

      <div className="flex items-center gap-2">
        <label htmlFor="stmt-filter-search" className="text-xs font-bold text-slate-600 shrink-0 w-16">
          {pick('ရှာဖွေရန်', 'Search', lang)}
        </label>
        <input
          id="stmt-filter-search"
          type="text"
          placeholder={pick('ရှာဖွေရန်...', 'Search', lang)}
          value={filters.searchText}
          onChange={(e) => onChange({ ...filters, searchText: e.target.value })}
          className="min-w-0 flex-1 min-h-[44px] border border-slate-200 rounded-lg px-2 text-sm bg-white focus:outline-none"
        />
      </div>

      <button
        type="button"
        onClick={() => onChange({ ...DEFAULT_STATEMENT_FILTERS })}
        disabled={activeCount === 0}
        className="w-full py-2 rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-100 text-xs font-bold cursor-pointer disabled:opacity-50 disabled:cursor-default"
      >
        ↺ {pick('Filter အားလုံး ပြန်ဖြတ်မည်', 'Reset all filters', lang)}
      </button>

      <StatementCategoryFilterPicker
        isOpen={isPickerOpen}
        onClose={() => setIsPickerOpen(false)}
        categories={categories}
        transactions={transactions}
        filters={filters}
        onChange={onChange}
        lang={lang}
      />
    </div>
  );
};
