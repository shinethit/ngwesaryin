import { describe, it, expect, beforeEach } from 'vitest';
import { readFileSync } from 'fs';

// [v7.8.2] Offline login gate: signed-in native session must open
// on local data offline, never on definitive rejection/logout.
const store = new Map<string, string>();
const storageStub = {
  getItem: (k: string) => store.get(k) ?? null,
  setItem: (k: string, v: string) => { store.set(k, v); },
  removeItem: (k: string) => { store.delete(k); },
  key: (i: number) => [...store.keys()][i] ?? null,
  get length() { return store.size; },
};
(globalThis as any).localStorage = storageStub;
(globalThis as any).window = { localStorage: storageStub, addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => true };

const mod = await import('./cachedPgSession');

describe('cachedPgSession v7.8.2', () => {
  beforeEach(() => store.clear());
  it('round-trips identity, holds no token', () => {
    mod.saveCachedPgSession({ uid: 'u1', email: 'a@b.c', displayName: 'A', photoURL: null, emailVerified: true, providers: ['password'], accountCreatedAt: null });
    const c = mod.readCachedPgSession();
    expect(c?.uid).toBe('u1');
    expect(JSON.stringify(c)).not.toMatch(/token/i);
  });
  it('transient/offline keeps entry, rejected does not', () => {
    mod.saveCachedPgSession({ uid: 'u1', email: null, displayName: null, photoURL: null, emailVerified: false, providers: [], accountCreatedAt: null });
    const c = mod.readCachedPgSession();
    expect(mod.shouldUseCachedSession(c, 'transient')).toBe(true);
    expect(mod.shouldUseCachedSession(c, null)).toBe(true);
    expect(mod.shouldUseCachedSession(c, 'rejected')).toBe(false);
    expect(mod.shouldUseCachedSession(null, 'transient')).toBe(false);
  });
  it('clear removes entry; corrupt data reads null', () => {
    mod.saveCachedPgSession({ uid: 'u1', email: null, displayName: null, photoURL: null, emailVerified: false, providers: [], accountCreatedAt: null });
    mod.clearCachedPgSession();
    expect(mod.readCachedPgSession()).toBeNull();
    store.set(mod.CACHED_PG_SESSION_KEY, '{bad');
    expect(mod.readCachedPgSession()).toBeNull();
  });
  it('AuthContext wires cached entry, rejected kick, online restore, logout clear', () => {
    const src = readFileSync('src/context/AuthContext.tsx', 'utf8');
    expect(src).toContain('applyCachedPgSession(cached)');
    expect(src).toContain("getLastRefreshOutcome() === 'rejected'");
    expect(src).toContain("window.addEventListener('online', onOnlineRestore)");
    expect(src).toContain('clearCachedPgSession(); // [v7.8.2]');
    expect(src).toContain('cachedOnlyRef.current');
  });
});
