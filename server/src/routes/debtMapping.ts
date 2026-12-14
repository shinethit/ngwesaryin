export type DbDebtType = 'lent' | 'borrowed';
export type ClientDebtType = 'receivable' | 'payable';
export type DbDebtStatus = 'pending' | 'settled' | 'deleted';
export type ClientDebtStatus = 'active' | 'settled';

export function normalizeDebtTypeForDb(raw: unknown): DbDebtType {
  const value = String(raw ?? '').trim().toLowerCase();
  if (value === 'lent' || value === 'receivable') return 'lent';
  return 'borrowed';
}

export function normalizeDebtTypeForClient(raw: unknown): ClientDebtType {
  const value = String(raw ?? '').trim().toLowerCase();
  if (value === 'lent' || value === 'receivable') return 'receivable';
  return 'payable';
}

export function normalizeDebtStatusForDb(raw: unknown): DbDebtStatus {
  const value = String(raw ?? '').trim().toLowerCase();
  if (value === 'settled') return 'settled';
  if (value === 'deleted') return 'deleted';
  return 'pending';
}

export function normalizeDebtStatusForClient(raw: unknown): ClientDebtStatus {
  const value = String(raw ?? '').trim().toLowerCase();
  if (value === 'settled') return 'settled';
  return 'active';
}

export function computeDebtPaidFromRepayments(
  totalAmount: number,
  repayments: ReadonlyArray<{ amount: unknown; deletedAt?: unknown }>,
): {
  paidAmount: number;
  dbStatus: 'pending' | 'settled';
  clientStatus: ClientDebtStatus;
} {
  let sum = 0;
  for (const rep of repayments) {
    if (rep.deletedAt !== undefined && rep.deletedAt !== null) continue;
    const amt = Number(rep.amount || 0);
    if (Number.isFinite(amt) && amt > 0) {
      sum += amt;
    }
  }
  const paidAmount = Math.round(sum * 10000) / 10000;
  const total = Number.isFinite(Number(totalAmount)) ? Number(totalAmount) : 0;
  const isSettled = total > 0 && paidAmount >= total - 0.0001;
  return {
    paidAmount,
    dbStatus: isSettled ? 'settled' : 'pending',
    clientStatus: isSettled ? 'settled' : 'active',
  };
}
