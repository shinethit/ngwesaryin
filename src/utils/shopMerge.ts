// [v7.6.88] Duplicate public-shop merge — pure rules.
//
// The Public tab renders every public_shops doc with no dedupe, so a
// shop that reached the directory twice (rename, simultaneous
// creates, legacy docs) shows as two cards whose menus drift apart.
// This module is the TRUE MERGE (layer 2): it finds candidate pairs,
// guards them, picks a survivor and builds the union update. It never
// touches Firestore, reminders, transactions or private shops — the
// caller wires the built update to safeUpdateDoc / safeDeleteDoc and
// only deletes after the update lands (see executeShopMerge).
//
// Merge rule (decided): folded name (normalizeShopName) + parent-only
// categoryId (resolveShopTaxonomy) + folded customCategory text when
// present. Q3 SAFEGUARD: a pair merges only with a phone overlap OR a
// matching township — a pair with neither is REFUSED, never merged.
import type { PublicShop } from '../types';
import { normalizeShopName, shopNameKey } from './shopDetailsReminders';
import { normalizeMenuUnit } from './shopMenuUpdate';
import { normalizePhone } from '../lib/shopImport';
import {
  resolveShopTaxonomy,
  customCategoryLabel,
} from '../components/shops/shopConstants';

/** A public shop as the merge reads it. `helpfulCount` is stored on
 *  public docs but is not a typed PublicShop field (readers use
 *  `as any`); the merge sums it, so it is typed here explicitly. */
export type MergeableShop = PublicShop & { helpfulCount?: number };

export type ShopMenuItem = {
  name: string;
  price: number;
  updatedAt: number;
  addedBy?: string;
  unit?: string;
};

/** Fold for menu-item names and free-text dedupe: the same folding as
 *  shop names (trim + lowercase + Myanmar digits + whitespace
 *  collapse). Deliberately NOT normalizeItemName — that helper strips
 *  trailing quantities, which would wrongly merge distinct pack sizes
 *  (e.g. "rice 1 pyi" with "rice"). */
function foldText(value: string): string {
  return normalizeShopName(value || '');
}

/** Group key for one shop, or null when the shop has no usable name
 *  (nameless records never collapse into each other — the same rule
 *  buildMyShopsList applies). The custom-category segment is present
 *  only when the shop carries a custom label: a custom-labelled shop
 *  and an unlabelled 'other' shop are NOT the same type. */
export function duplicateGroupKey(shop: MergeableShop): string | null {
  // [v7.7.75] Identity key: spacing/invisible variants group too.
  const nameKey = shopNameKey(shop.name || '');
  if (!nameKey) return null;
  const categoryId = resolveShopTaxonomy(shop).categoryId;
  const custom = foldText(customCategoryLabel(shop));
  return custom ? `${nameKey}|${categoryId}|${custom}` : `${nameKey}|${categoryId}`;
}

export interface DuplicateGroup {
  key: string;
  shops: MergeableShop[];
}

// [v7.6.91] Same-name shops the scan loaded but grouping left
// ungrouped: they share a folded name with another loaded shop yet
// sit alone in their group key (different parent type, or a
// different custom-category label). Pure count from the
// already-loaded array — no new read, no grouping change: grouping
// (duplicateGroupKey) is untouched; this only makes the 0-groups
// wording honest instead of claiming no duplicates were found.
export function countSameNameUngroupedShops(
  shops: readonly MergeableShop[],
): number {
  const nameCounts = new Map<string, number>();
  const keyCounts = new Map<string, number>();
  const names: (string | null)[] = [];
  const keys: (string | null)[] = [];
  for (const shop of shops || []) {
    const nameKey = shopNameKey(shop.name || '');
    names.push(nameKey || null);
    if (nameKey) nameCounts.set(nameKey, (nameCounts.get(nameKey) || 0) + 1);
    const key = duplicateGroupKey(shop);
    keys.push(key);
    if (key) keyCounts.set(key, (keyCounts.get(key) || 0) + 1);
  }
  let count = 0;
  for (let i = 0; i < names.length; i++) {
    const nameKey = names[i];
    const key = keys[i];
    if (!nameKey || !key) continue;
    if ((nameCounts.get(nameKey) || 0) >= 2 && (keyCounts.get(key) || 0) === 1) count++;
  }
  return count;
}

