/**
 * Path-based PostgreSQL Document Router for Dual-Engine Compatibility
 * Intercepts safeSetDoc / safeDeleteDoc / safeUpdateDoc calls on Postgres-backed sessions
 * and dispatches them cleanly to ACID Double-Entry PostgreSQL endpoints (/api/v2/*).
 */

import { apiRequest, apiUpdateMe } from './postgresApiClient';
import { isZeroAmountTx, repairTransactionAmount } from '../utils/txAmountGuard';
import { resolvePgWorkspaceOwner } from '../utils/pgIdentity';
import {
  pgDeleteBudget,
  pgDeleteCategory,
  pgDeleteDebt,
  pgDeleteFuelLog,
  pgDeleteJournalEntry,
  pgDeleteMaintenanceLog,
  pgDeleteSharedWalletDoc,
  pgDeleteShop,
  pgDeleteTombstone,
  pgDeleteTireLog,
  pgDeleteTransaction,
  pgDeleteVehicle,
  pgDeleteWallet,
  pgShareWallet,
  pgUpsertBudget,
  pgUpsertCategory,
  pgUpsertDebt,
  pgUpsertFuelLog,
  pgUpsertJournalEntry,
  pgUpsertMaintenanceLog,
  pgUpsertSavingsPot,
  pgUpsertShop,
  pgUpsertTireLog,
  pgUpsertVehicle,
  pgUpsertWallet,
  usePgCloud,
} from './postgresSyncBridge';

export function canRouteDocToPostgres(): boolean {
  return usePgCloud();
}

// User subcollections with a PostgreSQL home (routeSetDoc/routeDeleteDoc below).
const PG_USER_COLLECTIONS = new Set([
  'transactions',
  'wallets',
  'categories',
  'budgets',
  'debts',
  'shops',
  'vehicles',
  'fuelLogs',
  'vehicleMaintenance',
  'tirePressureLogs',
  'journalEntries',
  'journalTombstones',
  'tombstones',
]);

/**
 * True when this doc path is owned by PostgreSQL on a PG session, so the
 * transport / Firebase caller must not also write it to Firestore.
 * Pure path check — callers gate on the session engine themselves.
 */
export function isPostgresOwnedPath(path: string): boolean {
  if (!path) return false;
  const parts = path.split('/').filter(Boolean);
  if (parts[0] === 'users') {
    if (parts.length === 2) return true;
    return parts.length === 4 && PG_USER_COLLECTIONS.has(parts[2]);
  }
  if (parts[0] === 'sharedWallets') {
    if (parts.length === 2) return true;
    return parts.length === 4 && parts[2] === 'transactions';
  }
  return false;
}

// [v7.7.90] journalEnabled + globalWalletPick gained PostgreSQL
// storage (migration 011) and map into the PATCH below. Before that
// they returned honest-false forever, so queued tasks dead-lettered
// on every device and the failed count never cleared.

