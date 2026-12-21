// [v7.6.45] Compact calendar for the TOP of the Records tab only
// (Part E). The Dashboard calendar (SmartCalendarCard) is a
// different, larger surface and is untouched.
//
// Behaviour:
// - Month grid, Sunday-start weeks (the app's calendar convention).
// - Each cell shows the day's totals from the Records filter scope
//   (the caller passes the day-filter-free filtered list): in +
//   out + net lines in 'both' mode (default), a single signed net line in
//   'net' mode. Cell amounts are BARE numbers (no unit) — the header
//   note above the grid states the unit ([v7.6.64]: the user asked
//   for no 'သိန်း' inside the calendar cells; the top note says
//   'သိန်း ဂဏန်းဖြင့် ပြမည်'). The exact kyat value stays in the
//   tooltip — the Dashboard calendar's
//   exact-on-tap does NOT carry over (it would clash with the tap
//   gesture below).
// [v7.6.46] The net line in 'both' mode mirrors the Dashboard
// SmartCalendarCard's v7.5.55 fix: the header promises in/out/net,
// so cells show all three (net in indigo), not in/out only.
// - Tapping a day filters the Records list to that day; tapping the
//   same day again clears the filter. The caller owns the selected
//   day; this component only reports taps.
// - The display mode persists in localStorage
//   ('ngwe_records_calendar_mode') and is owned by this component.
// [v7.7.12] Cell amounts show in FULL, never truncated (same rule
// as the Dashboard calendar): break-all wraps a long amount inside
// the cell instead of ellipsis-clipping it.
// - Transfer records are excluded unless the caller says the list
//   is single-wallet scoped (matching the day-group totals in
//   TransactionsView, which include transfers only then).
import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { Category, Transaction, Wallet } from '../types';
import { formatMMK, formatLakhs, getAmountDisplayMode, getCategoryDisplayName } from '../utils/formatters';
import { convertToMMK } from '../utils/currency';
import { buildWalletMap, isTransferTransaction } from '../utils/walletBalance';
import { isReconcileTransaction } from '../utils/financialHealth'; // [v7.6.73] Reconcile lines are visible but never counted (dormant component: preventive, so a resurrection cannot leak them into totals).
import { getLocalDateString } from '../utils/dateUtils';
import { safeSetItem } from '../utils/storage';
import { CategoryTile } from './CategoryIcon';
import { resolveRecordTileIcon } from '../utils/categoryPictures';
import type { Lang } from '../utils/i18n';
import { nameOf, pick, pickTpl } from '../utils/i18nText';
import { SharedAdderChip } from './SharedAdderChip';
import { getMonthNames, getWeekdayNames } from '../utils/monthLabels';

export type RecordsCalendarMode = 'both' | 'net';

const MODE_STORAGE_KEY = 'ngwe_records_calendar_mode';

function readStoredMode(): RecordsCalendarMode {
  try {
    const saved =
      typeof localStorage !== 'undefined'
        ? localStorage.getItem(MODE_STORAGE_KEY)
        : null;
    if (saved === 'net' || saved === 'both') return saved;
  } catch {
    /* ignore */
  }
  return 'both';
}

// [v7.6.64] Cell amounts are bare numbers — no unit inside the
// calendar cells. Only the known formatLakhs suffixes are stripped
// (lakh ' သိန်း'/' L', kyat ' ကျပ်'/' MMK'); the header note states
// the unit, and tooltips keep the full formatMMK strings.
function formatCellAmount(amount: number, lang: Lang): string {
  return formatLakhs(amount, lang)
    .replace(/ သိန်း$/, '')
    .replace(/ L$/, '')
    .replace(/ ကျပ်$/, '')
    .replace(/ MMK$/, '');
}

const DAYS_MY = ['နွေ', 'လာ', 'ဂါ', 'ဟူး', 'ကြာ', 'သော', 'နေ'];
const DAYS_EN = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
// [v7.6.64] Full weekday names for the selected-day card header.
const WEEKDAYS_MY = ['တနင်္ဂနွေ', 'တနင်္လာ', 'အင်္ဂါ', 'ဗုဒ္ဓဟူး', 'ကြာသပတေး', 'သောကြာ', 'စနေ'];
const WEEKDAYS_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS_MY = [
  'ဇန်နဝါရီ', 'ဖေဖော်ဝါရီ', 'မတ်', 'ဧပြီ', 'မေ', 'ဇွန်',
  'ဇူလိုင်', 'သြဂုတ်', 'စက်တင်ဘာ', 'အောက်တိုဘာ', 'နိုဝင်ဘာ', 'ဒီဇင်ဘာ',
];
const MONTHS_EN = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

