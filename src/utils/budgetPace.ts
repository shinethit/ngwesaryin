// [v7.6.95] Budget pace — pure linear-pace math for ONE budget
// period window. The window (start/end) comes from
// budgetPeriodWindow, exactly as BudgetAnalyticsView computes it;
// this helper only turns spent/limit/window/today into the pace
// line the budget card shows. Pace is per budget GROUP (the caller
// passes the group's spent/limit), never per single category.
// Thresholds are stated here and in the UI: "behind" means spent
// more than 10% above the linear expectation for the elapsed days.

export interface BudgetPaceResult {
  status: 'ahead' | 'on-pace' | 'behind' | 'not-started' | 'ended' | 'no-data';
  /** Whole days in the window, inclusive. */
  daysTotal: number;
  /** Whole days elapsed (start..today), inclusive; 0 before start. */
  daysElapsed: number;
  /** Whole days left (today..end), inclusive; 0 after the window ends. */
  daysLeft: number;
  /** Linear expectation for the elapsed days (MMK). */
  expected: number;
  /** Remaining budget (limit - spent), floored at 0. */
  remaining: number;
  /** Remaining per day left (MMK/day); 0 when no days are left. */
  dailyLeft: number;
}

function parseLocal(value: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (!m) return null;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  if (
    d.getFullYear() !== Number(m[1]) ||
    d.getMonth() !== Number(m[2]) - 1 ||
    d.getDate() !== Number(m[3])
  ) {
    return null;
  }
  return d;
}

const DAY_MS = 24 * 60 * 60 * 1000;

export function budgetPace(
  spent: number,
  limit: number,
  start: string,
  end: string,
  today: string,
): BudgetPaceResult {
  const noData: BudgetPaceResult = {
    status: 'no-data',
    daysTotal: 0,
    daysElapsed: 0,
    daysLeft: 0,
    expected: 0,
    remaining: 0,
    dailyLeft: 0,
  };
  const startD = parseLocal(start);
  const endD = parseLocal(end);
  const todayD = parseLocal(today);
  if (!startD || !endD || !todayD || endD < startD) return noData;
  if (!Number.isFinite(spent) || !Number.isFinite(limit)) return noData;
  // A zero limit with zero spend has no pace to show; a zero limit
  // WITH spend is "behind" (there is no allowance to base it on).
  if (limit <= 0 && spent <= 0) return noData;
  const daysTotal = Math.round((endD.getTime() - startD.getTime()) / DAY_MS) + 1;
  const remaining = Math.max(0, limit - spent);
  if (todayD < startD) {
    return {
      ...noData,
      status: 'not-started',
      daysTotal,
      daysLeft: daysTotal,
      remaining,
      dailyLeft: daysTotal > 0 ? remaining / daysTotal : 0,
    };
  }
  if (todayD > endD) {
    return {
      ...noData,
      status: 'ended',
      daysTotal,
      daysElapsed: daysTotal,
      daysLeft: 0,
      expected: limit,
      remaining,
      dailyLeft: 0,
    };
  }
  const daysElapsed = Math.round((todayD.getTime() - startD.getTime()) / DAY_MS) + 1;
  const daysLeft = daysTotal - daysElapsed + 1;
  const expected = limit > 0 ? (limit * daysElapsed) / daysTotal : 0;
  let status: BudgetPaceResult['status'];
  if (limit <= 0) {
    status = spent > 0 ? 'behind' : 'no-data';
  } else if (spent > expected * 1.1) {
    status = 'behind';
  } else if (spent < expected * 0.9) {
    status = 'ahead';
  } else {
    status = 'on-pace';
  }
  if (status === 'no-data') return noData;
  return {
    status,
    daysTotal,
    daysElapsed,
    daysLeft,
    expected,
    remaining,
    dailyLeft: daysLeft > 0 ? remaining / daysLeft : 0,
  };
}

export interface MonthlyBudgetPace {
  expectedPercent: number;
  isAheadOfPace: boolean;
}

/** Return month-to-date budget pacing for the currently selected month. */
export function getMonthlyBudgetPace(
  spent: number,
  limit: number,
  selectedMonth: string,
  today: string,
): MonthlyBudgetPace | null {
  if (limit <= 0 || !Number.isFinite(spent) || !Number.isFinite(limit)) return null;
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(selectedMonth)) return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(today) || selectedMonth !== today.slice(0, 7)) return null;

  const [year, month, day] = today.split('-').map(Number);
  const totalDays = new Date(Date.UTC(year, month, 0)).getUTCDate();
  if (day < 1 || day > totalDays) return null;

  const expectedPercent = (day / totalDays) * 100;
  return {
    expectedPercent,
    isAheadOfPace: (spent / limit) * 100 > expectedPercent,
  };
}
