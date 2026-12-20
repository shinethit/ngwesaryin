import { ChristmasCellAccent } from './ChristmasCellAccent';
import { MonthThemeBackdrop, MonthThemeCell, MonthThemeVignette } from './MonthThemeCell';
import { emptyRuns } from '../utils/monthArt';
import { monthThemeForMonth0 } from '../utils/monthThemes';
import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Repeat } from 'lucide-react';
import type { JournalEntry } from '../types';
import type { Lang } from '../utils/i18n';
import { pick } from '../utils/i18nText';
import { getMonthNames } from '../utils/monthLabels';
import { getLocalDateString } from '../utils/dateUtils';
import { myanmarCellLabel, myanmarMonthSubtitle } from '../utils/myanmarCalendar';
import { myanmarDayInfoForIso } from '../utils/myanmarAstro';
import { holidayOn } from '../utils/calendarOverlays';
import { parsePlan, parsePlanMeta, planIsDone } from '../utils/journalInsights';
import {
  plannerCellPlans,
  plannerCursorFor,
  plannerMonthGrid,
  plansByDate,
  shiftPlannerMonth,
} from '../utils/plannerCalendar';

// [v7.7.73] Planner month calendar, Google Calendar style (user
// order 2026-12-20). ONE shared view for the Dashboard Planner
// popup and the full Planner on the Journal screen: whole weeks
// with the adjacent months' days muted, today circled, the chosen
// day ringed, and each plan a small coloured title bar on its date
// (priority colour, repeat mark, reminder time, done struck
// through, "+N" when a day is crowded). Tapping a date only
// selects it — the day's plans and the add/edit form below stay
// the existing Planner ones, so there is no second data path.
// The Myanmar day and the ဥပုသ် dot ride quietly in each cell,
// like the Smart Calendar. Never horizontal scroll: seven
// min-w-0 columns, titles ellipsised inside their cell.

interface PlannerCalendarViewProps {
  lang: Lang;
  entries: JournalEntry[];
  /** Chosen day (YYYY-MM-DD); the grid opens on its month. */
  selectedDate: string;
  onSelectDate: (date: string) => void;
  /** Told the month on screen (YYYY-MM) so the journal hook loads
   *  that month from the cloud, exactly as the Smart Calendar does. */
  onMonthChange?: (monthKey: string) => void;
}

const PLAN_BAR_CLASS: Record<string, string> = {
  high: 'bg-rose-100 text-rose-900',
  medium: 'bg-amber-100 text-amber-900',
  low: 'bg-sky-100 text-sky-900',
  none: 'bg-violet-100 text-violet-900',
  done: 'bg-slate-100 text-slate-400 line-through',
};

