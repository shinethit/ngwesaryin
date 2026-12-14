import React, { useState, useMemo, useEffect } from 'react';
import { ArrowUpDown, TrendingUp, TrendingDown, Minus, Search, Wallet as WalletIcon, Download, Filter, BarChart3, Sparkles, Check, Copy, Info, Lock, Shuffle, Tag } from 'lucide-react';
import { Category, PlanType, Transaction, Wallet } from '../types';
import { formatMMK, formatLakhs, formatDateDisplay, getCategoryDisplayName } from '../utils/formatters';
import { CategoryIcon, CategoryTile } from './CategoryIcon';
import { resolveSubCategoryIconValue } from '../utils/categoryPictures';
import { buildWalletMap, getMatchingWalletIds, isWalletMatch, isTransferTransaction, effectiveIncludeInTotals } from '../utils/walletBalance';
import { isReconcileTransaction } from '../utils/financialHealth'; // [v7.6.73] Reconcile lines are visible but never counted in the comparison stats; txA/txB construction is NOT gated (those lists also feed drill-down record lists, which keep list semantics).
import { useAuth } from '../context/AuthContext';
import { convertToMMK } from '../utils/currency';
// [v7.6.07] Split-aware category/sub-category comparisons: each slice
// counts under its own category (period totals stay whole-amount).
import { getSplitAttribution, splitAmountMatching } from '../utils/transactionSplits';
import { HeadingInfoButton, useHeadingInfo } from './HeadingInfo';
import type { Lang } from '../utils/i18n';
import { nameOf, pick, pickTpl } from '../utils/i18nText';
import { getMonthNames } from '../utils/monthLabels';

interface SpendingComparisonViewProps {
  transactions: Transaction[];
  categories: Category[];
  wallets: Wallet[];
  plan: PlanType;
  lang: Lang;
  onOpenUpgradeModal: () => void;
  // [v7.6.75 4-F6] The global wallet pick (App → AnalyticsView →
  // BudgetAnalyticsView), as the set of matching wallet ids, or
  // null when there is no pick. When set it GOVERNS the comparison
  // scope: the local wallet selector below only narrows within
  // it. Null keeps the old local-only scope exactly.
  globalWalletIds?: string[] | null;
}

// Burmese month labels
const MONTH_NAMES_MY = [
  'ဇန်နဝါရီ',
  'ဖေဖော်ဝါရီ',
  'မတ်',
  'ဧပြီ',
  'မေ',
  'ဇွန်',
  'ဇူလိုင်',
  'သြဂုတ်',
  'စက်တင်ဘာ',
  'အောက်တိုဘာ',
  'နိုဝင်ဘာ',
  'ဒီဇင်ဘာ',
];

const MONTH_NAMES_EN = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

function formatMonthLabel(yearMonthStr: string, lang: Lang): string {
  if (!yearMonthStr || !yearMonthStr.includes('-')) return yearMonthStr;
  const [y, m] = yearMonthStr.split('-');
  const monthIdx = parseInt(m, 10) - 1;
  const monthName = getMonthNames(lang)[monthIdx];
  return `${monthName} ${y}`;
}

// [v7.6.75 4-F5] Drill-down rows for one category, built from the SAME
// split attribution as the stats above (getSplitAttribution): a
// record contributes the sum of its slices under THIS category —
// not its whole amount under its primary category, and not at all
// when none of its slices belong here. Transfers and reconcile
// lines are excluded, exactly as the stats exclude them, so the
// rows foot to the category amounts they drill into. `convertAmount`
// is the stats' own MMK converter (per-slice). Rows keep input
// order; a record appears at most once per category.
export interface SpendingComparisonDrillDownRow {
  tx: Transaction;
  /** Slice amount(s) under this category, converted to MMK. */
  amount: number;
}

export function buildSpendingComparisonDrillDownRows(
  txs: Transaction[],
  categoryId: string,
  convertAmount: (t: Transaction, amount: number) => number,
): SpendingComparisonDrillDownRow[] {
  const rows: SpendingComparisonDrillDownRow[] = [];
  for (const t of txs) {
    if (isTransferTransaction(t)) continue;
    if (isReconcileTransaction(t)) continue;
    let amount = 0;
    let hasSlice = false;
    for (const slice of getSplitAttribution(t)) {
      if (slice.categoryId !== categoryId) continue;
      hasSlice = true;
      amount += convertAmount(t, slice.amount);
    }
    if (hasSlice && t.type === 'expense') rows.push({ tx: t, amount });
  }
  return rows;
}

// [v7.6.75 4-F6] The wallet-scope predicate for txA/txB. The global
// pick governs: when `globalWalletIds` is a non-null set, only
// transactions whose wallet is in it pass, and the local
// `walletFilter` then narrows WITHIN that set. With no global pick
// (null) the predicate is exactly the old local-only behaviour:
// 'all' means included wallets (unknown wallets kept), a single
// wallet means that wallet. Extracted pure so the intersection is
// unit-testable.
export function buildSpendingComparisonWalletFilter(
  globalWalletIds: string[] | null | undefined,
  walletFilter: string,
  wallets: Wallet[],
  sharedWalletScopeOverrides: Record<string, boolean>,
): (t: Transaction) => boolean {
  const walletMap = buildWalletMap(wallets);
  const globalSet = globalWalletIds ? new Set(globalWalletIds) : null;
  return (t: Transaction) => {
    if (globalSet) {
      // The global pick governs (the Reports scope: exactly the
      // picked wallets, whether or not they are "included"): the
      // gate admits the pick, and the local filter then narrows
      // within it — local 'all' IS the picked set.
      if (!globalSet.has(t.walletId)) return false;
      if (walletFilter === 'all') return true;
      const targetW = walletMap.get(walletFilter);
      if (targetW) return isWalletMatch(targetW, t.walletId);
      return t.walletId === walletFilter;
    }
    if (walletFilter === 'all') {
      const w = walletMap.get(t.walletId);
      if (!w) return true;
      return effectiveIncludeInTotals(w, sharedWalletScopeOverrides);
    }
    const targetW = walletMap.get(walletFilter);
    if (targetW) return isWalletMatch(targetW, t.walletId);
    return t.walletId === walletFilter;
  };
}

