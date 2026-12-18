// [v7.7.11] Dashboard calendar fill + selected-day records +
// Day Journal below the calendar + buttons under Hero + health
// card removal + guide return/scroll-lock. Unit tests for the
// derived journal features plus wiring pins read as text.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import type { JournalEntry } from '../../types';
import {
  filterJournalEntries,
  journalMoodOf,
  journalOnThisDay,
  journalStreak,
  journalTagCounts,
  journalTagsOf,
  parseJournalTags,
  toggleMoodInText,
} from '../journalInsights';
import { distributeTypedTotal, unitPriceForAmount } from '../shoppingItemMath';

const read = (rel: string) =>
  readFileSync(new URL(rel, import.meta.url), 'utf8');

function normalizeTestPath(p: string): string {
  return p.replace(/\\/g, '/');
}

function entry(id: string, date: string, text: string, createdAt = 1): JournalEntry {
  return { id, userId: 'u1', date, text, createdAt, updatedAt: createdAt, revision: 1 };
}

describe('journal insights (v7.7.11, no schema change)', () => {
  it('parses tags incl. Myanmar, dedupes, lower-cases', () => {
    expect(parseJournalTags('နေ့ကောင်း #မိသားစု #Family #family #မိသားစု')).toEqual([
      'မိသားစု',
      'family',
    ]);
    expect(parseJournalTags('no tags here')).toEqual([]);
  });

  it('mood comes from the reserved tag and is not an ordinary tag', () => {
    const e = entry('a', '2026-12-14', 'ကောင်းတဲ့နေ့ #မိသားစု #mood-good');
    expect(journalMoodOf(e)).toBe('good');
    expect(journalTagsOf(e)).toEqual(['မိသားစု']);
    expect(journalMoodOf(entry('b', '2026-12-14', '#mood-unknown'))).toBeNull();
    expect(journalTagsOf(entry('b', '2026-12-14', '#mood-unknown'))).toEqual([
      'mood-unknown',
    ]);
  });

  it('toggleMoodInText sets, replaces and clears without eating text', () => {
    expect(toggleMoodInText('hello', 'good')).toBe('hello #mood-good');
    expect(toggleMoodInText('hello #mood-good', 'low')).toBe('hello #mood-low');
    expect(toggleMoodInText('hello #mood-good world', null)).toBe('hello world');
    expect(toggleMoodInText('', 'great')).toBe('#mood-great');
    expect(toggleMoodInText('#mood-bad', null)).toBe('');
  });

  it('tag counts are most-used first', () => {
    const entries = [
      entry('1', '2026-12-14', '#a #b'),
      entry('2', '2026-12-13', '#a'),
      entry('3', '2026-12-12', '#a #c #mood-okay'),
    ];
    expect(journalTagCounts(entries)).toEqual([
      { tag: 'a', count: 3 },
      { tag: 'b', count: 1 },
      { tag: 'c', count: 1 },
    ]);
  });

  it('streak counts consecutive days ending today or yesterday', () => {
    const entries = [
      entry('1', '2026-12-14', 'x'),
      entry('2', '2026-12-13', 'x'),
      entry('3', '2026-12-13', 'y'),
      entry('4', '2026-12-11', 'x'),
    ];
    expect(journalStreak(entries, '2026-12-14')).toBe(2);
    expect(journalStreak(entries, '2026-12-15')).toBe(2);
    expect(journalStreak(entries, '2026-12-16')).toBe(0);
    expect(journalStreak([], '2026-12-14')).toBe(0);
    // Month boundary.
    expect(
      journalStreak(
        [entry('1', '2026-12-01', 'x'), entry('2', '2026-11-30', 'x')],
        '2026-12-01',
      ),
    ).toBe(2);
  });

  it('on-this-day returns same month-day from earlier years only', () => {
    const entries = [
      entry('now', '2026-12-14', 'today'),
      entry('y1', '2025-12-14', 'last year'),
      entry('y2', '2024-12-14', 'two years'),
      entry('other', '2025-12-13', 'other day'),
    ];
    expect(journalOnThisDay(entries, '2026-12-14').map((e) => e.id)).toEqual([
      'y1',
      'y2',
    ]);
  });

  it('filter combines search, tag and mood', () => {
    const entries = [
      entry('1', '2026-12-14', 'မိသားစုနဲ့ ထမင်းစား #မိသားစု #mood-great', 3),
      entry('2', '2026-12-13', 'အလုပ်များ #အလုပ် #mood-low', 2),
      entry('3', '2026-12-12', 'မိသားစု ခရီး #မိသားစု #mood-good', 1),
    ];
    expect(filterJournalEntries(entries, { tag: 'မိသားစု' }).map((e) => e.id)).toEqual([
      '1',
      '3',
    ]);
    expect(filterJournalEntries(entries, { mood: 'low' }).map((e) => e.id)).toEqual(['2']);
    expect(
      filterJournalEntries(entries, { query: 'မိသားစု', mood: 'good' }).map((e) => e.id),
    ).toEqual(['3']);
    expect(filterJournalEntries(entries, {}).map((e) => e.id)).toEqual(['1', '2', '3']);
  });

  it('windows path normalisation case', () => {
    expect(normalizeTestPath('src\\utils\\journalInsights.ts')).toBe(
      'src/utils/journalInsights.ts',
    );
    expect(normalizeTestPath('src/utils/journalInsights.ts')).toBe(
      'src/utils/journalInsights.ts',
    );
  });
});

