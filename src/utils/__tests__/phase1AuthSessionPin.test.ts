import { describe, it, expect, beforeEach, vi } from 'vitest';
import { readFileSync } from 'node:fs';

// Install a minimal localStorage + window mock before importing storage.ts
const rawBackingStore = new Map<string, string>();
const dispatchedEvents: Array<{ type: string; detail: any }> = [];

const mockLocalStorage = {
  get length() {
    return rawBackingStore.size;
  },
  key(index: number) {
    return Array.from(rawBackingStore.keys())[index] ?? null;
  },
  getItem(key: string) {
    return rawBackingStore.has(key) ? rawBackingStore.get(key)! : null;
  },
  setItem(key: string, value: string) {
    rawBackingStore.set(key, String(value));
  },
  removeItem(key: string) {
    rawBackingStore.delete(key);
  },
  clear() {
    rawBackingStore.clear();
  },
};

const mockWindow = {
  localStorage: mockLocalStorage,
  location: {
    reload: vi.fn(),
    href: 'https://www.ngwesaryin.cc.cd/',
  },
  dispatchEvent(evt: any) {
    dispatchedEvents.push({ type: evt.type, detail: evt.detail });
    return true;
  },
};

(globalThis as any).localStorage = mockLocalStorage;
(globalThis as any).window = mockWindow;
if (typeof (globalThis as any).CustomEvent === 'undefined') {
  (globalThis as any).CustomEvent = class CustomEvent<T = any> {
    type: string;
    detail: T;
    constructor(type: string, init?: { detail?: T }) {
      this.type = type;
      this.detail = init?.detail as T;
    }
  };
}

const storage = await import('../storage');
const guestMigration = await import('../guestMigration');

const SRC = (rel: string) => readFileSync(new URL(rel, import.meta.url), 'utf8');

describe('Phase 1: Scoped storage & zero-reload switching', () => {
  beforeEach(() => {
    rawBackingStore.clear();
    dispatchedEvents.length = 0;
    mockWindow.location.reload.mockClear();
  });

  it('does not reload the page on scope change and broadcasts STORAGE_SCOPE_CHANGED_EVENT', () => {
    storage.setStorageScope('guest');
    storage.safeSetItem('ngwe_transactions', JSON.stringify([{ id: 'tx_g1' }]));

    storage.setStorageScope('user_123');
    expect(mockWindow.location.reload).not.toHaveBeenCalled();
    expect(dispatchedEvents.some((e) => e.type === storage.STORAGE_SCOPE_CHANGED_EVENT)).toBe(true);
    expect(storage.safeGetItem('ngwe_transactions')).toBeNull();

    storage.safeSetItem('ngwe_transactions', JSON.stringify([{ id: 'tx_u1' }]));
    storage.setStorageScope('guest');
    expect(JSON.parse(storage.safeGetItem('ngwe_transactions')!)).toEqual([{ id: 'tx_g1' }]);
  });

  it('scopes ngwe_pin per user and migrates legacy global PIN once', () => {
    rawBackingStore.set('ngwe_pin', JSON.stringify({ isEnabled: true, pin: 'hash1', pinSalt: 'salt1', requireOnStart: true }));
    storage.setStorageScope('user_a');

    expect(rawBackingStore.get('_u_user_a_ngwe_pin')).toContain('hash1');
    expect(rawBackingStore.has('ngwe_pin')).toBe(false);

    storage.setStorageScope('user_b');
    expect(storage.safeGetItem('ngwe_pin')).toBeNull();
  });
});

