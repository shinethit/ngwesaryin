// [v7.7.2 E-07] Backup import validation. The old check only
// verified array-ness + string id: `{}` "restored" successfully and
// hand-edited amounts ("abc", negative), types ("x") and dates
// ("99-99") imported straight into totals (NaN/wrong). This pure
// validator rejects an empty payload and bad rows per entity, and
// reports the first problem plainly. Old-version backups missing
// collections still validate (per-collection patch contract).
const ARRAY_FIELDS = [
  'transactions', 'debts', 'wallets', 'categories', 'budgets',
  'shops', 'vehicles', 'fuelLogs', 'vehicleMaintenance', 'tirePressureLogs',
  // [v7.7.0/v7.6.101] Daily Notes + savings pots ride the backup too.
  'journalEntries', 'savingsPots',
] as const;

function isFiniteNumber(v: unknown): v is number {
  return typeof v === 'number' && Number.isFinite(v);
}
function isValidDateString(v: unknown): boolean {
  if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const [y, m, d] = v.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d;
}

export function validateImportPayload(parsed: unknown): { valid: boolean; error?: string } {
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return { valid: false, error: 'not an object' };
  }
  const p = parsed as Record<string, unknown>;

  // Empty payload: nothing to restore is not a successful restore.
  const hasAnyCollection = ARRAY_FIELDS.some((f) => Array.isArray(p[f]) && (p[f] as unknown[]).length > 0);
  const hasAnyMap = ['savingsTargets', 'deletedMarkers'].some(
    (f) => p[f] && typeof p[f] === 'object' && !Array.isArray(p[f]) && Object.keys(p[f] as object).length > 0,
  );
  if (!hasAnyCollection && !hasAnyMap) {
    return { valid: false, error: 'backup contains no data' };
  }

  for (const field of ARRAY_FIELDS) {
    if (p[field] !== undefined && !Array.isArray(p[field])) {
      return { valid: false, error: 'field "' + field + '" must be an array' };
    }
    if (!Array.isArray(p[field])) continue;
    for (const item of p[field] as unknown[]) {
      if (!item || typeof item !== 'object' || typeof (item as { id?: unknown }).id !== 'string' || !(item as { id: string }).id) {
        return { valid: false, error: 'field "' + field + '" must contain objects with an "id"' };
      }
      const row = item as Record<string, unknown>;
      if (field === 'transactions') {
        if (row.type !== 'income' && row.type !== 'expense') {
          return { valid: false, error: 'a transaction has an invalid type' };
        }
        if (!isFiniteNumber(row.amount) || row.amount < 0) {
          return { valid: false, error: 'a transaction has an invalid amount' };
        }
        if (row.date !== undefined && row.date !== '' && row.date !== null && !isValidDateString(row.date)) {
          return { valid: false, error: 'a transaction has an invalid date' };
        }
        if (typeof row.category !== 'string' || !row.category) {
          return { valid: false, error: 'a transaction is missing its category' };
        }
      }
      if (field === 'debts') {
        if (row.type !== 'receivable' && row.type !== 'payable') {
          return { valid: false, error: 'a debt has an invalid type' };
        }
        if (!isFiniteNumber(row.totalAmount) || row.totalAmount < 0) {
          return { valid: false, error: 'a debt has an invalid amount' };
        }
      }
      if (field === 'wallets') {
        for (const k of ['balance', 'initialBalance'] as const) {
          if (row[k] !== undefined && row[k] !== null && !isFiniteNumber(row[k])) {
            return { valid: false, error: 'a wallet has an invalid ' + k };
          }
        }
      }
      if (field === 'budgets') {
        if (typeof row.categoryId !== 'string' || !row.categoryId) {
          return { valid: false, error: 'a budget is missing its category' };
        }
        if (row.value !== undefined && (!isFiniteNumber(row.value) || row.value < 0)) {
          return { valid: false, error: 'a budget has an invalid value' };
        }
      }
    }
  }

  // [v7.6.101 R7] String-list extras + daily limit type-checked.
  for (const field of ['customUnits', 'customGasStations'] as const) {
    const v = p[field];
    if (v !== undefined &&
        (!Array.isArray(v) || v.some((x) => typeof x !== 'string'))) {
      return { valid: false, error: 'field "' + field + '" must be an array of strings' };
    }
  }
  if (p.dailySpendingLimit !== undefined &&
      (typeof p.dailySpendingLimit !== 'number' || !Number.isFinite(p.dailySpendingLimit) || p.dailySpendingLimit < 0)) {
    return { valid: false, error: 'dailySpendingLimit must be a number >= 0' };
  }

  for (const field of ['savingsTargets', 'deletedMarkers'] as const) {
    const v = p[field];
    if (v !== undefined && (!v || typeof v !== 'object' || Array.isArray(v))) {
      return { valid: false, error: 'field "' + field + '" must be an object' };
    }
  }

  if (
    p.lang !== undefined &&
    p.lang !== 'my' && p.lang !== 'en' && p.lang !== 'zh' && p.lang !== 'th'
  ) {
    return { valid: false, error: 'lang must be "my", "en", "zh", or "th"' };
  }
  return { valid: true };
}
