// [v7.6.67 top-up] Past-month card figures: monthBalance must
// subtract every LATER month's net, not just the scoped month's.
// REGRESSION: the first v7.6.67 formula computed
//   opening = today's balance − scopedNet
// so closing ALWAYS equalled today's balance and a past month's
// opening was off by every later month's net (October showed
// opening 0.88 သိန်း instead of the true 1.00 သိန်း once December
// transactions existed). The fixed formula is
//   opening = today's balance − (scopedNet + laterNet)
//   closing = opening + scopedNet
// where laterNet sums the same wallet-matched, non-transfer
// transactions dated after the scoped month. Transactions dated
// BEFORE the scoped month enter neither sum (already reflected
// in the starting balance); the current month is unchanged
// (laterNet = 0 there).
//
// The repo has no test renderer (vitest node env), so this test
// does two things: (1) it pins the fixed lines in the real
// monthBalance block of TransactionsView.tsx — these pins FAIL
// against the old formula; (2) it verifies the arithmetic through
// the REAL exported helpers (isWalletMatch / convertTxToMMK /
// convertToMMK / isTransferTransaction) on seeded multi-month
// data, asserting the exact opening/closing values, including
// values that DIFFER under the old formula.
//
// [Windows-path rule] No filesystem-path string comparisons in
// this file: the source is read via new URL(..., import.meta.url).
// Path handling must normalise separators first; the unit case
// below pins the normaliser against a backslash path.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import {
  buildWalletMap,
  convertTxToMMK,
  isTransferTransaction,
  isWalletMatch,
} from '../walletBalance';
import { convertToMMK } from '../currency';
import type { Transaction, Wallet } from '../../types';

const TX_SRC = readFileSync(
  new URL('../../components/TransactionsView.tsx', import.meta.url),
  'utf8',
);

function normalizePathSeparators(p: string): string {
  return p.replace(/\\/g, '/');
}

/** The component's monthBalance loop, replicated verbatim in shape
 *  (same helpers, same skip order, same branch structure) so the
 *  arithmetic below is checked against the real conversion and
 *  matching behaviour rather than hand-computed constants alone. */
function computeMonthBalance(
  scopeWallets: Wallet[],
  wallets: Wallet[],
  walletMap: Map<string, Wallet>,
  transactions: Transaction[],
  balanceMonthPrefix: string,
) {
  let opening = 0;
  let inflow = 0;
  let outflow = 0;
  for (const w of scopeWallets) {
    let wIn = 0;
    let wOut = 0;
    let laterIn = 0;
    let laterOut = 0;
    for (const t of transactions) {
      if (!t.date) continue;
      if (!isWalletMatch(w, t.walletId)) continue;
      if (isTransferTransaction(t)) continue;
      const amt = convertTxToMMK(walletMap, wallets, t);
      if (t.date.slice(0, 7) > balanceMonthPrefix) {
        if (t.type === 'income') laterIn += amt;
        else if (t.type === 'expense') laterOut += amt;
      } else if (t.date.startsWith(balanceMonthPrefix)) {
        if (t.type === 'income') wIn += amt;
        else if (t.type === 'expense') wOut += amt;
      }
    }
    const scopedNet = wIn - wOut;
    const laterNet = laterIn - laterOut;
    opening +=
      convertToMMK(Number(w.balance) || 0, w.currency, w.exchangeRate) -
      (scopedNet + laterNet);
    inflow += wIn;
    outflow += wOut;
  }
  const net = inflow - outflow;
  return { opening, inflow, outflow, net, closing: opening + net };
}

const CASH: Wallet = {
  id: 'cash',
  name: 'ငွေသား (လက်ဝယ်)',
  nameEn: 'Cash',
  balance: 100000,
  color: '#16a34a',
  icon: 'wallet',
  currency: 'MMK',
};
const SSMT: Wallet = {
  id: 'ssmt',
  name: 'SSMT',
  nameEn: 'SSMT',
  balance: 50000,
  color: '#2563eb',
  icon: 'wallet',
  currency: 'MMK',
};

function tx(
  id: string,
  date: string,
  type: Transaction['type'],
  amount: number,
  walletId = 'cash',
  extra: Partial<Transaction> = {},
): Transaction {
  return {
    id,
    type,
    amount,
    category: 'misc',
    walletId,
    date,
    createdAt: 0,
    ...extra,
  };
}

