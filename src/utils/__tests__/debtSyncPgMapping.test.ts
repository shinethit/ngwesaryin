import { describe, expect, it } from 'vitest';
import {
  computeDebtPaidFromRepayments,
  normalizeDebtStatusForClient,
  normalizeDebtStatusForDb,
  normalizeDebtTypeForClient,
  normalizeDebtTypeForDb,
} from '../../../server/src/routes/debtMapping';
import { normalizeDebtList, normalizeDebtRecord, toPgDebtPayload } from '../debtNormalize';

describe('Debt sync Postgres/Client mapping (TDD)', () => {
  it('maps client receivable/payable and legacy lent/borrowed consistently for DB storage', () => {
    expect(normalizeDebtTypeForDb('receivable')).toBe('lent');
    expect(normalizeDebtTypeForDb('lent')).toBe('lent');
    expect(normalizeDebtTypeForDb('payable')).toBe('borrowed');
    expect(normalizeDebtTypeForDb('borrowed')).toBe('borrowed');
    expect(normalizeDebtTypeForDb(' RECEIVABLE ')).toBe('lent');
    expect(normalizeDebtTypeForDb(undefined)).toBe('borrowed');
  });

  it('maps DB lent/borrowed back to client receivable/payable without losing direction on reload', () => {
    expect(normalizeDebtTypeForClient('lent')).toBe('receivable');
    expect(normalizeDebtTypeForClient('receivable')).toBe('receivable');
    expect(normalizeDebtTypeForClient('borrowed')).toBe('payable');
    expect(normalizeDebtTypeForClient('payable')).toBe('payable');
    expect(normalizeDebtTypeForClient(undefined)).toBe('payable');
  });

  it('maps active/pending/settled bidirectionally between DB and client', () => {
    expect(normalizeDebtStatusForDb('active')).toBe('pending');
    expect(normalizeDebtStatusForDb('pending')).toBe('pending');
    expect(normalizeDebtStatusForDb('settled')).toBe('settled');

    expect(normalizeDebtStatusForClient('pending')).toBe('active');
    expect(normalizeDebtStatusForClient('active')).toBe('active');
    expect(normalizeDebtStatusForClient('settled')).toBe('settled');
  });

  it('recomputes paidAmount idempotently from active repayments without double-counting', () => {
    // Reproduces reported bug: 40,000 partial payment on 100,000 debt must equal 40,000 (40%), not 80,000
    const partial = computeDebtPaidFromRepayments(100000, [
      { amount: 40000, deletedAt: null },
    ]);
    expect(partial.paidAmount).toBe(40000);
    expect(partial.dbStatus).toBe('pending');
    expect(partial.clientStatus).toBe('active');

    // Editing or deleting repayments ignores soft-deleted entries and updates sum cleanly
    const afterDelete = computeDebtPaidFromRepayments(100000, [
      { amount: 40000, deletedAt: '2026-12-14T00:00:00Z' },
    ]);
    expect(afterDelete.paidAmount).toBe(0);
    expect(afterDelete.dbStatus).toBe('pending');
    expect(afterDelete.clientStatus).toBe('active');

    // Settled threshold at full amount (tolerance 0.0001)
    const settled = computeDebtPaidFromRepayments(100000, [
      { amount: 40000, deletedAt: null },
      { amount: 60000, deletedAt: null },
    ]);
    expect(settled.paidAmount).toBe(100000);
    expect(settled.dbStatus).toBe('settled');
    expect(settled.clientStatus).toBe('settled');
  });

  it('round-trips receivable through the wire payload even on a legacy lent/borrowed-only server', () => {
    // Regression: deployed backend stored body.type==='lent' ? 'lent'
    // : 'borrowed', so a client 'receivable' became Payable on reload.
    const wire = toPgDebtPayload({ id: 'd1', type: 'receivable', status: 'active', totalAmount: 123000 });
    expect(wire.type).toBe('lent');
    expect(wire.status).toBe('pending');
    // Legacy server stores wire.type verbatim; hydration maps back.
    expect(normalizeDebtRecord({ ...wire }).type).toBe('receivable');
    expect(normalizeDebtRecord({ ...wire }).status).toBe('active');
    // Current server mapping also accepts the wire enum.
    expect(normalizeDebtTypeForDb(wire.type)).toBe('lent');

    const wirePayable = toPgDebtPayload({ id: 'd2', type: 'payable', status: 'settled' });
    expect(wirePayable.type).toBe('borrowed');
    expect(wirePayable.status).toBe('settled');
    expect(normalizeDebtRecord({ ...wirePayable }).type).toBe('payable');
  });

  it('heals cached legacy borrowed/pending client debt records during hydration', () => {
    const healedReceivable = normalizeDebtRecord({
      id: 'debt_1',
      type: 'lent',
      personName: 'Aung Aung',
      totalAmount: 100000,
      paidAmount: 40000,
      currency: 'MMK',
      startDate: '2026-12-14',
      status: 'pending',
    } as any);

    expect(healedReceivable.type).toBe('receivable');
    expect(healedReceivable.status).toBe('active');
    expect(healedReceivable.repayments).toEqual([]);

    const list = normalizeDebtList([
      healedReceivable,
      {
        id: 'debt_2',
        type: 'borrowed',
        personName: 'Mya Mya',
        totalAmount: 50000,
        paidAmount: 50000,
        currency: 'MMK',
        startDate: '2026-12-14',
        status: 'settled',
        repayments: [{ id: 'rep_1', amount: 50000, date: '2026-12-14' }],
      } as any,
    ]);

    expect(list.map((d) => [d.type, d.status])).toEqual([
      ['receivable', 'active'],
      ['payable', 'settled'],
    ]);
  });
});
