// [v7.6.19] Selected-wallet label for the Records header chip,
// plus [v7.6.67] the exactly-one scope helper for the entry form
// (getSingleSelectedWalletId below).
//
// The chip reuses the SAME summary wording as the filter panel's
// wallet selector (MultiWalletSelector.getTriggerLabel): no
// restriction -> "Wallet အားလုံးပေါင်း (N ခု)" / "All Wallets (N)";
// exactly one wallet -> its name (shared wallets add the owner);
// several -> the first two names, a +N remainder, and a count.
// Scope itself is never shown: the label is computed over the
// scope-filtered visible list, so "all" always means "all wallets
// in the active scope". Pure function; the selector's own
// rendering is untouched.
import type { Wallet } from '../types';
import { isSharedWallet, isWalletMatch } from './walletBalance';
import type { Lang } from './i18n';
import { nameOf, pick, pickTpl } from './i18nText';

function walletDisplayName(w: Wallet, lang: Lang): string {
  return nameOf(w, lang);
}

function walletLabel(w: Wallet, lang: Lang): string {
  const name = walletDisplayName(w, lang);
  if (!isSharedWallet(w)) return name;
  const owner = w.ownerName || w.ownerEmail || '';
  return owner ? `${name} (${owner})` : name;
}

export function getWalletSelectionLabel(
  visibleWallets: Wallet[],
  selectedWalletIds: string[],
  selectedWallet: string,
  lang: Lang,
): string {
  const allLabel =
    pickTpl('ပိုက်ဆံအိတ် အားလုံးပေါင်း ({0} ခု)', 'All Wallets ({0})', lang, visibleWallets.length);
  // A single-wallet pick (the legacy selectedWallet state) wins when set.
  if (selectedWallet !== 'all') {
    const single = visibleWallets.find((w) => w.id === selectedWallet);
    return single ? walletLabel(single, lang) : allLabel;
  }
  const selected = visibleWallets.filter((w) => selectedWalletIds.includes(w.id));
  // No restriction, or an explicit Select All: every visible wallet.
  if (selected.length === 0 || selected.length === visibleWallets.length) {
    return allLabel;
  }
  if (selected.length === 1) {
    return walletLabel(selected[0], lang);
  }
  const names = selected
    .slice(0, 2)
    .map((w) => walletLabel(w, lang))
    .join(', ');
  const remaining = selected.length - 2;
  const suffix =
    lang === 'my'
      ? ` (${selected.length} ခု ရွေးထားသည်)`
      : ` (${selected.length} selected)`;
  return `${names}${remaining > 0 ? ` +${remaining}` : ''}${suffix}`;
}

// [v7.6.67] Exactly-one wallet scope for the entry form: when a view's
// wallet pick narrows to ONE wallet, the entry form opens on that wallet
// (the validated initialWalletId path). Anything else — no pick, several
// picks, or an explicit Select All — reports null and the form keeps
// today's last-used / first-wallet fallback. The legacy single state is
// never set to an id by any UI (it only ever resets to 'all'), so the
// ids branch does the real work; the legacy branch is defensive only.
// [v7.6.69] The pick is now ONE global state held by App: every view
// reads and writes the same (ids, single, explicit) triple, so a pick
// in any view is the pick everywhere.
export function getSingleSelectedWalletId(
  selectedWalletIds: string[],
  selectedWallet: string,
): string | null {
  if (selectedWalletIds.length === 1) return selectedWalletIds[0];
  if (selectedWallet !== 'all') return selectedWallet;
  return null;
}

// [v7.6.72] Prune a persisted wallet pick to the ids that still
// exist. Strict id equality only — the selector builds its id lists
// from wallet ids (MultiWalletSelector), so a persisted id that
// matches no current wallet id is stale (deleted wallet, or another
// account's ids on this device). Keeps first-seen order and returns
// the SAME array reference when nothing is dropped, so callers can
// tell "changed" from "unchanged" by length alone. Never fabricates
// ids; an empty input stays empty.
export function pruneStaleWalletIds(
  selectedWalletIds: string[],
  validWalletIds: readonly string[],
): string[] {
  if (selectedWalletIds.length === 0) return selectedWalletIds;
  const valid = new Set(validWalletIds);
  let dropped = false;
  const kept: string[] = [];
  for (const id of selectedWalletIds) {
    if (valid.has(id)) kept.push(id);
    else dropped = true;
  }
  return dropped ? kept : selectedWalletIds;
}

// [v7.6.69] The picked wallets for LIST filtering, from the same global
// triple: a proper multi-subset, or the single pick, returns those
// wallets; the untouched default and an explicit Select All return
// null (no restriction — the caller keeps its own default scope).
// Callers that must tell explicit-All apart from the untouched
// default (Dashboard / Analytics totals) keep their own explicit
// flag check; this helper is only for "narrow the list to the pick".
export function getPickedWallets(
  wallets: Wallet[],
  selectedWalletIds: string[],
  selectedWallet: string,
): Wallet[] | null {
  if (selectedWalletIds.length > 0 && selectedWalletIds.length < wallets.length) {
    return wallets.filter((w) => selectedWalletIds.some((id) => isWalletMatch(w, id)));
  }
  if (selectedWallet !== 'all') {
    const single = wallets.find((w) => isWalletMatch(w, selectedWallet));
    return single ? [single] : null;
  }
  return null;
}
