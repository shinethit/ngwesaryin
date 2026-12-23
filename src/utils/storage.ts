import {
  deleteEncryptedVaultBlob,
  hasEncryptedVaultSupport,
  readEncryptedVaultEntriesByPrefix,
  writeEncryptedVaultBlob,
} from '../lib/localEncryptedStore';

export const safeGetItem = (key: string): string | null => {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage.getItem(key);
    }
    return null;
  } catch (e) {
    return null;
  }
};

export const safeSetItem = (key: string, value: string): void => {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(key, value);
    }
  } catch (e) {}
};

export const safeRemoveItem = (key: string): void => {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.removeItem(key);
    }
  } catch (e) {}
};


// ═══════════════════════════════════════════════════════════════
// [v6.11.0 S4] User-scoped storage
// ───────────────────────────────────────────────────────────────
// Keys starting with 'ngwe_' are per-user EXCEPT the small set of
// device-global keys below. Before setStorageScope() runs, scoped
// keys return null and writes are silently dropped — this prevents
// leaking one user's data into another user's session.
// ═══════════════════════════════════════════════════════════════

const __DEVICE_GLOBAL_KEYS = new Set<string>([
  'ngwe_guest_mode',
  'ngwe_lang',
  'ngwe_lang_mode',         // device vs manual language choice
  'ngwe_lang_picker_seen',  // [v7.4.1] first-launch flag
  'ngwe_amount_display',     // [v7.5.99] display preference, like ngwe_lang
  'ngwe_calendar_overlays',  // [v7.7.0] Smart Calendar overlay toggles, per-device display preference
  'ngwe_journal_enabled',    // [v7.7.0] Daily Notes opt-in, per-device, default OFF (entries stay scoped)
  'ngwe_smart_units',        // smart hierarchical units ('off' | 'decimal' | 'split')
  'ngwe_smart_numerals',     // smart unit numeral format ('latin' | 'myanmar')
  'ngwe_ui_mode',
  'ngwe_seasonal_theme',  // [v7.7.61] seasonal snow auto/on/off, per-device display preference
  'ngwe_hide_balances',
  'ngwe_tutorial_v8_seen',
  'ngwe_dismissed_tips',
  'ngwe_default_tab',
  'ngwe_quick_entry_default',
  'ngwe_cached_pg_session', // [v7.8.2] identity-only offline-entry cache, no token
]);

export const STORAGE_SCOPE_CHANGED_EVENT = 'ngwe:storage-scope-changed';

const __LAST_SCOPE_KEY   = '__ngwe_last_scope';
const __MIGRATION_MARKER = '__ngwe_mig_v610_owner';

let __storageScope: string | null = null;
let __vaultActive = false;
const __vaultRamCache = new Map<string, string>();
let __vaultHydratePromise: Promise<boolean> | null = null;

// [v7.6.81] Node-safe load: savingsPots.ts now imports safeGetItem,
// so this module is evaluated in node test contexts where `localStorage`
// does not exist. The raw bindings become inert stubs there (every
// consumer already guards with try/catch or a window check); in the
// browser the bindings are exactly as before.
const __hasLocalStorage = typeof localStorage !== 'undefined';
const __rawGet = __hasLocalStorage
  ? localStorage.getItem.bind(localStorage)
  : (_key: string): string | null => null;
const __rawSet = __hasLocalStorage
  ? localStorage.setItem.bind(localStorage)
  : (_key: string, _value: string): void => {};
const __rawRemove = __hasLocalStorage
  ? localStorage.removeItem.bind(localStorage)
  : (_key: string): void => {};
const __rawKey = __hasLocalStorage
  ? localStorage.key.bind(localStorage)
  : (_index: number): string | null => null;

// Restore last-known scope immediately, so initial reads (before
// Firebase auth resolves) see the correct user's data.
try {
  const saved = __rawGet(__LAST_SCOPE_KEY);
  if (saved) __storageScope = saved;
} catch { /* ignore */ }

function __isScoped(key: string): boolean {
  return key.startsWith('ngwe_') && !__DEVICE_GLOBAL_KEYS.has(key);
}