export const PlannerCalendarView: React.FC<PlannerCalendarViewProps> = ({
  lang,
  entries,
  selectedDate,
  onSelectDate,
  onMonthChange,
}) => {
  const my = lang === 'my';
  const todayStr = getLocalDateString(new Date());
  const [cursor, setCursor] = useState(() => plannerCursorFor(selectedDate, todayStr));
  const byDate = useMemo(() => plansByDate(entries), [entries]);
  // [v7.7.82] The same whole-calendar month theme as the Smart
  // Calendar, following the displayed month automatically: one pale
  // background + one corner mascot, clean cells, small special-day
  // marks by actual date (adjacent-month days included).
  const monthTheme = monthThemeForMonth0(cursor.month0);
  const grid = useMemo(
    () => plannerMonthGrid(cursor.year, cursor.month0),
    [cursor.year, cursor.month0],
  );
  // [v7.7.85] Adjacent-month runs, so the luck-creature group sits
  // behind the muted days and covers no day of the shown month.
  const artRuns = emptyRuns(grid.map((slot) => slot.inMonth));

  const goTo = (next: { year: number; month0: number }) => {
    setCursor(next);
    onMonthChange?.(`${next.year}-${String(next.month0 + 1).padStart(2, '0')}`);
  };
  const selectDay = (dateStr: string) => {
    // A muted adjacent-month day takes the grid to its own month,
    // so the chosen day is never left outside the month on screen.
    const target = plannerCursorFor(dateStr, todayStr);
    if (target.year !== cursor.year || target.month0 !== cursor.month0) goTo(target);
    onSelectDate(dateStr);
  };

  return (
    <div data-planner-calendar="true" className="min-w-0">
      {/* One header row: month title, today, month navigation. */}
      <div className="flex items-center gap-1" data-planner-calendar-header="true">
        <h3 className="min-w-0 flex-1 break-words text-sm font-black leading-tight text-slate-900">
          {getMonthNames(lang)[cursor.month0]} {cursor.year}
          <span className="font-bold text-slate-500">
            {' · '}
            {myanmarMonthSubtitle(cursor.year, cursor.month0, my)}
          </span>
        </h3>
        <button
          type="button"
          data-planner-calendar-today="true"
          onClick={() => {
            goTo(plannerCursorFor(todayStr, todayStr));
            onSelectDate(todayStr);
          }}
          className="min-h-11 shrink-0 rounded-full bg-violet-50 px-3 text-xs font-black text-violet-800 ring-1 ring-violet-100"
        >
          {pick('ဒီနေ့', 'Today', lang)}
        </button>
        <button
          type="button"
          data-planner-calendar-prev="true"
          aria-label={pick('ပြီးခဲ့သည့်လ', 'Previous month', lang)}
          onClick={() => goTo(shiftPlannerMonth(cursor, -1))}
          className="flex h-11 w-9 shrink-0 items-center justify-center rounded-full bg-violet-50 text-violet-700"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <button
          type="button"
          data-planner-calendar-next="true"
          aria-label={pick('နောက်လ', 'Next month', lang)}
          onClick={() => goTo(shiftPlannerMonth(cursor, 1))}
          className="flex h-11 w-9 shrink-0 items-center justify-center rounded-full bg-violet-50 text-violet-700"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      <div data-month-theme={monthTheme.key} className="relative mt-1 overflow-hidden rounded-2xl border border-slate-200" style={{ borderColor: monthTheme.border }}>
        {/* [v7.7.85] The same month shading as the Smart Calendar,
            behind the whole box; plans and markers untouched. */}
        <MonthThemeBackdrop theme={monthTheme} rows={artRuns.rows} />
        <div
          className="month-cal-weekdays relative grid grid-cols-7 border-b border-slate-200 text-center"
          data-planner-calendar-weekdays="true"
          style={{ borderBottomColor: monthTheme.border }}
        >
          {(my
            ? ['တနင်္ဂနွေ', 'တနင်္လာ', 'အင်္ဂါ', 'ဗုဒ္ဓဟူး', 'ကြာသပတေး', 'သောကြာ', 'စနေ']
            : ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
          ).map((d, idx) => (
            <span
              key={d}
              className={`min-w-0 break-words px-0 py-1 text-[8.5px] font-black leading-[1.6] [overflow-wrap:anywhere] sm:text-[10px] ${
                idx === 0 || idx === 6 ? 'text-rose-700' : 'text-slate-600'
              }`}
            >
              {d}
            </span>
          ))}
        </div>
        <div className="relative">
          <MonthThemeVignette theme={monthTheme} runs={artRuns} />
        <div className="relative grid grid-cols-7 gap-px" data-planner-calendar-grid="true">
          {grid.map((slot) => {
            const plans = byDate.get(slot.dateStr) || [];
            const { shown } = plannerCellPlans(plans, 3);
            const isToday = slot.dateStr === todayStr;
            const isSelected = slot.dateStr === selectedDate;
            const info = myanmarDayInfoForIso(slot.dateStr);
            const holiday = holidayOn(slot.dateStr);
            return (
              <button
                key={slot.dateStr}
                type="button"
                data-planner-calendar-day={slot.dateStr}
                data-planner-calendar-count={plans.length}
                aria-pressed={isSelected}
                aria-label={`${slot.dateStr}${holiday ? ` — ${my ? holiday.nameMy : holiday.nameEn}` : ''}${plans.length ? ` — ${plans.length} ${pick('အစီအစဉ်', 'plans', lang)}` : ''}`}
                onClick={() => selectDay(slot.dateStr)}
                className={`month-cal-cell relative isolate flex min-h-[68px] min-w-0 flex-col items-stretch gap-0.5 p-0.5 text-left sm:min-h-[88px] sm:p-1 ${
                  isSelected
                    ? 'month-cal-selected z-10 bg-violet-50 ring-2 ring-inset ring-violet-600'
                    : slot.inMonth
                      ? 'month-cal-plain bg-white'
                      : 'month-cal-muted bg-slate-50'
                }`}
              >
                {/* Public holiday = the same thin red bar as the
                    Smart Calendar, never a dot. */}
                <MonthThemeCell dateStr={slot.dateStr} variant="planner" />
                {holiday && (
                  <span data-planner-calendar-holiday-bar={slot.dateStr} aria-hidden className="absolute inset-x-0 top-0 h-[3px] bg-rose-600" />
                )}
                <ChristmasCellAccent dateStr={slot.dateStr} />
                <span className="flex min-w-0 items-center gap-0.5">
                  <span
                    data-planner-calendar-daynum={isToday ? 'today' : undefined}
                    className={`flex h-[18px] min-w-[18px] shrink-0 items-center justify-center rounded-full px-0.5 text-[10px] font-black sm:text-xs ${
                      isToday
                        ? 'bg-violet-600 text-white'
                        : slot.inMonth
                          ? 'text-slate-800'
                          : 'text-slate-400'
                    }`}
                  >
                    {slot.dayNum}
                  </span>
                  {info.sabbath.isSabbath && (
                    <span
                      data-planner-calendar-sabbath={slot.dateStr}
                      className="h-[7px] w-[7px] shrink-0 rounded-full bg-teal-600 ring-1 ring-teal-200"
                    />
                  )}
                  <span data-planner-calendar-myanmar={slot.dateStr} className="min-w-0 truncate text-[8.5px] font-medium leading-[1.5] text-slate-400 sm:text-[10px]">
                    {myanmarCellLabel(info.md, my)}
                  </span>
                </span>
                {shown.map((entry, i) => {
                  const meta = parsePlanMeta(entry);
                  const done = planIsDone(entry);
                  return (
                    <span
                      key={entry.id}
                      data-planner-calendar-plan={entry.id}
                      className={`${i === 2 ? 'hidden sm:flex' : 'flex'} min-w-0 items-center gap-0.5 rounded px-1 py-px text-[9px] font-bold leading-[1.5] sm:text-[11px] ${
                        PLAN_BAR_CLASS[done ? 'done' : meta.priority || 'none']
                      }`}
                    >
                      {/* No time in the cell: the title must stay readable at 50px; the day list shows the time. */}
                      <span className="min-w-0 flex-1 truncate">{parsePlan(entry).title}</span>
                      {meta.repeat && <Repeat className="h-2.5 w-2.5 shrink-0" />}
                    </span>
                  );
                })}
                {plans.length > 2 && (
                  <span
                    data-planner-calendar-more={slot.dateStr}
                    className="px-1 text-[9px] font-black leading-tight text-violet-700 sm:hidden"
                  >
                    +{plans.length - 2} {pick('ခု ထပ်', 'more', lang)}
                  </span>
                )}
                {plans.length > 3 && (
                  <span
                    data-planner-calendar-more-wide={slot.dateStr}
                    className="hidden px-1 text-[10px] font-black leading-tight text-violet-700 sm:block"
                  >
                    +{plans.length - 3} {pick('ခု ထပ်', 'more', lang)}
                  </span>
                )}
              </button>
            );
          })}
        </div>
        </div>
      </div>
      {/* Small indicators under the grid, same style as the
          Smart Calendar legend — never toggles in the top rows. */}
      <div data-planner-calendar-legend="true" className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] font-medium text-slate-600">
        <span className="flex items-center gap-1">
          <span className="inline-block h-[3px] w-3.5 rounded-full bg-rose-600" />
          {pick('ရုံးပိတ်ရက်', 'Public holiday', lang)}
        </span>
        <span className="flex items-center gap-1" data-planner-calendar-legend-sabbath="true">
          <span className="inline-block h-[7px] w-[7px] rounded-full bg-teal-600" />
          {pick('ဥပုသ်နေ့', 'Sabbath', lang)}
        </span>
      </div>
    </div>
  );
};

