// [v7.6.99] Negative-balance wallet guard, narrowed to CREATE only.
// Root cause (invest-neg-balance-guard REPORT): the v7.5.60 S-50 guard
// rejected EVERY save whose balance field was negative, including an
// EDIT whose field was prefilled with the wallet's own legitimate
// (computed, possibly negative) current balance — so a negative wallet
// could not be edited at all, not even for its category list. The fix
// restricts the rejection to create (opening balance) only; the edit
// path keeps the handler's arithmetic (delta === 0 writes the wallet
// as-is, incl. hiddenCategoryIds [] under merge:true). Behaviour is
// proven by calling the REAL handler with mocked Firestore/storage
// (the balanceDate7684 harness pattern); the modal guard itself is
// pinned by source (the house pattern — no test renderer in this repo).
// Sources are read via new URL(..., import.meta.url): NO path
// comparisons, so no Windows separator risk. The backslash cases below
// pin the normalize helper used to read them.
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { useWalletHandlers } from '../../hooks/useWalletHandlers';
import type { PlanLimits, Transaction, Wallet } from '../../types';

function normalizeTestPath(p: string): string {
  return p.replace(/\\/g, '/');
}
function src(rel: string): string {
  return readFileSync(
    new URL(normalizeTestPath(rel), import.meta.url),
    'utf8',
  ).replace(/\r\n/g, '\n');
}

const WALLET_MODAL_SRC = src('../../components/WalletModal.tsx');

const storeMocks = vi.hoisted(() => ({
  writes: new Map<string, string>(),
  safeSetDoc: vi.fn(),
}));
vi.mock('firebase/firestore', () => ({
  collection: vi.fn(() => ({})),
  doc: vi.fn(() => ({})),
  getDoc: vi.fn(),
  getDocs: vi.fn(),
  query: vi.fn(() => ({})),
  where: vi.fn(() => ({})),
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
  safeSetDoc: (...a: unknown[]) => storeMocks.safeSetDoc(...a),
  safeDeleteDoc: vi.fn(),
  safeUpdateDoc: vi.fn(),
  isQuotaExhausted: vi.fn(() => false),
}));
vi.mock('../../lib/sharedWalletService', () => ({
  syncSharedWalletToCloud: vi.fn(),
  deleteSharedWalletDoc: vi.fn(),
  deleteUserWalletFromCloud: vi.fn(),
  leaveSharedWallet: vi.fn(),
  saveSharedWalletTransaction: vi.fn(),
  getSharedWalletDocId: vi.fn(() => 'shared-doc-1'),
  recomputeSharedWalletBalance: vi.fn(),
}));
vi.mock('../../lib/sharedWalletRefs', () => ({
  writeSharedWalletRef: vi.fn(),
  deleteSharedWalletRef: vi.fn(),
  deleteRefsForWallet: vi.fn(),
  subscribeMyRefs: vi.fn(() => () => {}),
}));
vi.mock('../../utils/storage', () => ({
  safeGetItem: vi.fn(() => null),
  safeSetItem: (k: string, v: string) => {
    storeMocks.writes.set(k, v);
  },
  safeRemoveItem: vi.fn(),
}));

function wallet(over: Partial<Wallet> & { id: string }): Wallet {
  return {
    name: 'Cash',
    nameEn: 'Cash',
    balance: -207450,
    initialBalance: -207450,
    currency: 'MMK',
    exchangeRate: 1,
    version: 1,
    hiddenCategoryIds: ['cat_food'],
    ...over,
  } as unknown as Wallet;
}

const LIMITS: PlanLimits = {
  maxTransactions: 15,
  maxDebts: 5,
  maxWallets: 2,
  maxBudgetCategories: 5,
  maxRecurringTransactions: 0,
  maxCollaborators: 10,
  maxVehicles: 1,
  hasBudgets: true,
  hasDebts: true,
  hasSavings: true,
  hasWalletSharing: true,
  hasExport: false,
  hasCustomCategories: true,
  hasAdvancedCharts: true,
};

function makeHook(wallets: Wallet[]) {
  const walletsSet: Wallet[][] = [];
  const txsSet: Transaction[][] = [];
  const handlers = useWalletHandlers({
    user: { uid: 'u1', email: 'a@b.c' },
    activeWorkspaceId: null,
    plan: 'free',
    limits: LIMITS,
    lang: 'my',
    showToast: () => {},
    setIsAuthModalOpen: () => {},
    setIsPremiumModalOpen: () => {},
    setShowPremiumTxLimitNotice: () => {},
    wallets,
    setWallets: ((next: Wallet[] | ((p: Wallet[]) => Wallet[])) => {
      walletsSet.push(typeof next === 'function' ? next(wallets) : next);
    }) as never,
    computedWallets: wallets.map((w) => ({ ...w })),
    transactions: [],
    setTransactions: ((next: Transaction[] | ((p: Transaction[]) => Transaction[])) => {
      txsSet.push(typeof next === 'function' ? next([]) : next);
    }) as never,
    addCollaborator: async () => ({ success: true }),
    removeCollaborator: async () => true,
  });
  return { handlers, walletsSet, txsSet };
}