describe('dashboard wiring (v7.7.11)', () => {
  const dash = read('../../components/Dashboard.tsx');
  const cal = read('../../components/SmartCalendarCard.tsx');
  const dayJournal = read('../../components/DayJournalCard.tsx');
  const guide = read('../../components/UserGuideModal.tsx');

  it('financial-health feature removed everywhere (v7.7.38); negative badge stays', () => {
    expect(dash).not.toContain('FinancialHealthCard');
    expect(dash).not.toContain('calculateFinancialHealth');
    expect(dash).not.toContain('FinancialHealthModal');
    expect(dash).toContain('data-hero-negative-badge');
    expect(read('../../components/AnalyticsView.tsx')).not.toContain('FinancialHealthCard');
    expect(read('../../components/BudgetAnalyticsView.tsx')).not.toContain('FinancialHealthModal');
  });

  it('top add buttons removed in v7.7.31; Budget follows the Hero', () => {
    const hero = dash.indexOf('HERO (Royal Violet');
    const budget = dash.indexOf('<CurrentMonthBudgetSummaryCard');
    expect(hero).toBeGreaterThan(-1);
    expect(dash).not.toContain('data-quick-actions');
    expect(budget).toBeGreaterThan(hero);
  });

  it('selected day is shared: calendar, day records, day journal', () => {
    expect(dash).toContain('selectedDayStr={selectedDayStr}');
    expect(dash).toContain('onSelectedDayChange={setSelectedDayStr}');
    expect(dash).toContain('data-day-records={selectedDayStr}');
    expect(dash).toContain('t.date === selectedDayStr');
    expect(dash).not.toContain('recentTransactions');
    expect(dash).toContain('ရွေးထားသောနေ့ မှတ်တမ်းများ');
    expect(dash).toContain('ဒီနေ့အတွက် မှတ်တမ်း မရှိပါ');
  });

  it('order v7.7.32: calendar, selected-day records, then journal', () => {
    const calAt = dash.indexOf('<SmartCalendarCard');
    const recordsAt = dash.indexOf('data-day-records={selectedDayStr}');
    const discoverAt = dash.indexOf('data-journal-discover');
    const journalAt = dash.indexOf('<DayJournalCard');
    expect(calAt).toBeGreaterThan(-1);
    expect(recordsAt).toBeGreaterThan(calAt);
    expect(discoverAt).toBeGreaterThan(recordsAt);
    expect(journalAt).toBeGreaterThan(recordsAt);
    // [v7.7.52] Desktop: the calendar keeps its rail alone; the
    // records + journal are their own single-mounted MovableCard
    // landing in the under-quick-add slot below Quick Add. Inline
    // (phone/tablet) source order above is unchanged.
    const railAt = dash.indexOf("slot={isDesktopUp ? 'rail-calendar' : null}");
    const railEnd = dash.indexOf('</MovableCard>', railAt);
    expect(calAt).toBeGreaterThan(railAt);
    expect(calAt).toBeLessThan(railEnd);
    expect(recordsAt).toBeGreaterThan(railEnd);
    const underAt = dash.indexOf("slot={isDesktopUp ? 'under-quick-add' : null}");
    const underEnd = dash.indexOf('</MovableCard>', underAt);
    expect(recordsAt).toBeGreaterThan(underAt);
    expect(journalAt).toBeLessThan(underEnd);
    const quickAt = dash.indexOf('<QuickAddCard');
    const slotAt = dash.indexOf('<SlotTarget name="under-quick-add" />');
    expect(quickAt).toBeGreaterThan(underEnd);
    expect(slotAt).toBeGreaterThan(quickAt);
  });

  it('day journal is below the calendar and only while enabled', () => {
    const calAt = dash.indexOf('<SmartCalendarCard');
    const journalAt = dash.indexOf('<DayJournalCard');
    expect(journalAt).toBeGreaterThan(calAt);
    expect(dash).toContain('{journalEnabled && (');
    expect(dayJournal).toContain('data-journal-panel');
    expect(dayJournal).toContain('data-journal-visibility-toggle');
    expect(dayJournal).toContain('data-journal-on-this-day');
    expect(dayJournal).toContain('မျှဝေထားသော ပိုက်ဆံအိတ်');
    // The old in-panel journal section moved out of the calendar.
    expect(cal).not.toContain('data-journal-panel');
    expect(cal).toContain('data-journal-marker');
  });

  it('calendar cell text is never truncated', () => {
    expect(cal).not.toContain('truncate');
    expect(cal).toContain('break-all leading-tight');
    expect(cal).toContain('break-words whitespace-normal');
    expect(cal).toContain('data-calendar-summary');
    expect(cal).toContain('w-full min-w-0');
  });

  it('guide: Got It returns to headings; scroll is locked + contained', () => {
    expect(guide).toContain('data-guide-got-it');
    expect(guide).toContain('if (selectedTopic !== null) setSelectedTopic(null);');
    expect(guide).toContain("document.body.style.overflow = 'hidden'");
    expect(guide).toContain('document.body.style.overflow = previousOverflow');
    expect(guide).toContain('overscroll-contain');
    expect(guide).toContain('overscroll-none');
  });

  it('edit fix: typed big amount syncs rows so expense edits save', () => {
    const modal = read('../../components/TransactionModal.tsx');
    expect(modal).toContain('syncRowsToTypedTotal');
    expect(modal).toContain('syncRowsToTypedTotal(numAmt)');
    expect(modal).not.toContain('handleAddAmount');
    // audit D1: distribution across all rows, never anchor-clamp;
    // an emptied field is not a typed 0
    expect(modal).toContain('distributeTypedTotal(');
    expect(modal).toContain('unitPriceForAmount(amount, qty)');
    expect(modal).toContain("if (next.trim() !== '') syncRowsToTypedTotal(numAmt);");
    expect(modal).not.toContain('anchorNext');
    // save still derives the multi-row total from rows — now synced
    expect(modal).toContain('finalAmount = resolveSaveAmount('); // [v7.7.31] rows total, never zero over typed amount
  });

  it('editor mood picker + list filters exist, schema untouched', () => {
    expect(read('../../components/JournalEditorModal.tsx')).toContain(
      'data-journal-mood-picker',
    );
    expect(read('../../components/JournalView.tsx')).toContain('data-journal-filters');
    const types = read('../../types.ts');
    const journalBlock = types.slice(
      types.indexOf('export interface JournalEntry'),
      types.indexOf('export interface JournalTombstone'),
    );
    expect(journalBlock).not.toContain('mood');
    expect(journalBlock).not.toContain('tags');
  });
});

