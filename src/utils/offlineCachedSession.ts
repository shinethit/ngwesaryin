// [v7.8.1 offline] Cached identity for offline entry.
//
// Root cause of "no internet -> stuck at login": the Postgres session
// lives in a RAM access token + HttpOnly refresh cookie. Offline, the
// refresh fetch fails, Firebase has no user for native email/passkey
// logins, and nothing on device remembered WHO was signed in — so the
// app fell through to LoginScreen even though all the user's data was
// already stored locally under their scope.
//
// Fix: persist a NON-SECRET identity snapshot (uid/email/name — never
// a token) whenever a real session is applied. On boot, if the
// session check fails because the network/server is unreachable (not
// because the session was rejected), enter the app with that identity
// and the locally stored data. Writes queue as usual and sync when
// the connection returns; the real session is re-established then.
//
// Explicit logout clears the snapshot and sets a marker so a later
// offline boot never resurrects a signed-out account.

export interface CachedPgIdentity {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  emailVerified: boolean;
  providers: string[];
  accountCreatedAt?: string;
  savedAt: number;
}

export const CACHED_IDENTITY_KEY = '__ngwe_cached_pg_identity';
export const LOGGED_OUT_KEY = '__ngwe_explicit_logout';

function rawGet(key: string): string | null {
  try {
    return typeof localStorage !== 'undefined' ? localStorage.getItem(key) : null;
  } catch {
    return null;
  }
}
function rawSet(key: string, value: string): void {
  try {
    if (typeof localStorage !== 'undefined') localStorage.setItem(key, value);
  } catch { /* ignore */ }
}
function rawRemove(key: string): void {
  try {
    if (typeof localStorage !== 'undefined') localStorage.removeItem(key);
  } catch { /* ignore */ }
}

export function parseCachedIdentity(raw: string | null): CachedPgIdentity | null {
  if (!raw) return null;
  try {
    const p = JSON.parse(raw) as Partial<CachedPgIdentity>;
    if (!p || typeof p.uid !== 'string' || !p.uid || p.uid === 'guest') return null;
    return {
      uid: p.uid,
      email: typeof p.email === 'string' ? p.email : null,
      displayName: typeof p.displayName === 'string' ? p.displayName : null,
      photoURL: typeof p.photoURL === 'string' ? p.photoURL : null,
      emailVerified: Boolean(p.emailVerified),
      providers: Array.isArray(p.providers) ? p.providers.filter((x) => typeof x === 'string') : [],
      accountCreatedAt: typeof p.accountCreatedAt === 'string' ? p.accountCreatedAt : undefined,
      savedAt: typeof p.savedAt === 'number' ? p.savedAt : 0,
    };
  } catch {
    return null;
  }
}

export function writeCachedIdentity(id: Omit<CachedPgIdentity, 'savedAt'>): void {
  if (!id.uid || id.uid === 'guest') return;
  rawSet(CACHED_IDENTITY_KEY, JSON.stringify({ ...id, savedAt: Date.now() }));
  rawRemove(LOGGED_OUT_KEY);
}

export function readCachedIdentity(): CachedPgIdentity | null {
  return parseCachedIdentity(rawGet(CACHED_IDENTITY_KEY));
}

/** Explicit logout / revoked session: forget identity, remember the choice. */
export function clearCachedIdentity(markLoggedOut: boolean): void {
  rawRemove(CACHED_IDENTITY_KEY);
  if (markLoggedOut) rawSet(LOGGED_OUT_KEY, '1');
}

export function wasExplicitlyLoggedOut(): boolean {
  return rawGet(LOGGED_OUT_KEY) === '1';
}

export type RefreshOutcome = 'ok' | 'unauthorized' | 'network' | 'server' | 'unknown';

/**
 * Offline entry is allowed only when the session check could not
 * reach an answer — never when the server actively rejected the
 * session (expired/revoked cookie must go to login, online or not).
 */
export function shouldEnterOfflineCached(args: {
  outcome: RefreshOutcome;
  navigatorOnLine: boolean;
  hasIdentity: boolean;
  explicitlyLoggedOut: boolean;
  // [v7.8.4] Internet up but VPN/server blackholed: the refresh
  // fetch hangs (outcome still 'unknown') for its full 15s timeout
  // while navigator.onLine is true, so the old gate kept the user
  // on the login screen — fully offline entered instantly, online-
  // but-unreachable stuck. After a short boot grace with no answer
  // at all, enter on the cached identity; the refresh keeps running
  // in the background and a late rejection returns to login.
  bootGraceExpired?: boolean;
}): boolean {
  if (!args.hasIdentity || args.explicitlyLoggedOut) return false;
  if (args.outcome === 'unauthorized' || args.outcome === 'ok') return false;
  if (!args.navigatorOnLine) return true;
  if (args.bootGraceExpired) return true;
  return args.outcome === 'network' || args.outcome === 'server';
}

/**
 * Recovery for devices that signed in before this fix (no identity
 * snapshot yet): find the user scope that actually holds local data.
 * Scoped keys look like `_u_<uid>_ngwe_transactions`. A previous
 * offline boot may have overwritten __ngwe_last_scope with 'guest',
 * so scan the keys themselves. Picks the scope with the most data
 * keys; requires at least one real data key (transactions/wallets).
 */
export function findDataScopeFromKeys(keys: string[]): string | null {
  const counts = new Map<string, number>();
  const hasData = new Set<string>();
  for (const k of keys) {
    const m = /^_u_(.+?)_(ngwe_.+)$/.exec(k);
    if (!m) continue;
    const scope = m[1];
    if (!scope || scope === 'guest') continue;
    counts.set(scope, (counts.get(scope) || 0) + 1);
    if (m[2] === 'ngwe_transactions' || m[2] === 'ngwe_wallets') hasData.add(scope);
  }
  let best: string | null = null;
  let bestCount = 0;
  for (const scope of hasData) {
    const c = counts.get(scope) || 0;
    if (c > bestCount) {
      best = scope;
      bestCount = c;
    }
  }
  return best;
}

export function listLocalStorageKeys(): string[] {
  const out: string[] = [];
  try {
    if (typeof localStorage === 'undefined') return out;
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k) out.push(k);
    }
  } catch { /* ignore */ }
  return out;
}
