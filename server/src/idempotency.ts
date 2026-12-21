/**
 * [v7.7.91] Server idempotency for mutating ledger/domain routes.
 *
 * A client queue task carries a persisted UUID key and sends it as
 * `Idempotency-Key` (preferred) or `X-Idempotency-Key`; the body
 * field `idempotencyKey` is accepted as a fallback. Scope is
 * account + endpoint (method + normalized path):
 * - first request claims the key, runs, and stores its 2xx result;
 * - a replay with the same payload returns the stored result
 *   verbatim (header `Idempotency-Replayed: true`), even in
 *   parallel — the duplicate waits for the in-flight claim;
 * - the same key with a DIFFERENT payload is 409
 *   IDEMPOTENCY_KEY_REUSED, never a silent second write;
 * - failed (non-2xx) attempts release the claim so the queue retry
 *   can run; claims expire after 30 days (expires_at).
 * Requests without a key keep the old behaviour untouched.
 */
import type { Context, Next } from 'hono';
import { sha256Hex } from './crypto/envelope.js';
import { withTenantTx } from './db.js';
import type { AuthVariables } from './middleware/auth.js';

export const IDEMPOTENCY_TTL_DAYS = 30;
const CLAIM_WAIT_MS = 15_000;
const CLAIM_POLL_MS = 100;
const STALE_CLAIM_MS = 120_000;

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isIdempotencyKey(value: unknown): value is string {
  return typeof value === 'string' && UUID_RE.test(value.trim());
}

/** Header wins (Idempotency-Key first); body field is the fallback. */
export function extractIdempotencyKey(
  headers: { get(name: string): string | null | undefined },
  bodyText: string,
): string | null {
  const fromHeader =
    headers.get('idempotency-key') || headers.get('x-idempotency-key') || '';
  if (fromHeader.trim()) return fromHeader.trim();
  if (bodyText) {
    try {
      const body = JSON.parse(bodyText);
      if (body && typeof body.idempotencyKey === 'string' && body.idempotencyKey.trim()) {
        return body.idempotencyKey.trim();
      }
    } catch {
      /* non-JSON body: no fallback key */
    }
  }
  return null;
}

/** `/api/v2/ledger/x` and `/ledger/x` are the same endpoint scope. */
export function normalizeEndpoint(method: string, path: string): string {
  const normalized = path.replace(/^\/api\/v2(?=\/)/, '');
  return `${method.toUpperCase()} ${normalized}`;
}

export function idempotencyRequestHash(
  method: string,
  pathWithQuery: string,
  bodyText: string,
): string {
  return sha256Hex(`${method.toUpperCase()}\n${pathWithQuery}\n${bodyText}`);
}

export type ClaimDecision =
  | { action: 'run' }
  | { action: 'replay'; status: number; body: unknown }
  | { action: 'conflict' }
  | { action: 'wait' }
  | { action: 'reclaim' };

/** Pure decision for an existing claim row (unit-tested). */
export function decideClaim(
  row: {
    request_hash: string;
    response_status: number | null;
    response_body: unknown;
    created_at: string | Date;
    expires_at: string | Date | null;
  } | null,
  requestHash: string,
  nowMs: number,
): ClaimDecision {
  if (!row) return { action: 'run' };
  if (row.expires_at && new Date(row.expires_at).getTime() <= nowMs) {
    return { action: 'reclaim' };
  }
  if (row.request_hash !== requestHash) return { action: 'conflict' };
  if (row.response_status != null && row.response_body != null) {
    return { action: 'replay', status: row.response_status, body: row.response_body };
  }
  // Claimed but no result yet: in flight, unless the claim is stale
  // (holder crashed) — then it may be taken over.
  if (nowMs - new Date(row.created_at).getTime() > STALE_CLAIM_MS) {
    return { action: 'reclaim' };
  }
  return { action: 'wait' };
}

interface ClaimRow {
  request_hash: string;
  response_status: number | null;
  response_body: unknown;
  created_at: string;
  expires_at: string | null;
}

async function readClaim(
  ownerId: string,
  endpoint: string,
  key: string,
): Promise<ClaimRow | null> {
  return withTenantTx({ userId: ownerId }, async (client) => {
    const r = await client.query<ClaimRow>(
      `SELECT request_hash, response_status, response_body, created_at, expires_at
         FROM public.idempotency_keys
        WHERE owner_id = $1 AND endpoint = $2 AND idempotency_key = $3`,
      [ownerId, endpoint, key],
    );
    return r.rows[0] || null;
  });
}

