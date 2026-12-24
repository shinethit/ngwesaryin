import { ChristmasCellAccent } from './ChristmasCellAccent';
import { MonthThemeBackdrop, MonthThemeCell, MonthThemeVignette } from './MonthThemeCell';
import { monthThemeForMonth0 } from '../utils/monthThemes';
import React, { useState, useMemo, useEffect } from 'react';
import { ChevronLeft, ChevronRight, ListTodo, Lock, NotebookPen, Store, Tag, Users, X } from 'lucide-react';
import { JadeCalendarEmblem } from './icons/JadeReserveIcons';
import { Transaction, Category, Wallet, FuelLog, type JournalEntry } from '../types';
import { formatMMK, getAmountDisplayMode, formatAbsoluteKyats, getCategoryDisplayName } from '../utils/formatters';
import {
  resolveCalendarDetailMainLabel,
  resolveCalendarDetailLine,
} from '../utils/calendarDetailLabels';
import {
  findFuelLogForTransaction,
  formatFuelRowLineWithRate,
} from '../utils/fuelRowLine';
import { isTransferTransaction, isWalletMatch, isSharedWallet } from '../utils/walletBalance';
import { isReconcileTransaction } from '../utils/financialHealth'; // [v7.6.73] Reconcile lines are visible but never counted in daily totals; the day still counts as having records.
import { getLocalDateString } from '../utils/dateUtils';
import { CategoryTile } from './CategoryIcon';
import { resolveRecordTileIcon } from '../utils/categoryPictures';
import { HeadingInfoButton, useHeadingInfo } from './HeadingInfo';
import type { Lang } from '../utils/i18n';
import { pick, pickTpl } from '../utils/i18nText';
import { SharedAdderChip } from './SharedAdderChip';
import { getMonthNames, getWeekdayMediumNames, getWeekdayNames } from '../utils/monthLabels';
import {
  formatMyanmarDate,
  myanmarCellLabel,
  myanmarDateForIso,
  myanmarMonthSubtitle,
} from '../utils/myanmarCalendar';
import {
  holidayOn,
  loadCalendarOverlays,
  marketTownFor,
  saveCalendarOverlays,
  type CalendarOverlays,
} from '../utils/calendarOverlays';
import { journalCountByDate } from '../utils/journal';
import { isPlanEntry, parsePlan, parsePlanMeta, planIsDone } from '../utils/journalInsights';
import { plansByDate } from '../utils/plannerCalendar';
import { PlanMetaChips } from './PlanMetaFields';
import { PlanSubtaskProgress } from './PlanSubtasks';
import { NagaHeadIcon } from './NagaHeadIcon';
import { myanmarDayInfoForIso, NAGA_LABEL } from '../utils/myanmarAstro'; // [v7.7.43] Sabbath / Yat Yaza / Naga, from the one conversion in myanmarCalendar.ts
import {
  loadCalendarViewMode,
  saveCalendarViewMode,
  visibleCalendarSlots,
  type CalendarDaySlot,
  type CalendarViewMode,
} from '../utils/smartCalendarWeek';

interface SmartCalendarCardProps {
  transactions: Transaction[];
  categories?: Category[];
  wallets?: Wallet[];
  lang: Lang;
  // [v7.6.20] Fuel logs for the day-detail fuel line (with rate).
  // Optional: absent/empty keeps the pre-7.6.20 detail lines.
  fuelLogs?: FuelLog[];
  // [v7.7.0] Daily Notes (opt-in): absent/disabled renders ZERO
  // journal traces — no pen markers, no legend line, no panel
  // section. Entries are the owner's only; never wallet-scoped.
  journalEnabled?: boolean;
  journalEntries?: JournalEntry[];
  // [v7.7.73] Journal PIN locked: plan markers keep their count,
  // but no plan title is ever shown in the day detail.
  journalLocked?: boolean;
  // [v7.7.73] Planner chip state may be owned by the Dashboard,
  // so the plans section under the calendar follows the same
  // on/off choice. Absent = the calendar keeps it itself.
  plannerVisible?: boolean;
  onPlannerVisibleChange?: (visible: boolean) => void;
  onJournalMonthChange?: (monthKey: string) => void;
  // [v7.7.11] Controlled selected day: Dashboard owns it so the
  // day-records list and the Day Journal below the calendar always
  // show the same day the calendar has selected. Absent = the
  // calendar keeps its own selection as before.
  selectedDayStr?: string;
  onSelectedDayChange?: (date: string) => void;
}

// [v7.6.46] Smart Calendar cell tint by day net (MMK): a big positive
// day (net strictly over 100,000) gets the premium navy/gold
// treatment, a smaller positive day a light green tint, a negative
// day a light red tint, and a zero/empty day stays white. Net sign
// decides; net == 0 with transactions present is white too.
export const PREMIUM_NET_THRESHOLD_MMK = 100000;

// Calendar cells follow the card width, not the browser viewport. The Home
// dashboard's right column is narrow on desktop, even when the viewport is
// large, so viewport breakpoints made those cells needlessly tall.
// [v7.7.12] Cell text must show in FULL (user order 2026-12-14,
// still cut off 2026-12-15): the rail was capped at 380px even
// on a 1920px screen (49px cells), amounts broke mid-number and
// the 8.5px/leading-tight market pill clipped Myanmar glyphs.
// Cells now scale with the card (container queries) and Myanmar
// lines carry glyph-safe leading; nothing is cut off or ellipsised.
const calendarCellSizeClass = 'min-h-[60px] @[400px]:min-h-[72px] @[560px]:min-h-[88px]';
const calendarOverlayCellClass = 'min-h-[88px] @[400px]:min-h-[100px] @[560px]:min-h-[116px]';

export type SmartDayCellTone = 'navy' | 'green' | 'red' | 'plain';

export function getSmartDayCellTone(net: number, hasData: boolean): SmartDayCellTone {
  if (!hasData) return 'plain';
  if (net > PREMIUM_NET_THRESHOLD_MMK) return 'navy';
  if (net > 0) return 'green';
  if (net < 0) return 'red';
  return 'plain';
}

// [v6.1.7] Compact number format for tight calendar cells
// [v7.5.58] Capped at 4 decimals so the longest token stays short
// (e.g. "12.3456") and cannot overflow the tiny day cells.
// Converts to lakhs (÷ 100,000) with up to 4 decimals, strips trailing zeros
// Examples: 100000 → "1" | 50000 → "0.5" | 63000 → "0.63"
//           72300 → "0.723" | 72350 → "0.7235" | 85015 → "0.8502"
const formatShortLakhs = (amount: number): string => {
  if (!Number.isFinite(amount) || amount === 0) return '0';
  // [v7.5.99] Kyat mode: the full grouped kyat number, no
  // abbreviation and no digit truncation (absolute, no suffix —
  // fmtCell's callers supply their own +/- sign, as in lakh mode).
  if (getAmountDisplayMode() === 'kyat') return formatAbsoluteKyats(amount);
  const lakhs = Math.abs(amount) / 100000;
  return lakhs.toFixed(4).replace(/\.?0+$/, '');
};