export const SpendingComparisonView: React.FC<SpendingComparisonViewProps> = ({
  transactions,
  categories,
  wallets,
  plan,
  lang,
  onOpenUpgradeModal,
  globalWalletIds = null,
}) => {
  // Helper dates
  // [v7.5.55 D1] Build YYYY-MM / YYYY-MM-DD from LOCAL getFullYear() /
  // getMonth() / getDate() — toISOString() is UTC, so on 2026-11-03 the
  // "previous month" came out as 2026-09 instead of 2026-10 (Myanmar +06:30).
  const toMonthStr = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  const today = new Date();
  const currentMonthStr = toMonthStr(today); // YYYY-MM
  const prevMonthDate = new Date(today.getFullYear(), today.getMonth() - 1, 1);
  const prevMonthStr = toMonthStr(prevMonthDate);

  // Default dates for custom range (last 30 days vs prior 30 days)
  const dToday = new Date(today);
  const d30DaysAgo = new Date(today);
  d30DaysAgo.setDate(dToday.getDate() - 29);
  const d31DaysAgo = new Date(today);
  d31DaysAgo.setDate(dToday.getDate() - 30);
  const d60DaysAgo = new Date(today);
  d60DaysAgo.setDate(dToday.getDate() - 59);

  const toDateInput = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

  // State
  const [periodType, setPeriodType] = useState<'monthly' | 'custom_range'>('monthly');
  // [v7.6.64] Heading explanation behind an info icon.
  const comparisonInfo = useHeadingInfo();

  // Month selectors
  const [monthA, setMonthA] = useState<string>(currentMonthStr);
  const [monthB, setMonthB] = useState<string>(prevMonthStr);

  // Custom range selectors
  const [startA, setStartA] = useState<string>(toDateInput(d30DaysAgo));
  const [endA, setEndA] = useState<string>(toDateInput(dToday));
  const [startB, setStartB] = useState<string>(toDateInput(d60DaysAgo));
  const [endB, setEndB] = useState<string>(toDateInput(d31DaysAgo));

  // Filters & Sorting
  const [comparisonLevel, setComparisonLevel] = useState<'category' | 'subcategory'>('category');
  const [walletFilter, setWalletFilter] = useState<string>('all');
  const [searchCategory, setSearchCategory] = useState<string>('');
  const [sortBy, setSortBy] = useState<'amountA' | 'amountB' | 'diff' | 'percent_increase' | 'percent_decrease' | 'name'>('amountA');
  const [expandedCatId, setExpandedCatId] = useState<string | null>(null);
  const [isCopied, setIsCopied] = useState(false);

  // Category mapping
  const categoryMap = useMemo(() => {
    return new Map(categories.map((c) => [c.id, c]));
  }, [categories]);

  // Stable random 2 category IDs for Free Plan
  // [v7.5.55 D26] The pool is EXPENSE categories only. The old fallback was
  // ALL categories, so when transactions were still empty at mount the pool
  // could contain income categories like cat_salary.
  const [randomFreeCatIds, setRandomFreeCatIds] = useState<string[]>(() => {
    const activeExpenseCatIds = Array.from(
      new Set(transactions.filter((t) => t.type === 'expense' && !isReconcileTransaction(t)).flatMap((t) => getSplitAttribution(t).map((a) => a.categoryId)))
    );
    const expenseCatIds = categories.filter((c) => c.type === 'expense').map((c) => c.id);
    const pool = activeExpenseCatIds.length >= 2 ? activeExpenseCatIds : expenseCatIds;
    const shuffled = [...pool].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, 2);
  });

  // The expense-only pool, recomputed when transactions/categories arrive.
  const expenseCategoryPool = useMemo(() => {
    const activeExpenseCatIds = Array.from(
      new Set(transactions.filter((t) => t.type === 'expense' && !isReconcileTransaction(t)).flatMap((t) => getSplitAttribution(t).map((a) => a.categoryId)))
    );
    const expenseCatIds = categories.filter((c) => c.type === 'expense').map((c) => c.id);
    if (activeExpenseCatIds.length >= 2) return activeExpenseCatIds;
    return expenseCatIds.length >= 2 ? expenseCatIds : activeExpenseCatIds;
  }, [transactions, categories]);

  // Re-draw the random 2 once transactions first become non-empty (the old
  // effect never re-drew once 2 ids existed, so a mount-time fallback draw
  // from an empty transaction list stuck forever) and whenever the current
  // ids fall outside the expense pool.
  useEffect(() => {
    if (expenseCategoryPool.length < 2) return;
    const poolSet = new Set(expenseCategoryPool);
    const allInPool =
      randomFreeCatIds.length === 2 && randomFreeCatIds.every((id) => poolSet.has(id));
    if (!allInPool) {
      const shuffled = [...expenseCategoryPool].sort(() => 0.5 - Math.random());
      setRandomFreeCatIds(shuffled.slice(0, 2));
    }
  }, [expenseCategoryPool, randomFreeCatIds]);

  const handleShuffleRandomCats = () => {
    if (plan === 'premium') return;
    const shuffled = [...expenseCategoryPool].sort(() => 0.5 - Math.random());
    setRandomFreeCatIds(shuffled.slice(0, 2));
  };

  // Swap periods button
  const handleSwapPeriods = () => {
    if (plan !== 'premium') {
      onOpenUpgradeModal();
      return;
    }
    if (periodType === 'monthly') {
      const temp = monthA;
      setMonthA(monthB);
      setMonthB(temp);
    } else {
      const tempS = startA;
      const tempE = endA;
      setStartA(startB);
      setEndA(endB);
      setStartB(tempS);
      setEndB(tempE);
    }
  };

  // Preset Handlers
  const handleApplyPreset = (preset: 'this_vs_last_month' | 'last_month_vs_two_ago' | 'last_30_vs_prior_30' | 'half_month') => {
    if (plan !== 'premium') {
      onOpenUpgradeModal();
      return;
    }
    if (preset === 'this_vs_last_month') {
      setPeriodType('monthly');
      setMonthA(currentMonthStr);
      setMonthB(prevMonthStr);
    } else if (preset === 'last_month_vs_two_ago') {
      setPeriodType('monthly');
      const twoAgoDate = new Date(today.getFullYear(), today.getMonth() - 2, 1);
      const twoAgoStr = toMonthStr(twoAgoDate);
      setMonthA(prevMonthStr);
      setMonthB(twoAgoStr);
    } else if (preset === 'last_30_vs_prior_30') {
      setPeriodType('custom_range');
      setStartA(toDateInput(d30DaysAgo));
      setEndA(toDateInput(dToday));
      setStartB(toDateInput(d60DaysAgo));
      setEndB(toDateInput(d31DaysAgo));
    } else if (preset === 'half_month') {
      setPeriodType('custom_range');
      const curYear = today.getFullYear();
      const curMonth = String(today.getMonth() + 1).padStart(2, '0');
      setStartA(`${curYear}-${curMonth}-16`);
      setEndA(toDateInput(dToday));
      setStartB(`${curYear}-${curMonth}-01`);
      setEndB(`${curYear}-${curMonth}-15`);
    }
  };

  // Enforce Free plan single-month baseline: This month vs Last month
  const effectivePeriodType = plan !== 'premium' ? 'monthly' : periodType;
  const effectiveMonthA = plan !== 'premium' ? currentMonthStr : monthA;
  const effectiveMonthB = plan !== 'premium' ? prevMonthStr : monthB;

  const walletMap = useMemo(() => buildWalletMap(wallets), [wallets]);

  // [v7.5.68] Per-viewer shared-wallet scope overrides.
  const { sharedWalletScopeOverrides } = useAuth();

  // [v7.5.60 E15/S-75] Convert every amount to MMK via its wallet —
  // raw sums mixed foreign-currency amounts with MMK. Shared by
  // the stats memo and the drill-down rows (4-F5) so both use the
  // same converter for the same slice.
  const convertTxAmount = useMemo(() => {
    return (t: Transaction, amount: number = t.amount) => {
      const w = walletMap.get(t.walletId) || wallets.find((wall) => isWalletMatch(wall, t.walletId));
      return convertToMMK(amount, w?.currency, w?.exchangeRate);
    };
  }, [walletMap, wallets]);

  // [v7.6.75 4-F6] Wallets the local selector may offer: with a
  // global pick, only the picked wallets (the pick governs); the
  // selector then narrows within the pick. A local single-wallet
  // choice left outside a new pick resets to the picked scope.
  const visibleWallets = useMemo(() => {
    if (!globalWalletIds) return wallets;
    const picked = new Set(globalWalletIds);
    return wallets.filter((w) => {
      const ids = getMatchingWalletIds([w]);
      for (const id of ids) if (picked.has(id)) return true;
      return false;
    });
  }, [wallets, globalWalletIds]);

  useEffect(() => {
    if (!globalWalletIds || walletFilter === 'all') return;
    const stillVisible = visibleWallets.some((w) => isWalletMatch(w, walletFilter));
    if (!stillVisible) setWalletFilter('all');
  }, [globalWalletIds, visibleWallets, walletFilter]);

  // Filter transactions based on periods
  const {
    txA,
    txB,
    labelA,
    labelB,
  } = useMemo(() => {
    let tA: Transaction[] = [];
    let tB: Transaction[] = [];
    let lA = '';
    let lB = '';

    // [v7.6.75 4-F6] Scope predicate: the global pick governs (see
    // buildSpendingComparisonWalletFilter); the local filter only
    // narrows within it. With no pick this is the old local-only
    // behaviour unchanged.
    const filterWallet = buildSpendingComparisonWalletFilter(
      globalWalletIds,
      walletFilter,
      wallets,
      sharedWalletScopeOverrides,
    );

    if (effectivePeriodType === 'monthly') {
      lA = formatMonthLabel(effectiveMonthA, lang);
      lB = formatMonthLabel(effectiveMonthB, lang);

      tA = transactions.filter((t) => {
        if (!t.date.startsWith(effectiveMonthA)) return false;
        return filterWallet(t);
      });

      tB = transactions.filter((t) => {
        if (!t.date.startsWith(effectiveMonthB)) return false;
        return filterWallet(t);
      });
    } else {
      lA = `${formatDateDisplay(startA)} - ${formatDateDisplay(endA)}`;
      lB = `${formatDateDisplay(startB)} - ${formatDateDisplay(endB)}`;

      tA = transactions.filter((t) => {
        if (t.date < startA || t.date > endA) return false;
        return filterWallet(t);
      });

      tB = transactions.filter((t) => {
        if (t.date < startB || t.date > endB) return false;
        return filterWallet(t);
      });
    }

    return { txA: tA, txB: tB, labelA: lA, labelB: lB };
  }, [effectivePeriodType, effectiveMonthA, effectiveMonthB, startA, endA, startB, endB, walletFilter, transactions, lang, wallets, globalWalletIds, sharedWalletScopeOverrides]);

  // Financial aggregates for Period A and Period B
  const stats = useMemo(() => {
    const convertTx = convertTxAmount;
    let incomeA = 0;
    let expenseA = 0;
    const catExpensesA: Record<string, number> = {};

    txA.forEach((t) => {
      if (isTransferTransaction(t)) return;
      if (isReconcileTransaction(t)) return; // [v7.6.73] Reconcile lines are visible but never counted.
      const amt = convertTx(t);
      if (t.type === 'income') {
        incomeA += amt;
      } else if (t.type === 'expense') {
        expenseA += amt;
        getSplitAttribution(t).forEach((slice) => {
          catExpensesA[slice.categoryId] = (catExpensesA[slice.categoryId] || 0) + convertTx(t, slice.amount);
        });
      }
    });

    let incomeB = 0;
    let expenseB = 0;
    const catExpensesB: Record<string, number> = {};

    txB.forEach((t) => {
      if (isTransferTransaction(t)) return;
      if (isReconcileTransaction(t)) return; // [v7.6.73] Reconcile lines are visible but never counted.
      const amt = convertTx(t);
      if (t.type === 'income') {
        incomeB += amt;
      } else if (t.type === 'expense') {
        expenseB += amt;
        getSplitAttribution(t).forEach((slice) => {
          catExpensesB[slice.categoryId] = (catExpensesB[slice.categoryId] || 0) + convertTx(t, slice.amount);
        });
      }
    });

    const netA = incomeA - expenseA;
    const netB = incomeB - expenseB;

    const diffExpense = expenseA - expenseB;
    const percentDiffExpense =
      expenseB > 0
        ? Math.round(((expenseA - expenseB) / expenseB) * 1000) / 10
        : expenseA > 0
        ? 100
        : 0;

    const diffIncome = incomeA - incomeB;
    const percentDiffIncome =
      incomeB > 0
        ? Math.round(((incomeA - incomeB) / incomeB) * 1000) / 10
        : incomeA > 0
        ? 100
        : 0;

    // All unique expense category IDs that appeared in either period
    const allCatIds = Array.from(
      new Set([...Object.keys(catExpensesA), ...Object.keys(catExpensesB)])
    );

    const categoryComparisons = allCatIds.map((catId) => {
      const amtA = catExpensesA[catId] || 0;
      const amtB = catExpensesB[catId] || 0;
      const diff = amtA - amtB;
      // [v7.5.55 D15] Baseline 0 with current spending is a NEW category —
      // "New", not a meaningless +100% whatever the amount.
      const isNew = amtB === 0 && amtA > 0;
      const pctChange =
        amtB > 0
          ? Math.round(((amtA - amtB) / amtB) * 1000) / 10
          : amtA > 0
          ? 100
          : 0;

      const pctOfTotalA = expenseA > 0 ? Math.round((amtA / expenseA) * 100) : 0;
      const pctOfTotalB = expenseB > 0 ? Math.round((amtB / expenseB) * 100) : 0;

      return {
        categoryId: catId,
        category: categoryMap.get(catId),
        amountA: amtA,
        amountB: amtB,
        diff,
        pctChange,
        isNew,
        pctOfTotalA,
        pctOfTotalB,
      };
    });

    // Sub-Category Expenses Map
    const subExpensesA: Record<string, { catId: string; subId: string; name: string; amount: number }> = {};
    const subExpensesB: Record<string, { catId: string; subId: string; name: string; amount: number }> = {};

    txA.forEach((t) => {
      if (isTransferTransaction(t) || isReconcileTransaction(t) || t.type !== 'expense') return; // [v7.6.73] Reconcile lines are visible but never counted.
      // [v7.6.07] Split-aware: each slice under its own category /
      // sub-category (a slice without a sub-category is 'general').
      getSplitAttribution(t).forEach((slice) => {
        const subId = slice.subCategoryId || 'general';
        const key = `${slice.categoryId}:::${subId}`;
        const cat = categoryMap.get(slice.categoryId);
        const subObj = cat?.subCategories?.find((s) => s.id === subId);
        const subName = subObj
          ? (nameOf(subObj, lang))
          : slice.subCategoryId
          ? t.note || 'General'
          : (pick('အထွေထွေ', 'General', lang));

        if (!subExpensesA[key]) {
          subExpensesA[key] = { catId: slice.categoryId, subId, name: subName, amount: 0 };
        }
        subExpensesA[key].amount += convertTx(t, slice.amount);
      });
    });

    txB.forEach((t) => {
      if (isTransferTransaction(t) || isReconcileTransaction(t) || t.type !== 'expense') return; // [v7.6.73] Reconcile lines are visible but never counted.
      getSplitAttribution(t).forEach((slice) => {
        const subId = slice.subCategoryId || 'general';
        const key = `${slice.categoryId}:::${subId}`;
        const cat = categoryMap.get(slice.categoryId);
        const subObj = cat?.subCategories?.find((s) => s.id === subId);
        const subName = subObj
          ? (nameOf(subObj, lang))
          : slice.subCategoryId
          ? t.note || 'General'
          : (pick('အထွေထွေ', 'General', lang));

        if (!subExpensesB[key]) {
          subExpensesB[key] = { catId: slice.categoryId, subId, name: subName, amount: 0 };
        }
        subExpensesB[key].amount += convertTx(t, slice.amount);
      });
    });

    const allSubKeys = Array.from(new Set([...Object.keys(subExpensesA), ...Object.keys(subExpensesB)]));
    const subCategoryComparisons = allSubKeys.map((key) => {
      const [catId, subId] = key.split(':::');
      const itemA = subExpensesA[key];
      const itemB = subExpensesB[key];
      const amtA = itemA?.amount || 0;
      const amtB = itemB?.amount || 0;
      const diff = amtA - amtB;
      // [v7.5.55 D15] New sub-category (baseline 0, current > 0).
      const isNew = amtB === 0 && amtA > 0;
      const pctChange =
        amtB > 0
          ? Math.round(((amtA - amtB) / amtB) * 1000) / 10
          : amtA > 0
          ? 100
          : 0;

      const subName = itemA?.name || itemB?.name || (subId === 'general' ? (pick('အထွေထွေ', 'General', lang)) : subId);
      const cat = categoryMap.get(catId);

      return {
        key,
        categoryId: catId,
        subCategoryId: subId,
        name: subName,
        category: cat,
        amountA: amtA,
        amountB: amtB,
        diff,
        pctChange,
        isNew,
        pctOfTotalA: expenseA > 0 ? Math.round((amtA / expenseA) * 100) : 0,
        pctOfTotalB: expenseB > 0 ? Math.round((amtB / expenseB) * 100) : 0,
      };
    });

    // Subcategory mapped by Category ID for drill-down views
    const subCategoryByCatMap = new Map<string, typeof subCategoryComparisons>();
    subCategoryComparisons.forEach((sub) => {
      if (!subCategoryByCatMap.has(sub.categoryId)) {
        subCategoryByCatMap.set(sub.categoryId, []);
      }
      subCategoryByCatMap.get(sub.categoryId)!.push(sub);
    });

    // Find highest increase and highest decrease
    const sortedByDiff = [...categoryComparisons].sort((a, b) => b.diff - a.diff);
    const highestIncreaseCat = sortedByDiff.find((c) => c.diff > 0);
    const highestSavingsCat = [...categoryComparisons].sort((a, b) => a.diff - b.diff).find((c) => c.diff < 0);

    return {
      incomeA,
      incomeB,
      expenseA,
      expenseB,
      netA,
      netB,
      diffExpense,
      percentDiffExpense,
      diffIncome,
      percentDiffIncome,
      categoryComparisons,
      subCategoryComparisons,
      subCategoryByCatMap,
      highestIncreaseCat,
      highestSavingsCat,
    };
  }, [txA, txB, categoryMap, lang, convertTxAmount]);

  // All unique comparisons computed from transactions
  // When plan !== 'premium', only the 2 random categories are exposed
  const displayedCategoryComparisons = useMemo(() => {
    if (plan !== 'premium') {
      const existingMap = new Map(stats.categoryComparisons.map((c) => [c.categoryId, c]));
      const list = randomFreeCatIds.map((id) => {
        if (existingMap.has(id)) {
          return existingMap.get(id)!;
        }
        const cat = categoryMap.get(id);
        return {
          categoryId: id,
          category: cat,
          amountA: 0,
          amountB: 0,
          diff: 0,
          pctChange: 0,
          isNew: false,
          pctOfTotalA: 0,
          pctOfTotalB: 0,
        };
      });
      return list.slice(0, 2);
    }
    return stats.categoryComparisons;
  }, [plan, stats.categoryComparisons, randomFreeCatIds, categoryMap]);

  const totalCategoriesCount = useMemo(() => {
    // [v7.5.60 E17/N-34] Count ONLY categories with data in these two
    // periods — counting every configured expense category overstated
    // the hidden count (e.g. "8 hidden" when only 1 had data).
    return stats.categoryComparisons.length;
  }, [stats.categoryComparisons.length]);

  const hiddenCategoriesCount = useMemo(() => {
    if (plan === 'premium') return 0;
    return Math.max(0, totalCategoriesCount - displayedCategoryComparisons.length);
  }, [plan, totalCategoriesCount, displayedCategoryComparisons.length]);

  // Active highlights (for Free, reflects the random 2 categories)
  const activeHighlights = useMemo(() => {
    if (plan !== 'premium') {
      const sortedByDiff = [...displayedCategoryComparisons].sort((a, b) => b.diff - a.diff);
      return {
        highestIncreaseCat: sortedByDiff.find((c) => c.diff > 0),
        highestSavingsCat: [...displayedCategoryComparisons].sort((a, b) => a.diff - b.diff).find((c) => c.diff < 0),
      };
    }
    return {
      highestIncreaseCat: stats.highestIncreaseCat,
      highestSavingsCat: stats.highestSavingsCat,
    };
  }, [plan, displayedCategoryComparisons, stats.highestIncreaseCat, stats.highestSavingsCat]);

  // Filter and sort category comparisons
  const filteredCategoryList = useMemo(() => {
    let list = displayedCategoryComparisons;

    // Search filter (only active in Premium)
    if (searchCategory.trim() && plan === 'premium') {
      const q = searchCategory.toLowerCase();
      list = list.filter((c) => {
        const nameMy = c.category?.name?.toLowerCase() || '';
        const nameEn = c.category?.nameEn?.toLowerCase() || '';
        // [v7.6.75 4-F8] Debt pseudo-categories have no Category
        // entry, so their display names (both languages) must be
        // searchable too, or the row is unfindable by name.
        const displayMy = getCategoryDisplayName(c.categoryId, categories, 'my').toLowerCase();
        const displayEn = getCategoryDisplayName(c.categoryId, categories, 'en').toLowerCase();
        return nameMy.includes(q) || nameEn.includes(q) || displayMy.includes(q) || displayEn.includes(q);
      });
    }

    // Sorting
    list = [...list].sort((a, b) => {
      if (sortBy === 'amountA') return b.amountA - a.amountA;
      if (sortBy === 'amountB') return b.amountB - a.amountB;
      if (sortBy === 'diff') return Math.abs(b.diff) - Math.abs(a.diff);
      if (sortBy === 'percent_increase') return b.pctChange - a.pctChange;
      if (sortBy === 'percent_decrease') return a.pctChange - b.pctChange;
      if (sortBy === 'name') {
        // [v7.6.75 4-F8] Sort by the display name so debt
        // pseudo-categories (no Category entry) sort by their
        // label instead of an empty string.
        const nameA = getCategoryDisplayName(a.categoryId, categories, lang);
        const nameB = getCategoryDisplayName(b.categoryId, categories, lang);
        return nameA.localeCompare(nameB);
      }
      return 0;
    });

    return list;
  }, [displayedCategoryComparisons, searchCategory, sortBy, plan]);

  // SubCategory comparisons displayed according to plan & filters
  const displayedSubCategoryComparisons = useMemo(() => {
    if (plan !== 'premium') {
      // Return subcategories belonging to the 2 random free categories
      const setCats = new Set(randomFreeCatIds);
      return stats.subCategoryComparisons.filter((s) => setCats.has(s.categoryId)).slice(0, 4);
    }
    return stats.subCategoryComparisons;
  }, [plan, stats.subCategoryComparisons, randomFreeCatIds]);

  const filteredSubCategoryList = useMemo(() => {
    let list = displayedSubCategoryComparisons;

    if (searchCategory.trim() && plan === 'premium') {
      const q = searchCategory.toLowerCase();
      list = list.filter((s) => {
        const nameSub = s.name.toLowerCase();
        const nameCatMy = s.category?.name?.toLowerCase() || '';
        const nameCatEn = s.category?.nameEn?.toLowerCase() || '';
        // [v7.6.75 4-F8] Debt pseudo-categories have no Category
        // entry — include their display names (both languages).
        const displayCatMy = getCategoryDisplayName(s.categoryId, categories, 'my').toLowerCase();
        const displayCatEn = getCategoryDisplayName(s.categoryId, categories, 'en').toLowerCase();
        return nameSub.includes(q) || nameCatMy.includes(q) || nameCatEn.includes(q) || displayCatMy.includes(q) || displayCatEn.includes(q);
      });
    }

    list = [...list].sort((a, b) => {
      if (sortBy === 'amountA') return b.amountA - a.amountA;
      if (sortBy === 'amountB') return b.amountB - a.amountB;
      if (sortBy === 'diff') return Math.abs(b.diff) - Math.abs(a.diff);
      if (sortBy === 'percent_increase') return b.pctChange - a.pctChange;
      if (sortBy === 'percent_decrease') return a.pctChange - b.pctChange;
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      return 0;
    });

    return list;
  }, [displayedSubCategoryComparisons, searchCategory, sortBy, plan]);

  // [v7.5.55 D14] Chart shows the TOP 8 categories by amount (was the
  // first 8 in arbitrary first-seen order, with no note).
  const chartCategoryComparisons = useMemo(() => {
    const sorted = [...displayedCategoryComparisons].sort(
      (a, b) => Math.max(b.amountA, b.amountB) - Math.max(a.amountA, a.amountB)
    );
    return sorted.slice(0, 8);
  }, [displayedCategoryComparisons]);

  // Maximum amount in comparison for bar width scaling
  const maxBarAmount = useMemo(() => {
    let max = 1;
    const currentList = comparisonLevel === 'category' ? displayedCategoryComparisons : displayedSubCategoryComparisons;
    currentList.forEach((c) => {
      if (c.amountA > max) max = c.amountA;
      if (c.amountB > max) max = c.amountB;
    });
    return max;
  }, [comparisonLevel, displayedCategoryComparisons, displayedSubCategoryComparisons]);

  // [v7.5.55 D16] Period validation: same month for A and B, or a start
  // date after its end date, warns instead of silently showing empty or
  // all-time totals. (Clearing a month/date input keeps the previous valid
  // value — see the onChange guards above — so startsWith('') can never
  // silently match everything.)
  const periodWarning = useMemo(() => {
    if (effectivePeriodType === 'monthly') {
      if (effectiveMonthA && effectiveMonthB && effectiveMonthA === effectiveMonthB) {
        return pick('ကာလ (က) နှင့် (ခ) သည် တူညီနေပါသည် — ကွာခြားချက် အားလုံး ၀ ဖြစ်ပါမည်', 'Period A and Period B are the same month — all differences will be zero', lang);
      }
      return null;
    }
    if (startA && endA && startA > endA) {
      return pick('ကာလ (က) ၏ စတင်ရက်သည် ပြီးဆုံးရက်ထက် နောက်ကျနေပါသည်', 'Period A start date is after its end date', lang);
    }
    if (startB && endB && startB > endB) {
      return pick('ကာလ (ခ) ၏ စတင်ရက်သည် ပြီးဆုံးရက်ထက် နောက်ကျနေပါသည်', 'Period B start date is after its end date', lang);
    }
    return null;
  }, [effectivePeriodType, effectiveMonthA, effectiveMonthB, startA, endA, startB, endB, lang]);

  // Export or copy summary
  // [v7.5.55 D9] Copy Summary is Premium-only (like CSV) and its highlights
  // come from the DISPLAYED categories (activeHighlights — the Free random 2
  // for non-premium), never from all-category stats.
  const handleCopySummary = () => {
    if (plan !== 'premium') {
      onOpenUpgradeModal();
      return;
    }
    const text = [
      `📊 ${pick('ကာလအလိုက် သုံးစွဲမှု နှိုင်းယှဉ်ချက် အကျဉ်းချုပ်', 'Spending Comparison Summary', lang)}`,
      `━━━━━━━━━━━━━━━━━━━━━━━━━━━`,
      `🔹 ${pick('ကာလ (က)', 'Period A', lang)}: ${labelA}`,
      `   - ${pick('စုစုပေါင်း ထွက်ငွေ', 'Total Expense', lang)}: ${formatLakhs(stats.expenseA, lang)}`,
      `   - ${pick('စုစုပေါင်း ဝင်ငွေ', 'Total Income', lang)}: ${formatLakhs(stats.incomeA, lang)}`,
      `   - ${pick('လက်ကျန်ငွေ', 'Net Savings', lang)}: ${formatLakhs(stats.netA, lang)}`,
      ``,
      `🔸 ${pick('ကာလ (ခ)', 'Period B', lang)}: ${labelB}`,
      `   - ${pick('စုစုပေါင်း ထွက်ငွေ', 'Total Expense', lang)}: ${formatLakhs(stats.expenseB, lang)}`,
      `   - ${pick('စုစုပေါင်း ဝင်ငွေ', 'Total Income', lang)}: ${formatLakhs(stats.incomeB, lang)}`,
      `   - ${pick('လက်ကျန်ငွေ', 'Net Savings', lang)}: ${formatLakhs(stats.netB, lang)}`,
      ``,
      `📈 ${pick('အသုံးစရိတ် ကွာခြားချက်', 'Expense Difference', lang)}: ${
        stats.diffExpense >= 0 ? '+' : ''
      }${formatLakhs(stats.diffExpense, lang)} (${stats.percentDiffExpense >= 0 ? '+' : ''}${
        stats.percentDiffExpense
      }%)`,
      activeHighlights.highestIncreaseCat
        ? `⚠️ ${pick('အများဆုံး တိုးလာသော ကဏ္ဍ', 'Highest Increase', lang)}: ${
            // [v7.6.75 4-F8] Debt pseudo-categories have no Category
            // entry — the old name lookup rendered blank.
            getCategoryDisplayName(activeHighlights.highestIncreaseCat.categoryId, categories, lang)
          } (+${formatLakhs(activeHighlights.highestIncreaseCat.diff, lang)})`
        : '',
      activeHighlights.highestSavingsCat
        ? `✅ ${pick('အများဆုံး လျော့ချနိုင်သော ကဏ္ဍ', 'Highest Savings', lang)}: ${
            getCategoryDisplayName(activeHighlights.highestSavingsCat.categoryId, categories, lang)
          } (${formatLakhs(activeHighlights.highestSavingsCat.diff, lang)})`
        : '',
    ]
      .filter(Boolean)
      .join('\n');

    navigator.clipboard.writeText(text);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2500);
  };

  const handleExportCSV = () => {
    // [v7.5.55] CSV export is Premium-only (plan !== 'premium' is blocked;
    // the button itself is hidden for non-premium below).
    if (plan !== 'premium') {
      onOpenUpgradeModal();
      return;
    }

    const headers = [
      'Category ID',
      'Category Name',
      `Period A Amount (${labelA})`,
      `Period B Amount (${labelB})`,
      'Difference (MMK)',
      'Change (%)',
    ];

    const rows = stats.categoryComparisons.map((c) => [
      c.categoryId,
      // [v7.6.75 4-F8] Readable name, never the raw id: debt
      // pseudo-categories have no Category entry, so the old
      // name-or-id fallback printed the id.
      `"${getCategoryDisplayName(c.categoryId, categories, lang)}"`,
      c.amountA,
      c.amountB,
      c.diff,
      `${c.pctChange}%`,
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,\uFEFF' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute(
      'download',
      `spending_comparison_${periodType}_${Date.now()}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-3">
      {/* Control Panel: Mode Selector, Date Picker, and Wallet Filter */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs p-3.5 sm:p-4">
        {/* Free Plan Restrictive Notice Banner */}
        {plan !== 'premium' && (
          <div className="mb-2.5 bg-amber-50/90 border border-amber-200 rounded-2xl p-3.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
            <div className="flex items-start sm:items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
                <Lock className="w-4 h-4" />
              </div>
              <div>
                <div className="flex items-center gap-2 font-bold text-amber-950">
                  <span>{plan === 'guest' ? pick('Guest ကန့်သတ်ချက်', 'Guest Constraints', lang) : pick('Free Plan ကန့်သတ်ချက်', 'Free Plan Constraints', lang)}</span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-200/80 text-amber-900">
                    {pick('၁ လစာ + Random ၂ ခုသာ', '1 Month + 2 Random Categories', lang)}
                  </span>
                </div>
                <p className="text-amber-900/90 mt-0.5 text-[11px] sm:text-xs">
                  {pick('Free အဆင့်တွင် လတ်တလော ၁ လစာ (ယခုလ vs ပြီးခဲ့သည့်လ) ကိုသာ ပုံသေ နှိုင်းယှဉ်နိုင်ပြီး Random ကဏ္ဍ ၂ ခုသာ ပြသပေးထားပါသည် (စိတ်ကြိုက် ရွေးချယ်ခွင့် မရှိပါ)', 'Fixed to 1-month comparison (This month vs Last month) showing 2 random categories only (selection locked).', lang)}
                </p>
              </div>
            </div>
            <button
              onClick={onOpenUpgradeModal}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl font-bold text-xs text-white bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 shadow-2xs shrink-0 active:scale-95 transition-all"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{pick('စိတ်ကြိုက်နှိုင်းယှဉ်ရန် Premium', 'Upgrade to Premium', lang)}</span>
            </button>
          </div>
        )}

        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 pb-2.5 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center">
                <ArrowUpDown className="w-4 h-4" />
              </div>
              <h2 className="text-lg sm:text-xl font-bold text-slate-900">
                {pick('လစဉ်/ကာလအလိုက် သုံးစွဲမှု နှိုင်းယှဉ်ချက်', 'Spending Period Comparison', lang)}
              </h2>
              {/* [v7.6.64] Heading explanation behind an info icon. */}
              <HeadingInfoButton info={comparisonInfo} lang={lang} />
            </div>
            {comparisonInfo.open && (
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              {pick('ပြီးခဲ့သည့်လနှင့် ယခုလ သို့မဟုတ် စိတ်ကြိုက် သတ်မှတ်ထားသော ကာလနှစ်ခုကြား ကဏ္ဍအလိုက် အသုံးစရိတ် ကွာခြားချက်များကို စိစစ်ပါ', 'Compare expenses across any two months or custom date ranges by category', lang)}
            </p>
            )}
          </div>

          {/* Quick Preset Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-500 hidden sm:inline">
              {pick('အမြန်ရွေးချယ်ရန်:', 'Presets:', lang)}
            </span>
            <button
              id="preset-this-last-month"
              onClick={() => handleApplyPreset('this_vs_last_month')}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                effectivePeriodType === 'monthly' && effectiveMonthA === currentMonthStr && effectiveMonthB === prevMonthStr
                  ? 'bg-slate-900 text-white shadow-xs font-bold'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {pick('ယခုလ vs ပြီးခဲ့သည့်လ', 'This vs Last Month', lang)}
            </button>
            <button
              id="preset-last-month-two-ago"
              onClick={() => handleApplyPreset('last_month_vs_two_ago')}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                plan !== 'premium'
                  ? 'bg-slate-100 text-slate-400 cursor-pointer hover:bg-amber-50 hover:text-amber-800'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
              title={plan !== 'premium' ? 'Premium required' : undefined}
            >
              {plan !== 'premium' && <Lock className="w-3 h-3 text-amber-500" />}
              <span>{pick('လွန်ခဲ့သော ၂ လ vs ၃ လ', '2 Mo vs 3 Mo Ago', lang)}</span>
            </button>
            <button
              id="preset-last-30-days"
              onClick={() => handleApplyPreset('last_30_vs_prior_30')}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                plan !== 'premium'
                  ? 'bg-slate-100 text-slate-400 cursor-pointer hover:bg-amber-50 hover:text-amber-800'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
              title={plan !== 'premium' ? 'Premium required' : undefined}
            >
              {plan !== 'premium' && <Lock className="w-3 h-3 text-amber-500" />}
              <span>{pick('ရက် ၃၀ vs ယခင် ရက် ၃၀', 'Last 30 vs Prior 30d', lang)}</span>
            </button>
          </div>
        </div>

        {/* Date Selector Row */}
        <div className="mt-5 grid grid-cols-1 md:grid-cols-12 lg:grid-cols-1 xl:grid-cols-12 gap-3 items-center">
          {/* Mode Switch: Month vs Custom Range */}
          <div className="md:col-span-3 lg:col-span-1 xl:col-span-3">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              {pick('နှိုင်းယှဉ်မှု ပုံစံ', 'Comparison Type', lang)}
            </label>
            <div className="flex rounded-xl bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setPeriodType('monthly')}
                className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all ${
                  effectivePeriodType === 'monthly'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {pick('လအလိုက်', 'Monthly', lang)}
              </button>
              <button
                type="button"
                onClick={() => {
                  if (plan !== 'premium') {
                    onOpenUpgradeModal();
                  } else {
                    setPeriodType('custom_range');
                  }
                }}
                className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all inline-flex items-center justify-center gap-1 ${
                  effectivePeriodType === 'custom_range'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <span>{pick('စိတ်ကြိုက် ရက်စွဲ', 'Custom Dates', lang)}</span>
                {plan !== 'premium' && <Lock className="w-3 h-3 text-amber-500" />}
              </button>
            </div>
          </div>

          {/* Period A Selection */}
          <div className="md:col-span-4 lg:col-span-1 xl:col-span-4 bg-emerald-50/50 border border-emerald-200/80 rounded-2xl p-3">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-bold text-emerald-800 flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" />
                {pick('ကာလ (က) [ယခု အခြေအနေ]', 'Period A [Current]', lang)}
              </span>
              <span className="text-[10px] text-emerald-700 font-semibold truncate max-w-[150px] flex items-center gap-1">
                {plan !== 'premium' && <Lock className="w-2.5 h-2.5 text-emerald-600 shrink-0" />}
                <span>{labelA}</span>
              </span>
            </div>
            {effectivePeriodType === 'monthly' ? (
              <div className="relative">
                <input
                  type="month"
                  id="select-month-a"
                  value={effectiveMonthA}
                  disabled={plan !== 'premium'}
                  onChange={(e) => { if (e.target.value) setMonthA(e.target.value); }}
                  className={`w-full text-xs font-bold px-3 py-1.5 bg-white border border-emerald-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-violet-500 ${
                    plan !== 'premium' ? 'opacity-80 bg-slate-50 cursor-not-allowed' : ''
                  }`}
                />
                {plan !== 'premium' && (
                  <button
                    type="button"
                    onClick={onOpenUpgradeModal}
                    title={pick('ရက်စွဲရွေးချယ်ရန် Premium လိုအပ်ပါသည်', 'Upgrade to change date', lang)}
                    className="absolute inset-0 w-full h-full cursor-pointer opacity-0"
                  />
                )}
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="date"
                  value={startA}
                  onChange={(e) => { if (e.target.value) setStartA(e.target.value); }}
                  className="w-full text-[11px] font-bold px-2 py-1.5 bg-white border border-emerald-300 rounded-lg text-slate-900 focus:outline-none"
                  title="Start Date A"
                />
                <input
                  type="date"
                  value={endA}
                  onChange={(e) => { if (e.target.value) setEndA(e.target.value); }}
                  className="w-full text-[11px] font-bold px-2 py-1.5 bg-white border border-emerald-300 rounded-lg text-slate-900 focus:outline-none"
                  title="End Date A"
                />
              </div>
            )}
          </div>

          {/* Swap Button in Middle */}
          <div className="md:col-span-1 flex justify-center">
            <button
              type="button"
              id="swap-periods-btn"
              onClick={handleSwapPeriods}
              title={
                plan !== 'premium'
                  ? (pick('ကာလလဲလှယ်ရန် Premium လိုအပ်ပါသည်', 'Upgrade to swap periods', lang))
                  : (pick('ကာလ (က) နှင့် (ခ) အပြန်အလှန် လဲလှယ်ရန်', 'Swap Period A & B', lang))
              }
              className={`w-9 h-9 rounded-full border flex items-center justify-center transition-colors active:scale-95 shadow-xs ${
                plan !== 'premium'
                  ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-pointer hover:bg-amber-50 hover:text-amber-700 hover:border-amber-300'
                  : 'bg-slate-100 hover:bg-slate-200 border-slate-200 text-slate-600'
              }`}
            >
              {plan !== 'premium' ? <Lock className="w-3.5 h-3.5 text-amber-500" /> : <ArrowUpDown className="w-4 h-4" />}
            </button>
          </div>

          {/* Period B Selection */}
          <div className="md:col-span-4 lg:col-span-1 xl:col-span-4 bg-violet-50/50 border border-violet-200/80 rounded-2xl p-3">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-bold text-violet-800 flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-violet-500 inline-block" />
                {pick('ကာလ (ခ) [ယခင် အခြေအနေ]', 'Period B [Comparison]', lang)}
              </span>
              <span className="text-[10px] text-violet-700 font-semibold truncate max-w-[150px] flex items-center gap-1">
                {plan !== 'premium' && <Lock className="w-2.5 h-2.5 text-violet-600 shrink-0" />}
                <span>{labelB}</span>
              </span>
            </div>
            {effectivePeriodType === 'monthly' ? (
              <div className="relative">
                <input
                  type="month"
                  id="select-month-b"
                  value={effectiveMonthB}
                  disabled={plan !== 'premium'}
                  onChange={(e) => { if (e.target.value) setMonthB(e.target.value); }}
                  className={`w-full text-xs font-bold px-3 py-1.5 bg-white border border-violet-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-violet-500 ${
                    plan !== 'premium' ? 'opacity-80 bg-slate-50 cursor-not-allowed' : ''
                  }`}
                />
                {plan !== 'premium' && (
                  <button
                    type="button"
                    onClick={onOpenUpgradeModal}
                    title={pick('ရက်စွဲရွေးချယ်ရန် Premium လိုအပ်ပါသည်', 'Upgrade to change date', lang)}
                    className="absolute inset-0 w-full h-full cursor-pointer opacity-0"
                  />
                )}
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="date"
                  value={startB}
                  onChange={(e) => { if (e.target.value) setStartB(e.target.value); }}
                  className="w-full text-[11px] font-bold px-2 py-1.5 bg-white border border-violet-300 rounded-lg text-slate-900 focus:outline-none"
                  title="Start Date B"
                />
                <input
                  type="date"
                  value={endB}
                  onChange={(e) => { if (e.target.value) setEndB(e.target.value); }}
                  className="w-full text-[11px] font-bold px-2 py-1.5 bg-white border border-violet-300 rounded-lg text-slate-900 focus:outline-none"
                  title="End Date B"
                />
              </div>
            )}
          </div>
        </div>

        {periodWarning && (
          <div className="mt-4 p-3 rounded-2xl bg-amber-50 border border-amber-300 text-xs font-semibold text-amber-900 flex items-start gap-2">
            <span className="shrink-0">⚠️</span>
            <span>{periodWarning}</span>
          </div>
        )}

        {/* Secondary Filter Row: Wallet selector & Export Buttons */}
        <div className="mt-4 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <div className="flex items-center gap-2">
              <WalletIcon className="w-4 h-4 text-slate-400" />
              <span className="text-xs font-bold text-slate-600">
                {pick('ပိုက်ဆံအိတ်:', 'Wallet:', lang)}
              </span>
              <select
                value={walletFilter}
                onChange={(e) => setWalletFilter(e.target.value)}
                className="text-xs font-semibold max-w-[200px] truncate px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:ring-2 focus:ring-violet-500"
              >
                <option value="all">
                  {/* [v7.6.75 4-F6] With a global pick, "all" is the
                      picked scope, not every included wallet. */}
                  {globalWalletIds
                    ? (pick('ရွေးထားသော ပိုက်ဆံအိတ်များ', 'Picked wallets', lang))
                    : (pick('ပိုက်ဆံအိတ် အားလုံး (ရောထားသည်များသာ)', 'All Wallets (included only)', lang))}
                </option>
                {visibleWallets.map((w) => (
                  <option key={w.id} value={w.id}>
                    {nameOf(w, lang)}
                  </option>
                ))}
              </select>
            </div>

            {/* Free plan Shuffle 2 random categories button */}
            {plan !== 'premium' && (
              <button
                type="button"
                id="shuffle-random-cats-btn"
                onClick={handleShuffleRandomCats}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg bg-amber-100/90 hover:bg-amber-200 text-amber-900 transition-colors shadow-2xs border border-amber-200"
                title={pick('အခြား နမူနာ ၂ ခုသို့ ပြောင်းလဲကြည့်ရှုရန်', 'Shuffle 2 random categories', lang)}
              >
                <Shuffle className="w-3.5 h-3.5 text-amber-700" />
                <span>{pick('🎲 အခြား Random ၂ ခု ပြောင်းမည်', '🎲 Shuffle 2 Random Cats', lang)}</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCopySummary}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors"
              title={plan !== 'premium' ? (pick('Premium သုံးစွဲသူများအတွက်သာ', 'Premium only', lang)) : undefined}
            >
              {isCopied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="text-emerald-700">{pick('ကူးယူပြီးပါပြီ', 'Copied!', lang)}</span>
                </>
              ) : (
                <>
                  {plan !== 'premium' && <Lock className="w-3.5 h-3.5 text-amber-600" />}
                  <Copy className="w-3.5 h-3.5" />
                  <span>{pick('အကျဉ်းချုပ် ကူးယူမည်', 'Copy Summary', lang)}</span>
                  {plan !== 'premium' && (
                    <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 text-[10px] font-bold">Premium</span>
                  )}
                </>
              )}
            </button>

            {/* [v7.5.55] Export button renders ONLY for Premium — no locked
                button, no upgrade prompt in its place. */}
            {plan === 'premium' && (
              <button
                onClick={handleExportCSV}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{pick('Excel / CSV ထုတ်ယူမည်', 'Export CSV', lang)}</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Overview Cards: Total Expense, Total Income, Savings & Highlights */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
        {/* Total Expense Comparison */}
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                {pick('စုစုပေါင်း အသုံးစရိတ်', 'Total Expense', lang)}
              </span>
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold ${
                  stats.diffExpense <= 0
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-rose-100 text-rose-800'
                }`}
              >
                {stats.diffExpense <= 0 ? (
                  <>
                    <TrendingDown className="w-3 h-3" />
                    <span>{Math.abs(stats.percentDiffExpense)}% {pick('လျော့', 'less', lang)}</span>
                  </>
                ) : (
                  <>
                    <TrendingUp className="w-3 h-3" />
                    <span>+{stats.percentDiffExpense}% {pick('တိုး', 'more', lang)}</span>
                  </>
                )}
              </span>
            </div>

            <div className="mt-3">
              <div className="text-xs text-emerald-700 font-semibold flex items-center justify-between">
                <span>{pick('ကာလ (က):', 'Period A:', lang)}</span>
                <span className="text-base font-black text-slate-900" title={formatMMK(stats.expenseA)}>{formatLakhs(stats.expenseA, lang)}</span>
              </div>
              <div className="text-xs text-violet-700 font-semibold flex items-center justify-between mt-1">
                <span>{pick('ကာလ (ခ):', 'Period B:', lang)}</span>
                <span className="text-xs font-bold text-slate-600" title={formatMMK(stats.expenseB)}>{formatLakhs(stats.expenseB, lang)}</span>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 text-xs">
            <span className="text-slate-500">{pick('ကွာခြားငွေ:', 'Difference:', lang)} </span>
            <span
              className={`font-bold ${
                stats.diffExpense <= 0 ? 'text-emerald-700' : 'text-rose-700'
              }`}
            >
              {stats.diffExpense > 0 ? '+' : ''}
              {formatLakhs(stats.diffExpense, lang)}
            </span>
          </div>
        </div>

        {/* Total Income Comparison */}
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                {pick('စုစုပေါင်း ဝင်ငွေ', 'Total Income', lang)}
              </span>
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold ${
                  stats.diffIncome >= 0
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-amber-100 text-amber-800'
                }`}
              >
                {stats.diffIncome >= 0 ? (
                  <>
                    <TrendingUp className="w-3 h-3" />
                    <span>+{stats.percentDiffIncome}%</span>
                  </>
                ) : (
                  <>
                    <TrendingDown className="w-3 h-3" />
                    <span>{stats.percentDiffIncome}%</span>
                  </>
                )}
              </span>
            </div>

            <div className="mt-3">
              <div className="text-xs text-emerald-700 font-semibold flex items-center justify-between">
                <span>{pick('ကာလ (က):', 'Period A:', lang)}</span>
                <span className="text-base font-black text-slate-900" title={formatMMK(stats.incomeA)}>{formatLakhs(stats.incomeA, lang)}</span>
              </div>
              <div className="text-xs text-violet-700 font-semibold flex items-center justify-between mt-1">
                <span>{pick('ကာလ (ခ):', 'Period B:', lang)}</span>
                <span className="text-xs font-bold text-slate-600" title={formatMMK(stats.incomeB)}>{formatLakhs(stats.incomeB, lang)}</span>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 text-xs">
            <span className="text-slate-500">{pick('ကွာခြားငွေ:', 'Difference:', lang)} </span>
            <span
              className={`font-bold ${
                stats.diffIncome >= 0 ? 'text-emerald-700' : 'text-amber-700'
              }`}
            >
              {stats.diffIncome > 0 ? '+' : ''}
              {formatLakhs(stats.diffIncome, lang)}
            </span>
          </div>
        </div>

        {/* Net Savings Comparison */}
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                {pick('စုဆောင်းနိုင်ငွေ (လက်ကျန်)', 'Net Savings', lang)}
              </span>
              <span
                className={`w-2.5 h-2.5 rounded-full ${
                  stats.netA >= 0 ? 'bg-emerald-500' : 'bg-rose-500'
                }`}
              />
            </div>

            <div className="mt-3">
              <div className="text-xs text-emerald-700 font-semibold flex items-center justify-between">
                <span>{pick('ကာလ (က):', 'Period A:', lang)}</span>
                <span
                  className={`text-base font-black ${
                    stats.netA >= 0 ? 'text-emerald-600' : 'text-rose-700'
                  }`}
                >
                  {formatLakhs(stats.netA, lang)}
                </span>
              </div>
              <div className="text-xs text-violet-700 font-semibold flex items-center justify-between mt-1">
                <span>{pick('ကာလ (ခ):', 'Period B:', lang)}</span>
                <span className="text-xs font-bold text-slate-600">{formatLakhs(stats.netB, lang)}</span>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 text-xs">
            <span className="text-slate-500">{pick('ငွေစုနိုင်မှု ကွာခြားချက်:', 'Net Difference:', lang)} </span>
            <span
              className={`font-bold ${
                stats.netA - stats.netB >= 0 ? 'text-emerald-700' : 'text-rose-700'
              }`}
            >
              {stats.netA - stats.netB > 0 ? '+' : ''}
              {formatLakhs(stats.netA - stats.netB, lang)}
            </span>
          </div>
        </div>

        {/* Top Changes Insight */}
        <div className="bg-gradient-to-br from-violet-50/60 to-violet-50/30 rounded-2xl border border-violet-100 shadow-xs p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-violet-900">
                <Sparkles className="w-3.5 h-3.5 text-violet-600" />
                <span>{pick('အဓိက သုံးသပ်ချက်', 'Key Highlights', lang)}</span>
              </div>
              {plan !== 'premium' && (
                <span className="text-[10px] font-bold text-amber-800 bg-amber-100/90 px-1.5 py-0.5 rounded">
                  {pick('Random ၂ ခု', '2 Random Cats', lang)}
                </span>
              )}
            </div>

            <div className="mt-3 space-y-2 text-xs">
              {activeHighlights.highestIncreaseCat ? (
                <div className="flex items-center justify-between gap-1">
                  <span className="text-rose-700 font-medium truncate">
                    ⬆️ {getCategoryDisplayName(activeHighlights.highestIncreaseCat.categoryId, categories, lang)}
                  </span>
                  <span className="font-bold text-rose-800 whitespace-nowrap">
                    +{formatLakhs(activeHighlights.highestIncreaseCat.diff, lang)}
                  </span>
                </div>
              ) : (
                <p className="text-slate-400 text-[11px]">{pick('သုံးစွဲငွေ တိုးလာသော ကဏ္ဍမရှိပါ', 'No spending increase', lang)}</p>
              )}

              {activeHighlights.highestSavingsCat ? (
                <div className="flex items-center justify-between gap-1">
                  <span className="text-emerald-700 font-medium truncate">
                    ⬇️ {getCategoryDisplayName(activeHighlights.highestSavingsCat.categoryId, categories, lang)}
                  </span>
                  <span className="font-bold text-emerald-800 whitespace-nowrap">
                    {formatLakhs(activeHighlights.highestSavingsCat.diff, lang)}
                  </span>
                </div>
              ) : (
                <p className="text-slate-400 text-[11px]">{pick('သုံးစွဲငွေ လျော့ကျသော ကဏ္ဍမရှိပါ', 'No spending decrease', lang)}</p>
              )}
            </div>
          </div>

          <div className="mt-3 pt-2.5 border-t border-violet-200/50 text-[11px] text-violet-900">
            {stats.diffExpense < 0
              ? pickTpl('ကာလ (က) တွင် သုံးစွဲငွေ {0} ပိုမိုသက်သာခဲ့ပါသည်', 'Saved {0} in Period A', lang, formatLakhs(Math.abs(stats.diffExpense), lang))
              : pickTpl('ကာလ (က) တွင် သုံးစွဲငွေ {0} ပိုမိုသုံးခဲ့ပါသည်', 'Spent {0} more in Period A', lang, formatLakhs(stats.diffExpense, lang))}
          </div>
        </div>
      </div>

      {/* Visual Comparison: Top Categories Chart */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs p-3.5 sm:p-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-3">
          <div>
            <div className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-violet-600" />
              <h3 className="text-base font-bold text-slate-900">
                {pick('ကဏ္ဍအလိုက် နှိုင်းယှဉ် ဘားဇယား', 'Visual Category Comparison Chart', lang)}
              </h3>
              {plan !== 'premium' && (
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-900 border border-amber-200">
                  {pick('Random ၂ ခုသာ', '2 Random Cats', lang)}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              {pick('ကာလနှစ်ခုကြား ကဏ္ဍတစ်ခုချင်းစီ၏ သုံးစွဲငွေပမာဏကို မျက်မြင် နှိုင်းယှဉ်ချက်', 'Side-by-side spending comparison for each category', lang)}
            </p>
            {displayedCategoryComparisons.length > 8 && (
              <p className="text-[11px] font-semibold text-violet-700 mt-1">
                {pickTpl('ပမာဏ အများဆုံး ကဏ္ဍ ၈ ခုကို ပြသနေသည် (စုစုပေါင်း {0} ခု)', 'Showing top 8 categories by amount (of {0})', lang, displayedCategoryComparisons.length)}
              </p>
            )}
          </div>

          {/* Chart Legend */}
          <div className="flex items-center gap-4 text-xs">
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm bg-violet-600" />
              <span className="font-semibold text-slate-700">
                {pick('ကာလ (က):', 'Period A:', lang)} {labelA}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm bg-violet-500" />
              <span className="font-semibold text-slate-700">
                {pick('ကာလ (ခ):', 'Period B:', lang)} {labelB}
              </span>
            </div>
          </div>
        </div>

        {displayedCategoryComparisons.length === 0 ? (
          <div className="py-5 text-center text-slate-400">
            <Info className="w-8 h-8 mx-auto mb-2 text-slate-300" />
            <p className="text-xs">
              {pick('ရွေးချယ်ထားသော ကာလအတွင်း ထွက်ငွေမှတ်တမ်း မရှိသေးပါ', 'No expense records found for the selected periods.', lang)}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {chartCategoryComparisons.map((c) => {
              const widthPctA = maxBarAmount > 0 ? (c.amountA / maxBarAmount) * 100 : 0;
              const widthPctB = maxBarAmount > 0 ? (c.amountB / maxBarAmount) * 100 : 0;

              return (
                <div key={c.categoryId} className="p-3 rounded-xl bg-slate-50/70 border border-slate-100 hover:border-slate-200 transition-all">
                  <div className="flex items-center justify-between text-xs mb-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <CategoryTile
                        categoryId={c.category?.id}
                        icon={c.category?.icon}
                        color={c.category?.color || '#94A3B8'}
                        sizeClassName="w-6 h-6"
                        roundedClassName="rounded-md"
                        iconClassName="w-3.5 h-3.5"
                        extraClassName="text-white"
                      />
                      <span className="font-bold text-slate-900 truncate">
                        {/* [v7.6.75 4-F8] Debt pseudo-categories have
                            no Category entry — display name, never blank. */}
                        {getCategoryDisplayName(c.categoryId, categories, lang)}
                      </span>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <span
                        className={`font-bold text-[11px] px-2 py-0.5 rounded-md ${
                          c.diff > 0
                            ? 'bg-rose-100 text-rose-700'
                            : c.diff < 0
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-slate-200 text-slate-700'
                        }`}
                      >
                        {c.isNew ? `+${formatLakhs(c.diff, lang)} (${pick('အသစ်', 'New', lang)})` : c.diff > 0 ? `+${formatLakhs(c.diff, lang)} (+${c.pctChange}%)` : c.diff < 0 ? `${formatLakhs(c.diff, lang)} (${c.pctChange}%)` : '0 (0%)'}
                      </span>
                    </div>
                  </div>

                  {/* Dual Comparative Bars */}
                  <div className="space-y-1.5 pl-8">
                    {/* Period A Bar */}
                    <div className="flex items-center gap-2 text-[11px]">
                      <span className="w-12 text-slate-500 font-medium shrink-0">
                        {pick('ကာလ (က)', 'Period A', lang)}
                      </span>
                      <div className="flex-1 h-3 bg-slate-200/80 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-violet-600 rounded-full transition-all duration-500"
                          style={{ width: `${Math.max(widthPctA, 2)}%` }}
                        />
                      </div>
                      <span className="w-24 text-right font-bold text-slate-900 shrink-0">
                        {formatLakhs(c.amountA, lang)}
                      </span>
                    </div>

                    {/* Period B Bar */}
                    <div className="flex items-center gap-2 text-[11px]">
                      <span className="w-12 text-slate-500 font-medium shrink-0">
                        {pick('ကာလ (ခ)', 'Period B', lang)}
                      </span>
                      <div className="flex-1 h-3 bg-slate-200/80 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-violet-500 rounded-full transition-all duration-500"
                          style={{ width: `${Math.max(widthPctB, 2)}%` }}
                        />
                      </div>
                      <span className="w-24 text-right font-semibold text-slate-600 shrink-0">
                        {formatLakhs(c.amountB, lang)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Teaser for remaining categories on Free plan */}
            {plan !== 'premium' && hiddenCategoriesCount > 0 && (
              <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200/80 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
                    <Lock className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="font-bold text-amber-950">
                      {pickTpl('ကျန်ရှိသော ကဏ္ဍ ({0}) ခု၏ ဘားဇယားများကို ကြည့်ရန် Premium သို့မြှင့်ပါ', 'Unlock remaining {0} categories in chart with Premium', lang, hiddenCategoriesCount)}
                    </span>
                    <p className="text-amber-800/80 text-[11px] mt-0.5">
                      {pick('Free အဆင့်တွင် Random နမူနာ ၂ ခုသာ ပြသထားပါသည် (စိတ်ကြိုက်ရွေးခွင့်မရှိပါ)', 'Free plan displays only 2 random categories (manual selection locked).', lang)}
                    </p>
                  </div>
                </div>
                <button
                  onClick={onOpenUpgradeModal}
                  className="px-3.5 py-1.5 rounded-xl font-bold bg-amber-700 hover:bg-amber-800 text-white shadow-2xs shrink-0 active:scale-95 transition-all text-xs inline-flex items-center gap-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{pick('ကဏ္ဍအားလုံး ဖွင့်မည်', 'Unlock All Categories', lang)}</span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Detailed Category-by-Category & Sub-Category Comparison Table */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs p-3.5 sm:p-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-3">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-slate-900">
                {comparisonLevel === 'category'
                  ? pick('ကဏ္ဍ အလိုက် အသေးစိတ် နှိုင်းယှဉ်ချက်', 'Detailed Category Breakdown', lang)
                  : pick('ကဏ္ဍခွဲ အလိုက် အသေးစိတ် နှိုင်းယှဉ်ချက်', 'Detailed Sub-Category Breakdown', lang)}
              </h3>
              {plan !== 'premium' && (
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-900 border border-amber-200">
                  {pick('Free Plan ကန့်သတ်ချက်', 'Free Limited', lang)}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              {comparisonLevel === 'category'
                ? pickTpl('စုစုပေါင်း ကဏ္ဍ ({0}) ခု၏ အသုံးစရိတ် ကွာခြားချက်များ (ကဏ္ဍတစ်ခုချင်းကိုနှိပ်၍ ကဏ္ဍခွဲများကို ကြည့်နိုင်သည်)', 'Showing {0} categories (click row to inspect sub-category breakdown)', lang, filteredCategoryList.length)
                : pickTpl('စုစုပေါင်း ကဏ္ဍခွဲ ({0}) ခု၏ အသုံးစရိတ် နှိုင်းယှဉ်ချက်များ', 'Showing {0} sub-categories', lang, filteredSubCategoryList.length)}
            </p>
          </div>

          {/* Controls: Level Switcher (Category vs Sub-Category), Search and Sort */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Category / Sub-Category Level Toggle */}
            <div className="inline-flex p-1 bg-slate-100 rounded-xl border border-slate-200/80 text-xs">
              <button
                type="button"
                onClick={() => setComparisonLevel('category')}
                className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                  comparisonLevel === 'category'
                    ? 'bg-white text-violet-700 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {pick('📁 ကဏ္ဍ အလိုက်', '📁 Category', lang)}
              </button>
              <button
                type="button"
                onClick={() => setComparisonLevel('subcategory')}
                className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                  comparisonLevel === 'subcategory'
                    ? 'bg-white text-violet-700 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {pick('🏷️ ကဏ္ဍခွဲ အလိုက်', '🏷️ Sub-Category', lang)}
              </button>
            </div>

            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchCategory}
                disabled={plan !== 'premium'}
                onChange={(e) => setSearchCategory(e.target.value)}
                placeholder={
                  plan !== 'premium'
                    ? pick('🔒 Free: Random ၂ ခုသာ (ရွေးခွင့်မရှိ)', '🔒 Free: 2 Random categories', lang)
                    : comparisonLevel === 'category'
                    ? pick('ကဏ္ဍ အမည်ဖြင့် ရှာရန်...', 'Search category...', lang)
                    : pick('ကဏ္ဍခွဲ အမည်ဖြင့် ရှာရန်...', 'Search sub-category...', lang)
                }
                className={`text-xs pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500 ${
                  plan !== 'premium' ? 'cursor-not-allowed opacity-75' : ''
                }`}
              />
              {plan !== 'premium' && (
                <button
                  type="button"
                  onClick={onOpenUpgradeModal}
                  title={pick('ရှာဖွေရန် Premium သို့မြှင့်ပါ', 'Upgrade to search all', lang)}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
              )}
            </div>

            <div className="flex items-center gap-1 text-xs">
              <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
              <select
                value={sortBy}
                disabled={plan !== 'premium'}
                onChange={(e) => setSortBy(e.target.value as any)}
                className={`text-xs font-semibold px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-700 focus:outline-none ${
                  plan !== 'premium' ? 'opacity-75 cursor-not-allowed' : ''
                }`}
              >
                <option value="amountA">{pick('ကာလ (က) အသုံးစရိတ် အများဆုံး', 'Period A (High to Low)', lang)}</option>
                <option value="amountB">{pick('ကာလ (ခ) အသုံးစရိတ် အများဆုံး', 'Period B (High to Low)', lang)}</option>
                <option value="diff">{pick('ကွာခြားငွေ အများဆုံး', 'Highest Absolute Difference', lang)}</option>
                <option value="percent_increase">{pick('တိုးလာမှု ရာခိုင်နှုန်း အများဆုံး', 'Highest % Increase', lang)}</option>
                <option value="percent_decrease">{pick('လျော့ကျမှု ရာခိုင်နှုန်း အများဆုံး', 'Highest % Decrease', lang)}</option>
                <option value="name">{pick('အက္ခရာစဉ် အလိုက်', 'Name (A-Z)', lang)}</option>
              </select>
            </div>
          </div>
        </div>

        {/* Table representation: Category or Sub-Category */}
        {comparisonLevel === 'category' ? (
          filteredCategoryList.length === 0 ? (
            <div className="py-4 text-center text-slate-400 text-xs">
              {pick('ကိုက်ညီသော ကဏ္ဍ ရှာမတွေ့ပါ', 'No matching categories found.', lang)}
            </div>
          ) : (
            <div className="overflow-x-auto">
              {/* [v7.6.38] overflow-x-auto is only a safety net for extreme content (very large amounts) — ordinary data fits without scrolling: fixed layout + wrapping cells. */}
              <table className="w-full table-fixed text-left text-xs">
                <colgroup>
                  <col />
                  <col className="w-[16%]" />
                  <col className="w-[16%]" />
                  <col className="w-[17%]" />
                  <col className="w-[19%]" />
                  <col className="hidden w-8 sm:table-column sm:w-11" />
                </colgroup>
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[10px] bg-slate-50/50">
                    <th className="py-3 px-1.5 sm:px-3 rounded-l-lg">{pick('ကဏ္ဍ', 'Category', lang)}</th>
                    <th className="py-3 px-1 sm:px-3 text-right">
                      <span className="text-emerald-700">{pick('ကာလ (က)', 'Period A', lang)}</span>
                      <span className="block text-[9px] font-normal text-slate-400 truncate max-w-[80px] sm:max-w-[120px]">{labelA}</span>
                    </th>
                    <th className="py-3 px-1 sm:px-3 text-right">
                      <span className="text-violet-700">{pick('ကာလ (ခ)', 'Period B', lang)}</span>
                      <span className="block text-[9px] font-normal text-slate-400 truncate max-w-[80px] sm:max-w-[120px]">{labelB}</span>
                    </th>
                    <th className="py-3 px-1 sm:px-3 text-right">{pick('ကွာခြားငွေ', 'Difference', lang)}</th>
                    <th className="py-3 px-1.5 sm:px-3 text-center">{pick('ပြောင်းလဲမှု %', 'Change %', lang)}</th>
                    <th className="py-3 px-1.5 sm:px-3 text-center rounded-r-lg hidden sm:table-cell">{pick('အခြေအနေ', 'Trend', lang)}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredCategoryList.map((item) => {
                    const isExpanded = expandedCatId === item.categoryId;
                    // [v7.6.75 4-F5] Drill-down rows from the same split
                    // attribution as the stats: slice amounts under
                    // this category, transfers/reconcile excluded.
                    // The old primary-category filter showed whole
                    // record amounts and missed split slices filed
                    // under other primaries.
                    const matchingTxA = buildSpendingComparisonDrillDownRows(txA, item.categoryId, convertTxAmount);
                    const matchingTxB = buildSpendingComparisonDrillDownRows(txB, item.categoryId, convertTxAmount);
                    const subList = stats.subCategoryByCatMap?.get(item.categoryId) || [];

                    return (
                      <React.Fragment key={item.categoryId}>
                        <tr
                          onClick={() => setExpandedCatId(isExpanded ? null : item.categoryId)}
                          className="hover:bg-slate-50/80 transition-colors cursor-pointer group"
                        >
                          <td className="py-3 px-1.5 sm:py-3.5 sm:px-3">
                            <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0">
                              <CategoryTile
                                categoryId={item.category?.id}
                                icon={item.category?.icon}
                                color={item.category?.color || '#94A3B8'}
                                sizeClassName="w-6 h-6 sm:w-7 sm:h-7"
                                roundedClassName="rounded-lg"
                                iconClassName="w-3.5 h-3.5 sm:w-4 sm:h-4"
                                extraClassName="text-white shadow-2xs"
                              />
                              <div className="min-w-0">
                                <span className="font-bold text-slate-900 block break-words group-hover:text-violet-600 transition-colors">
                                  {/* [v7.6.75 4-F8] Debt pseudo-categories
                                      have no Category entry — display
                                      name, never blank. */}
                                  {getCategoryDisplayName(item.categoryId, categories, lang)}
                                </span>
                                <span className="text-[10px] text-slate-400 flex flex-wrap items-center gap-1">
                                  <span>{subList.length} {pick('ကဏ္ဍခွဲ', 'sub-cats', lang)}</span>
                                  <span>•</span>
                                  <span>{pick('နှိပ်၍ အသေးစိတ်ကြည့်ရန်', 'Click to inspect', lang)}</span>
                                </span>
                              </div>
                            </div>
                          </td>

                          {/* Period A */}
                          <td className="py-3 px-1 sm:py-3.5 sm:px-3 text-right font-bold text-slate-900 break-words text-[11px] sm:text-xs">
                            {formatLakhs(item.amountA, lang)}
                            <span className="block text-[10px] text-slate-400 font-normal">
                              {item.pctOfTotalA}% {pick('အသုံး', 'of total', lang)}
                            </span>
                          </td>

                          {/* Period B */}
                          <td className="py-3 px-1 sm:py-3.5 sm:px-3 text-right font-medium text-slate-600 break-words text-[11px] sm:text-xs">
                            {formatLakhs(item.amountB, lang)}
                            <span className="block text-[10px] text-slate-400 font-normal">
                              {item.pctOfTotalB}% {pick('အသုံး', 'of total', lang)}
                            </span>
                          </td>

                          {/* Difference */}
                          <td className="py-3 px-1 sm:py-3.5 sm:px-3 text-right break-words text-[11px] sm:text-xs">
                            <span
                              className={`font-bold ${
                                item.diff > 0
                                  ? 'text-rose-700'
                                  : item.diff < 0
                                  ? 'text-emerald-600'
                                  : 'text-slate-500'
                              }`}
                            >
                              {item.diff > 0 ? '+' : ''}
                              {formatLakhs(item.diff, lang)}
                            </span>
                          </td>

                          {/* Percentage */}
                          <td className="py-3 px-1.5 sm:py-3.5 sm:px-3 text-center">
                            <span
                              className={`inline-flex items-center gap-0.5 px-1 sm:px-2 py-0.5 rounded-full text-[9px] sm:text-xs font-bold ${
                                item.diff > 0
                                  ? 'bg-rose-50 text-rose-700 border border-rose-200'
                                  : item.diff < 0
                                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                  : 'bg-slate-100 text-slate-600'
                              }`}
                            >
                              {item.isNew ? (pick('အသစ်', 'New', lang)) : item.diff > 0 ? `+${item.pctChange}%` : item.diff < 0 ? `${item.pctChange}%` : '0%'}
                            </span>
                          </td>

                          {/* Status badge */}
                          <td className="py-3 px-1.5 sm:py-3.5 sm:px-3 text-center hidden sm:table-cell">
                            {item.diff > 0 ? (
                              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-700">
                                <TrendingUp className="w-3.5 h-3.5" />
                                <span className="hidden sm:inline">{pick('သုံးစွဲငွေ တိုး', 'Increased', lang)}</span>
                              </span>
                            ) : item.diff < 0 ? (
                              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                                <TrendingDown className="w-3.5 h-3.5" />
                                <span className="hidden sm:inline">{pick('သုံးစွဲငွေ လျော့', 'Decreased', lang)}</span>
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-400">
                                <Minus className="w-3.5 h-3.5" />
                                <span className="hidden sm:inline">{pick('တူညီပါသည်', 'No change', lang)}</span>
                              </span>
                            )}
                          </td>
                        </tr>

                        {/* Expandable Drill-down Row: Sub-Category Comparisons & Transactions */}
                        {isExpanded && (
                          <tr className="bg-slate-50/90 border-b border-slate-200">
                            <td colSpan={6} className="p-4 space-y-4">
                              {/* Sub-Category Breakdown in Category */}
                              {subList.length > 0 && (
                                <div className="bg-white p-3.5 rounded-2xl border border-violet-100 shadow-2xs space-y-2.5">
                                  <div className="flex items-center justify-between">
                                    <h4 className="font-bold text-xs text-violet-950 flex items-center gap-1.5 min-w-0">
                                      <Tag className="w-3.5 h-3.5 text-violet-600 shrink-0" />
                                      <span>
                                        {/* [v7.6.75 4-F8] Display name:
                                            debt pseudo-categories have
                                            no Category entry. */}
                                        {pickTpl('"{0}" အတွင်း ကဏ္ဍခွဲများ နှိုင်းယှဉ်ချက်', 'Sub-Category Breakdown for "{0}"', lang, getCategoryDisplayName(item.categoryId, categories, lang))}
                                      </span>
                                    </h4>
                                    <span className="text-[10px] font-bold text-violet-600 bg-violet-50 px-2 py-0.5 rounded-md shrink-0">
                                      {subList.length} {pick('မျိုး', 'sub-items', lang)}
                                    </span>
                                  </div>

                                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-2.5 pt-1">
                                    {subList.map((sub) => (
                                      <div
                                        key={sub.key}
                                        className="p-2.5 bg-slate-50/90 rounded-xl border border-slate-200/80 space-y-1.5"
                                      >
                                        <div className="flex items-center justify-between text-xs">
                                          <span className="flex items-center gap-1 min-w-0 max-w-[140px]">
                                            {(() => { const subObj = sub.category?.subCategories?.find((s) => s.id === sub.subCategoryId); if (!subObj) return null; return (<CategoryIcon name={resolveSubCategoryIconValue(subObj, sub.category)} className="w-3.5 h-3.5 shrink-0" />); })()}
                                            <span className="font-bold text-slate-900 truncate">
                                              {sub.name}
                                            </span>
                                          </span>
                                          <span
                                            className={`text-[10px] font-bold px-1.5 py-0.2 rounded ${
                                              sub.diff > 0
                                                ? 'bg-rose-100 text-rose-700'
                                                : sub.diff < 0
                                                ? 'bg-emerald-100 text-emerald-700'
                                                : 'bg-slate-200 text-slate-700'
                                            }`}
                                          >
                                            {sub.isNew ? (pick('အသစ်', 'New', lang)) : sub.diff > 0 ? `+${sub.pctChange}%` : sub.diff < 0 ? `${sub.pctChange}%` : '0%'}
                                          </span>
                                        </div>

                                        <div className="flex items-center justify-between text-[11px] text-slate-500">
                                          <span>{pick('ကာလ (က)', 'A', lang)}: <strong className="text-emerald-700 font-bold">{formatLakhs(sub.amountA, lang)}</strong></span>
                                          <span>{pick('ကာလ (ခ)', 'B', lang)}: <strong className="text-violet-700 font-bold">{formatLakhs(sub.amountB, lang)}</strong></span>
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}

                              {/* Transaction Records List */}
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                                {/* Period A transactions */}
                                <div className="bg-white p-3 rounded-xl border border-emerald-200 shadow-2xs">
                                  <h4 className="font-bold text-emerald-900 mb-2 flex items-center justify-between">
                                    <span>{pick('ကာလ (က) မှတ်တမ်းများ', 'Period A Transactions', lang)}</span>
                                    <span className="text-[10px] font-normal text-slate-500">
                                      {matchingTxA.length} {pick('ခု', 'records', lang)}
                                    </span>
                                  </h4>
                                  {matchingTxA.length === 0 ? (
                                    <p className="text-[11px] text-slate-400 py-1">{pick('စာရင်းမရှိပါ', 'No records', lang)}</p>
                                  ) : (
                                    <div className="space-y-1.5 max-h-40 overflow-y-auto overflow-x-hidden pr-1">
                                      {matchingTxA.map(({ tx: t, amount }) => (
                                        <div key={t.id} className="flex items-center justify-between gap-2 py-1 border-b border-slate-100 last:border-0 text-[11px]">
                                          <div className="min-w-0">
                                            <span className="block truncate font-medium text-slate-800">{t.note || getCategoryDisplayName(item.categoryId, categories, lang)}</span>
                                            <span className="block text-[10px] text-slate-400">{formatDateDisplay(t.date)}</span>
                                          </div>
                                          <span className="font-bold text-slate-900 shrink-0">{formatLakhs(amount, lang)}</span>
                                        </div>
                                      ))}
                                    </div>
                                  )}
                                </div>

                                {/* Period B transactions */}
                                <div className="bg-white p-3 rounded-xl border border-violet-200 shadow-2xs">
                                  <h4 className="font-bold text-violet-900 mb-2 flex items-center justify-between">
                                    <span>{pick('ကာလ (ခ) မှတ်တမ်းများ', 'Period B Transactions', lang)}</span>
                                    <span className="text-[10px] font-normal text-slate-500">
                                      {matchingTxB.length} {pick('ခု', 'records', lang)}
                                    </span>
                                  </h4>
                                  {matchingTxB.length === 0 ? (
                                    <p className="text-[11px] text-slate-400 py-1">{pick('စာရင်းမရှိပါ', 'No records', lang)}</p>
                                  ) : (
                                    <div className="space-y-1.5 max-h-40 overflow-y-auto overflow-x-hidden pr-1">
                                      {matchingTxB.map(({ tx: t, amount }) => (
                                        <div key={t.id} className="flex items-center justify-between gap-2 py-1 border-b border-slate-100 last:border-0 text-[11px]">
                                          <div className="min-w-0">
                                            <span className="block truncate font-medium text-slate-800">{t.note || getCategoryDisplayName(item.categoryId, categories, lang)}</span>
                                            <span className="block text-[10px] text-slate-400">{formatDateDisplay(t.date)}</span>
                                          </div>
                                          <span className="font-bold text-slate-900 shrink-0">{formatLakhs(amount, lang)}</span>
                                        </div>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              </div>
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )
        ) : (
          /* Sub-Category Full Table */
          filteredSubCategoryList.length === 0 ? (
            <div className="py-4 text-center text-slate-400 text-xs">
              {pick('ကိုက်ညီသော ကဏ္ဍခွဲ ရှာမတွေ့ပါ', 'No matching sub-categories found.', lang)}
            </div>
          ) : (
            <div className="overflow-x-auto">
              {/* [v7.6.38] overflow-x-auto is only a safety net for extreme content (very large amounts) — ordinary data fits without scrolling: fixed layout + wrapping cells. Parent category rides under the sub-category name (was its own column) — same info, one fewer column. */}
              <table className="w-full table-fixed text-left text-xs">
                <colgroup>
                  <col />
                  <col className="w-[16%]" />
                  <col className="w-[16%]" />
                  <col className="w-[17%]" />
                  <col className="w-[19%]" />
                  <col className="hidden w-8 sm:table-column sm:w-11" />
                </colgroup>
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[10px] bg-slate-50/50">
                    <th className="py-3 px-1.5 sm:px-3 rounded-l-lg">{pick('ကဏ္ဍခွဲ', 'Sub-Category', lang)}</th>
                    <th className="py-3 px-1 sm:px-3 text-right">
                      <span className="text-emerald-700">{pick('ကာလ (က)', 'Period A', lang)}</span>
                      <span className="block text-[9px] font-normal text-slate-400 truncate max-w-[80px] sm:max-w-[120px]">{labelA}</span>
                    </th>
                    <th className="py-3 px-1 sm:px-3 text-right">
                      <span className="text-violet-700">{pick('ကာလ (ခ)', 'Period B', lang)}</span>
                      <span className="block text-[9px] font-normal text-slate-400 truncate max-w-[80px] sm:max-w-[120px]">{labelB}</span>
                    </th>
                    <th className="py-3 px-1 sm:px-3 text-right">{pick('ကွာခြားငွေ', 'Difference', lang)}</th>
                    <th className="py-3 px-1.5 sm:px-3 text-center">{pick('ပြောင်းလဲမှု %', 'Change %', lang)}</th>
                    <th className="py-3 px-1.5 sm:px-3 text-center rounded-r-lg hidden sm:table-cell">{pick('အခြေအနေ', 'Trend', lang)}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredSubCategoryList.map((item) => (
                    <tr key={item.key} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-1.5 sm:py-3.5 sm:px-3 font-bold text-slate-900 min-w-0">
                        <span className="block break-words">{item.name}</span>
                        {/* [v7.6.38] Parent category under the name (was its own column) — same info, no horizontal scroll. */}
                        <span className="mt-1 inline-flex max-w-full items-center gap-1 px-1.5 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[11px] font-medium border border-slate-200">
                          <CategoryIcon name={item.category?.icon || 'Tag'} categoryId={item.category?.id} className="w-3 h-3 shrink-0 text-violet-600" />
                          <span className="min-w-0 break-words">{getCategoryDisplayName(item.categoryId, categories, lang)}</span>
                        </span>
                      </td>

                      {/* Period A */}
                      <td className="py-3 px-1 sm:py-3.5 sm:px-3 text-right font-bold text-slate-900 break-words text-[11px] sm:text-xs">
                        {formatLakhs(item.amountA, lang)}
                        <span className="block text-[10px] text-slate-400 font-normal">
                          {item.pctOfTotalA}% {pick('အသုံး', 'of total', lang)}
                        </span>
                      </td>

                      {/* Period B */}
                      <td className="py-3 px-1 sm:py-3.5 sm:px-3 text-right font-medium text-slate-600 break-words text-[11px] sm:text-xs">
                        {formatLakhs(item.amountB, lang)}
                        <span className="block text-[10px] text-slate-400 font-normal">
                          {item.pctOfTotalB}% {pick('အသုံး', 'of total', lang)}
                        </span>
                      </td>

                      {/* Difference */}
                      <td className="py-3 px-1 sm:py-3.5 sm:px-3 text-right break-words text-[11px] sm:text-xs">
                        <span
                          className={`font-bold ${
                            item.diff > 0
                              ? 'text-rose-700'
                              : item.diff < 0
                              ? 'text-emerald-600'
                              : 'text-slate-500'
                          }`}
                        >
                          {item.diff > 0 ? '+' : ''}
                          {formatLakhs(item.diff, lang)}
                        </span>
                      </td>

                      {/* Percentage */}
                      <td className="py-3 px-1.5 sm:py-3.5 sm:px-3 text-center">
                        <span
                          className={`inline-flex items-center gap-0.5 px-1 sm:px-2 py-0.5 rounded-full text-[9px] sm:text-xs font-bold ${
                            item.diff > 0
                              ? 'bg-rose-50 text-rose-700 border border-rose-200'
                              : item.diff < 0
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {item.isNew ? (pick('အသစ်', 'New', lang)) : item.diff > 0 ? `+${item.pctChange}%` : item.diff < 0 ? `${item.pctChange}%` : '0%'}
                        </span>
                      </td>

                      {/* Status badge */}
                      <td className="py-3 px-1.5 sm:py-3.5 sm:px-3 text-center hidden sm:table-cell">
                        {item.diff > 0 ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-700">
                            <TrendingUp className="w-3.5 h-3.5" />
                            <span className="hidden sm:inline">{pick('သုံးစွဲငွေ တိုး', 'Increased', lang)}</span>
                          </span>
                        ) : item.diff < 0 ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                            <TrendingDown className="w-3.5 h-3.5" />
                            <span className="hidden sm:inline">{pick('သုံးစွဲငွေ လျော့', 'Decreased', lang)}</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-400">
                            <Minus className="w-3.5 h-3.5" />
                            <span className="hidden sm:inline">{pick('တူညီပါသည်', 'No change', lang)}</span>
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        )}

        {/* Premium Upgrade CTA Card when on Free Plan */}
        {plan !== 'premium' && (
          <div className="mt-6 p-5 sm:p-6 rounded-2xl bg-gradient-to-br from-violet-950 via-slate-900 to-slate-950 text-white border border-violet-900/60 shadow-lg relative overflow-hidden">
            <div className="absolute right-0 top-0 translate-x-8 -translate-y-8 w-44 h-44 bg-violet-500/10 rounded-full blur-2xl pointer-events-none" />
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 relative z-10">
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-amber-400/20 text-amber-400 border border-amber-400/30 flex items-center justify-center shrink-0">
                  <Lock className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="font-bold text-sm sm:text-base text-white">
                      {pickTpl('ကျန်ရှိသော ကဏ္ဍ ({0}) ခုနှင့် စိတ်ကြိုက် ကာလများ ဖွင့်လှစ်ရန်', 'Unlock remaining {0} categories & custom dates', lang, hiddenCategoriesCount)}
                    </h4>
                    <span className="px-2 py-0.5 rounded text-[10px] font-black bg-amber-400 text-slate-950 tracking-wider">
                      PREMIUM
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 mt-1 max-w-xl leading-relaxed">
                    {pick('Free အဆင့်တွင် လတ်တလော ၁ လစာနှင့် ကဏ္ဍ ၂ ခုသာ Random နမူနာ ကြည့်ရှုခွင့်ရှိပြီး စိတ်ကြိုက်ရွေးချယ်ခွင့်မရှိပါ။ Premium ဖြင့် ကဏ္ဍအားလုံး အပြည့်အစုံ၊ စိတ်ကြိုက် ရက်စွဲ/လများနှင့် အကန့်အသတ်မရှိ နှိုင်းယှဉ်စိစစ်နိုင်ပါသည်', 'Free plan is fixed to 1 month and shows 2 random categories with no manual selection. Upgrade to Premium to compare all categories across any custom date ranges.', lang)}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onOpenUpgradeModal}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl font-black text-xs bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 shadow-md active:scale-95 transition-all shrink-0"
              >
                <Sparkles className="w-4 h-4 text-slate-950" />
                <span>{pick('Premium သို့ အဆင့်မြှင့်မည် (၂,၀၀၀ MMK / လ)', 'Upgrade to Premium (2,000 Ks/mo)', lang)}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
