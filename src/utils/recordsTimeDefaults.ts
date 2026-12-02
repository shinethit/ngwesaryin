// [v7.6.71] Records default scope: the CURRENT month.
//
// Opening Records used to start at 'all' (every month), so the
// month drop-down read "အားလုံး" on first open even though the
// balance card already followed the current month. The default
// is now 'specific_month' with the current-month prefix.
//
// 'all' is deliberately NOT a "deliberate" choice here: the old
// code always started at 'all', so a stored 'all' is
// indistinguishable from "never chose" — it migrates to the new
// default (one tap in the month picker returns to All, and from
// then on the choice persists like any other). Every other
// stored value is a deliberate pick and is respected exactly.
//
// Pure functions so the initializer + migration rules are
// unit-testable without a renderer; TransactionsView calls them
// from its lazy initializers and a mount-only migration effect.
const DELIBERATE_TIME_FILTERS: readonly string[] = [
  'today',
  'yesterday',
  'this_week',
  'this_month',
  'last_month',
  'specific_date',
  'custom_range',
  'specific_month',
];

/** True only for a stored value the user deliberately picked. */
export function isDeliberateTimeFilter(saved: string | null): saved is string {
  return !!saved && saved !== 'all' && DELIBERATE_TIME_FILTERS.includes(saved);
}

/**
 * The time filter Records opens with: the stored deliberate
 * choice, else 'specific_month' (the current-month default).
 */
export function resolveInitialTimeFilter(saved: string | null): string {
  if (isDeliberateTimeFilter(saved)) return saved;
  return 'specific_month';
}

/**
 * The month prefix Records opens with: the stored prefix when the
 * stored scope is a deliberate choice and the prefix is a valid
 * past-or-current month (a future prefix clamps to today, as
 * before); otherwise the current-month prefix. A stale prefix
 * left over from the old 'all' default is ignored — the default
 * month is the current month, not a month picked long ago under
 * a scope that no longer applies.
 */
export function resolveInitialMonthPrefix(
  savedFilter: string | null,
  savedPrefix: string | null,
  todayPrefix: string,
): string {
  if (
    isDeliberateTimeFilter(savedFilter) &&
    !!savedPrefix &&
    /^\d{4}-\d{2}$/.test(savedPrefix) &&
    savedPrefix <= todayPrefix
  ) {
    return savedPrefix;
  }
  return todayPrefix;
}

/**
 * True when the stored scope needs the one-time migration to the
 * new default (nothing stored, the old 'all' default, or an
 * unrecognised value). Deliberate choices never migrate.
 */
export function needsTimeFilterMigration(saved: string | null): boolean {
  return !isDeliberateTimeFilter(saved);
}
