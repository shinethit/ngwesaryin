import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { isRecoverableLedgerError, planDeadLetterRecovery } from '../ledgerDateRecovery';

// [v7.8.1] Teacher iPhone 2026-12-23: a 2025-dated record (and an old
// debt record) failed FORBIDDEN and never reached the server.
// Root cause: ensure_ledger_partition only checked the monthly
// partition name; pre-2026 dates are covered by yearly partitions,
// so it tried CREATE TABLE journal_entries_2025_MM and the app role
// (no CREATE on schema public) got 42501.
const LEDGER = readFileSync('server/src/routes/ledger.ts', 'utf8');
const MIGRATION = readFileSync('server/sql/014_ensure_partition_coverage.sql', 'utf8');
const QUEUE = readFileSync('src/lib/syncQueue.ts', 'utf8');

describe('v7.8.1 old-date partition FORBIDDEN', () => {
  it('server wraps partition maintenance in a savepoint so it can never block the write', () => {
    expect(LEDGER).toContain("SAVEPOINT ensure_partition");
    expect(LEDGER).toContain("ROLLBACK TO SAVEPOINT ensure_partition");
    const savepointAt = LEDGER.indexOf('SAVEPOINT ensure_partition');
    const ensureAt = LEDGER.indexOf('ensure_ledger_partition($1::date)');
    expect(savepointAt).toBeGreaterThan(-1);
    expect(ensureAt).toBeGreaterThan(savepointAt);
  });

  it('migration 014 returns early for yearly-covered months and is SECURITY DEFINER', () => {
    expect(MIGRATION).toContain('SECURITY DEFINER');
    expect(MIGRATION).toContain('SET search_path = public, pg_temp');
    expect(MIGRATION).toContain("to_regclass('public.journal_entries_' || v_year)");
    expect(MIGRATION).toContain('GRANT EXECUTE ON FUNCTION public.ensure_ledger_partition(DATE) TO ngwesaryin_app');
  });

  it('dead-lettered FORBIDDEN / schema-permission records replay on their own', () => {
    expect(isRecoverableLedgerError('FORBIDDEN')).toBe(true);
    expect(isRecoverableLedgerError('permission denied for schema public')).toBe(true);
    expect(isRecoverableLedgerError('LEDGER_POST_FAILED')).toBe(true);
    const plan = planDeadLetterRecovery(
      [
        { id: 'a', lastError: 'FORBIDDEN', entityType: 'transactions' },
        { id: 'b', lastError: 'WALLET_ACCESS_DENIED', entityType: 'transactions' },
        { id: 'c', lastError: 'SHARED_WALLET_FORBIDDEN', entityType: 'transactions' },
      ],
      new Set(),
      10_000_000,
      0,
    );
    expect(plan.requeue.map((x) => x.id)).toEqual(['a']);
    expect(plan.keep.map((x) => x.id)).toEqual(['b', 'c']);
  });

  it('recovery key bumped to v4 so the replay is due immediately after update', () => {
    expect(QUEUE).toContain("'ngwe_ledger_recovery_v4_at'");
  });
});
