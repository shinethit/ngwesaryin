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
interface MonthPickerSheetProps {
  open: boolean;
  months: string[];
  selectedMonthPrefix: string;
  currentMonthPrefix: string;
  timeFilter: string;
  lang: 'my' | 'en';
  onSelectAll: () => void;
  onSelectMonth: (prefix: string) => void;
  onClose: () => void;
}

export const MonthPickerSheet: React.FC<MonthPickerSheetProps> = ({
  open,
  months,
  selectedMonthPrefix,
  currentMonthPrefix,
  timeFilter,
  lang,
  onSelectAll,
  onSelectMonth,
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