/**
 * Candidate groups of 2+ public shops sharing a group key. Groups
 * arrive in key order with their docs in oldest-createdAt order, so
 * the scan output is deterministic for a given directory.
 */
export function findDuplicateGroups(
  shops: readonly MergeableShop[],
): DuplicateGroup[] {
  const byKey = new Map<string, MergeableShop[]>();
  for (const shop of shops || []) {
    const key = duplicateGroupKey(shop);
    if (!key) continue;
    const list = byKey.get(key);
    if (list) list.push(shop);
    else byKey.set(key, [shop]);
  }
  const groups: DuplicateGroup[] = [];
  for (const [key, list] of [...byKey.entries()].sort((a, b) =>
    a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0,
  )) {
    if (list.length < 2) continue;
    groups.push({
      key,
      shops: [...list].sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0)),
    });
  }
  return groups;
}

/** All phones of a shop, original spellings, trimmed, deduped by
 *  normalized digits (Myanmar-digit folding via normalizePhone):
 *  `phones[]` first, then the legacy `phone` field. */
export function shopPhones(shop: MergeableShop): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  const raw: string[] = [...(shop.phones || []), shop.phone || ''];
  for (const p of raw) {
    const trimmed = (p || '').trim();
    if (!trimmed) continue;
    const digits = normalizePhone(trimmed);
    const key = digits || foldText(trimmed);
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(trimmed);
  }
  return out;
}

function normalizedPhoneSet(shop: MergeableShop): Set<string> {
  const set = new Set<string>();
  for (const p of shopPhones(shop)) {
    const digits = normalizePhone(p);
    if (digits) set.add(digits);
  }
  return set;
}

/**
 * Q3 corroboration for one pair. `hasPhoneOverlap` is a shared
 * normalized phone. `hasLocationMatch` is a matching township — with
 * the legacy fallback: when either side has NO township, every
 * location value either side carries (township or `city`, which
 * doubles as township on legacy docs, see types.ts) is compared.
 * A city value NEVER overrides two differing townships: two
 * same-city, different-township shops stay refused.
 */
export interface PairCorroboration {
  allowed: boolean;
  hasPhoneOverlap: boolean;
  hasLocationMatch: boolean;
  /** 'phone' | 'township' when allowed, 'none' when refused. */
  basis: 'phone' | 'township' | 'none';
}

export function assessPairCorroboration(
  a: MergeableShop,
  b: MergeableShop,
): PairCorroboration {
  const phonesA = normalizedPhoneSet(a);
  const phonesB = normalizedPhoneSet(b);
  let hasPhoneOverlap = false;
  for (const p of phonesA) {
    if (phonesB.has(p)) {
      hasPhoneOverlap = true;
      break;
    }
  }
  const townshipA = foldText(a.township || '');
  const townshipB = foldText(b.township || '');
  let hasLocationMatch = false;
  if (townshipA && townshipB) {
    // Both townships are known: only an equal township corroborates.
    // A shared city value never rescues two differing townships.
    hasLocationMatch = townshipA === townshipB;
  } else {
    // At least one side has no township: compare every location value
    // either side carries (township or city — the city field doubles
    // as township on legacy docs), so a township carried in `city`
    // still corroborates.
    const valuesA = new Set([townshipA, foldText(a.city || '')].filter(Boolean));
    const valuesB = new Set([townshipB, foldText(b.city || '')].filter(Boolean));
    for (const v of valuesA) {
      if (valuesB.has(v)) {
        hasLocationMatch = true;
        break;
      }
    }
  }
  const allowed = hasPhoneOverlap || hasLocationMatch;
  return {
    allowed,
    hasPhoneOverlap,
    hasLocationMatch,
    basis: hasPhoneOverlap ? 'phone' : hasLocationMatch ? 'township' : 'none',
  };
}