export async function routeSetDocToPostgres(
  path: string,
  data: Record<string, any>,
  // [v7.7.91] Queue task idempotency key, forwarded as the
  // Idempotency-Key header on the single-request entity routes.
  // Root-doc writes fan out to several requests (PATCH + one per
  // savings pot) and are merge/upsert-by-id, so they do not reuse
  // one key across different payloads.
  idempotencyKey?: string,
): Promise<boolean> {
  if (!path || !usePgCloud()) return false;
  const parts = path.split('/').filter(Boolean);

  // 1. User subcollections: users/{uid}/{collection}/{docId}
  if (parts.length === 4 && parts[0] === 'users') {
    const [, targetUid, coll, docId] = parts;
    const payload: Record<string, any> = { ...data, id: data?.id || docId };
    switch (coll) {
      case 'transactions': {
        // [v7.7.23 DATA LOSS] Never route a zero-amount write.
        const repaired = repairTransactionAmount(payload);
        if (isZeroAmountTx(repaired)) return false;
        await apiRequest('/ledger/transactions/upsert', {
          method: 'POST',
          idempotencyKey,
          body: JSON.stringify({ ...repaired, workspaceOwnerId: resolvePgWorkspaceOwner(targetUid) }),
        });
        return true;
      }
      case 'wallets':
        return pgUpsertWallet(targetUid, payload, idempotencyKey);
      case 'categories':
        return pgUpsertCategory(targetUid, payload, idempotencyKey);
      case 'budgets':
        return pgUpsertBudget(targetUid, payload, idempotencyKey);
      case 'debts':
        return pgUpsertDebt(targetUid, payload, idempotencyKey);
      case 'shops':
        return pgUpsertShop(targetUid, payload, idempotencyKey);
      case 'vehicles':
        return pgUpsertVehicle(targetUid, payload, idempotencyKey);
      case 'fuelLogs':
        return pgUpsertFuelLog(payload, idempotencyKey);
      case 'vehicleMaintenance':
        return pgUpsertMaintenanceLog(payload, idempotencyKey);
      case 'tirePressureLogs':
        return pgUpsertTireLog(payload, idempotencyKey);
      case 'journalEntries':
        return pgUpsertJournalEntry(payload, idempotencyKey);
      case 'journalTombstones':
        return pgDeleteJournalEntry(docId, idempotencyKey);
      case 'tombstones':
        // Tombstones are natively tracked by journal_entry_voids & soft-delete status in PostgreSQL
        return true;
      default:
        return false;
    }
  }

  // 2. User profile document updates: users/{uid}
  // Every field is accounted for: mapped into the PATCH /auth/me patch,
  // saved as a savings pot, reported unstored (false), or dropped with a
  // console.warn. Nothing is silently swallowed and true is returned only
  // when everything the caller wrote actually landed (or was profile
  // metadata, where the PG profile is already the server truth).
  if (parts.length === 2 && parts[0] === 'users') {
    const patch: Record<string, any> = {};
    const handled = new Set<string>();
    const dropped: string[] = [];
    const take = (field: string, valid: boolean, apply: () => void) => {
      if (!(field in data) || data[field] === undefined) return;
      handled.add(field);
      if (valid) apply();
      else dropped.push(field);
    };
    const isPlainObject = (v: any) => !!v && typeof v === 'object' && !Array.isArray(v);

    take('dailySpendingLimit', typeof data.dailySpendingLimit === 'number', () => {
      patch.dailySpendingLimit = data.dailySpendingLimit;
    });
    take('savingsTargetDefault', typeof data.savingsTargetDefault === 'number', () => {
      patch.monthlySavingsTarget = data.savingsTargetDefault;
    });
    take('savingsTargetEnabled', typeof data.savingsTargetEnabled === 'boolean', () => {
      patch.savingsTargetEnabled = data.savingsTargetEnabled;
    });
    take('displayName', typeof data.displayName === 'string', () => {
      patch.displayName = data.displayName;
    });
    take('customUnits', Array.isArray(data.customUnits), () => {
      patch.customUnits = data.customUnits;
    });
    take('customGasStations', Array.isArray(data.customGasStations), () => {
      patch.customGasStations = data.customGasStations;
    });
    take('deletedCategories', Array.isArray(data.deletedCategories), () => {
      patch.deletedCategoryIds = data.deletedCategories;
    });
    take('deletedBudgets', Array.isArray(data.deletedBudgets), () => {
      patch.deletedBudgetIds = data.deletedBudgets;
    });
    take('sharedWalletScope', isPlainObject(data.sharedWalletScope), () => {
      patch.sharedWalletScopeOverrides = data.sharedWalletScope;
    });
    take('sharedWalletScopeOverrides', isPlainObject(data.sharedWalletScopeOverrides), () => {
      patch.sharedWalletScopeOverrides = data.sharedWalletScopeOverrides;
    });
    take('preferredLang', typeof data.preferredLang === 'string', () => {
      patch.preferredLang = data.preferredLang;
    });
    take('pinEnabled', typeof data.pinEnabled === 'boolean', () => {
      patch.pinEnabled = data.pinEnabled;
    });
    take('pinRequireOnStart', typeof data.pinRequireOnStart === 'boolean', () => {
      patch.pinRequireOnStart = data.pinRequireOnStart;
    });
    take('journalEnabled', typeof data.journalEnabled === 'boolean', () => {
      patch.journalEnabled = data.journalEnabled;
    });
    take('journalEnabledUpdatedAt', typeof data.journalEnabledUpdatedAt === 'number' && Number.isFinite(data.journalEnabledUpdatedAt) && data.journalEnabledUpdatedAt >= 0, () => {
      patch.journalEnabledUpdatedAt = data.journalEnabledUpdatedAt;
    });
    take('globalWalletIds', Array.isArray(data.globalWalletIds), () => {
      patch.globalWalletIds = data.globalWalletIds;
    });
    take('globalWalletExplicit', typeof data.globalWalletExplicit === 'boolean', () => {
      patch.globalWalletExplicit = data.globalWalletExplicit;
    });
    take('globalWalletUpdatedAt', typeof data.globalWalletUpdatedAt === 'number' && Number.isFinite(data.globalWalletUpdatedAt) && data.globalWalletUpdatedAt >= 0, () => {
      patch.globalWalletUpdatedAt = data.globalWalletUpdatedAt;
    });

    if ('savingsPots' in data && data.savingsPots !== undefined) handled.add('savingsPots');

    // Identity/metadata (id, uid, email, photoURL, plan, createdAt, …) and
    // anything else unrecognised: dropped, but never silently. Profile
    // consolidation writes carry many such fields and must not fail —
    // the PG profile is the server truth for them.
    for (const field of Object.keys(data)) {
      if (data[field] === undefined || handled.has(field)) continue;
      dropped.push(field);
    }
    if (dropped.length > 0) {
      console.warn(
        `[postgresDocRouter] users root-doc field(s) not stored in PostgreSQL, dropped: ${dropped.join(', ')}`,
      );
    }
    let ok = true;
    if (Object.keys(patch).length > 0) {
      try {
        await apiUpdateMe(patch);
      } catch (err) {
        console.warn('[postgresDocRouter] PATCH /auth/me failed, write not confirmed:', err);
        ok = false;
      }
    }
    if ('savingsPots' in data && data.savingsPots !== undefined) {
      if (!Array.isArray(data.savingsPots)) {
        console.warn('[postgresDocRouter] savingsPots is not an array, write not confirmed');
        ok = false;
      } else {
        for (const pot of data.savingsPots) {
          if (!pot?.id || !pot?.name) {
            console.warn('[postgresDocRouter] savings pot without id/name, write not confirmed:', pot);
            ok = false;
            continue;
          }
          try {
            if (!(await pgUpsertSavingsPot(pot))) ok = false;
          } catch (err) {
            console.warn('[postgresDocRouter] savings pot upsert failed, write not confirmed:', err);
            ok = false;
          }
        }
      }
    }
    return ok;
  }

  // 3. Shared wallet metadata & transactions
  if (parts.length === 2 && parts[0] === 'sharedWallets') {
    const sharedDocId = parts[1];
    const memberEmails: string[] = Array.isArray(data.sharedWith) ? data.sharedWith : [];
    const permsMap = data.collaboratorPermissions || {};
    await pgShareWallet({
      sharedDocId,
      walletId: data.originalId || data.id || sharedDocId,
      name: data.name || 'Shared Wallet',
      nameEn: data.nameEn,
      currency: data.currency || 'MMK',
      exchangeRate: data.exchangeRate || 1,
      color: data.color,
      icon: data.icon,
      ownerName: data.ownerName,
      ownerEmail: data.ownerEmail,
      members: memberEmails.map((em) => ({
        email: em,
        permissions: permsMap[em.trim().toLowerCase()] || permsMap[em],
      })),
    }, idempotencyKey);
    return true;
  }

  if (parts.length === 4 && parts[0] === 'sharedWallets' && parts[2] === 'transactions') {
    const sharedDocId = parts[1];
    const txId = parts[3];
    const repairedShared = repairTransactionAmount(data || {});
    if (isZeroAmountTx(repairedShared)) return false;
    await apiRequest('/ledger/transactions/upsert', {
      method: 'POST',
      idempotencyKey,
      body: JSON.stringify({
        ...repairedShared,
        id: data?.id || txId,
        sharedWorkspaceId: sharedDocId,
        workspaceOwnerId: data.ownerUid || undefined,
      }),
    });
    return true;
  }

  // 4. Community & Admin collections
  if (parts.length === 2 && parts[0] === 'public_shops') {
    await apiRequest('/public/shops', { method: 'POST', body: JSON.stringify({ ...data, id: data?.id || parts[1] }) });
    return true;
  }
  if (parts.length === 2 && parts[0] === 'public_units') {
    await apiRequest('/public/units', { method: 'POST', body: JSON.stringify({ ...data, id: parts[1] }) });
    return true;
  }
  if (parts.length === 2 && parts[0] === 'feedbacks') {
    await apiRequest('/public/feedbacks', { method: 'POST', body: JSON.stringify({ ...data, id: parts[1] }) });
    return true;
  }
  if (path === 'systemSettings/contactInfo') {
    await apiRequest('/admin/contact-info', { method: 'PUT', body: JSON.stringify(data) });
    return true;
  }

  return false;
}

