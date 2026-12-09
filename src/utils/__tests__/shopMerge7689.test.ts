// [v7.6.89] Merge-all planning: one reviewed summary, Q3 gates
// every pair, 3+ groups chain pairwise, and a rescan between
// groups (the rescan itself lives in the component; the pure
// plan + chaining rules are pinned here). Sources are read via
// new URL(..., import.meta.url) with CRLF normalisation: NO path
// comparisons, so no Windows separator risk.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import {
  findDuplicateGroups,
  planMergeAllGroups,
  type MergeableShop,
  type ShopMenuItem,
} from '../shopMerge';
import { SHOP_MERGE_STRINGS } from '../../components/shops/shopMergeStrings';
import { textOf } from '../i18nText';

function menuItem(name: string, price: number, updatedAt: number): ShopMenuItem {
  return { name, price, updatedAt };
}

function shop(partial: Partial<MergeableShop> & { id: string }): MergeableShop {
  return {
    name: 'Test Shop',
    phone: '',
    phones: [],
    city: '',
    addresses: [],
    note: 'pharmacy',
    shopCategory: 'health',
    addedBy: 'adder@example.com',
    addedByUid: 'uid-1',
    createdAt: 1000,
    items: [],
    ...partial,
  } as MergeableShop;
}

describe('planMergeAllGroups', () => {
  it('plans one allowed pair with survivor, dropped and safeguard basis', () => {
    const a = shop({ id: 'a', phones: ['091234'], items: [menuItem('Rice', 100, 10)], createdAt: 1000 });
    const b = shop({ id: 'b', phones: ['091234'], items: [menuItem('Oil', 200, 10)], createdAt: 2000 });
    const plan = planMergeAllGroups(findDuplicateGroups([a, b]));
    expect(plan.mergeable).toHaveLength(1);
    expect(plan.refused).toHaveLength(0);
    const pair = plan.mergeable[0];
    expect(pair.preview.assessment.allowed).toBe(true);
    expect(pair.preview.assessment.basis).toBe('phone');
    expect(pair.preview.update.menu.items.map((i) => i.name).sort()).toEqual(['Oil', 'Rice']);
  });

  it('refuses a pair with neither phone overlap nor township match, with the Q3 reason', () => {
    const a = shop({ id: 'a', phones: ['091111'], township: 'Town A' });
    const b = shop({ id: 'b', phones: ['092222'], township: 'Town B' });
    const plan = planMergeAllGroups(findDuplicateGroups([a, b]));
    expect(plan.mergeable).toHaveLength(0);
    expect(plan.refused).toHaveLength(1);
    expect(plan.refused[0].refusedReason).toBe('no-phone-no-township');
    expect(plan.refused[0].preview.assessment.allowed).toBe(false);
  });

  it('chains a 3-shop group pairwise: no menu item from either pair is lost', () => {
    const a = shop({ id: 'a', phones: ['091234'], items: [menuItem('Rice', 100, 10)], createdAt: 1000 });
    const b = shop({ id: 'b', phones: ['091234'], items: [menuItem('Oil', 200, 10)], createdAt: 2000 });
    const c = shop({ id: 'c', phones: ['091234'], items: [menuItem('Salt', 300, 10)], createdAt: 3000 });
    const plan = planMergeAllGroups(findDuplicateGroups([a, b, c]));
    expect(plan.mergeable).toHaveLength(2);
    expect(plan.refused).toHaveLength(0);
    // The second pair's preview is built from the FIRST pair's
    // merged record: its update already carries Rice + Oil.
    const second = plan.mergeable[1];
    const names = second.preview.update.menu.items.map((i) => i.name).sort();
    expect(names).toEqual(['Oil', 'Rice', 'Salt']);
    // The survivor id chains: pair 2 updates the doc pair 1 kept.
    expect(second.preview.survivor.id).toBe(plan.mergeable[0].preview.survivor.id);
  });

  it('skips a refused middle shop and still pairs the rest against the working record', () => {
    const a = shop({ id: 'a', phones: ['091234'], township: 'Town A', items: [menuItem('Rice', 100, 10)], createdAt: 1000 });
    // b shares the name/type but has no corroboration with a.
    const b = shop({ id: 'b', phones: ['099999'], township: 'Town B', items: [menuItem('Oil', 200, 10)], createdAt: 2000 });
    const d = shop({ id: 'd', phones: ['091234'], township: 'Town A', items: [menuItem('Salt', 300, 10)], createdAt: 3000 });
    const plan = planMergeAllGroups(findDuplicateGroups([a, b, d]));
    expect(plan.mergeable).toHaveLength(1);
    expect(plan.refused).toHaveLength(1);
    expect(plan.refused[0].preview.dropped.id).toBe('b');
    expect(plan.mergeable[0].preview.dropped.id).toBe('d');
  });

  it('returns empty plans for empty and single-shop groups', () => {
    expect(planMergeAllGroups([])).toEqual({ mergeable: [], refused: [] });
    expect(planMergeAllGroups(findDuplicateGroups([shop({ id: 'a' })]))).toEqual({ mergeable: [], refused: [] });
  });

  it('keeps group order and pair order within groups', () => {
    const g1a = shop({ id: 'g1a', name: 'Alpha Shop', phones: ['091234'], createdAt: 1000 });
    const g1b = shop({ id: 'g1b', name: 'Alpha Shop', phones: ['091234'], createdAt: 2000 });
    const g2a = shop({ id: 'g2a', name: 'Beta Shop', phones: ['091234'], createdAt: 1000 });
    const g2b = shop({ id: 'g2b', name: 'Beta Shop', phones: ['091234'], createdAt: 2000 });
    const plan = planMergeAllGroups(findDuplicateGroups([g2a, g1a, g2b, g1b]));
    expect(plan.mergeable.map((p) => p.groupName)).toEqual(['Alpha Shop', 'Beta Shop']);
  });
});

