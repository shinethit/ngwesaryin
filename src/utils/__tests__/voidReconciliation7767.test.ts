// [v7.7.67] Local void-copy reconciliation: a server-voided
// record's local copy (209/210 pending forever) is purged only on
// explicit server void/tombstone confirmation. Absence from the
// cloud snapshot alone never deletes local data.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { serverVoidedTxIds, partitionLocalVoidCopies } from '../voidReconciliation';

const read = (rel: string) => readFileSync(new URL(rel, import.meta.url), 'utf8');
const LEDGER = read('../../../server/src/routes/ledger.ts');
const LISTENERS = read('../../hooks/useCloudListeners.ts');
const AUTH = read('../../context/AuthContext.tsx');
const SYNC_OPS = read('../../hooks/useSyncOperations.ts');

const tx = (id: string) => ({ id });

describe('void reconciliation rule', () => {
  it('purges a local copy the server confirms voided', () => {
    const local = [tx('active1'), tx('voided1')];
    const { keep, purgeIds } = partitionLocalVoidCopies(
      local,
      new Set(['active1']),
      ['voided1'],
    );
    expect(keep.map((t) => t.id)).toEqual(['active1']);
    expect(purgeIds).toEqual(['voided1']);
  });

  it('keeps an offline unsynced record not confirmed voided', () => {
    const local = [tx('active1'), tx('offline-new')];
    const { keep, purgeIds } = partitionLocalVoidCopies(
      local,
      new Set(['active1']),
      ['some-other-voided'],
    );
    expect(keep.map((t) => t.id)).toEqual(['active1', 'offline-new']);
    expect(purgeIds).toEqual([]);
  });

  it('keeps local records missing from a partial hydrate', () => {
    // Cloud snapshot only carries a subset; no void confirmation.
    const local = [tx('a'), tx('b'), tx('c')];
    const { keep, purgeIds } = partitionLocalVoidCopies(local, new Set(['a']), []);
    expect(keep.map((t) => t.id)).toEqual(['a', 'b', 'c']);
    expect(purgeIds).toEqual([]);
  });

  it('keeps a voided id that is active again in the cloud set', () => {
    const { keep, purgeIds } = partitionLocalVoidCopies(
      [tx('recreated')],
      new Set(['recreated']),
      ['recreated'],
    );
    expect(keep.map((t) => t.id)).toEqual(['recreated']);
    expect(purgeIds).toEqual([]);
  });

  it('reads voided ids from state, ignoring other-entity tombstones', () => {
    const ids = serverVoidedTxIds({
      voidedTransactionIds: ['v1', 'v2'],
      tombstones: [
        { id: 'v3', entity_type: 'transactions' },
        { id: 'shop1', entity_type: 'shops' },
        'shops:shop2',
        'plain-tx',
      ],
    });
    expect(new Set(ids)).toEqual(new Set(['v1', 'v2', 'v3', 'plain-tx']));
  });

  it('tolerates a state without void data (old server)', () => {
    expect(serverVoidedTxIds({})).toEqual([]);
    expect(serverVoidedTxIds(null)).toEqual([]);
  });
});

describe('void reconciliation wiring (source pins)', () => {
  it('server /state returns voidedTransactionIds from journal_entry_voids', () => {
    expect(LEDGER).toContain('voidedTransactionIds');
    expect(LEDGER).toContain('FROM public.journal_entry_voids');
  });

  it('server void writes a transactions tombstone', () => {
    expect(LEDGER).toContain("INSERT INTO public.tombstones (id, owner_id, entity_type)");
  });

  it('PG hydrate purges confirmed void copies and cancels their queue tasks', () => {
    expect(LISTENERS).toContain('partitionLocalVoidCopies');
    expect(LISTENERS).toContain('serverVoidedTxIds(state)');
  });

  it('PG pull exposes tombstoneTxIds for manual sync-down', () => {
    expect(AUTH).toContain('tombstoneTxIds: fromCache ? [] : serverVoidedTxIds(state)');
    expect(SYNC_OPS).toContain("syncQueue.remove('transactions', id)");
  });
});
