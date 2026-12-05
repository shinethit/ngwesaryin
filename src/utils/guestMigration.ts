import type {
  BudgetConfig,
  Category,
  Debt,
  FuelLog,
  ShopContact,
  TirePressureLog,
  Transaction,
  Vehicle,
  VehicleMaintenance,
  Wallet,
} from '../types';
import { INITIAL_WALLETS } from '../data/initialData';
import { mergeById, mergeByKey } from './mergeById';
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
}

export interface GuestMigrationSummary {
  signature: string;
  transactionCount: number;
  debtCount: number;
  walletCount: number;
  shopCount: number;
  vehicleCount: number;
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
  };
}

export function computeGuestSnapshotSignature(snapshot: GuestSnapshot): string {
  const walletMark = isUntouchedDefaultCashWallet(snapshot.wallets) ? 0 : snapshot.wallets.length;
  return [
    snapshot.transactions.length,
    snapshot.debts.length,
    walletMark,
    snapshot.shops.length,
    snapshot.vehicles.length,
    snapshot.fuelLogs.length,
    snapshot.vehicleMaintenance.length,
    snapshot.tirePressureLogs.length,
    snapshot.savingsKeys.length,
  ].join(':');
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

  const totalMeaningful =
    snapshot.transactions.length +
    snapshot.debts.length +
    walletCount +
    snapshot.shops.length +
    snapshot.vehicles.length +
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
    otherCount,
    snapshot,
  };
}

export function dismissGuestMigrationForUid(uid: string, signature: string): void {
  if (!uid) return;
  writeScopedRawItem(uid, DISMISSED_SIG_KEY, signature);
}

export function clearGuestMigratedData(): void {
  for (const key of GUEST_DATA_KEYS) {
    removeScopedRawItem('guest', key);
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
    },
  };
}

export function migrateGuestSavingsToUid(snapshot: GuestSnapshot, uid: string): void {
  for (const item of snapshot.savingsKeys) {
    if (readScopedRawItem(uid, item.key) === null) {
      writeScopedRawItem(uid, item.key, item.value);
    }
  }
}
