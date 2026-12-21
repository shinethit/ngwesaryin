// [2026-12-19] Light change-check stamp + SSE change notification.
//
// Anubis field test (v7.7.68): create/edit/delete sync worked but landed
// 2-4 minutes late on other devices because the only pull was the full
// /ledger/state snapshot on a slow client poll. Two server pieces fix the
// detection side:
//   1. GET /ledger/changes — cheap stamp compare (ETag / ?since=) so a
//      client can poll every few seconds without pulling the snapshot.
//   2. GET /ledger/events — SSE stream; a mutation publishes to Redis
//      pub/sub and every subscribed device is told within milliseconds,
//      then pulls state (or light-checks first).
//
// Redis pub/sub (not in-process) so notification keeps working if the API
// is ever scaled past the current single production instance. The
// per-workspace mutex in ledgerLock.ts is in-process and is only
// sufficient while production stays at one instance — see deployment
// notes. Publishing is fire-and-forget: a Redis outage must never fail a
// committed ledger write; clients fall back to light-check polling.

import type { PoolClient } from 'pg';
import { getRedis } from './db.js';
import {
  computeChangeStamp,
  ownerChannel,
  sharedChannel,
  type ChangeStampRow,
} from './syncStamp.js';

export { stampEtag, stampMatches, ownerChannel, sharedChannel } from './syncStamp.js';

/**
 * Workspace change stamp for everything /ledger/state can return for this
 * user: own rows plus shared-workspace journal entries they are a member
 * of. One aggregate query; counts catch inserts/deletes that share a
 * timestamp, max_ts catches updates.
 */
export async function computeWorkspaceStamp(
  client: PoolClient,
  userId: string,
): Promise<string> {
  const res = await client.query<ChangeStampRow>(
    `WITH sw AS (
       SELECT shared_workspace_id AS id FROM public.shared_workspace_members
        WHERE member_account_id = $1
     )
     SELECT 'journal_entries' AS table_name, COUNT(*)::text AS row_count,
            MAX(created_at)::text AS max_ts
       FROM public.journal_entries
      WHERE owner_id = $1 OR shared_workspace_id IN (SELECT id FROM sw)
     UNION ALL
     SELECT 'journal_entry_voids', COUNT(*)::text, MAX(voided_at)::text
       FROM public.journal_entry_voids WHERE owner_id = $1
     UNION ALL
     SELECT 'wallets', COUNT(*)::text, MAX(updated_at)::text
       FROM public.wallets WHERE owner_id = $1
     UNION ALL
     SELECT 'categories', COUNT(*)::text, MAX(updated_at)::text
       FROM public.categories WHERE owner_id = $1
     UNION ALL
     SELECT 'budgets', COUNT(*)::text, MAX(updated_at)::text
       FROM public.budgets WHERE owner_id = $1
     UNION ALL
     SELECT 'debts', COUNT(*)::text, MAX(updated_at)::text
       FROM public.debts WHERE owner_id = $1
     UNION ALL
     SELECT 'savings_pots', COUNT(*)::text, MAX(updated_at)::text
       FROM public.savings_pots WHERE owner_id = $1
     UNION ALL
     SELECT 'tombstones', COUNT(*)::text, MAX(deleted_at)::text
       FROM public.tombstones WHERE owner_id = $1
     UNION ALL
     SELECT 'accounts', version::text, updated_at::text
       FROM public.accounts WHERE id = $1`,
    [userId],
  );
  return computeChangeStamp(res.rows);
}

/** Shared workspace ids the user belongs to (for SSE subscription scope). */
export async function memberSharedWorkspaceIds(
  client: PoolClient,
  userId: string,
): Promise<string[]> {
  const res = await client.query<{ shared_workspace_id: string }>(
    `SELECT shared_workspace_id FROM public.shared_workspace_members
      WHERE member_account_id = $1`,
    [userId],
  );
  return res.rows.map((r) => r.shared_workspace_id);
}

/**
 * Notify subscribers that a workspace changed. Call AFTER the mutation
 * transaction commits. Never throws.
 */
export async function publishLedgerChanged(params: {
  ownerId: string;
  sharedWorkspaceId?: string | null;
  actorId?: string;
}): Promise<void> {
  try {
    const payload = JSON.stringify({
      type: 'ledger-changed',
      ownerId: params.ownerId,
      sharedWorkspaceId: params.sharedWorkspaceId || null,
      actorId: params.actorId || null,
      at: new Date().toISOString(),
    });
    const redis = getRedis();
    await redis.publish(ownerChannel(params.ownerId), payload);
    if (params.sharedWorkspaceId) {
      await redis.publish(sharedChannel(params.sharedWorkspaceId), payload);
    }
  } catch {
    // Notification is best-effort; light-check polling is the fallback.
  }
}
