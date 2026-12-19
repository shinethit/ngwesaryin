// [v7.7.68] A PG-routed transaction landed in the DB but kept
// showing "waiting" until refresh: safeSetDoc's Postgres fast
// path returned true without dispatching ngwe_cloud_tx_confirmed,
// so cloudTxIds never learned the id. The queue-flush path had
// the same gap. Both must fire the confirmation bridge.
// Pins updated to the current shape: notePostgresConfirmed in
// firebase.ts, dispatchCloudTxConfirmed in syncQueue.ts.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';

const read = (rel: string) => readFileSync(new URL(rel, import.meta.url), 'utf8');
const FIREBASE = read('../../lib/firebase.ts');
const QUEUE = read('../../lib/syncQueue.ts');

describe('PG confirmed bridge (source pins)', () => {
  it('safeSetDoc PG fast path notes the confirmed tx', () => {
    expect(FIREBASE).toContain("await notePostgresConfirmed(docRef.path, 'upsert')");
    expect(FIREBASE).toContain("new CustomEvent('ngwe_cloud_tx_confirmed', { detail: [confirmedId] })");
  });

  it('queue flush dispatches confirmed bridge on tx upsert success', () => {
    expect(QUEUE).toContain('const confirmedTxId = confirmedTxIdForTask(task)');
    expect(QUEUE).toContain('dispatchCloudTxConfirmed([confirmedTxId])');
  });

  it('delete path notes delete, not an upsert confirmation', () => {
    const deleteFn = FIREBASE.slice(
      FIREBASE.indexOf('export async function safeDeleteDoc'),
      FIREBASE.indexOf('export async function safeUpdateDoc'),
    );
    expect(deleteFn).toContain("await notePostgresConfirmed(docRef.path, 'delete')");
    expect(deleteFn).not.toContain("notePostgresConfirmed(docRef.path, 'upsert')");
  });
});
