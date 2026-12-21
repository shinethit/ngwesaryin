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
import { withTenantTx } from './db.js';
import {
  CLAIM_POLL_MS,
  CLAIM_WAIT_MS,
  IDEMPOTENCY_TTL_DAYS,
  decideClaim,
  extractIdempotencyKey,
  idempotencyRequestHash,
  isIdempotencyKey,
  normalizeEndpoint,
} from './idempotencyCore.js';

export {
  IDEMPOTENCY_TTL_DAYS,
  decideClaim,
  extractIdempotencyKey,
  idempotencyRequestHash,
  isIdempotencyKey,
  normalizeEndpoint,
} from './idempotencyCore.js';
import type { AuthVariables } from './middleware/auth.js';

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
  // [v7.7.93] Re-entry guard: if a route pattern ever matches this
  // middleware twice for one request (e.g. '/transactions' plus
  // '/transactions/*' both matching POST /transactions), the second
  // run must not wait on the first run's own claim. Skip straight
  // through; the outer run owns claim/replay/store.
  const seen = c as unknown as {
    get: (k: string) => unknown;
    set: (k: string, v: unknown) => void;
  };
  if (seen.get('idempotencySeen')) return next();
  seen.set('idempotencySeen', true);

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
