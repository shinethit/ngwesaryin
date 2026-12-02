// [v7.6.71] Records default scope: the CURRENT month.
//
// The old code always started Records at 'all'; the new default
// is 'specific_month' with the current-month prefix, and a stored
// 'all' migrates (it is indistinguishable from the old default).
// Deliberate choices are respected exactly. Behaviour via module
// imports; component wiring via source-text pins (no test
// renderer in this repo; vitest node env). Sources are read via
// new URL(..., import.meta.url): NO path comparisons, so no
// Windows separator risk.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import {
  isDeliberateTimeFilter,
  needsTimeFilterMigration,
  resolveInitialMonthPrefix,
  resolveInitialTimeFilter,
} from '../recordsTimeDefaults';
import { getMonthDropdownLabel } from '../monthDropdownLabel';
import { VERSION_HISTORY } from '../../data/versionHistory';

const TX_SRC = readFileSync(
  new URL('../../components/TransactionsView.tsx', import.meta.url),
  'utf8',
);
const VERSION_JSON = JSON.parse(
  readFileSync(new URL('../../../public/version.json', import.meta.url), 'utf8'),
);

const DELIBERATE = [
  'today',
  'yesterday',
  'this_week',
  'this_month',
  'last_month',
  'specific_date',
  'custom_range',
  'specific_month',
];

describe('resolveInitialTimeFilter (v7.6.71)', () => {
  it('no stored choice opens at specific_month', () => {
    expect(resolveInitialTimeFilter(null)).toBe('specific_month');
    expect(resolveInitialTimeFilter('')).toBe('specific_month');
  });

  it("the old 'all' default opens at specific_month, not all", () => {
    expect(resolveInitialTimeFilter('all')).toBe('specific_month');
  });

  it('an unrecognised stored value opens at specific_month', () => {
    expect(resolveInitialTimeFilter('banana')).toBe('specific_month');
  });

  it('every deliberate stored choice is respected exactly', () => {
    for (const value of DELIBERATE) {
      expect(resolveInitialTimeFilter(value)).toBe(value);
    }
  });
});

describe('resolveInitialMonthPrefix (v7.6.71)', () => {
  it('no stored prefix opens at the current prefix', () => {
    expect(resolveInitialMonthPrefix(null, null, '2026-12')).toBe('2026-12');
    expect(resolveInitialMonthPrefix('all', null, '2026-12')).toBe('2026-12');
  });

  it("a stale prefix saved under the old 'all' default is ignored", () => {
    expect(resolveInitialMonthPrefix('all', '2026-11', '2026-12')).toBe('2026-12');
    expect(resolveInitialMonthPrefix(null, '2026-11', '2026-12')).toBe('2026-12');
  });

  it('a deliberate specific_month pick keeps its past prefix', () => {
    expect(resolveInitialMonthPrefix('specific_month', '2026-11', '2026-12')).toBe('2026-11');
    expect(resolveInitialMonthPrefix('specific_month', '2026-12', '2026-12')).toBe('2026-12');
  });

  it('a future prefix still clamps to the current month', () => {
    expect(resolveInitialMonthPrefix('specific_month', '2027-01', '2026-12')).toBe('2026-12');
  });

  it('a malformed prefix falls back to the current prefix', () => {
    expect(resolveInitialMonthPrefix('specific_month', 'December', '2026-12')).toBe('2026-12');
    expect(resolveInitialMonthPrefix('specific_month', '', '2026-12')).toBe('2026-12');
  });
});

describe('needsTimeFilterMigration (v7.6.71)', () => {
  it('nothing, all, and garbage migrate', () => {
    expect(needsTimeFilterMigration(null)).toBe(true);
    expect(needsTimeFilterMigration('')).toBe(true);
    expect(needsTimeFilterMigration('all')).toBe(true);
    expect(needsTimeFilterMigration('banana')).toBe(true);
  });

  it('deliberate choices never migrate', () => {
    for (const value of DELIBERATE) {
      expect(needsTimeFilterMigration(value)).toBe(false);
      expect(isDeliberateTimeFilter(value)).toBe(true);
    }
    expect(isDeliberateTimeFilter('all')).toBe(false);
    expect(isDeliberateTimeFilter(null)).toBe(false);
  });
});

describe('default-month wiring + label (v7.6.71)', () => {
  it('TransactionsView initializers use the helpers', () => {
    expect(TX_SRC).toContain('resolveInitialTimeFilter(saved) as TimeFilterType');
    expect(TX_SRC).toContain('resolveInitialMonthPrefix(filterSaved, saved, todayPrefix)');
  });

  it('TransactionsView migrates the stored scope once on mount through the existing setters', () => {
    expect(TX_SRC).toContain('needsTimeFilterMigration(saved)');
    expect(TX_SRC).toContain("setTimeFilter('specific_month')");
    expect(TX_SRC).toContain('setSelectedMonthPrefixPersist(getLocalDateString(new Date()).slice(0, 7))');
  });

  it('the header-reset and filter-count semantics are unchanged (no reset button on the default view)', () => {
    expect(TX_SRC).toContain('activeFilterCount > (timeFilter === \'all\' ? 0 : 1)');
    expect(TX_SRC).toContain("timeFilter !== 'all' ? 1 : 0");
  });

  it('the default-state dropdown label is the month name, never All', () => {
    expect(getMonthDropdownLabel('specific_month', '2026-12', 'my')).toBe('ဒီဇင်ဘာ 2026');
    expect(getMonthDropdownLabel('specific_month', '2026-12', 'en')).toBe('December 2026');
    expect(getMonthDropdownLabel('specific_month', '2026-12', 'my')).not.toBe('အားလုံး');
    expect(getMonthDropdownLabel('specific_month', '2026-12', 'en')).not.toBe('All');
  });

  it('the changelog carries the default-month item as the third entry in both languages', () => {
    const entry = VERSION_HISTORY[0];
    expect(entry.changesMy).toHaveLength(3);
    expect(entry.changesEn).toHaveLength(3);
    expect(entry.changesMy).toEqual(VERSION_JSON.changesMy);
    expect(entry.changesEn).toEqual(VERSION_JSON.changesEn);
    expect(entry.changesMy[2]).toContain('လက်ရှိလ');
    expect(entry.changesMy[2]).toContain('အားလုံး');
    expect(entry.changesEn[2]).toContain('current month');
    expect(entry.changesEn[2]).toContain('All');
  });
});