describe('Phase 1: Guest-to-account migration helpers', () => {
  beforeEach(() => {
    rawBackingStore.clear();
    storage.setStorageScope('user_a');
  });

  it('returns null when guest scope has only untouched default cash wallet', () => {
    storage.writeScopedRawItem(
      'guest',
      'ngwe_wallets',
      JSON.stringify([
        {
          id: 'cash',
          name: 'ငွေသား (လက်ဝယ်)',
          nameEn: 'Cash',
          balance: 0,
          initialBalance: 0,
          color: '#10B981',
          icon: 'Banknote',
          isDefault: true,
        },
      ])
    );
    expect(guestMigration.inspectGuestMigrationData('user_a')).toBeNull();
  });

  it('detects guest transactions, debts, custom wallet, and savings keys', () => {
    storage.writeScopedRawItem(
      'guest',
      'ngwe_transactions',
      JSON.stringify([{ id: 'g_tx_1', amount: 5000, type: 'expense', date: '2026-12-05', createdAt: '2026-12-05T10:00:00Z', walletId: 'cash', category: 'cat_food' }])
    );
    storage.writeScopedRawItem(
      'guest',
      'ngwe_debts',
      JSON.stringify([{ id: 'g_debt_1', personName: 'Aung', amount: 10000, type: 'payable' }])
    );
    storage.writeScopedRawItem('guest', 'ngwe_savings_target_2026-12', '100000');

    const summary = guestMigration.inspectGuestMigrationData('user_a');
    expect(summary).not.toBeNull();
    expect(summary!.transactionCount).toBe(1);
    expect(summary!.debtCount).toBe(1);
    expect(summary!.otherCount).toBe(1);

    // Dismissing hides prompt for identical signature
    guestMigration.dismissGuestMigrationForUid('user_a', summary!.signature);
    expect(guestMigration.inspectGuestMigrationData('user_a')).toBeNull();

    // Adding new guest data changes signature and prompts again
    storage.writeScopedRawItem(
      'guest',
      'ngwe_transactions',
      JSON.stringify([
        { id: 'g_tx_1', amount: 5000, type: 'expense', date: '2026-12-05', createdAt: '2026-12-05T10:00:00Z', walletId: 'cash', category: 'cat_food' },
        { id: 'g_tx_2', amount: 3000, type: 'income', date: '2026-12-05', createdAt: '2026-12-05T11:00:00Z', walletId: 'cash', category: 'cat_salary' },
      ])
    );
    expect(guestMigration.inspectGuestMigrationData('user_a')?.transactionCount).toBe(2);
  });

  it('merges guest records into account without overwriting colliding account IDs', () => {
    storage.writeScopedRawItem(
      'guest',
      'ngwe_transactions',
      JSON.stringify([
        { id: 'shared_id', amount: 100, type: 'expense', date: '2026-12-01', createdAt: '2026-12-01T00:00:00Z', walletId: 'cash', category: 'cat_food' },
        { id: 'guest_only', amount: 2500, type: 'expense', date: '2026-12-05', createdAt: '2026-12-05T00:00:00Z', walletId: 'cash', category: 'cat_food' },
      ])
    );
    storage.writeScopedRawItem('guest', 'ngwe_savings_target_2026-12', '50000');

    const snapshot = guestMigration.readGuestSnapshot();
    const res = guestMigration.mergeGuestSnapshotIntoAccount(
      snapshot,
      {
        transactions: [
          { id: 'shared_id', amount: 999, type: 'expense', date: '2026-12-02', createdAt: '2026-12-02T00:00:00Z', walletId: 'cash', category: 'cat_food' } as any,
        ],
        debts: [],
        wallets: [
          { id: 'cash', name: 'ငွေသား (လက်ဝယ်)', nameEn: 'Cash', balance: 0, initialBalance: 0, color: '#10B981', icon: 'Banknote' },
        ],
        categories: [],
        budgets: [],
        shops: [],
        vehicles: [],
        fuelLogs: [],
        vehicleMaintenance: [],
        tirePressureLogs: [],
      },
      'user_a'
    );

    expect(res.merged.transactions).toHaveLength(2);
    expect(res.merged.transactions.find((t) => t.id === 'shared_id')?.amount).toBe(999);
    expect(res.merged.transactions.find((t) => t.id === 'guest_only')?.lastEditedBy).toBe('user_a');
    expect(res.addedEntities.transactions.map((t) => t.id)).toEqual(['guest_only']);

    guestMigration.migrateGuestSavingsToUid(snapshot, 'user_a');
    expect(storage.readScopedRawItem('user_a', 'ngwe_savings_target_2026-12')).toBe('50000');

    guestMigration.clearGuestMigratedData();
    expect(guestMigration.inspectGuestMigrationData('user_b')).toBeNull();
  });
});

describe('Phase 1: Auth, LoginScreen, PinLockScreen & App wiring pins', () => {
  const AUTH_SRC = SRC('../../context/AuthContext.tsx');
  const LOGIN_SRC = SRC('../../components/LoginScreen.tsx');
  const PIN_SRC = SRC('../../components/PinLockScreen.tsx');
  const APP_SRC = SRC('../../App.tsx');
  const QUEUE_SRC = SRC('../../lib/syncQueue.ts');

  it('AuthContext defaults isGuestSession strictly to ngwe_guest_mode === true', () => {
    expect(AUTH_SRC).toContain("safeGetItem('ngwe_guest_mode') === 'true'");
    expect(AUTH_SRC).not.toContain("saved !== 'false'");
    expect(AUTH_SRC).toContain('signInWithRedirect');
    expect(AUTH_SRC).toContain('reauthenticateCurrentUser');
  });

  it('LoginScreen closes modal on Guest continue and supports locked Forgot-PIN reauth', () => {
    expect(LOGIN_SRC).toContain('handleGuestContinue');
    expect(LOGIN_SRC).toContain('hideGuestOption');
    expect(LOGIN_SRC).toContain('isForgotPinMode');
    expect(LOGIN_SRC).toContain('reauthenticateCurrentUser');
    expect(LOGIN_SRC).toContain('readOnly={Boolean(isForgotPinMode && lockedEmail)}');
  });

  it('PinLockScreen persists lockout state across reloads', () => {
    expect(PIN_SRC).toContain("const LOCKOUT_STORAGE_KEY = 'ngwe_pin_lockout';");
    expect(PIN_SRC).toContain('safeRemoveItem(LOCKOUT_STORAGE_KEY)');
    expect(PIN_SRC).toContain('readPersistedLockout()');
  });

  it('App.tsx wires full-screen LoginScreen modals, Forgot-PIN locked email, and GuestMigrationModal', () => {
    expect(APP_SRC).toContain('sharedInfoModalsElement');
    expect(APP_SRC).toContain('isForgotPinMode={true}');
    expect(APP_SRC).toContain('lockedEmail={user?.email || null}');
    expect(APP_SRC).toContain('<GuestMigrationModal');
    expect(APP_SRC).toContain('STORAGE_SCOPE_CHANGED_EVENT');
    expect(QUEUE_SRC).toContain('reloadForScope()');
  });
});
