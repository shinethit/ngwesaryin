// [v7.5.89 B3] Pure save-path helpers for ShopsView.handleSaveModal —
// the duplicate-create hard block, the Both-save counterpart lookup,
// the create-then-delete move order, and the shared field shapes for
// the two copies of a Both save.
//
// Pure functions — no Firestore, no auth import — so they are
// unit-testable in the node vitest env. The component wires them to
// safeSetDoc / safeUpdateDoc / safeDeleteDoc and to the
// onAddPrivateShop / onUpdatePrivateShop props; the Firestore calls
// themselves (and their failure toasts) stay in the component.
//
// Name matching everywhere here is the folded name — trim + lowercase
// via normalizeShopName, the same folding the reminders and the
// prefill lookup use — so a record these helpers find is the record
// the save path treats as the same shop.
import { ShopContact, PublicShop } from '../types';
import { normalizeShopName, shopNameKey } from './shopDetailsReminders';
import { findShopByName } from './myShops';

/** The form fields ShopsView.handleSaveModal receives from ShopModal. */
export interface ShopFormFields {
  name: string;
  note: string;
  // [v7.6.43] Parent category id ('food' | 'health' | 'vehicle' |
  // 'jobs' | 'services' | 'other') — `note` carries the subcategory.
  shopCategory: string;
  // [v7.6.71] Typed custom parent label; '' when a preset parent is
  // picked (so a stale label can never survive a switch). The
  // grouping id above stays 'other' for a custom parent.
  customCategory: string;
  phones: string[];
  addresses: string[];
  stateRegion: string;
  township: string;
  city: string;
  ward: string;
  kpayNumber: string;
  generalNotes: string;
  subCategory: string;
  /** [v7.6.64] Optional shop coordinates (map link). */
  latitude?: number;
  longitude?: number;
}

/**
 * Duplicate-create hard block: true when a DIFFERENT record with the
 * same folded name already exists in ANY of the given lists (public
 * directory, private list, or both). `excludeId` is the record being
 * edited — a rename that keeps its own name is not a duplicate, and
 * an edit that keeps its own name must never trip the block.
 */
export function isDuplicateShopName(
  name: string,
  lists: readonly (readonly { readonly id?: string; name: string }[])[],
  excludeId?: string
): boolean {
  const key = shopNameKey(name);
  if (!key) return false;
  return lists.some((list) =>
    list.some(
      (s) =>
        s.id !== excludeId && shopNameKey(s.name) === key
    )
  );
}

/**
 * [v7.6.90] Folded tier of one shop name against a folded query —
 * the SAME folding as the duplicate rule (normalizeShopName).
 * 'exact': folded names equal. 'substring': the folded name
 * contains the folded query. 'similar': the token rule — at least
 * one query token of length >= 3 equals, or is a substring of,
 * some name token, OR at least one name token equals, or is a
 * substring of, a query token (order-insensitive). Single
 * character typos inside a token are NOT covered by design.
 * Returns the tier plus how many query tokens matched (the
 * within-tier ranking key).
 */
export function foldedShopNameTier(
  name: string,
  query: string,
): { tier: 'exact' | 'substring' | 'similar'; matchedQueryTokens: number } | null {
  const foldedName = normalizeShopName(name);
  const foldedQuery = normalizeShopName(query);
  if (!foldedName || !foldedQuery) return null;
  if (shopNameKey(name) === shopNameKey(query)) {
    return { tier: 'exact', matchedQueryTokens: foldedQuery.split(' ').length };
  }
  if (foldedName.includes(foldedQuery)) {
    return { tier: 'substring', matchedQueryTokens: foldedQuery.split(' ').length };
  }
  const qTokens = foldedQuery.split(' ');
  const nTokens = foldedName.split(' ');
  let matched = 0;
  for (const qt of qTokens) {
    let hit = false;
    for (const nt of nTokens) {
      if (qt.length >= 3 && (qt === nt || nt.includes(qt))) hit = true;
      if (nt === qt || qt.includes(nt)) hit = true;
    }
    if (hit) matched++;
  }
  if (matched === 0) return null;
  return { tier: 'similar', matchedQueryTokens: matched };
}

