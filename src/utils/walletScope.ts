// [v7.7.64] App-wide wallet pick, ONE semantics (user order
// 2026-12-19: a wallet picked in one place is the wallet shown
// everywhere wallet-related; Journal & Planner are the account
// owner's only and are NEVER passed through here).
//
// An explicit subset/single pick (getPickedWallets !== null)
// narrows to exactly those wallets. The untouched default and an
// explicit Select All return the caller's list UNCHANGED, so every
// surface keeps its current default behaviour (Dashboard/Analytics
// included-only totals keep their own scopedTransactions; surfaces
// that showed everything still show everything).
import type { Wallet } from '../types';
import { isWalletMatch } from './walletBalance';
import { getPickedWallets } from './walletSelectionLabel';

export function pickedWalletsOrNull(
  wallets: Wallet[],
  selectedWalletIds: string[],
  selectedWallet: string,
): Wallet[] | null {
  return getPickedWallets(wallets, selectedWalletIds, selectedWallet);
}

function inPick(picked: Wallet[], walletId: string | undefined | null): boolean {
  return Boolean(walletId) && picked.some((w) => isWalletMatch(w, walletId));
}

/** Transactions (or anything with a required walletId) in the pick. */
export function scopeByWalletId<T extends { walletId?: string }>(
  items: T[],
  wallets: Wallet[],
  selectedWalletIds: string[],
  selectedWallet: string,
  opts: { keepUnlinked?: boolean } = {},
): T[] {
  const picked = pickedWalletsOrNull(wallets, selectedWalletIds, selectedWallet);
  if (!picked) return items;
  return items.filter((i) => inPick(picked, i.walletId) || (opts.keepUnlinked === true && !i.walletId));
}

/**
 * Budgets in the pick. Explicit subset: ONLY budgets whose own
 * walletId is a picked wallet — an all-wallets ('all'/unset) budget
 * limit is not that wallet's budget, so it is not shown (the card's
 * existing empty state covers "none"). Default/Select All: all.
 */
export function scopeBudgetsToPick<T extends { walletId?: string }>(
  budgets: T[],
  wallets: Wallet[],
  selectedWalletIds: string[],
  selectedWallet: string,
): T[] {
  const picked = pickedWalletsOrNull(wallets, selectedWalletIds, selectedWallet);
  if (!picked) return budgets;
  return budgets.filter((b) => b.walletId && b.walletId !== 'all' && inPick(picked, b.walletId));
}
