// [v7.6.73] Reconcile redesign, Design A (absorb): EVERY reconcile
// writes ONE visible cat_reconcile line AND absorbs via
// initialBalance += difference. Balances stay byte-identical to
// today; the line is excluded from every total. Handler contract
// via source pins + balance identity via calculateWalletLiveBalance
// + S-01 recompute behaviour via mocked Firestore reads. Sources
// are read via new URL(..., import.meta.url): NO path comparisons,
// so no Windows separator risk.
// [v7.6.84] The reconcile signature gained the optional date
// argument; the signature pin below rolls to four arguments.
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { calculateWalletLiveBalance } from '../walletBalance';
import { isReconcileTransaction } from '../financialHealth';
import type { Transaction, Wallet } from '../../types';

// Mocked Firestore surface for the S-01 recompute behaviour test.
// Only the modules sharedWalletService reads at runtime are stubbed;
// the source-pin tests above do not import firebase at all.
const swMocks = vi.hoisted(() => ({
  getDoc: vi.fn(),
  getDocs: vi.fn(),
  safeSetDoc: vi.fn(),
  txDocs: [] as Array<Record<string, unknown>>,
}));
vi.mock('firebase/firestore', () => ({
  collection: vi.fn(() => ({})),
  doc: vi.fn(() => ({})),
  getDoc: (...a: unknown[]) => swMocks.getDoc(...a),
  getDocs: (...a: unknown[]) => swMocks.getDocs(...a),
  onSnapshot: vi.fn(() => () => {}),
  writeBatch: vi.fn(() => ({ set: vi.fn(), update: vi.fn(), delete: vi.fn(), commit: vi.fn() })),
  updateDoc: vi.fn(),
  FieldPath: vi.fn(),
}));
vi.mock('../../lib/firebase', () => ({
  db: {},
  auth: { currentUser: null },
  handleFirestoreError: vi.fn(),
  OperationType: {},
  cleanForFirestore: (x: unknown) => x,
  safeSetDoc: (...a: unknown[]) => swMocks.safeSetDoc(...a),
  safeDeleteDoc: vi.fn(),
  safeUpdateDoc: vi.fn(),
  isQuotaExhausted: vi.fn(() => false),
}));
vi.mock('../../lib/sharedWalletRefs', () => ({
  writeSharedWalletRef: vi.fn(),
  deleteSharedWalletRef: vi.fn(),
  deleteRefsForWallet: vi.fn(),
  subscribeMyRefs: vi.fn(() => () => {}),
}));
import { recomputeSharedWalletBalance } from '../../lib/sharedWalletService';

const HANDLER_SRC = readFileSync(
  new URL('../../hooks/useWalletHandlers.ts', import.meta.url),
  'utf8',
).replace(/\r\n/g, '\n');
// The reconcile handler alone: the file holds many handlers, so
// absence pins (no updater writes, no writeBatch) must be scoped
// here — the words appear in other handlers and in this handler's
// own explanatory comments.
const HANDLER_SLICE = HANDLER_SRC.slice(
  HANDLER_SRC.indexOf('const handleReconcileBalance'),
  HANDLER_SRC.indexOf('// [v7.5.56] Ownership transfer'),
);
const SERVICE_SRC = readFileSync(
  new URL('../../lib/sharedWalletService.ts', import.meta.url),
  'utf8',
).replace(/\r\n/g, '\n');

function tx(over: Partial<Transaction> & { id: string }): Transaction {
  return {
    type: 'expense',
    amount: 0,
    category: 'cat_food',
    walletId: 'w1',
    date: '2026-12-01',
    createdAt: 1,
    ...over,
  } as Transaction;
}

function wallet(over: Partial<Wallet> & { id: string }): Wallet {
  return {
    name: 'Cash',
    balance: 0,
    initialBalance: 0,
    currency: 'MMK',
    ...over,
  } as unknown as Wallet;
}

describe('isReconcileTransaction predicate (v7.6.73)', () => {
  it('reads the primary category only', () => {
    expect(isReconcileTransaction(tx({ id: 'a', category: 'cat_reconcile' }))).toBe(true);
    expect(isReconcileTransaction(tx({ id: 'b', category: 'cat_food', note: '[စာရင်းညှိ] something' }))).toBe(false);
    expect(isReconcileTransaction(tx({ id: 'c', category: '' }))).toBe(false);
    expect(isReconcileTransaction({ category: null } as any)).toBe(false);
  });
});

