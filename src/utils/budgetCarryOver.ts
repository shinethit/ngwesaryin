// [v7.6.64] Budget carry-over — pure date math + limit math.
// A budget's period is monthly (default), weekly (Mon–Sun) or yearly
// (Jan–Dec). When `carryOver` is on, the UNUSED part of the PREVIOUS
// period's limit (previous limit minus previous spend, floored at 0)
// is added to this period's limit. Overspend is NEVER deducted: a
// previous period that went over contributes 0, never a negative
// amount. All dates are local YYYY-MM-DD strings; never UTC parses.

export type BudgetPeriod = 'monthly' | 'weekly' | 'yearly';

export function normalizeBudgetPeriod(value: unknown): BudgetPeriod {
  return value === 'weekly' || value === 'yearly' ? value : 'monthly';
}

export interface BudgetPeriodWindow {
  /** Inclusive start, YYYY-MM-DD. */
  start: string;
  /** Inclusive end, YYYY-MM-DD. */
  end: string;
  /** Inclusive start of the immediately previous period. */
  prevStart: string;
  /** Inclusive end of the immediately previous period. */
  prevEnd: string;
}

function pad(n: number): string {
  return String(n).padStart(2, '0');
}

function fmt(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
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

/**
 * The window for `period` containing `anchor` (a YYYY-MM-DD date),
 * plus the previous period's window. Weekly windows run Mon–Sun:
 * the Monday on or before the anchor through the following Sunday.
 * Yearly windows run Jan 1 – Dec 31. Monthly windows are the
 * anchor's calendar month. An invalid anchor falls back to today.
 */
export function budgetPeriodWindow(
  period: BudgetPeriod,
  anchor: string,
): BudgetPeriodWindow {
  const base = parseLocal(anchor) ?? new Date();
  const y = base.getFullYear();
  const mo = base.getMonth();
  const d = base.getDate();
  if (period === 'weekly') {
    // JS getDay(): 0 = Sunday. Monday offset: (day + 6) % 7.
    const monday = new Date(y, mo, d - ((base.getDay() + 6) % 7));
    const sunday = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + 6);
    const prevMonday = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() - 7);
    const prevSunday = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() - 1);
    return { start: fmt(monday), end: fmt(sunday), prevStart: fmt(prevMonday), prevEnd: fmt(prevSunday) };
  }
  if (period === 'yearly') {
    return {
      start: `${y}-01-01`,
      end: `${y}-12-31`,
      prevStart: `${y - 1}-01-01`,
      prevEnd: `${y - 1}-12-31`,
    };
  }
  const first = new Date(y, mo, 1);
  const last = new Date(y, mo + 1, 0);
  const prevFirst = new Date(y, mo - 1, 1);
  const prevLast = new Date(y, mo, 0);
  return { start: fmt(first), end: fmt(last), prevStart: fmt(prevFirst), prevEnd: fmt(prevLast) };
}

/**
 * The amount carried into this period from the previous one:
 * previous limit minus previous spend, floored at 0 (overspend
 * contributes nothing). 0 when carry-over is off, when either
 * input is not finite, or when the previous limit was 0.
 */
export function carryOverAmount(
  prevLimit: number,
  prevSpent: number,
  carryOver: boolean | undefined,
): number {
  if (!carryOver) return 0;
  if (!Number.isFinite(prevLimit) || !Number.isFinite(prevSpent)) return 0;
  return Math.max(0, prevLimit - prevSpent);
}

/** Effective limit = this period's own limit + carried amount. */
export function effectiveBudgetLimit(
  baseLimit: number,
  prevLimit: number,
  prevSpent: number,
  carryOver: boolean | undefined,
): number {
  return baseLimit + carryOverAmount(prevLimit, prevSpent, carryOver);
}
