import { describe, it, expect } from 'vitest';
import {
  isTransferTransaction,
  isWalletMatch,
  buildWalletMap,
  getMatchingWalletIds,
  calculateWalletLiveBalance,
  syncWalletsWithTransactions,
  repairOrphanedTransactions,
} from '../walletBalance';
import type { Wallet, Transaction } from '../../types';

// ---------- Helpers ----------
function W(overrides: Record<string, unknown> = {}): Wallet {
  return {
    id: 'w1',
    name: 'Cash',
    nameEn: 'Cash',
    balance: 0,
    color: '#000000',
    icon: 'Wallet',
    ...overrides,
  } as unknown as Wallet;
}

function T(overrides: Record<string, unknown> = {}): Transaction {
  return {
    id: 'tx1',
    type: 'income',
    amount: 100,
    category: 'cat_salary',
    date: '2026-01-15',
    walletId: 'w1',
    ...overrides,
  } as unknown as Transaction;
}

// =================================================
// isTransferTransaction
// =================================================
describe('isTransferTransaction', () => {
  it('returns false for null/undefined', () => {
    expect(isTransferTransaction(null)).toBe(false);
    expect(isTransferTransaction(undefined)).toBe(false);
  });

  it('respects isTransfer:false override even with transfer category', () => {
    expect(isTransferTransaction({ isTransfer: false, category: 'cat_transfer' } as any)).toBe(false);
  });

  it('returns true when isTransfer === true', () => {
    expect(isTransferTransaction({ isTransfer: true } as any)).toBe(true);
  });

  it('detects cat_transfer category', () => {
    expect(isTransferTransaction({ category: 'cat_transfer' } as any)).toBe(true);
  });

  it('detects "transfer" category', () => {
    expect(isTransferTransaction({ category: 'transfer' } as any)).toBe(true);
  });

  it('detects tx_tf_ id prefix', () => {
    expect(isTransferTransaction({ id: 'tx_tf_abc' } as any)).toBe(true);
  });

  it('detects Myanmar transfer note tags', () => {
    expect(isTransferTransaction({ note: '[ငွေလွှဲဝင်]' } as any)).toBe(true);
    expect(isTransferTransaction({ note: '[ငွေလွှဲထွက်]' } as any)).toBe(true);
  });

  it('detects English transfer note tags (case-insensitive)', () => {
    expect(isTransferTransaction({ note: '[Transfer]' } as any)).toBe(true);
    expect(isTransferTransaction({ note: '[Transfer In]' } as any)).toBe(true);
  });

  it('returns false for a plain income transaction', () => {
    expect(isTransferTransaction(T())).toBe(false);
  });
});

// =================================================
// isWalletMatch
// =================================================
// =================================================
// isWalletMatch — STRICT mode (default; no name matching)
// =================================================
describe('isWalletMatch (strict)', () => {
  it('returns false for empty target', () => {
    expect(isWalletMatch(W(), '')).toBe(false);
    expect(isWalletMatch(W(), null)).toBe(false);
    expect(isWalletMatch(W(), undefined)).toBe(false);
  });

  it('matches by exact id', () => {
    expect(isWalletMatch(W({ id: 'cash' }), 'cash')).toBe(true);
  });

  it('does not match different id', () => {
    expect(isWalletMatch(W({ id: 'cash' }), 'bank')).toBe(false);
  });

  it('matches by originalId', () => {
    expect(isWalletMatch(W({ id: 'w1', originalId: 'legacy_1' }), 'legacy_1')).toBe(true);
  });

  it('matches by sharedDocId', () => {
    expect(isWalletMatch(W({ id: 'w1', sharedDocId: 'uid123_w1' }), 'uid123_w1')).toBe(true);
  });

  it('strips shared_<uid>_ prefix from target', () => {
    expect(isWalletMatch(W({ id: 'w1' }), 'shared_uid123_w1')).toBe(true);
  });

  it('handles shared_ prefixed wallet id', () => {
    expect(isWalletMatch(W({ id: 'shared_uid123_w1' }), 'w1')).toBe(true);
  });

  it('does NOT match by name in strict mode (S5 fix)', () => {
    expect(isWalletMatch(W({ id: 'w1', name: 'Cash' }), 'Cash')).toBe(false);
    expect(isWalletMatch(W({ id: 'w1', name: 'Cash' }), 'cash')).toBe(false);
    expect(isWalletMatch(W({ id: 'w1', nameEn: 'Cash' }), 'Cash')).toBe(false);
  });

  it('does NOT fuzzy-match a substring of the wallet name', () => {
    expect(isWalletMatch(W({ id: 'w1', name: 'My Savings Wallet' }), 'savings')).toBe(false);
  });
});

