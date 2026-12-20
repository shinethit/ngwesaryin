// [v7.7.73] Planner month calendar (Google Calendar style) — pure
// date maths shared by the Dashboard Planner popup, the full
// Planner on the Journal screen, and the Smart Calendar plan
// markers, so the three surfaces can never disagree about which
// plans sit on which day. A plan is still only a journal entry
// with the reserved #plan marker (journalInsights): no new stored
// field, schema, sync or data path. Repeating plans show their
// real entries only — the next occurrence is created when a plan
// is ticked done (v7.7.57), so the calendar never invents a
// future item that could not be edited or deleted.
import type { JournalEntry } from '../types';
import { isPlanEntry, planIsDone, sortPlansHighFirst } from './journalInsights';

export interface PlannerDaySlot {
  /** YYYY-MM-DD, always a real date (adjacent-month days included). */
  dateStr: string;
  dayNum: number;
  /** False for the muted days borrowed from the previous/next month. */
  inMonth: boolean;
}

const pad2 = (n: number) => String(n).padStart(2, '0');

/** ISO date from parts, pure calendar maths (UTC, so a device
 *  timezone or DST can never shift a cell). Month may overflow
 *  (12, -1) and day may overflow the month — both normalise. */
export function plannerIsoDate(year: number, month0: number, day: number): string {
  const t = new Date(Date.UTC(year, month0, day));
  return `${t.getUTCFullYear()}-${pad2(t.getUTCMonth() + 1)}-${pad2(t.getUTCDate())}`;
}

/** Sunday-start month grid in whole weeks, Google Calendar style:
 *  the first/last weeks are completed with the adjacent months'
 *  days (muted in the UI) instead of blanks, so every cell is a
 *  tappable real date. 4–6 rows of 7, never a partial row. */
export function plannerMonthGrid(year: number, month0: number): PlannerDaySlot[] {
  const firstWeekday = new Date(Date.UTC(year, month0, 1)).getUTCDay(); // 0 = Sunday
  const daysInMonth = new Date(Date.UTC(year, month0 + 1, 0)).getUTCDate();
  const cells = Math.ceil((firstWeekday + daysInMonth) / 7) * 7;
  const monthKey = `${year}-${pad2(month0 + 1)}`;
  const slots: PlannerDaySlot[] = [];
  for (let i = 0; i < cells; i++) {
    const dateStr = plannerIsoDate(year, month0, i - firstWeekday + 1);
    slots.push({
      dateStr,
      dayNum: Number(dateStr.slice(8, 10)),
      inMonth: dateStr.slice(0, 7) === monthKey,
    });
  }
  return slots;
}

/** Month cursor shifted by whole months (Dec +1 = next Jan). */
export function shiftPlannerMonth(
  cursor: { year: number; month0: number },
  offset: number,
): { year: number; month0: number } {
  const t = new Date(Date.UTC(cursor.year, cursor.month0 + offset, 1));
  return { year: t.getUTCFullYear(), month0: t.getUTCMonth() };
}

/** Cursor for an ISO date; an unusable date falls back to today. */
export function plannerCursorFor(iso: string, todayStr: string): { year: number; month0: number } {
  const src = /^\d{4}-\d{2}-\d{2}$/.test(iso) ? iso : todayStr;
  return { year: Number(src.slice(0, 4)), month0: Number(src.slice(5, 7)) - 1 };
}

/** Plans grouped by their date. Open plans lead (high priority
 *  first, the Planner's own order), done plans last, so a crowded
 *  cell shows what still needs doing before the "+N" line. Notes
 *  are never included. */
export function plansByDate(entries: JournalEntry[]): Map<string, JournalEntry[]> {
  const map = new Map<string, JournalEntry[]>();
  for (const entry of entries) {
    if (!isPlanEntry(entry)) continue;
    const list = map.get(entry.date) || [];
    list.push(entry);
    map.set(entry.date, list);
  }
  for (const [date, list] of map) {
    const byCreated = [...list].sort(
      (a, b) => a.createdAt - b.createdAt || a.id.localeCompare(b.id),
    );
    map.set(date, [
      ...sortPlansHighFirst(byCreated.filter((e) => !planIsDone(e))),
      ...sortPlansHighFirst(byCreated.filter((e) => planIsDone(e))),
    ]);
  }
  return map;
}

/** How a cell splits its plans: the first `max` titles plus the
 *  hidden remainder for the "+N" line (0 when everything fits). */
export function plannerCellPlans(
  plans: JournalEntry[],
  max: number,
): { shown: JournalEntry[]; more: number } {
  if (plans.length <= max) return { shown: plans, more: 0 };
  return { shown: plans.slice(0, max), more: plans.length - max };
}
