// [v7.6.72 top-up] Time presets restored: the old sheet
// time-filter select (the ONLY UI for today / yesterday /
// this week / specific date / custom range, plus this month /
// last month) was deleted with the sheet row in v7.6.72, leaving
// those scopes with no control. They now live as quick-range
// rows in the month picker (old select's order, old labels
// VERBATIM incl. emoji), with the date pickers back in the
// filter sheet for the two date presets only. The card
// month-button label for these scopes already exists
// (getMonthDropdownLabel SCOPE_LABELS, emoji stripped).
// Source-text assertions (no test renderer in this repo; vitest
// node env). NO path comparisons: sources are read via
// new URL(..., import.meta.url).
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { getMonthDropdownLabel } from '../../utils/monthDropdownLabel';

const read = (rel: string) =>
  readFileSync(new URL(rel, import.meta.url), 'utf8');
const PICKER_SRC = read('../../components/MonthPickerSheet.tsx');
const TX_VIEW_SRC = read('../../components/TransactionsView.tsx');

describe('month picker quick-range rows (v7.6.72 top-up)', () => {
  it('carries all seven presets in the old select order with verbatim labels', () => {
    const entries = [
      "{ value: 'this_month', emoji: '📅', labelMy: 'ယခုလ', labelEn: 'This Month' }",
      "{ value: 'last_month', emoji: '🗓️', labelMy: 'ပြီးခဲ့သောလ', labelEn: 'Last Month' }",
      "{ value: 'this_week', emoji: '📊', labelMy: 'ဒီအပတ်', labelEn: 'This Week' }",
      "{ value: 'today', emoji: '☀️', labelMy: 'ဒီနေ့', labelEn: 'Today' }",
      "{ value: 'yesterday', emoji: '🌙', labelMy: 'မနေ့က', labelEn: 'Yesterday' }",
      "{ value: 'specific_date', emoji: '🎯', labelMy: 'သတ်မှတ်ရက်', labelEn: 'Specific Date' }",
      "{ value: 'custom_range', emoji: '📆', labelMy: 'ရက်အပိုင်းအခြား', labelEn: 'Custom Range' }",
    ];
    let prev = -1;
    for (const entry of entries) {
      const idx = PICKER_SRC.indexOf(entry);
      expect(idx).toBeGreaterThan(-1);
      expect(idx).toBeGreaterThan(prev);
      prev = idx;
    }
    // No all / specific_month rows: the All row + month rows cover them.
    expect(PICKER_SRC).not.toContain("value: 'all'");
    expect(PICKER_SRC).not.toContain("value: 'specific_month'");
  });

  it('renders the ranges between All and the month list, with the same row treatment', () => {
    expect(PICKER_SRC).toContain('onSelectRange: (filter: string) => void;');
    expect(PICKER_SRC).toContain('onSelectRange,');
    expect(PICKER_SRC.indexOf('QUICK_RANGES.map')).toBeGreaterThan(
      PICKER_SRC.indexOf('data-month-picker-row="all"'),
    );
    expect(PICKER_SRC.indexOf('QUICK_RANGES.map')).toBeLessThan(
      PICKER_SRC.indexOf('descending.map'),
    );
    expect(PICKER_SRC).toContain('data-month-picker-row={range.value}');
    expect(PICKER_SRC).toContain('onClick={() => onSelectRange(range.value)}');
    expect(PICKER_SRC).toContain('const isSelected = timeFilter === range.value;');
    expect(PICKER_SRC).toContain('min-h-12');
    expect(PICKER_SRC).toContain('{range.emoji} {lang === \'my\' ? range.labelMy : range.labelEn}');
  });

  it('wires onSelectRange through the card picker: set filter + close', () => {
    expect(TX_VIEW_SRC).toContain(
      'onSelectRange={(filter) => { setTimeFilter(filter as TimeFilterType); setMonthPickerOpen(false); }}',
    );
  });
});

