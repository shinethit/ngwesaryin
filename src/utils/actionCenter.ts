// [v7.7.4] WiseFlow #6 — Action Center: at most THREE calm,
// suggested next steps. The user chooses; nothing runs
// automatically, nothing is sent anywhere. Pace semantics follow
// the pinned split: budget-pace facts are today-anchored (the
// caller passes today-window figures), never the selected month.

export type ActionKind =
  | 'bill-overdue'
  | 'bill-due-soon'
  | 'bill-leak'
  | 'budget-over-pace'
  | 'safe-negative'
  | 'no-budget'
  | 'buffer-low'
  | 'all-calm';

export interface ActionFacts {
  /** Most overdue bill (daysUntil < 0), if any. */
  overdueBillName: string | null;
  overdueDays: number;
  /** Soonest bill due within 7 days (not overdue), if any. */
  dueSoonBillName: string | null;
  dueSoonDays: number;
  /** First leak-flagged bill name, if any. */
  leakBillName: string | null;
  /** Today-anchored budget that is behind pace, if any. */
  overPaceBudgetName: string | null;
  /** Safe-to-spend (today-anchored) below zero. */
  safeNegative: boolean;
  budgetCount: number;
  periodExpense: number;
  /** Resilience buffer pillar score, null when excluded/no data. */
  bufferScore: number | null;
  hasOpenPot: boolean;
}

export interface SuggestedAction {
  kind: ActionKind;
  name: string | null;
  days: number;
}

/** Priority order is fixed and disclosed in the UI order:
 *  overdue bill → safe-negative → due-soon bill → leak →
 *  over-pace budget → no budget → low buffer. Max 3. When nothing
 *  applies, one calm "all calm" line (never a fake task). */
export function buildActions(f: ActionFacts): SuggestedAction[] {
  const out: SuggestedAction[] = [];
  if (f.overdueBillName) {
    out.push({ kind: 'bill-overdue', name: f.overdueBillName, days: Math.abs(f.overdueDays) });
  }
  if (f.safeNegative) out.push({ kind: 'safe-negative', name: null, days: 0 });
  if (f.dueSoonBillName) {
    out.push({ kind: 'bill-due-soon', name: f.dueSoonBillName, days: f.dueSoonDays });
  }
  if (f.leakBillName) out.push({ kind: 'bill-leak', name: f.leakBillName, days: 0 });
  if (f.overPaceBudgetName) {
    out.push({ kind: 'budget-over-pace', name: f.overPaceBudgetName, days: 0 });
  }
  if (f.budgetCount === 0 && f.periodExpense > 0) {
    out.push({ kind: 'no-budget', name: null, days: 0 });
  }
  if (f.bufferScore !== null && f.bufferScore < 50 && f.hasOpenPot) {
    out.push({ kind: 'buffer-low', name: null, days: 0 });
  }
  if (out.length === 0) return [{ kind: 'all-calm', name: null, days: 0 }];
  return out.slice(0, 3);
}