function __scopedKey(key: string): string | null {
  if (!__isScoped(key)) return key;
  if (!__storageScope) return null;
  return '_u_' + __storageScope + '_' + key;
}

try {
  (localStorage as any).getItem = function (key: string): string | null {
    const k = __scopedKey(key);
    if (k === null) return null;
    if (__vaultActive && __isScoped(key)) {
      const cached = __vaultRamCache.get(k);
      if (cached !== undefined) return cached;
    }
    return __rawGet(k);
  };
  (localStorage as any).setItem = function (key: string, value: string): void {
    const k = __scopedKey(key);
    if (k === null) return;
    if (__vaultActive && __isScoped(key)) {
      __vaultRamCache.set(k, value);
      __rawRemove(k);
      void writeEncryptedVaultBlob(k, value);
      return;
    }
    __rawSet(k, value);
  };
  (localStorage as any).removeItem = function (key: string): void {
    const k = __scopedKey(key);
    if (k === null) return;
    __vaultRamCache.delete(k);
    __rawRemove(k);
    if (__vaultActive && __isScoped(key)) {
      void deleteEncryptedVaultBlob(k);
    }
  };
} catch (e) {
  console.warn('[S4] Failed to patch localStorage — scoping disabled.', e);
}

function __enumerateLegacyKeys(): string[] {
  const out: string[] = [];
  try {
    const len = localStorage.length;
    for (let i = 0; i < len; i++) {
      const k = __rawKey(i);
      if (!k) continue;
      if (k.startsWith('_u_')) continue;
      if (!__isScoped(k)) continue;
      out.push(k);
    }
  } catch { /* ignore */ }
  return out;
}

function __migrateLegacyKeysOnce(scope: string): void {
  try {
    const prev = __rawGet(__MIGRATION_MARKER);
    if (prev === scope) return;
    if (prev && prev !== scope) return;
    const legacy = __enumerateLegacyKeys();
    let moved = 0;
    for (const key of legacy) {
      const oldVal = __rawGet(key);
      if (oldVal === null) continue;
      const newKey = '_u_' + scope + '_' + key;
      if (__vaultActive) {
        if (!__vaultRamCache.has(newKey)) {
          __vaultRamCache.set(newKey, oldVal);
          void writeEncryptedVaultBlob(newKey, oldVal);
          moved++;
        }
        __rawRemove(newKey);
      } else if (__rawGet(newKey) === null) {
        __rawSet(newKey, oldVal);
        moved++;
      }
      __rawRemove(key);
    }
    __rawSet(__MIGRATION_MARKER, scope);
    if (moved > 0) {
      console.log('[S4] Migrated ' + moved + ' legacy key(s) into scope "' + scope + '"');
    }
  } catch (e) {
    console.warn('[S4] Migration failed:', e);
  }
}

const __PIN_LEGACY_KEYS = ['ngwe_pin', 'ngwe_pin_salt', 'ngwe_pin_settings'] as const;

function __migrateLegacyPinKeysOnce(scope: string): void {
  try {
    for (const key of __PIN_LEGACY_KEYS) {
      const oldVal = __rawGet(key);
      if (oldVal === null) continue;
      const newKey = '_u_' + scope + '_' + key;
      if (__vaultActive) {
        if (!__vaultRamCache.has(newKey)) {
          __vaultRamCache.set(newKey, oldVal);
          void writeEncryptedVaultBlob(newKey, oldVal);
        }
        __rawRemove(newKey);
      } else if (__rawGet(newKey) === null) {
        __rawSet(newKey, oldVal);
      }
      __rawRemove(key);
    }
  } catch { /* ignore */ }
}

