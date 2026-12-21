/**
 * [v7.7.91] Queue dedupe + idempotency key.
 * Client: one pending task per entity (latest payload wins, delete
 * supersedes upsert, upsert never cancels delete), a persisted UUID
 * key per task (same payload keeps it, changed payload rotates it),
 * and a successor queued behind an in-flight task instead of
 * replacing it (the old in-place replace lost the newer payload
 * when the in-flight task's success cleanup removed by id).
 * Server: claim decision (replay / 409 conflict / wait / reclaim),
 * header extraction, endpoint scope, migration + wiring pins.
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { readFileSync } from 'node:fs';
import {
  coalesceQueueTasks,
  isUuid,
  newIdempotencyKey,
  payloadsEqual,
} from '../utils/queueDedupe';
import {
  decideClaim,
  extractIdempotencyKey,
  idempotencyRequestHash,
  isIdempotencyKey,
  normalizeEndpoint,
} from '../../server/src/idempotencyCore';

const h = vi.hoisted(() => {
  const store = new Map<string, string>();
  const installStorage = () => {
    const storage = {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => void store.set(k, String(v)),
      removeItem: (k: string) => void store.delete(k),
      clear: () => store.clear(),
      key: (i: number) => [...store.keys()][i] ?? null,
      get length() {
        return store.size;
      },
    };
    (globalThis as any).localStorage = storage;
    (globalThis as any).window = {
      localStorage: storage,
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => true,
      navigator: { onLine: true },
    };
    (globalThis as any).document = { addEventListener: () => {}, visibilityState: 'visible' };
    Object.defineProperty(globalThis, 'navigator', { value: { onLine: true }, configurable: true });
  };
  installStorage();
  return {
    store,
    installStorage,
    executed: [] as any[],
    gate: null as null | { promise: Promise<any>; resolve: (v: any) => void },
  };
});

vi.mock('firebase/firestore', () => ({
  doc: (_db: any, ...parts: string[]) => ({ path: parts.join('/') }),
  setDoc: vi.fn(async () => {}),
  waitForPendingWrites: vi.fn(async () => {}),
  writeBatch: vi.fn(() => ({ set: vi.fn(), commit: vi.fn(async () => {}) })),
}));
vi.mock('./firebase', () => ({
  auth: { currentUser: { uid: 'u1' } },
  cleanForFirestore: (x: any) => x,
  db: {},
  handleFirestoreError: vi.fn(),
  isPermissionError: () => false,
  isQuotaExhausted: () => false,
  OperationType: { DELETE: 'delete', WRITE: 'write' },
  withTimeout: (p: Promise<any>) => p,
}));
vi.mock('./syncTransport', () => ({
  executeSyncTask: vi.fn(async (task: any) => {
    h.executed.push({ ...task });
    if (h.gate) return h.gate.promise;
    return { outcome: 'confirmed' };
  }),
}));
vi.mock('./dbEngine', () => ({ isPostgresEngine: () => false }));
vi.mock('./postgresApiClient', () => ({
  getInMemoryAccessToken: () => null,
  subscribeAccessTokenPresence: () => () => {},
}));

const read = (rel: string) => readFileSync(new URL(rel, import.meta.url), 'utf8');

function task(over: Partial<any> = {}): any {
  return {
    id: 't1',
    entityType: 'transactions',
    entityId: 'tx1',
    operation: 'upsert',
    data: { id: 'tx1', amount: 100 },
    targetUid: 'u1',
    timestamp: 1,
    retryCount: 0,
    status: 'pending',
    ...over,
  };
}

describe('coalesceQueueTasks (persisted duplicates)', () => {
  it('latest upsert wins, one task per entity', () => {
    const out = coalesceQueueTasks([
      task({ id: 'a', data: { id: 'tx1', amount: 100 } }),
      task({ id: 'b', data: { id: 'tx1', amount: 200 } }),
      task({ id: 'c', entityId: 'tx2', data: { id: 'tx2', amount: 5 } }),
    ]);
    expect(out).toHaveLength(2);
    expect(out[0].data.amount).toBe(200);
    expect(isUuid(out[0].idempotencyKey)).toBe(true);
  });

  it('delete supersedes upsert; upsert after delete is dropped', () => {
    const out = coalesceQueueTasks([
      task({ id: 'a' }),
      task({ id: 'b', operation: 'delete', data: undefined }),
      task({ id: 'c', data: { id: 'tx1', amount: 999 } }),
    ]);
    expect(out).toHaveLength(1);
    expect(out[0].operation).toBe('delete');
  });

  it('exact duplicate keeps the first key; changed payload rotates it', () => {
    const key = newIdempotencyKey();
    const same = coalesceQueueTasks([
      task({ id: 'a', idempotencyKey: key }),
      task({ id: 'b', idempotencyKey: newIdempotencyKey() }),
    ]);
    expect(same).toHaveLength(1);
    expect(same[0].idempotencyKey).toBe(key);

    const changed = coalesceQueueTasks([
      task({ id: 'a', idempotencyKey: key }),
      task({ id: 'b', data: { id: 'tx1', amount: 200 } }),
    ]);
    expect(changed[0].idempotencyKey).not.toBe(key);
    expect(isUuid(changed[0].idempotencyKey)).toBe(true);
  });

  it('same entity under another targetUid is a different task', () => {
    const out = coalesceQueueTasks([task({ id: 'a' }), task({ id: 'b', targetUid: 'u2' })]);
    expect(out).toHaveLength(2);
  });

  it('payload equality ignores key order', () => {
    expect(payloadsEqual({ a: 1, b: { c: 2, d: 3 } }, { b: { d: 3, c: 2 }, a: 1 })).toBe(true);
    expect(payloadsEqual({ a: 1 }, { a: 2 })).toBe(false);
  });
});

describe('SyncQueueManager dedupe + keys', () => {
  beforeEach(() => {
    h.store.clear();
    h.store.set('__ngwe_last_scope', 'u1');
    h.installStorage();
    h.executed = [];
    h.gate = null;
    vi.resetModules();
  });

  async function freshQueue() {
    const storageMod = await import('../utils/storage');
    storageMod.setStorageScope('u1');
    const { SyncQueueManager } = await import('./syncQueue');
    return new SyncQueueManager();
  }

  it('re-enqueue same entity+payload: one task, same key, persisted', async () => {
    const q = await freshQueue();
    const data = { id: 'tx1', amount: 100, walletId: 'w1', type: 'expense' };
    q.enqueue('transactions', 'tx1', 'upsert', 'u1', data);
    const key1 = q.getQueue()[0].idempotencyKey;
    q.enqueue('transactions', 'tx1', 'upsert', 'u1', { ...data });
    expect(q.getQueue()).toHaveLength(1);
    expect(q.getQueue()[0].idempotencyKey).toBe(key1);
    const persisted = JSON.parse(h.store.get('_u_u1_ngwe_transactional_sync_queue')!);
    expect(persisted[0].idempotencyKey).toBe(key1);
  });

  it('changed payload: latest wins and the key rotates', async () => {
    const q = await freshQueue();
    q.enqueue('transactions', 'tx1', 'upsert', 'u1', { amount: 100, walletId: 'w1', type: 'expense' });
    const key1 = q.getQueue()[0].idempotencyKey;
    q.enqueue('transactions', 'tx1', 'upsert', 'u1', { amount: 200, walletId: 'w1', type: 'expense' });
    expect(q.getQueue()).toHaveLength(1);
    expect(q.getQueue()[0].data.amount).toBe(200);
    expect(q.getQueue()[0].idempotencyKey).not.toBe(key1);
  });

  it('delete supersedes pending upsert; later upsert cannot cancel it', async () => {
    const q = await freshQueue();
    q.enqueue('debts', 'd1', 'upsert', 'u1', { amount: 50 });
    q.enqueue('debts', 'd1', 'delete', 'u1');
    expect(q.getQueue()).toHaveLength(1);
    expect(q.getQueue()[0].operation).toBe('delete');
    q.enqueue('debts', 'd1', 'upsert', 'u1', { amount: 60 });
    expect(q.getQueue()).toHaveLength(1);
    expect(q.getQueue()[0].operation).toBe('delete');
  });

  it('enqueueBatch coalesces duplicates inside the batch', async () => {
    const q = await freshQueue();
    q.enqueueBatch([
      { entityType: 'wallets', entityId: 'w1', operation: 'upsert', targetUid: 'u1', data: { name: 'A' } },
      { entityType: 'wallets', entityId: 'w1', operation: 'upsert', targetUid: 'u1', data: { name: 'B' } },
      { entityType: 'wallets', entityId: 'w1', operation: 'upsert', targetUid: 'u1', data: { name: 'B' } },
    ]);
    expect(q.getQueue()).toHaveLength(1);
    expect(q.getQueue()[0].data.name).toBe('B');
    expect(isUuid(q.getQueue()[0].idempotencyKey)).toBe(true);
  });

  it('successor behind an in-flight task is not lost on its success', async () => {
    const q = await freshQueue();
    let resolveGate!: (v: any) => void;
    h.gate = { promise: new Promise((r) => (resolveGate = r)), resolve: resolveGate };
    q.enqueue('transactions', 'tx1', 'upsert', 'u1', { amount: 100, walletId: 'w1', type: 'expense' });
    const drain = q.processQueue();
    // Let the first task reach the executor (in_progress).
    await vi.waitFor(() => expect(h.executed).toHaveLength(1));
    q.enqueue('transactions', 'tx1', 'upsert', 'u1', { amount: 200, walletId: 'w1', type: 'expense' });
    expect(q.getQueue()).toHaveLength(2);
    h.gate = null;
    resolveGate({ outcome: 'confirmed' });
    await drain;
    // Both payloads executed in order; nothing left queued.
    expect(h.executed.map((t) => t.data.amount)).toEqual([100, 200]);
    expect(h.executed[0].idempotencyKey).not.toBe(h.executed[1].idempotencyKey);
    expect(q.getQueue()).toHaveLength(0);
  });

  it('persisted duplicates coalesce on load', async () => {
    h.store.set(
      '_u_u1_ngwe_transactional_sync_queue',
      JSON.stringify([
        task({ id: 'a', data: { id: 'tx1', amount: 100 } }),
        task({ id: 'b', data: { id: 'tx1', amount: 200 } }),
      ]),
    );
    const q = await freshQueue();
    expect(q.getQueue()).toHaveLength(1);
    expect(q.getQueue()[0].data.amount).toBe(200);
  });
});

describe('server idempotency claim decision', () => {
  const now = Date.parse('2026-12-21T12:00:00Z');
  const row = (over: Partial<any> = {}) => ({
    request_hash: 'h1',
    response_status: 200,
    response_body: { ok: true, id: 'tx1' },
    created_at: new Date(now - 1000).toISOString(),
    expires_at: new Date(now + 86400000).toISOString(),
    ...over,
  });

  it('no row runs; same hash replays stored result', () => {
    expect(decideClaim(null, 'h1', now)).toEqual({ action: 'run' });
    expect(decideClaim(row(), 'h1', now)).toEqual({
      action: 'replay',
      status: 200,
      body: { ok: true, id: 'tx1' },
    });
  });

  it('same key + different payload hash conflicts (409)', () => {
    expect(decideClaim(row(), 'h2', now)).toEqual({ action: 'conflict' });
  });

  it('in-flight claim waits; stale or expired claim is reclaimable', () => {
    expect(decideClaim(row({ response_status: null, response_body: null }), 'h1', now)).toEqual({
      action: 'wait',
    });
    expect(
      decideClaim(
        row({ response_status: null, response_body: null, created_at: new Date(now - 121000).toISOString() }),
        'h1',
        now,
      ),
    ).toEqual({ action: 'reclaim' });
    expect(decideClaim(row({ expires_at: new Date(now - 1).toISOString() }), 'h1', now)).toEqual({
      action: 'reclaim',
    });
  });

  it('header extraction prefers Idempotency-Key, then X-, then body', () => {
    const headers = (m: Record<string, string>) => ({ get: (n: string) => m[n] ?? null });
    const k1 = newIdempotencyKey();
    const k2 = newIdempotencyKey();
    expect(extractIdempotencyKey(headers({ 'idempotency-key': k1, 'x-idempotency-key': k2 }), '')).toBe(k1);
    expect(extractIdempotencyKey(headers({ 'x-idempotency-key': k2 }), '')).toBe(k2);
    expect(extractIdempotencyKey(headers({}), JSON.stringify({ idempotencyKey: k1 }))).toBe(k1);
    expect(extractIdempotencyKey(headers({}), '{}')).toBeNull();
    expect(isIdempotencyKey(k1)).toBe(true);
    expect(isIdempotencyKey('not-a-uuid')).toBe(false);
  });

  it('endpoint scope normalizes /api/v2; hash covers method+path+body', () => {
    expect(normalizeEndpoint('post', '/api/v2/ledger/transactions/upsert')).toBe(
      'POST /ledger/transactions/upsert',
    );
    expect(normalizeEndpoint('POST', '/ledger/transactions/upsert')).toBe(
      'POST /ledger/transactions/upsert',
    );
    const a = idempotencyRequestHash('POST', '/ledger/transactions/upsert', '{"amount":100}');
    const b = idempotencyRequestHash('POST', '/ledger/transactions/upsert', '{"amount":200}');
    expect(a).not.toBe(b);
  });
});

describe('wiring pins', () => {
  it('middleware mounted on ledger mutations + domains, CORS allows the header', () => {
    const ledger = read('../../server/src/routes/ledger.ts');
    expect(ledger).toContain("ledgerRoutes.use(p, requireAuth, idempotencyMiddleware)");
    expect(ledger).toContain('ON CONFLICT (owner_id, endpoint, idempotency_key)');
    const domains = read('../../server/src/routes/domains.ts');
    expect(domains).toContain("domainRoutes.use('*', idempotencyMiddleware)");
    const index = read('../../server/src/index.ts');
    expect(index).toContain("'Idempotency-Key'");
  });

  it('migration 012 scopes the PK per endpoint and adds TTL', () => {
    const sql = read('../../server/sql/012_idempotency_scope_ttl.sql');
    expect(sql).toContain('PRIMARY KEY (owner_id, endpoint, idempotency_key)');
    expect(sql).toContain('expires_at');
  });

  it('proxy-secret gate + Pages header forwarding', () => {
    const index = read('../../server/src/index.ts');
    expect(index).toContain('PROXY_SECRET_REQUIRED');
    expect(index).toContain('internalProxySecretPrevious');
    const proxy = read('../../functions/api/v2/[[path]].ts');
    expect(proxy).toContain("'idempotency-key'");
  });

  it('client sends the queue key as Idempotency-Key header', () => {
    const api = read('./postgresApiClient.ts');
    expect(api).toContain("headers.set('Idempotency-Key', options.idempotencyKey)");
    const transport = read('./syncTransport.ts');
    expect(transport).toContain('routeSetDocToPostgres(path, payload, task.idempotencyKey)');
    expect(transport).toContain('routeDeleteDocToPostgres(path, task.idempotencyKey)');
  });
});
