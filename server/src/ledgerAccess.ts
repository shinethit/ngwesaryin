// [v7.7.64] Ledger workspace identity + permission resolution,
// extracted from routes/ledger.ts so the access rules are unit
// testable with a fake client (no pg import here).
//
// Root cause fixed: an account matched by email/provider at
// exchange time can have accounts.id (the JWT sub) different from
// the Firebase uid the client still sends as workspaceOwnerId, so
// the owner's OWN records were refused WORKSPACE_ACCESS_DENIED.
// A workspaceOwnerId that is a user_identities.provider_subject is
// now normalised to that identity's account_id BEFORE any lookup.
// That is identity mapping only, never an access grant: own access
// still requires the normalised owner to BE the actor, and shared
// access still requires an active membership row for the actor
// with the required permission. A stranger is still refused.

export interface QueryClient {
  query<T = Record<string, any>>(text: string, params?: unknown[]): Promise<{ rows: T[] }>;
}

export type LedgerPermission =
  | 'canView' | 'canAddIncome' | 'canEditIncome' | 'canDeleteIncome'
  | 'canAddExpense' | 'canEditExpense' | 'canDeleteExpense';

/**
 * Map a requested workspace owner to a Postgres account id.
 * - absent / already the actor: the actor.
 * - a provider_subject linked to the actor: the actor.
 * - a provider_subject linked to exactly ONE other account: that
 *   account (so a shared owner named by Firebase uid still matches
 *   shared_workspaces.owner_id; membership is checked afterwards).
 * - anything else (unknown id, ambiguous subject): unchanged, so
 *   the permission check below refuses it exactly as before.
 */
export async function normalizeWorkspaceOwnerId(
  client: QueryClient,
  actorId: string,
  requested: string | null | undefined,
): Promise<string> {
  const candidate = (requested || '').trim() || actorId;
  if (candidate === actorId) return actorId;
  // [2026-12-19] 'guest' is the client's local-only scope, not an
  // account. Records queued as guest then flushed after sign-in
  // carry workspaceOwnerId='guest'; they are the signed-in actor's
  // own device records (guest migration), so normalise to the
  // actor. No privilege gain: the actor could send the same
  // payload naming themselves, and shared access still requires
  // membership below.
  if (candidate === 'guest') return actorId;
  const res = await client.query<{ account_id: string }>(
    'SELECT DISTINCT account_id FROM public.user_identities WHERE provider_subject = $1',
    [candidate],
  );
  const accountIds = res.rows.map((r) => r.account_id);
  if (accountIds.includes(actorId)) return actorId;
  if (accountIds.length === 1) return accountIds[0];
  return candidate;
}

/** Owner of an active shared workspace, or null. Lookup only —
 *  permission is still decided by the resolver below. */
export async function sharedWorkspaceOwnerId(client: QueryClient, sharedWorkspaceId: string | null | undefined): Promise<string | null> {
  const id = (sharedWorkspaceId || '').trim();
  if (!id) return null;
  const res = await client.query<{ owner_id: string }>(
    "SELECT owner_id FROM public.shared_workspaces WHERE id = $1 AND status = 'active'", [id]);
  return res.rows[0]?.owner_id ?? null;
}

