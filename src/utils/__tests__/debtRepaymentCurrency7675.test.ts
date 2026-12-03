// [v7.6.75 4-F7] Cross-currency repayment: the wallet leg must be
// converted to the wallet's currency; the repayment record and
// paidAmount stay in the debt's currency. No rate is invented —
// the helper pivots through MMK with convertToMMK /
// getCurrencyInfo (src/utils/currency.ts) and the wallets' pinned
// exchangeRate values. Same-currency amounts return byte-identical.
// The hook module needs browser-adjacent imports mocked in the
// node env. Wiring (record/edit/settlement legs use the helper;
// records keep the debt-currency amount) is pinned by source
// reads. NO path comparisons: sources are read via new URL.
import { describe, it, expect, vi } from 'vitest';
import { readFileSync } from 'node:fs';

vi.mock('../../utils/storage', () => ({ safeSetItem: () => {} }));
vi.mock('firebase/firestore', () => ({ doc: () => ({}) }));
vi.mock('../../lib/firebase', () => ({
  db: {},
  safeSetDoc: async () => true,
  safeDeleteDoc: async () => true,
  isQuotaExhausted: () => false,
}));
vi.mock('../../lib/syncQueue', () => ({ syncQueue: { enqueueSharedWalletTx: () => {}, enqueueSharedWalletTxDelete: () => {} } }));
vi.mock('../../lib/sharedWalletService', () => ({
  getSharedWalletDocId: () => '',
  saveSharedWalletTransaction: async () => false,
  deleteSharedWalletTransaction: async () => false,
  recomputeSharedWalletBalance: async () => false,
}));
vi.mock('../../utils/deletedMarkers', () => ({ markTxDeleted: () => {} }));

import { convertDebtAmountToWalletAmount } from '../../hooks/useDebtHandlers';

describe('convertDebtAmountToWalletAmount (v7.6.75 4-F7)', () => {
  it('same currency returns the amount byte-identical', () => {
    expect(convertDebtAmountToWalletAmount(12345.67, 'USD', 4500, 'USD', 4500)).toBe(12345.67);
    expect(convertDebtAmountToWalletAmount(100000, 'MMK', undefined, 'MMK', undefined)).toBe(100000);
    expect(convertDebtAmountToWalletAmount(50000, 'mmk', undefined, 'MMK', undefined)).toBe(50000);
  });

  it('MMK debt into a USD wallet divides by the wallet rate', () => {
    // 450,000 MMK at 4,500 MMK/USD = $100.
    expect(convertDebtAmountToWalletAmount(450000, 'MMK', undefined, 'USD', 4500)).toBe(100);
    // Non-round result rounds to 2dp: 100,000 / 4,500 = 22.222… → 22.22.
    expect(convertDebtAmountToWalletAmount(100000, 'MMK', undefined, 'USD', 4500)).toBe(22.22);
  });

  it('USD debt into an MMK wallet multiplies by the debt rate', () => {
    expect(convertDebtAmountToWalletAmount(100, 'USD', 4500, 'MMK', undefined)).toBe(450000);
  });

  it('cross-currency pairs pivot through MMK with each leg rate', () => {
    // 130 THB at 130 MMK/THB = 16,900 MMK; at 4,500 MMK/USD = 3.76 USD (rounded).
    expect(convertDebtAmountToWalletAmount(130, 'THB', 130, 'USD', 4500)).toBe(3.76);
    // EUR debt (4,900) into a THB wallet (130): 100 EUR = 490,000 MMK = 3,769.23 THB.
    expect(convertDebtAmountToWalletAmount(100, 'EUR', 4900, 'THB', 130)).toBe(3769.23);
  });

  it('zero-decimal targets round to whole units', () => {
    // 10 USD at 4,500 = 45,000 MMK; at 30 MMK/JPY = 1,500 JPY.
    expect(convertDebtAmountToWalletAmount(10, 'USD', 4500, 'JPY', 30)).toBe(1500);
    // 100 USD = 450,000 MMK; at 3.3 MMK/KRW = 136,363.63… → 136,364 KRW.
    expect(convertDebtAmountToWalletAmount(100, 'USD', 4500, 'KRW', 3.3)).toBe(136364);
  });

  it('an unpinned wallet rate falls back to the currency default rate', () => {
    // USD default rate in currency.ts is 4,500: 90,000 MMK → $20.
    expect(convertDebtAmountToWalletAmount(90000, 'MMK', undefined, 'USD', undefined)).toBe(20);
  });

  it('the handlers convert the wallet legs and keep the records in debt currency', () => {
    const src = readFileSync(new URL('../../hooks/useDebtHandlers.ts', import.meta.url), 'utf8');
    // All three wallet legs convert: record, edit, auto-settle.
    expect(src).toContain('amount: walletLegAmount(targetDebt, finalAmount, walletId)');
    expect(src).toContain('amount: walletLegAmount(targetDebtForEdit, amount, walletId)');
    expect(src).toContain('amount: walletLegAmount(targetDebt, remaining, targetDebt.walletId)');
    // The repayment records keep the debt-currency amounts.
    expect(src).toContain('amount: finalAmount, // [v6.9-phase2a-v2] cap-aware');
    expect(src).toContain('r.id === repaymentId ? { ...r, amount, date, walletId, note } : r');
  });

  it('the modal note distinguishes the record currency from the wallet leg', () => {
    const src = readFileSync(new URL('../../components/RepaymentModal.tsx', import.meta.url), 'utf8');
    expect(src).toContain('the wallet entry is converted');
    expect(src).toContain('ပိုက်ဆံအိတ်ထဲဝင်ငွေကိုမူ ထို ပိုက်ဆံအိတ်၏ ငွေကြေးဖြင့် ပြောင်းလဲ');
    expect(src).not.toContain('ဤငွေပေးချေမှုကို အကြွေး၏ ငွေကြေး');
  });
});
