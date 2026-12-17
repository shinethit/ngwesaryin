// [v7.7.38] Smart Calendar week/month view: pure helpers so the
// visible-row rule is unit-testable without a renderer.
//
// Week mode shows ONLY the Sunday-start week row (the same row the
// month grid already lays out) that contains the selected day in
// the viewed month. When the selected day is NOT in the viewed
// month (e.g. the view month moved before the selection caught up),
// the FIRST week row of the viewed month is shown instead — the
// calendar never renders an empty week. Month navigation and the
// selected-day records below the grid are untouched by the mode.
//
// The mode persists per-device in localStorage exactly like the
// calendar overlay toggles (guest mode works; no Firestore change).

export type CalendarViewMode = 'week' | 'month';

export interface CalendarDaySlot {
  dayNum: number | null;
  dateStr: string | null;
}

export const CALENDAR_VIEW_MODE_KEY = 'ngwe_calendar_view_mode';

export const DEFAULT_CALENDAR_VIEW_MODE: CalendarViewMode = 'month';

export function parseCalendarViewMode(raw: string | null): CalendarViewMode {
  return raw === 'week' || raw === 'month' ? raw : DEFAULT_CALENDAR_VIEW_MODE;
}

interface ViewModeStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

function defaultStorage(): ViewModeStorage | null {
  try {
    return typeof localStorage !== 'undefined' ? localStorage : null;
  } catch {
    return null;
  }
}

export function loadCalendarViewMode(
  storage: ViewModeStorage | null = defaultStorage(),
): CalendarViewMode {
  if (!storage) return DEFAULT_CALENDAR_VIEW_MODE;
  try {
    return parseCalendarViewMode(storage.getItem(CALENDAR_VIEW_MODE_KEY));
  } catch {
    return DEFAULT_CALENDAR_VIEW_MODE;
  }
}

export function saveCalendarViewMode(
  mode: CalendarViewMode,
  storage: ViewModeStorage | null = defaultStorage(),
): void {
  if (!storage) return;
  try {
    storage.setItem(CALENDAR_VIEW_MODE_KEY, mode);
  } catch {
    // Per-device preference only — a storage failure must never break
    // the calendar.
  }
}

/**
 * The slots to render for a view mode. Month mode returns the whole
 * month grid unchanged. Week mode returns exactly one 7-slot row:
 * the row containing `selectedDayStr` when that day is in the viewed
 * month (`monthKey`, YYYY-MM), otherwise the first row. A short
 * final row is padded with blank slots so the 7-column grid keeps
 * its shape (no horizontal shift).
 */
export function visibleCalendarSlots(
  slots: CalendarDaySlot[],
  mode: CalendarViewMode,
  selectedDayStr: string,
  monthKey: string,
): CalendarDaySlot[] {
  if (mode === 'month') return slots;
  let rowStart = 0;
  if (selectedDayStr.slice(0, 7) === monthKey) {
    const index = slots.findIndex((slot) => slot.dateStr === selectedDayStr);
    if (index >= 0) rowStart = Math.floor(index / 7) * 7;
  }
  const row = slots.slice(rowStart, rowStart + 7);
  while (row.length < 7) row.push({ dayNum: null, dateStr: null });
  return row;
}
