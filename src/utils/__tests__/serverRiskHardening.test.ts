// [2026-12-19] Nay Lin seq 26 remaining server risks.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { decideShareAccess } from '../../../server/src/shareGuard';
import { classifyPgError } from '../../../server/src/pgError';

const read = (rel: string) => readFileSync(new URL(rel, import.meta.url), 'utf8');

describe('share ownership guard', () => {
  const base = { actorId: 'owner1', walletId: 'w1', walletOwnerId: 'owner1', existingOwnerId: null, existingWalletId: null };
  it('allows owner creating a new share', () => {
    expect(decideShareAccess(base)).toEqual({ ok: true });
  });
  it('allows owner updating own existing share', () => {
    expect(decideShareAccess({ ...base, existingOwnerId: 'owner1', existingWalletId: 'w1' })).toEqual({ ok: true });
  });
  it('rejects non-owner wallet', () => {
    expect(decideShareAccess({ ...base, walletOwnerId: null })).toMatchObject({ ok: false, status: 404 });
  });
  it('rejects hijacking another owner sharedDocId', () => {
    expect(decideShareAccess({ ...base, existingOwnerId: 'victim', existingWalletId: 'w9' }))
      .toMatchObject({ ok: false, status: 403, error: 'SHARED_WALLET_FORBIDDEN' });
  });
  it('rejects rebinding own sharedDocId to a different wallet', () => {
    expect(decideShareAccess({ ...base, existingOwnerId: 'owner1', existingWalletId: 'w2' }))
      .toMatchObject({ ok: false, status: 403 });
  });
  it('share route applies the guard before member rewrite', () => {
    const src = read('../../../server/src/routes/domains.ts');
    expect(src.indexOf('decideShareAccess({')).toBeLessThan(src.indexOf('DELETE FROM public.shared_workspace_members'));
  });
});

describe('pg error classification', () => {
  it('maps RLS deny to terminal 403', () => {
    expect(classifyPgError({ code: '42501' })).toEqual({ status: 403, error: 'FORBIDDEN' });
  });
  it('maps exhausted serialization to retryable 503', () => {
    expect(classifyPgError({ code: '40001' })?.status).toBe(503);
    expect(classifyPgError({ code: '40P01' })?.status).toBe(503);
  });
  it('leaves unknown errors as 500', () => {
    expect(classifyPgError(new Error('boom'))).toBeNull();
    expect(classifyPgError({ code: 'XX000' })).toBeNull();
  });
});

describe('membership backfill + lock coverage (source invariants)', () => {
  it('register, password login and exchange link pending memberships (v7.7.98 native link fix)', () => {
    const src = read('../../../server/src/routes/auth.ts');
    expect(src.match(/linkPendingSharedMemberships\(client/g)?.length).toBe(3);
  });
  it('every SERIALIZABLE domain tx runs under the ledger lock', () => {
    const src = read('../../../server/src/routes/domains.ts');
    const serializable = src.match(/isolationLevel: 'SERIALIZABLE'/g)?.length || 0;
    const locked = src.match(/withLedgerOwnerLock\(resolveLedgerLockKey/g)?.length || 0;
    expect(locked).toBeGreaterThanOrEqual(serializable);
  });
  it('domain mutations publish SSE change notifications', () => {
    const src = read('../../../server/src/routes/domains.ts');
    expect(src.match(/notifyOwnChanged\(auth\.sub/g)?.length).toBeGreaterThanOrEqual(10);
  });
});

import { isStaleUpsert } from '../../../server/src/upsertIdempotency';
import { runWithTxRetry } from '../../../server/src/txRetry';

describe('stale upsert version guard', () => {
  it('blocks expectedVersion mismatch', () => {
    expect(isStaleUpsert({ expectedVersion: 1 }, { version: 2 })).toBe(true);
    expect(isStaleUpsert({ expectedVersion: 2 }, { version: 2 })).toBe(false);
  });
  it('blocks older updatedAt than stored entry', () => {
    expect(isStaleUpsert({ updatedAt: 1000 }, { entry_timestamp_ms: 2000 })).toBe(true);
    expect(isStaleUpsert({ updatedAt: 3000 }, { entry_timestamp_ms: 2000 })).toBe(false);
  });
  it('missing fields never block (older clients)', () => {
    expect(isStaleUpsert({}, { version: 5, entry_timestamp_ms: 2000 })).toBe(false);
    expect(isStaleUpsert({ updatedAt: 1000 }, {})).toBe(false);
  });
});

describe('tx retry full-jitter backoff', () => {
  it('sleeps within [0, min(1000, 50*2^attempt)] and eventually succeeds', async () => {
    const sleeps: number[] = [];
    let calls = 0;
    const out = await runWithTxRetry(
      async () => {
        calls += 1;
        if (calls < 4) throw Object.assign(new Error('serialize'), { code: '40001' });
        return 'ok';
      },
      { sleep: async (ms) => { sleeps.push(ms); }, random: () => 0.999 },
    );
    expect(out).toBe('ok');
    expect(sleeps.length).toBe(3);
    expect(sleeps[0]).toBeLessThanOrEqual(50);
    expect(sleeps[1]).toBeLessThanOrEqual(100);
    expect(sleeps[2]).toBeLessThanOrEqual(200);
  });
  it('does not retry non-retryable errors', async () => {
    let calls = 0;
    await expect(runWithTxRetry(async () => { calls += 1; throw Object.assign(new Error('rls'), { code: '42501' }); },
      { sleep: async () => {} })).rejects.toThrow('rls');
    expect(calls).toBe(1);
  });
});
