import { safeGetItem, safeSetItem, safeRemoveItem } from '../utils/storage';

/**
 * [v7.8.2] Cached PG session identity for offline entry.
 *
 * The access JWT is RAM-only and the refresh token is an HttpOnly
 * cookie, so a native (email/password or passkey) session had NO
 * identity on device at boot: offline, the refresh fetch failed,
 * Firebase currentUser was null, and the app dropped a signed-in
 * user at the login gate with their local data behind it.
 *
 * This cache holds identity ONLY (uid/email/name/photo) — never a
 * token. It lets the app open on local data offline; writes queue
 * fail-closed (v7.7.90) and drain when the token returns. A
 * definitive refresh rejection (401/403) or logout clears it.
 */
export const CACHED_PG_SESSION_KEY = 'ngwe_cached_pg_session';

export interface CachedPgSession {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  emailVerified: boolean;
  providers: string[];
  accountCreatedAt: string | null;
  savedAt: string;
}

export type RefreshOutcome = 'ok' | 'rejected' | 'transient' | null;

/** Transient failure (offline / 5xx / timeout) keeps cached entry; a definitive rejection never does. */
export function shouldUseCachedSession(
  cached: CachedPgSession | null,
  outcome: RefreshOutcome,
): boolean {
  return Boolean(cached?.uid) && outcome !== 'rejected';
}

export function saveCachedPgSession(s: Omit<CachedPgSession, 'savedAt'>): void {
  if (!s.uid) return;
  safeSetItem(CACHED_PG_SESSION_KEY, JSON.stringify({ ...s, savedAt: new Date().toISOString() }));
}

export function readCachedPgSession(): CachedPgSession | null {
  try {
    const raw = safeGetItem(CACHED_PG_SESSION_KEY);
    if (!raw) return null;
    const p = JSON.parse(raw) as Partial<CachedPgSession>;
    if (!p || typeof p.uid !== 'string' || !p.uid) return null;
    return {
      uid: p.uid,
      email: typeof p.email === 'string' ? p.email : null,
      displayName: typeof p.displayName === 'string' ? p.displayName : null,
      photoURL: typeof p.photoURL === 'string' ? p.photoURL : null,
      emailVerified: Boolean(p.emailVerified),
      providers: Array.isArray(p.providers) ? p.providers.filter((x) => typeof x === 'string') : [],
      accountCreatedAt: typeof p.accountCreatedAt === 'string' ? p.accountCreatedAt : null,
      savedAt: typeof p.savedAt === 'string' ? p.savedAt : '',
    };
  } catch {
    return null;
  }
}

export function clearCachedPgSession(): void {
  safeRemoveItem(CACHED_PG_SESSION_KEY);
}