export type PlannerSurfaceView = 'calendar' | 'list';

/** ပြက္ခဒိန် | စာရင်း segmented switch, shared by both Planner
 *  surfaces so the wording and style can never drift. */
export const PlannerViewToggle: React.FC<{
  lang: Lang;
  view: PlannerSurfaceView;
  onChange: (view: PlannerSurfaceView) => void;
  dataPrefix: string;
}> = ({ lang, view, onChange, dataPrefix }) => (
  <div
    {...{ [`data-${dataPrefix}-view-toggle`]: 'true' }}
    className="flex shrink-0 rounded-full bg-violet-50 p-0.5 ring-1 ring-violet-100"
    role="group"
    aria-label={pick('အစီအစဉ် မြင်ကွင်း', 'Planner view', lang)}
  >
    {([
      ['calendar', pick('ပြက္ခဒိန်', 'Calendar', lang)],
      ['list', pick('စာရင်း', 'List', lang)],
    ] as const).map(([key, label]) => (
      <button
        key={key}
        type="button"
        {...{ [`data-${dataPrefix}-view-${key}`]: 'true' }}
        aria-pressed={view === key}
        onClick={() => onChange(key)}
        className={`min-h-10 rounded-full px-3 text-xs font-black ${
          view === key ? 'bg-violet-600 text-white shadow-sm' : 'text-violet-800'
        }`}
      >
        {label}
      </button>
    ))}
  </div>
);
