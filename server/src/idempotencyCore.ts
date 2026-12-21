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
import { createHash } from 'node:crypto';

function sha256Hex(input: string): string {
  return createHash('sha256').update(input).digest('hex');
}

export const IDEMPOTENCY_TTL_DAYS = 30;
export const CLAIM_WAIT_MS = 15_000;
export const CLAIM_POLL_MS = 100;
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

