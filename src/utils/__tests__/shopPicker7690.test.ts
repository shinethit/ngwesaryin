// [v7.6.90] Shop-picker clarity pins: folded tiers, datalist
// ordering, duplicate-rule folding, cross-tab / snapshot /
// 50-cap source wiring, and the similar tier (display only).
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import {
  findFoldedNameDuplicate,
  foldedShopNameTier,
  isDuplicateShopName,
  rankShopMatches,
  shopDatalistSuggestions,
} from '../shopSave';
import { normalizeShopName } from '../shopDetailsReminders';
import { SHOP_PICKER_STRINGS } from '../../components/shops/shopPickerStrings';
import { textOf } from '../i18nText';

// [v7.6.90] Windows path safety: every path comparison in this
// file normalises separators first, so a backslash path and a
// slash path compare equal on Windows and Linux alike.
function normalizeTestPath(p: string): string {
  return p.replace(/\\/g, '/');
}

function shop(name: string, id = name): { id: string; name: string } {
  return { id, name };
}

describe('normalizeShopName folding (the duplicate rule)', () => {
  it('folds Myanmar digits, case and whitespace runs', () => {
    expect(normalizeShopName('၁၂၃')).toBe('123');
    expect(normalizeShopName('  Tun   Tun  Battery ')).toBe('tun tun battery');
    expect(normalizeShopName('BATTERY')).toBe('battery');
  });
});

describe('foldedShopNameTier (exact / substring / similar)', () => {
  it('exact ignores whitespace runs and digit script', () => {
    expect(foldedShopNameTier('Tun  Tun Battery', 'tun tun  battery')?.tier).toBe('exact');
    expect(foldedShopNameTier('Shop ၁၂၃', 'shop 123')?.tier).toBe('exact');
  });
  it('substring is a folded name containing the query', () => {
    expect(foldedShopNameTier('Golden Battery Shop', 'battery')?.tier).toBe('substring');
    // 'battery' is a query token matching the name token, so the
    // token rule fires even though the full query is longer.
    expect(foldedShopNameTier('Battery', 'battery shop')?.tier).toBe('similar');
  });
  it('similar covers word-order swaps', () => {
    expect(foldedShopNameTier('Battery Tun Tun', 'Tun Tun Battery')?.tier).toBe('similar');
  });
  it('similar covers partial names (query token inside a name token)', () => {
    // A single-token partial is a contiguous substring of the name,
    // so the substring tier wins; the similar tier fires when the
    // full query is NOT a contiguous substring.
    expect(foldedShopNameTier('Battery Shop', 'batter')?.tier).toBe('substring');
    expect(foldedShopNameTier('Battery Shop', 'batter tun')?.tier).toBe('similar');
  });
  it('spacing variants are the same shop (v7.7.75: exact, was similar)', () => {
    // Identity is space-insensitive now, so a spacing variant can
    // never suggest or create a second shop.
    expect(foldedShopNameTier('Tun Tun Battery', 'tuntun battery')?.tier).toBe('exact');
  });
  it('the >=3 length floor blocks short query tokens inside longer name tokens', () => {
    // 'ab' sits inside the name token 'abc', but the query is not a
    // contiguous substring of the name, and the >=3 floor blocks
    // the token rule for the 2-char token; 'zz' matches nothing.
    expect(foldedShopNameTier('Abc Shop', 'ab zz')).toBeNull();
  });
  it('a single-character typo inside a token is NOT covered', () => {
    expect(foldedShopNameTier('Battery Shop', 'batery')).toBeNull();
    // The token rule is per-token: a typo'd token matches nothing,
    // but an intact token ('shop') still matches on its own.
    expect(foldedShopNameTier('Battery Shop', 'battry shop')?.tier).toBe('similar');
  });
});

describe('rankShopMatches tier order', () => {
  it('never interleaves tiers and never duplicates a shop', () => {
    const shops = [shop('Battery'), shop('Battery Shop'), shop('Tun Tun Battery Shop'), shop('Pharmacy')];
    const r = rankShopMatches(shops, 'battery tun');
    const all = [...r.exact, ...r.substring, ...r.similar];
    expect(new Set(all.map((s) => s.id)).size).toBe(all.length);
    expect(r.exact).toHaveLength(0);
    expect(r.substring).toHaveLength(0);
    expect(r.similar.map((s) => s.name)).toEqual(['Tun Tun Battery Shop', 'Battery', 'Battery Shop']);
  });
  it('exact beats substring beats similar', () => {
    const shops = [shop('Tun Battery'), shop('Battery Tun'), shop('Battery Tun Shop')];
    const r = rankShopMatches(shops, 'battery tun');
    expect(r.exact.map((s) => s.name)).toEqual(['Battery Tun']);
    expect(r.substring.map((s) => s.name)).toEqual(['Battery Tun Shop']);
    expect(r.similar.map((s) => s.name)).toEqual(['Tun Battery']);
  });
});