export async function routeDeleteDocToPostgres(path: string, idempotencyKey?: string): Promise<boolean> {
  if (!path || !usePgCloud()) return false;
  const parts = path.split('/').filter(Boolean);

  if (parts.length === 4 && parts[0] === 'users') {
    const [, targetUid, coll, docId] = parts;
    switch (coll) {
      case 'transactions':
        return pgDeleteTransaction(targetUid, docId, resolvePgWorkspaceOwner(targetUid), idempotencyKey);
      case 'wallets':
        return pgDeleteWallet(targetUid, docId, idempotencyKey);
      case 'debts':
        return pgDeleteDebt(docId, idempotencyKey);
      case 'categories':
        return pgDeleteCategory(docId, idempotencyKey);
      case 'budgets':
        return pgDeleteBudget(docId, idempotencyKey);
      case 'shops':
        return pgDeleteShop(docId, idempotencyKey);
      case 'vehicles':
        return pgDeleteVehicle(docId, idempotencyKey);
      case 'fuelLogs':
        return pgDeleteFuelLog(docId, idempotencyKey);
      case 'vehicleMaintenance':
        return pgDeleteMaintenanceLog(docId, idempotencyKey);
      case 'tirePressureLogs':
        return pgDeleteTireLog(docId, idempotencyKey);
      case 'journalEntries':
      case 'journalTombstones':
        return pgDeleteJournalEntry(docId, idempotencyKey);
      case 'tombstones':
        // [v7.7.83] Was missing: purge/clear tombstone deletes
        // returned false, retried and dead-lettered.
        return pgDeleteTombstone(docId, idempotencyKey);
      default:
        return false;
    }
  }

  // [v7.7.83] Unshare: sharedWallets/{sharedDocId} delete. Was
  // missing, so unsharing on a Cloud session dead-lettered and
  // members kept access to the wallet.
  if (parts.length === 2 && parts[0] === 'sharedWallets') {
    return pgDeleteSharedWalletDoc(parts[1], idempotencyKey);
  }

  if (parts.length === 4 && parts[0] === 'sharedWallets' && parts[2] === 'transactions') {
    const [, sharedDocId, , txId] = parts;
    const ownerUid = sharedDocId.includes('_wallet_') ? sharedDocId.split('_wallet_')[0] : undefined;
    return pgDeleteTransaction(ownerUid || 'shared', txId, ownerUid, idempotencyKey);
  }

  return false;
}
