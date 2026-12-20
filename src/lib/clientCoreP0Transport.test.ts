/**
 * Client-core P0 (transport part) — syncTransport confirmation rules.
 *
 * P0-1: a resolved SDK setDoc() is local acceptance only; 'confirmed'
 * needs the waitForPendingWrites() server ack or a REST fallback
 * success. No ack + no REST success => 'local' (queue task stays).
 * P0-2: in a routable Postgres session, a PG-owned path the PG route
 * did not confirm is 'failed' — never a Firestore fallthrough.
 * Non-owned paths still go to Firestore.
 *
 * Lightweight unit mocks only; isPostgresOwnedPath below is a test
 * double implementing the owned-path spec for the router export.
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';

const h = vi.hoisted(() => ({
  ack: 'ok' as 'ok' | 'hang' | 'reject',
  sdkSetDoc: 'ok' as 'ok' | 'throw',
  restTx: 'fail' as 'ok' | 'fail',
  restSharedTx: 'fail' as 'ok' | 'fail',
  pgEngine: false,
  pgToken: null as string | null,
  pgCanRoute: false,
  pgRouted: false,
  calls: { setDoc: 0, deleteDoc: 0, waitForPendingWrites: 0, restTx: 0, restSharedTx: 0, pgRouteSet: 0, pgRouteDelete: 0 },
}));

vi.mock('firebase/firestore', () => ({
  doc: (_db: any, ...parts: string[]) => ({ path: parts.join('/') }),
  setDoc: vi.fn(async () => {
    h.calls.setDoc++;
    if (h.sdkSetDoc === 'throw') throw new Error('sdk unavailable');
  }),
  deleteDoc: vi.fn(async () => {
    h.calls.deleteDoc++;
  }),
  waitForPendingWrites: vi.fn(() => {
    h.calls.waitForPendingWrites++;
    if (h.ack === 'hang') return new Promise<void>(() => {});
    if (h.ack === 'reject') return Promise.reject(new Error('ack failed'));
    return Promise.resolve();
  }),
}));

vi.mock('./firebase', () => ({
  auth: { currentUser: { uid: 'u1' } },
  cleanForFirestore: (x: any) => x,
  db: {},
  handleFirestoreError: vi.fn(),
  isPermissionError: () => false,
  isQuotaExhausted: () => false,
  OperationType: { DELETE: 'delete', WRITE: 'write' },
  // Cap the timeout so the ack-hang cases do not wait the real 6s.
  withTimeout: (promise: Promise<any>, ms: number, message?: string) =>
    Promise.race([
      promise,
      new Promise((_resolve, reject) =>
        setTimeout(() => reject(new Error(message || 'timeout')), Math.min(ms, 25))
      ),
    ]),
}));

vi.mock('./dbEngine', () => ({
  isPostgresEngine: () => h.pgEngine,
}));

vi.mock('./postgresApiClient', () => ({
  getInMemoryAccessToken: () => h.pgToken,
}));

vi.mock('./postgresDocRouter', () => ({
  canRouteDocToPostgres: () => h.pgCanRoute,
  routeSetDocToPostgres: vi.fn(async () => {
    h.calls.pgRouteSet++;
    return h.pgRouted;
  }),
  routeDeleteDocToPostgres: vi.fn(async () => {
    h.calls.pgRouteDelete++;
    return h.pgRouted;
  }),
  // Test double for the part-B export, per the owned-path spec.
  isPostgresOwnedPath: (path: string) => {
    const parts = path.split('/').filter(Boolean);
    const ownedCollections = [
      'transactions', 'wallets', 'categories', 'budgets', 'debts', 'shops',
      'vehicles', 'fuelLogs', 'vehicleMaintenance', 'tirePressureLogs',
      'journalEntries', 'journalTombstones', 'tombstones',
    ];
    if (parts[0] === 'users' && parts.length === 2) return true;
    if (parts[0] === 'users' && parts.length === 4 && ownedCollections.includes(parts[2])) return true;
    if (parts[0] === 'sharedWallets' && parts.length === 2) return true;
    if (parts[0] === 'sharedWallets' && parts.length === 4 && parts[2] === 'transactions') return true;
    return false;
  },
}));

vi.mock('./directFirestoreHttp', () => ({
  pushTransactionsDirectHttp: vi.fn(async (txs: any[]) => {
    h.calls.restTx++;
    return h.restTx === 'ok'
      ? { success: true, succeededIds: txs.map((t) => t.id) }
      : { success: false, succeededIds: [], error: 'network down' };
  }),
  pushSharedTransactionDirectHttp: vi.fn(async () => {
    h.calls.restSharedTx++;
    return h.restSharedTx === 'ok'
      ? { success: true }
      : { success: false, error: 'network down' };
  }),
  deleteTransactionDirectHttp: vi.fn(async () => ({ success: false, error: 'network down' })),
  deleteSharedTransactionDirectHttp: vi.fn(async () => ({ success: false, error: 'network down' })),
  deleteDocumentDirectHttp: vi.fn(async () => ({ success: false, error: 'network down' })),
}));

import { executeSyncTask } from './syncTransport';

function task(overrides: Record<string, any> = {}): any {
  return {
    id: 'task-1',
    entityType: 'wallets',
    entityId: 'w1',
    operation: 'upsert',
    data: { id: 'w1', name: 'Cash' },
    targetUid: 'u1',
    timestamp: 0,
    retryCount: 0,
    status: 'pending',
    ...overrides,
  };
}

const txTask = () =>
  task({ entityType: 'transactions', entityId: 'tx1', data: { id: 'tx1', amount: 1000 } });

beforeEach(() => {
  h.ack = 'ok';
  h.sdkSetDoc = 'ok';
  h.restTx = 'fail';
  h.restSharedTx = 'fail';
  h.pgEngine = false;
  h.pgToken = null;
  h.pgCanRoute = false;
  h.pgRouted = false;
  h.calls = { setDoc: 0, deleteDoc: 0, waitForPendingWrites: 0, restTx: 0, restSharedTx: 0, pgRouteSet: 0, pgRouteDelete: 0 };
});

describe('P0-1 upsert server ack', () => {
  it('ack received => confirmed', async () => {
    const res = await executeSyncTask(task());
    expect(res.outcome).toBe('confirmed');
    expect(h.calls.setDoc).toBe(1);
    expect(h.calls.waitForPendingWrites).toBe(1);
  });

  it('ack hangs, non-tx upsert => local (not confirmed, not failed)', async () => {
    h.ack = 'hang';
    const res = await executeSyncTask(task());
    expect(res.outcome).toBe('local');
    expect(h.calls.restTx).toBe(0);
  });

  it('ack rejects, tx upsert, REST fails => local', async () => {
    h.ack = 'reject';
    const res = await executeSyncTask(txTask());
    expect(res.outcome).toBe('local');
    expect(h.calls.restTx).toBe(1);
  });

  it('ack hangs, tx upsert, REST succeeds => confirmed viaRest', async () => {
    h.ack = 'hang';
    h.restTx = 'ok';
    const res = await executeSyncTask(txTask());
    expect(res.outcome).toBe('confirmed');
    expect(res.viaRest).toBe(true);
  });

  it('ack rejects, shared tx upsert, REST fails => local', async () => {
    h.ack = 'reject';
    const res = await executeSyncTask(
      task({
        entityType: 'sharedWallets',
        entityId: 'sw1/transactions/tx9',
        data: { id: 'tx9', amount: 500 },
      })
    );
    expect(res.outcome).toBe('local');
    expect(h.calls.restSharedTx).toBe(1);
  });

  it('SDK throws and REST fails => failed (unchanged)', async () => {
    h.sdkSetDoc = 'throw';
    const res = await executeSyncTask(txTask());
    expect(res.outcome).toBe('failed');
    expect(h.calls.waitForPendingWrites).toBe(0);
  });
});

describe('P0-2 Postgres-owned path never falls through to Firestore', () => {
  beforeEach(() => {
    h.pgEngine = true;
    h.pgToken = 'pg-token';
    h.pgCanRoute = true;
    h.pgRouted = false;
  });

  it('owned upsert not routed => failed, setDoc never called', async () => {
    const res = await executeSyncTask(txTask());
    expect(res.outcome).toBe('failed');
    expect(res.error).toMatch(/Postgres route did not confirm/);
    expect(h.calls.pgRouteSet).toBe(1);
    expect(h.calls.setDoc).toBe(0);
  });

  it('owned delete not routed => failed, deleteDoc never called', async () => {
    const res = await executeSyncTask(task({ operation: 'delete' }));
    expect(res.outcome).toBe('failed');
    expect(res.error).toMatch(/Postgres route did not confirm/);
    expect(h.calls.pgRouteDelete).toBe(1);
    expect(h.calls.deleteDoc).toBe(0);
  });

  it('owned path routed => confirmed viaRest', async () => {
    h.pgRouted = true;
    const res = await executeSyncTask(txTask());
    expect(res.outcome).toBe('confirmed');
    expect(res.viaRest).toBe(true);
    expect(h.calls.setDoc).toBe(0);
  });

  it('non-owned docRef path not routed => Firestore still used', async () => {
    const res = await executeSyncTask(
      task({
        entityType: 'public_shops',
        entityId: 'shop1',
        data: { id: 'shop1', name: 'Shop' },
        docRef: { path: 'public_shops/shop1' },
      })
    );
    expect(res.outcome).toBe('confirmed');
    expect(h.calls.setDoc).toBe(1);
  });
});
