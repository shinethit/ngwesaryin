// [v7.6.45] Statement-period bounds for the Reports "PDF
// စာရင်းရှင်းတမ်း" print view (AnalyticsView). Pure date math so the
// presets are unit-testable: the component memo is a thin wrapper
// over this function.
//
// Conventions (matching the rest of the app):
// - Week starts on Sunday, like the calendar grid
//   (SmartCalendarCard: getDay() 0 = Sunday, no offset).
// - Quarter is the calendar quarter (Jan–Mar, Apr–Jun, …).
// - Bounds may run into the future (like the month bounds) — no
//   record is dated in the future, so the result is unchanged.
// - 'all' is unbounded (null/null); 'custom' uses the caller's dates.
import { getLocalDateString } from './dateUtils';
import type { Lang } from './i18n';
import { pick } from './i18nText';
import { formatMonthPrefixLabel } from './monthLabels';

export type StatementPeriodId =
  | 'thisMonth'
  | 'lastMonth'
  | 'day'
  | 'week'
  | 'quarter'
  | 'year'
  | 'all'
  | 'custom';

export interface StatementBounds {
  start: string | null;
  end: string | null;
}

// [v7.6.87] Readout for the ONE Analytics period card: the month
// preset (this/last month) reads "Month Year" in the active
// language (filed month names, via formatMonthPrefixLabel); 'all'
// reads All time; every other bounded preset reads the ISO
// start – end range; a single-day range reads the one date.
// Pure (bounds in, string out) so it is unit-testable like the
// bounds function below. The custom preset never shows this
// readout — its date row replaces it in the period card.
export function statementPeriodReadout(
  period: StatementPeriodId,
  bounds: StatementBounds,
  lang: Lang,
): string {
  if (period === 'all' || (!bounds.start && !bounds.end)) return pick('အချိန်အားလုံး', 'All time', lang);
  // [v7.7.2 E-02] One cleared custom bound is unbounded on that side,
  // never "All time" while the other bound still applies.
  if (!bounds.start) return `… – ${bounds.end}`;
  if (period === 'thisMonth' || period === 'lastMonth') {
    return formatMonthPrefixLabel(bounds.start.slice(0, 7), lang);
  }
  if (!bounds.end || bounds.start === bounds.end) return bounds.start;
  return `${bounds.start} – ${bounds.end}`;
}

export function statementPeriodBounds(
  period: StatementPeriodId,
  now: Date,
  custom: { start: string; end: string },
): StatementBounds {
  const monthBounds = (d: Date): StatementBounds => ({
    start: getLocalDateString(new Date(d.getFullYear(), d.getMonth(), 1)),
    end: getLocalDateString(new Date(d.getFullYear(), d.getMonth() + 1, 0)),
  });
  if (period === 'all') return { start: null, end: null };
  if (period === 'lastMonth') {
    return monthBounds(new Date(now.getFullYear(), now.getMonth() - 1, 1));
  }
  // [v7.7.2 E-02] A cleared custom date input is '' — normalise to
  // null (unbounded) so MlReport, the summary, the statement and
  // the readout all agree instead of empty-vs-all-time.
  if (period === 'custom') return { start: custom.start || null, end: custom.end || null };
  if (period === 'day') {
    const today = getLocalDateString(now);
    return { start: today, end: today };
  }
  if (period === 'week') {
    const start = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() - now.getDay(),
    );
    return {
      start: getLocalDateString(start),
      end: getLocalDateString(
        new Date(start.getFullYear(), start.getMonth(), start.getDate() + 6),
      ),
    };
  }
  if (period === 'quarter') {
    const qStartMonth = Math.floor(now.getMonth() / 3) * 3;
    return {
      start: getLocalDateString(new Date(now.getFullYear(), qStartMonth, 1)),
      end: getLocalDateString(new Date(now.getFullYear(), qStartMonth + 3, 0)),
    };
  }
  if (period === 'year') {
    return {
      start: getLocalDateString(new Date(now.getFullYear(), 0, 1)),
      end: getLocalDateString(new Date(now.getFullYear(), 11, 31)),
    };
  }
  return monthBounds(now);
}