export const SmartCalendarCard: React.FC<SmartCalendarCardProps> = ({
  transactions,
  categories = [],
  wallets = [],
  lang,
  fuelLogs = [],
  journalEnabled = false,
  journalEntries = [],
  journalLocked = false,
  plannerVisible,
  onPlannerVisibleChange,
  onJournalMonthChange,
  selectedDayStr: controlledSelectedDayStr,
  onSelectedDayChange,
}) => {
  const todayStr = getLocalDateString(new Date());
  const [viewDate, setViewDate] = useState(() => new Date());
  // [v7.6.64] Heading explanation behind an info icon.
  const smartCalendarInfo = useHeadingInfo();
  // [v7.7.11] The selected day defaults to today (Dashboard passes
  // it controlled) so the day-records list and Day Journal have a
  // day from first load. The detail panel below still opens only
  // when a day cell is tapped, keeping the overview compact.
  const [internalSelectedDayStr, setInternalSelectedDayStr] = useState<string>(todayStr);
  const selectedDayStr = controlledSelectedDayStr ?? internalSelectedDayStr;
  // [v7.8.3] The panel directly below the calendar is TODAY's
  // records only (user order 2026-12-24); the selected day's
  // records live in the section below it (Dashboard). Tapping a
  // day opens this panel and selects that day for the section
  // below — the panel itself never follows the selection.
  const [detailOpen, setDetailOpen] = useState(false);
  const setSelectedDayStr = (date: string) => {
    setInternalSelectedDayStr(date);
    onSelectedDayChange?.(date);
  };

  // [v7.7.0] Calendar overlays (market day / Myanmar calendar /
  // public holidays): three toggles overlaid on this calendar, all
  // default ON, persisted per-device in localStorage (guest mode
  // works; no Firestore change). New strings use lang ternaries so
  // th/zh fall back to English with zero new i18n template pairs.
  const [storedOverlays, setOverlays] = useState<CalendarOverlays>(() => loadCalendarOverlays());
  const overlays: CalendarOverlays = {
    ...storedOverlays,
    planner: plannerVisible ?? storedOverlays.planner,
  };
  const toggleOverlay = (key: keyof CalendarOverlays) => {
    const next = { ...overlays, [key]: !overlays[key] };
    saveCalendarOverlays(next);
    setOverlays(next);
    if (key === 'planner') onPlannerVisibleChange?.(next.planner);
  };
  // [v7.7.73] The Sabbath (ဥပုသ်) is no longer a toggle (user
  // order 2026-12-20): its dot is an always-on indicator like the
  // full/new moon marks, named in the small legend under the grid.
  // It needs no extra cell height, so it stays out of anyOverlayOn;
  // the stored `sabbath` key is simply ignored.
  const anyOverlayOn =
    overlays.market || overlays.myanmar || overlays.holidays ||
    overlays.yatYaza || overlays.naga;
  // [v7.7.43] Traditional-belief note behind a small info tap.
  const [astroNoteOpen, setAstroNoteOpen] = useState(false);

  // [v7.7.38] Week/month view toggle: week shows only the
  // Sunday-start week row containing the selected day in the viewed
  // month (first week when the selection is outside it — see
  // visibleCalendarSlots); month shows the whole month as before.
  // Persisted per-device like the overlay toggles above. Month
  // navigation and the selected-day records are unchanged.
  const [calendarViewMode, setCalendarViewMode] = useState<CalendarViewMode>(
    () => loadCalendarViewMode(),
  );
  const changeCalendarViewMode = (mode: CalendarViewMode) => {
    setCalendarViewMode(mode);
    saveCalendarViewMode(mode);
  };
  const isMy = lang === 'my';

  // [v7.5.99 top-up] Kyat mode: day-cell/tile figures wrap in
  // full. [v7.7.11] Lakh mode wraps in full too — cell text is
  // never cut off at any width.
  const isKyatMode = getAmountDisplayMode() === 'kyat';

  // [v7.6.55] No local wallet picker: the calendar follows the Hero
  // wallet scope via the `wallets` prop (the Dashboard scope, A5).
  // An empty scope (no wallets at all) shows everything, as the old
  // empty-selection default did.
  const matchesWalletFilter = (walletId: string | undefined): boolean => {
    if (wallets.length === 0) return true;
    if (!walletId) return false;
    return wallets.some((w) => isWalletMatch(w, walletId));
  };

  // [v7.5.56] Shared-wallet helpers (finding 25): 🤝 + owner name.
  const getWalletOwnerName = (w: Wallet | undefined | null): string =>
    w?.ownerName || w?.ownerEmail || '';
  const findWalletForTx = (walletId: string | undefined): Wallet | undefined =>
    walletId ? wallets.find((w) => isWalletMatch(w, walletId)) : undefined;

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth(); // 0-indexed
  // [v7.7.82] The displayed month's theme, automatically (one pale
  // background + one corner mascot behind the whole grid, clean
  // cells, small special-day marks; geometry, rows and markers
  // untouched — see MonthThemeCell). Navigating months changes it.
  const monthTheme = monthThemeForMonth0(month);

  const monthKey = `${year}-${String(month + 1).padStart(2, '0')}`;

  // [v7.7.0] Tell the journal hook which month is on screen (only
  // when Daily Notes is enabled; disabled means no listener at all).
  useEffect(() => {
    if (journalEnabled) onJournalMonthChange?.(monthKey);
  }, [journalEnabled, monthKey, onJournalMonthChange]);

  // [v7.7.73] Plans were invisible here as plans: a #plan entry
  // only swelled the notes count, so the pen marker could mean a
  // note, a plan, or both, and the day detail listed neither.
  // Notes and plans are now counted apart; plans show their own
  // marker and their titles in the day detail, behind the
  // အစီအစဉ် chip (default ON, persisted with the other overlays).
  const journalCounts = useMemo(
    () => (journalEnabled
      ? journalCountByDate(journalEntries.filter((e) => !isPlanEntry(e)))
      : new Map<string, number>()),
    [journalEnabled, journalEntries],
  );
  const showPlans = journalEnabled && overlays.planner;
  const planMap = useMemo(
    () => (showPlans ? plansByDate(journalEntries) : new Map<string, JournalEntry[]>()),
    [showPlans, journalEntries],
  );
  const journalMonthHasNotes = useMemo(
    () => journalEnabled && journalEntries.some((entry) => !isPlanEntry(entry) && entry.date.startsWith(monthKey)),
    [journalEnabled, journalEntries, monthKey],
  );
  const monthHasPlans = useMemo(
    () => showPlans && [...planMap.keys()].some((d) => d.startsWith(monthKey)),
    [showPlans, planMap, monthKey],
  );
  const catMap = useMemo(() => new Map(categories.map((c) => [c.id, c])), [categories]);

  const monthNameMy = [
    'ဇန်နဝါရီ', 'ဖေဖော်ဝါရီ', 'မတ်', 'ဧပြီ', 'မေ', 'ဇွန်',
    'ဇူလိုင်', 'သြဂုတ်', 'စက်တင်ဘာ', 'အောက်တိုဘာ', 'နိုဝင်ဘာ', 'ဒီဇင်ဘာ'
  ];
  const monthNameEn = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  // [v7.7.23] Compact month title (ဒီဇင်ဘာ 2026 / December 2026):
  // the long form crushed unreadable in the narrow side column.
  const currentMonthTitle = pickTpl('{1} {0}', '{2} {0}', lang, year, getMonthNames(lang)[month], monthNameEn[month]);

  // [v7.5.60 S19] Phones have no hover for the title tooltips: tapping
  // a lakh amount toggles it to the exact kyat value, and back.
  // fmtCell / formatShortLakhs return ABSOLUTE values (Math.abs) by
  // design — every caller supplies its own +/- sign. [v7.5.95 H1]
  // The Net render sites must use '-' for negatives, never ''.
  const [amountsExact, setAmountsExact] = useState(false);
  const toggleExactAmounts = () => setAmountsExact((v) => !v);
  const fmtCell = (amount: number): string =>
    amountsExact ? formatMMK(Math.abs(amount)) : formatShortLakhs(amount);

  const shiftMonth = (offset: number) => {
    const next = new Date(year, month + offset, 1);
    setViewDate(next);
    // [v7.5.60 S21] The selected day belongs to the old month — pick the
    // matching day in the new month (today if it is this month, else the 1st).
    const nextKey = `${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, '0')}`;
    if (selectedDayStr.slice(0, 7) !== nextKey) {
      const today = new Date();
      const isCurrentMonth =
        next.getFullYear() === today.getFullYear() && next.getMonth() === today.getMonth();
      const nextSelected = isCurrentMonth ? getLocalDateString(today) : `${nextKey}-01`;
      setSelectedDayStr(nextSelected);
    }
  };

  // Build calendar grid
  const calendarGrid = useMemo(() => {
    const firstDayOfMonth = new Date(year, month, 1);
    const lastDayOfMonth = new Date(year, month + 1, 0);

    let startDayOfWeek = firstDayOfMonth.getDay(); // 0 = Sunday
    const daysInMonth = lastDayOfMonth.getDate();

    const days: CalendarDaySlot[] = [];
    for (let i = 0; i < startDayOfWeek; i++) {
      days.push({ dayNum: null, dateStr: null });
    }

    for (let d = 1; d <= daysInMonth; d++) {
      const dayStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      days.push({ dayNum: d, dateStr: dayStr });
    }

    return days;
  }, [year, month]);

  const visibleSlots = visibleCalendarSlots(
    calendarGrid,
    calendarViewMode,
    selectedDayStr,
    monthKey,
  );

  // Aggregate daily totals map
  const dailyMap = useMemo(() => {
    const map = new Map<string, { income: number; expense: number; count: number; net: number; sharedIncome: number; sharedExpense: number }>();

    transactions.forEach((t) => {
      if (!t || !t.date || isTransferTransaction(t)) return;
      if (!t.date.startsWith(monthKey)) return;
      if (!matchesWalletFilter(t.walletId)) return;

      // [v7.6.73] A reconcile line is visible but never counted: its
      // amounts stay out of every daily total, while the day still
      // counts as having records (count increments below).
      const isRec = isReconcileTransaction(t);
      const existing = map.get(t.date) || { income: 0, expense: 0, count: 0, net: 0, sharedIncome: 0, sharedExpense: 0 };
      const amt = Number(t.amount) || 0;
      // [v7.5.56] Shared/own split for the month summary (finding 24).
      const shared = isSharedWallet(findWalletForTx(t.walletId));
      if (!isRec) {
        if (t.type === 'income') {
          existing.income += amt;
          if (shared) existing.sharedIncome += amt;
        } else if (t.type === 'expense') {
          existing.expense += amt;
          if (shared) existing.sharedExpense += amt;
        }
        existing.net = existing.income - existing.expense;
      }
      existing.count += 1;
      map.set(t.date, existing);
    });

    return map;
  }, [transactions, monthKey, wallets]);

  // [v7.5.56] Month shared totals, for the split line under the header.
  const monthSharedSummary = useMemo(() => {
    let income = 0;
    let expense = 0;
    dailyMap.forEach((d) => {
      income += d.sharedIncome;
      expense += d.sharedExpense;
    });
    return { income, expense, net: income - expense };
  }, [dailyMap]);

  // [v7.8.3] Today's transactions for the panel directly below
  // the calendar — pinned to today, never the selected day.
  const todayTxs = useMemo(() => {
    return transactions.filter(
      (t) =>
        t &&
        t.date === todayStr &&
        !isTransferTransaction(t) &&
        matchesWalletFilter(t.walletId)
    );
  }, [transactions, todayStr, wallets]);

  // [v7.5.60 N5] Transfers are excluded from the totals above, but a day
  // with ONLY transfers is not an empty day — count them so the empty
  // state can say so instead of "မှတ်တမ်း မရှိပါ".
  const todayTransferCount = useMemo(() => {
    return transactions.filter(
      (t) =>
        t &&
        t.date === todayStr &&
        isTransferTransaction(t) &&
        matchesWalletFilter(t.walletId)
    ).length;
  }, [transactions, todayStr, wallets]);

  const todaySummary = useMemo(() => {
    let income = 0;
    let expense = 0;
    todayTxs.forEach((t) => {
      if (isReconcileTransaction(t)) return; // [v7.6.73] Visible but never counted; the list above keeps the line.
      const amt = Number(t.amount) || 0;
      if (t.type === 'income') income += amt;
      else if (t.type === 'expense') expense += amt;
    });
    return { income, expense, net: income - expense };
  }, [todayTxs]);

  // [v7.5.56] Shared/own split (finding 24), today panel since v7.8.3.
  const todaySharedSummary = useMemo(() => {
    let income = 0;
    let expense = 0;
    todayTxs.forEach((t) => {
      if (!isSharedWallet(findWalletForTx(t.walletId))) return;
      if (isReconcileTransaction(t)) return; // [v7.6.73] Same exclusion as todaySummary: the two summaries must agree.
      const amt = Number(t.amount) || 0;
      if (t.type === 'income') income += amt;
      else if (t.type === 'expense') expense += amt;
    });
    return { income, expense, net: income - expense };
  }, [todayTxs, wallets]);

  const weekDays = getWeekdayMediumNames(lang);

  // [v7.7.13] Short weekday fragments removed — full names wrap.

  // [v7.5.55] Localized selected-day label with hardcoded Myanmar names
  // (some phone browsers lack the Intl 'my-MM' locale) — was raw ISO.
  const formatSelectedDay = (dateStr: string): string => {
    const parts = dateStr.split('-');
    if (parts.length !== 3) return dateStr;
    const y = parseInt(parts[0], 10);
    const m = parseInt(parts[1], 10) - 1;
    const d = parseInt(parts[2], 10);
    const dt = new Date(y, m, d);
    if (isNaN(dt.getTime())) return dateStr;
    if (lang === 'th') return `${getWeekdayNames('th')[dt.getDay()]}ที่ ${d} ${getMonthNames('th')[m]} ${y}`;
    if (lang === 'zh') return `${y}年${getMonthNames('zh')[m]}${d}日 ${getWeekdayNames('zh')[dt.getDay()]}`;
    if (lang === 'my') return `${weekDays[dt.getDay()]}၊ ${d} ${monthNameMy[m]} ${y} ခုနှစ်`;
    const daysEnFull = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    return `${daysEnFull[dt.getDay()]}, ${d} ${monthNameEn[m]} ${y}`;
  };

  // [v7.7.43] One chip renderer for both tap-chip rows (the v7.7.42
  // row unchanged in style; the add-on row below it). The label IS
  // the button: on = its own soft colour, off = white. Never
  // horizontal scroll — each row is flex-nowrap with min-w-0 chips
  // whose labels wrap inside the chip.
  const renderOverlayChip = ({ key, label, onClass, dotClass }: { key: keyof CalendarOverlays; label: string; onClass: string; dotClass: string }) => {
    const on = overlays[key];
    return (
      <button
        key={key}
        type="button"
        data-calendar-overlay-chip={key}
        aria-pressed={on}
        aria-label={label}
        onClick={() => toggleOverlay(key)}
        className={`min-w-0 flex-1 min-h-9 flex items-center justify-center gap-1 rounded-full border px-1.5 py-0.5 text-center cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-violet-600 ${
          on ? onClass : 'border-slate-200 bg-white text-slate-500'
        }`}
      >
        {/* [v7.7.74] The naga picture belongs HERE, on its own
            top နဂါးခေါင်း chip (user: the picture was in the wrong
            place) — small, in place of the dot, the chip still
            tapped to toggle and the top still two rows. The day
            cells show only the direction arrow. */}
        {key === 'naga' ? (
          <NagaHeadIcon direction="west" className="h-7 w-auto shrink-0" />
        ) : (
          <span aria-hidden className={`w-1.5 h-1.5 rounded-full shrink-0 ${on ? dotClass : 'bg-slate-300'}`} />
        )}
        <span className="min-w-0 break-words text-[10px] font-bold leading-[1.35]">{label}</span>
      </button>
    );
  };

  return (
    // [v7.5.75] Tighter outer padding/gaps; day cells also scale with the
    // card width so the Home side column does not stretch the calendar.
    <div data-calendar-summary className="month-cal-card @container relative w-full min-w-0 overflow-hidden rounded-3xl border border-slate-200/90 shadow-xs p-2.5 sm:p-3.5 space-y-2.5" style={{ borderColor: monthTheme.border }}>
      {/* [v7.7.86] Demo3 ground: the scene behind the WHOLE card,
          heading and chips included (see MonthThemeCell). */}
      <MonthThemeBackdrop theme={monthTheme} />
      {/* Header & Month Navigator — [v7.7.33] heading and month
          selector share ONE line at EVERY width, phones included
          (user order repeated 2026-12-16: the narrow-card two-row
          stack is rejected). The heading stays on one line at a
          compact size, the selector flexes into the remaining
          width with compact chevrons, and the month title wraps
          inside the selector instead of pushing it to a new row.
          Explanation/shared lines sit below the row, full width. */}
      <div data-calendar-header-row className="flex flex-row items-center gap-1 sm:gap-2 min-w-0">
        <div className="flex min-w-0 shrink-0 items-center gap-1 sm:gap-2.5">
          <div className="hidden @[560px]:flex w-8 h-8 rounded-xl bg-violet-50 text-violet-700 border border-violet-200/70 items-center justify-center shrink-0 shadow-2xs">
            <JadeCalendarEmblem className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-0.5">
              <h3 data-calendar-summary-heading className="font-bold text-[11px] @[480px]:text-xs @[560px]:text-sm text-slate-900 whitespace-nowrap leading-tight">
                {pick('စာရင်းပြက္ခဒိန်ချုပ်', 'Calendar Summary', lang)}
              </h3>
              {/* [v7.6.64] Heading explanation behind an info icon. */}
              <HeadingInfoButton info={smartCalendarInfo} lang={lang} />
            </div>
          </div>
        </div>

        {/* Month Switcher — [v7.5.68 R3] month pill is nowrap so it stays the same height as the ‹ › buttons. */}
        <div data-calendar-month-selector className="flex min-w-0 flex-1 items-center gap-0.5 sm:gap-1 bg-slate-100 p-0.5 sm:p-1 rounded-xl border border-slate-200/80">
          <button
            type="button"
            onClick={() => shiftMonth(-1)}
            className="min-w-8 min-h-11 px-0.5 py-1.5 rounded-lg bg-white hover:bg-slate-50 text-slate-700 shadow-2xs transition-all cursor-pointer flex items-center justify-center shrink-0"
            aria-label={pick('ပြီးခဲ့သည့်လ', 'Previous month', lang)}
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          {/* [v7.7.4] Gregorian + Myanmar month headings on ONE
              line (user order 2026-12-14), wrapping gracefully at
              narrow widths instead of overflowing. The Myanmar
              part follows the Myanmar-calendar overlay toggle. */}
          <span data-calendar-month-heading className="px-0.5 @[560px]:px-2 text-[10px] @[560px]:text-xs font-black text-slate-800 leading-tight min-w-0 flex-1 text-center break-words">
            {currentMonthTitle}
            {overlays.myanmar && (
              <span className="font-bold text-slate-600">
                {' · '}
                {myanmarMonthSubtitle(year, month, isMy)}
              </span>
            )}
          </span>
          <button
            type="button"
            onClick={() => shiftMonth(1)}
            className="min-w-8 min-h-11 px-0.5 py-1.5 rounded-lg bg-white hover:bg-slate-50 text-slate-700 shadow-2xs transition-all cursor-pointer flex items-center justify-center shrink-0"
            aria-label={pick('နောက်လ', 'Next month', lang)}
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
            {smartCalendarInfo.open && (
            <p className="text-[11px] text-slate-500 font-medium">
              {isKyatMode
                ? (pick('ရက်စွဲအလိုက် ဝင်၊ ထွက်၊ ကျန် — ကျပ်ဂဏန်း အပြည့်အစုံ · ပမာဏကို နှိပ်ရင် ကျပ်အတိအကျ ကြည့်နိုင်ပါသည်', 'Daily In, Out, Net — full kyat numbers · tap an amount to see the exact kyat value', lang))
                : (pick('ရက်စွဲအလိုက် ဝင်၊ ထွက်၊ ကျန် — သိန်းဂဏန်းဖြင့် (×100,000) · ပမာဏကို နှိပ်ရင် ကျပ်အတိအကျ ကြည့်နိုင်ပါသည်', 'Daily In, Out, Net — in lakhs (×100,000) · tap an amount to see the exact kyat value', lang))}
            </p>
            )}
            {/* [v7.5.56] Month shared split (finding 24). */}
            {(monthSharedSummary.income > 0 || monthSharedSummary.expense > 0) && (
              <p className="text-[11px] text-amber-700 font-semibold flex items-center gap-1" title={`Shared in: ${formatMMK(monthSharedSummary.income)} · out: ${formatMMK(monthSharedSummary.expense)}`}>
                <Users className="w-3 h-3 shrink-0" />
                <span>
                  {pickTpl('🤝 ဒီလ မျှဝေထား — ဝင် +{0} · ထွက် -{1} · ကျန် {2}{3}', '🤝 Shared this month — in +{0} · out -{1} · net {2}{3}', lang, fmtCell(monthSharedSummary.income), fmtCell(monthSharedSummary.expense), monthSharedSummary.net < 0 ? '-' : '+', fmtCell(monthSharedSummary.net)).replace(/^🤝\s*/u, '')}
                </span>
              </p>
            )}


      {/* [v7.7.42] Overlay TAP CHIPS (user, 2026-12-17): the small
          switch buttons are gone — each label IS the button. Tap
          it and its colour changes (on = the overlay's own colour:
          market amber like the Taunggyi pill, Myanmar calendar
          violet, holidays rose like the holiday dot; off = white)
          while that overlay shows / hides in the calendar below.
          Same three overlays, same persisted preferences and
          defaults (ngwe_calendar_overlays), same row, never
          horizontal scroll — labels wrap inside their chip.
          [v7.7.42 revision, parent render check] COMPACT: 36px
          chips, 10px labels, soft tinted fill + coloured
          border/text/dot when on (never saturated full-width
          pills), white when off. */}
      <div className="flex flex-nowrap items-stretch gap-1" data-calendar-toggle-row>
        {([
          { key: 'market', label: pick('ဈေးနေ့', 'Market day', lang), onClass: 'border-amber-300 bg-amber-100 text-amber-900', dotClass: 'bg-amber-500' },
          { key: 'myanmar', label: pick('မြန်မာပြက္ခဒိန်', 'Myanmar calendar', lang), onClass: 'border-violet-300 bg-violet-100 text-violet-800', dotClass: 'bg-violet-600' },
          { key: 'holidays', label: pick('ရုံးပိတ်ရက်', 'Public holidays', lang), onClass: 'border-rose-300 bg-rose-100 text-rose-800', dotClass: 'bg-rose-600' },
        ] as { key: keyof CalendarOverlays; label: string; onClass: string; dotClass: string }[]).map(renderOverlayChip)}
        {/* [v7.7.40] ONE switching chip on the market-day toggles
            row (saves a line): week = purple ရက်သတ္တပတ်, month =
            white လ. Same persisted mode, Sunday week, default month. */}
        <button
          type="button"
          data-calendar-view-toggle
          data-calendar-view-mode={calendarViewMode}
          aria-pressed={calendarViewMode === 'week'}
          aria-label={pick('ပြက္ခဒိန် မြင်ကွင်း', 'Calendar view', lang)}
          onClick={() => changeCalendarViewMode(calendarViewMode === 'week' ? 'month' : 'week')}
          className={`min-h-9 shrink-0 rounded-full border px-2.5 py-0.5 text-[10px] font-black leading-[1.35] cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-violet-600 ${
            calendarViewMode === 'week'
              ? 'border-violet-600 bg-violet-600 text-white shadow-2xs'
              : 'border-slate-200 bg-white text-slate-700'
          }`}
        >
          {calendarViewMode === 'week' ? pick('ရက်သတ္တပတ်', 'Week', lang) : pick('လ', 'Month', lang)}
        </button>
      </div>

      {/* [v7.7.43] Myanmar calendar add-on chips, same tap-chip
          style, their own compact row so no label is squeezed and
          nothing scrolls sideways. The two traditional-belief
          chips default off. [v7.7.73] The top stays TWO toggle
          rows (user order 2026-12-20): ဥပုသ် lost its toggle (an
          always-on indicator now, named under the grid), and the
          Planner chip takes that same slot in this row — no new
          row, nothing else moved. */}
      <div className="flex flex-nowrap items-stretch gap-1" data-calendar-astro-row>
        {([
          { key: 'yatYaza', label: pick('ရက်ရာဇာ/ပြဿဒါး', 'Yat Yaza/Pyathada', lang), onClass: 'border-emerald-300 bg-emerald-100 text-emerald-900', dotClass: 'bg-emerald-600' },
          { key: 'naga', label: pick('နဂါးခေါင်း', 'Naga head', lang), onClass: 'border-sky-300 bg-sky-100 text-sky-900', dotClass: 'bg-sky-600' },
          ...(journalEnabled
            ? [{ key: 'planner', label: pick('အစီအစဉ်', 'Planner', lang), onClass: 'border-violet-300 bg-violet-100 text-violet-900', dotClass: 'bg-violet-600' }]
            : []),
        ] as { key: keyof CalendarOverlays; label: string; onClass: string; dotClass: string }[]).map(renderOverlayChip)}
      </div>

      {/* Calendar Grid */}
      <div data-month-theme={monthTheme.key} className="relative">
        {/* Weekdays Header */}
        {/* [v7.7.13] Full weekday names at EVERY width (user
            screenshot 2026-12-15: fragments only). The short-name
            swap below 500px container is removed; full names wrap
            (overflow-wrap anywhere) at a smaller phone size with
            glyph-safe leading — never clipped, never ellipsised. */}
        <div className="month-cal-weekdays relative mb-1 grid grid-cols-7 rounded-2xl text-center text-[8.5px] @[400px]:text-[10px] @[560px]:text-xs leading-[1.6] font-bold text-slate-600 py-1.5" data-calendar-weekdays="true">
          {(lang === 'my'
            ? ['တနင်္ဂနွေ', 'တနင်္လာ', 'အင်္ဂါ', 'ဗုဒ္ဓဟူး', 'ကြာသပတေး', 'သောကြာ', 'စနေ']
            : lang === 'en'
              ? ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
              : weekDays
          ).map((w, idx) => (
            <div key={idx} data-calendar-weekday={w} className={`min-w-0 break-words px-0 leading-[1.6] [overflow-wrap:anywhere] ${idx === 0 || idx === 6 ? 'text-rose-700' : ''}`}>
              {w}
            </div>
          ))}
        </div>

        {/* Days Matrix. [v7.7.82] One pale month background and
            one corner mascot behind the WHOLE grid; the translucent
            cells (.month-cal-* in index.css) render over it, so no
            cell carries its own motif and nothing covers a word. */}
        <div className="relative grid w-full grid-cols-7 gap-[3px]">
          {visibleSlots.map((slot, idx) => {
            if (!slot.dayNum || !slot.dateStr) {
              return (
                <div key={idx} className={`month-cal-cell month-cal-blank relative ${anyOverlayOn ? calendarOverlayCellClass : calendarCellSizeClass} p-1`} />
              );
            }

            const metrics = dailyMap.get(slot.dateStr);
            const isSelected = selectedDayStr === slot.dateStr;
            const isToday = slot.dateStr === todayStr;
            // [v7.6.46] Cell tint by day net; the selected ring wins
            // over every tint (selected keeps its indigo wash), and
            // the old faint amber today wash is replaced by the net
            // tint — today stays identifiable via its numeral badge.
            const cellTone = getSmartDayCellTone(metrics?.net ?? 0, !!metrics);
            const isNavyCell = cellTone === 'navy' && !isSelected;
            const cellBg = isSelected
              ? 'month-cal-selected bg-violet-50/30'
              : isNavyCell
                ? 'bg-[#1E3A5F]'
                : cellTone === 'green'
                  ? 'month-cal-green bg-emerald-50'
                  : cellTone === 'red'
                    ? 'month-cal-red bg-rose-50'
                    : 'month-cal-plain bg-white';

            // [v7.7.0] Overlay facts for this day (enabled toggles only).
            const marketTown = overlays.market ? marketTownFor(slot.dateStr) : null;
            const myanmarDate = overlays.myanmar ? myanmarDateForIso(slot.dateStr) : null;
            const holiday = overlays.holidays ? holidayOn(slot.dateStr) : null;
            const journalCount = journalEnabled ? journalCounts.get(slot.dateStr) || 0 : 0;
            // [v7.7.43] Add-on facts, only when a new chip is on.
            // [v7.7.73] Always computed: the Sabbath dot is an
            // indicator, not a toggle.
            const dayInfo = myanmarDayInfoForIso(slot.dateStr);
            const cellPlans = planMap.get(slot.dateStr) || [];
            const sabbathLabel = dayInfo
              ? dayInfo.sabbath.isSabbath
                ? pick('ဥပုသ်နေ့', 'Sabbath', lang)
                : dayInfo.sabbath.isSabbathEve
                  ? pick('အဖိတ်နေ့', 'Sabbath eve', lang)
                  : null
              : null;
            const astroLabels = dayInfo && overlays.yatYaza
              ? [
                  dayInfo.astro.yatYaza ? pick('ရက်ရာဇာ', 'Yat Yaza', lang) : null,
                  dayInfo.astro.pyathada === 'full'
                    ? pick('ပြဿဒါး', 'Pyathada', lang)
                    : dayInfo.astro.pyathada === 'afternoon'
                      ? pick('မွန်းလွဲ ပြဿဒါး', 'Pyathada (afternoon)', lang)
                      : null,
                ].filter(Boolean) as string[]
              : [];
            const overlayAria = [
              marketTown ? `${pick('ဈေးနေ့', 'Market day', lang)}: ${isMy ? marketTown.panelMy : marketTown.panelEn}` : null,
              myanmarDate ? `${pick('မြန်မာရက်', 'Myanmar date', lang)}: ${formatMyanmarDate(myanmarDate, isMy)}` : null,
              holiday ? `${pick('ရုံးပိတ်ရက်', 'Public holiday', lang)}: ${isMy ? holiday.nameMy : holiday.nameEn}` : null,
              sabbathLabel,
              ...astroLabels,
              dayInfo && overlays.naga ? `${pick('နဂါးခေါင်း', 'Naga head', lang)}: ${isMy ? NAGA_LABEL[dayInfo.naga].my : NAGA_LABEL[dayInfo.naga].en}` : null,
              journalCount > 0 ? pickTpl('မှတ်စု {0} ခု', '{1}', lang, journalCount, `${journalCount} note${journalCount === 1 ? '' : 's'}`) : null,
              cellPlans.length > 0 ? (isMy ? `အစီအစဉ် ${cellPlans.length} ခု` : `${cellPlans.length} plan${cellPlans.length === 1 ? '' : 's'}`) : null,
            ].filter(Boolean).join(' — ');

            return (
              <button
                key={idx}
                type="button"
                onClick={() => { setSelectedDayStr(slot.dateStr); setDetailOpen(true); }}
                aria-pressed={isSelected}
                aria-label={`${formatSelectedDay(slot.dateStr)}${metrics ? ` — ${pick('ဝင်ငွေ', 'income', lang)} ${formatMMK(metrics.income)}, ${pick('ထွက်ငွေ', 'expense', lang)} ${formatMMK(metrics.expense)}` : ''}${overlayAria ? ` — ${overlayAria}` : ''}`}
                className={`month-cal-cell ${cellBg} ${anyOverlayOn ? calendarOverlayCellClass : calendarCellSizeClass} min-w-0 p-1 @[400px]:p-1.5 flex flex-col justify-between gap-0.5 transition-all cursor-pointer hover:bg-violet-50/40 relative isolate text-left w-full ${
                  isSelected ? 'ring-2 ring-violet-600 z-10' : ''
                }`}
              >
                {/* [v7.7.73] Public holiday = a thin red bar across
                    the top of the cell, never a dot (user order
                    2026-12-20): the dot space stays free for the
                    plan and note markers, the date number and the
                    today circle stay readable, and the bar survives
                    selection and every cell tint. */}
                {/* [v7.7.82] Ordinary days: nothing. A real special
                    day: one small mark only. */}
                <MonthThemeCell dateStr={slot.dateStr} variant="smart" />
                {holiday && (
                  <span data-calendar-holiday-bar={slot.dateStr} aria-hidden className="absolute inset-x-0 top-0 h-[3px] bg-rose-600" />
                )}
                <ChristmasCellAccent dateStr={slot.dateStr} />
                <div className="flex min-w-0 flex-wrap items-center justify-between gap-x-0.5">
                  <span className={`relative h-[18px] w-[18px] shrink-0 @[400px]:h-5 @[400px]:w-5 @[560px]:h-[22px] @[560px]:w-[22px] rounded-full flex items-center justify-center text-[10px] @[400px]:text-[11px] @[560px]:text-xs font-bold font-mono ${
                    isToday ? (isNavyCell ? 'bg-amber-300 text-slate-900' : 'bg-violet-600 text-white') : isNavyCell ? 'text-amber-200' : 'text-slate-800'
                  }`}>
                    {slot.dayNum}
                  </span>
                  <span className="flex flex-wrap items-center justify-end gap-1">
                    {/* [v7.7.43] Add-on markers share the numeral row —
                        no extra cell row. Teal dot = ဥပုသ်, teal ring
                        = အဖိတ်, emerald diamond = ရက်ရာဇာ, rose
                        square = ပြဿဒါး (hollow = afternoon only),
                        small arrow = နဂါးခေါင်း direction. */}
                    {dayInfo.sabbath.isSabbath && (
                      <span data-calendar-sabbath={slot.dateStr} className="w-[7px] h-[7px] rounded-full bg-teal-600 ring-1 ring-teal-200 shrink-0" />
                    )}
                    {!dayInfo.sabbath.isSabbath && dayInfo.sabbath.isSabbathEve && (
                      <span data-calendar-sabbath-eve={slot.dateStr} className="w-[7px] h-[7px] rounded-full border-[1.5px] border-teal-600 shrink-0" />
                    )}
                    {dayInfo && overlays.yatYaza && dayInfo.astro.yatYaza && (
                      <span data-calendar-yat-yaza={slot.dateStr} className="w-[6px] h-[6px] rotate-45 bg-emerald-600 shrink-0" />
                    )}
                    {dayInfo && overlays.yatYaza && dayInfo.astro.pyathada && (
                      <span data-calendar-pyathada={slot.dateStr} data-pyathada-kind={dayInfo.astro.pyathada} className={`w-[6px] h-[6px] shrink-0 ${dayInfo.astro.pyathada === 'full' ? 'bg-rose-600' : 'border-[1.5px] border-rose-600'}`} />
                    )}
                    {/* [v7.7.74] Cell = computed direction arrow
                        only; the picture sits on the top chip. */}
                    {overlays.naga && (
                      <span data-calendar-naga={slot.dateStr} data-naga-arrow={dayInfo.naga} aria-hidden className={`shrink-0 text-[11px] font-black leading-none ${isNavyCell ? 'text-sky-300' : 'text-sky-700'}`}>{NAGA_LABEL[dayInfo.naga].arrow}</span>
                    )}
                    {journalCount > 0 && (
                      <NotebookPen
                        data-journal-marker={slot.dateStr}
                        className={`w-3 h-3 ${isNavyCell ? 'text-amber-300' : 'text-violet-600'}`}
                      />
                    )}
                    {cellPlans.length > 0 && (
                      <span
                        data-planner-marker={slot.dateStr}
                        data-planner-marker-count={cellPlans.length}
                        className={`inline-flex shrink-0 items-center gap-px rounded-full px-1 text-[9px] font-black leading-[1.5] ${
                          isNavyCell ? 'bg-violet-300 text-violet-950' : 'bg-violet-600 text-white'
                        }`}
                      >
                        <ListTodo className="h-2.5 w-2.5" />
                        {cellPlans.length}
                      </span>
                    )}
                    {metrics && metrics.count > 0 && (
                      <span className={`text-[9px] @[400px]:text-[10px] font-mono font-bold px-0.5 rounded ${isNavyCell ? 'bg-white/15 text-amber-200' : 'bg-slate-100 text-slate-600'}`}>
                        {metrics.count}
                      </span>
                    )}
                  </span>
                </div>

                {/* [v7.7.0] Myanmar day numeral / full-new moon word. */}
                {myanmarDate && (
                  <div data-calendar-myanmar-day={slot.dateStr} className={`flex min-w-0 items-start gap-1 text-[9px] @[400px]:text-[10.5px] @[560px]:text-[11.5px] leading-[1.55] font-medium ${isNavyCell ? 'text-amber-200' : 'text-slate-500'}`}>
                    {myanmarDate.phase === 'full' && (
                      <span className="w-[7px] h-[7px] rounded-full bg-amber-500 shrink-0" />
                    )}
                    {myanmarDate.phase === 'new' && (
                      <span className={`w-[7px] h-[7px] rounded-full border-[1.5px] shrink-0 ${isNavyCell ? 'border-amber-200' : 'border-slate-400'}`} />
                    )}
                    <span className="min-w-0 break-words">{myanmarCellLabel(myanmarDate, isMy)}</span>
                  </div>
                )}

                {/* Day In / Out / Net Badges. [v7.8.2] A tap anywhere
                    in the cell, amounts included, selects the day.
                    The amount spans used to stopPropagation and only
                    toggle lakh/exact, so tapping the centre of a day
                    with records never moved the selection or the
                    records list below. The lakh/exact toggle lives
                    in the detail panel. */}
                {metrics ? (
                  <div className="space-y-0.5 text-[9px] @[400px]:text-[10.5px] @[560px]:text-xs font-mono">
                    {metrics.income > 0 && (
                      <div className={`${isNavyCell ? 'text-amber-200' : 'text-emerald-700'} font-bold break-all leading-tight`} title={`In: +${formatMMK(metrics.income)}`}>
                        <span>+{fmtCell(metrics.income)}</span>
                      </div>
                    )}
                    {metrics.expense > 0 && (
                      <div className={`${isNavyCell ? 'text-amber-200' : 'text-rose-700'} font-bold break-all leading-tight`} title={`Out: -${formatMMK(metrics.expense)}`}>
                        <span>-{fmtCell(metrics.expense)}</span>
                      </div>
                    )}
                    {/* [v7.5.55] Net row: the header promises ဝင်/ထွက်/ကျန်
                        but cells only showed income/expense. */}
                    {(metrics.income > 0 || metrics.expense > 0) && (
                      <div className={`${isNavyCell ? 'text-amber-300' : 'text-violet-700'} font-bold break-all leading-tight`} title={`Net: ${metrics.net >= 0 ? '+' : ''}${formatMMK(metrics.net)}`}>
                        <span>{metrics.net >= 0 ? '+' : '-'}{fmtCell(metrics.net)}</span>
                      </div>
                    )}
                    {metrics.income === 0 && metrics.expense === 0 && (
                      <div className={`${isNavyCell ? 'text-amber-200/60' : 'text-slate-300'} text-[8px]`}>-</div>
                    )}
                  </div>
                ) : (
                  <div className="text-[9px] text-slate-300">-</div>
                )}

                {/* [v7.7.0] Market-day pill (amber for တောင်ကြီး). */}
                {marketTown && (
                  <div data-calendar-market-pill={isMy ? marketTown.nameMy : marketTown.nameEn} className={`mt-0.5 w-full min-w-0 text-[8.5px] @[400px]:text-[10px] @[560px]:text-[11px] leading-[1.6] font-bold text-center rounded-md px-0 py-0.5 break-words whitespace-normal [overflow-wrap:anywhere] ${
                    marketTown.isTaunggyi ? 'bg-amber-500 text-slate-900' : 'bg-violet-100 text-violet-900'
                  }`}>
                    {isMy ? marketTown.nameMy : marketTown.nameEn}
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* [v7.7.0] Overlay legend under the grid. [v7.7.73] It
          always renders: ဥပုသ်/အဖိတ် are small indicators here,
          in the same small style as လပြည့်/လကွယ်, never a toggle
          or a big chip in the top rows. */}
      {/* [v7.7.86] The card's bottom row, demo3 style: legend on
          the left, the month's luck-creature group large and in
          front at the bottom-right, covering no word. */}
      <div className="flex items-end gap-1.5">
        <div data-calendar-legend="true" className="month-cal-legend flex min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-0.5 self-center rounded-2xl px-1.5 py-1 text-[10px] text-slate-600 font-medium">
          {overlays.market && (
            <>
              <span className="flex items-center gap-1">
                <span className="inline-block w-3.5 h-[9px] rounded-[3px] bg-amber-500" />
                {pick('တောင်ကြီးဈေးနေ့', 'Taunggyi market', lang)}
              </span>
              <span className="flex items-center gap-1">
                <span className="inline-block w-3.5 h-[9px] rounded-[3px] bg-violet-100 border border-violet-200" />
                {pick('အခြားဈေးနေ့', 'Other market', lang)}
              </span>
            </>
          )}
          {overlays.myanmar && (
            <>
              <span className="flex items-center gap-1">
                <span className="inline-block w-[7px] h-[7px] rounded-full bg-amber-500" />
                {pick('လပြည့်', 'Full moon', lang)}
              </span>
              <span className="flex items-center gap-1">
                <span className="inline-block w-[7px] h-[7px] rounded-full border-[1.5px] border-slate-400" />
                {pick('လကွယ်', 'New moon', lang)}
              </span>
            </>
          )}
          {overlays.holidays && (
            <span className="flex items-center gap-1" data-calendar-legend-holiday="true">
              <span className="inline-block w-3.5 h-[3px] rounded-full bg-rose-600" />
              {pick('ရုံးပိတ်ရက်', 'Public holiday', lang)}
            </span>
          )}
          <span className="flex items-center gap-1" data-calendar-legend-sabbath="true">
            <span className="inline-block w-[7px] h-[7px] rounded-full bg-teal-600" />
            {pick('ဥပုသ်နေ့', 'Sabbath', lang)}
          </span>
          <span className="flex items-center gap-1">
            <span className="inline-block w-[7px] h-[7px] rounded-full border-[1.5px] border-teal-600" />
            {pick('အဖိတ်နေ့', 'Sabbath eve', lang)}
          </span>
          {overlays.yatYaza && (
            <>
              <span className="flex items-center gap-1">
                <span className="inline-block w-[6px] h-[6px] rotate-45 bg-emerald-600" />
                {pick('ရက်ရာဇာ', 'Yat Yaza', lang)}
              </span>
              <span className="flex items-center gap-1">
                <span className="inline-block w-[6px] h-[6px] bg-rose-600" />
                {pick('ပြဿဒါး', 'Pyathada', lang)}
              </span>
            </>
          )}
          {overlays.naga && (
            <span className="flex items-center gap-1">
              <span aria-hidden className="text-[11px] font-black leading-none text-sky-700">{NAGA_LABEL.north.arrow}</span>
              {pick('နဂါးခေါင်း အရပ်', 'Naga head direction', lang)}
            </span>
          )}
          {journalMonthHasNotes && (
            <span className="flex items-center gap-1">
              <NotebookPen className="w-3 h-3 text-violet-600" />
              {pick('မှတ်စုရှိသည်', 'Has a note', lang)}
            </span>
          )}
          {monthHasPlans && (
            <span className="flex items-center gap-1" data-calendar-legend-planner="true">
              <span className="inline-flex items-center rounded-full bg-violet-600 px-1 text-white"><ListTodo className="h-2.5 w-2.5" /></span>
              {pick('အစီအစဉ်ရှိသည်', 'Has a plan', lang)}
            </span>
          )}
        </div>
        <MonthThemeVignette theme={monthTheme} />
      </div>

      {/* [v7.8.3] Today Details Card with Clean Structured Table —
          opens on a day-cell tap; always TODAY's records. The
          selected day's records are the section below this card
          (Dashboard data-day-records). Closing keeps selection. */}
      {detailOpen && (
        <div data-calendar-today-detail={todayStr} className="bg-gradient-to-br from-violet-50/60 via-white to-amber-50/30 rounded-2xl p-3.5 border border-violet-200/90 shadow-2xs space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-violet-100 pb-2.5">
            <div className="flex items-center gap-2.5 min-w-0 flex-1">
              <span className="font-black text-xs sm:text-sm text-violet-950 font-mono bg-white px-2.5 py-1 rounded-xl border border-violet-200 shadow-2xs inline-flex items-center gap-1.5 min-w-0 leading-snug">
                <JadeCalendarEmblem className="w-3.5 h-3.5 text-violet-600 shrink-0" />
                <span>{pick('ယနေ့ မှတ်တမ်း', "Today's records", lang)} · {formatSelectedDay(todayStr)}</span>
              </span>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-violet-100 text-violet-800 shrink-0">
                {todayTxs.length} {pick('မှတ်တမ်း', 'records', lang)}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setDetailOpen(false)}
              className="text-slate-500 hover:text-slate-700 text-xs font-bold px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer shrink-0 inline-flex items-center gap-1"
            >
              <X className="w-3.5 h-3.5 shrink-0" />
              <span>{pick('ပိတ်မည်', 'Close', lang)}</span>
            </button>
          </div>

          {/* [v7.7.0] Overlay lines for today (enabled toggles only). */}
          {(() => {
            const panelMarket = overlays.market ? marketTownFor(todayStr) : null;
            // [v7.7.73] Always: the Sabbath line is an indicator.
            const panelInfo = myanmarDayInfoForIso(todayStr);
            // [v7.7.43] The full Myanmar date also anchors the add-on
            // lines, so it shows when any add-on chip is on too.
            const panelMyanmar = overlays.myanmar
              ? myanmarDateForIso(todayStr)
              : overlays.yatYaza || overlays.naga
                ? panelInfo.md
                : null;
            const panelHoliday = overlays.holidays ? holidayOn(todayStr) : null;
            const panelSabbath = panelInfo.sabbath.isSabbath || panelInfo.sabbath.isSabbathEve;
            if (!panelMarket && !panelMyanmar && !panelHoliday && !panelSabbath) return null;
            const panelAstro = panelInfo && overlays.yatYaza
              ? [
                  panelInfo.astro.yatYaza ? pick('ရက်ရာဇာ', 'Yat Yaza', lang) : null,
                  panelInfo.astro.pyathada === 'full'
                    ? pick('ပြဿဒါး', 'Pyathada', lang)
                    : panelInfo.astro.pyathada === 'afternoon'
                      ? pick('မွန်းလွဲ ပြဿဒါး', 'Pyathada (afternoon only)', lang)
                      : null,
                ].filter(Boolean) as string[]
              : [];
            return (
              <div className="space-y-1 text-[11px] text-slate-700">
                {panelMarket && (
                  <div>
                    <span className="font-bold text-violet-900">{pick('ဈေးနေ့', 'Market day', lang)}:</span>{' '}
                    {isMy ? panelMarket.panelMy : panelMarket.panelEn}
                  </div>
                )}
                {panelMyanmar && (
                  <div>
                    <span className="font-bold text-violet-900">{pick('မြန်မာရက်', 'Myanmar date', lang)}:</span>{' '}
                    {formatMyanmarDate(panelMyanmar, isMy)}
                  </div>
                )}
                {panelSabbath && (
                  <div data-calendar-detail-sabbath>
                    <span className="font-bold text-teal-900">{pick('ဥပုသ်', 'Sabbath', lang)}:</span>{' '}
                    {panelInfo.sabbath.isSabbath ? pick('ဥပုသ်နေ့', 'Sabbath day', lang) : pick('အဖိတ်နေ့', 'Sabbath eve', lang)}
                  </div>
                )}
                {overlays.yatYaza && (
                  <div data-calendar-detail-astro className="flex flex-wrap items-center gap-1">
                    <span>
                      <span className="font-bold text-emerald-900">{pick('ရက်ရာဇာ/ပြဿဒါး', 'Yat Yaza/Pyathada', lang)}:</span>{' '}
                      {panelAstro.length ? panelAstro.join(' · ') : pick('မရှိပါ', 'Neither', lang)}
                    </span>
                    <button type="button" data-calendar-astro-info aria-expanded={astroNoteOpen} aria-label={pick('ရိုးရာအယူအဆ မှတ်ချက်', 'Traditional belief note', lang)} onClick={() => setAstroNoteOpen((v) => !v)} className="text-slate-500 font-black cursor-pointer px-1">ⓘ</button>
                  </div>
                )}
                {overlays.naga && (
                  <div data-calendar-detail-naga>
                    {/* [v7.7.74] Arrow and word only here too. */}
                    <span>
                      <span className="font-bold text-sky-900">{pick('နဂါးခေါင်း', 'Naga head', lang)}:</span>{' '}
                      {NAGA_LABEL[panelInfo.naga].arrow} {isMy ? NAGA_LABEL[panelInfo.naga].my : NAGA_LABEL[panelInfo.naga].en}
                    </span>
                  </div>
                )}
                {astroNoteOpen && (overlays.yatYaza || overlays.naga) && (
                  <p data-calendar-astro-note className="text-[10px] text-slate-500">
                    {pick('ရိုးရာအယူအဆအဖြစ် စိတ်ဝင်စားဖွယ်ရာသာ ဖော်ပြထားခြင်းဖြစ်ပြီး ကျမ်းဂန်ဇယားများ အချင်းချင်း ကွဲလွဲနိုင်ပါသည်။', 'Traditional belief, shown for interest only; published tables can differ from one another.', lang)}
                  </p>
                )}
                {panelHoliday && (
                  <div>
                    <span className="inline-block bg-amber-100 border border-amber-300 text-amber-800 rounded-full px-2 py-0.5 font-bold">
                      {isMy ? panelHoliday.nameMy : panelHoliday.nameEn}
                    </span>
                  </div>
                )}
              </div>
            );
          })()}

          {/* [v7.7.73] Today's Planner plans in the detail
              itself (the chip above can hide them). While the
              journal PIN is locked only the count shows — never a
              title. Editing stays in the Planner below. */}
          {(planMap.get(todayStr) || []).length > 0 && (
            <div data-calendar-detail-plans="true" className="rounded-2xl bg-violet-50 px-3 py-2 ring-1 ring-violet-100">
              <div className="flex items-center gap-1.5 text-xs font-black text-violet-900">
                <ListTodo className="h-3.5 w-3.5 shrink-0" />
                {pick('အစီအစဉ်', 'Planner', lang)} · {(planMap.get(todayStr) || []).length}
              </div>
              {journalLocked ? (
                <p data-calendar-detail-plans-locked="true" className="mt-1 flex items-center gap-1 text-[11px] font-semibold text-slate-500">
                  <Lock className="h-3 w-3 shrink-0" />
                  {pick('PIN လော့ခ်ချထားပါသည်', 'Locked with your PIN', lang)}
                </p>
              ) : (
                <ul className="mt-1 space-y-1">
                  {(planMap.get(todayStr) || []).map((entry) => (
                    <li key={entry.id} data-calendar-detail-plan={entry.id} className="min-w-0">
                      <span className="flex min-w-0 items-center gap-1.5">
                        <span className={`min-w-0 flex-1 break-words text-xs font-bold ${planIsDone(entry) ? 'text-slate-400 line-through' : 'text-slate-800'}`}>
                          {parsePlan(entry).title}
                        </span>
                        <PlanSubtaskProgress entry={entry} />
                      </span>
                      <PlanMetaChips lang={lang} meta={parsePlanMeta(entry)} />
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {/* Summary for today — tap an amount to toggle lakh ↔ exact kyat (S19) */}
          <div className="grid grid-cols-3 gap-2.5 text-xs font-mono font-bold">
            <div className="p-2.5 rounded-2xl bg-emerald-50 text-emerald-900 border border-emerald-200 text-center shadow-2xs">
              <div className="text-[10px] font-sans font-semibold text-emerald-700">{pick('ဝင်ငွေ', 'Income', lang)}</div>
              <button type="button" onClick={toggleExactAmounts} className={`inline-block max-w-full break-all leading-tight text-xs sm:text-sm font-black cursor-pointer`} title={`+${formatMMK(todaySummary.income)}`}>+{fmtCell(todaySummary.income)}</button>
            </div>
            <div className="p-2.5 rounded-2xl bg-rose-50 text-rose-900 border border-rose-200 text-center shadow-2xs">
              <div className="text-[10px] font-sans font-semibold text-rose-700">{pick('ထွက်ငွေ', 'Expense', lang)}</div>
              <button type="button" onClick={toggleExactAmounts} className={`inline-block max-w-full break-all leading-tight text-xs sm:text-sm font-black cursor-pointer`} title={`-${formatMMK(todaySummary.expense)}`}>-{fmtCell(todaySummary.expense)}</button>
            </div>
            <div className={`p-2.5 rounded-2xl border text-center shadow-2xs ${todaySummary.net >= 0 ? 'bg-violet-50 text-violet-950 border-violet-200' : 'bg-rose-50 text-rose-950 border-rose-200'}`}>
              <div className="text-[10px] font-sans font-semibold opacity-85">{pick('အသားတင်', 'Net', lang)}</div>
              <button type="button" onClick={toggleExactAmounts} className={`inline-block max-w-full break-all leading-tight text-xs sm:text-sm font-black cursor-pointer`} title={`${todaySummary.net >= 0 ? '+' : ''}${formatMMK(todaySummary.net)}`}>{todaySummary.net < 0 ? '-' : '+'}{fmtCell(todaySummary.net)}</button>
            </div>
          </div>

          {/* [v7.5.56] Selected-day shared split (finding 24). */}
          {(todaySharedSummary.income > 0 || todaySharedSummary.expense > 0) && (
            <div className="text-[11px] text-amber-800 font-semibold bg-amber-50 border border-amber-200 rounded-xl px-2.5 py-1.5 flex items-center gap-1.5" title={`Shared in: ${formatMMK(todaySharedSummary.income)} · out: ${formatMMK(todaySharedSummary.expense)}`}>
              <Users className="w-3.5 h-3.5 shrink-0" />
              <span>
                {pickTpl('🤝 မျှဝေထား — ဝင် +{0} · ထွက် -{1} · ကျန် {2}{3}', '🤝 Shared — in +{0} · out -{1} · net {2}{3}', lang, fmtCell(todaySharedSummary.income), fmtCell(todaySharedSummary.expense), todaySharedSummary.net < 0 ? '-' : '+', fmtCell(todaySharedSummary.net)).replace(/^🤝\s*/u, '')}
              </span>
            </div>
          )}

          {/* [v7.7.11] Daily Notes for the selected day live in
              the Day Journal section directly below this calendar
              (DayJournalCard), not inside the detail panel. */}

          {/* Transactions Structured Table for Today */}
          {todayTxs.length === 0 ? (
            <div className="py-6 text-center text-slate-400 text-xs">
              {todayTransferCount > 0
                ? (pickTpl('လွှဲပြောင်းမှု {0} ခု ရှိသည် (ဝင်ငွေ/ထွက်ငွေ အဖြစ် မရေတွက်ပါ)', '{0} transfer(s) on this day (not counted as income/expense)', lang, todayTransferCount))
                : (pick('ဤနေ့တွင် မှတ်တမ်း မရှိပါ။', 'No transactions recorded on this date.', lang))}
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200/90 overflow-hidden shadow-2xs">
              <table className="w-full table-fixed text-left border-collapse text-xs [overflow-wrap:anywhere]">
                <thead>
                  <tr className="bg-slate-100/80 border-b border-slate-200 text-slate-600 font-bold text-[11px]">
                    <th className="py-2.5 px-3">{pick('ကဏ္ဍခွဲ / အသေးစိတ်', 'Sub-category / Details', lang)}</th>
                    <th className="py-2.5 px-3 text-right w-24">{isKyatMode ? pick('ပမာဏ (ကျပ်)', 'Amount (kyat)', lang) : pick('ပမာဏ (သိန်း)', 'Amount (lakh)', lang)}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium">
                  {todayTxs.map((t) => {
                    const isInc = t.type === 'income';
                    const cat = catMap.get(t.category);
                    const catName = getCategoryDisplayName(t.category, categories, lang);
                    // [v7.5.94] Main line = sub-category name when the txn
                    // has one, else the category name. Detail line = fuel
                    // line (with rate) when a fuel log is linked, else
                    // the detailed item line (qty/unit/price), else the
                    // note exactly as before. [v7.6.20] The shop shows
                    // on non-fuel rows only — the station already rides
                    // on the fuel line.
                    const detailMainLabel = resolveCalendarDetailMainLabel(t.subCategoryId, cat, catName, lang);
                    const linkedFuelLog = findFuelLogForTransaction(fuelLogs, t.id);
                    const fuelLine = formatFuelRowLineWithRate(linkedFuelLog);
                    const detailItemsLine = resolveCalendarDetailLine(fuelLine, t.items, lang);
                    const shopLine = !fuelLine && t.shopName && t.shopName.trim() ? t.shopName.trim() : null;
                    const catColor = cat?.color || (isInc ? '#10B981' : '#EF4444');
                    const catIcon = cat?.icon || 'Tag';
                    // [v7.6.48] When the row's main label is a sub-category
                    // name, the tile shows the sub-category's resolved
                    // icon instead of the parent tile.
                    const tileSub = t.subCategoryId ? cat?.subCategories?.find((s) => s.id === t.subCategoryId) : undefined;
                    // [v7.5.56] Shared badge on the row's wallet (finding 25).
                    const txWallet = findWalletForTx(t.walletId);
                    const txShared = isSharedWallet(txWallet);
                    const txOwner = getWalletOwnerName(txWallet);

                    return (
                      <tr key={t.id} className="hover:bg-slate-50 transition-colors">
                        <td className="py-3 px-3">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <CategoryTile
                              {...resolveRecordTileIcon(cat ? { ...cat, icon: catIcon } : { icon: catIcon }, tileSub)}
                              color={catColor}
                              sizeClassName="w-7 h-7"
                              roundedClassName="rounded-xl"
                              iconClassName="w-3.5 h-3.5"
                              extraClassName="text-white shadow-2xs"
                            />
                            <div className="min-w-0">
                              {/* [v7.6.28] Both names must stay readable: the
                                  label wraps instead of truncating, so a
                                  long "category · sub-category" is fully
                                  shown and the amount column is untouched. */}
                              <div className="font-bold text-slate-900 break-words leading-snug">
                                {detailMainLabel}
                                {txShared && (
                                  <span className="ml-1.5 inline-flex items-center gap-0.5 text-[10px] font-bold text-amber-800 bg-amber-50 border border-amber-200 rounded px-1 py-0.5 whitespace-nowrap" title={txOwner ? `${pick('ပိုင်ရှင်', 'Owner', lang)}: ${txOwner}` : undefined}>
                                    <Users className="w-2.5 h-2.5 shrink-0" />
                                    <span>{txOwner || (pick('မျှဝေထား', 'Shared', lang))}</span>
                                  </span>
                                )}
                                {' '}
                                <SharedAdderChip record={t} wallet={txWallet} lang={lang} />
                              </div>
                              {detailItemsLine ? (
                                <div className="text-[11px] text-slate-500 break-words">{detailItemsLine}</div>
                              ) : t.note ? (
                                <div className="text-[11px] text-slate-500 break-words italic">"{t.note}"</div>
                              ) : null}
                              {shopLine ? (
                                <div className="text-[11px] text-slate-500 flex items-start gap-1">
                                  <Store className="w-3 h-3 text-emerald-700 shrink-0 mt-0.5" />
                                  <span className="break-words">{shopLine}</span>
                                </div>
                              ) : null}
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-3 text-right shrink-0 whitespace-nowrap">
                          <button type="button" onClick={toggleExactAmounts}
                            className={`inline-block max-w-full break-all leading-tight font-mono font-bold text-xs sm:text-sm cursor-pointer ${isInc ? 'text-emerald-700' : 'text-rose-700'}`}
                            title={isInc ? `+${formatMMK(t.amount)}` : `-${formatMMK(t.amount)}`}>
                            {isInc ? `+${fmtCell(t.amount)}` : `-${fmtCell(t.amount)}`}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