/**
 * Contact completeness: how many of the eight contact slots carry a
 * value (phones, addresses, stateRegion, township, city, ward,
 * kpayNumber, generalNotes). Second tiebreak in survivor selection,
 * after menu size.
 */
export function contactCompleteness(shop: MergeableShop): number {
  let n = 0;
  if (shopPhones(shop).length > 0) n++;
  if ((shop.addresses || []).some((s) => (s || '').trim())) n++;
  else if ((shop.address || '').trim()) n++;
  if ((shop.stateRegion || '').trim()) n++;
  if ((shop.township || '').trim()) n++;
  if ((shop.city || '').trim()) n++;
  if ((shop.ward || '').trim()) n++;
  if ((shop.kpayNumber || '').trim()) n++;
  if ((shop.generalNotes || '').trim()) n++;
  return n;
}

function menuSize(shop: MergeableShop): number {
  return (shop.items || []).length;
}

/**
 * Survivor selection (Q4): most menu items wins, then most contact
 * completeness, then oldest createdAt. A final id-order tiebreak
 * keeps the choice total and deterministic when every scored field
 * ties. The survivor keeps its id / addedByUid / createdAt.
 */
export function pickSurvivor(
  a: MergeableShop,
  b: MergeableShop,
): { survivor: MergeableShop; dropped: MergeableShop } {
  const score = (s: MergeableShop): [number, number, number] => [
    menuSize(s),
    contactCompleteness(s),
    -(s.createdAt || 0),
  ];
  const sa = score(a);
  const sb = score(b);
  for (let i = 0; i < sa.length; i++) {
    if (sa[i] !== sb[i]) {
      return sa[i] > sb[i]
        ? { survivor: a, dropped: b }
        : { survivor: b, dropped: a };
    }
  }
  if (a.id <= b.id) return { survivor: a, dropped: b };
  return { survivor: b, dropped: a };
}

/** Menu-union key: folded item name + unit (unit distinguishes items
 *  — the same name in kg and in pyi are different menu lines). */
function menuKey(item: ShopMenuItem): string {
  // [v7.7.2 D-1] Normalise the unit exactly like the menu-diff path
  // (alias တစ်ခု = ခု, missing unit = default ခု) — the raw-unit key
  // left duplicate lines for the same item+unit after a merge.
  return `${foldText(item.name)}|${normalizeMenuUnit(item.unit).toLowerCase()}`;
}

export interface MenuUnionResult {
  items: ShopMenuItem[];
  /** Provenance per item, aligned with `items`: where each merged
   *  line came from, so the preview can mark added lines and
   *  newest-price wins. */
  sources: Array<'survivor' | 'dropped' | 'dropped-newer-price'>;
  /** Items that came only from the dropped doc (nothing was lost). */
  addedCount: number;
  /** Same-key items where the dropped doc's newer price won. */
  priceConflictCount: number;
}

/**
 * Menu UNION (Q5): every item from both sides survives. On a price
 * conflict the newest updatedAt wins; an updatedAt tie keeps the
 * survivor's item. Survivor items keep their order; dropped-only
 * items append in order.
 */
export function unionMenuItems(
  survivorItems: readonly ShopMenuItem[],
  droppedItems: readonly ShopMenuItem[],
): MenuUnionResult {
  const byKey = new Map<string, ShopMenuItem>();
  const sources = new Map<string, 'survivor' | 'dropped' | 'dropped-newer-price'>();
  const order: string[] = [];
  for (const item of survivorItems || []) {
    const key = menuKey(item);
    if (!byKey.has(key)) order.push(key);
    byKey.set(key, item);
    sources.set(key, 'survivor');
  }
  let addedCount = 0;
  let priceConflictCount = 0;
  for (const item of droppedItems || []) {
    const key = menuKey(item);
    const prev = byKey.get(key);
    if (!prev) {
      byKey.set(key, item);
      sources.set(key, 'dropped');
      order.push(key);
      addedCount++;
      continue;
    }
    if (prev.price !== item.price && (item.updatedAt || 0) > (prev.updatedAt || 0)) {
      byKey.set(key, item);
      sources.set(key, 'dropped-newer-price');
      priceConflictCount++;
    }
  }
  return {
    items: order.map((k) => byKey.get(k)!),
    sources: order.map((k) => sources.get(k)!),
    addedCount,
    priceConflictCount,
  };
}

