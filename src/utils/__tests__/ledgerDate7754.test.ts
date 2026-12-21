import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { isLedgerDateError, missingTxsToEnqueue, planDeadLetterRecovery, LEDGER_DATE_RECOVERY_INTERVAL_MS } from '../ledgerDateRecovery';

const ROOT = path.resolve(__dirname, '../../..');
const ledger = fs.readFileSync(path.join(ROOT, 'server/src/routes/ledger.ts'), 'utf8');

function insertParts(src: string) {
  const m = src.match(/INSERT INTO public\.journal_entries \(([\s\S]*?)\) VALUES \(([\s\S]*?)\)`,\s*\[([\s\S]*?)\],\s*\);/);
  if (!m) throw new Error('journal INSERT not found');
  const cols = m[1].split(',').map((x) => x.trim()).filter(Boolean);
  // parameters: one per line in this array
  const params = m[3].split('\n').map((x) => x.trim().replace(/,$/, '')).filter(Boolean);
  return { cols, params };
}

describe('v7.7.54 ledger DATE fix', () => {
  it('45 columns aligned with 45 params, key positions exact', () => {
    const { cols, params } = insertParts(ledger);
    expect(cols).toHaveLength(45); // [v7.7.94] +created_by_name (trailing)
    expect(params).toHaveLength(45);
    const at = (c: string) => params[cols.indexOf(c)];
    expect(cols[23]).toBe('shop_name'); expect(at('shop_name')).toContain('shopName');
    expect(at('source_enc')).toBe('sourceEnc.enc');
    expect(at('source_iv_tag')).toBe('sourceEnc.ivTag');
    expect(at('debt_id')).toContain('debtId');
    expect(cols[37]).toBe('reverses_entry_date');
    expect(at('reverses_entry_date')).toContain('reversesEntryDate');
    expect(at('reverses_entry_date')).not.toContain('version');
    expect(cols[40]).toBe('version'); expect(at('version')).toContain('version');
    expect(at('entry_timestamp_ms')).toContain('entryTimestampMs');
    expect(at('entry_date')).toBe('entryDate');
    expect(cols[44]).toBe('created_by_name'); expect(at('created_by_name')).toContain('createdByName');
    expect(at('created_by')).toContain('createdById');
  });
  it('date error class only', () => {
    expect(isLedgerDateError('invalid input syntax for type date: "1"')).toBe(true);
    expect(isLedgerDateError('permission denied')).toBe(false);
  });
  it('dead-letter recovery: date requeued, others kept, interval prevents permanent stuck', () => {
    const dead = [
      { id: 'a', lastError: 'invalid input syntax for type date: "1"' },
      { id: 'b', lastError: 'permission denied' },
      { id: 'c', lastError: 'invalid input syntax for type date: "2"' },
    ];
    const now = 10_000_000_000;
    const p1 = planDeadLetterRecovery(dead, new Set(['c']), now, 0);
    expect(p1.requeue.map((x) => x.id)).toEqual(['a']);
    expect(p1.keep.map((x) => x.id)).toEqual(['b', 'c']);
    // not due again immediately
    expect(planDeadLetterRecovery(dead, new Set(), now + 1000, now).requeue).toEqual([]);
    // due again after interval (server was still down -> retries, not permanent)
    expect(planDeadLetterRecovery(dead, new Set(), now + LEDGER_DATE_RECOVERY_INTERVAL_MS, now).requeue.map((x) => x.id)).toEqual(['a', 'c']);
  });
  it('not-in-cloud enqueue once, no dup/busy/cloud', () => {
    const txs = [{ id: '1' }, { id: '2' }, { id: '2' }, { id: '3' }, { id: '4' }];
    expect(missingTxsToEnqueue(txs, new Set(['1']), new Set(['3'])).map((t) => t.id)).toEqual(['2', '4']);
  });
  it('PG reconcile never Firestore batch; CSP media-src', () => {
    const q = fs.readFileSync(path.join(ROOT, 'src/lib/syncQueue.ts'), 'utf8');
    expect(q).toContain('isPostgresEngine() && getInMemoryAccessToken()');
    expect(q.indexOf('Postgres session: NEVER')).toBeLessThan(q.indexOf('const batch = writeBatch(db)'));
    expect(fs.readFileSync(path.join(ROOT, 'public/_headers'), 'utf8')).toContain("media-src 'self' data: blob:");
  });
});
