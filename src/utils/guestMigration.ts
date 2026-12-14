import type {
  BudgetConfig,
  Category,
  Debt,
  FuelLog,
  JournalEntry,
  ShopContact,
  TirePressureLog,
  Transaction,
  Vehicle,
  VehicleMaintenance,
  Wallet,
} from '../types';
import { INITIAL_BUDGETS, INITIAL_CATEGORIES, INITIAL_WALLETS } from '../data/initialData';
import { mergeById, mergeByKey } from './mergeById';
import { mergeJournalEntries, normalizeJournalEntry } from './journal';
import {
  enumerateScopedKeys,
  readScopedRawItem,
  removeScopedRawItem,
  writeScopedRawItem,
} from './storage';

export interface GuestSnapshot {
  transactions: Transaction[];
  debts: Debt[];
  wallets: Wallet[];
  categories: Category[];
  budgets: BudgetConfig[];
  shops: ShopContact[];
  vehicles: Vehicle[];
  fuelLogs: FuelLog[];
  vehicleMaintenance: VehicleMaintenance[];
  tirePressureLogs: TirePressureLog[];
  savingsKeys: Array<{ key: string; value: string }>;
  // [v7.7.0] Guest Daily Notes (opt-in local entries). Optional in
  // the type so older fixtures stay valid; real snapshots fill it.
  journalEntries?: JournalEntry[];
}

export interface GuestMigrationSummary {
  signature: string;
  transactionCount: number;
  debtCount: number;
  walletCount: number;
  shopCount: number;
  vehicleCount: number;
  journalCount: number;
  categoryCount: number;
  budgetCount: number;
  otherCount: number;
  snapshot: GuestSnapshot;
}

const GUEST_DATA_KEYS = [
  'ngwe_transactions',
  'ngwe_debts',
  'ngwe_wallets',
  'ngwe_categories',
  'ngwe_budgets',
  'ngwe_shops',
  'ngwe_vehicles',
  'ngwe_fuel_logs',
  'ngwe_vehicle_maintenance',
  'ngwe_tire_logs',
] as const;

const DISMISSED_SIG_KEY = 'ngwe_guest_migration_dismissed_sig';

