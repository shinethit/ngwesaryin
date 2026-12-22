// [v7.7.99] Anchored popovers portal + clamp/flip; shop form has
// ONE subcategory control. Regression pins for both user reports:
// the Hero + menu\'s last item painted under the budget bars, and
// the shop form showing ကဏ္ဍခွဲ twice.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { computePopoverPlacement } from '../popoverClamp';

const read = (rel: string) => readFileSync(new URL(rel, import.meta.url), 'utf8');
const normalizeTestPath = (p: string) => p.replace(/\\/g, '/');

describe('v7.7.99 popover clamp/flip math', () => {
  const base = { popoverWidth: 192, popoverHeight: 240, viewportWidth: 1280, viewportHeight: 800 };

  it('windows backslash paths normalise before comparison', () => {
    expect(normalizeTestPath('src\\components\\AnchoredPopover.tsx')).toBe(
      'src/components/AnchoredPopover.tsx',
    );
  });

  it('fits below the anchor when there is room (Hero + case)', () => {
    const p = computePopoverPlacement({
      ...base,
      anchor: { top: 120, bottom: 176, left: 1100, right: 1156 },
    });
    expect(p.placement).toBe('below');
    expect(p.top).toBe(184);
    expect(p.left).toBe(1156 - 192);
    expect(p.maxHeight).toBe(240);
  });

  it('flips above when below is too small and above is roomier', () => {
    const p = computePopoverPlacement({
      ...base,
      anchor: { top: 640, bottom: 696, left: 1100, right: 1156 },
    });
    expect(p.placement).toBe('above');
    expect(p.top).toBe(640 - 8 - 240);
    expect(p.top).toBeGreaterThanOrEqual(8);
  });

  it('clamps left/right inside the viewport with margin', () => {
    const right = computePopoverPlacement({
      ...base,
      viewportWidth: 360,
      anchor: { top: 100, bottom: 144, left: 316, right: 352 },
    });
    expect(right.left + 192).toBeLessThanOrEqual(360 - 8);
    const left = computePopoverPlacement({
      ...base,
      viewportWidth: 360,
      align: 'left',
      anchor: { top: 100, bottom: 144, left: 300, right: 340 },
    });
    expect(left.left + 192).toBeLessThanOrEqual(360 - 8);
    expect(left.left).toBeGreaterThanOrEqual(8);
  });

  it('caps height to the larger side instead of clipping items', () => {
    const p = computePopoverPlacement({
      ...base,
      popoverHeight: 900,
      anchor: { top: 300, bottom: 356, left: 100, right: 156 },
    });
    expect(p.maxHeight).toBeLessThanOrEqual(800 - 16);
    expect(p.top).toBeGreaterThanOrEqual(8);
    expect(p.top + p.maxHeight).toBeLessThanOrEqual(800 - 8);
  });

  it('anchor partially off-screen still lands inside the viewport', () => {
    const p = computePopoverPlacement({
      ...base,
      anchor: { top: -40, bottom: 16, left: 1100, right: 1156 },
    });
    expect(p.top).toBeGreaterThanOrEqual(8);
    expect(p.top + p.maxHeight).toBeLessThanOrEqual(800 - 8);
  });
});

describe('v7.7.99 every anchored popup uses the portal shell', () => {
  const shell = read('../../components/AnchoredPopover.tsx');
  const surfaces: Array<[string, string]> = [
    ['DesktopQuickAdd (Hero + Records +)', read('../../components/DesktopQuickAdd.tsx')],
    ['Dashboard hero period dropdown', read('../../components/Dashboard.tsx')],
    ['MultiWalletSelector popover', read('../../components/MultiWalletSelector.tsx')],
    ['Navbar logo picker', read('../../components/Navbar.tsx')],
    ['SyncStatusDrawer advanced popup', read('../../components/SyncStatusDrawer.tsx')],
  ];

  it('shell portals to body, fixed, clamped, above bars below modals', () => {
    expect(shell).toContain('createPortal(');
    expect(shell).toContain('document.body');
    expect(shell).toContain("position: 'fixed'");
    expect(shell).toContain('computePopoverPlacement');
    expect(shell).toContain('zIndex: 90');
    expect(shell).toContain("e.key === 'Escape'");
  });

  it.each(surfaces)('%s renders through AnchoredPopover, never absolute top-full', (_name, src) => {
    expect(src).toContain('<AnchoredPopover');
    expect(src).not.toMatch(/absolute[^"]*(top-full|bottom-full)/);
  });
});

describe('v7.7.99 shop form: one subcategory control', () => {
  const shop = read('../../components/shops/ShopModal.tsx');

  it('the duplicate free-text subcategory field is gone from the form', () => {
    expect(shop).not.toContain("pick('ကဏ္ဍခွဲ (ဥပမာ - bank, atm)'");
    expect(shop).not.toContain('onChange={(e) => setFormSubCategory(e.target.value)}');
    // Exactly one subcategory label remains (the Step 2 chips).
    expect(shop.match(/pick\('ကဏ္ဍခွဲ \*'/g)).toHaveLength(1);
  });

  it('stored subCategory still round-trips untouched on edit', () => {
    expect(shop).toContain('setFormSubCategory(editingShop.subCategory || \'\')');
    expect(shop).toContain('subCategory: formSubCategory.trim()');
  });

  it('custom subcategory chip flow is unchanged', () => {
    expect(shop).toContain("setFormSubType('custom')");
    expect(shop).toContain('data-testid="shop-custom-subtype"');
    expect(shop).toContain("formSubType === 'custom' ? formCustomSubType.trim() || 'other' : formSubType");
  });
});
