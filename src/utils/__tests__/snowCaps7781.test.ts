import { describe, it, expect, beforeAll } from 'vitest';
import { readFileSync, existsSync } from 'node:fs';
import {
  SNOW_BAR_CAP_H,
  SNOW_CARD_CAP_H,
  attachSnowCap,
  flakeCountForWidth,
  removeSnowCap,
  snowCapPath,
  snowCapPoints,
  snowCapSvg,
} from '../snowCaps';
import { shouldShowSnow } from '../seasonalTheme';

const read = (p: string) => readFileSync(new URL(p, import.meta.url), 'utf8');

// [v7.7.81] User iOS report: the snow on the cards trembled while
// scrolling. Canvas caps positioned from scrollY in rAF can never
// keep up with the iOS compositor, so the caps are static DOM/SVG
// children of their cards and bars, and the canvas is only faint
// flakes behind the shell. These tests lock that architecture in.

class FakeEl {
  attrs = new Map<string, string>();
  children: FakeEl[] = [];
  parent: FakeEl | null = null;
  style: Record<string, string> = {};
  innerHTML = '';
  cs = { position: 'static', overflowX: 'visible', overflowY: 'visible', visibility: 'visible' };
  ownerDocument = { createElement: () => new FakeEl() };
  setAttribute(k: string, v: string) { this.attrs.set(k, v); }
  getAttribute(k: string) { return this.attrs.get(k) ?? null; }
  removeAttribute(k: string) { this.attrs.delete(k); }
  appendChild(c: FakeEl) { c.parent = this; this.children.push(c); return c; }
  remove() { if (this.parent) this.parent.children = this.parent.children.filter((x) => x !== this); }
  querySelectorAll(sel: string) {
    return sel.includes('data-snow-cap') ? this.children.filter((c) => c.attrs.has('data-snow-cap')) : [];
  }
  querySelector(sel: string) { return this.querySelectorAll(sel)[0] ?? null; }
}

beforeAll(() => {
  (globalThis as any).getComputedStyle = (el: FakeEl) => el.cs;
});

