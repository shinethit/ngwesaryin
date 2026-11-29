// [v7.6.64] Budget carry-over: unused amount carries to the next
// period, overspend is never deducted. Weekly = Mon–Sun, yearly =
// Jan–Dec. Pure helper tests + wiring assertions (the components
// have no test renderer in this repo; layout is verified by
// renders).
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import {
  budgetPeriodWindow,
  carryOverAmount,
  effectiveBudgetLimit,
  normalizeBudgetPeriod,
  type BudgetPeriod,
} from '../budgetCarryOver';

const BUDGET_MODAL_SRC = readFileSync(
  new URL('../../components/BudgetModal.tsx', import.meta.url),
  'utf8',
);
const ANALYTICS_SRC = readFileSync(
  new URL('../../components/BudgetAnalyticsView.tsx', import.meta.url),
  'utf8',
);
const SUMMARY_SRC = readFileSync(
  new URL('../../components/CurrentMonthBudgetSummaryCard.tsx', import.meta.url),
  'utf8',
);

describe('normalizeBudgetPeriod', () => {
  it('defaults missing/unknown periods to monthly', () => {
    expect(normalizeBudgetPeriod(undefined)).toBe('monthly');
    expect(normalizeBudgetPeriod('bogus' as BudgetPeriod)).toBe('monthly');
    expect(normalizeBudgetPeriod('weekly')).toBe('weekly');
    expect(normalizeBudgetPeriod('yearly')).toBe('yearly');
  });
});

describe('budgetPeriodWindow', () => {
  it('monthly window is the calendar month', () => {
    const w = budgetPeriodWindow('monthly', '2026-11-15');
    expect({ start: w.start, end: w.end }).toEqual({ start: '2026-11-01', end: '2026-11-30' });
    expect({ start: w.prevStart, end: w.prevEnd }).toEqual({ start: '2026-10-01', end: '2026-10-31' });
  });

  it('weekly window is Monday to Sunday containing the anchor', () => {
    // 2026-11-27 is a Friday; its week is Mon 23 – Sun 29.
    const w = budgetPeriodWindow('weekly', '2026-11-27');
    expect({ start: w.start, end: w.end }).toEqual({ start: '2026-11-23', end: '2026-11-29' });
    expect({ start: w.prevStart, end: w.prevEnd }).toEqual({ start: '2026-11-16', end: '2026-11-22' });
    // A Sunday anchor still belongs to the week ending that Sunday.
    const sun = budgetPeriodWindow('weekly', '2026-11-29');
    expect({ start: sun.start, end: sun.end }).toEqual({ start: '2026-11-23', end: '2026-11-29' });
    // A Monday anchor starts its own week.
    const mon = budgetPeriodWindow('weekly', '2026-11-23');
    expect({ start: mon.start, end: mon.end }).toEqual({ start: '2026-11-23', end: '2026-11-29' });
  });

  it('yearly window is January to December', () => {
    const w = budgetPeriodWindow('yearly', '2026-06-10');
    expect({ start: w.start, end: w.end }).toEqual({ start: '2026-01-01', end: '2026-12-31' });
    expect({ start: w.prevStart, end: w.prevEnd }).toEqual({ start: '2025-01-01', end: '2025-12-31' });
  });

  it('monthly previous window crosses the year boundary', () => {
    const w = budgetPeriodWindow('monthly', '2026-01-20');
    expect({ start: w.prevStart, end: w.prevEnd }).toEqual({ start: '2025-12-01', end: '2025-12-31' });
  });
});

describe('carryOverAmount', () => {
  it('carries only the unused part', () => {
    expect(carryOverAmount(100000, 60000, true)).toBe(40000);
  });

  it('overspend is never deducted', () => {
    expect(carryOverAmount(100000, 150000, true)).toBe(0);
  });

  it('exact spend carries nothing', () => {
    expect(carryOverAmount(100000, 100000, true)).toBe(0);
  });

  it('carry-over off carries nothing', () => {
    expect(carryOverAmount(100000, 60000, false)).toBe(0);
    expect(carryOverAmount(100000, 60000, undefined)).toBe(0);
  });
});

describe('effectiveBudgetLimit', () => {
  it('adds the carried amount to the base limit', () => {
    expect(effectiveBudgetLimit(50000, 100000, 60000, true)).toBe(90000);
  });

  it('overspend in the previous period does not shrink the limit', () => {
    expect(effectiveBudgetLimit(50000, 100000, 150000, true)).toBe(50000);
  });
});

describe('carry-over wiring', () => {
  it('BudgetModal collects period + carry-over and submits them', () => {
    expect(BUDGET_MODAL_SRC).toContain('carryOver');
    expect(BUDGET_MODAL_SRC).toContain("'weekly'");
    expect(BUDGET_MODAL_SRC).toContain("'yearly'");
    expect(BUDGET_MODAL_SRC).toContain('period,');
  });

  it('BudgetAnalyticsView applies carry-over from the previous window', () => {
    expect(ANALYTICS_SRC).toContain('carryOverAmount');
    expect(ANALYTICS_SRC).toContain('budgetPeriodWindow');
    expect(ANALYTICS_SRC).toContain('carriedFromPrevious');
  });

  it('CurrentMonthBudgetSummaryCard agrees with the detail view', () => {
    expect(SUMMARY_SRC).toContain('carryOverAmount');
    expect(SUMMARY_SRC).toContain('figuresForMonth');
  });

  it('CurrentMonthBudgetSummaryCard is period-aware via the same window helper', () => {
    // [v7.6.64 repair] Each budget's window comes from its OWN
    // period through budgetPeriodWindow, with the same anchor as
    // BudgetAnalyticsView (weekly = week containing the last day
    // of the current month; otherwise the 1st of the month), and
    // carry-over reads the previous PERIOD window — not the
    // previous calendar month for weekly/yearly budgets.
    expect(SUMMARY_SRC).toContain('budgetPeriodWindow');
    expect(SUMMARY_SRC).toContain('normalizeBudgetPeriod');
    expect(SUMMARY_SRC).toContain('budgetPeriodWindow(period, anchor)');
    expect(SUMMARY_SRC).toContain('windowTransactions(window.start, window.end)');
    expect(SUMMARY_SRC).toContain('windowTransactions(window.prevStart, window.prevEnd)');
    expect(SUMMARY_SRC).toContain('getLocalDateString(lastDayOfMonth)');
    expect(SUMMARY_SRC).not.toContain('prevMonthTransactionsAll');
    expect(SUMMARY_SRC).not.toContain('monthTransactionsAll');
  });

  it('BudgetAnalyticsView labels each card with its period', () => {
    // [v7.6.64 repair] A weekly limit must never read as monthly:
    // every budget card carries its period badge, in the same
    // words BudgetModal uses.
    expect(ANALYTICS_SRC).toContain('periodLabel');
    expect(ANALYTICS_SRC).toContain('အပတ်စဉ်');
    expect(ANALYTICS_SRC).toContain('နှစ်စဉ်');
    expect(ANALYTICS_SRC).toContain('လစဉ်');
    expect(ANALYTICS_SRC).toContain("'Weekly'");
    expect(ANALYTICS_SRC).toContain("'Yearly'");
    expect(ANALYTICS_SRC).toContain("'Monthly'");
    // The weekly anchor is unchanged: last day of the selected month.
    expect(ANALYTICS_SRC).toContain('getLocalDateString(lastDayOfMonth)');
  });
});
