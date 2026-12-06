// [v7.6.73] Reconcile modal: ONE path. The mode selection is
// gone, the note input is unconditional, the submit calls
// onReconcile with the balance, note and date, and the "From Records"
// autofill excludes reconcile lines (S-12). The handler's
// zero-record parameter is gone everywhere. Sources are read via
// new URL(..., import.meta.url): NO path comparisons, so no Windows
// separator risk.
// [v7.6.84] The onReconcile callback gained a fourth, optional
// argument (the local adjustment date); the pins below roll to
// the four-argument contract. Nothing else in this file changes.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { isReconcileTransaction } from '../financialHealth';
import { isWalletMatch } from '../walletBalance';
import type { Transaction, Wallet } from '../../types';

const MODAL_SRC = readFileSync(
  new URL('../../components/ReconcileBalanceModal.tsx', import.meta.url),
  'utf8',
).replace(/\r\n/g, '\n');
const HANDLER_SRC = readFileSync(
  new URL('../../hooks/useWalletHandlers.ts', import.meta.url),
  'utf8',
).replace(/\r\n/g, '\n');
const APP_SRC = readFileSync(new URL('../../App.tsx', import.meta.url), 'utf8').replace(/\r\n/g, '\n');

describe('single reconcile path (v7.6.73)', () => {
  it('has no mode state, no mode options, and no recordTransaction parameter', () => {
    expect(MODAL_SRC).not.toContain('recordTx');
    expect(MODAL_SRC).not.toContain('recordTransaction');
    expect(MODAL_SRC).not.toContain('Direct Balance Set');
    expect(MODAL_SRC).not.toContain('Record Transaction');
    expect(MODAL_SRC).not.toContain('Reconcile Mode Selection');
    expect(HANDLER_SRC).not.toContain('recordTransaction: boolean');
  });

  it('declares the four-argument onReconcile type (date optional)', () => {
    expect(MODAL_SRC).toContain('onReconcile: (\n    walletId: string,\n    actualBalance: number,\n    note?: string,\n    date?: string\n  ) => void;');
  });

  it('submits with the balance, note and picked date', () => {
    expect(MODAL_SRC).toContain('onReconcile(selectedWalletId, actualBalance, note.trim() || undefined, pickedDate);');
  });

  it('renders the note input unconditionally with the same markup', () => {
    expect(MODAL_SRC).toContain('e.g. Cash count reconcile');
    expect(MODAL_SRC).toContain('ဥပမာ - မေ့ကျန်ခဲ့သော ကော်ဖီဖိုး ညှိခြင်း');
    expect(MODAL_SRC).toContain('Adjustment Note:');
    expect(MODAL_SRC).toContain('bg-indigo-50/70 border border-indigo-200 rounded-xl space-y-2 animate-fadeIn');
  });

  it('excludes reconcile lines from the From Records autofill (S-12)', () => {
    expect(MODAL_SRC).toContain('if (isReconcileTransaction(t)) return sum;');
    expect(MODAL_SRC).toContain("import { isReconcileTransaction } from '../utils/financialHealth'");
  });

  it('App passes the handler directly with no adapter', () => {
    expect(APP_SRC).toContain('onReconcile={handleReconcileBalance}');
  });

  it('the autofill identity excludes reconcile lines (mirror of the memo)', () => {
    const wallet = { id: 'w1', initialBalance: 100000 } as unknown as Wallet;
    const txs = [
      { id: 'a', type: 'income', amount: 50000, walletId: 'w1' },
      { id: 'b', type: 'expense', amount: 20000, walletId: 'w1' },
      { id: 'c', type: 'income', amount: 30000, walletId: 'w1', category: 'cat_reconcile' },
      { id: 'd', type: 'expense', amount: 10000, walletId: 'w1', category: 'cat_reconcile' },
    ] as Transaction[];
    const openingBalance = Number(wallet.initialBalance) || 0;
    const result = txs
      .filter((t) => isWalletMatch(wallet, t.walletId))
      .reduce((sum, t) => {
        if (isReconcileTransaction(t)) return sum;
        if (t.type === 'income') return sum + (Number(t.amount) || 0);
        if (t.type === 'expense') return sum - (Number(t.amount) || 0);
        return sum;
      }, openingBalance);
    expect(result).toBe(130000);
  });
});