interface RecordsCalendarProps {
  transactions: Transaction[];
  wallets: Wallet[];
  lang: Lang;
  /** YYYY-MM-DD of the day the list is filtered to, or null. */
  selectedDay: string | null;
  onSelectDay: (date: string | null) => void;
  /** Day-group totals include transfers only when the list is
      single-wallet scoped — pass the same flag the list uses. */
  includeTransfers: boolean;
  /** Categories for the selected-day card's row labels. Optional:
      without it rows show the category id's display name fallback. */
  categories?: Category[];
}

export const RecordsCalendar: React.FC<RecordsCalendarProps> = ({
  transactions,
  wallets,
  lang,
  selectedDay,
  onSelectDay,
  includeTransfers,
  categories = [],
}) => {
  const todayStr = getLocalDateString(new Date());
  const [viewYear, setViewYear] = useState(() => new Date().getFullYear());
  const [viewMonth, setViewMonth] = useState(() => new Date().getMonth());
  const [mode, setMode] = useState<RecordsCalendarMode>(readStoredMode);

  const setModePersist = (m: RecordsCalendarMode) => {
    setMode(m);
    safeSetItem(MODE_STORAGE_KEY, m);
  };

  const walletMap = useMemo(() => buildWalletMap(wallets), [wallets]);

  // Per-day in/out totals (MMK) for the displayed month, from the
  // caller-supplied scope. Recomputed when the scope, the month, or
  // the transfer rule changes.
  const dayTotals = useMemo(() => {
    const totals = new Map<string, { in: number; out: number }>();
    const monthPrefix = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}`;
    for (const t of transactions) {
      if (!t.date || !t.date.startsWith(monthPrefix)) continue;
      if (!includeTransfers && isTransferTransaction(t)) continue;
      // [v7.6.73] Reconcile lines are excluded UNCONDITIONALLY —
      // unlike transfers they have no toggle: the line is visible
      // in the list but never counted in any total.
      if (isReconcileTransaction(t)) continue;
      const w = walletMap.get(t.walletId);
      const amt = convertToMMK(t.amount, w?.currency, w?.exchangeRate);
      const entry = totals.get(t.date) || { in: 0, out: 0 };
      if (t.type === 'income') entry.in += amt;
      else if (t.type === 'expense') entry.out += amt;
      totals.set(t.date, entry);
    }
    return totals;
  }, [transactions, walletMap, viewYear, viewMonth, includeTransfers]);

  // [v7.6.64] Selected-day card rows: the day's full records
  // (same scope + transfer rule as the grid), with amounts in MMK
  // for bare-number display. Display-only — tapping a row does not
  // open the detail view; the Records list below already does that.
  const selectedDayRows = useMemo(() => {
    if (!selectedDay) return [];
    return transactions
      .filter((t) => t.date === selectedDay)
      .filter((t) => includeTransfers || !isTransferTransaction(t))
      .map((t) => {
        const w = walletMap.get(t.walletId);
        return { tx: t, amountMMK: convertToMMK(t.amount, w?.currency, w?.exchangeRate), wallet: w };
      });
  }, [transactions, selectedDay, includeTransfers, walletMap]);

  const shiftMonth = (delta: number) => {
    const d = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(d.getFullYear());
    setViewMonth(d.getMonth());
  };

  // 6 × 7 grid, Sunday-start. Cells before/after the month are
  // empty (no number) so the month's shape stays obvious.
  const firstWeekday = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const cells: (number | null)[] = [];
  for (let i = 0; i < firstWeekday; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);
  while (cells.length % 7 !== 0) cells.push(null);

  const months = getMonthNames(lang);
  const days = lang === 'my'
    ? ['တနင်္ဂနွေ', 'တနင်္လာ', 'အင်္ဂါ', 'ဗုဒ္ဓဟူး', 'ကြာသပတေး', 'သောကြာ', 'စနေ']
    : lang === 'en'
      ? ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
      : getWeekdayNames(lang); // [v7.7.13] full names, wrap — never fragments
  // [v7.6.64] The header note states the unit so cells can stay bare
  // numbers. Read at render time, the same way formatLakhs reads it.
  const isKyatMode = getAmountDisplayMode() === 'kyat';

  return (
    <div className="space-y-2">
      {/* Month navigation */}
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => shiftMonth(-1)}
          className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100 cursor-pointer"
          aria-label={pick('ပြီးခဲ့တဲ့လ', 'Previous month', lang)}
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <span className="text-xs font-bold text-slate-800">
          {months[viewMonth]} {viewYear}
        </span>
        <button
          type="button"
          onClick={() => shiftMonth(1)}
          className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100 cursor-pointer"
          aria-label={pick('နောက်လ', 'Next month', lang)}
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* [v7.6.64] Unit note — cells show bare numbers only. */}
      <div className="text-center text-[11px] text-slate-400 -mt-1">
        {isKyatMode
          ? pick('ကျပ် ဂဏန်းဖြင့် ပြမည်', 'Shown in exact kyats', lang)
          : pick('သိန်း ဂဏန်းဖြင့် ပြမည်', 'Shown in lakh numbers', lang)}
      </div>

      {/* Display-mode toggle (persisted) */}
      <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded-lg" role="group" aria-label={pick('ပြသမှု', 'Display mode', lang)}>
        <button
          type="button"
          onClick={() => setModePersist('both')}
          className={`flex-1 px-2 py-1.5 rounded-md text-[11px] font-bold transition-colors cursor-pointer ${mode === 'both' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-500 hover:text-slate-800'}`}
        >
          {pick('ဝင် + ထွက် နှစ်ခုလုံး', 'In + Out', lang)}
        </button>
        <button
          type="button"
          onClick={() => setModePersist('net')}
          className={`flex-1 px-2 py-1.5 rounded-md text-[11px] font-bold transition-colors cursor-pointer ${mode === 'net' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-500 hover:text-slate-800'}`}
        >
          {pick('အသားတင်သာ', 'Net only', lang)}
        </button>
      </div>

      {/* Weekday header */}
      <div className="grid grid-cols-7 gap-1 text-center">
        {days.map((d) => (
          <span key={d} data-records-weekday={d} className="min-w-0 break-words px-0 text-[8.5px] font-bold leading-[1.6] text-slate-400 py-0.5 [overflow-wrap:anywhere]">
            {d}
          </span>
        ))}
      </div>

      {/* Day grid */}
      <div className="grid grid-cols-7 gap-1" role="grid">
        {cells.map((day, idx) => {
          if (day === null) return <span key={`blank-${idx}`} />;
          const dateStr = getLocalDateString(new Date(viewYear, viewMonth, day));
          const totals = dayTotals.get(dateStr);
          const isToday = dateStr === todayStr;
          const isSelected = dateStr === selectedDay;
          const net = (totals?.in || 0) - (totals?.out || 0);
          // [v7.6.64 repair] Selected-day ring matches the ML design
          // (calendar.html .sel): green-600 #16a34a outline + green-50
          // #f0fdf4 background — Tailwind green-600/green-50 are those
          // exact values. Nothing else in the calendar changes.
          return (
            <button
              key={dateStr}
              type="button"
              role="gridcell"
              aria-pressed={isSelected}
              onClick={() => onSelectDay(isSelected ? null : dateStr)}
              className={`rounded-lg px-0.5 py-1 flex flex-col items-center justify-start gap-px transition-colors cursor-pointer border ${mode === 'both' ? 'min-h-[60px]' : 'min-h-[46px]'} ${
                isSelected
                  ? 'border-violet-600 bg-violet-50 ring-2 ring-violet-600'
                  : 'border-transparent hover:bg-slate-50'
              }`}
              title={
                totals
                  ? pickTpl('ဝင် {0} · ထွက် {1} · ကျန် {2}{3}', 'In {0} · Out {1} · Net {2}{3}', lang, formatMMK(totals.in), formatMMK(totals.out), net >= 0 ? '+' : '', formatMMK(net))
                  : undefined
              }
            >
              <span
                className={`text-xs font-bold leading-4 w-5 h-5 flex items-center justify-center rounded-full ${
                  isToday
                    ? 'bg-slate-900 text-white'
                    : isSelected
                      ? 'text-violet-700'
                      : 'text-slate-800'
                }`}
              >
                {day}
              </span>
              {totals && mode === 'both' && (
                <>
                  {totals.in > 0 && (
                    <span className="text-[9px] leading-[1.45] font-mono font-bold break-all text-emerald-700 max-w-full">
                      +{formatCellAmount(totals.in, lang)}
                    </span>
                  )}
                  {totals.out > 0 && (
                    <span className="text-[9px] leading-[1.45] font-mono font-bold break-all text-rose-700 max-w-full">
                      -{formatCellAmount(totals.out, lang)}
                    </span>
                  )}
                  {/* [v7.6.46] Net row: the toggle promises in/out/net,
                      so 'both' cells show the net in indigo, the same
                      sign/colour convention as the Dashboard calendar. */}
                  {(totals.in > 0 || totals.out > 0) && (
                    <span className="text-[9px] leading-[1.45] font-mono font-bold break-all text-violet-700 max-w-full">
                      {net >= 0 ? '+' : ''}
                      {formatCellAmount(net, lang)}
                    </span>
                  )}
                </>
              )}
              {totals && mode === 'net' && (totals.in > 0 || totals.out > 0) && (
                <span
                  className={`text-[9px] leading-[1.45] font-mono font-bold break-all max-w-full ${net >= 0 ? 'text-emerald-700' : 'text-rose-700'}`}
                >
                  {net >= 0 ? '+' : ''}
                  {formatCellAmount(net, lang)}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* [v7.6.64] Selected-day card (ML design): one clear card with
          the day's FULL row data — category, note, wallet/shop and
          the amount — all amounts BARE numbers, like the grid cells
          (the header note above the grid states the unit). Shown
          only for the selected day; an empty day shows the header
          with a 0 count and no rows. */}
      {selectedDay && (() => {
        const parts = selectedDay.split('-').map(Number);
        const dayDate = new Date(parts[0], parts[1] - 1, parts[2]);
        const dayNum = parts[2];
        const weekday = (getWeekdayNames(lang))[dayDate.getDay()];
        const monthName = (getMonthNames(lang))[parts[1] - 1];
        const dayNet = selectedDayRows
          .filter((r) => !isReconcileTransaction(r.tx)) // [v7.6.73] Reconcile lines are visible in the rows but never counted in the day net.
          .reduce(
            (s, r) => s + (r.tx.type === 'income' ? r.amountMMK : -r.amountMMK),
            0,
          );
        return (
          <div className="rounded-2xl border border-slate-200 bg-white p-3.5">
            <div className="flex items-start gap-3 border-b border-slate-100 pb-2.5">
              <span className="text-[26px] leading-none font-extrabold text-slate-900 shrink-0">
                {dayNum}
              </span>
              <div className="min-w-0">
                <div className="text-xs font-bold text-slate-900">
                  {weekday} · {monthName} {parts[0]}
                </div>
                {selectedDay === todayStr && (
                  <div className="text-[11px] text-slate-400">
                    {pick('ယနေ့', 'Today', lang)}
                  </div>
                )}
              </div>
              <div className="ml-auto text-right shrink-0">
                <div className={`font-extrabold text-sm ${dayNet >= 0 ? 'text-emerald-700' : 'text-rose-700'}`} title={formatMMK(dayNet)}>
                  {dayNet >= 0 ? '+' : ''}
                  {formatCellAmount(dayNet, lang)}
                </div>
                <span className="inline-block mt-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-violet-100 text-violet-900">
                  {selectedDayRows.length} {pick('ခု', 'items', lang)}
                </span>
              </div>
            </div>
            {selectedDayRows.length === 0 ? (
              <p className="pt-2.5 text-xs text-slate-400">
                {pick('ဒီနေ့မှာ မှတ်တမ်း မရှိပါ', 'No records on this day', lang)}
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {selectedDayRows.map(({ tx, amountMMK, wallet }) => {
                  const cat = categories.find((c) => c.id === tx.category);
                  const subCat = cat?.subCategories?.find((s) => s.id === tx.subCategoryId);
                  return (
                    <div key={tx.id} className="flex items-center gap-2.5 py-2.5">
                      <CategoryTile
                        {...resolveRecordTileIcon(cat, subCat)}
                        color={cat?.color || '#B25EE3'}
                        sizeClassName="w-10 h-10"
                        roundedClassName="rounded-full"
                        iconClassName="w-5 h-5"
                        extraClassName="text-white"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="text-[13px] font-bold text-slate-900 truncate">
                          {getCategoryDisplayName(tx.category, categories, lang)}
                          {subCat && (
                            <span className="ml-1.5 text-[11px] font-semibold text-slate-500">
                              {nameOf(subCat, lang)}
                            </span>
                          )}
                        </div>
                        {tx.note && (
                          <div className="text-xs text-slate-500 truncate">“{tx.note}”</div>
                        )}
                        <div className="flex flex-wrap items-center gap-1 text-[11px] text-slate-400">
                          <span className="truncate min-w-0">
                          {tx.shopName ? `${tx.shopName} · ` : ''}
                          {((wallet ? nameOf(wallet, lang) : undefined)) || ''}
                          </span>
                          <SharedAdderChip record={tx} wallet={wallet} lang={lang} />
                          {tx.splits && tx.splits.length > 0 && (
                            <span className="ml-1.5 font-bold text-violet-700">
                              {pickTpl('{0} မျိုး ခွဲ', 'Split ×{0}', lang, tx.splits.length)}
                            </span>
                          )}
                        </div>
                      </div>
                      <span
                        className={`font-extrabold text-[13px] whitespace-nowrap shrink-0 ${tx.type === 'income' ? 'text-emerald-600' : 'text-rose-700'}`}
                        title={formatMMK(amountMMK)}
                      >
                        {tx.type === 'income' ? '+' : '-'}
                        {formatCellAmount(amountMMK, lang)}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        );
      })()}
    </div>
  );
};
