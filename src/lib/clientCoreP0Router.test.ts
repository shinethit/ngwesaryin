/**
 * Client-core P0-3 — users/{uid} root-doc routing must not lie.
 *
 * Before: fields outside a small allowlist were silently dropped,
 * apiUpdateMe / pgUpsertSavingsPot errors were swallowed with
 * catch(()=>{}), and the router always returned true (confirmed),
 * so settings like journalEnabled / globalWalletIds vanished while
 * the caller believed they were saved.
 *
 * Now: known fields map into PATCH /auth/me (incl. preferredLang,
 * pinEnabled, pinRequireOnStart); user settings with no PG storage
 * yet return false; apiUpdateMe / savings-pot failures return false;
 * unknown/metadata fields are dropped with a console.warn and do not
 * fail profile-consolidation writes. isPostgresOwnedPath pins which
 * paths PostgreSQL owns for the transport / Firebase caller.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

const h = vi.hoisted(() => ({
  apiRequest: vi.fn(async (..._args: any[]) => ({ ok: true })),
  apiUpdateMe: vi.fn(async (..._args: any[]) => ({ ok: true })),
  pgUpsertSavingsPot: vi.fn(async (..._args: any[]) => true),
}));

vi.mock('./postgresApiClient', () => ({
  apiRequest: h.apiRequest,
  apiUpdateMe: h.apiUpdateMe,
}));

vi.mock('./postgresSyncBridge', () => {
  const ok = vi.fn(async (..._args: any[]) => true);
  return {
    pgDeleteBudget: ok,
    pgDeleteCategory: ok,
    pgDeleteDebt: ok,
    pgDeleteFuelLog: ok,
    pgDeleteJournalEntry: ok,
    pgDeleteMaintenanceLog: ok,
    pgDeleteShop: ok,
    pgDeleteTireLog: ok,
    pgDeleteTransaction: ok,
    pgDeleteVehicle: ok,
    pgDeleteWallet: ok,
    pgShareWallet: ok,
    pgUpsertBudget: ok,
    pgUpsertCategory: ok,
    pgUpsertDebt: ok,
    pgUpsertFuelLog: ok,
    pgUpsertJournalEntry: ok,
    pgUpsertMaintenanceLog: ok,
    pgUpsertSavingsPot: h.pgUpsertSavingsPot,
    pgUpsertShop: ok,
    pgUpsertTireLog: ok,
    pgUpsertVehicle: ok,
    pgUpsertWallet: ok,
    usePgCloud: () => true,
  };
});

import { isPostgresOwnedPath, routeSetDocToPostgres } from './postgresDocRouter';

const ROOT = 'users/uid-1';
let warnSpy: ReturnType<typeof vi.spyOn>;

beforeEach(() => {
  vi.clearAllMocks();
  h.apiUpdateMe.mockResolvedValue({ ok: true });
  h.pgUpsertSavingsPot.mockResolvedValue(true);
  warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
});

afterEach(() => {
  warnSpy.mockRestore();
});

describe('users root-doc: journalEnabled/globalWalletPick PG storage (v7.7.90)', () => {
  it('journalEnabled patches and confirms', async () => {
    await expect(routeSetDocToPostgres(ROOT, { journalEnabled: true, journalEnabledUpdatedAt: 5 })).resolves.toBe(true);
    expect(h.apiUpdateMe).toHaveBeenCalledWith({ journalEnabled: true, journalEnabledUpdatedAt: 5 });
  });

  it('globalWalletPick patches and confirms', async () => {
    await expect(
      routeSetDocToPostgres(ROOT, { globalWalletIds: ['w1'], globalWalletExplicit: true, globalWalletUpdatedAt: 1 }),
    ).resolves.toBe(true);
    expect(h.apiUpdateMe).toHaveBeenCalledWith({ globalWalletIds: ['w1'], globalWalletExplicit: true, globalWalletUpdatedAt: 1 });
  });

  it('mixed write lands every field in one patch', async () => {
    await expect(
      routeSetDocToPostgres(ROOT, { dailySpendingLimit: 50000, journalEnabled: false, journalEnabledUpdatedAt: 2 }),
    ).resolves.toBe(true);
    expect(h.apiUpdateMe).toHaveBeenCalledWith({ dailySpendingLimit: 50000, journalEnabled: false, journalEnabledUpdatedAt: 2 });
  });
});

describe('users root-doc: failures propagate as false', () => {
  it('apiUpdateMe rejection returns false (not swallowed)', async () => {
    h.apiUpdateMe.mockRejectedValueOnce(new Error('network'));
    await expect(routeSetDocToPostgres(ROOT, { displayName: 'A' })).resolves.toBe(false);
  });

  it('savings pot upsert returning false returns false', async () => {
    h.pgUpsertSavingsPot.mockResolvedValueOnce(false);
    await expect(
      routeSetDocToPostgres(ROOT, { savingsPots: [{ id: 'p1', name: 'Trip' }] }),
    ).resolves.toBe(false);
  });

  it('savings pot upsert throwing returns false', async () => {
    h.pgUpsertSavingsPot.mockRejectedValueOnce(new Error('boom'));
    await expect(
      routeSetDocToPostgres(ROOT, { savingsPots: [{ id: 'p1', name: 'Trip' }] }),
    ).resolves.toBe(false);
  });

  it('savings pot without id/name returns false', async () => {
    await expect(
      routeSetDocToPostgres(ROOT, { savingsPots: [{ name: 'No id' }] }),
    ).resolves.toBe(false);
    expect(h.pgUpsertSavingsPot).not.toHaveBeenCalled();
  });
});

describe('users root-doc: known fields map into the PATCH /auth/me patch', () => {
  it('maps renamed fields and returns true', async () => {
    await expect(
      routeSetDocToPostgres(ROOT, {
        dailySpendingLimit: 10000,
        savingsTargetDefault: 200000,
        savingsTargetEnabled: true,
        displayName: 'Sithu',
        customUnits: ['bowl'],
        customGasStations: ['Denko'],
        deletedCategories: ['c1'],
        deletedBudgets: ['b1'],
        sharedWalletScope: { w1: 'all' },
      }),
    ).resolves.toBe(true);
    expect(h.apiUpdateMe).toHaveBeenCalledWith({
      dailySpendingLimit: 10000,
      monthlySavingsTarget: 200000,
      savingsTargetEnabled: true,
      displayName: 'Sithu',
      customUnits: ['bowl'],
      customGasStations: ['Denko'],
      deletedCategoryIds: ['c1'],
      deletedBudgetIds: ['b1'],
      sharedWalletScopeOverrides: { w1: 'all' },
    });
    expect(warnSpy).not.toHaveBeenCalled();
  });

  it('preferredLang / pinEnabled / pinRequireOnStart are patched', async () => {
    await expect(
      routeSetDocToPostgres(ROOT, { preferredLang: 'en', pinEnabled: true, pinRequireOnStart: false }),
    ).resolves.toBe(true);
    expect(h.apiUpdateMe).toHaveBeenCalledWith({
      preferredLang: 'en',
      pinEnabled: true,
      pinRequireOnStart: false,
    });
  });

  it('wrong-typed known field is dropped with a warn, not patched', async () => {
    await expect(
      routeSetDocToPostgres(ROOT, { preferredLang: 42, displayName: 'A' }),
    ).resolves.toBe(true);
    expect(h.apiUpdateMe).toHaveBeenCalledWith({ displayName: 'A' });
    expect(warnSpy).toHaveBeenCalledWith(expect.stringContaining('preferredLang'));
  });

  it('savings pots upsert and return true', async () => {
    await expect(
      routeSetDocToPostgres(ROOT, { savingsPots: [{ id: 'p1', name: 'Trip' }, { id: 'p2', name: 'Bike' }] }),
    ).resolves.toBe(true);
    expect(h.pgUpsertSavingsPot).toHaveBeenCalledTimes(2);
    expect(h.apiUpdateMe).not.toHaveBeenCalled();
  });
});

describe('users root-doc: metadata / unknown fields', () => {
  it('empty data returns true without calls or warns', async () => {
    await expect(routeSetDocToPostgres(ROOT, {})).resolves.toBe(true);
    expect(h.apiUpdateMe).not.toHaveBeenCalled();
    expect(warnSpy).not.toHaveBeenCalled();
  });

  it('profile-consolidation metadata warns but returns true', async () => {
    await expect(
      routeSetDocToPostgres(ROOT, {
        userId: 'uid-1',
        email: 'a@example.com',
        displayName: 'Sithu',
        photoURL: '',
        plan: 'premium',
        premiumExpiresAt: null,
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-02T00:00:00.000Z',
        collaborators: ['b@example.com'],
      }),
    ).resolves.toBe(true);
    expect(h.apiUpdateMe).toHaveBeenCalledWith({ displayName: 'Sithu' });
    expect(warnSpy).toHaveBeenCalledWith(expect.stringContaining('collaborators'));
  });
});

describe('isPostgresOwnedPath', () => {
  it.each([
    'users/uid-1',
    'users/uid-1/transactions/t1',
    'users/uid-1/wallets/w1',
    'users/uid-1/categories/c1',
    'users/uid-1/budgets/b1',
    'users/uid-1/debts/d1',
    'users/uid-1/shops/s1',
    'users/uid-1/vehicles/v1',
    'users/uid-1/fuelLogs/f1',
    'users/uid-1/vehicleMaintenance/m1',
    'users/uid-1/tirePressureLogs/tp1',
    'users/uid-1/journalEntries/j1',
    'users/uid-1/journalTombstones/j1',
    'users/uid-1/tombstones/t1',
    'sharedWallets/sw1',
    'sharedWallets/sw1/transactions/t1',
  ])('owns %s', (path) => {
    expect(isPostgresOwnedPath(path)).toBe(true);
  });

  it.each([
    '',
    'users',
    'users/uid-1/unknownColl/x1',
    'users/uid-1/transactions',
    'users/uid-1/transactions/t1/extra',
    'sharedWallets/sw1/wallets/w1',
    'public_shops/s1',
    'feedbacks/f1',
    'systemSettings/contactInfo',
  ])('does not own %s', (path) => {
    expect(isPostgresOwnedPath(path)).toBe(false);
  });
});
