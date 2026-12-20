// [v7.7.84 shading, superseded by v7.7.85 art] The saturated
// gradient is gone (the user: colour-swapping is not a theme).
// What must never regress is the READABILITY that version proved,
// so it is re-proved here against the real pictures: the shading
// luminance percentiles below were measured from the shipped
// 720x960 WebP of each month (p5 = the darkest twentieth of the
// scene, p1 = its darkest hundredth), composited under the exact
// cell veils the CSS ships.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { MONTH_THEMES, MONTH_SHADES, monthFallbackCss } from '../monthThemes';

const read = (p: string) => readFileSync(new URL(p, import.meta.url), 'utf8');
const css = () => read('../../index.css');
const over = (c: number[], a: number, bg: number[]) => [0, 1, 2].map((i) => c[i] * a + bg[i] * (1 - a));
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
// Measured from the shipped shading WebPs, January..December.
const P5 = [154, 146, 173, 165, 180, 192, 176, 160, 179, 151, 168, 114];
const P1 = [117, 102, 130, 112, 145, 158, 121, 123, 135, 106, 119, 79];
const MEDIAN = [238, 233, 236, 233, 233, 238, 242, 234, 234, 234, 238, 242];

describe('calendar art stays readable (v7.7.84 proof, v7.7.85 pictures)', () => {
  it('the date number stays above 7:1 on the darkest twentieth, above 6:1 on the darkest hundredth', () => {
    expect(css()).toContain('.month-cal-plain { background-color: rgba(255, 255, 255, 0.68) !important; }');
    expect(css()).toContain('.month-cal-shading { filter: saturate(1.35) brightness(0.96); }');
    MONTH_THEMES.forEach((t, i) => {
      // Demo veil .68 over the deepened scene (brightness .96).
      const veil = (g: number) => over([255, 255, 255], 0.68, [g * 0.96, g * 0.96, g * 0.96]);
      expect(contrast(veil(P5[i]), [34, 40, 65]), `${t.key} p5`).toBeGreaterThan(9);
      expect(contrast(veil(P1[i]), [34, 40, 65]), `${t.key} p1`).toBeGreaterThan(8.4);
      expect(contrast(veil(MEDIAN[i]), [34, 40, 65]), `${t.key} median`).toBeGreaterThan(13);
      // Myanmar date, darkened a step to #3f4763.
      expect(contrast(veil(P1[i]), [63, 71, 99]), `${t.key} myanmar`).toBeGreaterThan(5.3);
    });
  });

  it('money days keep their own signal; blank and muted let the scene through', () => {
    const c = css();
    expect(c).toContain('.month-cal-green { background-color: rgba(172, 238, 202, 0.92) !important; outline-color: rgba(5, 150, 105, 0.6); }');
    expect(c).toContain('.month-cal-red { background-color: rgba(255, 198, 216, 0.92) !important; outline-color: rgba(225, 29, 72, 0.55); }');
    expect(c).toContain('.month-cal-blank { background-color: transparent !important; outline: none; box-shadow: none; }');
    expect(c).toContain('.month-cal-muted { background-color: rgba(255, 255, 255, 0.52) !important; }');
    expect(c).toContain('.month-cal-selected { background-color: rgba(228, 205, 255, 0.94) !important; }');
    expect(c).toContain('.month-cal-weekdays { color: #222841; background-color: rgba(255, 255, 255, 0.6); }');
    for (const g of P1) {
      const green = over([172, 238, 202], 0.88, [g, g, g]);
      const red = over([255, 198, 216], 0.88, [g, g, g]);
      expect(contrast(green, [4, 120, 87])).toBeGreaterThan(3.4);
      expect(contrast(red, [190, 18, 60])).toBeGreaterThan(3.6);
      expect(contrast(green, [34, 40, 65])).toBeGreaterThan(8);
      expect(contrast(red, [34, 40, 65])).toBeGreaterThan(8);
    }
  });

  it('dark mode dims the scene itself and text stays far above readable', () => {
    const c = css();
    expect(c).toContain("html[data-theme='dark'] .month-cal-shading { filter: brightness(0.38) saturate(1.8) contrast(1.05); }");
    expect(c).toContain("html[data-theme='dark'] .month-cal-plain { background-color: rgba(24, 18, 38, 0.74) !important; }");
    MONTH_THEMES.forEach((t, i) => {
      // Brightest ground a dark cell can sit on: the scene median
      // dimmed to .34 under the dark veil.
      const cell = over([24, 18, 38], 0.74, [MEDIAN[i] * 0.38, MEDIAN[i] * 0.38, MEDIAN[i] * 0.38]);
      expect(contrast(cell, [241, 245, 249]), `${t.key} dark`).toBeGreaterThan(12);
      // Even a pure-white scene pixel dimmed to .38 stays readable.
      expect(contrast(over([24, 18, 38], 0.74, [97, 97, 97]), [168, 179, 199])).toBeGreaterThan(6.5);
      expect(P5[i]).toBeLessThan(MEDIAN[i]);
    });
  });

  it('the fallback ground is pale and seasonal, never the old saturated gradient', () => {
    for (const t of MONTH_THEMES) {
      expect(monthFallbackCss(t)).toContain('0.16');
      expect(monthFallbackCss(t)).not.toContain('0.55');
      expect(MONTH_SHADES[t.month]).toHaveLength(2);
    }
    expect(read('../monthThemes.ts')).not.toContain('monthBackdropCss');
    expect(read('../monthThemes.ts')).not.toContain('monthHeaderCss');
  });

  it('backslash paths read the same files (Windows)', () => {
    const p = '..\\..\\index.css'.replace(/\\/g, '/');
    expect(read(p)).toContain('.month-cal-shading');
  });
});
