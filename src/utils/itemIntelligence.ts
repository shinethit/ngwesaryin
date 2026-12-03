import { Category, Transaction } from '../types';

export interface UnifiedItemInfo {
  name: string;
  normalizedName: string;
  /** Unit derived from the name, e.g. "ပြည်" / "kg" — "" when unknown. */
  unit?: string;
  latestPrice: number;
  latestDate: string;
  categoryId?: string;
  subCategoryId?: string;
  source: 'shopping_item' | 'unit_price' | 'note' | 'subcategory';
  frequency: number;
}

// [v7.5.53] Smarter item-name matching for price comparison.
// The old code only lowercased the name, so "ဆန်", "ဆန် ၁ပြည်" and
// "ဆန် 1 ပြည်" were treated as three different items and their prices
// were never compared. This normalizer:
//  - converts Myanmar digits (၀-၉) to Latin digits,
//  - strips a trailing quantity (number and/or unit word, e.g. "1 ပြည်",
//    "10လုံး", "350ml") and returns it as the unit, so the same item in
//    different pack sizes still groups together, while different units
//    (kg vs ပြည်) stay separate and are never averaged together.
const MYANMAR_DIGITS: Record<string, string> = {
  '၀': '0', '၁': '1', '၂': '2', '၃': '3', '၄': '4',
  '၅': '5', '၆': '6', '၇': '7', '၈': '8', '၉': '9',
};

const ITEM_UNIT_WORDS = new Set([
  // Myanmar units
  'ပြည်', 'လုံး', 'ကီလို', 'ကီလိုဂရမ်', 'ဂရမ်', 'ထုပ်', 'ဘူး', 'ပုလင်း',
  'ဗူး', 'အိတ်', 'ပိဿာ', 'ကျပ်သား', 'ခု', 'ချောင်း', 'ပါကင်', 'ဖာ',
  'ကတ်', 'လီတာ', 'ဒါဇင်', 'ခွက်', 'ဇွန်း', 'တင်း', 'စား',
  // English units
  'kg', 'g', 'mg', 'ml', 'l', 'pcs', 'pc', 'pack', 'box', 'bottle',
  'litre', 'liter', 'can', 'dozen',
]);

// [v7.5.55 C14a] Litre spellings are ONE unit: "ရေ 1L" and "ရေ 1လီတာ"
// must group together, never split into different units.
const UNIT_ALIASES: Record<string, string> = {
  l: 'လီတာ',
  litre: 'လီတာ',
  liter: 'လီတာ',
  'လီတာ': 'လီတာ',
};

const canonicalUnit = (u: string): string => {
  const lower = u.toLowerCase();
  return UNIT_ALIASES[lower] ?? lower;
};

export interface NormalizedItemName {
  /** Lowercased base name, quantity stripped — the grouping key. */
  key: string;
  /** Base name with original casing, quantity stripped — for display. */
  display: string;
  /** Unit word stripped from the end, "" when none. */
  unit: string;
}

