// [v7.6.99] Debt direction colours — one resolution point for the
// receivable/payable pair (parent Q6: helper, no new CHART_SEGMENT_COLORS
// slot). Receivable = yellow (its own identity, never income-green);
// payable = rose (money-out family). Every debt surface also carries
// direction words + arrow icons, because gold and yellow are adjacent
// hues and no direction is ever encoded by colour alone.
export type DebtDirection = 'receivable' | 'payable';

export function debtDirectionFill(direction: DebtDirection): string {
  return direction === 'receivable' ? 'bg-yellow-700' : 'bg-rose-700';
}

export function debtDirectionBar(direction: DebtDirection): string {
  return direction === 'receivable' ? 'bg-yellow-500' : 'bg-rose-500';
}

export function debtDirectionText(direction: DebtDirection): string {
  return direction === 'receivable' ? 'text-yellow-700' : 'text-rose-700';
}

export function debtDirectionHeading(direction: DebtDirection): string {
  return direction === 'receivable' ? 'text-yellow-800' : 'text-rose-800';
}

export function debtDirectionChip(direction: DebtDirection): string {
  return direction === 'receivable'
    ? 'bg-yellow-100 text-yellow-800'
    : 'bg-rose-100 text-rose-800';
}

export function debtDirectionIconChip(direction: DebtDirection): string {
  return direction === 'receivable'
    ? 'bg-yellow-50 text-yellow-700 border border-yellow-100'
    : 'bg-rose-50 text-rose-700 border border-rose-100';
}

export function debtDirectionBorder(direction: DebtDirection): string {
  return direction === 'receivable'
    ? 'border-yellow-200/80 hover:border-yellow-300'
    : 'border-rose-200/80 hover:border-rose-300';
}

export function debtDirectionChartHex(direction: DebtDirection): string {
  return direction === 'receivable' ? '#CA8A04' : '#BE123C';
}
