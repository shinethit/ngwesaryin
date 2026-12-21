import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { PictorialImg } from './PictorialImg';
import {
  ArrowDownLeft, ArrowUpRight, AlertCircle,
  Calendar, ChevronRight, ChevronDown,
  Eye, EyeOff, HelpCircle, Users, Coins, AlertTriangle, X, Copy, Clock3, ListTodo, Repeat,
} from 'lucide-react';
import {
  JadeNavIcon,  JadeQuickBolt,
  JadeStreakFlame,
  JadeTrophyEmblem,
  JadeWalletIcon,
} from './icons/JadeReserveIcons';
import { BudgetConfig, Category, Debt, FuelLog, PlanType, Transaction, VehicleMaintenance, Wallet as WalletType, type JournalEntry } from '../types';
import { formatMMK, formatLakhs, formatShortDate, isOverdue, getAmountDisplayMode } from '../utils/formatters';
import { convertToMMK, formatCurrency, getCurrencyInfo } from '../utils/currency';
import { CategoryTile } from './CategoryIcon';
import { resolveRecordTileIcon } from '../utils/categoryPictures';
import { DesktopQuickAdd, type DesktopQuickAddHandlers } from './DesktopQuickAdd';
import { MultiWalletSelector } from './MultiWalletSelector';
import { SmartCalendarCard } from './SmartCalendarCard';
import { MovableCard, SlotTarget } from './layout/LayoutSlots';
import { useIsDesktopUp } from '../hooks/useMediaQuery';
import { DayJournalCard } from './DayJournalCard';
import { getLocalDateString } from '../utils/dateUtils';
import { CurrentMonthBudgetSummaryCard } from './CurrentMonthBudgetSummaryCard';
import { QuickAddCard } from './QuickAddCard';
import { Toast } from './Toast';
import { OdometerText } from './motion/OdometerText';
import { useAuth } from '../context/AuthContext';
import { usePreferences } from '../context/PreferencesContext';
import { computeDailyStreak } from '../features/achievements/badges';
import { buildWalletMap, isWalletMatch, isTransferTransaction, convertTxToMMK as sharedConvertTxToMMK, isSharedWallet } from '../utils/walletBalance';
import { isReconcileTransaction } from '../utils/financialHealth';
import { scopeBudgetsToPick, scopeByWalletId } from '../utils/walletScope';
import { getSingleWalletLabel } from '../utils/walletHeaderLabel';
import { TrialStrip } from './TrialStrip';
import { t, type Lang } from '../utils/i18n';
import { nameOf, pick, pickTpl, textOf } from '../utils/i18nText';
import { SharedAdderChip } from './SharedAdderChip';
import { getMonthNames, getWeekdayNames } from '../utils/monthLabels';
import type { JournalSyncState } from '../hooks/useJournal';
import { parsePlan, parsePlanMeta, planIsDone, type PlanMeta, type PlanSubtask } from '../utils/journalInsights';
import { PlanSubtaskProgress } from './PlanSubtasks';
import { plansByDate } from '../utils/plannerCalendar';
import { loadCalendarOverlays } from '../utils/calendarOverlays';
import { formatJournalDateLabel } from '../utils/journal';
import { PLAN_PRIORITY_LABELS } from './PlanMetaFields';
import { useExchangeRateSnapshot } from '../hooks/useExchangeRateSnapshot';
import { FxRateNotice } from './FxRateNotice';
import { SafeToSpendCard } from './SafeToSpendCard';
import { canDuplicateTransaction } from '../utils/transactionDuplicate';
import { loadMinimalMode, saveMinimalMode } from '../utils/wiseflowBatch2';
import { SeasonalGreeting, SeasonalHeroDecor } from './SeasonalTheme';

interface DashboardProps {
  transactions: Transaction[];
  debts: Debt[];
  wallets: WalletType[];
  categories: Category[];
  budgets?: BudgetConfig[];
  // [v7.6.20] Fuel logs for the Smart Calendar day detail (optional:
  // absent keeps the pre-7.6.20 detail lines).
  fuelLogs?: FuelLog[];
  maintenanceLogs?: VehicleMaintenance[];
  plan: PlanType;
  lang: Lang;
  onSelectTab: (tab: string) => void;
  onOpenTransaction?: (transaction: Transaction) => void;
  onDuplicateTransaction?: (transaction: Transaction) => void;
  onOpenUpgrade: () => void;
  // [v7.6.69] ONE global wallet pick held by App: the Hero reads
  // and writes the same triple every view uses. A pick here is
  // the pick everywhere; the reporting callback is gone.
  selectedWalletId: string;
  selectedWalletIds: string[];
  hasExplicitWalletSelection: boolean;
  onChangeSelectedWalletIds: (ids: string[]) => void;
  onExplicitSelection?: () => void;
  onOpenAccountModal?: () => void;
  onClearAllData?: () => void;
  onExportJson?: () => void;
  onImportJson?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onManualSync?: () => void;
  cloudTxIds?: Set<string>;
  // [v7.7.0] Daily Notes pass-through to the Smart Calendar.
  // Opt-in: disabled/absent renders zero journal traces. Journal
  // entries are never wallet-scoped (unlike everything above).
  journalEnabled?: boolean;
  journalEntries?: JournalEntry[];
  journalSyncStateById?: Map<string, JournalSyncState>;
  journalIsGuest?: boolean;
  onJournalMonthChange?: (monthKey: string) => void;
  onAddJournal?: (date: string) => void;
  onEditJournal?: (entry: JournalEntry) => void;
  onDeleteJournal?: (entry: JournalEntry) => void;
  onTogglePlanDone?: (entry: JournalEntry) => void;
  // [v7.7.12] Journal app-PIN lock pass-through (day panel).
  journalLocked?: boolean;
  journalPinHash?: string;
  journalPinSalt?: string;
  onUnlockJournal?: () => void;
  // [v7.7.13] Discoverable opt-in entry (explains, never forces).
  // [v7.7.32] It only opens Settings — the on/off toggle lives
  // there alone, so this card never enables Daily Notes itself.
  onOpenJournalSettings?: () => void;
  // [v7.7.55] Day-journal card Planner popup: the same App plan
  // handlers the full Journal Planner uses.
  onCreatePlan?: (date: string, title: string, note: string, meta?: PlanMeta, subtasks?: PlanSubtask[]) => void;
  onUpdatePlan?: (entry: JournalEntry, date: string, title: string, note: string, meta?: PlanMeta, subtasks?: PlanSubtask[]) => void;
  onTogglePlanSubtask?: (entry: JournalEntry, index: number) => void;
  onConvertPlan?: (entry: JournalEntry) => void;
  // [v7.7.4] WiseFlow #5 typed Quick Add: the existing creation
  // path (App threads handleCreatePotTransfer, which is the
  // generic validated create). Absent = card hidden.
  onQuickAddTransaction?: (tx: Omit<Transaction, 'id' | 'createdAt'>) => string | null;
  // [Flow-inspired] Demo data entry points (empty account / demo active).
  // [v7.7.48] Desktop/tablet Hero + menu (same five actions and
  // handlers as the phone bottom pill). Absent = no button.
  desktopQuickAdd?: DesktopQuickAddHandlers;
  demoActive?: boolean;
  onLoadDemoData?: () => void;
  onClearDemoData?: () => void;
  // [v7.5.56] Per-viewer Separate choice for shared wallets, keyed by
  // shared wallet doc id (sharedDocId, else wallet id). Loaded/saved by
  // the owner of the user doc; when absent, the wallet's own
  // includeInTotals applies. Wired by the parent when available.
}

type TimeFilterOption = 'all' | 'this_month' | 'last_month' | 'this_week' | 'last_30' | 'this_year' | 'custom';