// One wallet's true ledger: start 65,000 → Oct +30,000 → 95,000
// → Nov +10,000 → 105,000 → Dec −5,000 → 100,000 (today).
const TRANSACTIONS: Transaction[] = [
  tx('t-sep', '2026-09-10', 'expense', 30000), // before: neither sum
  tx('t-oct-in', '2026-10-05', 'income', 50000),
  tx('t-oct-out', '2026-10-20', 'expense', 20000),
  tx('t-oct-tf', '2026-10-10', 'income', 999999, 'cash', {
    isTransfer: true,
  }), // transfer: excluded
  tx('t-oct-other', '2026-10-15', 'expense', 777, 'ssmt'), // other wallet: excluded
  tx('t-nodate', '', 'income', 888888), // no date: excluded
  tx('t-nov-in', '2026-11-03', 'income', 10000),
  tx('t-dec-out', '2026-12-01', 'expense', 5000),
];

describe('monthBalance past-month opening/closing (v7.6.67 top-up)', () => {
  it('the monthBalance block subtracts later months too (fails on the old formula)', () => {
    const start = TX_SRC.indexOf('const monthBalance = useMemo');
    expect(start).toBeGreaterThan(-1);
    const end = TX_SRC.indexOf(
      '}, [balanceScopeWallets, transactions, balanceMonthPrefix, walletMap, wallets])',
      start,
    );
    expect(end).toBeGreaterThan(start);
    const block = TX_SRC.slice(start, end);
    expect(block).toContain('laterNet');
    expect(block).toContain('t.date.slice(0, 7) > balanceMonthPrefix');
    expect(block).toContain('- (scopedNet + laterNet)');
    expect(block).not.toContain('- (wIn - wOut)');
    // The guards the fix must preserve: wallet matching,
    // transfer exclusion and the shared converter, unchanged.
    expect(block).toContain('isWalletMatch(w, t.walletId)');
    expect(block).toContain('isTransferTransaction(t)');
    expect(block).toContain('convertTxToMMK(walletMap, wallets, t)');
  });

  it('scoped October shows the true 1-Oct opening and 31-Oct closing', () => {
    const wallets = [CASH, SSMT];
    const result = computeMonthBalance(
      [CASH],
      wallets,
      buildWalletMap(wallets),
      TRANSACTIONS,
      '2026-10',
    );
    expect(result).toEqual({
      opening: 65000,
      inflow: 50000,
      outflow: 20000,
      net: 30000,
      closing: 95000,
    });
    // The old formula gave opening 70,000 / closing 100,000 here:
    // these values must differ from it.
    expect(result.opening).not.toBe(70000);
    expect(result.closing).not.toBe(100000);
  });

  it('scoped November chains from the October closing', () => {
    const wallets = [CASH, SSMT];
    const result = computeMonthBalance(
      [CASH],
      wallets,
      buildWalletMap(wallets),
      TRANSACTIONS,
      '2026-11',
    );
    expect(result).toEqual({
      opening: 95000,
      inflow: 10000,
      outflow: 0,
      net: 10000,
      closing: 105000,
    });
  });

  it('the current-month (December) case is unchanged by the fix', () => {
    const wallets = [CASH, SSMT];
    const result = computeMonthBalance(
      [CASH],
      wallets,
      buildWalletMap(wallets),
      TRANSACTIONS,
      '2026-12',
    );
    // No later months: laterNet = 0, so this equals the old
    // formula's result exactly.
    expect(result).toEqual({
      opening: 105000,
      inflow: 0,
      outflow: 5000,
      net: -5000,
      closing: 100000,
    });
  });

  it('a scoped month after the latest transaction shows the current balance', () => {
    const wallets = [CASH, SSMT];
    const result = computeMonthBalance(
      [CASH],
      wallets,
      buildWalletMap(wallets),
      TRANSACTIONS,
      '2027-01',
    );
    expect(result).toEqual({
      opening: 100000,
      inflow: 0,
      outflow: 0,
      net: 0,
      closing: 100000,
    });
  });

  it('path separators are normalised (backslash-path unit case)', () => {
    expect(
      normalizePathSeparators(
        'D:\\Ngwesaryin\\src\\components\\TransactionsView.tsx',
      ),
    ).toBe('D:/Ngwesaryin/src/components/TransactionsView.tsx');
    expect(
      normalizePathSeparators('/home/user/ngwesaryin/src/x.ts'),
    ).toBe('/home/user/ngwesaryin/src/x.ts');
  });
});
