// [2026-12-19] Server light-check stamp + SSE notification (Anubis request).
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import {
  computeChangeStamp,
  ownerChannel,
  sharedChannel,
  stampEtag,
  stampMatches,
} from '../../../server/src/syncStamp';

const read = (rel: string) => readFileSync(new URL(rel, import.meta.url), 'utf8');

describe('change stamp', () => {
  const rows = [
    { table_name: 'journal_entries', row_count: '10', max_ts: '2026-12-19T10:00:00Z' },
    { table_name: 'wallets', row_count: 2, max_ts: '2026-12-19T09:00:00Z' },
  ];

  it('is deterministic regardless of row order', () => {
    expect(computeChangeStamp(rows)).toBe(computeChangeStamp([...rows].reverse()));
  });

  it('changes on insert (count) and on update (max_ts)', () => {
    const base = computeChangeStamp(rows);
    const inserted = computeChangeStamp([
      { ...rows[0], row_count: '11' },
      rows[1],
    ]);
    const updated = computeChangeStamp([
      rows[0],
      { ...rows[1], max_ts: '2026-12-19T10:05:00Z' },
    ]);
    expect(inserted).not.toBe(base);
    expect(updated).not.toBe(base);
  });

  it('matches since param and If-None-Match etag', () => {
    const stamp = computeChangeStamp(rows);
    expect(stampMatches(stamp, stamp, null)).toBe(true);
    expect(stampMatches(stamp, null, stampEtag(stamp))).toBe(true);
    expect(stampMatches(stamp, 'stale', null)).toBe(false);
    expect(stampMatches(stamp, null, '"ledger-stale"')).toBe(false);
    expect(stampMatches(stamp, null, null)).toBe(false);
  });

  it('channels are scoped per owner / shared workspace', () => {
    expect(ownerChannel('u1')).toBe('ledger:changed:owner:u1');
    expect(sharedChannel('sw1')).toBe('ledger:changed:sw:sw1');
    expect(ownerChannel('u1')).not.toBe(ownerChannel('u2'));
  });
});

describe('ledger routes wiring', () => {
  const ledgerSrc = read('../../../server/src/routes/ledger.ts');

  it('exposes authenticated /changes and /events endpoints', () => {
    expect(ledgerSrc).toContain("ledgerRoutes.get('/changes', requireAuth");
    expect(ledgerSrc).toContain("ledgerRoutes.get('/events', requireAuth");
    expect(ledgerSrc).toContain('text/event-stream');
    expect(ledgerSrc).toContain('heartbeat');
  });

  it('publishes after every ledger mutation path', () => {
    const hooks = ledgerSrc.match(/notifyLedgerChanged\(auth\.sub/g) || [];
    // transactions, transfers, PUT, upsert, delete, sync
    expect(hooks.length).toBeGreaterThanOrEqual(6);
  });
});
