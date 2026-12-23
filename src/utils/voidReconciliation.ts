// [v7.7.67] Local void-copy reconciliation.
//
// A record voided on the server (delete or edit-replacement on any
// device) can survive as a local copy on another device: the PG
// hydrate merge only pruned previously-confirmed ids missing from
// the cloud snapshot, and the in-memory confirmed set starts empty
// on every app load, so a void copy was kept forever (209/210
// pending that never cleared).
//
// Safe rule: purge a local record ONLY when the server explicitly
// confirms its id as voided/tombstoned AND the id is not in the
// active cloud set. A local record merely missing from the cloud
// snapshot is always kept — partial/paginated hydrate, offline
// unsynced creates and queued records must never be deleted by
// absence alone.

export function serverVoidedTxIds(state: any): string[] {
  const ids = new Set<string>();
  const direct = state?.voidedTransactionIds;
  if (Array.isArray(direct)) {
    for (const id of direct) {
      if (typeof id === 'string' && id) ids.add(id.replace(/_v\d+$/, ''));
    }
  }
  const tombstones = state?.tombstones;
  if (Array.isArray(tombstones)) {
    for (const t of tombstones) {
      if (typeof t === 'string') {
        if (t && !t.includes(':')) ids.add(t.replace(/_v\d+$/, ''));
      } else if (t && typeof t.id === 'string' && t.id) {
        const kind = t.entity_type ?? t.entityType;
        if (kind === 'transactions' || kind === 'transaction') ids.add(t.id.replace(/_v\d+$/, ''));
      }
    }
  }
  return [...ids];
}

export function partitionLocalVoidCopies<T extends { id: string }>(
  local: T[],
  cloudIds: Set<string>,
  voidedIds: Iterable<string>,
  // [v7.8.1] Ids that must NEVER be purged by a void snapshot:
  // a dead-lettered write (its payload is the only copy of a
  // record the server refused — e.g. the pre-2026 FORBIDDEN
  // debt tx, whose deterministic id also carries a tombstone)
  // and a local copy edited after the snapshot fetch started
  // (newer than the server state that voided it). Purging either
  // silently destroys user data; keeping them surfaces the
  // failed item for recovery/manual retry instead.
  protectIds?: Iterable<string>,
): { keep: T[]; purgeIds: string[] } {
  const voided = new Set(voidedIds);
  const protect = new Set(protectIds || []);
  const keep: T[] = [];
  const purgeIds: string[] = [];
  for (const tx of local) {
    if (!tx || !tx.id) continue;
    if (voided.has(tx.id) && !cloudIds.has(tx.id) && !protect.has(tx.id)) {
      purgeIds.push(tx.id);
    } else {
      keep.push(tx);
    }
  }
  return { keep, purgeIds };
}

/** [v7.8.1] Local edit time of a record, ms epoch, or 0. */
export function localRecordEditedAtMs(tx: any): number {
  const raw = tx?.updatedAt ?? tx?.createdAt;
  if (typeof raw === 'number' && Number.isFinite(raw)) return raw;
  if (typeof raw === 'string' && raw) {
    const n = Number(raw);
    if (Number.isFinite(n) && n > 0) return n;
    const parsed = Date.parse(raw);
    return Number.isFinite(parsed) ? parsed : 0;
  }
  return 0;
}
