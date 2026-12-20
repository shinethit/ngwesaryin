// [v7.7.75] Shop cleanup plan — duplicate private shops and
// Unknown placeholder shops, preview first, nothing destructive
// without an explicit confirm in the UI.
//
// Where Unknown shops came from: legacy directory imports carried
// 'Unknown ...' stub rows (the Shops tab still has its Unknown
// toggle for them, ShopsView startsWith('Unknown ')). No current
// create path mints one — the import requires a name — and the
// import now also refuses Unknown placeholder rows, so they cannot
// come back. Suggestions never offer them either.
//
// Transactions are NAME-based (Transaction.shopName / split
// shopName, no shop id), so merging or deleting a shop RECORD can
// never orphan or lose a transaction: every record keeps its
// written shop name, and identity matching (shopNameKey) resolves
// it to the keeper. The plan still counts the transactions each
// group carries, so the preview shows exactly what is at stake.
//
// Public-directory DUPLICATES are deliberately not planned here:
// the admin merge tool (shopMerge + ShopDuplicateMerge, phone /
// township corroboration, per-pair preview) owns that, and is
// mounted in the Admin Panel again. Public Unknown stubs are
// planned only for an admin.
import type { PublicShop, ShopContact, Transaction } from '../types';
import { normalizeShopName, shopNameKey } from './shopDetailsReminders';
import { dedupeShopsByName } from './shopSave';

/** Empty or an Unknown placeholder ('Unknown', 'Unknown 12', …). */
export function isUnknownShopName(name: string | undefined | null): boolean {
  const n = (name || '').normalize('NFC').replace(/[\u200B-\u200D\u2060\uFEFF]/g, '').trim();
  return !n || /^unknown(\s|\(|-|$)/i.test(n);
}

/** Transactions carrying this shop identity (record or split row). */
export function countShopTransactions(
  transactions: readonly Transaction[],
  key: string,
): number {
  if (!key) return 0;
  return transactions.filter(
    (t) =>
      shopNameKey(t.shopName || '') === key ||
      (t.splits || []).some((s) => shopNameKey(s.shopName || '') === key),
  ).length;
}

export interface CleanupGroup {
  key: string;
  keeper: ShopContact;
  remove: ShopContact[];
  transactionCount: number;
}

export interface ShopCleanupPlan {
  groups: CleanupGroup[];
  privateUnknown: { shop: ShopContact; transactionCount: number }[];
  /** Admin only; empty for everyone else. */
  publicUnknown: { shop: PublicShop; transactionCount: number }[];
  total: number;
}

export function planShopCleanup(
  privateShops: readonly ShopContact[],
  publicShops: readonly PublicShop[],
  transactions: readonly Transaction[],
  opts: { isAdmin: boolean },
): ShopCleanupPlan {
  const byKey = new Map<string, ShopContact[]>();
  const privateUnknown: ShopCleanupPlan['privateUnknown'] = [];
  for (const shop of privateShops || []) {
    if (isUnknownShopName(shop.name)) {
      privateUnknown.push({
        shop,
        transactionCount: countShopTransactions(transactions, shopNameKey(shop.name || '')),
      });
      continue;
    }
    const key = shopNameKey(shop.name);
    if (!key) continue;
    const list = byKey.get(key);
    if (list) list.push(shop);
    else byKey.set(key, [shop]);
  }
  const groups: CleanupGroup[] = [];
  for (const [key, list] of byKey) {
    if (list.length < 2) continue;
    // Same winner the pickers already show: menu first, then details.
    const keeper = dedupeShopsByName(list)[0];
    groups.push({
      key,
      keeper,
      remove: list.filter((s) => s.id !== keeper.id),
      transactionCount: countShopTransactions(transactions, key),
    });
  }
  groups.sort((a, b) => a.keeper.name.localeCompare(b.keeper.name));
  const publicUnknown = opts.isAdmin
    ? (publicShops || [])
        .filter((s) => isUnknownShopName(s.name))
        .map((shop) => ({
          shop,
          transactionCount: countShopTransactions(transactions, shopNameKey(shop.name || '')),
        }))
    : [];
  return {
    groups,
    privateUnknown,
    publicUnknown,
    total:
      groups.reduce((n, g) => n + g.remove.length, 0) +
      privateUnknown.length +
      publicUnknown.length,
  };
}

/**
 * The keeper with everything the removed records carried: menu
 * union (keeper's line wins a same name+unit), phones/addresses
 * union, and blank detail fields filled from the others. Pure —
 * inputs are never mutated, and re-running on the result is a
 * no-op (idempotent).
 */
export function buildMergedPrivateShop(group: CleanupGroup): ShopContact {
  const { keeper, remove } = group;
  const items = [...(keeper.items || [])];
  const itemKeys = new Set(
    items.map((i) => `${normalizeShopName(i.name)}|${normalizeShopName(i.unit || '')}`),
  );
  const phones = [...(keeper.phones || []), ...(keeper.phone ? [keeper.phone] : [])];
  const addresses = [...(keeper.addresses || []), ...(keeper.address ? [keeper.address] : [])];
  const merged: ShopContact = { ...keeper };
  const fillable = [
    'note', 'shopCategory', 'customCategory', 'subCategory', 'stateRegion',
    'township', 'city', 'ward', 'kpayNumber', 'generalNotes',
  ] as const;
  for (const other of remove) {
    for (const item of other.items || []) {
      const k = `${normalizeShopName(item.name)}|${normalizeShopName(item.unit || '')}`;
      if (!itemKeys.has(k)) {
        itemKeys.add(k);
        items.push(item);
      }
    }
    phones.push(...(other.phones || []), ...(other.phone ? [other.phone] : []));
    addresses.push(...(other.addresses || []), ...(other.address ? [other.address] : []));
    for (const f of fillable) {
      if (!merged[f] && other[f]) merged[f] = other[f] as never;
    }
    if (merged.latitude === undefined && other.latitude !== undefined) {
      merged.latitude = other.latitude;
      merged.longitude = other.longitude;
    }
  }
  const uniq = (xs: string[]) => [...new Set(xs.map((x) => x.trim()).filter(Boolean))];
  merged.items = items;
  merged.phones = uniq(phones);
  merged.phone = merged.phones[0] || '';
  merged.addresses = uniq(addresses);
  merged.address = merged.addresses[0] || '';
  return merged;
}
