// [v7.6.67] Full month names (no invented abbreviations — the
// drop down, the picker sheet and the card title all read from
// this one source since v7.6.68; the lists themselves moved here
// from TransactionsView in that version). Lists are
// duplicated per the established pattern (see formatLocalizedDate
// in TransactionsView.tsx).
// [v7.6.68] Moved here from TransactionsView.tsx so the month
// picker sheet shares the one source of truth with the card.
export const MONTHS_MY_FULL = [
  'ဇန်နဝါရီ', 'ဖေဖော်ဝါရီ', 'မတ်', 'ဧပြီ', 'မေ', 'ဇွန်',
  'ဇူလိုင်', 'သြဂုတ်', 'စက်တင်ဘာ', 'အောက်တိုဘာ', 'နိုဝင်ဘာ', 'ဒီဇင်ဘာ',
];
export const MONTHS_EN_FULL = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export const formatMonthPrefixLabel = (prefix: string, lang: 'my' | 'en'): string => {
  const parts = prefix.split('-');
  if (parts.length !== 2) return prefix;
  const year = parseInt(parts[0], 10);
  const monthIdx = parseInt(parts[1], 10) - 1;
  if (isNaN(year) || monthIdx < 0 || monthIdx > 11) return prefix;
  return lang === 'my'
    ? `${MONTHS_MY_FULL[monthIdx]} ${year}`
    : `${MONTHS_EN_FULL[monthIdx]} ${year}`;
};
