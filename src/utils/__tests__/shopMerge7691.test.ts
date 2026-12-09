// [v7.6.91] Merge-all explanation pins: the pre-scan hint (F1),
// the honest 0-groups wording with the same-name ungrouped count
// (F2), the scan-error retry line (F3), and regression pins that
// the explained post-scan states and the disabled-until-mergeable
// rule are unchanged. Grouping itself is NOT changed here.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import {
  countSameNameUngroupedShops,
  findDuplicateGroups,
  type MergeableShop,
} from '../shopMerge';
import { SHOP_MERGE_STRINGS } from '../../components/shops/shopMergeStrings';
import { textOf } from '../i18nText';

function normalizeTestPath(p: string): string {
  return p.replace(/\\/g, '/');
}
function src(rel: string): string {
  return readFileSync(new URL(normalizeTestPath(rel), import.meta.url), 'utf8').replace(/\r\n/g, '\n');
}

function makeShop(partial: Partial<MergeableShop> & { id: string }): MergeableShop {
  return {
    name: 'Test Shop',
    phone: '',
    phones: [],
    city: '',
    addresses: [],
    note: 'pharmacy',
    shopCategory: 'health',
    customCategory: '',
    addedBy: 'adder@example.com',
    addedByUid: 'uid-1',
    createdAt: 1000,
    items: [],
    ...partial,
  } as MergeableShop;
}

describe('v7.6.91 merge-all explanation strings', () => {
  it('scanFirstHint / noneSameType / noneSameTypeWithSameName / scanFailedRetry exist in all four languages, th/zh real', () => {
    for (const key of ['scanFirstHint', 'noneSameType', 'noneSameTypeWithSameName', 'scanFailedRetry']) {
      const d = SHOP_MERGE_STRINGS[key];
      expect(d, key).toBeDefined();
      expect(d.my.length, key).toBeGreaterThan(0);
      expect(d.en.length, key).toBeGreaterThan(0);
      expect(d.th, key).not.toBe(d.en);
      expect(d.zh, key).not.toBe(d.en);
    }
    expect(SHOP_MERGE_STRINGS.noneSameTypeWithSameName.my).toContain('{0}');
    expect(SHOP_MERGE_STRINGS.noneSameTypeWithSameName.en).toContain('{0}');
    expect(SHOP_MERGE_STRINGS.noneSameTypeWithSameName.th).toContain('{0}');
    expect(SHOP_MERGE_STRINGS.noneSameTypeWithSameName.zh).toContain('{0}');
    expect(SHOP_MERGE_STRINGS.noneSameType.my).not.toContain('{0}');
  });
  it('pre-scan hint names the Scan action and the disabled-until-mergeable rule, MY + EN', () => {
    expect(textOf(SHOP_MERGE_STRINGS.scanFirstHint, 'my')).toContain('ထပ်နေသော ဆိုင်များ ရှာမည်');
    expect(textOf(SHOP_MERGE_STRINGS.scanFirstHint, 'my')).toContain('မရှာရသေးပါ');
    expect(textOf(SHOP_MERGE_STRINGS.scanFirstHint, 'en')).toContain('Find duplicate shops');
    expect(textOf(SHOP_MERGE_STRINGS.scanFirstHint, 'en')).toContain('not been searched yet');
    expect(textOf(SHOP_MERGE_STRINGS.scanFirstHint, 'en')).toContain('Merge all');
  });
  it('0-groups wording never claims no duplicates were found', () => {
    expect(textOf(SHOP_MERGE_STRINGS.noneSameType, 'my')).toContain('နာမည်တူ + အမျိုးအစားတူ');
    expect(textOf(SHOP_MERGE_STRINGS.noneSameType, 'my')).not.toBe(
      textOf(SHOP_MERGE_STRINGS.none, 'my'),
    );
    expect(textOf(SHOP_MERGE_STRINGS.noneSameType, 'en')).toContain('same-name, same-type');
    expect(textOf(SHOP_MERGE_STRINGS.noneSameType, 'en')).not.toContain('No duplicate shops found');
    const withCount = textOf(SHOP_MERGE_STRINGS.noneSameTypeWithSameName, 'en').split('{0}').join('2');
    expect(withCount).toContain('2 same-name shops');
    expect(withCount).toContain('types differ');
  });
  it('scan-error line reuses the load-failure wording and names the retry', () => {
    expect(textOf(SHOP_MERGE_STRINGS.scanFailedRetry, 'my')).toContain('ဆိုင်များ ဆွဲယူ၍ မရပါ');
    expect(textOf(SHOP_MERGE_STRINGS.scanFailedRetry, 'my')).toContain('ထပ်နှိပ်ပြီး ပြန်ရှာပါ');
    expect(textOf(SHOP_MERGE_STRINGS.scanFailedRetry, 'en')).toContain('Could not load shops');
    expect(textOf(SHOP_MERGE_STRINGS.scanFailedRetry, 'en')).toContain('again to retry');
  });
});

