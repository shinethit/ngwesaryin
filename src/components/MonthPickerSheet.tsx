import React from 'react';
import { getScopeLabels, formatMonthPrefixLabel } from '../utils/monthLabels';
import type { Lang } from '../utils/i18n';
import { pick } from '../utils/i18nText';
import { useSheetViewport } from '../hooks/useSheetViewport';

// [v7.6.68] Month picker sheet for the Records card's month drop
// down (the month strip is gone — no horizontal scroll anywhere
// in the card). Bottom-anchored sheet, vertical list only: All
// first (highlighted, checked when selected), then months
// newest -> oldest with full month names, a "Current" tag on the
// current month and a check on the selected row. Rows are 48px
// (min-h-12). When the range spans more than one year, a year
// divider heads each year's first month; a single year shows no
// divider. Picking a row drives the REAL filter state through
// the callbacks (the same setters the strip pills used) and
// closes the sheet. No behaviour change beyond the control
// itself: the card title and list follow the scope as before.
// [v7.6.72] Quick ranges restored: the old sheet time-filter
// select (the ONLY UI for today / yesterday / this week /
// specific date / custom range) was deleted with the sheet row,
// so those scopes had no control left. They live here now, as
// rows between All and the month list, in the old select's
// option order with the old option labels VERBATIM (emoji +
// words). The card label for these scopes already exists
// (getMonthDropdownLabel SCOPE_LABELS, emoji stripped).
interface MonthPickerSheetProps {
  open: boolean;
  months: string[];
  selectedMonthPrefix: string;
  currentMonthPrefix: string;
  timeFilter: string;
  lang: Lang;
  onSelectAll: () => void;
  onSelectMonth: (prefix: string) => void;
  onSelectRange: (filter: string) => void;
  onClose: () => void;
}

// [v7.6.72] Quick-range rows: verbatim option labels from the
// pre-72 sheet time-filter select (all / specific_month are
// covered by the All row + month rows and are NOT repeated).
const QUICK_RANGES: { value: string; emoji: string }[] = [
  { value: 'this_month', emoji: '📅' },
  { value: 'last_month', emoji: '🗓️' },
  { value: 'this_week', emoji: '📊' },
  { value: 'today', emoji: '☀️' },
  { value: 'yesterday', emoji: '🌙' },
  { value: 'specific_date', emoji: '🎯' },
  { value: 'custom_range', emoji: '📆' },
];

export const MonthPickerSheet: React.FC<MonthPickerSheetProps> = ({
  open,
  months,
  selectedMonthPrefix,
  currentMonthPrefix,
  timeFilter,
  lang,
  onSelectAll,
  onSelectMonth,
  onSelectRange,
  onClose,
}) => {
  const sheetStyle = useSheetViewport(open);
  if (!open) return null;
  const years = [...new Set(months.map((m) => m.slice(0, 4)))];
  const showYearHeaders = years.length > 1;
  const descending = [...months].reverse();
  const seenYears = new Set<string>();

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-end justify-center"
      style={sheetStyle}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={pick('လ ရွေးပါ', 'Choose month', lang)}
    >
      <div
        data-month-picker-sheet
        className="bg-white w-full max-w-md rounded-t-3xl shadow-2xl border border-slate-200 max-h-[92%] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-4 pt-4 pb-2 shrink-0">
          <h3 className="font-bold text-base text-slate-900">
            {pick('လ ရွေးပါ', 'Choose month', lang)}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-500 cursor-pointer shrink-0"
            aria-label={pick('ပိတ်မည်', 'Close', lang)}
            title={pick('ပိတ်မည်', 'Close', lang)}
          >
            <span className="text-base leading-none">✕</span>
          </button>
        </div>
        <div className="overflow-y-auto pb-4">
          <button
            type="button"
            onClick={onSelectAll}
            data-month-picker-row="all"
            className={`flex w-full min-h-12 items-center gap-2 px-4 py-3 text-left text-base font-bold border-b border-slate-100 cursor-pointer ${timeFilter === 'all' ? 'bg-violet-50 text-violet-900' : 'text-slate-800 hover:bg-slate-50'}`}
          >
            <span className="min-w-0 flex-1">{pick('အားလုံး', 'All', lang)}</span>
            {timeFilter === 'all' && <span className="text-violet-600 shrink-0">✓</span>}
          </button>
          {QUICK_RANGES.map((range) => {
            const isSelected = timeFilter === range.value;
            return (
              <button
                key={range.value}
                type="button"
                onClick={() => onSelectRange(range.value)}
                data-month-picker-row={range.value}
                className={`flex w-full min-h-12 items-center gap-2 px-4 py-3 text-left text-base font-bold border-b border-slate-100 cursor-pointer ${isSelected ? 'bg-violet-50 text-violet-900' : 'text-slate-800 hover:bg-slate-50'}`}
              >
                <span className="min-w-0 flex-1">{range.emoji} {getScopeLabels(lang)[range.value]}</span>
                {isSelected && <span className="text-violet-600 shrink-0">✓</span>}
              </button>
            );
          })}
          {descending.map((prefix) => {
            const year = prefix.slice(0, 4);
            const showYearHeader = showYearHeaders && !seenYears.has(year);
            seenYears.add(year);
            const isCurrent = prefix === currentMonthPrefix;
            const isSelected = timeFilter === 'specific_month' && selectedMonthPrefix === prefix;
            return (
              <React.Fragment key={prefix}>
                {showYearHeader && (
                  <div className="px-4 pt-3 pb-1 text-xs font-bold text-slate-400 bg-slate-50 border-b border-slate-100">
                    {year}
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => onSelectMonth(prefix)}
                  data-month-picker-row={prefix}
                  className={`flex w-full min-h-12 items-center gap-2 px-4 py-3 text-left text-base font-bold border-b border-slate-100 cursor-pointer ${isSelected ? 'bg-violet-50 text-violet-900' : 'text-slate-800 hover:bg-slate-50'}`}
                >
                  <span className="min-w-0 flex-1">{formatMonthPrefixLabel(prefix, lang)}</span>
                  {isCurrent && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-violet-100 text-violet-900 shrink-0">
                      {pick('လက်ရှိ', 'Current', lang)}
                    </span>
                  )}
                  {isSelected && <span className="text-violet-600 shrink-0">✓</span>}
                </button>
              </React.Fragment>
            );
          })}
        </div>
      </div>
    </div>
  );
};
