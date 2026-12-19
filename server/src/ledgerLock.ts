// [v7.7.68] Per-owner / per-shared-workspace async mutex for SERIALIZABLE
// ledger mutations.
//
// Root cause fixed: Postgres SERIALIZABLE transactions take their MVCC
// snapshot at BEGIN before taking any FOR UPDATE lock on public.wallets
// (updated by sync_wallet_balance_on_ledger_insert). When a device sync
// queue fires parallel writes, concurrent transactions collide with 40001
// ("could not serialize access due to concurrent update") and can exhaust
// txRetry's 5-attempt budget. Serializing in-process per workspace holds 0
// DB pool connections while waiting and ensures each transaction begins on
// the committed snapshot of the previous writer.
//
// Pure / zero pg imports so it is directly unit-testable from Vitest.

const MAX_ALIAS_CACHE = 10_000;
const ownerAliases = new Map<string, string>();
const lockChains = new Map<string, Promise<void>>();

/**
 * Remember a verified requestedOwner -> resolvedAccountId alias (e.g.
 * legacy Firebase UID -> accounts.id) after an authorized lookup so future
 * concurrent writers using mixed identifiers share the same queue key.
 * This never alters authorization — routes always re-verify inside the tx.
 */
export function rememberLedgerLockAlias(
  requestedWorkspaceOwnerId: string | null | undefined,
  resolvedOwnerId: string | null | undefined,
): void {
  const req = (requestedWorkspaceOwnerId || '').trim();
  const res = (resolvedOwnerId || '').trim();
  if (!req || !res || req === 'guest' || req === res) return;
  if (ownerAliases.size >= MAX_ALIAS_CACHE) {
    const oldest = ownerAliases.keys().next().value;
    if (oldest !== undefined) ownerAliases.delete(oldest);
  }
  ownerAliases.set(req, res);
}

/** Resolve the deterministic in-process mutex key for a ledger mutation. */
export function resolveLedgerLockKey(
  actorId: string,
  requestedWorkspaceOwnerId?: string | null,
  sharedWorkspaceId?: string | null,
): string {
  const sw = (sharedWorkspaceId || '').trim();
  if (sw) return `sw:${sw}`;
  const req = (requestedWorkspaceOwnerId || '').trim();
  if (!req || req === 'guest' || req === actorId) {
    return `owner:${actorId}`;
  }
  const aliased = ownerAliases.get(req);
  return `owner:${aliased || req}`;
}

/** Clear cached lock aliases (intended for deterministic unit tests). */
export function clearLedgerLockAliases(): void {
  ownerAliases.clear();
}

/**
 * Execute `fn` strictly sequentially relative to other callers holding the
 * same `key`, while allowing distinct keys to run in parallel. Errors inside
 * `fn` propagate to the caller without poisoning subsequent waiters.
 */
export async function withLedgerOwnerLock<T>(key: string, fn: () => Promise<T>): Promise<T> {
  const prev = lockChains.get(key);
  let release!: () => void;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  lockChains.set(key, gate);

  if (prev) {
    await prev.catch(() => {});
  }
  try {
    return await fn();
  } finally {
    release();
    if (lockChains.get(key) === gate) {
      lockChains.delete(key);
    }
  }
}
