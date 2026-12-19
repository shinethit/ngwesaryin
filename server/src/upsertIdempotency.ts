// [2026-12-19] Upsert replay guard.
//
// The client queue replays the exact same payload when a flush is
// retried (dead-letter retry-all, parallel flush, offline requeue).
// Without this guard every replay reverse+replaces the active entry
// into a new _vN version, growing the supersede chain until
// resolveLatestActiveEntryId's hop limit (20) breaks it and the
// record resurfaces as a duplicate. When the incoming payload is
// identical to what the active entry already stores, the upsert is
// a no-op: return ok without creating a new version.
//
// Comparison mirrors the upsert existing-entry write exactly:
// fields the handler falls back to the existing row for
// (category, subCategoryId, walletId, currency, transferPairId,
// transferDirection, date) count as identical when absent; fields
// written straight from the body (amount, quantity, unit,
// unitPrice, splits, items, note, shopName, source, receiptUrl,
// isTransfer) must match the stored value, so a partial payload
// that would erase stored data is NOT treated as a replay.

export interface ExistingEntryPlain {
  legacy_type?: string | null;
  entry_date?: string | Date | null;
  category_id?: string | null;
  sub_category_id?: string | null;
  wallet_id?: string | null;
  currency_code?: string | null;
  amount?: number | string | null;
  quantity?: number | string | null;
  unit?: string | null;
  unit_price?: number | string | null;
  splits?: unknown;
  items?: unknown;
  // Decrypted by the caller (stored encrypted at rest).
  note?: string | null;
  shop_name?: string | null;
  source?: string | null;
  receiptUrl?: string | null;
  transfer_pair_id?: string | null;
  transfer_direction?: string | null;
  is_transfer?: boolean | null;
}

function normStr(v: unknown): string | null {
  if (v == null) return null;
  const s = String(v);
  return s === '' ? null : s;
}

function normNum4(v: unknown): string | null {
  if (v == null || v === '') return null;
  const n = Number(v);
  return Number.isFinite(n) ? n.toFixed(4) : `NaN:${String(v)}`;
}

function canonical(v: unknown): string {
  if (Array.isArray(v)) return `[${v.map(canonical).join(',')}]`;
  if (v && typeof v === 'object') {
    const keys = Object.keys(v as Record<string, unknown>).sort();
    return `{${keys
      .map((k) => `${JSON.stringify(k)}:${canonical((v as Record<string, unknown>)[k])}`)
      .join(',')}}`;
  }
  if (typeof v === 'number') return Number.isFinite(v) ? v.toFixed(4) : 'null';
  return JSON.stringify(v ?? null);
}

function normArray(v: unknown): string {
  return canonical(Array.isArray(v) ? v : []);
}

function normDate(v: unknown): string | null {
  if (v == null) return null;
  if (v instanceof Date) return v.toISOString().slice(0, 10);
  const s = String(v).slice(0, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : null;
}

export function isIdenticalUpsertPayload(
  body: Record<string, any>,
  existing: ExistingEntryPlain,
): boolean {
  // type: handler writes 'income' only when body.type === 'income'.
  const bodyType = body.type === 'income' ? 'income' : 'expense';
  if (bodyType !== (existing.legacy_type || null)) return false;

  // Fallback fields: absent in body means the existing value is kept.
  if (body.date != null && normDate(body.date) !== normDate(existing.entry_date)) return false;
  if (body.category && String(body.category) !== normStr(existing.category_id)) return false;
  if (body.subCategoryId !== undefined && normStr(body.subCategoryId) !== normStr(existing.sub_category_id)) return false;
  if (body.walletId && String(body.walletId) !== normStr(existing.wallet_id)) return false;
  if (body.currency && String(body.currency).toUpperCase().slice(0, 3) !== normStr(existing.currency_code)) return false;
  if (body.transferPairId !== undefined && normStr(body.transferPairId) !== normStr(existing.transfer_pair_id)) return false;
  if (body.transferDirection !== undefined && normStr(body.transferDirection) !== normStr(existing.transfer_direction)) return false;

  // Direct-write fields: must match what is stored.
  if (normNum4(body.amount) !== normNum4(existing.amount)) return false;
  if (normNum4(body.quantity) !== normNum4(existing.quantity)) return false;
  if (normStr(body.unit) !== normStr(existing.unit)) return false;
  if (normNum4(body.unitPrice) !== normNum4(existing.unit_price)) return false;
  if (normArray(body.splits) !== normArray(existing.splits)) return false;
  if (normArray(body.items) !== normArray(existing.items)) return false;
  if (normStr(body.note) !== normStr(existing.note)) return false;
  if (normStr(body.shopName?.trim ? body.shopName.trim() : body.shopName) !== normStr(existing.shop_name)) return false;
  if (normStr(body.source) !== normStr(existing.source)) return false;
  if (normStr(body.receiptUrl) !== normStr(existing.receiptUrl)) return false;
  if (Boolean(body.isTransfer) !== Boolean(existing.is_transfer)) return false;

  return true;
}

/**
 * [2026-12-19] Stale-write guard (atomic upsert version guard, Nay Lin
 * seq 26 / Ko Gyi decision): a queued edit from a device that has not yet
 * pulled a newer edit must not reverse+replace the newer version.
 * Stale when the client names the version it based the edit on
 * (expectedVersion) and it no longer matches, or when the client's
 * updatedAt predates the stored entry timestamp. Missing fields never
 * block (older clients keep last-write-wins).
 */
export function isStaleUpsert(
  body: Record<string, any>,
  existing: { version?: number | string | null; entry_timestamp_ms?: number | string | null },
): boolean {
  if (body.expectedVersion != null && Number(existing.version || 1) !== Number(body.expectedVersion)) {
    return true;
  }
  const bodyTs = Number(body.updatedAt || 0);
  const existingTs = Number(existing.entry_timestamp_ms || 0);
  return bodyTs > 0 && existingTs > 0 && bodyTs < existingTs;
}