describe('shopDatalistSuggestions', () => {
  it('blank query keeps first-5 + first-5', () => {
    const priv = Array.from({ length: 7 }, (_, i) => shop(`P${i}`));
    const pub = Array.from({ length: 7 }, (_, i) => shop(`Q${i}`));
    expect(shopDatalistSuggestions(priv, pub, '  ').map((s) => s.name)).toEqual([
      'P0', 'P1', 'P2', 'P3', 'P4', 'Q0', 'Q1', 'Q2', 'Q3', 'Q4',
    ]);
  });
  it('an exact match is always included past the 5-cap', () => {
    const priv = [shop('Battery'), ...Array.from({ length: 6 }, (_, i) => shop(`Battery Shop ${i}`))];
    const out = shopDatalistSuggestions(priv, [], 'battery');
    expect(out[0].name).toBe('Battery');
    expect(out).toHaveLength(6);
  });
  it('similar matches only fill remaining slots after substring', () => {
    const priv = [shop('Battery A'), shop('Battery B'), shop('Tun Battery'), shop('Battery')];
    const out = shopDatalistSuggestions(priv, [], 'battery tun');
    expect(out.map((s) => s.name)).toEqual(['Tun Battery', 'Battery', 'Battery A', 'Battery B']);
  });
  it('public copies of a private shop never repeat', () => {
    const priv = [shop('Battery Shop', 'p1')];
    const pub = [shop('battery  shop', 'q1'), shop('Battery Depot', 'q2')];
    const out = shopDatalistSuggestions(priv, pub, 'battery');
    expect(out.map((s) => s.id)).toEqual(['p1', 'q2']);
  });
});

describe('duplicate rule folding (isDuplicateShopName / findFoldedNameDuplicate)', () => {
  const existing = [shop('Tun Tun Battery', '1'), shop('Golden Pharmacy', '2')] as any;
  it('folded-equal names are duplicates across both lists', () => {
    expect(isDuplicateShopName('  tun   tun battery ', [existing, []])).toBe(true);
    expect(isDuplicateShopName('Tun Tun Battery ၁', [existing, []])).toBe(false);
  });
  it('similar-but-not-equal is NOT a duplicate (stays "new")', () => {
    expect(isDuplicateShopName('Tun Battery', [existing, []])).toBe(false);
    expect(findFoldedNameDuplicate(existing, 'Tun Battery')).toBeUndefined();
  });
  it('findFoldedNameDuplicate excludes the record being edited', () => {
    expect(findFoldedNameDuplicate(existing, 'tun tun battery', '1')).toBeUndefined();
    expect(findFoldedNameDuplicate(existing, 'tun tun battery', '9')?.id).toBe('1');
  });
});

describe('shop picker strings', () => {
  it('every key has real my/en/th/zh (th/zh are not the English fallback)', () => {
    for (const [key, d] of Object.entries(SHOP_PICKER_STRINGS)) {
      expect(d.my.trim(), key).not.toBe('');
      expect(d.en.trim(), key).not.toBe('');
      expect(d.th.trim(), key).not.toBe('');
      expect(d.zh.trim(), key).not.toBe('');
      expect(d.th, key).not.toBe(d.en);
      expect(d.zh, key).not.toBe(d.en);
    }
  });
  it('textOf resolves the th/zh labels', () => {
    expect(textOf(SHOP_PICKER_STRINGS.similarShopsTitle, 'th')).toBe('ร้านค้าที่คล้ายกัน');
    expect(textOf(SHOP_PICKER_STRINGS.similarShopsTitle, 'zh')).toBe('类似商店');
    expect(textOf(SHOP_PICKER_STRINGS.openExistingShop, 'my')).toBe('ရှိနေသော ဆိုင်ကို ဖွင့်မည်');
  });
});

describe('shop picker source wiring (v7.6.90)', () => {
  const src = (rel: string) =>
    readFileSync(new URL(normalizeTestPath(rel), import.meta.url), 'utf8').replace(/\r\n/g, '\n');
  it('TransactionModal uses the shared folded datalist + duplicate check', () => {
    const tm = src('../../components/TransactionModal.tsx');
    expect(tm).toContain('shopDatalistSuggestions(shops, publicShops, shopInput)');
    expect(tm).toContain('isDuplicateShopName(shopName, [shops, publicShops])');
  });
  it('ShopsView gates the deep link on the snapshot and converts prefill to EDIT', () => {
    const sv = src('../../components/ShopsView.tsx');
    expect(sv).toContain('if (loadingPublic) return;');
    expect(sv).toContain("startsWith('__prefill_')");
    expect(sv).toContain('crossTabMatches');
    expect(sv).toContain('data-testid="cross-tab-matches"');
    expect(sv).toContain('data-testid="similar-shops"');
    expect(sv).toContain("setVisibleCount(searchMode === 'shop' && searchQuery.trim() ? 50 : SHOPS_BATCH_SIZE)");
    expect(sv).toContain('onOpenExistingShop={handleOpenExistingShop}');
  });
  it('ShopModal checks the folded name and offers to open the existing shop', () => {
    const sm = src('../../components/shops/ShopModal.tsx');
    expect(sm).toContain('findFoldedNameDuplicate(existingShops, testName, currentId)');
    expect(sm).toContain('data-testid="open-existing-shop"');
  });
  it('Windows backslash paths normalise to slash paths', () => {
    expect(normalizeTestPath('src\\utils\\__tests__\\x.test.ts')).toBe('src/utils/__tests__/x.test.ts');
    expect(normalizeTestPath('a/b/c.ts')).toBe('a/b/c.ts');
  });
});