export function normalizeItemName(rawName: string): NormalizedItemName {
  const empty = { key: '', display: '', unit: '' };
  if (!rawName) return empty;
  const converted = rawName.replace(/[၀-၉]/g, (d) => MYANMAR_DIGITS[d] ?? d);
  // [v7.5.55 C14b] Strip trailing punctuation FIRST — "ဆန် 1 ပြည်။" must
  // strip its unit exactly like "ဆန် 1 ပြည်".
  const collapsed = converted.trim().replace(/\s+/g, ' ').replace(/[။.,;:!?]+$/, '').trim();
  if (!collapsed) return empty;

  const tokens = collapsed.split(' ');
  let unit = '';
  const isUnitWord = (t: string) => ITEM_UNIT_WORDS.has(t.toLowerCase());
  const isPureNumber = (t: string) => /^\d+([.,]\d+)?$/.test(t);
  const gluedUnit = (t: string): string | null => {
    const m = /^(\d+(?:[.,]\d+)?)(.+)$/.exec(t);
    if (m && isUnitWord(m[2])) return canonicalUnit(m[2]);
    return null;
  };

  // Strip trailing quantity tokens ("1 ပြည်", "10လုံး", "350ml", "10"),
  // but never strip the last remaining token.
  while (tokens.length > 1) {
    const last = tokens[tokens.length - 1];
    const glued = gluedUnit(last);
    if (glued) {
      if (!unit) unit = glued;
      tokens.pop();
      continue;
    }
    if (isUnitWord(last)) {
      if (!unit) unit = canonicalUnit(last);
      tokens.pop();
      continue;
    }
    if (isPureNumber(last)) {
      // [v7.5.55 C14c] Never strip a trailing "1" that belongs to
      // "in 1" / "3in1" — "ကော်ဖီ 3 in 1" is one item name, not "ကော်ဖီ 3 in".
      if (tokens.length >= 2 && tokens[tokens.length - 2].toLowerCase() === 'in') break;
      tokens.pop();
      continue;
    }
    break;
  }

  // [v7.5.55 C14e] Unit in the middle — "1L ရေ" is the same item as
  // "ရေ 1L": strip a leading quantity ("1L", "1 လီတာ") and keep it as unit.
  if (tokens.length > 1) {
    const firstGlued = gluedUnit(tokens[0]);
    if (firstGlued) {
      if (!unit) unit = firstGlued;
      tokens.shift();
    } else if (isPureNumber(tokens[0]) && tokens.length > 2 && isUnitWord(tokens[1])) {
      if (!unit) unit = canonicalUnit(tokens[1]);
      tokens.shift();
      tokens.shift();
    }
  }

  const display = tokens.join(' ');
  if (!display) return empty;
  // [v7.5.55 C14d] A name that is only a number or only a unit word
  // ("1 ပြည်", "10 kg", "ပြည်" alone) is not an item — never emit it.
  if (/^[\d.,]+$/.test(display)) return empty;
  if (tokens.length === 1 && isUnitWord(tokens[0])) return empty;
  return { key: display.toLowerCase(), display, unit };
}

/**
 * [v7.5.55 D20] Explicit-item gate for free-text notes. A note becomes a
 * catalog item ONLY when it parses as an item name (+ quantity/unit):
 * a short name such as "ဆန်", or a name with a quantity such as
 * "ဆန် 3 ပြည်" / "ကော်ဖီ 3 in 1". Longer free text ("မိသားစု နေ့လယ်စာ
 * စားသောက်စရိတ်") never becomes a purchasable "item". Returns null when
 * the note is not an item signal.
 */
export function parseNoteAsItem(note: string): { name: string; unit: string } | null {
  if (!note) return null;
  const trimmed = note.trim().replace(/[။.,;:!?]+$/, '').trim();
  if (!trimmed) return null;
  // "ကော်ဖီ 3 in 1" / "ကော်ဖီ 3in1" is one item name, not a sentence.
  if (/\d+\s*in\s*\d+$/i.test(trimmed) || /\bin\s+\d+$/i.test(trimmed)) {
    const norm = normalizeItemName(trimmed);
    if (!norm.key) return null;
    return { name: norm.display, unit: norm.unit };
  }
  const norm = normalizeItemName(trimmed);
  if (!norm.key) return null;
  const baseTokens = norm.display.split(' ');
  if (baseTokens.length > 2) return null;
  // Two-word text with no quantity/unit is a sentence fragment, not an item.
  if (baseTokens.length === 2 && !norm.unit && !/\d/.test(trimmed)) return null;
  return { name: norm.display, unit: norm.unit };
}

/**
 * Extracts and aggregates all historical item names, past prices, and categories across:
 * 1. Shopping list items (t.items)
 * 2. Unit price x quantity items (t.unitPrice, t.quantity, t.note)
 * 3. Direct transaction notes (t.note, t.amount)
 * 4. SubCategories (cat.subCategories)
 */