export const Dashboard: React.FC<DashboardProps> = ({
  transactions, debts, wallets, categories, budgets, plan,
  fuelLogs,
  maintenanceLogs = [],
  lang,
  onSelectTab, onOpenUpgrade,
  onOpenTransaction, onDuplicateTransaction,
  selectedWalletId, selectedWalletIds, hasExplicitWalletSelection,
  onChangeSelectedWalletIds, onExplicitSelection,
  journalEnabled, journalEntries, journalSyncStateById, journalIsGuest,
  onJournalMonthChange, onAddJournal, onEditJournal, onDeleteJournal, onTogglePlanDone,
  journalLocked, journalPinHash, journalPinSalt, onUnlockJournal, onOpenJournalSettings, onCreatePlan, onUpdatePlan, onTogglePlanSubtask, onConvertPlan,
  onQuickAddTransaction, desktopQuickAdd, demoActive, onLoadDemoData, onClearDemoData,
}) => {
  const { invitedWorkspaces, sharedWalletScopeOverrides: ctxScopeOverrides } = useAuth();
  const ratesSnapshot = useExchangeRateSnapshot();
  // [v7.7.3] >=1024px the calendar/health/budget cards move to the
  // right rail (single-slot MovableCard, never duplicate-mounted).
  // Below that the PR DesktopNavRail already takes the left column,
  // so a right rail at 768px would crush the centre to ~160px.
  const isDesktopUp = useIsDesktopUp();
  // [v7.5.56] Scope overrides come from AuthContext (loaded from the
  // viewer's own user doc by the context). Absent, the wallet's own
  // includeInTotals applies.
  const scopeOverrides = ctxScopeOverrides ?? {};

  const [timeFilter, setTimeFilter] = useState<TimeFilterOption>('this_month');
  // [v7.6.46] Hero hide-balance eye: LOCAL state, mirroring the
  // Records card's eye exactly — independent per tab, not shared,
  // not persisted. Toggles only this Hero card's amounts.
  const { hideBalances: globalHideBalances, setHideBalances: setGlobalHideBalances, openHelp, powerModules } = usePreferences();
  const [heroBalanceHidden, setHeroBalanceHidden] = useState(false);
  useEffect(() => {
    setHeroBalanceHidden(globalHideBalances);
  }, [globalHideBalances]);
  // [v7.7.64] Streak follows an explicit wallet pick; default/all
  // keep every record, as before.
  const dailyStreak = useMemo(
    () => computeDailyStreak(scopeByWalletId(transactions, wallets, selectedWalletIds, selectedWalletId)),
    [transactions, wallets, selectedWalletIds, selectedWalletId],
  );
  // [v7.7.5] Minimal mode: device-local declutter toggle. When on,
  // Home keeps balance + add buttons + calendar; the quick-access
  // grid is hidden. Nothing is deleted; tabs stay reachable.
  const [minimalMode, setMinimalMode] = useState<boolean>(() => loadMinimalMode());
  const toggleMinimalMode = () => {
    setMinimalMode((prev) => {
      saveMinimalMode(!prev);
      return !prev;
    });
  };
  // [v7.7.11] ONE selected day shared by the calendar summary, the
  // day-records list and the Day Journal. [v7.7.32] Phone/tablet
  // order (user 2026-12-16): calendar, then the selected-day
  // records directly under it, then the Day Journal below the
  // records. [v7.7.52] Desktop only (user 2026-12-18): the records
  // and the Day Journal sit under the typed Quick Add card instead
  // (see the under-quick-add slot below); the calendar stays in its
  // own right rail and the shared selected day is unchanged.
  // Defaults to today; tapping a calendar day moves all three.
  const [selectedDayStr, setSelectedDayStr] = useState<string>(() => getLocalDateString(new Date()));
  // [v7.7.73] ONE Planner on/off choice for the Smart Calendar
  // chip and the plans section under it (persisted with the
  // calendar overlays, default ON).
  const [plannerVisible, setPlannerVisible] = useState<boolean>(() => loadCalendarOverlays().planner);
  const [plannerEditRequest, setPlannerEditRequest] = useState<{ id: string; nonce: number } | null>(null);
  const selectedDayPlans = useMemo(
    () => (journalEnabled && plannerVisible && !journalLocked
      ? plansByDate(journalEntries ?? []).get(selectedDayStr) || []
      : []),
    [journalEnabled, plannerVisible, journalLocked, journalEntries, selectedDayStr],
  );
  const [customRange, setCustomRange] = useState<{ from: string; to: string } | null>(null);
  const [isPeriodDropdownOpen, setIsPeriodDropdownOpen] = useState(false);
  const [tempFrom, setTempFrom] = useState('');
  const [tempTo, setTempTo] = useState('');
  const periodDropdownRef = useRef<HTMLDivElement>(null);
  // [v7.6.69] The wallet pick is the global triple from App (props
  // above), not local state. The explicit-selection flag still
  // tells the untouched default (included-only) apart from an
  // explicit Select All: [] is the untouched default, never a
  // selection — the flag is set only by an explicit user pick.

  // [v7.5.2] Currency-breakdown drill-down modal (Q4a=C)
  const [showCurrencyBreakdown, setShowCurrencyBreakdown] = useState<boolean>(false);

  // [v7.5.60 S14] Inline toast for validation/sync errors (was native
  // alert() — a system dialog on phones). Rendered at the bottom.
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const handleSetTimeFilter = (f: TimeFilterOption) => {
    setTimeFilter(f);
    if (f !== 'custom') setCustomRange(null);
  };

  const openPeriodDropdown = () => {
    if (!isPeriodDropdownOpen) {
      setTempFrom(customRange?.from || '');
      setTempTo(customRange?.to || '');
    }
    setIsPeriodDropdownOpen((v) => !v);
  };

  const applyCustomRange = () => {
    if (!tempFrom || !tempTo) {
      setToastMessage(pick('ရက်စွဲ နှစ်ခုလုံး ဖြည့်ပါ', 'Please fill both dates', lang));
      return;
    }
    if (tempFrom > tempTo) {
      setToastMessage(pick('စတင်ရက် သည် ဆုံးရက် ထက် မကြီးရပါ', 'From cannot be after To', lang));
      return;
    }
    setCustomRange({ from: tempFrom, to: tempTo });
    setTimeFilter('custom');
    setIsPeriodDropdownOpen(false);
  };

  // [v7.5.68 R9] Escape closes the period dropdown (click-outside
  // and option-select already did; keyboard users had no way out).
  useEffect(() => {
    if (!isPeriodDropdownOpen) return;
    const h = (e: MouseEvent) => {
      if (periodDropdownRef.current && !periodDropdownRef.current.contains(e.target as Node)) {
        setIsPeriodDropdownOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsPeriodDropdownOpen(false);
    };
    document.addEventListener('mousedown', h);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', h);
      document.removeEventListener('keydown', onKey);
    };
  }, [isPeriodDropdownOpen]);

  const getTimeFilterLabel = (f: TimeFilterOption, r: { from: string; to: string } | null, l: Lang) => {
    switch (f) {
      case 'this_week': return l === 'my' ? 'ဒီအပတ်' : 'This Week';
      case 'last_30':   return l === 'my' ? '၃၀ ရက်' : 'Last 30';
      // [v7.5.66] 'last_month' (ယခင်လ) — was missing from the dropdown.
      case 'last_month': return l === 'my' ? 'ယခင်လ' : 'Last Month';
      case 'this_year': return l === 'my' ? 'ဒီနှစ်' : 'This Year';
      case 'custom': {
        if (!r) return pick('စိတ်ကြိုက်', 'Custom', l);
        // [v7.5.55] DD/MM, not MM-DD.
        const ddmm = (s: string) => s.slice(8, 10) + '/' + s.slice(5, 7);
        return ddmm(r.from) + ' – ' + ddmm(r.to);
      }
      case 'all':       return l === 'my' ? 'တစ်သက်တာ' : 'All Time';
      default:          return pick('ယခုလ', 'This Month', l);
    }
  };

  const dateBounds = useMemo(() => {
    const now = new Date();
    const y = now.getFullYear();
    const m = now.getMonth();
    const d = now.getDate();
    const toStr = (dt: Date) => {
      const yy = dt.getFullYear();
      const mm = String(dt.getMonth() + 1).padStart(2, '0');
      const dd = String(dt.getDate()).padStart(2, '0');
      return yy + '-' + mm + '-' + dd;
    };
    switch (timeFilter) {
      case 'all': return null;
      case 'this_month': return { from: y + '-' + String(m + 1).padStart(2, '0') + '-01', to: toStr(now) };
      // [v7.5.66] Previous month, first day through last day. January
      // works: new Date(y, -1, 1) = Dec 1 of the prior year and
      // new Date(y, 0, 0) = Dec 31 of the prior year.
      case 'last_month': { const first = new Date(y, m - 1, 1); const last = new Date(y, m, 0); return { from: toStr(first), to: toStr(last) }; }
      case 'this_week': {
        const day = now.getDay();
        const diff = day === 0 ? 6 : day - 1;
        const monday = new Date(now);
        monday.setDate(d - diff);
        return { from: toStr(monday), to: toStr(now) };
      }
      case 'last_30': {
        const start = new Date(now);
        start.setDate(d - 29);
        return { from: toStr(start), to: toStr(now) };
      }
      case 'this_year': return { from: y + '-01-01', to: toStr(now) };
      case 'custom':    return customRange;
      default:          return null;
    }
  }, [timeFilter, customRange]);

  const getWalletOwnerName = useCallback((w: WalletType): string => {
    if (w.ownerName) return w.ownerName;
    if (w.ownerEmail) return w.ownerEmail;
    // Owner name may only be known via the invited-workspace list.
    const ws = (invitedWorkspaces || []).find((x) => x.uid === w.ownerUid);
    return ws?.displayName || ws?.email || '';
  }, [invitedWorkspaces]);
  // [v7.5.56] Effective include-in-totals for ONE wallet: for a shared
  // wallet the viewer's own override (keyed by shared doc id) wins when
  // set; otherwise the wallet's includeInTotals. Own wallets use
  // includeInTotals as before.
  const effectiveIncludeInTotals = useCallback((w: WalletType): boolean => {
    if (isSharedWallet(w)) {
      const key = w.sharedDocId || w.originalId || w.id;
      const ov = scopeOverrides?.[key] ?? scopeOverrides?.[w.id];
      if (typeof ov === 'boolean') return ov;
    }
    return w.includeInTotals !== false;
  }, [isSharedWallet, scopeOverrides]);

  const scopedWallets = useMemo(() => {
    // [v7.5.56] ONE effective scope (finding 15): an explicit "Select All"
    // selects ALL wallets (Separate included); a manual subset uses
    // exactly that subset. Only the untouched default is included-only.
    if (hasExplicitWalletSelection && wallets.length > 0 && selectedWalletIds.length === wallets.length) {
      return wallets;
    }
    if (selectedWalletIds.length > 0 && selectedWalletIds.length < wallets.length) {
      return wallets.filter((w) => selectedWalletIds.some((s) => isWalletMatch(w, s)));
    }
    if (selectedWalletId !== 'all') {
      const t = wallets.find((w) => isWalletMatch(w, selectedWalletId));
      return t ? [t] : wallets;
    }
    // [v7.5.55] Default scope is included-only: wallets with
    // includeInTotals === false ("Separate") are excluded from all Dashboard
    // aggregates (balance, income, expense, net). The old dataScope branches
    // (separate/included/personal/shared) were dead code — dataScope is
    // always 'all', nothing in the UI ever sets another scope.
    // [v7.5.56] Shared wallets honour the viewer's own override above.
    return wallets.filter((w) => effectiveIncludeInTotals(w));
  }, [wallets, selectedWalletId, selectedWalletIds, hasExplicitWalletSelection, effectiveIncludeInTotals]);

  const scopedTransactions = useMemo(() => {
    if (selectedWalletIds.length > 0 && selectedWalletIds.length < wallets.length) {
      return transactions.filter((t) => scopedWallets.some((w) => isWalletMatch(w, t.walletId)));
    }
    if (selectedWalletId !== 'all') {
      const t = wallets.find((w) => isWalletMatch(w, selectedWalletId));
      if (!t) return transactions;
      return transactions.filter((tx) => isWalletMatch(t, tx.walletId));
    }
    // [v7.5.55] No 'all' shortcut: filter by scopedWallets so income /
    // expense / net use the same wallet scope as the header count and the
    // balance (was: ALL transactions, including Separate wallets).
    return transactions.filter((t) => scopedWallets.some((w) => isWalletMatch(w, t.walletId)));
  }, [transactions, scopedWallets, selectedWalletId, selectedWalletIds, wallets]);

  const filteredTransactions = useMemo(() => {
    if (!dateBounds) return scopedTransactions;
    const { from, to } = dateBounds;
    return scopedTransactions.filter((t) => t.date && t.date >= from && t.date <= to);
  }, [scopedTransactions, dateBounds]);

  const catMap = useMemo(() => new Map<string, Category>(categories.map((c) => [c.id, c])), [categories]);
  const walletMap = useMemo(() => buildWalletMap(wallets), [wallets]);

  const convertTxToMMK = useCallback((t: Transaction) =>
    sharedConvertTxToMMK(walletMap, wallets, t), [walletMap, wallets]);

  const convertDebtToMMK = useCallback((d: Debt) => {
    let w = walletMap.get(d.walletId);
    if (!w) w = wallets.find((wall) => isWalletMatch(wall, d.walletId));
    const rem = Math.max(0, d.totalAmount - d.paidAmount);
    return convertToMMK(rem, w?.currency, w?.exchangeRate);
  }, [walletMap, wallets]);

  const isSingleWalletScoped =
    selectedWalletId !== 'all' ||
    (selectedWalletIds.length > 0 && selectedWalletIds.length < wallets.length);

  const totalIncome = useMemo(() => filteredTransactions.filter((t) => {
    if (t.type !== 'income') return false;
    if (isReconcileTransaction(t)) return false; // [v7.6.73] Reconcile lines are visible but never counted.
    if (isTransferTransaction(t)) return isSingleWalletScoped && (t.transferType === 'transfer_in' || t.walletId === selectedWalletId);
    return true;
  }).reduce((s, t) => s + convertTxToMMK(t), 0), [filteredTransactions, convertTxToMMK, isSingleWalletScoped, selectedWalletId]);

  const totalExpense = useMemo(() => filteredTransactions.filter((t) => {
    if (t.type !== 'expense') return false;
    if (isReconcileTransaction(t)) return false; // [v7.6.73] Reconcile lines are visible but never counted.
    if (isTransferTransaction(t)) return isSingleWalletScoped && (t.transferType === 'transfer_out' || t.walletId === selectedWalletId);
    return true;
  }).reduce((s, t) => s + convertTxToMMK(t), 0), [filteredTransactions, convertTxToMMK, isSingleWalletScoped, selectedWalletId]);

  const netSavings = totalIncome - totalExpense;

  const totalWalletBalance = scopedWallets.reduce(
    (s, w) => s + convertToMMK(w.balance, w.currency, w.exchangeRate), 0
  );

  // [v7.5.56] Hero shared/own split (finding 24): balance of the shared
  // wallets currently in scope, vs the rest. All three aggregates (header
  // count, balance, income/expense) already derive from scopedWallets.
  const sharedWalletsInScope = useMemo(
    () => scopedWallets.filter((w) => isSharedWallet(w)),
    [scopedWallets, isSharedWallet]
  );
  const sharedWalletBalance = useMemo(
    () => sharedWalletsInScope.reduce((s, w) => s + convertToMMK(w.balance, w.currency, w.exchangeRate), 0),
    [sharedWalletsInScope]
  );
  const ownWalletBalance = totalWalletBalance - sharedWalletBalance;

  // [v7.5.2] Group scoped wallets by currency.
  const currencyBreakdownData = useMemo(() => {
    const map: Record<string, { code: string; total: number; count: number; totalMMK: number; flag: string; symbol: string; sharedTotalMMK: number; sharedCount: number; sharedNames: string[] }> = {};
    scopedWallets.forEach((w) => {
      const code = (w.currency || 'MMK').toUpperCase();
      if (!map[code]) {
        const info = getCurrencyInfo(code);
        map[code] = { code, total: 0, count: 0, totalMMK: 0, flag: info.flag, symbol: info.symbol, sharedTotalMMK: 0, sharedCount: 0, sharedNames: [] };
      }
      const rowMMK = convertToMMK(w.balance, w.currency, w.exchangeRate);
      map[code].total += w.balance;
      map[code].count += 1;
      map[code].totalMMK += rowMMK;
      // [v7.5.56] Shared/own split per currency + 🤝 owner badges (findings 24/25).
      if (isSharedWallet(w)) {
        map[code].sharedTotalMMK += rowMMK;
        map[code].sharedCount += 1;
        const owner = getWalletOwnerName(w);
        map[code].sharedNames.push(`🤝 ${nameOf(w, lang)}${owner ? ` (${owner})` : ''}`);
      }
    });
    return Object.values(map).sort((a, b) => b.totalMMK - a.totalMMK);
  }, [scopedWallets, isSharedWallet, getWalletOwnerName, lang]);

  const activeDebts = debts.filter((d) => d.status === 'active');

  // [v7.5.60 S2] Debts follow the same wallet scope as the balance: a debt
  // tied to a Separate (out-of-scope) wallet must not move the health
  // badge or appear in the reminders. Debts with no wallet id are not
  // tied to any wallet, so they stay included.
  const scopedActiveDebts = useMemo(
    () => activeDebts.filter((d) => !d.walletId || scopedWallets.some((w) => isWalletMatch(w, d.walletId))),
    [activeDebts, scopedWallets]
  );

  // [v7.7.38] Financial-health card/badge/modal REMOVED (user
  // order 2026-12-17): the three surfaces computed one tier name
  // from three different scopes, the Budget instance fed 0 debts/
  // balance and its detail link was a dead end. A plain negative-
  // balance badge beside the label is kept (no score/verdict).
  const urgentDebts = scopedActiveDebts
    .filter((d) => d.dueDate)
    .sort((a, b) => (a.dueDate || '').localeCompare(b.dueDate || ''))
    .slice(0, 3);

  // [v7.7.11] The list under the calendar shows the SELECTED
  // day's records (user order 2026-12-14), not the latest few.
  // Same wallet scope as the calendar; newest first within the day.
  const dayTransactions = useMemo(
    () => scopedTransactions
      .filter((t) => t.date === selectedDayStr)
      .sort((a, b) => b.createdAt - a.createdAt || b.id.localeCompare(a.id)),
    [scopedTransactions, selectedDayStr],
  );

  // [v7.5.55] Hardcoded Myanmar/English names: some phone browsers lack the
  // Intl 'my-MM' locale and fall back to English.
  const daysMy = ['တနင်္ဂနွေ', 'တနင်္လာ', 'အင်္ဂါ', 'ဗုဒ္ဓဟူး', 'ကြာသပတေး', 'သောကြာ', 'စနေ'];
  const daysEn = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const monthsMy = ['ဇန်နဝါရီ', 'ဖေဖော်ဝါရီ', 'မတ်', 'ဧပြီ', 'မေ', 'ဇွန်', 'ဇူလိုင်', 'သြဂုတ်', 'စက်တင်ဘာ', 'အောက်တိုဘာ', 'နိုဝင်ဘာ', 'ဒီဇင်ဘာ'];
  const monthsEnShort = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const todayDate = new Date();
  const todayStr = pickTpl('{0}၊ {1} {2} ရက်', '{3}, {2} {4}', lang, getWeekdayNames(lang)[todayDate.getDay()], getMonthNames(lang)[todayDate.getMonth()], todayDate.getDate(), daysEn[todayDate.getDay()], monthsEnShort[todayDate.getMonth()]);

  // [v7.5.60 S1] The hero income/expense/net row is for the SELECTED
  // period while the balance is all-time — label the period on the row
  // itself so the two numbers are never confused.
  const periodLabel = timeFilter === 'this_month'
    ? (pickTpl('ယခုလ ({0})', 'This Month ({1})', lang, getMonthNames(lang)[todayDate.getMonth()], monthsEnShort[todayDate.getMonth()]))
    : getTimeFilterLabel(timeFilter, customRange, lang);

  return (
    // [v7.5.75] Tighter vertical rhythm (space-y-2.5, was 3.5) so more
    // of Home is visible without scrolling; no content removed.
    // [v7.6.42] space-y-2 — measured first-viewport waste, gaps only.
    <div className="space-y-2">
      {/* [v7.5.98] Trial strip FIRST, before HEADER: the 3-month free
          Premium offer is visible the moment Home loads. Renders null
          for Premium / claimed / over-30-day accounts. */}
      <TrialStrip plan={plan} lang={lang} onOpenUpgrade={onOpenUpgrade} />
      {demoActive && onClearDemoData ? (
        <div className="flex items-center justify-between gap-2 rounded-2xl border border-amber-200 bg-amber-50 px-3 py-2">
          <span className="text-xs font-bold text-amber-800">{pick('နမူနာ data ပြနေသည်', 'Showing demo data', lang)}</span>
          <button type="button" onClick={onClearDemoData} className="min-h-[36px] px-3 rounded-full bg-amber-600 text-white text-xs font-bold cursor-pointer">
            {pick('နမူနာ ဖျက်မည်', 'Clear demo', lang)}
          </button>
        </div>
      ) : transactions.length === 0 && onLoadDemoData ? (
        <button type="button" onClick={onLoadDemoData} className="w-full min-h-[44px] rounded-2xl border border-dashed border-violet-300 bg-violet-50 text-violet-700 text-sm font-bold cursor-pointer">
          {pick('နမူနာ data နဲ့ စမ်းကြည့်မည်', 'Try demo data', lang)}
        </button>
      ) : null}
      {/* HEADER */}
      <div className="flex items-center justify-between gap-1.5">
        <div className="min-w-0 flex-1">
          <div className="text-sm font-bold text-slate-900 truncate">{todayStr}</div>
        </div>
        <div className="shrink-0 min-w-0 max-w-[42%] sm:max-w-none sm:w-auto sm:min-w-[180px]">
          <MultiWalletSelector
            wallets={wallets}
            selectedWalletIds={selectedWalletIds}
            onChangeSelectedWalletIds={(ids) => { onChangeSelectedWalletIds(ids); }}
            onExplicitSelection={onExplicitSelection}
            lang={lang}
            compact
          />
        </div>
      </div>

      <FxRateNotice wallets={scopedWallets} snapshot={ratesSnapshot} lang={lang} />

      {/* [v7.7.23] The old full-line "ရိုးရှင်းစွာ ပြမည်" button is
          gone; its toggle now sits beside the Quick Access heading
          and folds/unfolds that grid (see below), reclaiming the
          whole line above the Hero. */}


      {/* Desktop Adaptive 2-Column Workspace (1-column stack on Mobile/Portrait Tablet).
          [v7.7.12] Split moved 1600px -> 1800px viewport: with the wider
          side rails the centre at 1600px is ~736px, and a 7/5 split there
          crushed both columns and left dead space under the short one. */}
      <div className="grid grid-cols-1 min-[1800px]:grid-cols-12 gap-3 min-[1800px]:gap-5 items-start">
      <div className="min-[1800px]:col-span-7 space-y-2.5 min-w-0">


      {/* HERO (Royal Violet & Gold) */}
      <div className="relative isolate bg-gradient-to-br from-[#230039] via-[#3A005D] to-[#530081] border border-amber-400/25 rounded-2xl p-3.5 text-white shadow-md shadow-violet-950/20">
        <SeasonalHeroDecor />
        {/* [v7.7.81] Words and numbers always over the winter scene. */}
        <div className="relative z-10 flex items-center gap-1.5 sm:gap-2">
          {/* [v7.7.75] Our own lucky cat in the Hero (user order):
              rides the existing label row — no extra height, never
              over the balance, numbers or buttons. */}
          <PictorialImg src="/mascots/cat.png" alt="" aria-hidden="true" data-hero-cat="true" draggable={false} className="w-10 h-10 sm:w-12 sm:h-12 object-contain shrink-0 -my-1.5 pointer-events-none" style={{ filter: 'drop-shadow(0 2px 3px rgba(0,0,0,0.35))' }} />
          <div className="text-[10px] sm:text-[11px] text-amber-200/90 font-bold shrink-0 whitespace-nowrap" data-hero-balance-label="true">
            {pick('စုစုပေါင်း လက်ကျန်', 'Total Balance', lang)}
          </div>
          {totalWalletBalance < 0 && !heroBalanceHidden && (
            <span
              data-hero-negative-badge="true"
              className="inline-flex shrink-0 items-center gap-1 px-2 py-1 rounded-full text-[10px] sm:text-[11px] font-bold whitespace-nowrap bg-rose-600 text-white border border-rose-400/60"
            >
              {pick('အနှုတ်ပြနေသည်', 'Negative balance', lang)}
            </span>
          )}
          <div className="ml-auto flex items-center gap-1 sm:gap-1.5 min-w-0">
            {/* [v7.6.50] Period + sync moved here from the header toolbar
                (the empty gap between the label and the eye), restyled
                to the dark Hero. [v7.5.55] The period-dropdown
                outside-click ref wraps ONLY the period control, so the
                period dropdown and the wallet popover never overlap.
                The popover aligns right so it never overflows the card
                on a phone. */}
            <div className="relative min-w-0" ref={periodDropdownRef}>
              <button
                type="button"
                data-hero-period="true"
                onClick={openPeriodDropdown}
                className="px-2 sm:px-2.5 py-1.5 min-h-11 text-xs font-bold rounded-lg bg-white/10 hover:bg-white/20 border border-white/20 flex shrink-0 items-center gap-1 sm:gap-1.5 transition-colors cursor-pointer"
              >
                <Calendar className="w-3.5 h-3.5 text-slate-300 shrink-0" />
                {/* [v7.7.38] Period label always in full (ယခုလ
                    etc. was truncated at 96px); the health badge
                    beside it is the one that may shrink. */}
                <span className="whitespace-nowrap text-white" data-hero-period-label="true">{getTimeFilterLabel(timeFilter, customRange, lang)}</span>
                <ChevronDown className="w-3 h-3 text-slate-400 shrink-0" />
              </button>
              {isPeriodDropdownOpen && (
                <div data-hero-period-dropdown="true" className="absolute top-full mt-1 right-0 z-40 w-[min(280px,calc(100vw-2rem))] max-w-[calc(100vw-2rem)] bg-white border border-slate-200 rounded-2xl shadow-xl p-2">
                  {(['this_month', 'last_month', 'all', 'this_week', 'last_30', 'this_year'] as const).map((f) => (
                    <button
                      key={f} type="button"
                      onClick={() => { handleSetTimeFilter(f); setIsPeriodDropdownOpen(false); }}
                      data-hero-period-option={f}
                      className={'w-full min-h-11 text-left px-3 py-2 text-xs font-medium rounded-xl transition-colors cursor-pointer ' +
                        (timeFilter === f ? 'bg-violet-50 text-violet-900 font-bold' : 'text-slate-700 hover:bg-slate-100')}
                    >{getTimeFilterLabel(f, null, lang)}</button>
                  ))}
                  <div className="border-t border-slate-100 my-1.5" />
                  <div className="px-2 pb-1" data-hero-custom-range="true">
                    <div className="text-[10px] font-bold text-slate-500 mb-1.5">
                      {pick('စိတ်ကြိုက်', 'Custom', lang)}
                    </div>
                    {/* [v7.7.38] Date inputs are min-w-0/box-border
                        inside a viewport-capped dropdown: the
                        စိတ်ကြိုက် box no longer overflows the card
                        or the phone screen. */}
                    <label className="mb-1.5 block">
                      <span className="mb-0.5 block text-[10px] font-bold text-slate-400">{pick('မှ', 'From', lang)}</span>
                      <input type="date" value={tempFrom} onChange={(e) => setTempFrom(e.target.value)}
                        data-hero-custom-from="true"
                        className="box-border w-full min-w-0 max-w-full px-2 py-2 text-base border border-slate-200 rounded-lg focus:border-violet-500 outline-none" />
                    </label>
                    <label className="mb-2 block">
                      <span className="mb-0.5 block text-[10px] font-bold text-slate-400">{pick('ထိ', 'To', lang)}</span>
                      <input type="date" value={tempTo} onChange={(e) => setTempTo(e.target.value)}
                        data-hero-custom-to="true"
                        className="box-border w-full min-w-0 max-w-full px-2 py-2 text-base border border-slate-200 rounded-lg focus:border-violet-500 outline-none" />
                    </label>
                    <button type="button" onClick={applyCustomRange} data-hero-custom-apply="true"
                      className="min-h-11 w-full py-1.5 bg-violet-600 hover:bg-violet-700 text-white text-xs font-bold rounded-lg cursor-pointer">
                      {pick('အသုံးပြုမည်', 'Apply', lang)}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              const next = !heroBalanceHidden;
              setHeroBalanceHidden(!heroBalanceHidden);
              setGlobalHideBalances(next);
            }}
            data-hero-eye="true"
            className="min-h-[44px] min-w-[44px] p-2.5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/20 text-white transition-colors cursor-pointer flex items-center justify-center shrink-0"
            aria-label={heroBalanceHidden ? pick('လက်ကျန်ကို ပြမည်', 'Show balance', lang) : pick('လက်ကျန်ကို ဝှက်မည်', 'Hide balance', lang)}
            title={heroBalanceHidden ? pick('လက်ကျန်ကို ပြမည်', 'Show balance', lang) : pick('လက်ကျန်ကို ဝှက်မည်', 'Hide balance', lang)}
          >
            {heroBalanceHidden ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>
        {/* [v7.7.50] The Desktop "+" is centred against the WHOLE
            Hero body below the label row (balance, period figures
            and safe-to-spend), not just the balance line — on the
            balance line alone it hugged the top of the card (user,
            2026-12-18). Below md the wrappers are plain blocks and
            the + is hidden, so the phone Hero is unchanged. */}
        <div className="relative z-10 md:flex md:items-center md:justify-between md:gap-3">
        <div className="min-w-0 flex-1">
        <button
          type="button"
          onClick={() => { if (!heroBalanceHidden) setShowCurrencyBreakdown(true); }}
          className={`text-3xl sm:text-4xl font-black mt-1 leading-[1.4] flex items-center gap-2 hover:opacity-90 transition-opacity cursor-pointer group text-left ${totalWalletBalance < 0 ? 'text-rose-400' : 'text-white'}`}
          title={heroBalanceHidden ? (pick('ငွေကြေး အလိုက် ကြည့်ရန် နှိပ်ပါ', 'Tap for currency breakdown', lang)) : (pick('ငွေကြေး အလိုက် ကြည့်ရန် နှိပ်ပါ • ', 'Tap for currency breakdown • ', lang)) + formatMMK(totalWalletBalance)}
        >
          <span>
            <OdometerText value={heroBalanceHidden ? '••••' : formatLakhs(totalWalletBalance, lang)} />
          </span>
          <ChevronRight className="w-5 h-5 opacity-60 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all shrink-0" />
        </button>
        {/* [v7.5.56] Hero shared split (finding 24). */}
        {sharedWalletsInScope.length > 0 && (
          <div className="text-[11px] text-violet-200 mt-1 font-semibold flex items-center gap-1">
            <Users className="w-3 h-3 text-amber-300 shrink-0" />
            <span>
              {pickTpl('🤝 မျှဝေထားသော အိတ် {0} ပါဝင်', '🤝 Includes {0} from shared wallets', lang, heroBalanceHidden ? '••••' : formatLakhs(sharedWalletBalance, lang)).replace(/^🤝\s*/u, '')}
            </span>
          </div>
        )}
        {currencyBreakdownData.length > 1 && (
          <div className="text-[10px] text-slate-300 mt-1 font-medium leading-relaxed flex items-center gap-1">
            <Coins className="w-3 h-3 text-amber-300 shrink-0" />
            <span>
              {pickTpl('👆 နှိပ်၍ ငွေကြေး {0} မျိုး ခွဲခြမ်းကြည့်ပါ', 'Tap to view {0} currency breakdown', lang, currencyBreakdownData.length).replace(/^👆\s*/u, '')}
            </span>
          </div>
        )}
        {/* [v7.5.60 S1] Period label for the income/expense/net row. */}
        <div className="text-[11px] font-semibold text-slate-400 mt-1.5">
          {periodLabel} · {pick('ဝင်ငွေ / ထွက်ငွေ', 'Income / Expense', lang)}<SeasonalGreeting lang={lang} />
        </div>
        <div className="flex items-center gap-4 mt-1 text-xs flex-wrap">
          <span className="flex items-center gap-1 text-emerald-400 font-bold">
            <ArrowDownLeft className="w-3.5 h-3.5" /><span title={heroBalanceHidden ? undefined : formatMMK(totalIncome)}><OdometerText value={heroBalanceHidden ? '••••' : `+${formatLakhs(totalIncome, lang)}`} /></span>
          </span>
          <span className="flex items-center gap-1 text-rose-400 font-bold">
            <ArrowUpRight className="w-3.5 h-3.5" /><span title={heroBalanceHidden ? undefined : formatMMK(totalExpense)}><OdometerText value={heroBalanceHidden ? '••••' : `-${formatLakhs(totalExpense, lang)}`} /></span>
          </span>
          <span className={'font-bold ' + (netSavings >= 0 ? 'text-emerald-300' : 'text-rose-300')}>
            {pick('အသားတင်', 'Net', lang)}: <span title={heroBalanceHidden ? undefined : formatMMK(netSavings)}><OdometerText value={heroBalanceHidden ? '••••' : `${netSavings >= 0 ? '+' : ''}${formatLakhs(netSavings, lang)}`} /></span>
          </span>
        </div>
        {/* [v7.7.31] Safe-to-spend merged INTO the Hero (user
            order); the separate card above the Hero is gone and
            the figure appears exactly once, same calculation. */}
        <SafeToSpendCard transactions={scopedTransactions} lang={lang} hideBalances={heroBalanceHidden} variant="hero" />
        </div>
        {desktopQuickAdd && (
          <DesktopQuickAdd lang={lang} handlers={desktopQuickAdd} dataAttr="data-desktop-hero-add" />
        )}
        </div>
      </div>

      {/* [v7.7.31] Top Income/Expense/Debt buttons removed (user
          order): the bottom + menu covers all three (plus Journal
          and Savings), so Budget/Quick Access move up with no gap. */}

      {/* [v7.7.4] Budget card below the Hero at centre-column width;
          [v7.7.11] the three add buttons sit between Hero and
          Budget. Desktop only, as before. */}
      {isDesktopUp && (
        <CurrentMonthBudgetSummaryCard
          budgets={scopeBudgetsToPick(budgets ?? [], wallets, selectedWalletIds, selectedWalletId) as any}
          categories={categories}
          transactions={scopeByWalletId(transactions, wallets, selectedWalletIds, selectedWalletId)}
          wallets={wallets}
          lang={lang}
          onSetBudget={() => onSelectTab('budget')}
        />
      )}

      {/* Quick Access Grid — accounting-first shortcuts (no Pricing/Plans clutter).
          [v7.7.23] The heading row always shows; the compact toggle
          beside it folds/unfolds the grid with a smooth animation.
          State persists via the same minimal-mode storage key, so a
          user who had minimal mode on simply starts folded. */}
      <div className="bg-white rounded-2xl border border-slate-200 p-1.5 md:hidden" data-quick-access-card>
        <div className="flex items-center justify-between gap-2 px-1">
          <h3 className="font-bold text-[12px] text-slate-900 flex items-center gap-1.5 min-w-0">
            <JadeQuickBolt className="w-4 h-4 text-amber-500 shrink-0" />
            <span className="truncate">{pick('အမြန် ဝင်ရောက်ရန်', 'Quick Access', lang)}</span>
          </h3>
          <button
            type="button"
            onClick={toggleMinimalMode}
            aria-expanded={!minimalMode}
            aria-controls="quick-access-grid"
            aria-label={textOf(
              minimalMode
                ? { my: 'အမြန် ဝင်ရောက်ရန် ဖွင့်မည်', en: 'Open Quick Access' }
                : { my: 'အမြန် ဝင်ရောက်ရန် ပိတ်မည် (ရိုးရှင်းစွာ ပြမည်)', en: 'Close Quick Access (minimal view)' },
              lang,
            )}
            title={textOf(
              minimalMode
                ? { my: 'ဖွင့်မည်', en: 'Open' }
                : { my: 'ရိုးရှင်းစွာ ပြမည်', en: 'Minimal view' },
              lang,
            )}
            data-quick-access-toggle
            className="flex min-h-11 shrink-0 items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 text-[11px] font-bold text-slate-600 cursor-pointer"
          >
            <ChevronDown className={`w-4 h-4 transition-transform duration-300 ${minimalMode ? '-rotate-90' : ''}`} />
            {textOf(
              minimalMode
                ? { my: 'ဖွင့်မည်', en: 'Open' }
                : { my: 'ပိတ်မည်', en: 'Close' },
              lang,
            )}
          </button>
        </div>

        <div
          className="grid transition-[grid-template-rows] duration-300 ease-in-out motion-reduce:transition-none"
          style={{ gridTemplateRows: minimalMode ? '0fr' : '1fr' }}
        >
        <div
          id="quick-access-grid"
          data-quick-access-grid
          aria-hidden={minimalMode}
          inert={minimalMode}
          className={`min-h-0 overflow-hidden ${minimalMode ? 'invisible' : ''}`}
        >
        <div className="grid grid-cols-6 gap-1 pt-1" data-quick-access-row>
          {/* [v7.7.74] All six Quick Access icons are live coloured
              tiles (user order 2026-12-20): each shortcut its own
              vivid gradient with a white duotone icon, same 28px
              tile and same row height — colour only, no bloat.
              1. Reports */}
          <button type="button" onClick={() => onSelectTab('reports')}
            className="flex min-h-[56px] min-w-0 flex-col items-center justify-center gap-1 px-0.5 py-1.5 rounded-xl bg-violet-50 hover:bg-violet-100/80 border border-violet-200/80 transition-all active:scale-95 cursor-pointer">
            <div data-quick-icon="reports" className="w-7 h-7 rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-600 text-white flex items-center justify-center shadow-xs">
              <JadeNavIcon name="reports" active className="w-4 h-4" />
            </div>
            <span className="min-w-0 break-words text-[9px] font-bold text-[#230039] leading-[1.35] text-center [overflow-wrap:anywhere]">
              {t('nav.reports', lang)}
            </span>
          </button>

          {/* 2. Budget when Shops holds the bottom bar slot, else Categories (avoid duplicating bottom-bar Budget) */}
          {powerModules.shops ? (
            <button type="button" onClick={() => onSelectTab('budget')}
              className="flex min-h-[56px] min-w-0 flex-col items-center justify-center gap-1 px-0.5 py-1.5 rounded-xl bg-slate-50/90 hover:bg-violet-50/70 border border-slate-200/80 transition-all active:scale-95 cursor-pointer">
              <div data-quick-icon="budget" className="w-7 h-7 rounded-xl bg-gradient-to-br from-emerald-400 to-emerald-600 text-white flex items-center justify-center shadow-xs">
                <JadeNavIcon name="budget" active className="w-4 h-4" />
              </div>
              <span className="min-w-0 break-words text-[9px] font-bold text-slate-700 leading-[1.35] text-center [overflow-wrap:anywhere]">
                {t('nav.budget', lang)}
              </span>
            </button>
          ) : (
            <button type="button" onClick={() => onSelectTab('categories')}
              className="flex min-h-[56px] min-w-0 flex-col items-center justify-center gap-1 px-0.5 py-1.5 rounded-xl bg-slate-50/90 hover:bg-violet-50/70 border border-slate-200/80 transition-all active:scale-95 cursor-pointer">
              <div data-quick-icon="categories" className="w-7 h-7 rounded-xl bg-gradient-to-br from-orange-400 to-rose-500 text-white flex items-center justify-center shadow-xs">
                <JadeNavIcon name="categories" active className="w-4 h-4" />
              </div>
              <span className="min-w-0 break-words text-[9px] font-bold text-slate-700 leading-[1.35] text-center [overflow-wrap:anywhere]">
                {t('nav.categories', lang)}
              </span>
            </button>
          )}

          {/* 3. Wallets */}
          <button type="button" onClick={() => onSelectTab('wallets')}
            className="flex min-h-[56px] min-w-0 flex-col items-center justify-center gap-1 px-0.5 py-1.5 rounded-xl bg-slate-50/90 hover:bg-violet-50/70 border border-slate-200/80 transition-all active:scale-95 cursor-pointer">
            <div data-quick-icon="wallets" className="w-7 h-7 rounded-xl bg-gradient-to-br from-sky-400 to-blue-600 text-white flex items-center justify-center shadow-xs">
              <JadeNavIcon name="wallets" active className="w-4 h-4" />
            </div>
            <span className="min-w-0 break-words text-[9px] font-bold text-slate-700 leading-[1.35] text-center [overflow-wrap:anywhere]">
              {t('nav.wallets', lang)}
            </span>
          </button>

          {/* 4. Debts */}
          <button type="button" onClick={() => onSelectTab('debts')}
            className="flex min-h-[56px] min-w-0 flex-col items-center justify-center gap-1 px-0.5 py-1.5 rounded-xl bg-slate-50/90 hover:bg-violet-50/70 border border-slate-200/80 transition-all active:scale-95 cursor-pointer">
            <div data-quick-icon="debts" className="w-7 h-7 rounded-xl bg-gradient-to-br from-rose-400 to-red-600 text-white flex items-center justify-center shadow-xs">
              <JadeNavIcon name="debts" active className="w-4 h-4" />
            </div>
            <span className="min-w-0 break-words text-[9px] font-bold text-slate-700 leading-[1.35] text-center [overflow-wrap:anywhere]">
              {t('nav.debts', lang)}
            </span>
          </button>

          {/* 5. Records */}
          <button type="button" onClick={() => onSelectTab('transactions')}
            className="flex min-h-[56px] min-w-0 flex-col items-center justify-center gap-1 px-0.5 py-1.5 rounded-xl bg-slate-50/90 hover:bg-violet-50/70 border border-slate-200/80 transition-all active:scale-95 cursor-pointer">
            <div data-quick-icon="transactions" className="w-7 h-7 rounded-xl bg-gradient-to-br from-amber-400 to-orange-600 text-white flex items-center justify-center shadow-xs">
              <JadeNavIcon name="transactions" active className="w-4 h-4" />
            </div>
            <span className="min-w-0 break-words text-[9px] font-bold text-slate-700 leading-[1.35] text-center [overflow-wrap:anywhere]">
              {t('nav.records', lang)}
            </span>
          </button>

          {/* 6. Price Compare (when Shops enabled) or Settings */}
          {powerModules.shops ? (
            <button type="button" onClick={() => onSelectTab('compare')}
              className="flex min-h-[56px] min-w-0 flex-col items-center justify-center gap-1 px-0.5 py-1.5 rounded-xl bg-slate-50/90 hover:bg-violet-50/70 border border-slate-200/80 transition-all active:scale-95 cursor-pointer">
              <div data-quick-icon="compare" className="w-7 h-7 rounded-xl bg-gradient-to-br from-teal-400 to-cyan-600 text-white flex items-center justify-center shadow-xs">
                <JadeNavIcon name="compare" active className="w-4 h-4" />
              </div>
              <span className="min-w-0 break-words text-[9px] font-bold text-slate-700 leading-[1.35] text-center [overflow-wrap:anywhere]">
                {t('nav.compare', lang)}
              </span>
            </button>
          ) : (
            <button type="button" onClick={() => onSelectTab('settings')}
              className="flex min-h-[56px] min-w-0 flex-col items-center justify-center gap-1 px-0.5 py-1.5 rounded-xl bg-slate-50/90 hover:bg-violet-50/70 border border-slate-200/80 transition-all active:scale-95 cursor-pointer">
              <div data-quick-icon="settings" className="w-7 h-7 rounded-xl bg-gradient-to-br from-pink-400 to-fuchsia-600 text-white flex items-center justify-center shadow-xs">
                <JadeNavIcon name="settings" active className="w-4 h-4" />
              </div>
              <span className="min-w-0 break-words text-[9px] font-bold text-slate-700 leading-[1.35] text-center [overflow-wrap:anywhere]">
                {t('nav.settings', lang)}
              </span>
            </button>
          )}
        </div>
        </div>
        </div>
      </div>

      </div>
      <div className="min-[1800px]:col-span-5 space-y-2.5 min-w-0">

      {/* [v7.7.32] Calendar, then selected-day records directly
          under it, then the Day Journal (user order 2026-12-16).
          [v7.7.52] That stack is now the phone/tablet order: on
          Desktop the calendar keeps its own right rail alone and
          the records + Journal move under the typed Quick Add card
          (user order 2026-12-18).
          SMART CALENDAR — [v7.5.55] scoped transactions/wallets so
          the calendar respects the same wallet scope as the rest
          of Dashboard. */}
      <MovableCard slot={isDesktopUp ? 'rail-calendar' : null}>
          <SmartCalendarCard
            transactions={scopedTransactions}
            categories={categories}
            wallets={scopedWallets}
            lang={lang}
            fuelLogs={fuelLogs ? scopeByWalletId(fuelLogs, wallets, selectedWalletIds, selectedWalletId) : fuelLogs}
            journalEnabled={journalEnabled}
            journalEntries={journalEntries}
            journalLocked={journalLocked}
            plannerVisible={plannerVisible}
            onPlannerVisibleChange={setPlannerVisible}
            onJournalMonthChange={onJournalMonthChange}
            selectedDayStr={selectedDayStr}
            onSelectedDayChange={setSelectedDayStr}
          />
      </MovableCard>
      {/* [v7.7.52] SELECTED-DAY RECORDS + DAY JOURNAL as ONE
          single-mounted MovableCard (never duplicate-mounted, so
          state and the shared selected day survive a resize).
          Below Desktop it stays inline exactly here — calendar ->
          records -> journal -> Quick Add, the phone stack
          unchanged. At Desktop (>=1024px, the same isDesktopUp the
          rail uses) it re-parents into the under-quick-add
          SlotTarget directly below the typed Quick Add card, in
          Quick Add's own column (user order 2026-12-18:
          "Desktop မှာဆို ဒီ ၂ ခု က စာရိုက်ပြီး
          အမြန်ထည့်မည်ရဲ့ အောက်မှာ ဖြစ်ရမယ်"). The column's
          space-y-2.5 gives the same compact 10px gaps; no logic,
          data or card content changes. */}
      <MovableCard slot={isDesktopUp ? 'under-quick-add' : null}>
        <div className="w-full min-w-0 space-y-2.5">
          {/* [v7.7.32] SELECTED-DAY RECORDS above the Day Journal;
              the selected day is named in the heading and full
              records stay one tap away. */}
          <section data-day-records={selectedDayStr} className="bg-white rounded-2xl border border-slate-200 p-3" aria-labelledby="dashboard-recent-transactions-title">
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <h3 id="dashboard-recent-transactions-title" className="font-bold text-sm text-slate-900 flex items-center gap-1.5 min-w-0">
                <Clock3 className="w-4 h-4 text-violet-700 shrink-0" />
                <span className="break-words">
                  {textOf({ my: 'ရွေးထားသောနေ့ မှတ်တမ်းများ', en: 'Records for the selected day' }, lang)}
                  {' · '}
                  {formatShortDate(selectedDayStr)}
                </span>
              </h3>
              <button type="button" onClick={() => onSelectTab('transactions')} className="text-xs font-semibold text-violet-700 hover:underline cursor-pointer">
                {pick('အားလုံး', 'See all', lang)}
              </button>
            </div>
            {dayTransactions.length === 0 ? (
              <p className="py-3 text-center text-xs text-slate-500">
                {textOf({ my: 'ဒီနေ့အတွက် မှတ်တမ်း မရှိပါ', en: 'No records for this day' }, lang)}
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {dayTransactions.map((transaction) => {
                  const category = catMap.get(transaction.category);
                  const subCategory = category?.subCategories?.find((sub) => sub.id === transaction.subCategoryId);
                  const wallet = wallets.find((item) => isWalletMatch(item, transaction.walletId));
                  // [v7.7.4] Category AND subcategory, both shown (user
                  // bug 2026-12-14: only the subcategory showed).
                  const title = category
                    ? nameOf(category, lang) + (subCategory ? ' · ' + nameOf(subCategory, lang) : '')
                    : transaction.note || pick('မှတ်တမ်း', 'Transaction', lang);
                  const currency = wallet?.currency || 'MMK';
                  const amountLabel = currency === 'MMK' ? formatLakhs(transaction.amount, lang) : formatCurrency(transaction.amount, currency);
                  const hasVehicleLink = !!maintenanceLogs.some((log) => log.transactionId === transaction.id) || !!fuelLogs?.some((log) => log.transactionId === transaction.id);
                  const canDuplicate = canDuplicateTransaction(transaction, hasVehicleLink);
                  return (
                    <div key={transaction.id} className="flex items-center gap-1.5 py-2">
                      <button
                        type="button"
                        onClick={() => onOpenTransaction?.(transaction)}
                        className="flex min-w-0 flex-1 items-center justify-between gap-2 rounded-lg text-left hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
                        aria-label={pickTpl('{0}၊ {1} ရက်စွဲ အသေးစိတ်ကြည့်ရန်', 'View {0}, dated {1}', lang, title, formatShortDate(transaction.date))}
                      >
                        <span className="flex min-w-0 items-center gap-2">
                          {/* [v7.7.4] The EXACT set icon via the same
                              rendering path as the entry form / records
                              list: subcategory's own resolved icon when
                              there is one (animated/pictorial included),
                              else the category tile with its id so the
                              default pictorial resolves.
                              Before, only category.icon was read with no
                              categoryId and the subcategory icon was
                              ignored. */}
                          <CategoryTile
                            {...resolveRecordTileIcon(category, subCategory)}
                            color={category?.color || '#94A3B8'}
                            sizeClassName="w-9 h-9"
                            roundedClassName="rounded-xl"
                            iconClassName="w-4.5 h-4.5"
                            extraClassName="text-white shrink-0"
                          />
                          <span className="min-w-0">
                            <span className="block truncate text-xs font-semibold text-slate-800">{title}</span>
                            <span className="flex flex-wrap items-center gap-1 text-[10px] text-slate-500">
                              <span className="truncate min-w-0">{formatShortDate(transaction.date)}{wallet ? ` · ${nameOf(wallet, lang) || wallet.name}` : ''}</span>
                              <SharedAdderChip record={transaction} wallet={wallet} lang={lang} />
                            </span>
                          </span>
                        </span>
                        <span className={`shrink-0 text-xs font-bold tabular-nums ${transaction.type === 'income' ? 'text-emerald-700' : 'text-slate-800'}`}>
                          {transaction.type === 'income' ? '+' : '−'}{amountLabel}
                        </span>
                      </button>
                      {canDuplicate && onDuplicateTransaction && (
                        <button
                          type="button"
                          onClick={() => onDuplicateTransaction(transaction)}
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-500 hover:bg-violet-50 hover:text-violet-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
                          aria-label={pickTpl('{0} ကို ထပ်မံမှတ်တမ်းတင်ရန်', 'Duplicate {0}', lang, title)}
                          title={pick('ပုံစံတူကူးမည်', 'Duplicate', lang)}
                        >
                          <Copy className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>
          {/* [v7.7.73] That day's plans between the selected-day
              records and the Journal/Planner card (user order
              2026-12-20). Only when plans exist, the Planner chip
              is ON and the PIN is not locked — no empty card, no
              extra top row. Today is named today; another day is
              named by its date, never mislabelled. A tap opens
              the existing Planner edit popup. */}
          {selectedDayPlans.length > 0 && (
            <section data-day-plans={selectedDayStr} className="bg-white rounded-2xl border border-violet-100 p-3">
              <h3 className="flex items-center gap-1.5 text-sm font-bold text-slate-900">
                <ListTodo className="w-4 h-4 text-violet-600 shrink-0" />
                <span className="min-w-0 break-words">
                  {selectedDayStr === getLocalDateString(new Date())
                    ? pick('ယနေ့ အစီအစဉ်များ', "Today's plans", lang)
                    : `${pick('အစီအစဉ်များ', 'Plans', lang)} · ${formatJournalDateLabel(selectedDayStr, lang)}`}
                </span>
                <span className="shrink-0 rounded-full bg-violet-100 px-2 py-0.5 text-[11px] font-black text-violet-800">
                  {selectedDayPlans.length}
                </span>
              </h3>
              <ul className="mt-1 divide-y divide-slate-100">
                {selectedDayPlans.map((entry) => {
                  const meta = parsePlanMeta(entry);
                  const done = planIsDone(entry);
                  return (
                    <li key={entry.id}>
                      <button
                        type="button"
                        data-day-plan={entry.id}
                        onClick={() => setPlannerEditRequest({ id: entry.id, nonce: Date.now() })}
                        className="flex min-h-11 w-full min-w-0 items-center gap-1.5 rounded-lg px-1 py-1 text-left hover:bg-violet-50"
                      >
                        {meta.reminderTime && (
                          <span className="shrink-0 font-mono text-[11px] font-black text-emerald-700">{meta.reminderTime}</span>
                        )}
                        {meta.priority && (
                          <span className={`shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-black ${PLAN_PRIORITY_LABELS[meta.priority].chip}`}>
                            {lang === 'my' ? PLAN_PRIORITY_LABELS[meta.priority].my : PLAN_PRIORITY_LABELS[meta.priority].en}
                          </span>
                        )}
                        <span className={`min-w-0 flex-1 truncate text-xs font-bold ${done ? 'text-slate-400 line-through' : 'text-slate-800'}`}>
                          {parsePlan(entry).title}
                        </span>
                        <PlanSubtaskProgress entry={entry} />
                        {meta.repeat && <Repeat className="h-3 w-3 shrink-0 text-violet-600" />}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}
          {/* [v7.7.32] Day Journal below the selected-day records,
              travelling with them as one card group ([v7.7.52]:
              under Quick Add on Desktop, inline here below it).
              Only while Daily Notes is enabled; while off, the
              discover card below takes its place. */}
          {/* [v7.7.13] While OFF, one clear discoverable card
              explains Daily Notes and offers to turn it on —
              never forced, no entries/listener while off. */}
          {!journalEnabled && onOpenJournalSettings && (
            <section className="rounded-3xl bg-violet-50 p-4 ring-1 ring-violet-100" data-journal-discover="true">
              <h3 className="text-sm font-black text-violet-950">
                {textOf({ my: 'နေ့စဉ်မှတ်စု — ကိုယ်ပိုင် ဒိုင်ယာရီ', en: 'Daily Notes — your private journal' }, lang)}
              </h3>
              <p className="mt-1 text-xs font-semibold leading-relaxed text-slate-600">
                {textOf({
                  my: '#အမှတ်အသား၊ အရောင်၊ စိတ်အခြေအနေ၊ နေရာ၊ ပုံစံ၊ ပြက္ခဒိန်ပုံစံ၊ ဆက်တိုက်ရက်၊ ရှာဖွေမှုနှင့် PIN လော့ခ် အပြည့်ပါပါတယ်။ ကိုယ်တစ်ယောက်တည်းသာ မြင်ရပြီး မူလအားဖြင့် ပိတ်ထားပါသည်။',
                  en: 'Full journal: #tags, colours, mood, place, templates, calendar view, streaks, search and a PIN lock. Only you can see it; it is off by default.',
                }, lang)}
              </p>
              <button type="button" data-journal-open-settings="true" onClick={onOpenJournalSettings}
                className="mt-2.5 min-h-11 rounded-full bg-violet-600 px-5 text-sm font-black text-white">
                {textOf({ my: 'ဆက်တင်တွင် ဖွင့်မည်', en: 'Turn on in Settings' }, lang)}
              </button>
            </section>
          )}
          {journalEnabled && (
            <DayJournalCard
              lang={lang}
              date={selectedDayStr}
              entries={journalEntries ?? []}
              syncStateById={journalSyncStateById}
              isGuest={journalIsGuest}
              onAdd={onAddJournal}
              onEdit={onEditJournal}
              onDelete={onDeleteJournal}
              onTogglePlanDone={onTogglePlanDone}
              onCreatePlan={onCreatePlan}
              onUpdatePlan={onUpdatePlan}
              onTogglePlanSubtask={onTogglePlanSubtask}
              onConvertPlan={onConvertPlan}
              locked={journalLocked}
              pinHash={journalPinHash}
              pinSalt={journalPinSalt}
              onUnlock={onUnlockJournal}
              onJournalMonthChange={onJournalMonthChange}
              plannerEditRequest={plannerEditRequest}
            />
          )}
        </div>
      </MovableCard>
      {/* [v7.7.11] The Financial Health card is removed from Home
          (user order 2026-12-14). The health calculation, the Hero
          badge/modal and the Analytics/Budget health views stay. */}

      {/* [v7.7.4] WiseFlow #5 typed Quick Add — parser proposes,
          user confirms/edits, only then saves. */}
      {onQuickAddTransaction && (
        <QuickAddCard
          lang={lang}
          categories={categories}
          wallets={wallets}
          onCreate={onQuickAddTransaction}
        />
      )}

      {/* [v7.7.52] Desktop landing place for the selected-day
          records + Day Journal: directly under Quick Add, same
          column. Empty (and hidden) below Desktop, where those
          cards stay inline under the calendar; if Quick Add is
          ever absent the cards simply take this same spot. */}
      <SlotTarget name="under-quick-add" />

      {/* DEBT REMINDERS — [v7.5.75] p-4→p-3, tighter header/row gaps; content unchanged. */}
      {urgentDebts.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 p-3">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-bold text-sm text-slate-900 flex items-center gap-1.5">
              <AlertCircle className="w-4 h-4 text-amber-600" />
              {pick('အကြွေး အသိပေးချက်', 'Debt Reminders', lang)}
            </h3>
            <button type="button" onClick={() => onSelectTab('debts')}
              className="text-xs font-semibold text-violet-600 hover:underline cursor-pointer">
              {pick('အားလုံး', 'All', lang)}
            </button>
          </div>
          <div className="space-y-1.5">
            {urgentDebts.map((debt) => {
              const rem = debt.totalAmount - debt.paidAmount;
              const overdue = isOverdue(debt.dueDate);
              const isRec = debt.type === 'receivable';
              // [v7.5.55] Tappable row: opens the Debts tab. Due date is
              // DD/MM/YYYY via formatShortDate (was raw YYYY-MM-DD).
              return (
                <button key={debt.id} type="button" onClick={() => onSelectTab('debts')} className={'w-full flex items-center justify-between p-2 rounded-xl text-left cursor-pointer transition-colors ' + (overdue ? 'bg-rose-50 hover:bg-rose-100' : 'bg-slate-50 hover:bg-slate-100')}>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-900 truncate">{debt.personName}</div>
                    <div className="text-[10px] text-slate-500 truncate">
                      {isRec ? (pick('ရရန်', 'Owed to you', lang)) : (pick('ပေးရန်', 'You owe', lang))}
                      {debt.dueDate ? (
                        <>
                          {' · '}
                          {overdue && <AlertTriangle className="w-3 h-3 text-rose-600 inline -mt-0.5 mr-0.5" />}
                          {formatShortDate(debt.dueDate)}
                        </>
                      ) : ''}
                    </div>
                  </div>
                  <div className={'text-xs font-bold font-mono shrink-0 ' + (overdue ? 'text-rose-700' : 'text-slate-800')} title={heroBalanceHidden ? undefined : formatMMK(rem)}>
                    {heroBalanceHidden ? '••••' : formatLakhs(rem, lang)}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* HABIT STREAK & CONTEXTUAL HELP BAR */}
      <div className="rounded-2xl bg-gradient-to-r from-amber-50/75 via-[#EAF0EC]/75 to-white border border-amber-200/70 p-3 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => onSelectTab('badges')}
          className="flex items-center gap-2.5 min-w-0 text-left cursor-pointer group"
        >
          <div className="w-9 h-9 rounded-xl bg-amber-500/15 text-amber-700 border border-amber-300/60 flex items-center justify-center shrink-0">
            <JadeStreakFlame className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-extrabold text-slate-900 flex items-center gap-1.5">
              <span>
                {lang === 'my'
                  ? `${dailyStreak.currentStreak} ရက်ဆက်တိုက် ဇွဲကောင်း`
                  : `${dailyStreak.currentStreak}-Day Habit Streak`}
              </span>
              <JadeTrophyEmblem className="w-3.5 h-3.5 text-amber-600 shrink-0" />
            </div>
            <div className="text-[11px] text-slate-600 truncate group-hover:text-emerald-700 transition-colors">
              {dailyStreak.todayLogged
                ? pick('ယနေ့ စာရင်းမှတ်ပြီး • ဆုတံဆိပ်များ ကြည့်ရန် နှိပ်ပါ', 'Logged today • Tap to view milestone badges', lang)
                : pick('ဆုတံဆိပ်များ ကြည့်ရှုရန် နှိပ်ပါ →', 'Tap to view habit badges & rewards →', lang)}
            </div>
          </div>
        </button>
        {transactions.length < 3 && (
          <button
            type="button"
            onClick={() => openHelp('overview')}
            className="px-2.5 py-2 rounded-xl bg-white hover:bg-emerald-50 border border-slate-200 hover:border-emerald-300 text-xs font-bold text-emerald-800 flex items-center gap-1 shrink-0 cursor-pointer transition-colors"
            title={pick('အသုံးပြုနည်း အကူအညီ', 'Quick help for this page', lang)}
          >
            <HelpCircle className="w-3.5 h-3.5 text-emerald-600" />
            <span>{pick('အကူအညီ', 'Help', lang)}</span>
          </button>
        )}
      </div>
      </div>
      </div>
      {/* [v7.5.2] Currency Breakdown Modal (drill-down) */}
      {showCurrencyBreakdown && (
        <div
          className="fixed inset-0 z-[150] bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowCurrencyBreakdown(false)}
        >
          <div
            className="bg-white rounded-3xl max-w-md w-full shadow-2xl border border-slate-200 p-5 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-xl bg-[#EAF0EC] text-[#059669] flex items-center justify-center shrink-0">
                  <JadeWalletIcon iconKey="wallet" className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-base text-slate-900">
                    {pick('ငွေကြေး အလိုက် ခွဲခြမ်းချက်', 'Currency Breakdown', lang)}
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    {/* [v7.7.92] One wallet in scope: its name, not a bare count of one. */}
                    {scopedWallets.length === 1 && getSingleWalletLabel(scopedWallets[0], lang)
                      ? pickTpl('{0} · ငွေကြေး {1} မျိုး', '{0} · {1} currencies', lang, getSingleWalletLabel(scopedWallets[0], lang), currencyBreakdownData.length)
                      : pickTpl('ပိုက်ဆံအိတ် {0} ခု · ငွေကြေး {1} မျိုး', '{0} wallets · {1} currencies', lang, scopedWallets.length, currencyBreakdownData.length)}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowCurrencyBreakdown(false)}
                aria-label={pick('ပိတ်မည်', 'Close', lang)}
                className="w-11 h-11 min-w-11 min-h-11 rounded-full hover:bg-slate-100 text-slate-500 flex items-center justify-center cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2">
              {currencyBreakdownData.length === 0 ? (
                <div className="py-6 text-center text-sm text-slate-500">
                  {pick('ပိုက်ဆံအိတ် မရှိပါ', 'No wallets', lang)}
                </div>
              ) : (
                currencyBreakdownData.map((row) => (
                  <div
                    key={row.code}
                    className="p-3 rounded-2xl bg-slate-50 border border-slate-200/70 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="text-2xl shrink-0">{row.flag}</span>
                      <div className="min-w-0">
                        <div className="font-bold text-sm text-slate-900">{row.code}</div>
                        <div className="text-[10px] text-slate-500">
                          {row.count} {pick('ပိုက်ဆံအိတ်', 'wallets', lang)}
                        </div>
                        {/* [v7.5.56] Shared wallets in this currency, with owner (findings 24/25). */}
                        {row.sharedNames.length > 0 && (
                          <div className="text-[10px] text-amber-800 font-semibold truncate" title={row.sharedNames.join(', ')}>
                            {row.sharedNames.join(', ')}
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="font-mono font-bold text-sm text-slate-900">
                        {row.total.toLocaleString('en-US', { maximumFractionDigits: 2 })} {row.symbol}
                      </div>
                      {row.sharedTotalMMK !== 0 && (
                        <div className="text-[10px] text-amber-700 font-bold flex items-center justify-end gap-1" title={formatMMK(row.sharedTotalMMK)}>
                          <Users className="w-3 h-3 shrink-0" />
                          <span>{pickTpl('🤝 မျှဝေထား {0}', '🤝 Shared {0}', lang, formatLakhs(row.sharedTotalMMK, lang)).replace(/^🤝\s*/u, '')}</span>
                        </div>
                      )}
                      {row.code !== 'MMK' && (
                        <div className="text-[10px] text-emerald-700 font-bold" title={formatMMK(row.totalMMK)}>
                          ≈ {formatLakhs(row.totalMMK, lang)}
                        </div>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>

            {currencyBreakdownData.length > 0 && (
              <div className="pt-3 border-t-2 border-dashed border-slate-200 space-y-1.5">
                {/* [v7.5.56] Shared/own split of the total (finding 24). */}
                {sharedWalletsInScope.length > 0 && (
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-700 flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                      <span>{pick('🤝 မျှဝေထား / 👤 ကိုယ်ပိုင်', '🤝 Shared / 👤 Own', lang).replace(/[🤝👤]\s*/gu, '')}</span>
                    </span>
                    <span className="font-mono font-bold text-slate-800" title={`${formatMMK(sharedWalletBalance)} / ${formatMMK(ownWalletBalance)}`}>
                      {formatLakhs(sharedWalletBalance, lang)} / {formatLakhs(ownWalletBalance, lang)}
                    </span>
                  </div>
                )}
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700">
                    {getAmountDisplayMode() === 'kyat' ? pick('စုစုပေါင်း (ကျပ်ဖြင့်)', 'Total (kyat)', lang) : pick('စုစုပေါင်း (သိန်းဖြင့်)', 'Total (lakh)', lang)}
                  </span>
                  <span className="font-mono font-black text-base text-emerald-700" title={formatMMK(totalWalletBalance)}>
                    {formatLakhs(totalWalletBalance, lang)}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* [v7.5.60 S14] Inline toast (replaces native alert()). */}
      {toastMessage && (
        <Toast message={toastMessage} dismissLabel={pick('ပိတ်မည်', 'Dismiss', lang)} onClose={() => setToastMessage(null)} />
      )}

    </div>
  );
};