async function tryClaim(
  ownerId: string,
  endpoint: string,
  key: string,
  requestHash: string,
): Promise<boolean> {
  return withTenantTx({ userId: ownerId }, async (client) => {
    const r = await client.query(
      `INSERT INTO public.idempotency_keys
         (owner_id, endpoint, idempotency_key, request_hash, expires_at)
       VALUES ($1, $2, $3, $4, now() + ($5 || ' days')::interval)
       ON CONFLICT (owner_id, endpoint, idempotency_key) DO NOTHING
       RETURNING idempotency_key`,
      [ownerId, endpoint, key, requestHash, String(IDEMPOTENCY_TTL_DAYS)],
    );
    return r.rows.length > 0;
  });
}

async function deleteClaim(ownerId: string, endpoint: string, key: string): Promise<void> {
  await withTenantTx({ userId: ownerId }, async (client) => {
    await client.query(
      `DELETE FROM public.idempotency_keys
        WHERE owner_id = $1 AND endpoint = $2 AND idempotency_key = $3`,
      [ownerId, endpoint, key],
    );
  }).catch(() => {});
}

export async function idempotencyMiddleware(
  c: Context<{ Variables: Partial<AuthVariables> }>,
  next: Next,
): Promise<Response | void> {
  const method = c.req.method.toUpperCase();
  if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') {
    return next();
  }
  const auth = c.get('auth');
  if (!auth?.sub) return next(); // requireAuth owns the 401

  const bodyText = await c.req.raw.clone().text().catch(() => '');
  const key = extractIdempotencyKey(
    { get: (name) => c.req.header(name) },
    bodyText,
  );
  if (!key) return next();
  if (!isIdempotencyKey(key)) {
    return c.json({ error: 'IDEMPOTENCY_KEY_INVALID' }, 400);
  }

  const url = new URL(c.req.url);
  const endpoint = normalizeEndpoint(method, url.pathname);
  const pathWithQuery = `${normalizeEndpoint(method, url.pathname).slice(method.length + 1)}${url.search}`;
  const requestHash = idempotencyRequestHash(method, pathWithQuery, bodyText);
  const ownerId = auth.sub;

  // Claim-first: exactly one of N parallel duplicates runs the
  // handler; the rest replay its stored result.
  const deadline = Date.now() + CLAIM_WAIT_MS;
  for (;;) {
    if (await tryClaim(ownerId, endpoint, key, requestHash)) break;
    const row = await readClaim(ownerId, endpoint, key);
    const decision = decideClaim(row, requestHash, Date.now());
    if (decision.action === 'conflict') {
      return c.json({ error: 'IDEMPOTENCY_KEY_REUSED' }, 409);
    }
    if (decision.action === 'replay') {
      c.header('Idempotency-Replayed', 'true');
      return c.json(decision.body as any, decision.status as any);
    }
    if (decision.action === 'reclaim') {
      await deleteClaim(ownerId, endpoint, key);
      continue;
    }
    if (decision.action === 'run') continue; // row vanished; retry claim
    if (Date.now() >= deadline) {
      return c.json({ error: 'IDEMPOTENCY_IN_PROGRESS' }, 409);
    }
    await new Promise((resolve) => setTimeout(resolve, CLAIM_POLL_MS));
  }

  try {
    await next();
  } catch (err) {
    await deleteClaim(ownerId, endpoint, key);
    throw err;
  }

  const status = c.res.status;
  if (status >= 200 && status < 300) {
    const responseText = await c.res.clone().text().catch(() => '');
    let responseBody: unknown = null;
    try {
      responseBody = responseText ? JSON.parse(responseText) : { ok: true };
    } catch {
      responseBody = { ok: true };
    }
    await withTenantTx({ userId: ownerId }, async (client) => {
      await client.query(
        `UPDATE public.idempotency_keys
            SET response_status = $4, response_body = $5
          WHERE owner_id = $1 AND endpoint = $2 AND idempotency_key = $3`,
        [ownerId, endpoint, key, status, JSON.stringify(responseBody)],
      );
    }).catch((err) => {
      // The write itself landed; a failed result-store only loses
      // replay, and the entity-level guards still dedupe the retry.
      console.warn('[idempotency] result store failed:', err?.message || err);
    });
  } else {
    // Non-2xx: release so the queue retry (same key+payload) runs.
    await deleteClaim(ownerId, endpoint, key);
  }
}
