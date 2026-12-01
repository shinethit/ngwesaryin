// [v7.6.68] Month drop-down label contract (user correction,
// 2026-12-01 14:47): the control shows EXACTLY ONE thing. If the
// scope is All, it shows All; if a month is picked, it shows that
// month — never a combined "All · December 2026" label. Other
// scopes show their own time-filter option label, emoji stripped
// (the option labels carry emoji in the select; the drop down
// shows the plain words). The card TITLE contract is unchanged
// (All -> "Balance · This month", past month -> month name) and
// lives in TransactionsView.tsx, not here. Pure function.
import { formatMonthPrefixLabel } from './monthLabels';

const SCOPE_LABELS_MY: Record<string, string> = {
  this_month: 'ယခုလ',
  last_month: 'ပြီးခဲ့သောလ',
  this_week: 'ဒီအပတ်',
  today: 'ဒီနေ့',
  yesterday: 'မနေ့က',
  specific_date: 'သတ်မှတ်ရက်',
  custom_range: 'ရက်အပိုင်းအခြား',
};

const SCOPE_LABELS_EN: Record<string, string> = {
  this_month: 'This Month',
  last_month: 'Last Month',
  this_week: 'This Week',
  today: 'Today',
  yesterday: 'Yesterday',
  specific_date: 'Specific Date',
  custom_range: 'Custom Range',
};

export function getMonthDropdownLabel(
  timeFilter: string,
  selectedMonthPrefix: string,
  lang: 'my' | 'en',
): string {
  if (timeFilter === 'all') return lang === 'my' ? 'အားလုံး' : 'All';
  if (timeFilter === 'specific_month') {
    return formatMonthPrefixLabel(selectedMonthPrefix, lang);
  }
  const labels = lang === 'my' ? SCOPE_LABELS_MY : SCOPE_LABELS_EN;
  return labels[timeFilter] ?? formatMonthPrefixLabel(selectedMonthPrefix, lang);
}
