import React, { useState, useMemo, useEffect, useRef } from 'react';
import { createPortal, flushSync } from 'react-dom';
import { BarChart3, ChevronDown, Wallet, ShoppingBag } from 'lucide-react';
import { SegmentedPill } from './motion/SegmentedPill';
import { BudgetConfig, Category, Debt, FuelLog, PlanType, SubCategory, Transaction, VehicleMaintenance, Wallet as WalletType, ShopContact, PublicShop, getBudgetCategoryIds } from '../types';
import { formatMMK, formatLakhs } from '../utils/formatters';
import { convertToMMK } from '../utils/currency';
import { getLocalDateString } from '../utils/dateUtils';
import { buildStatementData, type StatementData } from '../utils/statementData';
// [v7.6.45] Statement-period bounds (Day/Week/Quarter/Year presets).
import { statementPeriodBounds, statementPeriodReadout, type StatementPeriodId } from '../utils/statementPeriod';
// [v7.6.92] Smart Filters for the statement PDF: state, the
// pure predicate, the header label, and the filter card. The
// filters scope the printed statement ONLY — never the screen
// cards, never MlReportBlock.
import {
  applyStatementFilters,
  buildStatementFilterLabel,
  collectStatementShopOptions,
  DEFAULT_STATEMENT_FILTERS,
  type StatementFilters,
} from '../utils/statementFilters';
import { StatementFilterCard } from './StatementFilterCard';
// [v7.6.81] Savings-card gate: the same stored pots list SavingsPots
// reads (see loadLocalSavingsPots in utils/savingsPots).
import { getSavedAmount, hasOpenSavingsPot, loadLocalSavingsPots, SAVINGS_POTS_CHANGED_EVENT } from '../utils/savingsPots';
import { StatementPrintView } from './StatementPrintView';
import { StatementPrintPreview } from './StatementPrintPreview';
import {
  clearStatementPreview,
  isPrintBlockedEnvironment,
  isPrintPreviewHash,
  loadStatementPreview,
  readPrintEnvironment,
  saveStatementPreview,
} from '../utils/printFallback';
import { useAuth } from '../context/AuthContext';
import { ItemPriceAnalyticsView } from './ItemPriceAnalyticsView';

import { BudgetAnalyticsView } from './BudgetAnalyticsView';
import { MlReportBlock } from './MlReportBlock';
import { MonthlySavingsTarget } from './MonthlySavingsTarget';
import { SavingsPots } from './SavingsPots';
import { DailySpendingLimitCard } from './DailySpendingLimitCard';
import { CurrentMonthBudgetSummaryCard } from './CurrentMonthBudgetSummaryCard';
import { MovableCard } from './layout/LayoutSlots';
import { useIsDesktopUp } from '../hooks/useMediaQuery';
import { FinancialSummaryTable } from './FinancialSummaryTable';
import { CurrentMonthExpenseDonutChart } from './CurrentMonthExpenseDonutChart';
import { CategorySpendingTrendLineChart } from './CategorySpendingTrendLineChart';
import { MonthlyComparisonCard } from './MonthlyComparisonCard';
import { MonthlySummaryChart } from './MonthlySummaryChart';
import { ClayCategoryCard } from './ClayIllustrations';
import { isReconcileTransaction } from '../utils/financialHealth';
import { buildWalletMap, getMatchingWalletIds, isWalletMatch, isTransferTransaction, effectiveIncludeInTotals, convertTxToMMK as sharedConvertTxToMMK } from '../utils/walletBalance';
import { getWalletSelectionLabel } from '../utils/walletSelectionLabel';
import { scopeBudgetsToPick, scopeByWalletId } from '../utils/walletScope';
import { MultiWalletSelector } from './MultiWalletSelector';
import type { Lang } from '../utils/i18n';
import { nameOf, pick, pickTpl } from '../utils/i18nText';
// [v7.6.95] WiseFlow explain + pace: pure insight math + cards.
// No new page, no new gate — these live inside AnalyticsView, so
// the App-level guest lock above already governs them.
import { budgetPace } from '../utils/budgetPace';
import { requiredThisCycle, remainingBudgetCommitments, safeToSpend, todayBudgetFigures } from '../utils/affordability';
import { ESSENTIAL_CATEGORY_IDS, computeResilienceScore, essentialsSpend, potTransferExpense } from '../utils/resilienceScore';
import { buildNextMove, creepGroups, hourBuckets, inBounds, largestExpenseRecord, prevMonthKey, previousBounds, topCategoryChange } from '../utils/periodInsights';
import { PeriodSummaryCard } from './PeriodSummaryCard';
import { ResilienceScoreCard } from './ResilienceScoreCard';
import { SpendingPatternCard } from './SpendingPatternCard';
// [v7.7.4] WiseFlow batch 1: bills hub (#2) + action center (#6).
import { allBills, billsRequiredThisCycle, type BillItem } from '../utils/billsHub';
import { buildActions, type ActionKind } from '../utils/actionCenter';
import { BillsHubCard } from './BillsHubCard';
import { ActionCenterCard } from './ActionCenterCard';
// [v7.7.5] WiseFlow batch 2: habit + emergency-fund cards and
// the small-leak extension of the spending-pattern card.
import { EmergencyFundCard, HabitCard } from './WiseFlowBatch2Cards';
import { smallLeaks } from '../utils/wiseflowBatch2';

interface AnalyticsViewProps {
  transactions: Transaction[];
  categories: Category[];
  wallets: WalletType[];
  debts: Debt[];
  budgets: BudgetConfig[];
  plan: PlanType;
  lang: Lang;
  maxBudgetCategories: number;
  onAddBudget: (b: any) => void;
  onUpdateBudget: (b: any) => void;
  onDeleteBudget: (id: string) => void;
  onOpenUpgradeModal: () => void;
  onSelectTab?: (tab: string) => void;
  // [v7.6.69] ONE global wallet pick held by App: Reports reads
  // and writes the same triple every view uses (the picker below
  // is the same MultiWalletSelector Records uses). A pick here
  // is the pick everywhere; the Reports totals, the statement
  // PDF and the Budget summary cards all follow it.
  selectedWalletIds: string[];
  selectedWallet: string;
  hasExplicitWalletSelection: boolean;
  onChangeSelectedWalletIds: (ids: string[]) => void;
  onExplicitSelection?: () => void;
  // [v7.5.87] Other-shop menus for Price Compare (App threads the
  // full-docs public_shops subscription + its own private shops).
  menuPublicShops?: PublicShop[];
  menuPrivateShops?: ShopContact[];
  // [v7.5.75] Split: Reports / Budget / Compare Price are top-level
  // tabs now. App passes which section to show; the old 'analytics'
  // id maps to 'reports' (the default).
  initialSubTab?: SubTab;
  // [v7.6.13] Savings-pot wallet transfers: App threads the same
  // wallet list this view already receives plus the transaction
  // creation callback down to SavingsPots. Optional so the Budget
  // sub-tab keeps working if a caller passes neither.
  onCreatePotTransfer?: (tx: Omit<Transaction, 'id' | 'createdAt'>) => string | null;
  // [v7.6.32] Donut drill-down: tapping a record in the donut's
  // expanded category panel opens the read-only detail view (App
  // threads setViewingTransaction). Optional; absent = the record
  // rows are display-only. The donut never renders for guests (the
  // App-level lock card covers the whole tab), so no new lock.
  onSelectTransaction?: (t: Transaction) => void;
  // [v7.6.45] Vehicle logs for the statement's display-time detail
  // fallback (note-less fuel/maintenance rows). Optional.
  fuelLogs?: FuelLog[];
  maintenanceLogs?: VehicleMaintenance[];
}


