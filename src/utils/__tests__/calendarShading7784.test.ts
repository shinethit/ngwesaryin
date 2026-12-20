// [v7.7.84] Calendar background shading made actually visible
// (user 2026-12-20: the v7.7.82 shading could not be seen on the
// real phone). These tests COMPUTE the colour a phone really
// paints — backdrop gradient composited under the cell veil — for
// all twelve months, and pin both sides: far enough from white to
// see at a glance, and dark text still well above readable. The
// old numbers are computed too, so the root cause stays on record
// and the shading can never quietly fade back to invisible.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import {
  MONTH_THEMES,
  MONTH_SHADES,
  BACKDROP_A_ALPHA,
  BACKDROP_B_ALPHA,
  BACKDROP_END_ALPHA,
  BACKDROP_GLOW_ALPHA,
  HEADER_A_ALPHA,
  HEADER_B_ALPHA,
  monthBackdropCss,
  monthHeaderCss,
  type Rgba,
} from '../monthThemes';

const read = (p: string) => readFileSync(new URL(p, import.meta.url), 'utf8');
const css = () => read('../../index.css');
const rgb = (c: Rgba) => [c[0], c[1], c[2]];
const over = (c: number[], a: number, bg: number[]) =>
  [0, 1, 2].map((i) => c[i] * a + bg[i] * (1 - a));
const dist = (a: number[], b: number[]) =>
  Math.sqrt([0, 1, 2].reduce((n, i) => n + (a[i] - b[i]) ** 2, 0));
const lum = (c: number[]) => {
  const f = (x: number) => {
    const s = x / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]);
};
const contrast = (a: number[], b: number[]) => {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};
const WHITE = [255, 255, 255];
const SLATE_800 = [34, 40, 65]; // #222841 date number
const SLATE_600 = [74, 82, 109]; // #4a526d Myanmar-date words

// The four backdrop points a plain cell can sit on, veiled by the
// .40 white cell the CSS really ships.
function plainPoints(month: number) {
  const [a, b] = MONTH_SHADES[month].map(rgb);
  const veil = (bg: number[]) => over(WHITE, 0.4, bg);
  return {
    glow: veil(over(a, BACKDROP_GLOW_ALPHA, over(a, BACKDROP_A_ALPHA, WHITE))),
    start: veil(over(a, BACKDROP_A_ALPHA, WHITE)),
    mid: veil(over(b, BACKDROP_B_ALPHA, WHITE)),
    end: veil(over(a, BACKDROP_END_ALPHA, WHITE)),
  };
}