describe('balance identity: absorb + excluded line (v7.6.73)', () => {
  it('absorbed initialBalance + excluded line returns the actual balance', () => {
    const w = wallet({ id: 'w1', initialBalance: 130000, balance: 160000 });
    const txs = [
      tx({ id: 'ord-in', type: 'income', amount: 50000, category: 'cat_salary' }),
      tx({ id: 'ord-ex', type: 'expense', amount: 20000, category: 'cat_food' }),
      tx({ id: 'rec', type: 'income', amount: 30000, category: 'cat_reconcile' }),
    ];
    expect(calculateWalletLiveBalance(w, txs)).toBe(160000);
  });

  it('a lone reconcile line moves the live balance by 0', () => {
    const w = wallet({ id: 'w1', initialBalance: 100000, balance: 100000 });
    expect(
      calculateWalletLiveBalance(w, [tx({ id: 'rec', type: 'income', amount: 30000, category: 'cat_reconcile' })]),
    ).toBe(100000);
  });

  it('a deficit absorb + excluded deficit line returns the actual balance', () => {
    const w = wallet({ id: 'w1', initialBalance: 70000, balance: 60000 });
    const txs = [
      tx({ id: 'ord-ex', type: 'expense', amount: 10000, category: 'cat_food' }),
      tx({ id: 'rec', type: 'expense', amount: 30000, category: 'cat_reconcile' }),
    ];
    expect(calculateWalletLiveBalance(w, txs)).toBe(60000);
  });
});

describe('handleReconcileBalance contract (v7.6.73)', () => {
  it('drops the recordTransaction parameter: the signature takes wallet, balance, note and optional date', () => {
    expect(HANDLER_SLICE).toContain(
      'const handleReconcileBalance = async (\n    walletId: string,\n    actualBalance: number,\n    note?: string,\n    date?: string\n  ): Promise<boolean> => {',
    );
    expect(HANDLER_SLICE).not.toContain('recordTransaction: boolean');
  });

  it('returns early at zero difference, before the limit check', () => {
    expect(HANDLER_SRC).toContain('if (difference === 0) return true;');
    expect(HANDLER_SRC.indexOf('if (difference === 0) return true;')).toBeLessThan(
      HANDLER_SRC.indexOf('checkRollingLimitForAutoTx(1, targetWallet)'),
    );
  });

  it('checks shared permission before the limit check and before any write', () => {
    const permIdx = HANDLER_SRC.indexOf('mayWriteShared');
    expect(permIdx).toBeGreaterThan(-1);
    expect(permIdx).toBeLessThan(HANDLER_SRC.indexOf('checkRollingLimitForAutoTx(1, targetWallet)'));
    expect(HANDLER_SRC).toContain("pick('စာရင်းညှိ မှတ်တမ်း ထည့်သွင်းခွင့် သင့်တွင် မရှိပါ', 'You don\\'t have permission to record this adjustment on the shared wallet', lang)");
    expect(HANDLER_SRC).toContain('စာရင်းညှိ မှတ်တမ်း ထည့်သွင်းခွင့် သင့်တွင် မရှိပါ');
  });

  it('absorbs into initialBalance from the stored wallet', () => {
    expect(HANDLER_SRC).toContain('initialBalance: (storedWallet.initialBalance ?? 0) + difference');
    expect(HANDLER_SRC).toContain('balance: actualBalance');
    expect(HANDLER_SRC).toContain('version: (storedWallet.version || 0) + 1');
  });

  it('builds the visible line byte-identically to the old record mode', () => {
    expect(HANDLER_SRC).toContain("category: 'cat_reconcile'");
    expect(HANDLER_SRC).toContain('reconcile_${Date.now()}_${Math.random().toString(36).substring(2, 6)}');
    expect(HANDLER_SRC).toContain('[စာရင်းညှိ] လက်ကျန်ငွေ ပိုငွေညှိချက်');
    expect(HANDLER_SRC).toContain('[စာရင်းညှိ] လက်ကျန်ငွေ လိုငွေညှိချက်');
  });

  it('commits local state synchronously: both storages before the setters', () => {
    const walletsIdx = HANDLER_SRC.indexOf("safeSetItem('ngwe_wallets'");
    const txIdx = HANDLER_SRC.indexOf("safeSetItem('ngwe_transactions'");
    const setWIdx = HANDLER_SRC.indexOf('setWallets(nextWallets)');
    const setTIdx = HANDLER_SRC.indexOf('setTransactions(nextTransactions)');
    expect(walletsIdx).toBeGreaterThan(-1);
    expect(txIdx).toBeGreaterThan(walletsIdx);
    expect(setWIdx).toBeGreaterThan(txIdx);
    expect(setTIdx).toBeGreaterThan(setWIdx);
    const betweenStorages = HANDLER_SLICE.slice(HANDLER_SLICE.indexOf("safeSetItem('ngwe_wallets'"), HANDLER_SLICE.indexOf("safeSetItem('ngwe_transactions'"));
    expect(betweenStorages).not.toContain('await');
    expect(HANDLER_SLICE).not.toContain('setWallets((prev)');
  });

  it('writes remote own docs wallet-first, then syncs the shared wallet before the shared line', () => {
    // [v7.6.84] Scoped to the reconcile slice: the wallet-edit
    // handler above reuses the same newTx/commit shapes, so
    // whole-file indexOf pins no longer single out this handler.
    const walletDocIdx = HANDLER_SLICE.indexOf("'wallets', walletId");
    const txDocIdx = HANDLER_SLICE.indexOf("'transactions', newTx.id");
    expect(walletDocIdx).toBeGreaterThan(-1);
    expect(txDocIdx).toBeGreaterThan(walletDocIdx);
    expect(HANDLER_SLICE.indexOf('syncSharedWalletToCloud(updatedW, user)')).toBeLessThan(
      HANDLER_SLICE.indexOf('saveSharedWalletTransaction(walletId, newTx, sharedDocId, user.uid)'),
    );
    expect(HANDLER_SLICE).toContain('} else if (isOwnerOfShared) {');
    expect(HANDLER_SLICE).toContain('recomputeSharedWalletBalance(sharedDocId)');
  });

  it('never returns false after the local commit', () => {
    // [v7.6.84] Scoped to the reconcile slice (see above).
    const afterCommit = HANDLER_SLICE.slice(HANDLER_SLICE.indexOf('setTransactions(nextTransactions);'));
    const toastIdx = afterCommit.indexOf('Wallet balance reconciled successfully');
    expect(afterCommit.slice(0, toastIdx)).not.toContain('return false');
  });

  it('states the collaborator absorb limitation in a comment', () => {
    expect(HANDLER_SRC).toContain('LIMITATION (not fixed in v7.6.73)');
    expect(HANDLER_SRC).toContain('recomputeSharedWalletBalance returns');
  });

  it('calls no writeBatch (the honest-limits comment names it, but never invokes it)', () => {
    expect(HANDLER_SLICE).not.toContain('writeBatch(');
  });
});