export function getAllItemSuggestions(
  transactions: Transaction[] = [],
  categories: Category[] = []
): UnifiedItemInfo[] {
  const itemMap = new Map<string, UnifiedItemInfo>();

  // Helper to record or update an item
  const recordItem = (
    rawName: string | undefined,
    price: number,
    date: string,
    categoryId?: string,
    subCategoryId?: string,
    source: 'shopping_item' | 'unit_price' | 'note' | 'subcategory' = 'note'
  ) => {
    if (!rawName) return;
    const cleanName = rawName.trim();
    if (cleanName.length < 1) return;

    // Filter out pure numbers or special symbols
    if (/^\d+$/.test(cleanName)) return;

    // [v7.5.53] Group by normalized name so "ဆန်", "ဆန် ၁ပြည်" and
    // "ဆန် 1 ပြည်" count as one item; the stripped unit is kept for display.
    const norm = normalizeItemName(cleanName);
    if (!norm.key) return;
    const existing = itemMap.get(norm.key);

    if (!existing) {
      itemMap.set(norm.key, {
        name: norm.display,
        normalizedName: norm.key,
        unit: norm.unit || undefined,
        latestPrice: price > 0 ? price : 0,
        latestDate: date || new Date().toISOString().split('T')[0],
        categoryId,
        subCategoryId,
        source,
        frequency: 1,
      });
    } else {
      existing.frequency += 1;
      // [v7.6.75 2-F2] Unit-price precedence: `latestPrice` is the
      // figure the row hint, the datalist labels and the footer
      // fallback all show as the previous price, and the footer
      // scans item/unit matches BEFORE note matches — so a
      // note-path record (the whole transaction amount, a line
      // total) must never displace a unit price from a shopping
      // item or a unitPrice x quantity record. A unit price
      // displaces a note total at the same date, and newer records
      // displace older ones within the same source class; a note
      // total is learned only when no unit price exists for the
      // item. Without this, one record whose note repeats its
      // item name (item 10,000 x 2 = 20,000, note "ဆန်") recorded
      // 10,000 and then overwrote it with 20,000 on the same date,
      // so the row hint showed the line total while the footer
      // showed the unit price.
      const incomingRank =
        source === 'shopping_item' || source === 'unit_price' ? 2 : source === 'note' ? 1 : 0;
      const existingRank =
        existing.source === 'shopping_item' || existing.source === 'unit_price'
          ? 2
          : existing.source === 'note'
            ? 1
            : 0;
      if (date && date >= existing.latestDate && price > 0 && incomingRank >= existingRank) {
        existing.latestPrice = price;
        existing.latestDate = date;
        if (categoryId) existing.categoryId = categoryId;
        if (subCategoryId) existing.subCategoryId = subCategoryId;
        existing.source = source;
      } else if (existing.latestPrice <= 0 && price > 0) {
        existing.latestPrice = price;
      }
    }
  };

  // 1. Scan all transactions (sorted ascending by date so newest takes precedence)
  const sortedTxs = [...transactions].sort((a, b) => {
    const aTime = new Date(a.date).getTime() || 0;
    const bTime = new Date(b.date).getTime() || 0;
    return aTime - bTime;
  });

  sortedTxs.forEach((tx) => {
    const txDate = tx.date;
    const catId = tx.category;
    const subCatId = tx.subCategoryId;

    // A. Shopping list items
    if (tx.items && tx.items.length > 0) {
      // [v7.6.41] Split-aware: a split record's items belong to its
      // ROWS, not to the record's top category. Stored items carry no
      // row link, so an item is recorded under the category its own
      // earlier purchase history already teaches (the same matcher the
      // entry form uses), when one exists — otherwise the record's top
      // category, exactly as before. Without this, an item first bought
      // inside a mixed split (e.g. fuel inside a food-topped record)
      // is learned under the top category, and the per-row-shop menu
      // attribution then sends it to the wrong shop's menu.
      const splitRows =
        Array.isArray(tx.splits) && tx.splits.length > 0 ? tx.splits : null;
      tx.items.forEach((item) => {
        if (item.name) {
          const unitPrice =
            item.price > 0
              ? item.price
              : item.quantity > 0 && item.amount
              ? Math.round(item.amount / item.quantity)
              : item.amount || 0;
          let itemCat = catId;
          let itemSub = subCatId;
          if (splitRows) {
            const prior = findMatchingItemInfo(
              item.name,
              Array.from(itemMap.values()),
            );
            if (prior?.categoryId) {
              itemCat = prior.categoryId;
              itemSub = prior.subCategoryId;
            }
          }
          recordItem(item.name, unitPrice, txDate, itemCat, itemSub, 'shopping_item');
        }
      });
    }

    // B. Unit Price x Quantity transactions
    if (tx.unitPrice && tx.unitPrice > 0 && tx.note) {
      recordItem(tx.note, tx.unitPrice, txDate, catId, subCatId, 'unit_price');
    }

    // C. Direct Note transactions
    // [v7.5.55 D20] Only an explicit item signal becomes an item —
    // free-text notes ("မိသားစု နေ့လယ်စာ စားသောက်စရိတ်") must not
    // become phantom catalog items.
    if (tx.note && tx.note.trim() && parseNoteAsItem(tx.note.trim())) {
      // If note contains multi-item formula (e.g. "ကြက်သား + ဆီ"), split or record
      const noteStr = tx.note.trim();
      const unitAmount = tx.amount || 0;
      recordItem(noteStr, unitAmount, txDate, catId, subCatId, 'note');
    }
  });

  // 2. Scan categories and subcategories
  categories.forEach((cat) => {
    if (cat.subCategories && cat.subCategories.length > 0) {
      cat.subCategories.forEach((sub) => {
        if (sub.name) {
          recordItem(sub.name, 0, '', cat.id, sub.id, 'subcategory');
        }
      });
    }
  });

  // Convert to array and sort by frequency (descending) then latest date (descending)
  return Array.from(itemMap.values()).sort((a, b) => {
    if (b.frequency !== a.frequency) {
      return b.frequency - a.frequency;
    }
    return (b.latestDate || '').localeCompare(a.latestDate || '');
  });
}

