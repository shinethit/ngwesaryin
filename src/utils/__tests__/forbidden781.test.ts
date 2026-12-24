// [v7.8.2] FORBIDDEN bundle: pre-2026 partition denial, sync
// preservation, iOS shake permission, Hero wrap.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { isRecoverableLedgerError, planDeadLetterRecovery } from '../ledgerDateRecovery';
import { partitionLocalVoidCopies, localRecordEditedAtMs } from '../voidReconciliation';
import { bugSubmitRetryPlan, bugSubmitErrorLabel } from '../../lib/bugReport';
import { classifyPgError } from '../../../server/src/pgError';

const read = (p: string) => readFileSync(p, 'utf8');
const MIGRATION = read('server/sql/014_ledger_partition_coverage.sql');
const INDEX = read('server/src/index.ts');
const FIREBASE = read('src/lib/firebase.ts');
const TRANSPORT = read('src/lib/syncTransport.ts');
const QUEUE = read('src/lib/syncQueue.ts');
const LISTENERS = read('src/hooks/useCloudListeners.ts');
const SYNC_OPS = read('src/hooks/useSyncOperations.ts');
const SHEET = read('src/components/BugReportSheet.tsx');
const SETTINGS = read('src/components/settings/GeneralSettingsSection.tsx');
const DASH = read('src/components/Dashboard.tsx');
const SAFE = read('src/components/SafeToSpendCard.tsx');

describe('migration 014 coverage-aware partition', () => {
  it('skips DDL when monthly, yearly, or default covers', () => {
    expect(MIGRATION).toContain("to_regclass('public.' || v_je_part) IS NOT NULL");
    expect(MIGRATION).toContain("to_regclass('public.journal_entries_' || v_year) IS NOT NULL");
    expect(MIGRATION).toContain("to_regclass('public.ledger_lines_' || v_year) IS NOT NULL");
    expect(MIGRATION).toContain("v_start < DATE '2022-01-01'");
    expect(MIGRATION).toContain('journal_entries_default');
    expect(MIGRATION).toContain('IF NOT v_je_covered THEN');
    expect(MIGRATION).toContain('IF NOT v_ll_covered THEN');
  });
  it('future uncovered DDL is SECURITY DEFINER, locked path, app-only EXECUTE', () => {
    expect(MIGRATION).toContain('SECURITY DEFINER');
    expect(MIGRATION).toContain('SET search_path = public, security, pg_temp');
    expect(MIGRATION).toContain('REVOKE ALL ON FUNCTION public.ensure_ledger_partition(date) FROM PUBLIC');
    expect(MIGRATION).toContain('GRANT EXECUTE ON FUNCTION public.ensure_ledger_partition(date) TO ngwesaryin_app');
    expect(MIGRATION).not.toContain('GRANT EXECUTE ON FUNCTION public.ensure_ledger_partition(date) TO PUBLIC');
  });
  it('owner guard + rolling pre-create + deploy order documented', () => {
    expect(MIGRATION).toContain('must own journal_entries');
    expect(MIGRATION).toContain('FOR i IN 0..24 LOOP');
    expect(MIGRATION).toContain('owner-applied, BEFORE the v7.8.1 server deploy');
  });
  it('onError logs pg code for classified errors', () => {
    expect(INDEX).toContain('classified pg error code=');
    expect(classifyPgError({ code: '42501' })).toEqual({ status: 403, error: 'FORBIDDEN' });
  });
});

describe('FORBIDDEN client recovery', () => {
  it('FORBIDDEN dead-letter is recoverable and requeues', () => {
    expect(isRecoverableLedgerError('FORBIDDEN')).toBe(true);
    expect(isRecoverableLedgerError('403 FORBIDDEN')).toBe(true);
    expect(isRecoverableLedgerError('SHARED_WALLET_PERMISSION_DENIED')).toBe(false);
    const plan = planDeadLetterRecovery(
      [{ id: 'a', lastError: 'FORBIDDEN' }, { id: 'b', lastError: 'nope' }],
      new Set(), Date.now(), 0,
    );
    expect(plan.requeue.map((x) => x.id)).toEqual(['a']);
  });
  it('permission match + propagation + recovery key bump', () => {
    expect(FIREBASE).toContain("code === 'FORBIDDEN'");
    expect(FIREBASE).toContain("code === 'WALLET_ACCESS_DENIED'");
    expect(FIREBASE).toContain("code === 'SHARED_WALLET_PERMISSION_DENIED'");
    expect(TRANSPORT).toContain('permissionDenied: isPermissionError(pgErr)');
    expect(QUEUE).toContain("ngwe_ledger_recovery_v4_at");
  });
});

