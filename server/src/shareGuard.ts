// [2026-12-19] Shared-wallet share ownership guard (Nay Lin seq 26 finding).
// POST /domains/shared-wallets/share previously upserted
// public.shared_workspaces ON CONFLICT (id) and rewrote its member list
// without verifying the caller owns the wallet or the existing shared
// workspace: any authenticated user who knew/guessed a sharedDocId could
// delete its members and add themselves. Pure/zero imports for unit tests.
export type ShareAccessDecision =
  | { ok: true }
  | { ok: false; status: 403 | 404; error: string };

export function decideShareAccess(input: {
  actorId: string;
  walletId: string;
  walletOwnerId: string | null | undefined;
  existingOwnerId: string | null | undefined;
  existingWalletId: string | null | undefined;
}): ShareAccessDecision {
  if (!input.walletOwnerId || input.walletOwnerId !== input.actorId) {
    return { ok: false, status: 404, error: 'WALLET_NOT_FOUND' };
  }
  if (input.existingOwnerId && input.existingOwnerId !== input.actorId) {
    return { ok: false, status: 403, error: 'SHARED_WALLET_FORBIDDEN' };
  }
  if (input.existingWalletId && input.existingWalletId !== input.walletId) {
    return { ok: false, status: 403, error: 'SHARED_WALLET_FORBIDDEN' };
  }
  return { ok: true };
}
