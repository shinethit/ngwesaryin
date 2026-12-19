// Pure change-stamp helpers (zero DB/Redis imports, unit-testable).
import { createHash } from 'node:crypto';

export interface ChangeStampRow {
  table_name: string;
  row_count: string | number;
  max_ts: string | null;
}

/** Deterministic stamp from per-table (count, max timestamp) rows. */
export function computeChangeStamp(rows: ChangeStampRow[]): string {
  const canonical = rows
    .map((r) => `${r.table_name}:${Number(r.row_count)}:${r.max_ts ?? ''}`)
    .sort()
    .join('|');
  return createHash('sha256').update(canonical).digest('hex').slice(0, 32);
}

/** ETag header value for a stamp. */
export function stampEtag(stamp: string): string {
  return `"ledger-${stamp}"`;
}

/** True when the client's stamp/etag already matches. */
export function stampMatches(
  currentStamp: string,
  since: string | null | undefined,
  ifNoneMatch: string | null | undefined,
): boolean {
  if (since && since.trim() === currentStamp) return true;
  if (ifNoneMatch && ifNoneMatch.trim() === stampEtag(currentStamp)) return true;
  return false;
}

export function ownerChannel(ownerId: string): string {
  return `ledger:changed:owner:${ownerId}`;
}

export function sharedChannel(sharedWorkspaceId: string): string {
  return `ledger:changed:sw:${sharedWorkspaceId}`;
}