export async function hydrateEncryptedStorageVault(): Promise<boolean> {
  if (__vaultHydratePromise) return __vaultHydratePromise;
  __vaultHydratePromise = (async () => {
    if (!hasEncryptedVaultSupport() || !__hasLocalStorage) return false;
    const { ok, entries } = await readEncryptedVaultEntriesByPrefix('_u_');
    if (!ok) return false;

    for (const [k, v] of entries) {
      __vaultRamCache.set(k, v);
    }

    // Migrate any plaintext scoped _u_* entries still in localStorage into AES-256-GCM vault
    const rawKeysToMigrate: string[] = [];
    try {
      const len = localStorage.length;
      for (let i = 0; i < len; i++) {
        const rk = __rawKey(i);
        if (rk && rk.startsWith('_u_')) rawKeysToMigrate.push(rk);
      }
    } catch { /* ignore */ }

    for (const rk of rawKeysToMigrate) {
      const val = __rawGet(rk);
      if (val !== null) {
        if (!__vaultRamCache.has(rk)) {
          __vaultRamCache.set(rk, val);
          await writeEncryptedVaultBlob(rk, val);
        }
        __rawRemove(rk);
      }
    }

    __vaultActive = true;
    // [v7.7.14] main.tsx no longer waits for hydration before
    // mounting (1.5s race), so the app may already be on screen
    // with pre-vault reads. Re-broadcast the (unchanged) scope so
    // persisted-state hooks re-read the decrypted values in place.
    // Before mount there are no listeners — harmless.
    if (typeof window !== 'undefined') {
      try {
        window.dispatchEvent(
          new CustomEvent(STORAGE_SCOPE_CHANGED_EVENT, {
            detail: { prevScope: __storageScope, nextScope: __storageScope },
          })
        );
      } catch { /* ignore */ }
    }
    return true;
  })().catch(() => false);
  return __vaultHydratePromise;
}

export function isEncryptedStorageVaultActive(): boolean {
  return __vaultActive;
}

export function readActiveScope(): string | null {
  return __storageScope;
}

export function readScopedRawItem(scope: string, key: string): string | null {
  const fullKey = '_u_' + scope + '_' + key;
  if (__vaultActive) {
    const cached = __vaultRamCache.get(fullKey);
    if (cached !== undefined) return cached;
  }
  try {
    return __rawGet(fullKey);
  } catch {
    return null;
  }
}

export function writeScopedRawItem(scope: string, key: string, value: string): void {
  const fullKey = '_u_' + scope + '_' + key;
  if (__vaultActive) {
    __vaultRamCache.set(fullKey, value);
    __rawRemove(fullKey);
    void writeEncryptedVaultBlob(fullKey, value);
    return;
  }
  try {
    __rawSet(fullKey, value);
  } catch { /* ignore */ }
}

export function removeScopedRawItem(scope: string, key: string): void {
  const fullKey = '_u_' + scope + '_' + key;
  __vaultRamCache.delete(fullKey);
  if (__vaultActive) {
    void deleteEncryptedVaultBlob(fullKey);
  }
  try {
    __rawRemove(fullKey);
  } catch { /* ignore */ }
}

export function enumerateScopedKeys(scope: string): string[] {
  const prefix = '_u_' + scope + '_';
  const out = new Set<string>();
  for (const k of __vaultRamCache.keys()) {
    if (k.startsWith(prefix)) out.add(k.slice(prefix.length));
  }
  try {
    const len = localStorage.length;
    for (let i = 0; i < len; i++) {
      const k = __rawKey(i);
      if (k && k.startsWith(prefix)) {
        out.add(k.slice(prefix.length));
      }
    }
  } catch { /* ignore */ }
  return Array.from(out);
}

/**
 * Set the active storage scope. Called by AuthContext whenever the
 * Firebase auth state resolves or changes.
 *
 * Updates the active prefix, migrates any legacy keys into the scope,
 * and broadcasts STORAGE_SCOPE_CHANGED_EVENT so React hooks and
 * singletons re-hydrate in place without a destructive page reload.
 */
export function setStorageScope(scope: string | null): void {
  const prev = __storageScope;
  if (scope === prev) return;

  __storageScope = scope;
  try {
    if (scope) __rawSet(__LAST_SCOPE_KEY, scope);
    else       __rawRemove(__LAST_SCOPE_KEY);
  } catch { /* ignore */ }

  if (scope) {
    __migrateLegacyKeysOnce(scope);
    __migrateLegacyPinKeysOnce(scope);
  }

  if (typeof window === 'undefined') return;
  try {
    window.dispatchEvent(
      new CustomEvent(STORAGE_SCOPE_CHANGED_EVENT, {
        detail: { prevScope: prev, nextScope: scope },
      })
    );
  } catch { /* ignore */ }
}