const LOCATION_FIELDS = ['stateRegion', 'township', 'city', 'ward'] as const;

export interface LocationConflict {
  field: (typeof LOCATION_FIELDS)[number];
  kept: string;
  movedToAddresses: string;
}

function joinSubCategories(a: string, b: string): string {
  const parts: string[] = [];
  const seen = new Set<string>();
  for (const raw of [...(a || '').split(';'), ...(b || '').split(';')]) {
    const part = raw.trim();
    if (!part) continue;
    const key = foldText(part);
    if (seen.has(key)) continue;
    seen.add(key);
    parts.push(part);
  }
  return parts.join('; ');
}

export interface MergedUpdate {
  /** Exact safeUpdateDoc payload. Ownership fields (id / addedBy /
   *  addedByUid / createdAt) are NEVER included — the Firestore
   *  rules reject any update that changes them. */
  fields: Record<string, unknown>;
  /** Strings appended to generalNotes (KPay conflict note, Q6),
   *  shown verbatim in the preview so nothing is stored unseen. */
  notesAppended: string[];
  /** Conflicting location values moved into addresses (Q6). */
  locationConflicts: LocationConflict[];
  menu: MenuUnionResult;
}

/**
 * The full union (§4.3, every row):
 * - Menu: union, newest price wins (Q5), never dropped.
 * - Phones: union, Myanmar-digit dedupe; survivor's first phone
 *   stays primary.
 * - Addresses + location fields: addresses union; per location field
 *   the non-empty value wins; a conflicting value goes to addresses
 *   (Q6) and the survivor's value is kept.
 * - KPay: survivor's kept on conflict; the other value is noted in
 *   generalNotes (Q6).
 * - Category: survivor's values kept (type already matches by rule);
 *   subCategory differs → joined with ';'.
 * - Votes: helpfulCount summed.
 * - Coordinates: fill-only — the dropped doc's coordinates fill a
 *   gap on the survivor; a survivor value is never overwritten.
 * - Reminders / transactions / private counterparts / shared wallets:
 *   untouched by design (name-keyed / name-referenced / out of scope).
 */