describe('snow caps attached to the cards, never painted on scroll (v7.7.81)', () => {
  it('a cap is a static DOM child of its card, once, taps untouched', () => {
    const card = new FakeEl();
    const cap = attachSnowCap({ el: card as any, bar: false, width: 358 }, false) as unknown as FakeEl;
    expect(cap).not.toBeNull();
    expect(card.children).toContain(cap); // inside the card: one layer
    expect(cap.attrs.get('data-snow-cap')).toBe('card');
    expect(cap.attrs.get('aria-hidden')).toBe('true');
    expect(cap.style.cssText).toContain('position:absolute');
    expect(cap.style.cssText).toContain('pointer-events:none');
    expect(cap.style.cssText).toContain(`top:${-(SNOW_CARD_CAP_H - 1)}px`); // resting on the edge
    expect(cap.style.cssText).not.toContain('animation');
    expect(cap.innerHTML).toContain('<svg');
    expect(card.style.position).toBe('relative'); // static host only
    // Once per element: a second scan never stacks a second cap.
    expect(attachSnowCap({ el: card as any, bar: false, width: 358 }, false)).toBeNull();
    expect(card.children).toHaveLength(1);
  });
  it('a clipped card carries its cap inside the top edge; bars sit lower', () => {
    const card = new FakeEl();
    card.cs = { position: 'relative', overflowX: 'hidden', overflowY: 'hidden', visibility: 'visible' };
    const cap = attachSnowCap({ el: card as any, bar: false, width: 300 }, false) as unknown as FakeEl;
    expect(cap.style.cssText).toContain('top:0px');
    expect(card.style.position).toBeUndefined(); // already relative: untouched
    const bar = new FakeEl();
    bar.cs = { position: 'fixed', overflowX: 'visible', overflowY: 'visible', visibility: 'visible' };
    const barCap = attachSnowCap({ el: bar as any, bar: true, width: 367 }, true) as unknown as FakeEl;
    expect(barCap.attrs.get('data-snow-cap')).toBe('bar');
    expect(barCap.style.cssText).toContain(`height:${SNOW_BAR_CAP_H + 4}px`);
    expect(SNOW_BAR_CAP_H).toBeLessThan(SNOW_CARD_CAP_H);
  });
  it('cleanup removes the cap and puts the host back exactly', () => {
    const card = new FakeEl();
    attachSnowCap({ el: card as any, bar: false, width: 358 }, false);
    removeSnowCap(card as any);
    expect(card.children).toHaveLength(0);
    expect(card.attrs.has('data-snow-cap-host')).toBe(false);
    expect(card.attrs.has('data-snow-positioned')).toBe(false);
    expect(card.style.position).toBe('');
  });
  it('the shape: scalloped, tapered at the corners, its own per card', () => {
    const pts = snowCapPoints(1234, 358, SNOW_CARD_CAP_H);
    expect(Math.max(...pts.map((p) => p[1]))).toBeLessThanOrEqual(SNOW_CARD_CAP_H);
    expect(pts[0][1]).toBeLessThan(Math.max(...pts.map((p) => p[1])));
    expect(pts[pts.length - 1][1]).toBeLessThan(Math.max(...pts.map((p) => p[1])));
    // Deterministic for one card, different for the next.
    expect(snowCapPath(1234, 358, 10)).toBe(snowCapPath(1234, 358, 10));
    expect(snowCapPath(1234, 358, 10)).not.toBe(snowCapPath(5678, 358, 10));
    // A wide desktop card gets more scallops, not bigger ones.
    expect(snowCapPoints(1, 1200, 10).length).toBeGreaterThan(snowCapPoints(1, 358, 10).length * 2);
    expect(snowCapSvg(9, 358, 10, false)).toContain('ngwe-snow-9');
    expect(snowCapSvg(9, 358, 10, false)).not.toContain('<animate');
  });
  it('no scroll maths anywhere near the snow: no scrollY, no mask, no scroll listener', () => {
    const c = read('../../components/SeasonalTheme.tsx');
    const u = read('../snowCaps.ts');
    for (const s of [c, u]) {
      expect(s).not.toContain('window.scrollY');
      expect(s).not.toContain('globalCompositeOperation');
      expect(s).not.toContain("addEventListener('scroll'");
      expect(s).not.toContain('requestAnimationFrame(tick);\n      const sy');
    }
    // The one rAF loop draws flakes only; rectangles live in the scan.
    const tick = c.slice(c.indexOf('const tick'), c.indexOf('const start'));
    expect(tick).not.toContain('getBoundingClientRect');
    expect(tick).not.toContain('querySelector');
    expect(tick).toContain('flakes');
    expect(existsSync(new URL('../snowPhysics.ts', import.meta.url))).toBe(false);
    // New cards are found without scroll: observer plus slow interval.
    expect(c).toContain('new MutationObserver');
    expect(c).toContain('window.setInterval(scan, 4000)');
    expect(c).toContain('removeAllSnowCaps(document)');
    // Outermost cards and both pinned bars, same eligibility as before.
    expect(u).toContain("'.bar-pin-bottom'");
    expect(u).toContain("'[data-bottom-bar]'");
    expect(u).toContain('b.width >= 150 && b.height >= 56');
    expect(u).toContain('other.contains(el)');
  });
  it('flakes are truly behind: z-0 canvas, transparent shell, same body colour', () => {
    const c = read('../../components/SeasonalTheme.tsx');
    const css = read('../../index.css');
    expect(c).toContain('pointer-events-none fixed inset-0 z-0');
    expect(c).not.toContain('z-30');
    expect(c).toContain("classList.add('ngwe-snow-on')");
    expect(c).toContain("classList.remove('ngwe-snow-on')");
    expect(css).toContain('html.ngwe-snow-on [data-app-shell]');
    expect(css).toContain('background-color: transparent !important');
    expect(css).toContain("html.ngwe-snow-on[data-theme='dark'] body");
    expect(read('../../App.tsx')).toContain('data-app-shell className="min-h-screen');
    expect(flakeCountForWidth(390)).toBe(18);
    expect(flakeCountForWidth(2560)).toBe(34);
  });
  it('reduced motion and off still mean no snow at all, caps included', () => {
    const xmas = new Date(2026, 11, 25, 12);
    expect(shouldShowSnow('auto', true, xmas)).toBe(false);
    expect(shouldShowSnow('off', false, xmas)).toBe(false);
    expect(shouldShowSnow('auto', false, xmas)).toBe(true);
  });
  it('backslash paths read the same files (Windows)', () => {
    const p = '..\\snowCaps.ts'.replace(/\\/g, '/');
    expect(read(p)).toContain('attachSnowCap');
    const q = '..\\..\\components\\SeasonalTheme.tsx'.replace(/\\/g, '/');
    expect(read(q)).toContain('syncSnowCaps');
  });
  it('version 7.7.82 / 491, releasedAt untouched, 3 bullets, no admin', () => {
    const v = JSON.parse(read('../../../public/version.json'));
    expect(v.version).toBe('v7.7.82');
    expect(v.buildNumber).toBe(491);
    expect(v.releasedAt).toBe('2026-12-20T03:00:00.000Z');
    expect(v.changesMy).toHaveLength(3);
    expect(v.changesEn).toHaveLength(3);
    expect(JSON.stringify(v).toLowerCase()).not.toContain('admin');
    expect(read('../../../public/sw.js')).toContain("const APP_VERSION = 'v7.7.82';");
    expect(JSON.parse(read('../../../package.json')).version).toBe('7.7.82');
  });
});

describe('still winter scene in the Hero (v7.7.81)', () => {
  it('our own static art, behind the words, no extra height', () => {
    const c = read('../../components/SeasonalTheme.tsx');
    const d = read('../../components/Dashboard.tsx');
    expect(c).toContain('data-hero-winter-ground="true"');
    expect(c).toContain('data-hero-pines="true"');
    expect(c).toContain('data-hero-flake="true"');
    expect(c).toContain('data-hero-snowman="true"');
    expect(c).toContain('data-seasonal-tree="true"');
    // Behind the content, clipped to the card, taps untouched.
    expect(c).toContain('pointer-events-none absolute inset-0 z-0 overflow-hidden rounded-2xl');
    expect(d).toContain('relative isolate bg-gradient-to-br');
    expect(d.split('relative z-10').length - 1).toBeGreaterThanOrEqual(2);
    // Our mascots stay where they were; no other app's assets.
    expect(d).toContain('/mascots/cat.png');
    expect(c.toLowerCase()).not.toContain('wave');
    // The scene itself never animates (only the bulb glow may).
    const scene = c.slice(c.indexOf('data-hero-winter-ground'), c.indexOf('data-hero-snowman'));
    expect(scene).not.toContain('animation');
    expect(scene).not.toContain('<animate');
  });
});