// [v7.7.65] Reports grid (user correction 2026-12-19: collapse
// rows were not enough — cards in 3 columns, not full-width long
// cards). Each detail card is a small icon+label tile in a 3-col
// grid; tapping opens its full card across the whole grid width
// (one at a time), tapping again closes it. Nothing is removed.
const REPORT_TILE_ICONS: Record<string, string> = {
  resilience: '🛡️', bills: '🧾', patterns: '🧭', habit: '📅',
  fund: '🛟', category: '🗂️', filters: '🔎', donut: '🍩',
  trend: '📈', comparison: '⚖️', monthly: '🗓️',
};
const ReportSection: React.FC<{
  id: string;
  label: string;
  detail?: string;
  open: boolean;
  onToggle: (id: string) => void;
  children: React.ReactNode;
}> = ({ id, label, detail, open, onToggle, children }) => (
  <div data-report-section={id} className={open ? 'col-span-full' : 'min-w-0'}>
    <button
      type="button"
      aria-expanded={open}
      onClick={() => onToggle(id)}
      // [v7.7.66] h-full ONLY while closed. Open, this cell also
      // holds the detail card, so h-full made the tile itself as
      // tall as tile+card — a huge blank card with the real
      // content pushed below it (user screenshot). Closed tiles
      // still stretch to equal row height.
      className={`w-full ${open ? '' : 'h-full'} min-h-[72px] flex flex-col items-start gap-1 bg-white rounded-2xl border px-2.5 py-2 text-left cursor-pointer ${open ? 'border-violet-400 ring-1 ring-violet-200' : 'border-slate-200 hover:border-slate-300'}`}
    >
      <span className="flex w-full items-center justify-between gap-1">
        <span aria-hidden="true" className="text-lg leading-none">{REPORT_TILE_ICONS[id] ?? '📋'}</span>
        <ChevronDown className={`w-3.5 h-3.5 shrink-0 text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`} />
      </span>
      <span className="min-w-0 text-[12px] sm:text-[13px] font-bold leading-snug text-slate-900">{label}</span>
      {detail && <span data-report-tile-detail={id} className="min-w-0 text-[12px] font-black leading-snug text-violet-700">{detail}</span>}
    </button>
    {open && <div className="mt-2">{children}</div>}
  </div>
);

type SubTab = 'reports' | 'budget' | 'compare';