describe('S-01 recomputeSharedWalletBalance (v7.6.73)', () => {
  it('gates reconcile lines first in the loop', () => {
    expect(SERVICE_SRC).toContain('if (isReconcileTransaction(tx)) return;');
    expect(SERVICE_SRC).toContain("import { isReconcileTransaction } from '../utils/financialHealth'");
  });

  beforeEach(() => {
    vi.clearAllMocks();
    swMocks.txDocs = [];
    swMocks.getDoc.mockResolvedValue({
      exists: () => true,
      data: () => ({ initialBalance: 1000, balance: 0 }),
    });
    swMocks.getDocs.mockResolvedValue({
      forEach: (cb: (d: { data: () => Record<string, unknown> }) => void) => {
        swMocks.txDocs.forEach((d) => cb({ data: () => d }));
      },
    });
    swMocks.safeSetDoc.mockResolvedValue(true);
  });

  it('excludes reconcile lines from the recomputed balance', async () => {
    swMocks.txDocs = [
      { type: 'income', amount: 500 },
      { type: 'expense', amount: 200 },
      { type: 'income', amount: 300, category: 'cat_reconcile' },
      { type: 'expense', amount: 100, category: 'cat_reconcile' },
    ];
    const ok = await recomputeSharedWalletBalance('doc-1');
    expect(ok).toBe(true);
    expect(swMocks.safeSetDoc).toHaveBeenCalledTimes(1);
    const written = swMocks.safeSetDoc.mock.calls[0][1] as { balance: number };
    expect(written.balance).toBe(1300);
  });

  it('returns true without writing when the computed balance already matches', async () => {
    swMocks.getDoc.mockResolvedValue({
      exists: () => true,
      data: () => ({ initialBalance: 1000, balance: 1000 }),
    });
    const ok = await recomputeSharedWalletBalance('doc-1');
    expect(ok).toBe(true);
    expect(swMocks.safeSetDoc).not.toHaveBeenCalled();
  });
});
