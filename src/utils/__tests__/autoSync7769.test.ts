// [auto-sync] v7.7.68 field test: "nothing in this whole process is
// automatic" — iOS create needed manual sync, the pending badge
// stayed after the cloud had it, other devices took minutes.
// Root causes pinned here: no PG pull after mount, queue retries
// waited for a 2-minute heartbeat, enqueues during a drain were
// swallowed, and a server ack never cleared cloudTxIds.
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import {
  AUTO_PULL_INTERVAL_MS,
  backoffMsForRetry,
  confirmedTxIdForTask,
  earliestRetryDelayMs,
  installAutoSyncTriggers,
} from '../autoSync';

const executed: string[] = [];
let transport: (task: any) => Promise<any> = async () => ({ outcome: 'confirmed', viaRest: true });
vi.mock('../../lib/syncTransport', () => ({
  executeSyncTask: async (task: any) => { executed.push(task.entityId); return transport(task); },
}));

// Browser-ish globals before the queue module constructs its singleton.
const win = new EventTarget() as any;
Object.defineProperty(navigator, 'onLine', { value: true, configurable: true });
win.navigator = navigator;
win.location = { hostname: 'localhost' };
const doc = new EventTarget() as any;
doc.visibilityState = 'visible';
(globalThis as any).window = win;
(globalThis as any).document = doc;
const store = new Map<string, string>();
(globalThis as any).localStorage = {
  getItem: (k: string) => store.get(k) ?? null,
  setItem: (k: string, v: string) => { store.set(k, v); },
  removeItem: (k: string) => { store.delete(k); },
  key: (i: number) => [...store.keys()][i] ?? null,
  clear: () => store.clear(),
  get length() { return store.size; },
};
const { SyncQueueManager } = await import('../../lib/syncQueue');

const read = (rel: string) => readFileSync(new URL(rel, import.meta.url), 'utf8');
const tx = (id: string) => ({ id, amount: 100, type: 'expense', date: '2026-12-19' });

beforeEach(() => {
  executed.length = 0;
  store.clear();
  transport = async () => ({ outcome: 'confirmed', viaRest: true });
  vi.useFakeTimers();
});
afterEach(() => vi.useRealTimers());

describe('push: enqueue drains by itself', () => {
  it('enqueue triggers a drain with no manual sync and no heartbeat', async () => {
    const q = new SyncQueueManager();
    q.enqueue('transactions', 't1', 'upsert', 'u1', tx('t1'));
    await vi.advanceTimersByTimeAsync(60);
    expect(executed).toEqual(['t1']);
    expect(q.getQueue()).toEqual([]);
  });

  it('a task enqueued WHILE a drain is in flight is not swallowed', async () => {
    const q = new SyncQueueManager();
    let release!: () => void;
    const gate = new Promise<void>((r) => { release = r; });
    transport = async (task) => {
      if (task.entityId === 'slow') await gate;
      return { outcome: 'confirmed', viaRest: true };
    };
    q.enqueue('transactions', 'slow', 'upsert', 'u1', tx('slow'));
    await vi.advanceTimersByTimeAsync(60); // drain starts, blocks on gate
    q.enqueue('transactions', 't2', 'upsert', 'u1', tx('t2')); // during flight
    release();
    await vi.advanceTimersByTimeAsync(10);
    expect(executed).toEqual(['slow', 't2']); // re-drain, no 2-minute wait
    expect(q.getQueue()).toEqual([]);
  });

  it('a failed task retries on its 1s backoff timer, not the heartbeat', async () => {
    const q = new SyncQueueManager();
    let calls = 0;
    transport = async () => (++calls === 1 ? { outcome: 'failed', error: '500' } : { outcome: 'confirmed', viaRest: true });
    q.enqueue('transactions', 't3', 'upsert', 'u1', tx('t3'));
    await vi.advanceTimersByTimeAsync(60);
    expect(calls).toBe(1);
    await vi.advanceTimersByTimeAsync(1_100);
    expect(calls).toBe(2);
    expect(q.getQueue()).toEqual([]);
  });

  it('backoff is seconds, capped, and the earliest delay is exact', () => {
    expect([1, 2, 3, 4, 5, 9].map(backoffMsForRetry)).toEqual([1000, 2000, 4000, 8000, 16000, 30000]);
    const now = 100_000;
    expect(earliestRetryDelayMs([
      { status: 'failed', retryCount: 1, lastAttemptAt: now - 400 },
      { status: 'failed', retryCount: 3, lastAttemptAt: now },
      { status: 'pending', retryCount: 0 },
      { status: 'in_progress', retryCount: 2, lastAttemptAt: now },
    ], now)).toBe(600);
    expect(earliestRetryDelayMs([{ status: 'pending', retryCount: 0 }], now)).toBeNull();
  });
});