describe('countSameNameUngroupedShops (v7.6.91, pure count — grouping unchanged)', () => {
  it('counts 2 for the type-mismatch shape (typed vs untyped, same name/phone/township)', () => {
    const a = makeShop({ id: 'a', name: 'Moe Hein', note: 'workshop', shopCategory: '', phones: ['09111'], township: 'တောင်ကြီး' });
    const b = makeShop({ id: 'b', name: 'Moe Hein', note: '', shopCategory: '', phones: ['09111'], township: 'တောင်ကြီး' });
    expect(findDuplicateGroups([a, b])).toHaveLength(0);
    expect(countSameNameUngroupedShops([a, b])).toBe(2);
  });
  it('counts 2 for the custom-label shape (label present vs absent)', () => {
    const a = makeShop({ id: 'a', name: 'Cherry', note: 'other', shopCategory: 'other', customCategory: 'Gold Shop' });
    const b = makeShop({ id: 'b', name: 'Cherry', note: 'other', shopCategory: 'other', customCategory: '' });
    expect(findDuplicateGroups([a, b])).toHaveLength(0);
    expect(countSameNameUngroupedShops([a, b])).toBe(2);
  });
  it('counts 0 for the suffix shape: folded names differ, so no same-name pair exists', () => {
    const a = makeShop({ id: 'a', name: 'ချယ်ရီဆေးဆိုင်' });
    const b = makeShop({ id: 'b', name: 'ချယ်ရီဆေးဆိုင် (၂)' });
    expect(findDuplicateGroups([a, b])).toHaveLength(0);
    expect(countSameNameUngroupedShops([a, b])).toBe(0);
  });
  it('counts 0 when the same-name pair IS grouped, and 0 for empty / singleton / nameless loads', () => {
    const a = makeShop({ id: 'a', name: 'Cherry' });
    const b = makeShop({ id: 'b', name: 'Cherry' });
    expect(findDuplicateGroups([a, b])).toHaveLength(1);
    expect(countSameNameUngroupedShops([a, b])).toBe(0);
    expect(countSameNameUngroupedShops([])).toBe(0);
    expect(countSameNameUngroupedShops([makeShop({ id: 's', name: 'Solo' })])).toBe(0);
    expect(countSameNameUngroupedShops([
      makeShop({ id: 'n1', name: '' }),
      makeShop({ id: 'n2', name: '   ' }),
    ])).toBe(0);
  });
  it('counts only the ungrouped shop in a mixed 3-shop load (2 grouped + 1 different type)', () => {
    const a = makeShop({ id: 'a', name: 'Cherry' });
    const b = makeShop({ id: 'b', name: 'Cherry' });
    const c = makeShop({ id: 'c', name: 'Cherry', note: 'workshop', shopCategory: '' });
    expect(findDuplicateGroups([a, b, c])).toHaveLength(1);
    expect(countSameNameUngroupedShops([a, b, c])).toBe(1);
  });
  it('folding applies: Myanmar-digit / case variants of one name still count as same-name when ungrouped', () => {
    const a = makeShop({ id: 'a', name: 'Shop ၃', note: 'workshop', shopCategory: '' });
    const b = makeShop({ id: 'b', name: 'shop 3', note: '', shopCategory: '' });
    expect(findDuplicateGroups([a, b])).toHaveLength(0);
    expect(countSameNameUngroupedShops([a, b])).toBe(2);
  });
});

describe('ShopDuplicateMerge reason wiring (v7.6.91)', () => {
  const dm = src('../../components/shops/ShopDuplicateMerge.tsx');
  it('one reason slot covers pre-scan, scan-error, 0-groups and refused states; suppressed only while scanning', () => {
    expect(dm).toContain('data-merge-all-zero-reason');
    expect(dm).toContain('mergeAllPlan.mergeable.length === 0 && !scanning');
    expect(dm).toContain("t('scanFirstHint')");
    expect(dm).toContain("t('scanFailedRetry')");
    expect(dm).toContain('zeroGroupsText');
    expect(dm).toContain("t('mergeAllNoMergeable')");
    expect(dm).toContain('scannedTotal === null');
  });
  it('the blanket "no duplicates found" claim is gone from the merge card', () => {
    expect(dm).not.toContain("t('none')");
    expect(dm).toContain("t('noneSameType')");
    expect(dm).toContain("t('noneSameTypeWithSameName')");
  });
  it('the scan counts same-name ungrouped shops from the loaded array and clears the count on error', () => {
    expect(dm).toContain('countSameNameUngroupedShops');
    expect(dm).toContain('setSameNameUngroupedCount(countSameNameUngroupedShops(shops))');
    expect(dm).toContain('setSameNameUngroupedCount(0)');
  });
  it('regression: button stays disabled until a scan finds a mergeable pair; no auto-scan', () => {
    expect(dm).toContain("disabled={scanning || merging || mergingAll || mergeAllPlan.mergeable.length === 0}");
    expect(dm).not.toContain('useEffect');
    expect(dm).toContain("onClick={runScan}");
  });
  it('Windows backslash paths normalise to slash paths', () => {
    expect(normalizeTestPath('src\\components\\shops\\x.tsx')).toBe('src/components/shops/x.tsx');
  });
});