describe('sync preservation', () => {
  it('manual pull keeps pending/dead-letter/shared/local-only', () => {
    expect(SYNC_OPS).toContain('if (!isTxDeleted(t.id)) map.set(t.id, t);');
    expect(SYNC_OPS).toContain('|| !cloudTxIds.has(t.id))');
    expect(SYNC_OPS).toContain("if (syncQueue.isEntityInDeadLetter('transactions', id)) return;");
  });
  it('hydrate previously-confirmed drop exempts dead-letter; kindBusy covers dead+in-flight', () => {
    expect(LISTENERS).toContain("!syncQueue.isEntityInDeadLetter('transactions', tx.id)) return;");
    expect(LISTENERS).toContain('syncQueue.getFailedItems()');
    expect(LISTENERS).toContain('inFlightEntityKindList()');
    expect(LISTENERS).toContain('syncQueue.hasKindWork(k as any)');
    expect(FIREBASE).toContain('isEntityKindInFlight');
  });
  it('void purge never discards protected (dead-letter/newer) copies', () => {
    const local = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];
    const { keep, purgeIds } = partitionLocalVoidCopies(local, new Set(), ['a', 'b', 'c'], ['b']);
    expect(purgeIds).toEqual(['a', 'c']);
    expect(keep.map((t) => t.id)).toEqual(['b']);
    expect(localRecordEditedAtMs({ updatedAt: 123 })).toBe(123);
    expect(localRecordEditedAtMs({ createdAt: '2026-12-23T00:00:00Z' })).toBeGreaterThan(0);
    expect(LISTENERS).toContain('localRecordEditedAtMs(tx) > fetchStartedAt');
  });
});

describe('shake iOS + submit recovery', () => {
  it('helpers check the permission result', () => {
    const lib = read('src/lib/bugReport.ts');
    expect(lib).toContain('motionPermissionNeeded');
    expect(lib).toContain("res === 'granted'");
    expect(lib).toContain('shouldShowShakeBanner');
    expect(lib).toContain('SHAKE_BANNER_DISMISSED_KEY');
  });
  it('banner enable/report/dismiss; settings ON-no-permission requests', () => {
    expect(SHEET).toContain('data-shake-permission-banner');
    expect(SHEET).toContain('data-shake-banner-enable');
    expect(SHEET).toContain('data-shake-banner-report');
    expect(SHEET).toContain('data-shake-banner-dismiss');
    expect(SETTINGS).toContain('motionPermissionNeeded() && !motionPermissionGranted()');
    expect(SETTINGS).toContain('data-shake-denied-msg');
    expect(SETTINGS).toContain("openBugReport('settings')");
  });
  it('401 guest retry, 413 screenshot-drop, status/code shown', () => {
    expect(bugSubmitRetryPlan(401, { hasScreenshot: true, guestRetried: false, screenshotDropped: false })).toBe('guest');
    expect(bugSubmitRetryPlan(401, { hasScreenshot: true, guestRetried: true, screenshotDropped: false })).toBeNull();
    expect(bugSubmitRetryPlan(413, { hasScreenshot: true, guestRetried: true, screenshotDropped: false })).toBe('drop-screenshot');
    expect(bugSubmitRetryPlan(413, { hasScreenshot: false, guestRetried: true, screenshotDropped: false })).toBeNull();
    expect(bugSubmitErrorLabel(413, 'PAYLOAD_TOO_LARGE')).toBe(' (413 PAYLOAD_TOO_LARGE)');
    expect(SHEET).toContain('bugSubmitRetryPlan(err?.status');
  });
});

describe('hero wrap + scrim', () => {
  it('header flex-wrap, period+eye one shrink-0 ml-auto group, pb-6', () => {
    expect(DASH).toContain('flex flex-wrap items-center');
    expect(DASH).toContain('ml-auto flex shrink-0 items-center');
    expect(DASH).toContain('data-hero-period-eye-group');
    expect(DASH).toContain('p-3.5 pb-6');
    const group = DASH.slice(DASH.indexOf('data-hero-period-eye-group'));
    expect(group.indexOf('data-hero-period=')).toBeLessThan(group.indexOf('data-hero-eye='));
    expect(group.indexOf('data-hero-eye=')).toBeLessThan(group.indexOf('</div>\n        </div>'));
  });
  it('safe-to-spend scrim, cat/doll preserved, 44px taps', () => {
    expect(SAFE).toContain('bg-violet-950/50');
    expect(SAFE).toContain('/mascots/doll.png');
    expect(DASH).toContain('/mascots/cat.png');
    expect(DASH).toContain('min-h-[44px] min-w-[44px]');
    expect(DASH).toContain('min-h-11');
  });
});