/**
 * [v7.6.44] F1 — may item-name matching auto-switch the entry form's
 * category? The pre-7.6.44 rule allowed switching only when no
 * category was picked yet, or the current one was Food / Other, and
 * never for vehicle categories. The 7.6.44 addition: NEVER when the
 * user explicitly picked a category in this form session
 * (categoryExplicit) — typing ဆီ for cooking oil must not flip a
 * grocery form to the fuel model. Matching itself (prices,
 * suggestions) is unaffected; only the category move is gated.
 * (Placed BEFORE findMatchingItemInfo, not at end-of-file: an
 * end-of-file insertion is not idempotent under the OLD-FIRST
 * patch engine — its find survives verbatim inside its replace.)
 */
export function canAutoSwitchCategory(
  categoryId: string | undefined,
  categoryExplicit: boolean,
): boolean {
  if (categoryExplicit) return false;
  const isVehCat =
    categoryId?.startsWith('cat_vehicle') || categoryId?.startsWith('cat_expense_car');
  if (isVehCat) return false;
  return !categoryId || categoryId === 'cat_food' || categoryId === 'cat_expense_other';
}

/**
 * Searches and finds the best matching item from the unified database items
 */
export function findMatchingItemInfo(
  query: string,
  items: UnifiedItemInfo[]
): UnifiedItemInfo | null {
  if (!query || query.trim().length === 0) return null;
  // [v7.5.53] Normalize the query the same way, so typing "ဆန် ၁ပြည်"
  // finds the "ဆန်" entry and its last price.
  const clean = normalizeItemName(query).key;
  if (!clean) return null;

  // 1. Exact match
  const exact = items.find((it) => it.normalizedName === clean);
  if (exact) return exact;

  // 2. Starts with match
  const startsWith = items.find((it) => it.normalizedName.startsWith(clean));
  if (startsWith) return startsWith;

  // 3. Substring match
  const includes = items.find((it) => it.normalizedName.includes(clean));
  return includes || null;
}