describe('typed-total distribution (v7.7.11 audit D1)', () => {
  const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);

  it('downward past the other rows: [60000, 40000] typed 30000 saves 30000', () => {
    const out = distributeTypedTotal([60000, 40000], 30000);
    expect(out).toEqual([18000, 12000]);
    expect(sum(out)).toBe(30000);
  });

  it('upward, single row, and already-equal totals stay exact', () => {
    expect(distributeTypedTotal([60000, 40000], 150000)).toEqual([90000, 60000]);
    expect(distributeTypedTotal([65700], 777000)).toEqual([777000]);
    expect(distributeTypedTotal([60000, 40000], 100000)).toEqual([60000, 40000]);
  });

  it('typed 0 zeroes every row; all-zero rows take the target on the first', () => {
    expect(distributeTypedTotal([60000, 40000], 0)).toEqual([0, 0]);
    expect(distributeTypedTotal([0, 0], 5000)).toEqual([5000, 0]);
    expect(distributeTypedTotal([], 5000)).toEqual([]);
  });

  it('rounding is exact whole kyat with no negative rows', () => {
    for (const [rows, target] of [
      [[1, 1, 1], 2],
      [[33333, 33333, 33334], 10000],
      [[100, 200, 700], 1],
      [[5000, 0, 5000], 3333],
    ] as [number[], number][]) {
      const out = distributeTypedTotal(rows, target);
      expect(sum(out)).toBe(target);
      expect(out.every((v) => Number.isInteger(v) && v >= 0)).toBe(true);
    }
    expect(distributeTypedTotal([1, 1, 1], 2)).toEqual([1, 1, 0]);
  });

  it('decimal typed totals stay exact to 2dp', () => {
    const out = distributeTypedTotal([10.5, 20.25], 15.15);
    expect(Math.round(sum(out) * 100)).toBe(1515);
    expect(out.every((v) => v >= 0)).toBe(true);
  });

  it('qty > 1: unit price re-derives so price x qty matches the amount', () => {
    // row amount rescaled 60000 -> 18000 at qty 3: price 20000 -> 6000
    expect(unitPriceForAmount(18000, 3)).toBe(6000);
    expect(unitPriceForAmount(18000, 3) * 3).toBe(18000);
    expect(unitPriceForAmount(10000, 3)).toBe(3333.33);
    expect(Math.abs(unitPriceForAmount(10000, 3) * 3 - 10000)).toBeLessThan(0.02);
    expect(unitPriceForAmount(5000, 1)).toBe(5000);
    expect(unitPriceForAmount(0, 2)).toBe(0);
  });
});