describe('badge: server ack clears pending at once', () => {
  it('confirmed queue upsert dispatches ngwe_cloud_tx_confirmed', async () => {
    const seen: string[][] = [];
    const fn = (e: any) => seen.push(e.detail);
    win.addEventListener('ngwe_cloud_tx_confirmed', fn);
    const q = new SyncQueueManager();
    q.enqueue('transactions', 't9', 'upsert', 'u1', tx('t9'));
    await vi.advanceTimersByTimeAsync(60);
    win.removeEventListener('ngwe_cloud_tx_confirmed', fn);
    expect(seen).toEqual([['t9']]);
    expect(q.getPendingCount()).toBe(0);
  });

  it('only upserts confirm presence; shared tail id is used', () => {
    expect(confirmedTxIdForTask({ entityType: 'transactions', entityId: 'a', operation: 'delete' })).toBeNull();
    expect(confirmedTxIdForTask({ entityType: 'sharedWallets', entityId: 'w1/transactions/a', operation: 'upsert' })).toBe('a');
    expect(confirmedTxIdForTask({ entityType: 'wallets', entityId: 'w', operation: 'upsert' })).toBeNull();
  });

  it('the Postgres shortcuts in firebase.ts announce confirmation (they returned true silently)', () => {
    const src = read('../../lib/firebase.ts');
    expect(src).toContain("await notePostgresConfirmed(docRef.path, 'upsert')");
    expect(src).toContain("await notePostgresConfirmed(docRef.path, 'delete')");
    expect(src).toContain('dispatchCloudTxConfirmed([txId])');
  });
});

describe('pull: automatic triggers', () => {
  it('interval is bounded to 15s and only fires visible + online', async () => {
    expect(AUTO_PULL_INTERVAL_MS).toBeLessThanOrEqual(20_000);
    const reasons: string[] = [];
    let visible = true;
    const off = installAutoSyncTriggers({
      run: (r) => reasons.push(r),
      target: new EventTarget() as any, doc: new EventTarget() as any,
      isVisible: () => visible, isOnline: () => true,
    });
    await vi.advanceTimersByTimeAsync(AUTO_PULL_INTERVAL_MS);
    visible = false;
    await vi.advanceTimersByTimeAsync(AUTO_PULL_INTERVAL_MS * 3);
    expect(reasons).toEqual(['interval']);
    off();
  });

  it('focus, tab-visible and online each run immediately; cleanup removes them', () => {
    const reasons: string[] = [];
    const target = new EventTarget() as any;
    const d = new EventTarget() as any;
    const off = installAutoSyncTriggers({
      run: (r) => reasons.push(r), target, doc: d,
      isVisible: () => true, isOnline: () => true,
    });
    target.dispatchEvent(new Event('focus'));
    d.dispatchEvent(new Event('visibilitychange'));
    target.dispatchEvent(new Event('online'));
    expect(reasons).toEqual(['focus', 'visible', 'online']);
    off();
    target.dispatchEvent(new Event('focus'));
    expect(reasons).toHaveLength(3);
  });

  it('the PG cloud branch installs the triggers, single-flights, and protects pending kinds', () => {
    const src = read('../../hooks/useCloudListeners.ts');
    expect(src).toContain('installAutoSyncTriggers({');
    expect(src).toContain('hydrateQueued');
    expect(src).toContain("!kindBusy('debts')");
    expect(src).toContain('void syncQueue.processQueue();');
  });

  it('API fetches are time-bounded so one hung request cannot stall the queue for minutes', () => {
    const src = read('../../lib/postgresApiClient.ts');
    expect(src).toContain('API_TIMEOUT_MS = 25_000');
    expect(src).toContain('timeoutSignal(API_TIMEOUT_MS)');
    expect(src).toContain('timeoutSignal(AUTH_REFRESH_TIMEOUT_MS)');
  });
});
