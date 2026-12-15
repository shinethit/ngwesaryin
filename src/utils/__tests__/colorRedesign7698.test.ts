// [v7.6.98] Colour redesign pins: the violet scale, the chart
// palette, the tile remaps, the bar colours, and the brand surfaces.
// Sources are read via new URL(..., import.meta.url); the only path
// handling is normalizeTestPath, pinned against a Windows backslash
// path below (the backslash case is the Windows rule).
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { getCategoryTileColor } from '../../utils/categoryTileColor';

function normalizeTestPath(p: string): string {
  return p.replace(/\\/g, '/');
}
function src(rel: string): string {
  return readFileSync(new URL(normalizeTestPath(rel), import.meta.url), 'utf8').replace(/\r\n/g, '\n');
}

const CSS = src('../../index.css');
const APP = src('../../App.tsx');
const NAVBAR = src('../../components/Navbar.tsx');
const INDEX_HTML = src('../../../index.html');
const MANIFEST = JSON.parse(src('../../../public/manifest.webmanifest'));
const STATEMENT = src('../../components/StatementPrintView.tsx');
const TILE = src('../../utils/categoryTileColor.ts');

describe('violet scale (v7.7.0)', () => {
  it('defines the 11-step CIELCh scale with the anchor pinned exactly at 600', () => {
    for (const [step, hex] of [
      ['50', '#FAF0FE'], ['100', '#F6E1FF'], ['200', '#EDC7FF'], ['300', '#E0A5FF'],
      ['400', '#CC81F6'], ['500', '#B25EE3'], ['600', '#8806CE'], ['700', '#6D00A8'],
      ['800', '#530081'], ['900', '#3A005D'], ['950', '#230039'],
    ] as const) {
      expect(CSS).toContain(`--color-violet-${step}: ${hex};`);
    }
    expect(CSS).toContain('--color-violet-600: #8806CE;');
  });
  it('no indigo or purple class tokens remain in src (comments and artwork excepted)', () => {
    for (const rel of [
      '../../App.tsx', '../../components/Navbar.tsx', '../../components/Dashboard.tsx',
      '../../components/TransactionsView.tsx', '../../components/AdminPanel.tsx',
      '../../utils/financialHealth.ts', '../../components/TransactionModal.tsx',
    ]) {
      const body = src(rel);
      expect(body, rel).not.toMatch(/(bg|text|border|ring|from|via|to|shadow|accent)-indigo-\d/);
      expect(body, rel).not.toMatch(/(bg|text|border|ring|from|via|to|shadow|accent)-purple-\d/);
    }
  });
  it('the protected balance-card ground keeps its stock indigo colours as hexes', () => {
    const tx = src('../../components/TransactionsView.tsx');
    expect(tx).toContain('bg-gradient-to-br from-[#1E1B4B] to-[#312E81]');
    expect(tx).not.toContain('from-indigo-950 to-indigo-900');
  });
});

describe('chart palette and tile remaps (v7.7.0)', () => {
  it('CHART_SEGMENT_COLORS carries the 12-slot palette in canonical order', () => {
    for (const hex of ['#8806CE', '#047857', '#C2410C', '#0369A1', '#BE185D', '#4D7C0F',
      '#0F766E', '#B91C1C', '#B45309', '#1D4ED8', '#0E7490', '#57534E']) {
      expect(STATEMENT).toContain(`'${hex}'`);
    }
    expect(STATEMENT).toContain('const chartSegmentColor = (idx: number): string =>');
    expect(STATEMENT).toContain('const color = chartSegmentColor(chartColorIdx);');
  });
  it('only the two ordered tile remaps change; the other 15 tiles are untouched', () => {
    expect(getCategoryTileColor({ id: 'cat_utilities', color: '#8B5CF6' }, false)).toBe('#B25EE3');
    expect(getCategoryTileColor({ id: 'cat_entertainment', color: '#4F46E5' }, false)).toBe('#8806CE');
    expect(getCategoryTileColor({ id: 'cat_salary', color: '#10B981' }, true)).toBe('#10B981');
    expect(getCategoryTileColor({ id: 'cat_reconcile', color: '#64748B' }, false)).toBe('#64748B');
    expect(getCategoryTileColor({ id: 'cat_food', color: '#EF4444' }, false)).toBe('#EF4444');
    expect(TILE).toContain("cat_utilities: '#B25EE3'");
    expect(TILE).toContain("cat_entertainment: '#8806CE'");
  });
  it('Octane-97 uses the new violet-500; other fuel colours are untouched', () => {
    const fuel = src('../../components/vehicles/FuelPriceChart.tsx');
    expect(fuel).toContain("'Octane 97': '#B25EE3'");
    expect(fuel).toContain("'Octane 92': '#f59e0b'");
    expect(fuel).toContain("Diesel: '#10b981'");
  });
});

describe('bars and brand surfaces (v7.7.0)', () => {
  // [Motion Phase B] Active tab is the violet-600 lit pill in
  // PlayfulBottomNav; bar geometry/pinning unchanged.
  it('the bottom bar active tab is violet-600 and the bar geometry is unchanged', () => {
    const nav = src('../../components/motion/PlayfulBottomNav.tsx');
    expect(nav).toContain('bg-violet-600');
    expect(APP).not.toContain("'text-emerald-700 font-semibold'");
    expect(APP).toContain('fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2 z-40 w-[94%] max-w-md bar-pin-bottom');
    expect(APP).toContain('<div aria-hidden="true" className="h-[calc(57px+env(safe-area-inset-top))] sm:h-[calc(73px+env(safe-area-inset-top))] shrink-0" />');
  });
  it('the header keeps its fixed geometry; its active nav is violet', () => {
    expect(NAVBAR).toContain('fixed top-0 left-0 right-0 z-50 bg-white border-b border-slate-200/80 shadow-xs bar-pin-top');
    expect(NAVBAR).not.toMatch(/(bg|text|border|ring)-indigo-\d/);
  });
  it('theme-color, boot splash and text selection are violet (Q2)', () => {
    expect(INDEX_HTML).toContain('<meta name="theme-color" content="#8806CE" />');
    expect(INDEX_HTML).toContain('color: #6D00A8;');
    expect(INDEX_HTML).toContain('selection:bg-violet-600');
    expect(APP).toContain('selection:bg-violet-600');
    expect(MANIFEST.theme_color).toBe('#8806CE');
  });
  it('the centre FAB is violet and the income/expense quick buttons keep their meaning', () => {
    const fab = src('../../components/ClayIllustrations.tsx');
    expect(fab).toContain('bg-violet-600 hover:bg-violet-700');
    const dash = src('../../components/Dashboard.tsx');
    expect(dash).toContain("bg-emerald-600 hover:bg-emerald-700");
    expect(dash).toContain("bg-rose-700 hover:bg-rose-800");
  });
  it('Windows backslash paths normalise to slash paths', () => {
    expect(normalizeTestPath('src\\utils\\categoryTileColor.ts')).toBe('src/utils/categoryTileColor.ts');
    expect(normalizeTestPath('src\\index.css')).toBe('src/index.css');
  });
});