// =================================================
// isWalletMatch — LEGACY mode (allowNameMatch: true)
// =================================================
describe('isWalletMatch (legacy mode)', () => {
  it('matches by exact name when allowNameMatch is true', () => {
    expect(isWalletMatch(W({ id: 'w1', name: 'Cash' }), 'Cash', { allowNameMatch: true })).toBe(true);
    expect(isWalletMatch(W({ id: 'w1', name: 'Cash' }), 'cash', { allowNameMatch: true })).toBe(true);
    expect(isWalletMatch(W({ id: 'w1', nameEn: 'Cash' }), 'cash', { allowNameMatch: true })).toBe(true);
  });

  it('fuzzy-matches a >5-char substring of the wallet name', () => {
    expect(isWalletMatch(W({ id: 'w1', name: 'My Savings Wallet' }), 'savings', { allowNameMatch: true })).toBe(true);
  });

  it('does not fuzzy-match when target looks like an ID', () => {
    expect(isWalletMatch(W({ id: 'w1', name: 'Wallet ABC' }), 'wallet_abc', { allowNameMatch: true })).toBe(false);
  });

  it('still matches by exact id even with allowNameMatch', () => {
    expect(isWalletMatch(W({ id: 'cash', name: 'Cash' }), 'cash', { allowNameMatch: true })).toBe(true);
  });
});

// =================================================
// isWalletMatch — duplicate-name regression (S5)
// =================================================
describe('isWalletMatch (duplicate-name regression)', () => {
  it('two wallets sharing the same name never cross-match by ID', () => {
    const a = W({ id: 'cash_1', name: 'Cash' });
    const b = W({ id: 'cash_2', name: 'Cash' });
    expect(isWalletMatch(a, 'Cash')).toBe(false);
    expect(isWalletMatch(b, 'Cash')).toBe(false);
    expect(isWalletMatch(a, 'cash_1')).toBe(true);
    expect(isWalletMatch(b, 'cash_1')).toBe(false);
    expect(isWalletMatch(a, 'cash_2')).toBe(false);
    expect(isWalletMatch(b, 'cash_2')).toBe(true);
  });

  it('calculateWalletLiveBalance does not double-count for duplicate-named wallets', () => {
    const a = W({ id: 'cash_1', name: 'Cash', initialBalance: 0 });
    const b = W({ id: 'cash_2', name: 'Cash', initialBalance: 0 });
    const txs = [
      T({ amount: 500, type: 'income', walletId: 'cash_1' }),
      T({ id: 'tx2', amount: 300, type: 'income', walletId: 'cash_2' }),
    ];
    expect(calculateWalletLiveBalance(a, txs)).toBe(500);
    expect(calculateWalletLiveBalance(b, txs)).toBe(300);
  });
});

// =================================================
// buildWalletMap
// =================================================
describe('buildWalletMap', () => {
  it('returns empty map for empty input', () => {
    expect(buildWalletMap([]).size).toBe(0);
  });

  it('maps wallet by id, name, nameEn', () => {
    const w = W({ id: 'w1', name: 'Cash', nameEn: 'Cash' });
    const map = buildWalletMap([w]);
    expect(map.get('w1')).toBe(w);
    expect(map.get('Cash')).toBe(w);
    expect(map.get('cash')).toBe(w);
  });

  it('maps by originalId and sharedDocId', () => {
    const w = W({ id: 'w1', originalId: 'old1', sharedDocId: 'uid_w1' });
    const map = buildWalletMap([w]);
    expect(map.get('old1')).toBe(w);
    expect(map.get('uid_w1')).toBe(w);
  });
});