describe('merge-all strings (v7.6.89)', () => {
  it('every new merge-all key is filed in all four languages, never the English fallback', () => {
    const keys = [
      'mergeAllBtn',
      'mergeAllSummaryTitle',
      'mergeAllToMerge',
      'mergeAllRefused',
      'mergeAllConfirmBtn',
      'mergeAllConfirmPrefix',
      'mergeAllWorking',
      'mergeAllDone',
      'mergeAllFailed',
      'mergeAllRefusedReason',
      'mergedCountLabel',
      'failedCountLabel',
      'refusedCountLabel',
    ];
    for (const key of keys) {
      const d = SHOP_MERGE_STRINGS[key];
      expect(d, key).toBeTruthy();
      expect(d.my.trim()).toBeTruthy();
      expect(d.en.trim()).toBeTruthy();
      expect(d.th.trim()).toBeTruthy();
      expect(d.zh.trim()).toBeTruthy();
      expect(d.th).not.toBe(d.en);
      expect(d.zh).not.toBe(d.en);
    }
    expect(textOf(SHOP_MERGE_STRINGS.mergeAllBtn, 'my')).toBe('အားလုံး ပေါင်းမည်');
  });
});

describe('merge-all component pins (v7.6.89)', () => {
  it('the action is gated on a mergeable pair, shows one summary, and re-scans between groups', () => {
    const src = readFileSync(
      new URL('../../components/shops/ShopDuplicateMerge.tsx', import.meta.url),
      'utf8',
    ).replace(/\r\n/g, '\n');
    expect(src).toContain('data-merge-all-open');
    expect(src).toContain('data-merge-all-summary');
    expect(src).toContain('data-merge-all-confirm');
    expect(src).toContain('mergeAllPlan.mergeable.length === 0');
    expect(src).toContain('planMergeAllGroups');
    expect(src).toContain('fetchPublicShops');
    // Rescan + re-plan inside the group loop, before executing.
    expect(src).toContain('findDuplicateGroups(freshShops)');
    expect(src).toContain('planMergeAllGroups([freshGroup])');
    // The per-pair executor is reused unchanged.
    expect(src).toContain('executeShopMerge');
    // Scan stays on-demand: no auto-scan effect.
    expect(src).not.toContain('useEffect');
  });

  it('the merge-all result is set AFTER the trailing rescan (runScan clears it)', () => {
    const src = readFileSync(
      new URL('../../components/shops/ShopDuplicateMerge.tsx', import.meta.url),
      'utf8',
    ).replace(/\r\n/g, '\n');
    const runAll = src.slice(src.indexOf('const runMergeAll'));
    const scanAt = runAll.indexOf('await runScan();');
    const resultAt = runAll.indexOf('setMergeAllResult({ merged, refused, failed, mergedPairs, refusedPairs });');
    expect(scanAt).toBeGreaterThan(0);
    expect(resultAt).toBeGreaterThan(scanAt);
  });
});
