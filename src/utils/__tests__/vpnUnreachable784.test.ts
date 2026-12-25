import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { shouldEnterOfflineCached } from '../offlineCachedSession';

const AUTH = readFileSync(join(process.cwd(), 'src/context/AuthContext.tsx'), 'utf8').replace(/\\/g, '/');
const CLIENT = readFileSync(join(process.cwd(), 'src/lib/postgresApiClient.ts'), 'utf8');

describe('[v7.8.4] internet up, VPN/server unreachable', () => {
  it('old gate stuck: online + outcome unknown (refresh still hanging) declined', () => {
    expect(shouldEnterOfflineCached({ outcome: 'unknown', navigatorOnLine: true, hasIdentity: true, explicitlyLoggedOut: false })).toBe(false);
  });
  it('after boot grace with no answer, enters on cached identity', () => {
    expect(shouldEnterOfflineCached({ outcome: 'unknown', navigatorOnLine: true, hasIdentity: true, explicitlyLoggedOut: false, bootGraceExpired: true })).toBe(true);
  });
  it('grace never overrides rejection, logout, or missing identity', () => {
    expect(shouldEnterOfflineCached({ outcome: 'unauthorized', navigatorOnLine: true, hasIdentity: true, explicitlyLoggedOut: false, bootGraceExpired: true })).toBe(false);
    expect(shouldEnterOfflineCached({ outcome: 'unknown', navigatorOnLine: true, hasIdentity: true, explicitlyLoggedOut: true, bootGraceExpired: true })).toBe(false);
    expect(shouldEnterOfflineCached({ outcome: 'unknown', navigatorOnLine: true, hasIdentity: false, explicitlyLoggedOut: false, bootGraceExpired: true })).toBe(false);
  });
  it('wiring: grace race, late rejection returns to login, timer retry, bounded auth', () => {
    expect(AUTH).toContain('Promise.race([refreshPromise, grace])');
    expect(AUTH).toContain('tryEnterOfflineCached({ bootGraceExpired: true })');
    expect(AUTH).toContain("getLastRefreshOutcome() === 'unauthorized' && offlineCachedRef.current");
    expect(AUTH).toContain('setInterval(onOnline, 30000)');
    expect(AUTH).toContain('withAuthTimeout(currentUser.getIdToken(), 8000)');
    expect(CLIENT).toContain('AUTH_API_TIMEOUT_MS = 10_000');
    expect(CLIENT).toContain('signal: timeoutSignal(AUTH_API_TIMEOUT_MS)');
  });
});