describe('visible calendar shading (v7.7.84)', () => {
  it('root cause on record: the old wash landed within a few RGB units of white', () => {
    // v7.7.82: near-white tints at .15-.30 under a 68% white veil.
    const feb = MONTH_THEMES[1];
    const oldMid = over(WHITE, 0.68, over(rgb(feb.washB), 0.15, WHITE));
    const oldEnd = over(WHITE, 0.68, over(rgb(feb.washA), 0.15, WHITE));
    expect(dist(oldMid, WHITE)).toBeLessThan(6);
    expect(dist(oldEnd, WHITE)).toBeLessThan(8);
    const dec = MONTH_THEMES[11];
    expect(dist(over(WHITE, 0.68, over(rgb(dec.washB), 0.15, WHITE)), WHITE)).toBeLessThan(16);
  });

  it('every month is clearly visible at every point, and the number stays above 7:1', () => {
    expect(css()).toContain('.month-cal-plain { background-color: rgba(255, 255, 255, 0.4) !important; }');
    for (const t of MONTH_THEMES) {
      const p = plainPoints(t.month);
      // Palest point still unmistakably coloured (February, the
      // palest month, is 40 units from white; December 82+).
      for (const point of Object.values(p)) {
        expect(dist(point, WHITE), `${t.key} visible`).toBeGreaterThanOrEqual(38);
        expect(contrast(point, SLATE_800), `${t.key} number`).toBeGreaterThan(7.4);
        expect(contrast(point, SLATE_600), `${t.key} myanmar date`).toBeGreaterThan(3.9);
      }
      expect(dist(p.glow, WHITE), `${t.key} glow`).toBeGreaterThanOrEqual(80);
      // A real gradient, not a flat fill: the corners differ.
      expect(dist(p.glow, p.mid)).toBeGreaterThan(15);
      expect(monthBackdropCss(t)).toContain('linear-gradient(155deg');
    }
    // Twelve different shadings, neighbours never the same.
    expect(new Set(MONTH_THEMES.map((t) => monthBackdropCss(t))).size).toBe(12);
  });

  it('season reads right: emerald December, rose February, water April, deeper July', () => {
    const dec = plainPoints(12).start;
    expect(dec[1]).toBeGreaterThan(dec[0] + 25); // green leads
    const feb = plainPoints(2).start;
    expect(feb[0]).toBeGreaterThan(feb[1] + 35); // rose leads
    const apr = plainPoints(4).start;
    expect(apr[2]).toBeGreaterThan(apr[0] + 45); // water blue-teal
    expect(apr[1]).toBeGreaterThan(apr[0] + 25);
    // July rain deeper than June, in painted colour not just data.
    expect(dist(plainPoints(7).start, WHITE)).toBeGreaterThan(dist(plainPoints(6).start, WHITE) + 10);
  });

  it('weekday band wears the same colour, names readable; money days keep their own signal', () => {
    for (const t of MONTH_THEMES) {
      const [a, b] = MONTH_SHADES[t.month].map(rgb);
      const hdr = [over(a, HEADER_A_ALPHA, [237, 235, 247]), over(b, HEADER_B_ALPHA, [237, 235, 247])];
      for (const h of hdr) {
        expect(contrast(h, SLATE_800), `${t.key} weekday`).toBeGreaterThan(6.3);
        expect(contrast(h, [159, 18, 57]), `${t.key} weekend`).toBeGreaterThan(3.4); // rose-800
      }
      expect(monthHeaderCss(t)).toContain('linear-gradient(90deg');
      // Green/red money grounds over the strongest season point:
      // amounts (emerald-700 / rose-700 / violet-700) stay readable.
      const bg = over(a, BACKDROP_A_ALPHA, WHITE);
      const green = over([172, 238, 202], 0.88, bg);
      const red = over([255, 198, 216], 0.88, bg);
      expect(contrast(green, [4, 120, 87])).toBeGreaterThan(3.7);
      expect(contrast(red, [190, 18, 60])).toBeGreaterThan(3.9);
      expect(contrast(green, [109, 0, 168])).toBeGreaterThan(6.4);
      expect(contrast(green, SLATE_800)).toBeGreaterThan(9);
      expect(contrast(red, SLATE_800)).toBeGreaterThan(9);
    }
    const c = css();
    // Coloured hairline of their own, so a money day stands apart
    // even in emerald December and rose February.
    expect(c).toContain('outline-color: rgba(5, 150, 105, 0.6)');
    expect(c).toContain('outline-color: rgba(225, 29, 72, 0.55)');
    expect(c).toContain('.month-cal-weekdays .text-rose-700 { color: #9f1239; }');
    expect(c).toContain('.month-cal-selected { background-color: rgba(228, 205, 255, 0.94) !important; }');
    expect(c).toContain('.month-cal-muted { background-color: rgba(255, 255, 255, 0.6) !important; }');
  });

  it('dark mode is a deep seasonal tint, never black, text above 9:1', () => {
    const c = css();
    expect(c).toContain("html[data-theme='dark'] .month-cal-wash { filter: brightness(0.52) saturate(1.55); }");
    expect(c).toContain("html[data-theme='dark'] .month-cal-plain { background-color: rgba(22, 16, 34, 0.52) !important; }");
    for (const t of MONTH_THEMES) {
      const [a, b] = MONTH_SHADES[t.month].map(rgb);
      // Brightness .52 only (saturate 1.55 deepens the hue further,
      // so this is the conservative floor), dark veil over it.
      for (const bg of [
        over(a, BACKDROP_GLOW_ALPHA, over(a, BACKDROP_A_ALPHA, WHITE)),
        over(b, BACKDROP_B_ALPHA, WHITE),
      ]) {
        const cell = over([22, 16, 34], 0.52, bg.map((x) => x * 0.52));
        expect(dist(cell, [22, 16, 34]), `${t.key} dark visible`).toBeGreaterThanOrEqual(40);
        expect(contrast(cell, [241, 245, 249]), `${t.key} dark text`).toBeGreaterThan(9);
      }
    }
  });

  it('nothing else moved: one backdrop, one mascot, clean cells, geometry, no sideways scroll', () => {
    const smart = read('../../components/SmartCalendarCard.tsx');
    const planner = read('../../components/PlannerCalendarView.tsx');
    const cell = read('../../components/MonthThemeCell.tsx');
    for (const src of [smart, planner]) {
      expect(src.split('<MonthThemeBackdrop theme={monthTheme} />').length - 1).toBe(1);
      expect(src).toContain('month-cal-weekdays');
      expect(src).not.toContain('overflow-x');
    }
    expect(cell.split('data-month-mascot={theme.mascot}').length - 1).toBe(1);
    expect(cell).toContain("if (!special || special === 'christmas') return null;");
    expect(cell).toContain('pointer-events-none absolute inset-0 overflow-hidden');
    expect(smart).toContain("const calendarCellSizeClass = 'min-h-[60px] @[400px]:min-h-[72px] @[560px]:min-h-[88px]';");
    expect(planner).toContain('min-h-[68px]');
    expect(smart).toContain("bg-[#1E3A5F]"); // navy net cell untouched
    expect(planner).toContain('data-planner-calendar-myanmar');
  });

  it('backslash paths read the same files (Windows)', () => {
    const p = '..\\..\\components\\SmartCalendarCard.tsx'.replace(/\\/g, '/');
    expect(read(p)).toContain('month-cal-weekdays');
    const q = '..\\monthThemes.ts'.replace(/\\/g, '/');
    expect(read(q)).toContain('MONTH_SHADES');
  });

  it('version 7.7.84 / 493, releasedAt untouched, 3 bullets, no admin or server', () => {
    const v = JSON.parse(read('../../../public/version.json'));
    expect(v.version).toBe('v7.7.84');
    expect(v.buildNumber).toBe(493);
    expect(v.releasedAt).toBe('2026-12-20T03:00:00.000Z');
    expect(v.changesMy).toHaveLength(3);
    expect(v.changesEn).toHaveLength(3);
    expect(JSON.stringify(v).toLowerCase()).not.toContain('admin');
    expect(JSON.stringify(v).toLowerCase()).not.toContain('server');
    expect(read('../../../public/sw.js')).toContain("const APP_VERSION = 'v7.7.84';");
    expect(JSON.parse(read('../../../package.json')).version).toBe('7.7.84');
  });
});
