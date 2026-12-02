import React from 'react';
import { formatMonthPrefixLabel } from '../utils/monthLabels';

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
  lang: 'my' | 'en';
  onSelectAll: () => void;
  onSelectMonth: (prefix: string) => void;
  onSelectRange: (filter: string) => void;
  onClose: () => void;
}

// [v7.6.72] Quick-range rows: verbatim option labels from the
// pre-72 sheet time-filter select (all / specific_month are
// covered by the All row + month rows and are NOT repeated).
const QUICK_RANGES: { value: string; emoji: string; labelMy: string; labelEn: string }[] = [
  { value: 'this_month', emoji: '📅', labelMy: 'ယခုလ', labelEn: 'This Month' },
  { value: 'last_month', emoji: '🗓️', labelMy: 'ပြီးခဲ့သောလ', labelEn: 'Last Month' },
  { value: 'this_week', emoji: '📊', labelMy: 'ဒီအပတ်', labelEn: 'This Week' },
  { value: 'today', emoji: '☀️', labelMy: 'ဒီနေ့', labelEn: 'Today' },
  { value: 'yesterday', emoji: '🌙', labelMy: 'မနေ့က', labelEn: 'Yesterday' },
  { value: 'specific_date', emoji: '🎯', labelMy: 'သတ်မှတ်ရက်', labelEn: 'Specific Date' },
  { value: 'custom_range', emoji: '📆', labelMy: 'ရက်အပိုင်းအခြား', labelEn: 'Custom Range' },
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
  if (!open) return null;
  const years = [...new Set(months.map((m) => m.slice(0, 4)))];
  const showYearHeaders = years.length > 1;
  const descending = [...months].reverse();
  const seenYears = new Set<string>();

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-end justify-center"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={lang === 'my' ? 'လ ရွေးပါ' : 'Choose month'}
    >
      <div
        data-month-picker-sheet
        className="bg-white w-full max-w-md rounded-t-3xl shadow-2xl border border-slate-200 max-h-[80vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-4 pt-4 pb-2 shrink-0">
          <h3 className="font-bold text-base text-slate-900">
            {lang === 'my' ? 'လ ရွေးပါ' : 'Choose month'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-500 cursor-pointer shrink-0"
            aria-label={lang === 'my' ? 'ပိတ်မည်' : 'Close'}
            title={lang === 'my' ? 'ပိတ်မည်' : 'Close'}
          >
            <span className="text-base leading-none">✕</span>
          </button>
        </div>
        <div className="overflow-y-auto pb-4">
          <button
            type="button"
            onClick={onSelectAll}
            data-month-picker-row="all"
            className={`flex w-full min-h-12 items-center gap-2 px-4 py-3 text-left text-base font-bold border-b border-slate-100 cursor-pointer ${timeFilter === 'all' ? 'bg-indigo-50 text-indigo-900' : 'text-slate-800 hover:bg-slate-50'}`}
          >
            <span className="min-w-0 flex-1">{lang === 'my' ? 'အားလုံး' : 'All'}</span>
            {timeFilter === 'all' && <span className="text-indigo-600 shrink-0">✓</span>}
          </button>
          {QUICK_RANGES.map((range) => {
            const isSelected = timeFilter === range.value;
            return (
              <button
                key={range.value}
                type="button"
                onClick={() => onSelectRange(range.value)}
                data-month-picker-row={range.value}
                className={`flex w-full min-h-12 items-center gap-2 px-4 py-3 text-left text-base font-bold border-b border-slate-100 cursor-pointer ${isSelected ? 'bg-indigo-50 text-indigo-900' : 'text-slate-800 hover:bg-slate-50'}`}
              >
                <span className="min-w-0 flex-1">{range.emoji} {lang === 'my' ? range.labelMy : range.labelEn}</span>
                {isSelected && <span className="text-indigo-600 shrink-0">✓</span>}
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
                  className={`flex w-full min-h-12 items-center gap-2 px-4 py-3 text-left text-base font-bold border-b border-slate-100 cursor-pointer ${isSelected ? 'bg-indigo-50 text-indigo-900' : 'text-slate-800 hover:bg-slate-50'}`}
                >
                  <span className="min-w-0 flex-1">{formatMonthPrefixLabel(prefix, lang)}</span>
                  {isCurrent && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-900 shrink-0">
                      {lang === 'my' ? 'လက်ရှိ' : 'Current'}
                    </span>
                  )}
                  {isSelected && <span className="text-indigo-600 shrink-0">✓</span>}
                </button>
              </React.Fragment>
            );
          })}
        </div>
      </div>
    </div>
  );
};
