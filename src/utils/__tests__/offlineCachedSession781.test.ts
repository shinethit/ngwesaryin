import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  findDataScopeFromKeys,
  parseCachedIdentity,
  shouldEnterOfflineCached,
} from '../offlineCachedSession';

const AUTH = readFileSync(join(process.cwd(), 'src/context/AuthContext.tsx'), 'utf8');
const CLIENT = readFileSync(join(process.cwd(), 'src/lib/postgresApiClient.ts'), 'utf8');

describe('[v7.8.1] offline entry to cached/local data', () => {
  it('enters offline with a remembered identity', () => {
    expect(shouldEnterOfflineCached({ outcome: 'network', navigatorOnLine: false, hasIdentity: true, explicitlyLoggedOut: false })).toBe(true);
    expect(shouldEnterOfflineCached({ outcome: 'unknown', navigatorOnLine: false, hasIdentity: true, explicitlyLoggedOut: false })).toBe(true);
  });
  it('enters when server unreachable even if navigator claims online', () => {
    expect(shouldEnterOfflineCached({ outcome: 'network', navigatorOnLine: true, hasIdentity: true, explicitlyLoggedOut: false })).toBe(true);
    expect(shouldEnterOfflineCached({ outcome: 'server', navigatorOnLine: true, hasIdentity: true, explicitlyLoggedOut: false })).toBe(true);
  });
  it('never enters when the session was rejected or user logged out', () => {
    expect(shouldEnterOfflineCached({ outcome: 'unauthorized', navigatorOnLine: false, hasIdentity: true, explicitlyLoggedOut: false })).toBe(false);
    expect(shouldEnterOfflineCached({ outcome: 'network', navigatorOnLine: false, hasIdentity: true, explicitlyLoggedOut: true })).toBe(false);
    expect(shouldEnterOfflineCached({ outcome: 'network', navigatorOnLine: false, hasIdentity: false, explicitlyLoggedOut: false })).toBe(false);
  });
  it('identity snapshot validates and rejects guest/garbage', () => {
    expect(parseCachedIdentity(null)).toBeNull();
    expect(parseCachedIdentity('not json')).toBeNull();
    expect(parseCachedIdentity(JSON.stringify({ uid: 'guest' }))).toBeNull();
    const ok = parseCachedIdentity(JSON.stringify({ uid: 'u1', email: 'a@b.c', providers: ['password', 3] }));
    expect(ok?.uid).toBe('u1');
    expect(ok?.providers).toEqual(['password']);
  });
  it('recovers the data scope for pre-fix sign-ins, ignoring guest', () => {
    const keys = [
      '_u_guest_ngwe_transactions',
      '_u_u1_ngwe_transactions', '_u_u1_ngwe_wallets', '_u_u1_ngwe_plan',
      '_u_u2_ngwe_lang',
      '__ngwe_last_scope',
    ];
    expect(findDataScopeFromKeys(keys)).toBe('u1');
    expect(findDataScopeFromKeys(['_u_guest_ngwe_wallets'])).toBeNull();
    expect(findDataScopeFromKeys([])).toBeNull();
  });
  it('wiring: identity written on real session, cleared on logout, reconnect re-auths', () => {
    expect(AUTH).toContain('writeCachedIdentity({');
    expect(AUTH).toContain('clearCachedIdentity(true)');
    expect(AUTH).toContain('tryEnterOfflineCached');
    expect(AUTH).toContain("window.addEventListener('online', onOnline)");
    expect(AUTH).toContain('offlineCachedRef');
    // No token is ever persisted in the identity snapshot.
    expect(AUTH).not.toContain('writeCachedIdentity({ uid: apiUser.uid, token');
    expect(CLIENT).toContain("lastRefreshOutcome = res.status === 401 || res.status === 403 ? 'unauthorized' : 'server'");
    expect(CLIENT).toContain("lastRefreshOutcome = 'network'");
  });
});
