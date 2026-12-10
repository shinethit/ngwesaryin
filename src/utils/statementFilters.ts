// [v7.6.92] Smart Filters for the Report PDF statement export.
// Pure functions only: no DOM, no state, no plan checks. The
// predicate filters ONLY the four filter dimensions (category /
// sub-category, type, shop, search text) and never re-implements
// the transfer / reconcile / period rules — buildStatementData
// owns those. AnalyticsView applies this once, inside
// handlePrintStatement, between the wallet scope and
// buildStatementData; the on-screen cards never see it.
// Record-whole contract (the existing StatementData contract):
// a record matches when ANY slice of getSplitAttribution matches,
// and the WHOLE record then appears (full amount, all slice/item
// lines, all of its slices in the category chart).
import type { Category, SubCategory, Transaction, Wallet } from '../types';
import { getSplitAttribution } from './transactionSplits';
import {
  buildTransactionSearchIndex,
  normalizeTransactionSearchQuery,
  transactionSearchEntryMatches,
} from './transactionSearch';
import { normalizeShopName } from './shopDetailsReminders';
import { getCategoryDisplayName } from './formatters';
import type { Lang } from './i18n';
import { nameOf, pick } from './i18nText';

export type PdfTypeFilter = 'all' | 'income' | 'expense';

export interface StatementFilters {
  /** Selected parent category ids. Selecting a parent implies ALL
      of its sub-categories (an attribution slice's categoryId is
      the parent id). */
  categoryIds: string[];
  /** Selected sub-category ids. Selecting one sub-category matches
      only that sub-category; slices with no subCategoryId never
      match a sub-category-only selection. */
  subCategoryIds: string[];
  type: PdfTypeFilter;
  /** '' = all shops. Otherwise the display spelling of the
      selected shop (first-seen spelling from the records). */
  shopName: string;
  /** '' = no text search. Stored exactly as typed. */
  searchText: string;
}

export const DEFAULT_STATEMENT_FILTERS: StatementFilters = {
  categoryIds: [],
  subCategoryIds: [],
  type: 'all',
  shopName: '',
  searchText: '',
};

export interface StatementFilterSearchMaps {
  catMap: Map<string, Category>;
  subCatMap: Map<string, Pick<SubCategory, 'name' | 'nameEn'>>;
  walletMap: Map<string, Wallet>;
}

/** Number of active filter KINDS (category group counts as one),
    for the filter card heading badge. */
export function countActiveStatementFilters(filters: StatementFilters): number {
  let count = 0;
  if (filters.categoryIds.length > 0 || filters.subCategoryIds.length > 0) count += 1;
  if (filters.type !== 'all') count += 1;
  if (filters.shopName.trim().length > 0) count += 1;
  if (filters.searchText.trim().length > 0) count += 1;
  return count;
}

export function hasActiveStatementFilters(filters: StatementFilters): boolean {
  return countActiveStatementFilters(filters) > 0;
}

/**
 * Shop options derived from the scoped transactions ONLY: every
 * effective shop name on any attribution slice (the record shop
 * flows through resolveSplitShopName), folded-deduped with
 * normalizeShopName, first-seen spelling kept, alphabetical.
 * Directory shops with no records are never listed — picking one
 * could only ever yield an empty statement.
 */
export function collectStatementShopOptions(transactions: Transaction[]): string[] {
  const seen = new Map<string, string>();
  const consider = (raw: string | undefined) => {
    const name = (raw || '').trim();
    if (!name) return;
    const folded = normalizeShopName(name);
    if (!folded) return;
    if (!seen.has(folded)) seen.set(folded, name);
  };
  for (const tx of transactions) {
    // The record shop itself, plus every slice's effective shop:
    // when splits exist the attribution carries only slice shops,
    // so a record shop hidden behind row shops must still list.
    consider(tx.shopName);
    for (const slice of getSplitAttribution(tx)) {
      consider(slice.shopName);
    }
  }
  return [...seen.values()].sort((a, b) => a.localeCompare(b));
}

/**
 * The four-dimension predicate. AND across filter kinds, OR
 * within the combined category/sub-category set. Input order is
 * preserved exactly (never re-sorted) so the default filter set
 * yields a StatementData deep-equal to the pre-filter statement.
 * The search index is built by the caller only when a search
 * term is present; this function builds it lazily here, once per
 * call — callers invoke it only at PDF-button time, never per
 * render. Transfer/reconcile exclusion is NOT done here.
 */