function parseArray<T>(raw: string | null): T[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function isUntouchedDefaultCashWallet(wallets: Wallet[]): boolean {
  if (wallets.length === 0) return true;
  if (wallets.length > 1) return false;
  const w = wallets[0];
  const def = INITIAL_WALLETS[0];
  return (
    w.id === def.id &&
    w.name === def.name &&
    Number(w.balance || 0) === 0 &&
    Number(w.initialBalance || 0) === 0
  );
}

export function readGuestSnapshot(): GuestSnapshot {
  const scopedKeys = enumerateScopedKeys('guest');
  const savingsKeys: Array<{ key: string; value: string }> = [];
  for (const k of scopedKeys) {
    if (k.startsWith('ngwe_savings_target_') || k === 'ngwe_savings_pots') {
      const val = readScopedRawItem('guest', k);
      if (val !== null) {
        savingsKeys.push({ key: k, value: val });
      }
    }
  }

  return {
    transactions: parseArray<Transaction>(readScopedRawItem('guest', 'ngwe_transactions')),
    debts: parseArray<Debt>(readScopedRawItem('guest', 'ngwe_debts')),
    wallets: parseArray<Wallet>(readScopedRawItem('guest', 'ngwe_wallets')),
    categories: parseArray<Category>(readScopedRawItem('guest', 'ngwe_categories')),
    budgets: parseArray<BudgetConfig>(readScopedRawItem('guest', 'ngwe_budgets')),
    shops: parseArray<ShopContact>(readScopedRawItem('guest', 'ngwe_shops')),
    vehicles: parseArray<Vehicle>(readScopedRawItem('guest', 'ngwe_vehicles')),
    fuelLogs: parseArray<FuelLog>(readScopedRawItem('guest', 'ngwe_fuel_logs')),
    vehicleMaintenance: parseArray<VehicleMaintenance>(readScopedRawItem('guest', 'ngwe_vehicle_maintenance')),
    tirePressureLogs: parseArray<TirePressureLog>(readScopedRawItem('guest', 'ngwe_tire_logs')),
    savingsKeys,
    journalEntries: parseArray<unknown>(readScopedRawItem('guest', 'ngwe_journal_entries'))
      .map((item) => normalizeJournalEntry(item))
      .filter((entry): entry is JournalEntry => !!entry),
  };
}

// [v7.7.2 B-03] Categories/budgets the guest actually customised:
// entries that differ from the seeded defaults (or are new). The
// untouched seeded lists are not meaningful guest data.
export function countCustomisedCategories(categories: Category[]): number {
  const initialById = new Map(INITIAL_CATEGORIES.map((c) => [c.id, JSON.stringify(c)]));
  return categories.filter((c) => initialById.get(c.id) !== JSON.stringify(c)).length;
}
export function countCustomisedBudgets(budgets: BudgetConfig[]): number {
  const initialById = new Map(INITIAL_BUDGETS.map((b) => [b.categoryId, JSON.stringify(b)]));
  return budgets.filter((b) => initialById.get(b.categoryId) !== JSON.stringify(b)).length;
}

export function computeGuestSnapshotSignature(snapshot: GuestSnapshot): string {
  const walletMark = isUntouchedDefaultCashWallet(snapshot.wallets) ? 0 : snapshot.wallets.length;
  const counts = [
    snapshot.transactions.length,
    snapshot.debts.length,
    walletMark,
    snapshot.shops.length,
    snapshot.vehicles.length,
    snapshot.fuelLogs.length,
    snapshot.vehicleMaintenance.length,
    snapshot.tirePressureLogs.length,
    snapshot.savingsKeys.length,
    // [v7.7.0] Journal count rides the signature so a
    // keep-separate dismissal covers the notes too, and writing a
    // new guest note re-prompts.
    (snapshot.journalEntries || []).length,
    countCustomisedCategories(snapshot.categories),
    countCustomisedBudgets(snapshot.budgets),
  ].join(':');
  // [v7.7.2 B-04] Count-only signatures never re-asked after an
  // edit/delete+re-add with identical counts. Fold entity ids,
  // stamps and savings values into a small stable hash so any
  // content change produces a new signature.
  const stamp = (rows: Array<Record<string, unknown>>) =>
    rows.map((r) => [r.id, r.updatedAt, r.createdAt, r.version].join('@')).join(',');
  const material = [
    stamp(snapshot.transactions as never[]),
    stamp(snapshot.debts as never[]),
    stamp(snapshot.wallets as never[]),
    stamp(snapshot.categories as never[]),
    stamp(snapshot.budgets as never[]),
    stamp(snapshot.shops as never[]),
    stamp(snapshot.vehicles as never[]),
    stamp(snapshot.fuelLogs as never[]),
    stamp(snapshot.vehicleMaintenance as never[]),
    stamp(snapshot.tirePressureLogs as never[]),
    stamp((snapshot.journalEntries || []) as never[]),
    snapshot.savingsKeys.map((k) => k.key + '=' + k.value).join(','),
  ].join('|');
  let hash = 5381;
  for (let i = 0; i < material.length; i++) {
    hash = ((hash << 5) + hash + material.charCodeAt(i)) >>> 0;
  }
  return counts + ':' + hash.toString(16);
}

export function inspectGuestMigrationData(uid: string): GuestMigrationSummary | null {
  if (!uid) return null;
  const snapshot = readGuestSnapshot();
  const hasCustomWallet = !isUntouchedDefaultCashWallet(snapshot.wallets);
  const walletCount = hasCustomWallet ? snapshot.wallets.length : 0;
  const otherCount =
    snapshot.fuelLogs.length +
    snapshot.vehicleMaintenance.length +
    snapshot.tirePressureLogs.length +
    snapshot.savingsKeys.length;
  // [v7.7.2 B-03] Customised categories/budgets are meaningful guest
  // data — a guest who only customised those must be offered migration.
  const categoryCount = countCustomisedCategories(snapshot.categories);
  const budgetCount = countCustomisedBudgets(snapshot.budgets);

  const journalCount = (snapshot.journalEntries || []).length;
  const totalMeaningful =
    snapshot.transactions.length +
    snapshot.debts.length +
    walletCount +
    snapshot.shops.length +
    snapshot.vehicles.length +
    journalCount +
    categoryCount +
    budgetCount +
    otherCount;

  if (totalMeaningful === 0) return null;

  const signature = computeGuestSnapshotSignature(snapshot);
  const dismissedSig = readScopedRawItem(uid, DISMISSED_SIG_KEY);
  if (dismissedSig === signature) return null;

  return {
    signature,
    transactionCount: snapshot.transactions.length,
    debtCount: snapshot.debts.length,
    walletCount,
    shopCount: snapshot.shops.length,
    vehicleCount: snapshot.vehicles.length,
    journalCount,
    categoryCount,
    budgetCount,
    otherCount,
    snapshot,
  };
}

export function dismissGuestMigrationForUid(uid: string, signature: string): void {
  if (!uid) return;
  writeScopedRawItem(uid, DISMISSED_SIG_KEY, signature);
}

export function clearGuestMigratedData(options?: { keepJournal?: boolean }): void {
  for (const key of GUEST_DATA_KEYS) {
    removeScopedRawItem('guest', key);
  }
  // [v7.7.0] Guest journal cache clears only after an explicit
  // merge uploaded it. When Daily Notes is off on this device the
  // notes stay in guest scope untouched (no journal writes while
  // off) and merge later once the user enables it.
  if (!options?.keepJournal) {
    removeScopedRawItem('guest', 'ngwe_journal_entries');
    removeScopedRawItem('guest', 'ngwe_journal_deleted_ids');
  }
  const scopedKeys = enumerateScopedKeys('guest');
  for (const k of scopedKeys) {
    if (k.startsWith('ngwe_savings_target_') || k === 'ngwe_savings_pots') {
      removeScopedRawItem('guest', k);
    }
  }
}

export interface AccountDataBundle {
  transactions: Transaction[];
  debts: Debt[];
  wallets: Wallet[];
  categories: Category[];
  budgets: BudgetConfig[];
  shops: ShopContact[];
  vehicles: Vehicle[];
  fuelLogs: FuelLog[];
  vehicleMaintenance: VehicleMaintenance[];
  tirePressureLogs: TirePressureLog[];
  journalEntries?: JournalEntry[];
}

export interface MergedGuestResult {
  merged: AccountDataBundle;
  addedEntities: {
    transactions: Transaction[];
    debts: Debt[];
    wallets: Wallet[];
    categories: Category[];
    budgets: BudgetConfig[];
    shops: ShopContact[];
    vehicles: Vehicle[];
    fuelLogs: FuelLog[];
    vehicleMaintenance: VehicleMaintenance[];
    tirePressureLogs: TirePressureLog[];
    journalEntries: JournalEntry[];
  };
}

/**
 * Pure merge of guest records into an authenticated account's dataset.
 * Account records win on identical IDs, except an untouched default 'cash'
 * wallet yields to a customized guest 'cash' wallet.
 */
export function mergeGuestSnapshotIntoAccount(
  snapshot: GuestSnapshot,
  account: AccountDataBundle,
  uid: string
): MergedGuestResult {
  const stampTx = (tx: Transaction): Transaction => ({
    ...tx,
    lastEditedBy: uid,
  });

  const existingTxIds = new Set(account.transactions.map((t) => t.id));
  const guestTxs = snapshot.transactions.map(stampTx);
  const mergedTxs = mergeById(guestTxs, account.transactions).sort(
    (a, b) => new Date(b.date || b.createdAt).getTime() - new Date(a.date || a.createdAt).getTime()
  );

  const existingDebtIds = new Set(account.debts.map((d) => d.id));
  const mergedDebts = mergeById(snapshot.debts, account.debts);

  // Wallet merge: if account only has the untouched default cash wallet,
  // allow guest's customized cash wallet (e.g. initialBalance) to survive.
  const accountWallets = isUntouchedDefaultCashWallet(account.wallets) && !isUntouchedDefaultCashWallet(snapshot.wallets)
    ? []
    : account.wallets;
  const existingWalletIds = new Set(accountWallets.map((w) => w.id));
  const mergedWallets = mergeById(snapshot.wallets, accountWallets);

  const existingCatIds = new Set(account.categories.map((c) => c.id));
  const mergedCategories = mergeById(snapshot.categories, account.categories);

  const existingBudgetKeys = new Set(account.budgets.map((b) => b.categoryId));
  const mergedBudgets = mergeByKey(snapshot.budgets, account.budgets);

  const existingShopIds = new Set(account.shops.map((s) => s.id));
  const mergedShops = mergeById(snapshot.shops, account.shops);

  const existingVehicleIds = new Set(account.vehicles.map((v) => v.id));
  const mergedVehicles = mergeById(snapshot.vehicles, account.vehicles);

  const existingFuelIds = new Set(account.fuelLogs.map((f) => f.id));
  const mergedFuelLogs = mergeById(snapshot.fuelLogs, account.fuelLogs);

  const existingMaintIds = new Set(account.vehicleMaintenance.map((m) => m.id));
  const mergedMaint = mergeById(snapshot.vehicleMaintenance, account.vehicleMaintenance);

  const existingTireIds = new Set(account.tirePressureLogs.map((t) => t.id));
  const mergedTires = mergeById(snapshot.tirePressureLogs, account.tirePressureLogs);

  // [v7.7.0] Journal merge NEVER overwrites an account diary
  // entry: identical ids with different words keep both (the guest
  // copy is re-id-ed), and userId is rewritten to the account uid.
  const journalMerge = mergeJournalEntries(
    account.journalEntries || [],
    snapshot.journalEntries || [],
    { targetUserId: uid },
  );

  return {
    merged: {
      transactions: mergedTxs,
      debts: mergedDebts,
      wallets: mergedWallets.length > 0 ? mergedWallets : account.wallets,
      categories: mergedCategories,
      budgets: mergedBudgets,
      shops: mergedShops,
      vehicles: mergedVehicles,
      fuelLogs: mergedFuelLogs,
      vehicleMaintenance: mergedMaint,
      tirePressureLogs: mergedTires,
      journalEntries: journalMerge.merged,
    },
    addedEntities: {
      transactions: guestTxs.filter((t) => !existingTxIds.has(t.id)),
      debts: snapshot.debts.filter((d) => !existingDebtIds.has(d.id)),
      wallets: snapshot.wallets.filter((w) => !existingWalletIds.has(w.id)),
      categories: snapshot.categories.filter((c) => !existingCatIds.has(c.id)),
      budgets: snapshot.budgets.filter((b) => !existingBudgetKeys.has(b.categoryId)),
      shops: snapshot.shops.filter((s) => !existingShopIds.has(s.id)),
      vehicles: snapshot.vehicles.filter((v) => !existingVehicleIds.has(v.id)),
      fuelLogs: snapshot.fuelLogs.filter((f) => !existingFuelIds.has(f.id)),
      vehicleMaintenance: snapshot.vehicleMaintenance.filter((m) => !existingMaintIds.has(m.id)),
      tirePressureLogs: snapshot.tirePressureLogs.filter((t) => !existingTireIds.has(t.id)),
      journalEntries: journalMerge.added,
    },
  };
}

export interface GuestSavingsMigrationResult {
  /** Guest pots merged into the account list (new ids only). */
  mergedPots: number;
  /** Savings keys where the account value was kept over a differing
   *  guest value — the caller must tell the user, never drop silently. */
  keptAccountKeys: string[];
}

// [v7.7.2 B-06] Guest savings were silently dropped when the account
// already had savings keys. Pots now merge by id (account wins on a
// same-id conflict, guest-only pots survive); a differing savings
// target keeps the account value but is REPORTED to the caller.
export function migrateGuestSavingsToUid(
  snapshot: GuestSnapshot,
  uid: string,
): GuestSavingsMigrationResult {
  const result: GuestSavingsMigrationResult = { mergedPots: 0, keptAccountKeys: [] };
  for (const item of snapshot.savingsKeys) {
    const existing = readScopedRawItem(uid, item.key);
    if (existing === null) {
      writeScopedRawItem(uid, item.key, item.value);
      continue;
    }
    if (existing === item.value) continue;
    if (item.key === 'ngwe_savings_pots') {
      try {
        const accountPots = JSON.parse(existing);
        const guestPots = JSON.parse(item.value);
        if (Array.isArray(accountPots) && Array.isArray(guestPots)) {
          const accountIds = new Set(accountPots.map((p) => p && p.id));
          const guestOnly = guestPots.filter((p) => p && p.id && !accountIds.has(p.id));
          if (guestOnly.length > 0) {
            writeScopedRawItem(uid, item.key, JSON.stringify([...accountPots, ...guestOnly]));
            result.mergedPots += guestOnly.length;
          }
          const conflicted = guestPots.some(
            (p) => p && accountIds.has(p.id) &&
              JSON.stringify(accountPots.find((a) => a && a.id === p.id)) !== JSON.stringify(p),
          );
          if (conflicted) result.keptAccountKeys.push(item.key);
          continue;
        }
      } catch { /* fall through to kept-account report */ }
    }
    result.keptAccountKeys.push(item.key);
  }
  return result;
}