/**
 * [v7.6.90] Tier-partitioned search matches, in tier order, never
 * interleaved, no shop twice: exact, then substring, then similar.
 * Within 'similar': more matched query tokens first, then the
 * shorter folded name, then original list order.
 */
export function rankShopMatches<T extends { name: string }>(
  shops: readonly T[],
  query: string,
): { exact: T[]; substring: T[]; similar: T[] } {
  const exact: T[] = [];
  const substring: T[] = [];
  const scored: { shop: T; matched: number; nameLen: number; idx: number }[] = [];
  shops.forEach((shop, idx) => {
    const r = foldedShopNameTier(shop.name, query);
    if (!r) return;
    if (r.tier === 'exact') exact.push(shop);
    else if (r.tier === 'substring') substring.push(shop);
    else scored.push({ shop, matched: r.matchedQueryTokens, nameLen: normalizeShopName(shop.name).length, idx });
  });
  scored.sort((a, b) => b.matched - a.matched || a.nameLen - b.nameLen || a.idx - b.idx);
  return { exact, substring, similar: scored.map((s) => s.shop) };
}

/**
 * [v7.7.75] One record per shop identity (shopNameKey), in
 * first-occurrence order. The winner is the record carrying the
 * most data — a menu first (more items wins), then contact details
 * — so the spelling a picker hands back is the spelling of the
 * record whose menu downstream name resolution must find. Ties
 * keep the earlier record (callers pass private before public).
 * Display-only: no record is deleted, merged or rewritten, so a
 * legacy duplicate keeps its own menu and transactions and can
 * still be merged deliberately in the directory merge tool.
 * Nameless records never suggest.
 */