// =================================================
// getMatchingWalletIds
// =================================================
describe('getMatchingWalletIds', () => {
  it('returns empty set for empty wallets', () => {
    expect(getMatchingWalletIds([]).size).toBe(0);
  });

  it('includes id, originalId, sharedDocId', () => {
    const w = W({ id: 'w1', originalId: 'old1', sharedDocId: 'uid_w1' });
    const ids = getMatchingWalletIds([w]);
    expect(ids.has('w1')).toBe(true);
    expect(ids.has('old1')).toBe(true);
    expect(ids.has('uid_w1')).toBe(true);
  });
});

// =================================================
// calculateWalletLiveBalance
// =================================================
describe('calculateWalletLiveBalance', () => {
  it('cash wallet with no tx = 0', () => {
    expect(calculateWalletLiveBalance(W({ id: 'cash', balance: 0 }), [])).toBe(0);
  });

  it('adds income to opening balance', () => {
    const w = W({ id: 'cash', initialBalance: 1000 });
    const tx = T({ amount: 500, type: 'income', walletId: 'cash' });
    expect(calculateWalletLiveBalance(w, [tx])).toBe(1500);
  });

  it('subtracts expense from opening balance', () => {
    const w = W({ id: 'cash', initialBalance: 1000 });
    const tx = T({ amount: 300, type: 'expense', walletId: 'cash' });
    expect(calculateWalletLiveBalance(w, [tx])).toBe(700);
  });

  it('ignores transactions from other wallets', () => {
    const w = W({ id: 'cash', initialBalance: 1000 });
    const tx = T({ amount: 500, walletId: 'other' });
    expect(calculateWalletLiveBalance(w, [tx])).toBe(1000);
  });

  it('falls back to wallet.balance when no initialBalance and no tx', () => {
    const w = W({ id: 'savings', balance: 5000 });
    expect(calculateWalletLiveBalance(w, [])).toBe(5000);
  });
});

// =================================================
// syncWalletsWithTransactions
// =================================================
describe('syncWalletsWithTransactions', () => {
  it('sets balance from transactions', () => {
    const w = W({ id: 'cash', initialBalance: 0, balance: 9999 });
    const tx = T({ amount: 500, type: 'income', walletId: 'cash' });
    const result = syncWalletsWithTransactions([w], [tx]);
    expect(result[0].balance).toBe(500);
  });

  it('returns same object reference when nothing changed', () => {
    const w = W({ id: 'cash', initialBalance: 0, balance: 0 });
    const result = syncWalletsWithTransactions([w], []);
    expect(result[0]).toBe(w);
  });
});

// =================================================
// repairOrphanedTransactions
// =================================================
describe('repairOrphanedTransactions', () => {
  it('returns hasChanges=false when no wallets', () => {
    const r = repairOrphanedTransactions([T()], []);
    expect(r.hasChanges).toBe(false);
  });

  it('returns hasChanges=false when no txs', () => {
    const r = repairOrphanedTransactions([], [W()]);
    expect(r.hasChanges).toBe(false);
  });

  it('marks normal tx isTransfer=false', () => {
    const w = W({ id: 'w1' });
    const tx = T({ walletId: 'w1' });
    const r = repairOrphanedTransactions([tx], [w]);
    expect(r.repaired[0].isTransfer).toBe(false);
  });

  it('repairs missing walletId', () => {
    const w = W({ id: 'w1', isDefault: true });
    const tx = T({ walletId: '' });
    const r = repairOrphanedTransactions([tx], [w]);
    expect(r.repaired[0].walletId).toBe('w1');
  });
});

