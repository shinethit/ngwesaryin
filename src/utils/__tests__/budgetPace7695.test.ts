// [v7.6.95] Budget pace: linear pace against TODAY in the
// budget's own window, per GROUP (the caller passes group totals).
import { describe, expect, it } from 'vitest';
import { budgetPace } from '../budgetPace';

describe('budgetPace (v7.6.95)', () => {
  it('is on pace at the linear expectation mid-window', () => {
    // 30-day month, day 15 elapsed, half the limit spent.
    const r = budgetPace(50000, 100000, '2026-12-01', '2026-12-30', '2026-12-15');
    expect(r.status).toBe('on-pace');
    expect(r.daysTotal).toBe(30);
    expect(r.daysElapsed).toBe(15);
    expect(r.daysLeft).toBe(16);
    expect(r.expected).toBe(50000);
    expect(r.remaining).toBe(50000);
    expect(r.dailyLeft).toBeCloseTo(50000 / 16);
  });
  it('is behind when spent is more than 10% above expectation', () => {
    const r = budgetPace(60000, 100000, '2026-12-01', '2026-12-30', '2026-12-15');
    expect(r.status).toBe('behind');
  });
  it('is ahead when spent is more than 10% below expectation', () => {
    const r = budgetPace(40000, 100000, '2026-12-01', '2026-12-30', '2026-12-15');
    expect(r.status).toBe('ahead');
  });
  it('stays on pace inside the 10% band', () => {
    expect(budgetPace(52000, 100000, '2026-12-01', '2026-12-30', '2026-12-15').status).toBe('on-pace');
    expect(budgetPace(48000, 100000, '2026-12-01', '2026-12-30', '2026-12-15').status).toBe('on-pace');
  });
  it('reports an ended window as final, with no days left', () => {
    const r = budgetPace(90000, 100000, '2026-11-01', '2026-11-30', '2026-12-11');
    expect(r.status).toBe('ended');
    expect(r.daysLeft).toBe(0);
    expect(r.dailyLeft).toBe(0);
    expect(r.remaining).toBe(10000);
  });
  it('reports a future window as not started', () => {
    const r = budgetPace(0, 100000, '2027-01-01', '2027-01-31', '2026-12-11');
    expect(r.status).toBe('not-started');
    expect(r.daysLeft).toBe(31);
  });
  it('has no pace for a zero limit with zero spend', () => {
    expect(budgetPace(0, 0, '2026-12-01', '2026-12-31', '2026-12-11').status).toBe('no-data');
  });
  it('is behind for spend against a zero limit', () => {
    expect(budgetPace(5000, 0, '2026-12-01', '2026-12-31', '2026-12-11').status).toBe('behind');
  });
  it('floors remaining at zero when over the limit', () => {
    const r = budgetPace(120000, 100000, '2026-12-01', '2026-12-31', '2026-12-11');
    expect(r.remaining).toBe(0);
    expect(r.dailyLeft).toBe(0);
  });
  it('returns no-data for invalid dates', () => {
    expect(budgetPace(100, 1000, 'not-a-date', '2026-12-31', '2026-12-11').status).toBe('no-data');
    expect(budgetPace(100, 1000, '2026-12-31', '2026-12-01', '2026-12-11').status).toBe('no-data');
  });
  it('handles the single-day window', () => {
    const r = budgetPace(3000, 10000, '2026-12-11', '2026-12-11', '2026-12-11');
    expect(r.status).toBe('ahead');
    expect(r.daysTotal).toBe(1);
    expect(r.daysLeft).toBe(1);
    expect(r.dailyLeft).toBe(7000);
  });
  it('handles a weekly window', () => {
    const r = budgetPace(20000, 70000, '2026-12-07', '2026-12-13', '2026-12-10');
    expect(r.daysTotal).toBe(7);
    expect(r.daysElapsed).toBe(4);
    expect(r.expected).toBe(40000);
    expect(r.status).toBe('ahead');
  });
});
