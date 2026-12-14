import type { Debt, DebtType } from '../types';

export function normalizeDebtType(raw: unknown): DebtType {
  const value = String(raw ?? '').trim().toLowerCase();
  if (value === 'lent' || value === 'receivable') return 'receivable';
  return 'payable';
}

export function normalizeDebtStatus(raw: unknown): 'active' | 'settled' {
  const value = String(raw ?? '').trim().toLowerCase();
  if (value === 'settled') return 'settled';
  return 'active';
}

export function normalizeDebtRecord<T extends Record<string, any>>(raw: T): Debt {
  const repayments = Array.isArray(raw?.repayments) ? raw.repayments : [];
  return {
    ...(raw as unknown as Debt),
    type: normalizeDebtType(raw?.type),
    status: normalizeDebtStatus(raw?.status),
    totalAmount: Number(raw?.totalAmount || 0),
    paidAmount: Number(raw?.paidAmount || 0),
    repayments,
  };
}

/**
 * Payload for POST /domains/debts. The deployed backend historically
 * only accepted the DB enum ('lent' | 'borrowed') and silently stored
 * anything else as 'borrowed' — a client 'receivable' flipped to
 * Payable after reload. Sending the DB enum works on both old and
 * current servers (current mapping accepts lent/borrowed too).
 */
export function toPgDebtPayload<T extends Record<string, any>>(debt: T): T {
  return {
    ...debt,
    type: normalizeDebtType(debt?.type) === 'receivable' ? 'lent' : 'borrowed',
    status: normalizeDebtStatus(debt?.status) === 'settled' ? 'settled' : 'pending',
  };
}

export function normalizeDebtList(list: ReadonlyArray<any> | null | undefined): Debt[] {
  if (!Array.isArray(list)) return [];
  return list
    .filter((d) => d && typeof d === 'object' && d.id)
    .map((d) => normalizeDebtRecord(d));
}