export function buildMergedUpdate(
  survivor: MergeableShop,
  dropped: MergeableShop,
): MergedUpdate {
  const phones = shopPhones(survivor);
  const seenPhoneKeys = new Set(phones.map((p) => normalizePhone(p) || foldText(p)));
  for (const p of shopPhones(dropped)) {
    const key = normalizePhone(p) || foldText(p);
    if (seenPhoneKeys.has(key)) continue;
    seenPhoneKeys.add(key);
    phones.push(p);
  }

  const addresses: string[] = [];
  const seenAddr = new Set<string>();
  const pushAddress = (value: string): void => {
    const trimmed = (value || '').trim();
    if (!trimmed) return;
    const key = foldText(trimmed);
    if (seenAddr.has(key)) return;
    seenAddr.add(key);
    addresses.push(trimmed);
  };
  for (const s of survivor.addresses || []) pushAddress(s);
  pushAddress(survivor.address || '');
  for (const s of dropped.addresses || []) pushAddress(s);
  pushAddress(dropped.address || '');

  const locationConflicts: LocationConflict[] = [];
  const location: Record<string, string> = {};
  for (const field of LOCATION_FIELDS) {
    const kept = (survivor[field] || '').trim();
    const other = (dropped[field] || '').trim();
    if (kept) {
      location[field] = kept;
      if (other && foldText(other) !== foldText(kept)) {
        pushAddress(other);
        locationConflicts.push({ field, kept, movedToAddresses: other });
      }
    } else if (other) {
      location[field] = other;
    } else {
      location[field] = '';
    }
  }

  let kpayNumber = (survivor.kpayNumber || '').trim();
  const notesAppended: string[] = [];
  const otherKpay = (dropped.kpayNumber || '').trim();
  if (!kpayNumber) kpayNumber = otherKpay;
  else if (otherKpay && otherKpay !== kpayNumber) {
    notesAppended.push(`ထပ်နေသောဆိုင်မှ KPay နံပါတ်: ${otherKpay}`);
  }

  const survivorNotes = (survivor.generalNotes || '').trim();
  const droppedNotes = (dropped.generalNotes || '').trim();
  let generalNotes = survivorNotes;
  if (droppedNotes && foldText(droppedNotes) !== foldText(survivorNotes)) {
    generalNotes = generalNotes ? `${generalNotes}\n${droppedNotes}` : droppedNotes;
  }
  for (const note of notesAppended) {
    if (!foldText(generalNotes).includes(foldText(note))) {
      generalNotes = generalNotes ? `${generalNotes}\n${note}` : note;
    }
  }

  const menu = unionMenuItems(
    (survivor.items || []) as ShopMenuItem[],
    (dropped.items || []) as ShopMenuItem[],
  );

  const fields: Record<string, unknown> = {
    name: survivor.name,
    phone: phones[0] || '',
    phones,
    address: addresses[0] || '',
    addresses,
    stateRegion: location.stateRegion,
    township: location.township,
    city: location.city,
    ward: location.ward,
    note: survivor.note || '',
    shopCategory: survivor.shopCategory || '',
    customCategory: survivor.customCategory || '',
    subCategory: joinSubCategories(survivor.subCategory || '', dropped.subCategory || ''),
    kpayNumber,
    generalNotes,
    items: menu.items,
    helpfulCount: (survivor.helpfulCount || 0) + (dropped.helpfulCount || 0),
  };
  const latitude = survivor.latitude ?? dropped.latitude;
  const longitude = survivor.longitude ?? dropped.longitude;
  if (latitude !== undefined) fields.latitude = latitude;
  if (longitude !== undefined) fields.longitude = longitude;
  return { fields, notesAppended, locationConflicts, menu };
}

export interface MergePreview {
  survivor: MergeableShop;
  dropped: MergeableShop;
  assessment: PairCorroboration;
  update: MergedUpdate;
}

/** Preview for one pair: survivor choice, safeguard verdict and the
 *  exact update that confirming would write. */
export function buildMergePreview(
  a: MergeableShop,
  b: MergeableShop,
): MergePreview {
  const { survivor, dropped } = pickSurvivor(a, b);
  return {
    survivor,
    dropped,
    assessment: assessPairCorroboration(a, b),
    update: buildMergedUpdate(survivor, dropped),
  };
}

// ---------------------------------------------------------------------
// [v7.6.89] Merge-all planning — pure rules for the "merge every
// duplicate pair at once" action. The Q3 safeguard gates EVERY pair
// without exception: a refused pair is listed with its reason and
// never executed. Groups of 3+ merge PAIRWISE IN ORDER: the first
// pair's merged update becomes the working record the next pair is
// previewed against (chained through the exact fields the write
// lands, so no menu item from an earlier pair is ever lost to a
// preview built from a stale original). A refused pair inside a
// group is SKIPPED and the shop it named stays a separate record;
// later shops in the group still pair against the working record.
// The caller re-scans between GROUPS (see ShopDuplicateMerge) and
// re-plans each group from the fresh docs before executing it, so
// a plan built from an older scan can never merge a group that
// already changed.
// ---------------------------------------------------------------------

/** One pair inside a merge-all plan: either mergeable (preview) or
 *  refused (Q3 reason). `groupName` is the first shop's display
 *  name, for the summary list. */
export interface MergeAllPairPlan {
  groupKey: string;
  groupName: string;
  /** Pair index inside its group (0-based), in merge order. */
  pairIndex: number;
  preview: MergePreview;
  /** Present only when the pair is refused: why Q3 blocked it. */
  refusedReason?: 'no-phone-no-township';
}