export async function resolveWalletScopeAndPermission(
  client: QueryClient,
  actorId: string,
  requestedWorkspaceOwnerId: string | null | undefined,
  walletId: string,
  requiredPerm: LedgerPermission,
  opts: { sharedWorkspaceId?: string | null; transactionId?: string | null; existingWalletId?: string | null } = {},
): Promise<{ ok: true; ownerId: string; sharedWorkspaceId: string | null } | { ok: false; code: string }> {
  const candidateOwner = await normalizeWorkspaceOwnerId(client, actorId, requestedWorkspaceOwnerId);
  const sharedWorkspaceId = (opts.sharedWorkspaceId || '').trim() || null;
  // Check if wallet is owned directly by actor
  if (candidateOwner === actorId && !sharedWorkspaceId) {
    const own = await client.query<{ id: string; shared_workspace_id: string | null }>(
      'SELECT id, shared_workspace_id FROM public.wallets WHERE owner_id = $1 AND id = $2',
      [actorId, walletId],
    );
    if (own.rows[0]) {
      return { ok: true, ownerId: actorId, sharedWorkspaceId: own.rows[0].shared_workspace_id };
    }
  }

  // A named shared workspace the actor OWNS is own access even
  // with no membership row (owners are not guaranteed one); one
  // owned by somebody else must pass membership below, never the
  // own-wallet fallback. [2026-12-20] Owning the workspace is not
  // enough: the workspace's wallet row must belong to the actor
  // (a shared_workspaces row pointing at a foreign/missing wallet
  // must not mint records under that walletId), and the requested
  // walletId must be that wallet in an exact known form or another
  // wallet row the actor owns — never an arbitrary/foreign id that
  // a later raw-walletId write could land on. The one exception is
  // an existing entry edited under its unchanged walletId whose
  // wallet row is gone (orphan cleanup, as below).
  let namedSharedOwner: string | null = null;
  if (sharedWorkspaceId) {
    const named = await client.query<{ owner_id: string; wallet_id: string }>(
      "SELECT owner_id, wallet_id FROM public.shared_workspaces WHERE id = $1 AND status = 'active'",
      [sharedWorkspaceId],
    );
    namedSharedOwner = named.rows[0]?.owner_id ?? null;
    if (namedSharedOwner === actorId) {
      const sharedWalletId = named.rows[0].wallet_id;
      const exactSharedForms = new Set([
        sharedWalletId,
        sharedWorkspaceId,
        `${actorId}_wallet_${sharedWalletId}`,
        `shared_${sharedWorkspaceId}`,
        `shared_${actorId}_${sharedWalletId}`,
      ]);
      const unchangedExisting = Boolean(opts.existingWalletId && walletId === opts.existingWalletId);
      const walletRow = await client.query<{ id: string }>(
        'SELECT id FROM public.wallets WHERE owner_id = $1 AND id = $2',
        [actorId, exactSharedForms.has(walletId) ? sharedWalletId : walletId],
      );
      if (walletRow.rows[0] && (exactSharedForms.has(walletId) || walletRow.rows[0].id === walletId)) {
        return { ok: true, ownerId: actorId, sharedWorkspaceId };
      }
      if (unchangedExisting && exactSharedForms.has(walletId)) {
        return { ok: true, ownerId: actorId, sharedWorkspaceId };
      }
      console.warn('[ledger] WALLET_ACCESS_DENIED', JSON.stringify({
        sub: actorId, walletId, sharedWorkspaceId,
        transactionId: opts.transactionId || null, requiredPerm,
      }));
      return { ok: false, code: 'WALLET_ACCESS_DENIED' };
    }
  }

  // Otherwise check shared workspace membership. [v7.7.64] The
  // client's sharedWorkspaceId is honoured (it was ignored), and
  // when a DIFFERENT owner was explicitly requested the workspace
  // must belong to that (normalised) owner. When no other owner was
  // requested (shared writes may carry no ownerUid, or the member's
  // own uid) membership + wallet/shared id govern, as before.
  // Membership and permission requirements are unchanged.
  // [2026-12-20] Wallet matching is exact-form only (raw id,
  // shared doc id, owner_wallet_raw, shared_-prefixed variants).
  // The old `$2 LIKE '%' || sw.wallet_id` suffix match treated
  // %/_ in wallet_id as wildcards and accepted any id merely
  // ENDING in the shared wallet id.
  const sharedRes = await client.query<{
    shared_workspace_id: string;
    owner_id: string;
    permissions: Record<string, boolean>;
    role: string;
  }>(
    `SELECT sw.id AS shared_workspace_id, sw.owner_id, swm.permissions, swm.role
       FROM public.shared_workspaces sw
       JOIN public.shared_workspace_members swm ON swm.shared_workspace_id = sw.id
      WHERE swm.member_account_id = $1
        AND sw.status = 'active'
        AND ($4::text IS NULL OR sw.owner_id = $4)
        AND (
          ($3::text IS NOT NULL AND sw.id = $3)
          OR ($3::text IS NULL AND (sw.wallet_id = $2 OR sw.id = $2 OR sw.owner_id || '_wallet_' || sw.wallet_id = $2 OR 'shared_' || sw.id = $2 OR 'shared_' || sw.owner_id || '_' || sw.wallet_id = $2))
        )
      LIMIT 1`,
    [actorId, walletId, sharedWorkspaceId, candidateOwner !== actorId ? candidateOwner : null],
  );
  const sw = sharedRes.rows[0];
  if (sw) {
    if (sw.owner_id === actorId || sw.role === 'owner' || sw.permissions?.[requiredPerm] === true) {
      return { ok: true, ownerId: sw.owner_id, sharedWorkspaceId: sw.shared_workspace_id };
    }
    return { ok: false, code: 'SHARED_WALLET_PERMISSION_DENIED' };
  }

  // [2026-12-20] No own-wallet fallback: a walletId with no wallet
  // row owned by the actor (foreign or unknown — RLS hides foreign
  // rows, so the two are indistinguishable and neither is leaked)
  // must not create a record. The one exception is an EXISTING
  // entry being edited/deleted under its unchanged walletId: the
  // entry already belongs to the workspace, and refusing would
  // strand orphan records (wallet row since removed) forever.
  if (candidateOwner === actorId && !namedSharedOwner
      && opts.existingWalletId && walletId === opts.existingWalletId) {
    return { ok: true, ownerId: actorId, sharedWorkspaceId: null };
  }
  if (candidateOwner === actorId && !namedSharedOwner) {
    console.warn('[ledger] WALLET_ACCESS_DENIED', JSON.stringify({
      sub: actorId, walletId, transactionId: opts.transactionId || null, requiredPerm,
    }));
    return { ok: false, code: 'WALLET_ACCESS_DENIED' };
  }
  // [v7.7.64] Diagnosable from the server log alone (ids only, no
  // secrets, no record content) — the user is never asked to run
  // diagnostics for a sync refusal.
  console.warn('[ledger] WORKSPACE_ACCESS_DENIED', JSON.stringify({
    sub: actorId,
    workspaceOwnerId: requestedWorkspaceOwnerId || null,
    normalizedOwnerId: candidateOwner,
    walletId,
    sharedWorkspaceId,
    transactionId: opts.transactionId || null,
    requiredPerm,
  }));
  return { ok: false, code: 'WORKSPACE_ACCESS_DENIED' };
}

