import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { planDeadLetterRecovery, isRecoverableDeadLetter } from '../ledgerDateRecovery';

const read = (p: string) => readFileSync(p, 'utf8');

describe('v7.7.90 dead-letter recovery', () => {
  it('globalWalletPick/journalEnabled dead letters requeue', () => {
    const dl = [
      { id: '1', entityType: 'globalWalletPick', lastError: 'Firestore Operation Error' },
      { id: '2', entityType: 'journalEnabled', lastError: 'x' },
      { id: '3', entityType: 'transactions', lastError: 'Postgres route did not confirm upsert for users/u/transactions/t' },
      { id: '4', entityType: 'transactions', lastError: 'permission denied' },
    ];
    const plan = planDeadLetterRecovery(dl, new Set(), 10_000_000, 0);
    expect(plan.requeue.map((i) => i.id)).toEqual(['1', '2', '3']);
    expect(plan.keep.map((i) => i.id)).toEqual(['4']);
    expect(isRecoverableDeadLetter(dl[0])).toBe(true);
  });
});

describe('v7.7.90 source pins', () => {
  it('migration 011 + server LWW + stamp accounts', () => {
    expect(read('server/sql/011_user_settings_pg.sql')).toContain('global_wallet_ids_json');
    const auth = read('server/src/routes/auth.ts');
    expect(auth).toContain('journal_enabled_updated_at <=');
    expect(auth).toContain('global_wallet_updated_at <=');
    expect(auth).toContain('publishLedgerChanged');
    expect(read('server/src/syncNotify.ts')).toContain("'accounts'");
    expect(read('server/src/routes/ledger.ts')).toContain('globalWalletUpdatedAt');
  });
  it('fail-closed without PG token', () => {
    const t = read('src/lib/syncTransport.ts');
    expect(t).toContain('FAIL-CLOSED');
    expect(t).toContain('no PG session token, refusing Firestore fallthrough');
    expect(read('src/lib/firebase.ts')).toContain('Fail-closed without a PG token');
  });
  it('SSE reconnect pull + subscribe-before-ready + hydrate error surface', () => {
    expect(read('src/hooks/useCloudListeners.ts')).toContain('sse-reconnect');
    expect(read('src/hooks/useCloudListeners.ts')).toContain('ngwe:pg-hydrate-error');
    const ledger = read('server/src/routes/ledger.ts');
    expect(ledger.indexOf('await sub.subscribe')).toBeLessThan(ledger.indexOf('event: ready'));
    expect(read('src/App.tsx')).toContain('ngwe:pg-hydrate-error');
  });
  it('PG prefs adopt, Firestore root-doc listeners skipped on PG', () => {
    const app = read('src/App.tsx');
    expect(app).toContain('isGuestSession || isPostgresEngine()) return');
    expect(app).toContain('detail.globalWalletIds');
    expect(read('src/lib/syncQueue.ts')).toContain('subscribeAccessTokenPresence');
  });
});
