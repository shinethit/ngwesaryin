// [v7.8.0] No scrollbar on a menu that fits. User screenshot:
// Hero + menu showed all 5 items AND a vertical scrollbar.
// Root cause: AnchoredPopover always applied maxHeight = natural
// height + overflow-y:auto; border-box sizing made clientHeight
// 2px less than scrollHeight (252 vs 250 in the harness), so
// Windows drew a bar beside fully-visible items. Fix: cap +
// overflow only when the viewport truly constrains the popover
// (scrollable), and hide the bar itself in that case.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { computePopoverPlacement } from '../popoverClamp';

const read = (rel: string) => readFileSync(new URL(rel, import.meta.url), 'utf8');
const normalizeTestPath = (p: string) => p.replace(/\\/g, '/');

describe('v7.8.0 popover scrollable only when truly constrained', () => {
  const base = { popoverWidth: 192, popoverHeight: 254, viewportWidth: 1280, viewportHeight: 900 };

  it('windows backslash paths normalise before comparison', () => {
    expect(normalizeTestPath('src\\components\\AnchoredPopover.tsx')).toBe(
      'src/components/AnchoredPopover.tsx',
    );
  });

  it('Hero + menu that fits below is NOT scrollable', () => {
    const p = computePopoverPlacement({
      ...base,
      anchor: { top: 349, bottom: 405, left: 777, right: 833 },
    });
    expect(p.placement).toBe('below');
    expect(p.scrollable).toBe(false);
  });

  it('exact fit (height == available) is NOT scrollable', () => {
    // spaceBelow = 900 - 8 - (630 + 8) = 254 == height
    const p = computePopoverPlacement({
      ...base,
      anchor: { top: 574, bottom: 630, left: 777, right: 833 },
    });
    expect(p.scrollable).toBe(false);
  });

  it('sub-pixel overflow within 1px epsilon is NOT scrollable', () => {
    const p = computePopoverPlacement({
      ...base,
      popoverHeight: 254.5,
      anchor: { top: 574, bottom: 630, left: 777, right: 833 },
    });
    expect(p.scrollable).toBe(false);
  });

  it('short viewport (neither side fits) IS scrollable and capped', () => {
    const p = computePopoverPlacement({
      ...base,
      viewportWidth: 800,
      viewportHeight: 340,
      anchor: { top: 150, bottom: 206, left: 705, right: 761 },
    });
    expect(p.scrollable).toBe(true);
    expect(p.maxHeight).toBeLessThan(254);
    expect(p.top).toBeGreaterThanOrEqual(8);
    expect(p.top + p.maxHeight).toBeLessThanOrEqual(340 - 8 + 1);
  });

  it('flipped-above menu that fits above is NOT scrollable', () => {
    const p = computePopoverPlacement({
      ...base,
      anchor: { top: 800, bottom: 856, left: 777, right: 833 },
    });
    expect(p.placement).toBe('above');
    expect(p.scrollable).toBe(false);
  });
});

describe('v7.8.0 shell applies cap/overflow only when scrollable', () => {
  const shell = read('../../components/AnchoredPopover.tsx');
  const css = read('../../index.css');

  it('maxHeight and overflowY are conditional on scrollable', () => {
    expect(shell).toContain('maxHeight: pos?.scrollable ? pos.maxHeight : undefined');
    expect(shell).toContain("overflowY: pos?.scrollable ? 'auto' : 'visible'");
    expect(shell).toContain("overflowX: 'hidden'");
    expect(shell).not.toContain("overflowY: 'auto',\n        zIndex");
  });

  it('natural height measurement includes borders', () => {
    expect(shell).toContain('Math.max(pop.scrollHeight, pop.offsetHeight)');
  });

  it('scrollbar track is hidden when scrolling is needed', () => {
    expect(shell).toContain('anchored-popover-scroll');
    expect(css).toContain('.anchored-popover-scroll');
    expect(css).toContain('scrollbar-width: none');
    expect(css).toContain('.anchored-popover-scroll::-webkit-scrollbar');
  });

  it('wallet list inside its popover uses the hidden-bar class', () => {
    const wallet = read('../../components/MultiWalletSelector.tsx');
    expect(wallet).toContain('anchored-popover-scroll');
    expect(wallet).not.toContain('custom-scrollbar');
  });

  it('every anchored surface still renders through the shell', () => {
    for (const rel of [
      '../../components/DesktopQuickAdd.tsx',
      '../../components/Dashboard.tsx',
      '../../components/MultiWalletSelector.tsx',
      '../../components/Navbar.tsx',
      '../../components/SyncStatusDrawer.tsx',
    ]) {
      expect(read(rel)).toContain('<AnchoredPopover');
    }
  });
});
