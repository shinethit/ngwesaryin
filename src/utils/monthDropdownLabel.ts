// [v7.6.68] Month drop-down label contract (user correction,
// 2026-12-01 14:47): the control shows EXACTLY ONE thing. If the
// scope is All, it shows All; if a month is picked, it shows that
// month — never a combined "All · December 2026" label. Other
// scopes show their own time-filter option label, emoji stripped
// (the option labels carry emoji in the select; the drop down
// shows the plain words). The card TITLE contract is unchanged
// (All -> "Balance · This month", past month -> month name) and
// lives in TransactionsView.tsx, not here. Pure function.
import { getScopeLabels, SCOPE_LABELS_EN, SCOPE_LABELS_MY, formatMonthPrefixLabel } from './monthLabels';
import type { Lang } from './i18n';
import { pick } from './i18nText';

export function getMonthDropdownLabel(
  timeFilter: string,
  selectedMonthPrefix: string,
  lang: Lang,
): string {
  if (timeFilter === 'all') return pick('အားလုံး', 'All', lang);
  if (timeFilter === 'specific_month') {
    return formatMonthPrefixLabel(selectedMonthPrefix, lang);
  }
  const labels = getScopeLabels(lang);
  return labels[timeFilter] ?? formatMonthPrefixLabel(selectedMonthPrefix, lang);
}