// =================================================
// calculateWalletLiveBalance — transfer pairs (v7.6.75 1-F1)
// =================================================
// The entry-form save path (useTransactionHandlers) stamps
// transferToWalletId on BOTH legs of a pair; the WalletsView path
// (useWalletHandlers) stamps it on NEITHER. Both shapes must move
// the money exactly once per wallet, and a lone single-leg transfer
// must still move the other wallet through transferToWalletId.
describe('calculateWalletLiveBalance — transfer pairs (1-F1)', () => {
  const cash = () => W({ id: 'cash', name: 'Cash', initialBalance: 400000, balance: 400000 });
  const bank = () => W({ id: 'bank', name: 'Bank', initialBalance: 30000, balance: 30000 });

  // Entry-form shape: cross-referenced ids + transferToWalletId on both legs.
  const entryFormPair = () => [
    T({ id: 'tx_tf_out_1', type: 'expense', amount: 50000, category: 'cat_transfer', walletId: 'cash', isTransfer: true, transferType: 'transfer_out', transferToWalletId: 'bank', transferPairId: 'tx_tf_in_1' }),
    T({ id: 'tx_tf_in_1', type: 'income', amount: 50000, category: 'cat_transfer', walletId: 'bank', isTransfer: true, transferType: 'transfer_in', transferToWalletId: 'cash', transferPairId: 'tx_tf_out_1' }),
  ];

  // Review-seed shape: both legs carry the SAME shared pair id.
  const sharedPairIdPair = () => [
    T({ id: 'tx5', type: 'expense', amount: 50000, category: 'cat_transfer', walletId: 'cash', isTransfer: true, transferType: 'transfer_out', transferToWalletId: 'bank', transferPairId: 'pair1' }),
    T({ id: 'tx6', type: 'income', amount: 50000, category: 'cat_transfer', walletId: 'bank', isTransfer: true, transferType: 'transfer_in', transferToWalletId: 'cash', transferPairId: 'pair1' }),
  ];

  // WalletsView shape: transferPairId cross-referenced, NO transferToWalletId.
  const walletsViewPair = () => [
    T({ id: 'tx_tf_out_2', type: 'expense', amount: 10000, category: 'cat_transfer', walletId: 'cash', isTransfer: true, transferType: 'transfer_out', transferPairId: 'tx_tf_in_2' }),
    T({ id: 'tx_tf_in_2', type: 'income', amount: 10000, category: 'cat_transfer', walletId: 'kpay', isTransfer: true, transferType: 'transfer_in', transferPairId: 'tx_tf_out_2' }),
  ];

  it('counts an entry-form transfer pair ONCE per wallet (cross-referenced ids)', () => {
    const pair = entryFormPair();
    expect(calculateWalletLiveBalance(cash(), pair)).toBe(350000);
    expect(calculateWalletLiveBalance(bank(), pair)).toBe(80000);
  });

  it('counts a shared-pair-id transfer pair ONCE per wallet', () => {
    const pair = sharedPairIdPair();
    expect(calculateWalletLiveBalance(cash(), pair)).toBe(350000);
    expect(calculateWalletLiveBalance(bank(), pair)).toBe(80000);
  });

  it('counts a WalletsView transfer pair ONCE per wallet (no transferToWalletId)', () => {
    const pair = walletsViewPair();
    const from = W({ id: 'cash', name: 'Cash', initialBalance: 239000, balance: 239000 });
    const to = W({ id: 'kpay', name: 'KPay', initialBalance: 60000, balance: 60000 });
    expect(calculateWalletLiveBalance(from, pair)).toBe(229000);
    expect(calculateWalletLiveBalance(to, pair)).toBe(70000);
  });

  it('reproduces the v7.6.74 review repro: Cash 610,000 / Bank 80,000 over the full 9-transaction seed', () => {
    const txs = [
      T({ id: 'tx1', type: 'income', amount: 500000, category: 'cat_salary', walletId: 'cash', date: '2026-12-01', note: 'December salary' }),
      T({ id: 'tx2', type: 'expense', amount: 120000, category: 'cat_food', walletId: 'cash', date: '2026-12-01', note: 'Lunch' }),
      T({ id: 'tx3', type: 'expense', amount: 90000, category: 'cat_food', walletId: 'cash', date: '2026-12-02', note: 'Market' }),
      // Reconcile line: visible, never counted (initialBalance already absorbs it).
      T({ id: 'tx4', type: 'expense', amount: 25000, category: 'cat_reconcile', walletId: 'cash', date: '2026-12-02', note: 'စာရင်းညှိ' }),
      ...sharedPairIdPair(),
      T({ id: 'tx7', type: 'expense', amount: 30000, category: 'cat_transport', walletId: 'cash', date: '2026-12-03', note: 'Bus' }),
      T({ id: 'tx8', type: 'income', amount: 60000, category: 'cat_freelance', walletId: 'bank', date: '2026-12-03', note: 'Design work' }),
      T({ id: 'tx9', type: 'expense', amount: 60000, category: 'cat_shopping', walletId: 'bank', date: '2026-11-15', note: 'November shopping' }),
    ];
    expect(calculateWalletLiveBalance(cash(), txs)).toBe(610000);
    expect(calculateWalletLiveBalance(bank(), txs)).toBe(80000);
    expect(calculateWalletLiveBalance(cash(), txs) + calculateWalletLiveBalance(bank(), txs)).toBe(690000);
  });

  it('syncWalletsWithTransactions feeds the corrected balances to every view', () => {
    const result = syncWalletsWithTransactions([cash(), bank()], entryFormPair());
    expect(result.find((w) => w.id === 'cash')!.balance).toBe(350000);
    expect(result.find((w) => w.id === 'bank')!.balance).toBe(80000);
  });

  it('a single-leg transfer-out still moves the destination wallet via transferToWalletId', () => {
    const [outLeg] = entryFormPair();
    const singleLeg = [{ ...outLeg, transferPairId: undefined }];
    expect(calculateWalletLiveBalance(cash(), singleLeg)).toBe(350000);
    expect(calculateWalletLiveBalance(bank(), singleLeg)).toBe(80000);
  });

  it('a single-leg transfer-in still moves the source wallet via transferToWalletId', () => {
    const [, inLeg] = entryFormPair();
    const singleLeg = [{ ...inLeg, transferPairId: undefined }];
    expect(calculateWalletLiveBalance(bank(), singleLeg)).toBe(80000);
    expect(calculateWalletLiveBalance(cash(), singleLeg)).toBe(350000);
  });

  it('a one-sided pointer (only the out leg names the mate) still counts once', () => {
    const [outLeg, inLeg] = entryFormPair();
    const pair = [outLeg, { ...inLeg, transferPairId: undefined }];
    expect(calculateWalletLiveBalance(cash(), pair)).toBe(350000);
    expect(calculateWalletLiveBalance(bank(), pair)).toBe(80000);
  });

  it('a self-pointer transferPairId is not a mate: the single leg still moves the other wallet', () => {
    const [outLeg] = entryFormPair();
    const singleLeg = [{ ...outLeg, id: 'tx_self', transferPairId: 'tx_self' }];
    expect(calculateWalletLiveBalance(cash(), singleLeg)).toBe(350000);
    expect(calculateWalletLiveBalance(bank(), singleLeg)).toBe(80000);
  });

  it('two independent transfers between the same wallets each count once', () => {
    const first = entryFormPair();
    const second = [
      T({ id: 'tx_tf_out_9', type: 'expense', amount: 20000, category: 'cat_transfer', walletId: 'cash', isTransfer: true, transferType: 'transfer_out', transferToWalletId: 'bank', transferPairId: 'tx_tf_in_9' }),
      T({ id: 'tx_tf_in_9', type: 'income', amount: 20000, category: 'cat_transfer', walletId: 'bank', isTransfer: true, transferType: 'transfer_in', transferToWalletId: 'cash', transferPairId: 'tx_tf_out_9' }),
    ];
    const all = [...first, ...second];
    expect(calculateWalletLiveBalance(cash(), all)).toBe(330000);
    expect(calculateWalletLiveBalance(bank(), all)).toBe(100000);
  });
});