export const AnalyticsView: React.FC<AnalyticsViewProps> = ({
  transactions, categories, wallets, debts, budgets,
  plan, lang, maxBudgetCategories,
  onAddBudget, onUpdateBudget, onDeleteBudget,
  onOpenUpgradeModal, onSelectTab, initialSubTab,
  selectedWalletIds, selectedWallet, hasExplicitWalletSelection,
  onChangeSelectedWalletIds, onExplicitSelection,
  menuPublicShops, menuPrivateShops, onCreatePotTransfer, onSelectTransaction,
  fuelLogs, maintenanceLogs,
}) => {
  const [subTab, setSubTab] = useState<SubTab>(initialSubTab ?? 'reports');
  const [openReport, setOpenReport] = useState<string | null>(null);
  const toggleReport = (id: string) => setOpenReport((v) => (v === id ? null : id));
  // [v7.7.3] >=768px period/health/budget cards move to the right
  // rail (single-slot MovableCard, never duplicate-mounted).
  const isDesktopUp = useIsDesktopUp();
  // [v7.5.75] The single mounted instance follows the top-level tab:
  // App changes initialSubTab when the user picks Reports / Budget /
  // Compare Price (or the legacy 'analytics' alias), and this syncs
  // the shown section. Internal navigation below goes through
  // goToSubTab so the sidebar highlight stays in sync with content.
  useEffect(() => {
    if (initialSubTab) setSubTab(initialSubTab);
  }, [initialSubTab]);
  const goToSubTab = (t: SubTab) => {
    if (onSelectTab) onSelectTab(t);
    else setSubTab(t);
  };

  // Swipe between Reports / Budget / Compare. stopPropagation keeps
  // the App main-menu swipe from also firing; clamped at both ends.
  const subSwipeRef = useRef<{ x: number; y: number; ignore: boolean } | null>(null);
  const handleSubTouchStart = (e: React.TouchEvent) => {
    e.stopPropagation();
    const t0 = e.touches[0];
    const el = e.target as HTMLElement;
    const ignore = Boolean(
      el.closest('input, textarea, select, [contenteditable], [data-no-swipe], [role="dialog"], .overflow-x-auto, .overflow-x-scroll, canvas, svg'),
    );
    subSwipeRef.current = { x: t0.clientX, y: t0.clientY, ignore };
  };
  const handleSubTouchEnd = (e: React.TouchEvent) => {
    e.stopPropagation();
    const start = subSwipeRef.current;
    subSwipeRef.current = null;
    if (!start || start.ignore) return;
    const t0 = e.changedTouches[0];
    const dx = t0.clientX - start.x;
    const dy = t0.clientY - start.y;
    if (Math.abs(dx) < 70 || Math.abs(dx) < Math.abs(dy) * 2) return;
    const order: SubTab[] = ['reports', 'budget', 'compare'];
    const idx = order.indexOf(subTab);
    const next = dx < 0 ? idx + 1 : idx - 1;
    if (next < 0 || next >= order.length) return;
    goToSubTab(order[next]);
  };

  // [v7.5.60 A-S12] Financial-system toggle for the summary table
  // (Opening/Closing <-> Inflow/Outflow) — the table already supports
  // both, the Transactions tab already toggles it, Analytics did not.
  const [financialSystem, setFinancialSystem] = useState<'inflow_outflow' | 'opening_closing'>('opening_closing');

  // [v7.6.27] Statement period + print state.
  // [v7.6.87] ONE period for the whole Reports tab: this state
  // scopes the Money Lover report block (MlReportBlock, controlled
  // via props), the printed statement, and the Savings Insight
  // Card's period net ([v7.6.81]). Every other card keeps its
  // all-time total. The period card below is the only period
  // control; there is no second, independent period state.
  // Default: the current month, the usual "၁ လတာ စာရင်းရှင်းတမ်း".
  const [statementPeriod, setStatementPeriod] = useState<StatementPeriodId>('thisMonth');
  const [statementStart, setStatementStart] = useState(() =>
    getLocalDateString(new Date(new Date().getFullYear(), new Date().getMonth(), 1)),
  );
  const [statementEnd, setStatementEnd] = useState(() => getLocalDateString(new Date()));
  // [v7.6.92] Statement Smart Filters: in-memory useState only,
  // beside statementPeriod (the period has no persistence either).
  // Default = no filtering, i.e. today's statement exactly.
  const [statementFilters, setStatementFilters] = useState<StatementFilters>(DEFAULT_STATEMENT_FILTERS);
  // [v7.7.63] Optional PDF running-balance column (user order):
  // default OFF, in-memory useState only like the period and the
  // Smart Filters above (statement options do not persist).
  const [statementRunningBalance, setStatementRunningBalance] = useState(false);
  const [printData, setPrintData] = useState<StatementData | null>(null);
  // [v7.6.36] iOS standalone fallback: the statement shown
  // full-screen when window.print() cannot open a print sheet.
  const [printPreview, setPrintPreview] = useState<{
    data: StatementData;
    lang: Lang;
    walletScopeLabel: string;
    filterScopeLabel: string;
  } | null>(null);

  const statementBounds = useMemo(() => {
    // [v7.6.45] Bounds math lives in utils/statementPeriod (pure,
    // unit-tested); this memo is a thin wrapper over it.
    const now = new Date();
    return statementPeriodBounds(statementPeriod, now, { start: statementStart, end: statementEnd });
  }, [statementPeriod, statementStart, statementEnd]);

  // [v7.6.87] Period-card readout: month name + year for the month
  // presets, the ISO range for the rest, All time for 'all'. The
  // custom preset shows its date row instead of this readout.
  const periodReadout = statementPeriodReadout(statementPeriod, statementBounds, lang);

  // [v7.6.36] Print-preview restore: a statement link opened in a
  // real browser tab restores the saved preview and attempts to
  // print (best-effort — the preview's Print button is the
  // fallback if the attempt is ignored). Every tab view mounts
  // on boot, so this runs even when Reports is not the active tab.
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!isPrintPreviewHash(window.location.hash)) return;
    const saved = loadStatementPreview();
    if (!saved) return;
    setPrintPreview({
      data: saved.data,
      lang: saved.lang,
      walletScopeLabel: saved.walletScopeLabel,
      // [v7.6.92] Pre-7.6.92 saved previews carry no filter label:
      // missing = no filters, never a crash.
      filterScopeLabel: saved.filterScopeLabel ?? pick('စစ်ထုတ်မှု မရှိပါ', 'No filters applied', saved.lang),
    });
    const timer = window.setTimeout(() => {
      if (typeof window.print === 'function') window.print();
    }, 600);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const onAfterPrint = () => setPrintData(null);
    window.addEventListener('afterprint', onAfterPrint);
    return () => window.removeEventListener('afterprint', onAfterPrint);
  }, []);

  // [v7.5.68] Per-viewer shared-wallet scope overrides (Dashboard honours
  // them; Analysis did not — see scopedWallets below).
  const { sharedWalletScopeOverrides } = useAuth();

  const walletMap = useMemo(() => buildWalletMap(wallets), [wallets]);

  // [v7.5.60 M-01/E1] Dashboard scope: only "included"
  // (includeInTotals !== false) wallets count in Analysis totals, Donut,
  // Trend and Monthly charts — exactly like the Dashboard's
  // scopedTransactions. Transactions whose wallet cannot be matched are
  // dropped here (Dashboard does the same via scopedWallets).
  // [v7.6.69] The global wallet pick narrows this scope: an explicit
  // Select All means ALL wallets, a subset means exactly that subset,
  // a single pick means that wallet. With no pick the untouched
  // default below (included-only) is unchanged.
  const defaultScopedWallets = useMemo(
    () => wallets.filter((w) => effectiveIncludeInTotals(w, sharedWalletScopeOverrides)),
    [wallets, sharedWalletScopeOverrides]
  );
  const hasGlobalWalletPick =
    hasExplicitWalletSelection ||
    selectedWalletIds.length > 0 ||
    selectedWallet !== 'all';
  const scopedWallets = useMemo(() => {
    if (hasExplicitWalletSelection && wallets.length > 0 && selectedWalletIds.length === wallets.length) {
      return wallets;
    }
    if (selectedWalletIds.length > 0 && selectedWalletIds.length < wallets.length) {
      return wallets.filter((w) => selectedWalletIds.some((id) => isWalletMatch(w, id)));
    }
    if (selectedWallet !== 'all') {
      const single = wallets.find((w) => isWalletMatch(w, selectedWallet));
      return single ? [single] : wallets;
    }
    return defaultScopedWallets;
  }, [wallets, selectedWalletIds, selectedWallet, hasExplicitWalletSelection, defaultScopedWallets]);
  const scopedWalletIds = useMemo(
    () => getMatchingWalletIds(scopedWallets),
    [scopedWallets]
  );
  const excludedWalletCount = wallets.length - defaultScopedWallets.length;
  const scopedTransactions = useMemo(
    () => transactions.filter((t) => scopedWalletIds.has(t.walletId)),
    [transactions, scopedWalletIds]
  );

  // [v7.6.64 repair] Amount-aware so MlReportBlock can convert
  // one split slice at a time (default = the whole record, so all
  // existing single-argument call sites are unchanged).
  const convertTxToMMK = (t: Transaction, amount: number = t.amount) =>
    sharedConvertTxToMMK(walletMap, wallets, t, amount);

  // [v7.6.69] Statement scope label: the picked wallet(s) when a
  // global pick exists (same wording as the filter selector), the
  // included-wallets label otherwise. Used by the PDF export and
  // the iOS print preview alike, so the exported statement always
  // names the scope it was built from.
  const statementScopeLabel = useMemo(() => {
    if (!hasGlobalWalletPick) {
      return pickTpl('ပါဝင်သည့် ပိုက်ဆံအိတ် {0} ခု', 'Included wallets: {0}', lang, defaultScopedWallets.length);
    }
    return getWalletSelectionLabel(wallets, selectedWalletIds, selectedWallet, lang);
  }, [hasGlobalWalletPick, defaultScopedWallets.length, wallets, selectedWalletIds, selectedWallet, lang]);

  // [v7.6.92] Search-index maps for the statement filters — the
  // same construction Records uses (TransactionsView), so the
  // statement search predicate is the Records predicate verbatim.
  // Built as memos here, but the index itself is built ONLY at
  // PDF-button time inside applyStatementFilters.
  const statementCatMap = useMemo(() => new Map(categories.map((c) => [c.id, c])), [categories]);
  const statementSubCatMap = useMemo(() => {
    const map = new Map<string, SubCategory>();
    categories.forEach((c) => {
      (c.subCategories || []).forEach((s) => {
        map.set(s.id, s);
      });
    });
    return map;
  }, [categories]);
  // [v7.6.92] Shop options derive from the scoped transactions
  // only (no shop-list prop exists here): the period is NOT
  // applied, so changing the period never changes the options.
  const statementShopOptions = useMemo(
    () => collectStatementShopOptions(scopedTransactions),
    [scopedTransactions],
  );
  // [v7.6.92] The statement header's filter line, resolved here
  // (StatementPrintView has no categories list) like periodLabel.
  const statementFilterLabel = useMemo(
    () => buildStatementFilterLabel(statementFilters, categories, lang),
    [statementFilters, categories, lang],
  );

  // [v7.6.27] Build the statement from live state at click time:
  // included-wallet scope + the statement period only.
  // [v7.6.92] The Smart Filters run exactly once here, between
  // the wallet scope and buildStatementData: scopedTransactions
  // itself is never mutated, so the screen cards keep using it.
  // [v7.6.69] The transactions are the pick-scoped ones above, so
  // the PDF follows the global pick.
  // [v7.6.36] iOS standalone has no print sheet, so window.print()
  // is a silent no-op there: show the full-screen preview instead.
  // Otherwise mount the portal synchronously (flushSync) and call
  // window.print() in the SAME tap gesture — the old double-rAF
  // effect detached the call from the gesture, which iOS Safari
  // ignores even in browser mode.
  // [v7.7.2 E-06] Statement PDF is Premium-only (user decision
  // 2026-12-14), gated like JSON/CSV/XLSX export. Guest/Free get
  // the existing Premium prompt, never the print path.
  const canExportStatementPdf = plan === 'premium';
  const handlePrintStatement = () => {
    if (!canExportStatementPdf) {
      onOpenUpgradeModal?.();
      return;
    }
    const filteredForStatement = applyStatementFilters(scopedTransactions, statementFilters, {
      catMap: statementCatMap,
      subCatMap: statementSubCatMap,
      walletMap,
    });
    const data = buildStatementData({
      transactions: filteredForStatement,
      categories,
      convertAmount: (tx, amount) => sharedConvertTxToMMK(walletMap, wallets, tx, amount),
      start: statementBounds.start,
      end: statementBounds.end,
      lang,
      fuelLogs,
      maintenanceLogs,
      showRunningBalance: statementRunningBalance,
    });
    const scopeLabel = statementScopeLabel;
    const filterLabel = statementFilterLabel;
    if (isPrintBlockedEnvironment(readPrintEnvironment())) {
      saveStatementPreview({
        data,
        lang,
        walletScopeLabel: scopeLabel,
        filterScopeLabel: filterLabel,
        savedAt: Date.now(),
      });
      setPrintData(null);
      setPrintPreview({ data, lang, walletScopeLabel: scopeLabel, filterScopeLabel: filterLabel });
      return;
    }
    flushSync(() => setPrintData(data));
    if (typeof window.print === 'function') window.print();
  };

  const totalIncome = scopedTransactions
    .filter((t) => t.type === 'income' && !isTransferTransaction(t) && !isReconcileTransaction(t)) // [v7.6.73] Reconcile lines are visible but never counted.
    .reduce((s, t) => s + convertTxToMMK(t), 0);

  const totalExpense = scopedTransactions
    .filter((t) => t.type === 'expense' && !isTransferTransaction(t) && !isReconcileTransaction(t)) // [v7.6.73] Reconcile lines are visible but never counted.
    .reduce((s, t) => s + convertTxToMMK(t), 0);

  // [v7.6.81] Savings card ONLY: the SELECTED period's net, not
  // all-time. Same bounds object and same inclusive YYYY-MM-DD
  // predicate as the printed statement (statementData `inPeriod`):
  // a dateless record belongs to no bounded period but counts when
  // unbounded ('all'). Same type / transfer / reconcile filters as
  // totalIncome/totalExpense above, so the v7.6.73 reconcile no-count
  // rule is unchanged, and the same wallet scope + currency
  // conversion, so the global wallet pick scopes this figure too.
  // totalIncome/totalExpense stay all-time for the Summary Table /
  // ratio below — only this card's figure is period-scoped.
  const inStatementPeriod = (date: string): boolean => {
    if (!date) return statementBounds.start === null && statementBounds.end === null;
    if (statementBounds.start !== null && date < statementBounds.start) return false;
    if (statementBounds.end !== null && date > statementBounds.end) return false;
    return true;
  };
  const periodIncome = scopedTransactions
    .filter((t) => t.type === 'income' && !isTransferTransaction(t) && !isReconcileTransaction(t) && inStatementPeriod(t.date)) // [v7.6.73] Reconcile lines are visible but never counted.
    .reduce((s, t) => s + convertTxToMMK(t), 0);
  const periodExpense = scopedTransactions
    .filter((t) => t.type === 'expense' && !isTransferTransaction(t) && !isReconcileTransaction(t) && inStatementPeriod(t.date)) // [v7.6.73] Reconcile lines are visible but never counted.
    .reduce((s, t) => s + convertTxToMMK(t), 0);
  const periodNetSavings = periodIncome - periodExpense;

  // [v7.6.81] Savings card gate: the card renders ONLY when at least
  // one NON-archived Savings Pot exists. The stored list is read fresh
  // on every render through the same key/sanitiser SavingsPots uses,
  // so creating/archiving a pot in the Budget sub-tab is reflected
  // when Reports renders again. Balance/contributions do not matter.
  // [v7.6.101] Re-read the stored pots list when a remote adoption
  // (or a wallet send-to-pot) rewrites it, so the savings card
  // follows the adopted list without a remount.
  const [, setPotsTick] = useState(0);
  useEffect(() => {
    const onPotsChanged = () => setPotsTick((t) => t + 1);
    window.addEventListener(SAVINGS_POTS_CHANGED_EVENT, onPotsChanged);
    return () => window.removeEventListener(SAVINGS_POTS_CHANGED_EVENT, onPotsChanged);
  }, []);
  const showSavingsCard = hasOpenSavingsPot(loadLocalSavingsPots());

  // [v7.6.72] Health-only sums: reconcile adjustments are excluded from
  // the health inputs ONLY. totalIncome/totalExpense above stay untouched
  // [v7.5.55 D13] Same wallet scope as the Dashboard: exclude "separate"
  // (includeInTotals === false) wallets from the health inputs.
  // [v7.6.69] The pick-scoped wallets: identical to the default
  // scope when no pick exists.
  const totalWalletBalance = scopedWallets
    .reduce(
      (s, w) => s + convertToMMK(w.balance, w.currency, w.exchangeRate), 0
    );

  // [v7.5.55 D3] Current-month income/expense ONLY for the Monthly Savings
  // Goal — the all-time totals above made every established user
  // permanently "achieved". Local month key, never toISOString (UTC).
  const currentMonthKey = (() => {
    const n = new Date();
    return `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, '0')}`;
  })();
  const currentMonthIncome = scopedTransactions
    .filter((t) => t.type === 'income' && !isTransferTransaction(t) && !isReconcileTransaction(t) && t.date?.startsWith(currentMonthKey)) // [v7.6.73] Reconcile lines are visible but never counted.
    .reduce((s, t) => s + convertTxToMMK(t), 0);
  const currentMonthExpense = scopedTransactions
    .filter((t) => t.type === 'expense' && !isTransferTransaction(t) && !isReconcileTransaction(t) && t.date?.startsWith(currentMonthKey)) // [v7.6.73] Reconcile lines are visible but never counted.
    .reduce((s, t) => s + convertTxToMMK(t), 0);

  const activeDebts = debts.filter((d) => d.status === 'active');

  // [v7.5.68 M-01] Debts follow the same wallet scope as the Dashboard
  // hero health badge: a debt tied to a Separate (out-of-scope) wallet
  // must not move the Analytics health tier. Debts with no wallet id
  // are not tied to any wallet, so they stay included.
  const scopedActiveDebts = activeDebts.filter(
    (d) => !d.walletId || scopedWallets.some((w) => isWalletMatch(w, d.walletId))
  );

  const convertDebtToMMK = (d: Debt) => {
    let w = walletMap.get(d.walletId);
    if (!w) w = wallets.find((wall) => isWalletMatch(wall, d.walletId));
    return convertToMMK(Math.max(0, d.totalAmount - d.paidAmount), w?.currency, w?.exchangeRate);
  };

  const totalReceivable = scopedActiveDebts.filter((d) => d.type === 'receivable').reduce((s, d) => s + convertDebtToMMK(d), 0);
  const totalPayable = scopedActiveDebts.filter((d) => d.type === 'payable').reduce((s, d) => s + convertDebtToMMK(d), 0);

  // [v7.6.95] Explain + pace inputs. Same scope as every total
  // above: scopedTransactions, statementBounds (the ONE period),
  // convertTxToMMK, totalWalletBalance, scopedActiveDebts.
  // Reconcile + transfer records are excluded by the helpers,
  // exactly as above. All memos key on the period change.
  const wiseflowToday = getLocalDateString(new Date());
  const prevBounds = useMemo(
    () => previousBounds(statementBounds),
    [statementBounds],
  );
  const periodTransactions = useMemo(
    () => scopedTransactions.filter((t) => inStatementPeriod(t.date)),
    [scopedTransactions, statementBounds],
  );
  const prevTransactions = useMemo(
    () => (prevBounds ? scopedTransactions.filter((t) => inBounds(t.date, prevBounds)) : []),
    [scopedTransactions, prevBounds],
  );
  const hasCountedPeriodRecords = useMemo(
    () => periodTransactions.some((t) => !isTransferTransaction(t) && !isReconcileTransaction(t)),
    [periodTransactions],
  );
  const prevIncome = useMemo(
    () => prevTransactions
      .filter((t) => t.type === 'income' && !isTransferTransaction(t) && !isReconcileTransaction(t))
      .reduce((s, t) => s + convertTxToMMK(t), 0),
    [prevTransactions],
  );
  const prevExpense = useMemo(
    () => prevTransactions
      .filter((t) => t.type === 'expense' && !isTransferTransaction(t) && !isReconcileTransaction(t))
      .reduce((s, t) => s + convertTxToMMK(t), 0),
    [prevTransactions],
  );
  const topCategory = useMemo(
    () => topCategoryChange(periodTransactions, prevTransactions, convertTxToMMK),
    [periodTransactions, prevTransactions],
  );
  const largestExpense = useMemo(
    () => largestExpenseRecord(periodTransactions, convertTxToMMK),
    [periodTransactions],
  );
  const localPots = loadLocalSavingsPots();
  const potSaved = useMemo(
    () => localPots.filter((p) => p.archived !== true).reduce((s, p) => s + getSavedAmount(p), 0),
    // localPots is re-read on every render (same as showSavingsCard).
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [scopedTransactions, transactions],
  );
  const hasOpenPot = hasOpenSavingsPot(localPots);
  const essentialsPrevMonth = useMemo(
    () => essentialsSpend(scopedTransactions, prevMonthKey(wiseflowToday), convertTxToMMK),
    [scopedTransactions, wiseflowToday],
  );
  const potTransfers = useMemo(
    () => potTransferExpense(periodTransactions, convertTxToMMK),
    [periodTransactions],
  );
  // [v7.7.4] Bills hub (#2): derived from scoped records + scoped
  // payable debts. Repeating bills due this cycle extend the ONE
  // requiredThisCycle figure (debt bills are already in it via the
  // debts argument — never double-counted).
  const bills = useMemo(
    () =>
      allBills(
        scopedTransactions,
        scopedActiveDebts.map((d) => ({
          id: d.id,
          personName: d.personName,
          type: d.type,
          status: d.status,
          dueDate: d.dueDate,
          walletId: d.walletId,
          remainingMMK: convertDebtToMMK(d),
        })),
        wiseflowToday,
        convertTxToMMK,
      ),
    [scopedTransactions, scopedActiveDebts, wiseflowToday],
  );
  const debtsDueThisCycle = useMemo(
    () =>
      requiredThisCycle(
        scopedActiveDebts.map((d) => ({
          type: d.type,
          status: d.status,
          dueDate: d.dueDate,
          remainingMMK: convertDebtToMMK(d),
        })),
        wiseflowToday,
        billsRequiredThisCycle(bills, wiseflowToday),
      ),
    [scopedActiveDebts, wiseflowToday, bills],
  );
  const todayFigures = useMemo(
    // [v7.7.64] Budget pace/commitments follow an explicit pick
    // (wallet-specific budgets of the picked wallets only);
    // default/all unchanged.
    () => todayBudgetFigures(
      scopeBudgetsToPick(budgets, wallets, selectedWalletIds, selectedWallet),
      scopeByWalletId(transactions, wallets, selectedWalletIds, selectedWallet),
      wallets, walletMap, convertTxToMMK, wiseflowToday),
    [budgets, transactions, wallets, walletMap, wiseflowToday, selectedWalletIds, selectedWallet],
  );
  const budgetCommitments = useMemo(
    () => remainingBudgetCommitments(todayFigures),
    [todayFigures],
  );
  const safeResult = useMemo(
    () => safeToSpend(totalWalletBalance, debtsDueThisCycle, budgetCommitments),
    [totalWalletBalance, debtsDueThisCycle, budgetCommitments],
  );
  const budgetDisplayName = (b: BudgetConfig): string => {
    if (b.categoryId === 'cat_general_unbudgeted') {
      return pick('အထွေထွေ (အခြား အသုံးစရိတ်များ)', 'General & Others', lang);
    }
    const cat = statementCatMap.get(b.categoryId);
    const base = cat ? nameOf(cat, lang) : b.categoryId;
    const count = getBudgetCategoryIds(b).length;
    return count > 1 ? `${base} (+${count - 1})` : base;
  };
  const paceByBudget = useMemo(
    () =>
      todayFigures.map((f) => ({
        figure: f,
        pace: budgetPace(f.spent, f.limitMMK, f.windowStart, f.windowEnd, wiseflowToday),
      })),
    [todayFigures, wiseflowToday],
  );
  const overPaceName =
    paceByBudget.find((p) => p.pace.status === 'behind')?.figure.budget ?? null;
  const aheadBudget =
    paceByBudget.find((p) => p.pace.status === 'ahead' && p.pace.remaining > 0)?.figure.budget ?? null;
  const hourData = useMemo(
    () => hourBuckets(periodTransactions, convertTxToMMK),
    [periodTransactions],
  );
  const creepData = useMemo(
    () => creepGroups(scopedTransactions, convertTxToMMK, wiseflowToday),
    [scopedTransactions, wiseflowToday],
  );
  const leakData = useMemo(
    () => smallLeaks(scopedTransactions, convertTxToMMK, wiseflowToday),
    [scopedTransactions, wiseflowToday],
  );
  const leakCategoryNames = useMemo(() => {
    const names: Record<string, string> = {};
    for (const g of leakData) {
      const cat = statementCatMap.get(g.categoryId);
      names[g.categoryId] = cat ? nameOf(cat, lang) : g.categoryId;
    }
    return names;
  }, [leakData, lang]);
  const creepCategoryNames = useMemo(() => {
    const names: Record<string, string> = {};
    for (const g of creepData) {
      const cat = statementCatMap.get(g.categoryId);
      names[g.categoryId] = cat ? nameOf(cat, lang) : g.categoryId;
    }
    return names;
  }, [creepData, lang]);
  const nextMove = buildNextMove({
    overPaceBudgetName: overPaceName ? budgetDisplayName(overPaceName) : null,
    creepShopName: creepData[0]?.shopName ?? null,
    lateNightCluster: hourData.lateNightCluster,
    budgetCount: scopeBudgetsToPick(budgets, wallets, selectedWalletIds, selectedWallet).length,
    periodExpense,
    aheadBudgetName: aheadBudget ? budgetDisplayName(aheadBudget) : null,
    hasOpenPot,
  });
  const resilience = useMemo(
    () =>
      computeResilienceScore({
        periodIncome,
        periodExpense,
        prevPeriodExpense: prevBounds ? prevExpense : null,
        payableRemaining: totalPayable,
        potSaved,
        essentialsPrevMonth,
        potTransferExpense: potTransfers,
        budgets: todayFigures,
        hasPeriodRecord: hasCountedPeriodRecords,
      }),
    [periodIncome, periodExpense, prevBounds, prevExpense, totalPayable, potSaved, essentialsPrevMonth, potTransfers, todayFigures, hasCountedPeriodRecords],
  );
  const essentialsNames = ESSENTIAL_CATEGORY_IDS.map((id) => {
    const cat = statementCatMap.get(id);
    return cat ? nameOf(cat, lang) : id;
  }).join(', ');

  // [v7.7.4] Action Center (#6): max 3 calm suggestions. Budget
  // pace fact is today-anchored (paceByBudget), matching the
  // pinned pace split; the summary next-move above is untouched.
  const bufferPillar = resilience.pillars.find((p) => p.id === 'buffer');
  const suggestedActions = buildActions({
    overdueBillName: bills.find((b) => b.daysUntil < 0)?.name ?? null,
    overdueDays: bills.find((b) => b.daysUntil < 0)?.daysUntil ?? 0,
    dueSoonBillName:
      bills.find((b) => b.daysUntil >= 0 && b.daysUntil <= 7)?.name ?? null,
    dueSoonDays: bills.find((b) => b.daysUntil >= 0 && b.daysUntil <= 7)?.daysUntil ?? 0,
    leakBillName: bills.find((b) => b.leaks.length > 0)?.name ?? null,
    overPaceBudgetName: overPaceName ? budgetDisplayName(overPaceName) : null,
    safeNegative: safeResult.shortfall > 0 && hasCountedPeriodRecords,
    budgetCount: budgets.length,
    periodExpense,
    bufferScore: bufferPillar?.included ? bufferPillar.score : null,
    hasOpenPot,
  });
  const handleChooseAction = (kind: ActionKind) => {
    if (kind === 'budget-over-pace' || kind === 'no-budget' || kind === 'buffer-low') {
      goToSubTab('budget');
    } else {
      // Bill steps (overdue / due soon / leak / safe-negative)
      // point at the bills hub on THIS page — debt bills there
      // carry their own Open-debts button. Sending a repeating
      // bill to the Debts tab would land in the wrong place.
      setOpenReport('bills');
      requestAnimationFrame(() => document.getElementById('bills-hub-card')?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
    }
  };
  // One-tap paid for a repeating bill: a normal expense through
  // the existing creation path, only when the user taps.
  const handleMarkBillPaid = (bill: BillItem): boolean => {
    if (!onCreatePotTransfer) return false;
    const id = onCreatePotTransfer({
      type: 'expense',
      amount: Math.round(bill.rawAmount),
      category: bill.categoryId,
      walletId: bill.walletId,
      date: wiseflowToday,
      note: bill.name,
    });
    return id !== null;
  };

  return (
    <div className="space-y-3" onTouchStart={handleSubTouchStart} onTouchEnd={handleSubTouchEnd}>
      {/* [v7.5.75] Mobile-only switcher (desktop uses DesktopNavRail). */}
      <SegmentedPill<'reports' | 'budget' | 'compare'>
        role="tablist"
        ariaLabel={pick('ခွဲခြမ်းစိတ်ဖြာမှု ကဏ္ဍ', 'Analytics sub-tabs', lang)}
        containerClassName="bg-white rounded-2xl border border-slate-200 p-1 flex gap-1 md:hidden"
        pillRadiusClassName="rounded-xl"
        value={subTab}
        onChange={(next) => goToSubTab(next)}
        options={[
          {
            id: 'reports',
            role: 'tab',
            activePillClassName: 'bg-violet-600 shadow-sm',
            activeTextClassName: 'text-white',
            inactiveTextClassName: 'text-slate-600 hover:bg-slate-50/70',
            buttonClassName: 'flex-1 py-2 font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 whitespace-nowrap',
            label: (
              <>
                <BarChart3 className="w-4 h-4" />
                {pick('အစီရင်ခံစာ', 'Reports', lang)}
              </>
            ),
          },
          {
            id: 'budget',
            role: 'tab',
            activePillClassName: 'bg-violet-600 shadow-sm',
            activeTextClassName: 'text-white',
            inactiveTextClassName: 'text-slate-600 hover:bg-slate-50/70',
            buttonClassName: 'flex-1 py-2 font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 whitespace-nowrap',
            label: (
              <>
                <Wallet className="w-4 h-4" />
                {pick('ဘတ်ဂျက်', 'Budget', lang)}
              </>
            ),
          },
          {
            id: 'compare',
            role: 'tab',
            activePillClassName: 'bg-amber-600 shadow-sm',
            activeTextClassName: 'text-white',
            inactiveTextClassName: 'text-slate-600 hover:bg-slate-50/70',
            buttonClassName: 'flex-1 py-2 font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 whitespace-nowrap',
            label: (
              <>
                <ShoppingBag className="w-4 h-4" />
                {pick('ဈေးနှိုင်းယှဉ်', 'Compare', lang)}
              </>
            ),
          },
        ]}
      />
      {/* [v7.5.60 M-01] Scope note — Separate wallets are excluded from
          every total on this screen, same as the Dashboard. Shown
          only for the untouched default scope: with a global pick
          the picker trigger below names the pick instead. */}
      {excludedWalletCount > 0 && !hasGlobalWalletPick && (
        <p className="text-[11px] text-slate-500 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
          {pickTpl('ပါဝင်သည့် ပိုက်ဆံအိတ် {0} ခု (သီးသန့် {1} ခု မပါ) — စုစုပေါင်း အားလုံးမှာ ပါဝင်သည့် အိတ်များသာ တွက်ထားပါသည်', 'Included wallets: {0} (Separate: {1} excluded) — all totals on this screen count included wallets only', lang, defaultScopedWallets.length, excludedWalletCount)}
        </p>
      )}

      {/* REPORTS SUB-TAB */}
      {subTab === 'reports' && (
        <div className="space-y-3">
          {/* [v7.6.69] Wallet picker — the same MultiWalletSelector
              Records uses, bound to the ONE global pick: changing
              it here changes Dashboard, Records and Debts too, and
              a pick made there shows here. It scopes every total
              on this tab and the statement PDF below. */}
          {/* [v7.7.38] Wallet + period on ONE row (user order
              2026-12-17): period is a dropdown (one at a time,
              same eight options/behaviour as the old chips) beside
              the wallet selector, saving the whole period card.
              Custom reveals the same two date inputs below. */}
          <div className="flex items-stretch gap-2" data-report-wallet-period-row="true">
            <div className="flex-1 min-w-0">
              <MultiWalletSelector
                wallets={wallets}
                selectedWalletIds={selectedWalletIds}
                onChangeSelectedWalletIds={onChangeSelectedWalletIds}
                onExplicitSelection={onExplicitSelection}
                lang={lang}
                compact
              />
            </div>
            {/* [v7.7.65] PDF at the TOP, between Wallet and Month
                (user order) — no big statement card below. The
                running-balance switch rides beside it. */}
            <button
              type="button"
              onClick={handlePrintStatement}
              data-report-pdf-top="true"
              className="shrink-0 min-h-[44px] px-2.5 sm:px-3.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-bold text-xs sm:text-sm whitespace-nowrap shadow-xs transition-all active:scale-[0.99] cursor-pointer"
            >
              <span className="sm:hidden">🖨️ PDF</span>
              <span className="hidden sm:inline">{canExportStatementPdf
                ? pick('🖨️ PDF ထုတ်ယူမည်', '🖨️ Export PDF', lang)
                : pick('🖨️ PDF ထုတ်ယူမည် (Premium)', '🖨️ Export PDF (Premium)', lang)}</span>
            </button>
            <div className="shrink-0 flex flex-col items-center justify-center gap-0.5" data-running-balance-label="true" title={pick('ဖွင့်လျှင် PDF မှာ စာရင်းတစ်ကြောင်းချင်းအပြီး လက်ကျန်ကို အစဉ်လိုက် ပြပေးပါသည်', 'When on, the PDF shows the balance after every record, in order', lang)}>
              <button
                type="button"
                role="switch"
                aria-checked={statementRunningBalance}
                aria-label={pick('လက်ကျန် ကော်လံ ပြမည်', 'Show running balance', lang)}
                data-statement-running-balance="true"
                onClick={() => setStatementRunningBalance((v) => !v)}
                className={`shrink-0 w-11 h-6 rounded-full p-0.5 transition-colors ${statementRunningBalance ? 'bg-violet-600' : 'bg-slate-300'}`}
              >
                <span className={`block w-5 h-5 rounded-full bg-white shadow transition-transform ${statementRunningBalance ? 'translate-x-5' : ''}`} />
              </button>
              <span className="text-[9px] leading-[1.25] font-bold text-slate-600 text-center max-w-[64px]">
                {pick('လက်ကျန် အစဉ်လိုက် ⓘ', 'Running balance ⓘ', lang)}
              </span>
            </div>
            <select
              aria-label={pick('ကာလ', 'Period', lang)}
              data-report-period-select="true"
              value={statementPeriod}
              onChange={(e) => { const value = e.target.value as StatementPeriodId; setStatementPeriod(value); }}
              className="shrink-0 w-[92px] sm:w-[170px] min-h-[44px] border border-slate-200 rounded-xl px-2 text-xs font-bold text-slate-900 focus:outline-none bg-white truncate"
            >
              {(
                [
                  ['day', pick('ဒီနေ့', 'Today', lang)],
                  ['week', pick('ဒီအပတ်', 'This week', lang)],
                  ['thisMonth', pick('ဒီလ', 'This month', lang)],
                  ['lastMonth', pick('ပြီးခဲ့တဲ့လ', 'Last month', lang)],
                  ['quarter', pick('ဒီသုံးလပတ်', 'This quarter', lang)],
                  ['year', pick('ဒီနှစ်', 'This year', lang)],
                  ['all', pick('အချိန်အားလုံး', 'All time', lang)],
                  ['custom', pick('စိတ်ကြိုက်', 'Custom', lang)],
                ] as const
              ).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>
          {statementPeriod === 'custom' && (
            <div className="flex items-center gap-2 text-xs font-bold text-slate-600">
              <input
                type="date"
                value={statementStart}
                onChange={(e) => {
                  const v = e.target.value;
                  setStatementStart(v);
                  if (v && statementEnd && v > statementEnd) setStatementEnd(v);
                }}
                className="min-w-0 flex-1 min-h-[44px] border border-slate-200 rounded-lg px-2 focus:outline-none bg-white"
              />
              <span aria-hidden="true">→</span>
              <input
                type="date"
                value={statementEnd}
                onChange={(e) => {
                  const v = e.target.value;
                  setStatementEnd(v);
                  if (v && statementStart && v < statementStart) setStatementStart(v);
                }}
                className="min-w-0 flex-1 min-h-[44px] border border-slate-200 rounded-lg px-2 focus:outline-none bg-white"
              />
            </div>
          )}
          {/* [v7.6.95] Plain-language summary, resilience score and
              spending patterns — inside Reports, driven by the ONE
              period card above. Same Analytics gating as today. */}
          <MovableCard slot={isDesktopUp ? 'analytics-period' : null}>
          <PeriodSummaryCard
            lang={lang}
            periodLabel={periodReadout}
            isEmpty={!hasCountedPeriodRecords}
            income={periodIncome}
            expense={periodExpense}
            prevIncome={prevBounds ? prevIncome : null}
            prevExpense={prevBounds ? prevExpense : null}
            topCategoryName={
              topCategory ? (statementCatMap.get(topCategory.categoryId) ? nameOf(statementCatMap.get(topCategory.categoryId)!, lang) : topCategory.categoryId) : null
            }
            topCategoryAmount={topCategory?.amount ?? 0}
            topCategoryChangePct={topCategory?.changePct ?? null}
            largestAmount={largestExpense?.amount ?? null}
            largestDate={largestExpense?.date ?? null}
            nextMove={nextMove}
            balance={totalWalletBalance}
            required={debtsDueThisCycle}
            commitments={budgetCommitments}
            safeAmount={safeResult.safe}
            safeShortfall={safeResult.shortfall}
          />
          </MovableCard>
          <ActionCenterCard
            lang={lang}
            actions={suggestedActions}
            onChoose={handleChooseAction}
          />
          <div className="grid grid-cols-3 gap-2 items-stretch" data-report-grid="main">
          <ReportSection id="resilience" detail={resilience.score === null ? undefined : String(resilience.score)} label={pick('ခံနိုင်ရည်အဆင့်', 'Resilience Score', lang)} open={openReport === 'resilience'} onToggle={toggleReport}>
<ResilienceScoreCard
            lang={lang}
            score={resilience.score}
            pillars={resilience.pillars}
            essentialsNames={essentialsNames}

          />
          </ReportSection>
          <ReportSection id="bills" detail={bills.length + ' ' + pick('ခု', 'bills', lang)} label={pick('ဘေလ်နှင့် လစဉ်ကြေးများ', 'Bills & subscriptions', lang)} open={openReport === 'bills'} onToggle={toggleReport}>
<div id="bills-hub-card">
          <BillsHubCard
            lang={lang}
            bills={bills}
            onMarkPaid={onCreatePotTransfer ? handleMarkBillPaid : undefined}
            onOpenDebts={onSelectTab ? () => onSelectTab('debts') : undefined}
          />
          </div>
          </ReportSection>
          <ReportSection id="patterns" label={pick('သုံးစွဲမှု ပုံစံများ', 'Spending patterns', lang)} open={openReport === 'patterns'} onToggle={toggleReport}>
<SpendingPatternCard
            lang={lang}
            hours={hourData}
            creep={creepData}
            creepCategoryNames={creepCategoryNames}
            leaks={leakData}
            leakCategoryNames={leakCategoryNames}
          />
          </ReportSection>
          <ReportSection id="habit" label={pick('မှတ်တမ်းတင်တဲ့ အလေ့အထ', 'Recording habit', lang)} open={openReport === 'habit'} onToggle={toggleReport}>
<HabitCard lang={lang} transactions={scopedTransactions} today={wiseflowToday} />
          </ReportSection>
          <ReportSection id="fund" label={pick('အရေးပေါ် ရန်ပုံငွေ ခန့်မှန်းချက်', 'Emergency fund estimate', lang)} open={openReport === 'fund'} onToggle={toggleReport}>
<EmergencyFundCard
            lang={lang}
            transactions={scopedTransactions}
            convertTxToMMK={convertTxToMMK}
            today={wiseflowToday}
            currentSaved={potSaved}
          />
          </ReportSection>

          {/* [v7.6.64] Money Lover report (balance → net + bar →
              donuts → category rows), period-controlled by the
              period card above. The statement, health and chart
              sections below keep their all-time totals unchanged. */}
          <ReportSection id="category" detail={formatLakhs(totalWalletBalance, lang)} label={pick('ကဏ္ဍ အစီရင်ခံစာ', 'Category Report', lang)} open={openReport === 'category'} onToggle={toggleReport}>
<MlReportBlock
            transactions={scopedTransactions}
            categories={categories}
            wallets={wallets}
            lang={lang}
            totalWalletBalance={totalWalletBalance}
            convertTxToMMK={convertTxToMMK}
            period={statementPeriod}
            periodStart={statementStart}
            periodEnd={statementEnd}
          />
          </ReportSection>

          {/* [v7.6.92] Smart Filters for the statement PDF only:
              Reports sub-tab, between the report block and the
              Statement card. No filter props reach MlReportBlock
              or any screen card below. */}
          <ReportSection id="filters" label={pick('စာရင်းရှင်းတမ်း စစ်ထုတ်မှုများ', 'Statement filters', lang) + (JSON.stringify(statementFilters) !== JSON.stringify(DEFAULT_STATEMENT_FILTERS) ? ' •' : '')} open={openReport === 'filters'} onToggle={toggleReport}>
<StatementFilterCard
            filters={statementFilters}
            onChange={setStatementFilters}
            categories={categories}
            transactions={scopedTransactions}
            shopOptions={statementShopOptions}
            lang={lang}
          />
          </ReportSection>

          </div>

          {/* Insight Cards */}
          <div className="grid grid-cols-3 gap-2.5">
            {/* [v7.6.81] Savings card renders ONLY with an open Savings
                Pot (see showSavingsCard). Grid definition unchanged:
                with no open pot the third cell simply stays empty. */}
            {showSavingsCard && (
            <ClayCategoryCard
              type="alpha"
              title={pick('စုငွေ', 'Savings', lang)}
              // [v7.5.60 E2] Lakhs, not full kyat — a 13-char full-kyat
              // value overflows the ~106px card on a 390px phone. The
              // exact kyat value is the card's title tooltip.
              // [v7.6.81] Selected-period net, not all-time.
              subtitle={formatLakhs(periodNetSavings, lang)}
              subtitleTitle={formatMMK(periodNetSavings)}
              badge="Net"
              // [v7.5.55 D27] Was onSelectTab('analytics') while already on
              // Analytics (a no-op). Now opens the Budget tab, where the
              // Monthly Savings Goal card lives. [v7.5.75] Budget is a
              // top-level tab now, so this goes through goToSubTab.
              onClick={() => goToSubTab('budget')}
            />
            )}
            <ClayCategoryCard
              type="avatar"
              title={pick('အကြွေး', 'Debts', lang)}
              // [v7.5.55 D27] Count ACTIVE debts only, not settled ones.
              subtitle={scopedActiveDebts.length + ' ' + (pick('ခု', 'items', lang))}
              badge="Debts"
              onClick={() => onSelectTab && onSelectTab('debts')}
            />
            <ClayCategoryCard
              type="clipboard"
              title={pick('မှတ်တမ်း', 'Records', lang)}
              subtitle={scopedTransactions.filter((t) => !isTransferTransaction(t) && !isReconcileTransaction(t)).length + ' ' + (pick('ခု', 'entries', lang))}
              badge="Total"
              onClick={() => onSelectTab && onSelectTab('transactions')}
            />
          </div>

          {/* [v7.5.60 A-S12] Financial-system toggle — same two views as
              the Transactions tab. */}
          <SegmentedPill<'opening_closing' | 'inflow_outflow'>
            ariaLabel={pick('စာရင်းပုံစံ', 'Financial system', lang)}
            containerClassName="flex items-center gap-1 bg-slate-100 p-1 rounded-xl self-start text-xs font-bold"
            pillRadiusClassName="rounded-lg"
            value={financialSystem}
            onChange={(next) => setFinancialSystem(next)}
            options={[
              {
                id: 'opening_closing',
                activePillClassName: 'bg-white shadow-2xs',
                activeTextClassName: 'text-slate-900',
                inactiveTextClassName: 'text-slate-500 hover:text-slate-800',
                buttonClassName: 'px-3 py-1.5',
                label: pick('အစ / အဆုံး လက်ကျန်', 'Opening / Closing', lang),
              },
              {
                id: 'inflow_outflow',
                activePillClassName: 'bg-white shadow-2xs',
                activeTextClassName: 'text-slate-900',
                inactiveTextClassName: 'text-slate-500 hover:text-slate-800',
                buttonClassName: 'px-3 py-1.5',
                label: pick('ဝင်ငွေ / ထွက်ငွေ', 'Inflow / Outflow', lang),
              },
            ]}
          />

          {/* Summary Table */}
          <FinancialSummaryTable
            income={totalIncome}
            expense={totalExpense}
            incomeCount={scopedTransactions.filter((t) => t.type === 'income' && !isTransferTransaction(t) && !isReconcileTransaction(t)).length}
            expenseCount={scopedTransactions.filter((t) => t.type === 'expense' && !isTransferTransaction(t) && !isReconcileTransaction(t)).length}
            selectedWallets={scopedWallets}
            transactions={scopedTransactions}
            lang={lang}
            financialSystem={financialSystem}
            onChangeFinancialSystem={setFinancialSystem}
          />

          {/* Income vs Expense Ratio */}
          <div className="bg-white p-3 rounded-2xl border border-slate-200">
            <h3 className="font-bold text-sm text-slate-900 mb-1.5">
              {pick('ဝင်ငွေနှင့် ထွက်ငွေ အချိုး', 'Income vs Expense Ratio', lang)}
            </h3>
            {totalIncome + totalExpense > 0 ? (
              <div className="space-y-3">
                <div className="h-4 rounded-full overflow-hidden flex bg-slate-100">
                  <div style={{ width: ((totalIncome / (totalIncome + totalExpense)) * 100) + '%' }} className="bg-emerald-500" />
                  <div style={{ width: ((totalExpense / (totalIncome + totalExpense)) * 100) + '%' }} className="bg-rose-500" />
                </div>
                <div className="flex items-center justify-between text-xs text-slate-600">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <div className="w-3 h-3 rounded-full bg-emerald-500 shrink-0" />
                    <span className="truncate" title={formatMMK(totalIncome)}>{Math.round((totalIncome / (totalIncome + totalExpense)) * 100)}% ({formatLakhs(totalIncome, lang)})</span>
                  </div>
                  <div className="flex items-center gap-1.5 min-w-0">
                    <div className="w-3 h-3 rounded-full bg-rose-500 shrink-0" />
                    <span className="truncate" title={formatMMK(totalExpense)}>{Math.round((totalExpense / (totalIncome + totalExpense)) * 100)}% ({formatLakhs(totalExpense, lang)})</span>
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-400 py-3 text-center">{pick('မှတ်တမ်းမရှိသေး', 'No records yet', lang)}</p>
            )}
          </div>

          {/* [v7.7.3] Charts 2-up in the centre column at xl+
              (centre 608px at xl); stacked exactly as before below. */}
          <div className="grid grid-cols-3 gap-2 items-stretch" data-report-grid="charts">
          {/* Donut Chart */}
          <ReportSection id="donut" label={pick('ယခုလ ထွက်ငွေ ကဏ္ဍအလိုက် Donut ဇယား', 'Current month expense donut chart', lang)} open={openReport === 'donut'} onToggle={toggleReport}>
<CurrentMonthExpenseDonutChart
            transactions={scopedTransactions}
            categories={categories}
            wallets={wallets}
            lang={lang}
            onSelectTransaction={onSelectTransaction}
          />
          </ReportSection>

          {/* Trend Line Chart */}
          <ReportSection id="trend" label={pick('လွန်ခဲ့သော ၆ လအတွင်း ကဏ္ဍအလိုက် ထွက်ငွေ Trends', '6-Month Spending Trends Across Categories', lang)} open={openReport === 'trend'} onToggle={toggleReport}>
<CategorySpendingTrendLineChart
            transactions={scopedTransactions}
            categories={categories}
            wallets={wallets}
            lang={lang}
          />
          </ReportSection>

          {/* Monthly Comparison */}
          <ReportSection id="comparison" label={pick('လအလိုက် အသုံးစရိတ် နှိုင်းယှဉ်ချက်', 'Monthly Spending Comparison', lang)} open={openReport === 'comparison'} onToggle={toggleReport}>
<MonthlyComparisonCard
            transactions={scopedTransactions}
            categories={categories}
            wallets={wallets}
            lang={lang}
            onViewDetails={() => onSelectTab && onSelectTab('transactions')}
          />
          </ReportSection>

          {/* Monthly Summary */}
          <ReportSection id="monthly" label={pick('လစဉ် ဝင်ငွေ/ထွက်ငွေ ဇယား', 'Monthly Income & Expense Chart', lang)} open={openReport === 'monthly'} onToggle={toggleReport}>
<MonthlySummaryChart
            transactions={scopedTransactions}
            categories={categories}
            wallets={wallets}
            lang={lang}
          />
          </ReportSection>
          </div>
        </div>
      )}

      {/* COMPARE PRICE SUB-TAB — [v7.5.60 M-04] its own tab, not under Budget */}
      {subTab === 'compare' && (
        <ItemPriceAnalyticsView
          transactions={scopedTransactions}
          categories={categories}
          wallets={wallets}
          plan={plan}
          lang={lang}
          onOpenUpgradeModal={onOpenUpgradeModal}
          menuPublicShops={menuPublicShops}
          menuPrivateShops={menuPrivateShops}
          onSelectTab={onSelectTab}
        />
      )}

      {/* BUDGET SUB-TAB */}
      {subTab === 'budget' && (
        <div className="space-y-3">
          <MonthlySavingsTarget
            income={currentMonthIncome}
            expense={currentMonthExpense}
            lang={lang}
            plan={plan}
            onOpenUpgrade={onOpenUpgradeModal}
          />

          {/* [v7.6.09] Named savings pots — BELOW the monthly target.
              For guests the whole view is replaced by App's lock
              card, with the same section rendered below it there —
              so pots stay reachable for everyone. [v7.6.13] The
              wallet list + categories + creation callback come from
              App, so a picked wallet really moves money here too. */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-3 items-start">
          <SavingsPots lang={lang} wallets={wallets} categories={categories} onCreatePotTransfer={onCreatePotTransfer} />

          {/* [v7.5.60 M-01] Daily limit must use the same scoped
              transactions as the rest of Analytics — raw `transactions`
              included Separate wallets and disagreed with the Dashboard. */}
          <DailySpendingLimitCard
            transactions={scopedTransactions}
            wallets={wallets}
            lang={lang}
          />
          </div>

          <MovableCard slot={isDesktopUp ? 'analytics-budget' : null}>
            <CurrentMonthBudgetSummaryCard
              budgets={scopeBudgetsToPick(budgets, wallets, selectedWalletIds, selectedWallet) as any}
              categories={categories}
              transactions={scopeByWalletId(transactions, wallets, selectedWalletIds, selectedWallet)}
              wallets={wallets}
              lang={lang}
              onSetBudget={() => goToSubTab('budget')}
            />
          </MovableCard>

          <BudgetAnalyticsView
            transactions={transactions}
            categories={categories}
            wallets={wallets}
            budgets={budgets}
            plan={plan}
            lang={lang}
            selectedWalletIds={selectedWalletIds}
            selectedWallet={selectedWallet}
            hasExplicitWalletSelection={hasExplicitWalletSelection}
            maxBudgetCategories={maxBudgetCategories}
            onAddBudget={onAddBudget}
            onUpdateBudget={onUpdateBudget}
            onDeleteBudget={onDeleteBudget}
            onOpenUpgradeModal={onOpenUpgradeModal}
            debts={scopedActiveDebts}
            scopedWalletBalance={totalWalletBalance}
            repeatingBillsMMK={billsRequiredThisCycle(bills, wiseflowToday)}
          />
        </div>
      )}

      {/* [v7.6.27] Print portal — mounted only while printing, so the
          statement never affects on-screen layout, scroll, or
          selectors. The print stylesheet hides everything else. */}
      {printData &&
        createPortal(
          <div id="ngwe-print-root">
            <StatementPrintView
              data={printData}
              lang={lang}
              walletScopeLabel={statementScopeLabel}
              filterScopeLabel={statementFilterLabel}
            />
          </div>,
          document.body,
        )}

      {/* [v7.6.36] iOS standalone print preview (see handlePrintStatement). */}
      {printPreview && (
        <StatementPrintPreview
          data={printPreview.data}
          lang={printPreview.lang}
          walletScopeLabel={printPreview.walletScopeLabel}
          filterScopeLabel={printPreview.filterScopeLabel}
          onPrint={() => {
            if (typeof window.print === 'function') window.print();
          }}
          onClose={() => {
            clearStatementPreview();
            setPrintPreview(null);
            if (
              typeof window !== 'undefined' &&
              isPrintPreviewHash(window.location.hash)
            ) {
              window.history.replaceState(
                null,
                '',
                window.location.pathname + window.location.search,
              );
            }
          }}
        />
      )}
    </div>
  );
};

// silence unused import

