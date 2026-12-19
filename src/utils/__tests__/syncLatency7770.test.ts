// [v7.7.70] Sync latency: token race (PG branch never installed
// when the token arrived after the user), no SSE client leg,
// false 100% at 209/210, PG 403 retrying the full backoff cycle.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import {
  getHasAccessToken,
  setInMemoryAccessToken,
  subscribeAccessTokenPresence,
} from '../../lib/postgresApiClient';
import { parseSseBuffer, sseReconnectDelayMs } from '../../lib/ledgerEvents';
import { getTransactionSyncSummary } from '../transactionSyncSummary';
import { isPermissionError } from '../../lib/firebase';

describe('token presence is reactive (presence flips only)', () => {
  it('notifies on null->token and token->null, not on rotation', () => {
    setInMemoryAccessToken(null);
    let calls = 0;
    const unsub = subscribeAccessTokenPresence(() => { calls++; });
    setInMemoryAccessToken('token-a');
    expect(getHasAccessToken()).toBe(true);
    expect(calls).toBe(1);
    setInMemoryAccessToken('token-b'); // 15-min rotation: no churn
    expect(calls).toBe(1);
    setInMemoryAccessToken(null);
    expect(getHasAccessToken()).toBe(false);
    expect(calls).toBe(2);
    unsub();
    setInMemoryAccessToken('token-c');
    expect(calls).toBe(2);
    setInMemoryAccessToken(null);
  });
});

describe('SSE stream parsing', () => {
  it('parses ready/ledger-changed, skips heartbeats, keeps remainder', () => {
    const chunk =
      ': heartbeat\n\n' +
      'event: ready\ndata: {"stamp":"s1"}\n\n' +
      'event: ledger-changed\ndata: {"ownerId":"u1"}\n\n' +
      'event: ledger-changed\ndata: {"partial"';
    const { events, rest } = parseSseBuffer(chunk);
    expect(events).toEqual([
      { event: 'ready', data: '{"stamp":"s1"}' },
      { event: 'ledger-changed', data: '{"ownerId":"u1"}' },
    ]);
    expect(rest).toContain('partial');
  });

  it('reconnect backoff caps at 30s', () => {
    expect(sseReconnectDelayMs(0)).toBe(1_000);
    expect(sseReconnectDelayMs(3)).toBe(8_000);
    expect(sseReconnectDelayMs(99)).toBe(30_000);
  });
});

describe('sync percent never rounds up to a false 100%', () => {
  it('209/210 with one outstanding reads 99, not 100', () => {
    const txs = Array.from({ length: 210 }, (_, i) => ({ id: `tx${i}` })) as any[];
    const cloud = new Set(txs.slice(0, 209).map((t) => t.id));
    const s = getTransactionSyncSummary(txs, cloud, [], []);
    expect(s.confirmedCount).toBe(209);
    expect(s.outstandingCount).toBe(1);
    expect(s.percent).toBe(99);
    expect(s.isFullySynced).toBe(false);
  });
});

describe('PG 403 counts as permission-denied', () => {
  it('status 403 and WORKSPACE_ACCESS_DENIED are permission errors', () => {
    expect(isPermissionError(Object.assign(new Error('denied'), { status: 403 }))).toBe(true);
    expect(
      isPermissionError(Object.assign(new Error('x'), { code: 'WORKSPACE_ACCESS_DENIED' })),
    ).toBe(true);
    expect(isPermissionError(new Error('network down'))).toBe(false);
  });
});

describe('wiring is in place (source pins)', () => {
  const listeners = readFileSync('src/hooks/useCloudListeners.ts', 'utf8');
  const app = readFileSync('src/App.tsx', 'utf8');

  it('branch effect re-runs when token presence flips', () => {
    expect(listeners).toContain('useSyncExternalStore');
    expect(listeners).toContain('[user?.uid, activeWorkspaceId, hasPgToken]');
  });

  it('SSE leg + light-check gate installed in PG branch', () => {
    expect(listeners).toContain('connectLedgerEvents');
    expect(listeners).toContain('apiFetchLedgerChanges');
  });

  it('cached hydrate cannot confirm/prune as server truth', () => {
    expect(listeners).toContain('const { state, fromCache }');
    expect(listeners).toContain('if (!fromCache) {');
  });

  it('foreground periodic update check exists', () => {
    expect(app).toContain('Foreground periodic check');
    expect(app).toContain('5 * 60_000');
  });
});