export interface MergeAllPlan {
  /** Mergeable pairs, in execution order (group order, then pair
   *  order within the group). */
  mergeable: MergeAllPairPlan[];
  /** Refused pairs, in the same order, with their Q3 reasons. */
  refused: MergeAllPairPlan[];
}

/** Plan every pair of every duplicate group. Pure: no I/O. */
export function planMergeAllGroups(
  groups: readonly DuplicateGroup[],
): MergeAllPlan {
  const mergeable: MergeAllPairPlan[] = [];
  const refused: MergeAllPairPlan[] = [];
  for (const group of groups || []) {
    const shops = group.shops || [];
    if (shops.length < 2) continue;
    // The working record starts as the oldest doc; each executed
    // pair replaces it with the merged record (survivor + the
    // exact update fields), so the next preview sees the union.
    let working: MergeableShop = shops[0];
    for (let i = 1; i < shops.length; i++) {
      const next = shops[i];
      const preview = buildMergePreview(working, next);
      const plan: MergeAllPairPlan = {
        groupKey: group.key,
        groupName: shops[0].name,
        pairIndex: i - 1,
        preview,
      };
      if (preview.assessment.allowed) {
        mergeable.push(plan);
        working = {
          ...preview.survivor,
          ...(preview.update.fields as Partial<MergeableShop>),
          id: preview.survivor.id,
        } as MergeableShop;
      } else {
        refused.push({ ...plan, refusedReason: 'no-phone-no-township' });
        // The refused shop stays separate; the working record is
        // unchanged, so later pairs are judged against it alone.
      }
    }
  }
  return { mergeable, refused };
}

/** The record a chained pair preview was built from: the survivor
 *  with the previous pair's merged fields applied. Exported for the
 *  caller, which executes pairs in order and must know which doc id
 *  the next update targets (always the survivor's id). */
export function mergeAllWorkingRecord(preview: MergePreview): MergeableShop {
  return {
    ...preview.survivor,
    ...(preview.update.fields as Partial<MergeableShop>),
    id: preview.survivor.id,
  } as MergeableShop;
}

const FORBIDDEN_UPDATE_KEYS = ['id', 'addedBy', 'addedByUid', 'createdAt'];

/** The update payload must never carry ownership fields — the rules
 *  reject the write when they change, and including them at all is a
 *  defect in the merge builder, not a permission problem. */
export function isSafeMergeUpdatePayload(fields: Record<string, unknown>): boolean {
  return !FORBIDDEN_UPDATE_KEYS.some((k) => k in fields);
}

export type MergeExecutionResult =
  | { ok: true; stage: 'deleted' }
  | { ok: false; stage: 'refused-unsafe-payload' }
  | { ok: false; stage: 'update-failed' }
  | { ok: false; stage: 'delete-failed' };

/**
 * Update-survivor-then-delete (moveWithCreateFirst philosophy, Q9):
 * the survivor update runs FIRST; the dropped doc is deleted ONLY
 * when the update reports success. If the update fails, delete is
 * NEVER called and nothing has changed. Callbacks return the same
 * booleans safeUpdateDoc / safeDeleteDoc return, so a permission
 * denial surfaces as a failed stage for the UI to explain — never a
 * silent success.
 */
export async function executeShopMerge(
  survivorId: string,
  droppedId: string,
  fields: Record<string, unknown>,
  updateDocFn: (id: string, fields: Record<string, unknown>) => Promise<boolean>,
  deleteDocFn: (id: string) => Promise<boolean>,
): Promise<MergeExecutionResult> {
  if (!isSafeMergeUpdatePayload(fields)) {
    return { ok: false, stage: 'refused-unsafe-payload' };
  }
  let updated = false;
  try {
    updated = await updateDocFn(survivorId, fields);
  } catch {
    updated = false;
  }
  if (!updated) return { ok: false, stage: 'update-failed' };
  let deleted = false;
  try {
    deleted = await deleteDocFn(droppedId);
  } catch {
    deleted = false;
  }
  if (!deleted) return { ok: false, stage: 'delete-failed' };
  return { ok: true, stage: 'deleted' };
}