/**
 * [v7.7.68] Returns true when a transaction id (or any _vN revision sharing
 * its base id) was terminally voided via DELETE/void tombstone and must not be
 * resurrected by a stale offline queue replay carrying a different date or id.
 * Call only AFTER resolveLatestActiveEntryId returned null AND permission check
 * succeeded.
 */
export async function isTerminallyVoidedTransaction(
  client: QueryClient,
  ownerId: string,
  candidateId: string,
): Promise<boolean> {
  const raw = String(candidateId || '').trim();
  if (!raw || !ownerId) return false;
  const baseId = raw.replace(/_v\d+$/, '');
  const idCandidates = baseId === raw ? [baseId] : [baseId, raw];

  const tombRes = await client.query<{ id: string }>(
    `SELECT id FROM public.tombstones
      WHERE owner_id = $1 AND entity_type = 'transactions' AND id = ANY($2::text[])
      LIMIT 1`,
    [ownerId, idCandidates],
  );
  if (tombRes.rows.length > 0) return true;

  const voidRes = await client.query<{ target_entry_id: string }>(
    `SELECT target_entry_id FROM public.journal_entry_voids
      WHERE owner_id = $1
        AND reason = 'void'
        AND replacement_entry_id IS NULL
        AND (target_entry_id = ANY($2::text[]) OR regexp_replace(target_entry_id, '_v[0-9]+$', '') = $3)
      LIMIT 1`,
    [ownerId, idCandidates, baseId],
  );
  return voidRes.rows.length > 0;
}
