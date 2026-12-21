// [v7.6.68] Card-header wallet button label (user correction,
// 2026-12-01 14:47): when there is exactly ONE wallet in total,
// the button shows that wallet's NAME (which wallet it is must
// be visible).
// [v7.7.92] User order 2026-12-21 20:15 (iOS screenshot of the
// Records balance card showing 'ပိုက်ဆံအိတ် 1 ခု'):
// 'ပိုက်ဆံအိတ် ၁ ခု အစား ပိုက်ဆံအိတ် နာမည်ပြပါလား' —
// whenever the wallets actually in scope are exactly ONE (one
// picked out of many, or a one-wallet scope), the label is that
// wallet's NAME, never a bare count of one. Several in scope
// keep the count display: the card button is narrow, the count
// is unambiguous there, and the names are one tap away in the
// dropdown (the wider selector trigger already lists names).
// The v7.6.68 total-of-one name is preserved even when the
// scope is empty. Scope lists are built by filtering the real
// wallet list, so a deleted/unknown id can never reach here as
// a phantom wallet: it drops out, and an empty scope falls
// back to the count display. An empty name also falls back to
// the count rather than rendering blank. Pure functions; the
// name resolution mirrors the selector (nameOf, shared wallets
// add the owner).
import type { Wallet } from '../types';
import type { Lang } from './i18n';
import { nameOf } from './i18nText';
import { isSharedWallet } from './walletBalance';

// [v7.7.92] One wallet's display label: its name in the user's
// language, with the owner for a shared wallet (same wording
// as walletSelectionLabel). '' when the name itself is empty,
// so callers can fall back to their count display.
export function getSingleWalletLabel(wallet: Wallet, lang: Lang): string {
  const name = nameOf(wallet, lang);
  if (!name || !isSharedWallet(wallet)) return name || '';
  const owner = wallet.ownerName || wallet.ownerEmail || '';
  return owner ? `${name} (${owner})` : name;
}

export function getWalletHeaderLabel(
  wallets: Wallet[],
  scopeWallets: Wallet[],
  lang: Lang,
): string {
  // Exactly one wallet in scope: its name, never '1 ခု'.
  if (scopeWallets.length === 1) {
    const name = getSingleWalletLabel(scopeWallets[0], lang);
    if (name) return name;
  }
  // [v7.6.68] One wallet in total: its name, as before.
  if (wallets.length === 1) {
    const name = getSingleWalletLabel(wallets[0], lang);
    if (name) return name;
  }
  const scopeCount = scopeWallets.length;
  return lang === 'my'
    ? `ပိုက်ဆံအိတ် ${scopeCount} ခု`
    : scopeCount === 1
      ? '1 wallet'
      : `${scopeCount} wallets`;
}
