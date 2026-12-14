/**
 * Utility to merge two arrays of objects by their 'id' or 'categoryId' property.
 */
import type { Category, SubCategory } from '../types';

export function mergeById<T extends { id: string }>(
  prev: T[],
  incoming: T[],
  opts?: {
    preferIncoming?: boolean;
    onMerge?: (merged: T) => void;
  }
): T[] {
  const map = new Map<string, T>();
  
  // Populate with previous
  prev.forEach((item) => map.set(item.id, item));
  
  // Merge incoming
  incoming.forEach((item) => {
    const existing = map.get(item.id);
    const merged = existing ? { ...existing, ...item } : item;
    map.set(item.id, merged);
    if (opts?.onMerge) opts.onMerge(merged);
  });
  
  return Array.from(map.values());
}

/**
 * [v7.6.56] Drop local items that were confirmed in an earlier SERVER
 * snapshot but are missing from this one — i.e. deleted on another
 * client. The three guards are what keep this safe:
 *  - cached snapshots never prune (fromCache) — a cached snapshot
 *    may simply not have the doc yet;
 *  - ids never confirmed in a server snapshot are never pruned
 *    (guest / offline / never-synced items must survive);
 *  - `shouldKeep` vetoes the drop for items with outstanding work
 *    (a pending queue task or a dead-lettered task for the id) —
 *    dropping those would lose data that is still being pushed.
 * Callers run this on the PREVIOUS local list BEFORE mergeById /
 * mergeByKey, so a confirmed-missing item cannot be resurrected by
 * the merge. `cloudKeys` must be the RAW snapshot keys (before any
 * delete-blocked / lag filtering): a sighting proves server
 * presence even when the doc is filtered out of the merge.
 */
export function pruneConfirmedMissing<T>(
  prev: T[],
  cloudKeys: Set<string>,
  confirmedKeys: Set<string>,
  keyOf: (item: T) => string,
  shouldKeep: (item: T) => boolean,
  fromCache: boolean
): T[] {
  if (fromCache) return prev;
  return prev.filter((item) => {
    const key = keyOf(item);
    if (!key || cloudKeys.has(key) || !confirmedKeys.has(key)) return true;
    return shouldKeep(item);
  });
}

/**
 * Utility to merge two arrays of objects by their 'categoryId' property.
 */
export function mergeByKey<T extends { categoryId: string }>(
  prev: T[],
  incoming: T[]
): T[] {
  const map = new Map<string, T>();

  prev.forEach((item) => map.set(item.categoryId, item));
  incoming.forEach((item) => map.set(item.categoryId, { ...map.get(item.categoryId), ...item }));

  return Array.from(map.values());
}

/**
 * [v7.6.89] Category sub-category UNION. Plain `{...existing, ...item}`
 * (mergeById) replaces `subCategories` wholesale, so a STALE cloud
 * category doc erases a sub-category added locally after the cloud
 * doc was last written — deterministically, in every queue state
 * (pending / dead-letter / none), because the prune veto only
 * protects docs that are MISSING from the snapshot, never a present
 * doc being replaced. The union keeps every sub-category id from
 * either side (local order first, cloud-only ids appended); for a
 * sub-category id present on both sides the copy from the doc with
 * the newer (updatedAt, version) wins, matching the scalar rule in
 * mergeCategoriesById below. SubCategory carries no timestamp of its
 * own, so the doc-level freshness is the only honest tiebreak.
 * Used ONLY for categories — every other entity keeps its
 * existing merge behaviour untouched.
 */
export function unionSubCategories(
  local: readonly SubCategory[] | undefined,
  incoming: readonly SubCategory[] | undefined,
  incomingIsNewer: boolean,
  deletedIds?: readonly string[],
): SubCategory[] | undefined {
  const deleted = new Set(deletedIds || []);
  const a = (local || []).filter((s) => s && !deleted.has(s.id));
  const b = (incoming || []).filter((s) => s && !deleted.has(s.id));
  if (a.length === 0) return b.length > 0 ? [...b] : undefined;
  if (b.length === 0) return [...a];
  const byId = new Map<string, SubCategory>();
  const order: string[] = [];
  for (const sub of a) {
    if (!sub || !sub.id) continue;
    if (!byId.has(sub.id)) order.push(sub.id);
    byId.set(sub.id, sub);
  }
  for (const sub of b) {
    if (!sub || !sub.id) continue;
    if (byId.has(sub.id)) {
      // Shared id: the newer doc's copy wins (its scalar fields may
      // have been renamed / re-iconed since the other copy).
      if (incomingIsNewer) byId.set(sub.id, sub);
      continue;
    }
    byId.set(sub.id, sub);
    order.push(sub.id);
  }
  return order.map((id) => byId.get(id)!);
}

/** [v7.6.89] Freshness comparison for two category docs: the newer
 *  doc is the one with the greater updatedAt, ties broken by the
 *  greater version. A doc with neither stamp never beats a stamped
 *  doc; two unstamped docs keep the incoming (previous mergeById)
 *  scalar behaviour. */
export function isNewerCategoryDoc(
  a: Category,
  b: Category,
): boolean {
  const aStamp = a.updatedAt || 0;
  const bStamp = b.updatedAt || 0;
  if (aStamp !== bStamp) return aStamp > bStamp;
  return (a.version || 0) > (b.version || 0);
}

/**
 * [v7.6.89] Category merge for the cloud listener: like mergeById
 * except (1) `subCategories` are UNIONED by id instead of replaced,
 * and (2) when scalar fields differ, the doc with the newer
 * (updatedAt, version) wins instead of the incoming doc always
 * winning. A stamped doc beats an unstamped one; two unstamped
 * docs keep the incoming (previous mergeById) scalar behaviour, so
 * seed/legacy docs keep merging as before. ONLY the
 * categories listener uses this — transactions, debts, wallets,
 * budgets and shops keep mergeById / mergeByKey exactly as before.
 */
export function mergeCategoriesById(
  prev: Category[],
  incoming: Category[],
): Category[] {
  const map = new Map<string, Category>();
  prev.forEach((item) => map.set(item.id, item));
  incoming.forEach((item) => {
    const existing = map.get(item.id);
    if (!existing) {
      map.set(item.id, item);
      return;
    }
    const existingStamped = (existing.updatedAt || 0) > 0 || (existing.version || 0) > 0;
    const incomingStamped = (item.updatedAt || 0) > 0 || (item.version || 0) > 0;
    // Exactly one side stamped → the stamped doc is the newer one.
    // Both stamped → compare stamps. Neither stamped → incoming
    // wins, the previous mergeById behaviour for seed/legacy docs.
    const incomingWins =
      existingStamped !== incomingStamped
        ? incomingStamped
        : !existingStamped
          ? true
          : isNewerCategoryDoc(item, existing);
    const base = incomingWins ? { ...existing, ...item } : { ...item, ...existing };
    // [v7.6.101 A-D1] Deleted sub ids union from BOTH docs and win over
    // either side's list; explicit array merge-clears stale cloud copies.
    const deletedSubCategoryIds = Array.from(new Set([
      ...(existing.deletedSubCategoryIds || []),
      ...(item.deletedSubCategoryIds || []),
    ]));
    map.set(item.id, {
      ...base,
      deletedSubCategoryIds,
      subCategories: unionSubCategories(
        existing.subCategories,
        item.subCategories,
        incomingWins,
        deletedSubCategoryIds,
      ),
    });
  });
  return Array.from(map.values());
}