export function applyStatementFilters(
  transactions: Transaction[],
  filters: StatementFilters,
  maps: StatementFilterSearchMaps,
): Transaction[] {
  const categorySet = new Set(filters.categoryIds);
  const subCategorySet = new Set(filters.subCategoryIds);
  const useCategory = categorySet.size > 0 || subCategorySet.size > 0;
  const useType = filters.type !== 'all';
  const wantedShop = normalizeShopName(filters.shopName);
  const useShop = wantedShop.length > 0;
  const rawQuery = filters.searchText.trim();
  const useSearch = rawQuery.length > 0;

  // The search index is built ONLY when a term is present, over
  // exactly the list being filtered — the verbatim Records
  // predicate (buildTransactionSearchIndex +
  // transactionSearchEntryMatches), same fields, no more, no less.
  // `source` is NOT in that predicate and is NOT added here.
  const searchEntries = useSearch
    ? buildTransactionSearchIndex(transactions, maps.catMap, maps.subCatMap, maps.walletMap)
    : null;
  const searchQuery = useSearch ? normalizeTransactionSearchQuery(filters.searchText) : null;
  const searchHitIds = new Set<string>();
  if (searchEntries && searchQuery) {
    for (const entry of searchEntries) {
      if (transactionSearchEntryMatches(entry, searchQuery.query, searchQuery.queryNoComma)) {
        searchHitIds.add(entry.tx.id);
      }
    }
  }

  return transactions.filter((tx) => {
    if (useCategory) {
      // Slice-level match, never the record's top-level `category`
      // field alone: a split record's second slice must be found.
      const slices = getSplitAttribution(tx);
      const categoryHit = slices.some(
        (slice) =>
          categorySet.has(slice.categoryId) ||
          (slice.subCategoryId !== undefined && subCategorySet.has(slice.subCategoryId)),
      );
      if (!categoryHit) return false;
    }
    if (useType && tx.type !== filters.type) return false;
    if (useShop) {
      // Folded-equality ONLY — no substring/similar tiers. A
      // record matches when ANY slice's effective shop folds
      // equal; shop-less records never match a shop selection.
      const shopHit = getSplitAttribution(tx).some(
        (slice) => slice.shopName !== undefined && normalizeShopName(slice.shopName) === wantedShop,
      );
      if (!shopHit) return false;
    }
    if (useSearch && !searchHitIds.has(tx.id)) return false;
    return true;
  });
}

function resolveSubCategoryLabel(
  subCategoryId: string,
  categories: Category[],
  lang: Lang,
): string {
  for (const cat of categories) {
    const sub = cat.subCategories?.find((s) => s.id === subCategoryId);
    if (sub) return `${nameOf(cat, lang)} › ${nameOf(sub, lang)}`;
  }
  return subCategoryId;
}

/**
 * Display names of the selected categories/sub-categories, in
 * label order: selected parents (categories order, then unknown
 * ids via the display-name fallback), then selected
 * sub-categories as "Parent › Sub". Shared by the filter card
 * summary and the PDF header label so both name a selection the
 * same way.
 */
export function statementFilterCategoryNames(
  filters: StatementFilters,
  categories: Category[],
  lang: Lang,
): string[] {
  const names: string[] = [];
  for (const cat of categories) {
    if (filters.categoryIds.includes(cat.id)) {
      names.push(getCategoryDisplayName(cat.id, categories, lang));
    }
  }
  for (const id of filters.categoryIds) {
    if (!categories.some((c) => c.id === id)) {
      names.push(getCategoryDisplayName(id, categories, lang));
    }
  }
  for (const subId of filters.subCategoryIds) {
    names.push(resolveSubCategoryLabel(subId, categories, lang));
  }
  return names;
}

/**
 * The third line of the statement header (.stmt-meta), built in
 * AnalyticsView at print time — StatementPrintView has no
 * categories list, so names are resolved here, like periodLabel.
 * No filters active → the "no filters" line is ALWAYS shown, so
 * a reader can tell an unfiltered statement from a lost label.
 * Fixed order: Type → Categories/Sub-categories → Shop → Search.
 */
export function buildStatementFilterLabel(
  filters: StatementFilters,
  categories: Category[],
  lang: Lang,
): string {
  if (!hasActiveStatementFilters(filters)) {
    return pick('စစ်ထုတ်မှု မရှိပါ', 'No filters applied', lang);
  }
  const parts: string[] = [];
  if (filters.type !== 'all') {
    const typeName =
      filters.type === 'income'
        ? pick('ဝင်ငွေ', 'Income', lang)
        : pick('ထွက်ငွေ', 'Expense', lang);
    parts.push(`${pick('အမျိုးအစား', 'Type', lang)}: ${typeName}`);
  }
  const categoryNames: string[] = statementFilterCategoryNames(filters, categories, lang);
  if (categoryNames.length > 0) {
    parts.push(`${pick('ကဏ္ဍများ', 'Categories', lang)}: ${categoryNames.join(', ')}`);
  }
  if (filters.shopName.trim().length > 0) {
    parts.push(`${pick('ဆိုင်', 'Shop', lang)}: ${filters.shopName.trim()}`);
  }
  if (filters.searchText.trim().length > 0) {
    parts.push(`${pick('ရှာဖွေရန်', 'Search', lang)}: "${filters.searchText}"`);
  }
  return `${pick('စစ်ထုတ်မှုများ:', 'Filters:', lang)} ${parts.join('; ')}`;
}