beforeEach(() => {
  vi.clearAllMocks();
  storeMocks.writes.clear();
  storeMocks.safeSetDoc.mockResolvedValue(true);
});

describe('S-50 guard is create-only (v7.7.0)', () => {
  it('the rejection fires only when there is no wallet being edited', () => {
    expect(WALLET_MODAL_SRC).toContain('if (!walletToEdit && parsedBalance < 0) {');
    expect(WALLET_MODAL_SRC).not.toContain('\n    if (parsedBalance < 0) {');
    expect(WALLET_MODAL_SRC).toContain('လက်ကျန်ငွေ အနှုတ် မဖြစ်နိုင်ပါ');
    expect(WALLET_MODAL_SRC).toContain(
      'Balance cannot be negative — please enter 0 or a positive amount',
    );
  });

  it('the guard order is preserved: shared -> name -> S-50 (create) -> date', () => {
    const shared = WALLET_MODAL_SRC.indexOf('isSharedFromOther');
    const nameCheck = WALLET_MODAL_SRC.indexOf("if (!name.trim()) {");
    const s50 = WALLET_MODAL_SRC.indexOf('!walletToEdit && parsedBalance < 0');
    const dateCheck = WALLET_MODAL_SRC.indexOf('getLocalDateString(adjustmentDate)');
    expect(shared).toBeGreaterThan(-1);
    expect(nameCheck).toBeGreaterThan(shared);
    expect(s50).toBeGreaterThan(nameCheck);
    expect(dateCheck).toBeGreaterThan(s50);
  });

  it('the shared-wallet guard is untouched', () => {
    expect(WALLET_MODAL_SRC).toContain(
      'if (walletToEdit && (walletToEdit.isSharedFromOther || (walletToEdit.sharedWith && walletToEdit.sharedWith.length > 0))) {',
    );
    expect(WALLET_MODAL_SRC).toContain('မျှဝေထားသော ပိုက်ဆံအိတ်ကို ဤနေရာမှ');
  });

  it('the comment states the limit is for opening balances only', () => {
    const idx = WALLET_MODAL_SRC.indexOf('!walletToEdit && parsedBalance < 0');
    const head = WALLET_MODAL_SRC.slice(Math.max(0, idx - 400), idx);
    expect(head).toMatch(/opening balance/i);
    expect(head).not.toMatch(/never a deliberate/);
  });
});

describe('negative-balance edit saves through the handler (v7.7.0)', () => {
  it('category-only edit on a negative wallet saves and persists hiddenCategoryIds', () => {
    const base = wallet({ id: 'w1' });
    const h = makeHook([base]);
    const ok = h.handlers.handleUpdateWallet(
      { ...base, hiddenCategoryIds: ['cat_salary'] },
      { adjustmentDate: '2026-12-13', prevBalance: -207450 },
    );
    expect(ok).toBe(true);
    expect(h.walletsSet).toHaveLength(1);
    expect(h.walletsSet[0][0].balance).toBe(-207450);
    expect(h.walletsSet[0][0].hiddenCategoryIds).toEqual(['cat_salary']);
    // delta === 0: no reconcile line is written for a category-only edit.
    expect(h.txsSet).toHaveLength(0);
  });

  it('clearing every hidden category persists the empty list (merge-clear)', () => {
    const base = wallet({ id: 'w1' });
    const h = makeHook([base]);
    const ok = h.handlers.handleUpdateWallet(
      { ...base, hiddenCategoryIds: [] },
      { adjustmentDate: '2026-12-13', prevBalance: -207450 },
    );
    expect(ok).toBe(true);
    expect(h.walletsSet[0][0].hiddenCategoryIds).toEqual([]);
  });

  it('a negative-balance edit that changes the balance still writes the dated line', () => {
    const base = wallet({ id: 'w1' });
    const h = makeHook([base]);
    const ok = h.handlers.handleUpdateWallet(
      { ...base, balance: -100000, initialBalance: -100000 },
      { adjustmentDate: '2026-12-13', prevBalance: -207450 },
    );
    expect(ok).toBe(true);
    expect(h.txsSet).toHaveLength(1);
    expect(h.txsSet[0][0].category).toBe('cat_reconcile');
    expect(h.walletsSet[0][0].balance).toBe(-100000);
  });

  it('Windows backslash paths normalise to slash paths', () => {
    expect(normalizeTestPath('src\\components\\WalletModal.tsx')).toBe(
      'src/components/WalletModal.tsx',
    );
    expect(normalizeTestPath('src\\utils\\debtDirectionColor.ts')).toBe(
      'src/utils/debtDirectionColor.ts',
    );
  });
});