describe('specific-date / custom-range pickers in the sheet (v7.6.72 top-up)', () => {
  it('restores shiftSpecificDate verbatim and the chevron imports', () => {
    expect(TX_VIEW_SRC).toContain('ChevronLeft, ChevronRight, ChevronDown');
    expect(TX_VIEW_SRC).toContain('const shiftSpecificDate = (offsetDays: number) => {');
    expect(TX_VIEW_SRC).toContain('const baseDate = specificDate || todayStr;');
    expect(TX_VIEW_SRC).toContain('d.setDate(d.getDate() + offsetDays);');
    expect(TX_VIEW_SRC).toContain('setSpecificDate(getLocalDateString(d));');
  });

  it('renders the date pickers only in the two date states, with pre-72 markup', () => {
    expect(TX_VIEW_SRC).toContain("{timeFilter === 'specific_date' && (");
    expect(TX_VIEW_SRC).toContain("{timeFilter === 'custom_range' && (");
    expect(TX_VIEW_SRC).toContain('onClick={() => shiftSpecificDate(-1)}');
    expect(TX_VIEW_SRC).toContain('onClick={() => shiftSpecificDate(1)}');
    expect(TX_VIEW_SRC).toContain('value={specificDate}');
    expect(TX_VIEW_SRC).toContain('value={startDate}');
    expect(TX_VIEW_SRC).toContain('value={endDate}');
    expect(TX_VIEW_SRC).toContain("title={lang === 'my' ? 'တစ်ရက် နောက်' : 'Previous day'}");
    expect(TX_VIEW_SRC).toContain("title={lang === 'my' ? 'တစ်ရက် ရှေ့' : 'Next day'}");
    // The pickers sit before the footer row (after the chips).
    expect(TX_VIEW_SRC.indexOf("{timeFilter === 'specific_date' && (")).toBeLessThan(
      TX_VIEW_SRC.indexOf('Sheet footer: reset + bulk-select entry'),
    );
  });
});

describe('card month-button labels for preset scopes (v7.6.72 top-up)', () => {
  it('shows the plain preset words (emoji stripped), exactly one thing', () => {
    const cases: [string, string, string, string][] = [
      ['this_month', '2026-12', 'ယခုလ', 'This Month'],
      ['last_month', '2026-12', 'ပြီးခဲ့သောလ', 'Last Month'],
      ['this_week', '2026-12', 'ဒီအပတ်', 'This Week'],
      ['today', '2026-12', 'ဒီနေ့', 'Today'],
      ['yesterday', '2026-12', 'မနေ့က', 'Yesterday'],
      ['specific_date', '2026-12', 'သတ်မှတ်ရက်', 'Specific Date'],
      ['custom_range', '2026-12', 'ရက်အပိုင်းအခြား', 'Custom Range'],
    ];
    for (const [filter, prefix, my, en] of cases) {
      expect(getMonthDropdownLabel(filter, prefix, 'my')).toBe(my);
      expect(getMonthDropdownLabel(filter, prefix, 'en')).toBe(en);
    }
    expect(getMonthDropdownLabel('all', '2026-12', 'my')).toBe('အားလုံး');
    expect(getMonthDropdownLabel('specific_month', '2026-12', 'my')).toBe('ဒီဇင်ဘာ 2026');
  });
});

describe('card row label fit guard (v7.6.72 top-up, fix b)', () => {
  it('keeps the layout-only fit: trims + rebalance, no text sizing changes', () => {
    // Month button + category select keep their font classes;
    // the fit comes from padding/gap/flex only.
    expect(TX_VIEW_SRC).toContain('data-month-dropdown');
    expect(TX_VIEW_SRC).toContain('text-sm font-bold text-white');
    expect(TX_VIEW_SRC).toContain('id="tx-cat-filter"');
    expect(TX_VIEW_SRC).toContain('text-base font-bold text-white');
    // Chrome trims + rebalance (measured fix for the 361px clip).
    expect(TX_VIEW_SRC).toContain('px-2.5 py-2 text-left text-sm font-bold');
    expect(TX_VIEW_SRC).toContain('flex-[1.05_1_0%]');
    expect(TX_VIEW_SRC).toContain('px-2.5 py-2 pr-7');
  });
});