export function dedupeShopsByName<T extends { name: string }>(shops: readonly T[]): T[] {
  const score = (s: T) => {
    const r = s as T & {
      items?: unknown[]; phone?: string; phones?: string[];
      address?: string; addresses?: string[];
    };
    const details =
      ((r.phones?.length ?? 0) > 0 || !!r.phone ? 1 : 0) +
      ((r.addresses?.length ?? 0) > 0 || !!r.address ? 1 : 0);
    return (r.items?.length ?? 0) * 10 + details;
  };
  const byKey = new Map<string, T>();
  const order: string[] = [];
  for (const shop of shops) {
    const key = shopNameKey(shop.name || '');
    // Unknown import stubs are never suggested (see shopCleanup).
    if (!key || /^unknown(\s|\(|-|$)/i.test((shop.name || '').trim())) continue;
    const prev = byKey.get(key);
    if (!prev) {
      order.push(key);
      byKey.set(key, shop);
    } else if (score(shop) > score(prev)) {
      byKey.set(key, shop);
    }
  }
  return order.map((k) => byKey.get(k)!);
}

/**
 * [v7.6.90] Datalist suggestions in tier order: every folded-exact
 * match first (always included, past the cap), then folded-
 * substring matches, then similar matches filling the remaining
 * slots — at most 5 non-exact suggestions.
 * [v7.7.75] BOTH lists are deduped by shop identity first, on
 * every path. The old code deduped only the public list against
 * the private one and only while typing: two private records of
 * one shop both suggested (and the exact tier kept both, past the
 * cap), and the blank-query first-5 + first-5 deduped nothing at
 * all — 'ချယ်ရီဆေးဆိုင် (၁)' twice on the user's phone.
 */
export function shopDatalistSuggestions<P extends { name: string }, Q extends { name: string }>(
  privateShops: readonly P[],
  publicShops: readonly Q[],
  query: string,
): (P | Q)[] {
  if (!query.trim()) {
    const priv = dedupeShopsByName(privateShops);
    const privKeys = new Set(priv.map((s) => shopNameKey(s.name)));
    const pub = dedupeShopsByName(publicShops).filter(
      (s) => !privKeys.has(shopNameKey(s.name)),
    );
    return [...priv.slice(0, 5), ...pub.slice(0, 5)];
  }
  // Combined list keeps private-first order; rankShopMatches
  // partitions it into tiers, so the similar tier is ranked
  // globally (matched tokens, shorter name, list order).
  const ranked = rankShopMatches(
    dedupeShopsByName<P | Q>([...privateShops, ...publicShops]),
    query,
  );
  return [...ranked.exact, ...[...ranked.substring, ...ranked.similar].slice(0, 5)];
}

/**
 * [v7.6.90] Folded-name duplicate for the add-form live check: the
 * first record (either list) whose folded name EQUALS the typed
 * name, excluding the record being edited. Similarity alone
 * never matches here — only folded equality, the duplicate rule.
 */
export function findFoldedNameDuplicate<T extends ShopContact | PublicShop>(
  shops: readonly T[],
  name: string,
  excludeId?: string,
): T | undefined {
  const key = shopNameKey(name);
  if (!key) return undefined;
  return shops.find((s) => s.id !== excludeId && shopNameKey(s.name) === key);
}

/**
 * Counterpart lookup for an EDIT + Both save: the same shop's record
 * on the OTHER side (public counterpart of a private record, or the
 * private counterpart of a public record). Looked up by the OLD name
 * first — a rename leaves the counterpart under the old name — then
 * by the new name. Returns undefined when the shop exists on one side
 * only; the save then CREATES the counterpart as a copy, including
 * the edited record's menu, so the menu appears on both sides at once.
 */
export function findCounterpartShop<T extends ShopContact | PublicShop>(
  oldName: string,
  newName: string,
  otherSideShops: readonly T[]
): T | undefined {
  return (
    findShopByName(otherSideShops, oldName) ??
    (normalizeShopName(oldName) !== normalizeShopName(newName)
      ? findShopByName(otherSideShops, newName)
      : undefined)
  );
}

/**
 * Create-then-delete move (v7.5.89 B3): creates the copy on the
 * destination side FIRST and deletes the original only after the
 * create landed. Returns `{ moved: false }` when the create fails —
 * the original is untouched, so the modal can stay open for retry
 * without losing anything. When the create succeeded but the delete
 * failed, `{ moved: true, deleteOk: false }`: the move still counts
 * as done (retrying the create would duplicate the copy), and the
 * caller tells the user to remove the leftover original by hand.
 * This replaces the old delete-first public → private move, which
 * lost the menu together with the public doc when the private save
 * failed.
 */
export async function moveWithCreateFirst(
  createCopy: () => Promise<boolean>,
  deleteOriginal: () => Promise<boolean>
): Promise<{ moved: boolean; deleteOk: boolean | null }> {
  const okCreate = await createCopy();
  if (!okCreate) return { moved: false, deleteOk: null };
  const okDelete = await deleteOriginal();
  return { moved: true, deleteOk: okDelete };
}

/**
 * MOVE hard block (v7.5.90 F1): destination-side duplicate check
 * before a create-then-delete move. `destinationShops` is ONLY the
 * list on the side the shop is moving TO — a same folded name there
 * refuses the move (`blocked: true`) and NEITHER callback runs, so
 * nothing is created and nothing is deleted and the modal can stay
 * open. A same-name record on the SOURCE side is the record being
 * moved and must never block itself, so it is never passed here.
 * When the destination is clear this delegates to
 * moveWithCreateFirst unchanged (same create-then-delete order and
 * same `{ moved, deleteOk }` semantics, plus `blocked: false`).
 * The Both-save counterpart creation is NOT a move and never goes
 * through this helper — it keeps creating/updating the counterpart
 * as before.
 */
export async function moveShopWithDestinationCheck(
  name: string,
  destinationShops: readonly (ShopContact | PublicShop)[],
  createCopy: () => Promise<boolean>,
  deleteOriginal: () => Promise<boolean>
): Promise<{ moved: boolean; deleteOk: boolean | null; blocked: boolean }> {
  if (isDuplicateShopName(name, [destinationShops])) {
    return { moved: false, deleteOk: null, blocked: true };
  }
  const result = await moveWithCreateFirst(createCopy, deleteOriginal);
  return { ...result, blocked: false };
}

/**
 * Shared field shape for the PUBLIC copy of a shop. Same content as
 * the private copy (see buildPrivateShopFields) except for the
 * directory-only fields (id / addedBy / addedByUid / createdAt /
 * helpfulCount). `items` is the menu — [] for a brand-new shop, the
 * edited record's items when the copy is made by a Both-save edit.
 */
export function buildPublicShopFields(
  data: ShopFormFields,
  addedBy: string,
  addedByUid: string,
  id: string,
  items: NonNullable<ShopContact['items']>
) {
  return {
    id,
    name: data.name,
    phone: data.phones[0] || '',
    phones: data.phones,
    stateRegion: data.stateRegion,
    township: data.township,
    city: data.city,
    ward: data.ward,
    address: data.addresses[0] || '',
    addresses: data.addresses,
    note: data.note,
    shopCategory: data.shopCategory,
    customCategory: data.customCategory,
    subCategory: data.subCategory,
    addedBy,
    addedByUid,
    createdAt: Date.now(),
    helpfulCount: 0,
    kpayNumber: data.kpayNumber,
    generalNotes: data.generalNotes,
    items,
    // [v7.6.64] Coordinates flow to both copies; undefined when
    // the shop has no location (the map link then falls back).
    latitude: data.latitude,
    longitude: data.longitude,
  };
}

/**
 * Shared field shape for the PRIVATE copy of a shop (the
 * onAddPrivateShop payload). Same content as the public copy, minus
 * the public-only fields. `items` is the menu — [] for a brand-new
 * shop, the edited record's items when the copy is made by a
 * Both-save edit.
 */
export function buildPrivateShopFields(
  data: ShopFormFields,
  items: NonNullable<ShopContact['items']>
) {
  return {
    name: data.name,
    phone: data.phones[0] || '',
    phones: data.phones,
    address: data.addresses[0] || '',
    addresses: data.addresses,
    note: data.note,
    shopCategory: data.shopCategory,
    customCategory: data.customCategory,
    subCategory: data.subCategory,
    stateRegion: data.stateRegion,
    township: data.township,
    city: data.city,
    ward: data.ward,
    kpayNumber: data.kpayNumber,
    generalNotes: data.generalNotes,
    items,
    latitude: data.latitude,
    longitude: data.longitude,
  };
}

/**
 * Non-menu field updates for an existing record on the other side of
 * a Both-save edit. Deliberately has NO `items` key: the counterpart
 * keeps ITS OWN menu (a public counterpart's menu and a private
 * counterpart's menu diverge by default — later edits of one copy do
 * not change the other). For a public counterpart this object goes
 * straight to safeUpdateDoc; for a private counterpart it is spread
 * over the counterpart record, which likewise keeps its items.
 */
export function buildCounterpartUpdateFields(data: ShopFormFields) {
  return {
    name: data.name,
    phone: data.phones[0] || '',
    phones: data.phones,
    address: data.addresses[0] || '',
    addresses: data.addresses,
    note: data.note,
    shopCategory: data.shopCategory,
    customCategory: data.customCategory,
    subCategory: data.subCategory,
    stateRegion: data.stateRegion,
    township: data.township,
    city: data.city,
    ward: data.ward,
    kpayNumber: data.kpayNumber,
    generalNotes: data.generalNotes,
    latitude: data.latitude,
    longitude: data.longitude,
  };
}
