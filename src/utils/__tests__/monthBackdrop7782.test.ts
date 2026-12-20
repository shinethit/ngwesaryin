// [v7.7.83] Whole-calendar month theme (user order 2026-12-20: a
// motif in every cell was clutter; approved design the same day:
// pale background, ONE seasonal mascot in a corner, clean cells,
// small special-day marks only, theme automatic by displayed
// month). These tests pin the new contract so per-cell art can
// never creep back.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import {
  MONTH_THEMES,
  BACKDROP_A_ALPHA,
  BACKDROP_B_ALPHA,
  BACKDROP_GLOW_ALPHA,
  MONTH_SHADES,
  monthBackdropCss,
  monthThemeForMonth0,
  specialDayFor,
  type Rgba,
} from '../monthThemes';

const read = (p: string) => readFileSync(new URL(p, import.meta.url), 'utf8');
const cell = () => read('../../components/MonthThemeCell.tsx');
const smart = () => read('../../components/SmartCalendarCard.tsx');
const planner = () => read('../../components/PlannerCalendarView.tsx');
const css = () => read('../../index.css');

describe('one pale background + one corner mascot (v7.7.83)', () => {
  it('ordinary cells render nothing; only a real special day gets a small mark', () => {
    const c = cell();
    // The cell component returns null before any art for ordinary
    // days and for Christmas (its own small mark), and the only
    // art it can render is the 21px badge.
    expect(c).toContain("if (!special || special === 'christmas') return null;");
    expect(c).toContain('h-[21px] w-[21px]');
    // No per-cell wash, no per-cell motif, no big special art.
    expect(c).not.toContain('monthWashCss');
    expect(c).not.toContain('data-month-theme-cell');
    expect(c).not.toContain('data-month-theme-wash');
    expect(c).not.toContain('SpecialArt');
    expect(c).not.toContain('h-[36px] w-[48px]');
    expect(read('../monthThemes.ts')).not.toContain('monthWashCss');
    // The motif drawing is used exactly once: the mascot accessory.
    expect(c.split('<Motif ').length - 1).toBe(1);
    expect(c).toContain('data-month-accessory={theme.motif}');
    // A whole ordinary month has zero special marks.
    for (let d = 1; d <= 31; d++) {
      expect(specialDayFor(`2027-07-${String(d).padStart(2, '0')}`)).toBeNull();
    }
  });

  it('exactly one backdrop and one mascot per calendar, behind the grid', () => {
    for (const src of [smart(), planner()]) {
      expect(src.split('<MonthThemeBackdrop theme={monthTheme} />').length - 1).toBe(1);
      // Backdrop first, grid after it (truly behind), grid ground
      // no longer opaque slate.
      expect(src.indexOf('<MonthThemeBackdrop')).toBeLessThan(src.indexOf('relative grid'));
      expect(src).not.toContain('gap-px bg-slate-200');
      expect(src).toContain('month-cal-cell');
      expect(src).toContain('month-cal-plain bg-white');
      expect(src).toContain('month-cal-muted');
      expect(src).toContain('month-cal-selected');
    }
    const c = cell();
    expect(c.split('data-month-mascot={theme.mascot}').length - 1).toBe(1);
    expect(c).toContain('src={`/mascots/${theme.mascot}.png`}');
    expect(c).toContain('bottom-[2px] right-[2px]');
    expect(c).toContain('pointer-events-none absolute inset-0 overflow-hidden');
    // Smart net tints and navy survive, translucent tints only.
    expect(smart()).toContain('month-cal-green bg-emerald-50');
    expect(smart()).toContain('month-cal-red bg-rose-50');
    expect(smart()).toContain("bg-[#1E3A5F]");
  });

  it('theme is automatic by displayed month: Dec, Jan and Apr differ in background and mascot', () => {
    // Both calendars derive the theme from the month on screen, so
    // navigating months changes it and no picker exists.
    expect(smart()).toContain('monthThemeForMonth0(month)');
    expect(planner()).toContain('monthThemeForMonth0(cursor.month0)');
    expect(smart() + planner() + cell()).not.toContain('themePicker');
    const dec = monthThemeForMonth0(11);
    const jan = monthThemeForMonth0(0);
    const apr = monthThemeForMonth0(3);
    expect([dec.key, jan.key, apr.key]).toEqual(['christmas', 'winter', 'thingyan']);
    expect(new Set([monthBackdropCss(dec), monthBackdropCss(jan), monthBackdropCss(apr)]).size).toBe(3);
    expect([dec.mascot, jan.mascot, apr.mascot]).toEqual(['doll', 'owls', 'cat']);
    expect([dec.motif, jan.motif, apr.motif]).toEqual(['christmas', 'snowflake', 'thingyan']);
    // Every month has one of our own three mascots, never the same
    // mascot+accessory twice, and neighbours always change mascot.
    for (const t of MONTH_THEMES) expect(['cat', 'doll', 'owls']).toContain(t.mascot);
    expect(new Set(MONTH_THEMES.map((t) => `${t.mascot}:${t.motif}`)).size).toBe(12);
    MONTH_THEMES.forEach((t, i) => {
      expect(t.mascot).not.toBe(MONTH_THEMES[(i + 1) % 12].mascot);
    });
  });

  it('special marks are by actual date, small, and Christmas is a small mark too', () => {
    expect(specialDayFor('2026-12-25')).toBe('christmas');
    expect(specialDayFor('2027-02-14')).toBe('valentine');
    expect(specialDayFor('2027-01-01')).toBe('new-year');
    expect(specialDayFor('2027-04-14')).toBe('thingyan');
    expect(specialDayFor('2027-10-15')).toBe('thadingyut');
    expect(specialDayFor('2027-11-13')).toBe('tazaungdaing');
    const a = read('../../components/ChristmasCellAccent.tsx');
    expect(a).toContain('h-[27px] w-[34px]');
    expect(a).toContain('data-christmas-cat="true"');
    expect(a).toContain('data-christmas-snowman="true"');
    expect(a).not.toContain('linear-gradient(165deg');
    expect(a).not.toContain('h-[35px] w-[35px]');
  });

  it('numbers stay readable on the visible shading: plain cell above 7:1, dark above 9:1 (v7.7.84)', () => {
    const lum = (c: number[]) => {
      const f = (x: number) => {
        const s = x / 255;
        return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
      };
      return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]);
    };
    const over = (c: number[], a: number, bg: number[]) =>
      [0, 1, 2].map((i) => c[i] * a + bg[i] * (1 - a));
    const contrast = (a: number[], b: number[]) => {
      const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
      return (hi + 0.05) / (lo + 0.05);
    };
    // The cell grounds the CSS really ships.
    expect(css()).toContain('.month-cal-plain { background-color: rgba(255, 255, 255, 0.4) !important; }');
    expect(css()).toContain("html[data-theme='dark'] .month-cal-plain { background-color: rgba(22, 16, 34, 0.52) !important; }");
    expect(css()).toContain("html[data-theme='dark'] .month-cal-wash { filter: brightness(0.52) saturate(1.55); }");
    expect(BACKDROP_A_ALPHA).toBe(0.55);
    expect(BACKDROP_B_ALPHA).toBeLessThan(BACKDROP_A_ALPHA);
    for (const t of MONTH_THEMES) {
      const tint = (c: Rgba) => [c[0], c[1], c[2]];
      // Strongest backdrop point: the glow over the first tint.
      const shade = MONTH_SHADES[t.month][0];
      const bg = over(tint(shade), BACKDROP_GLOW_ALPHA, over(tint(shade), BACKDROP_A_ALPHA, [255, 255, 255]));
      const lightCell = over([255, 255, 255], 0.4, bg);
      // slate-800 (#222841) date number on the darkest point of
      // the now-visible shading (full per-month proof in
      // calendarShading7784.test.ts).
      expect(contrast(lightCell, [34, 40, 65])).toBeGreaterThan(7);
      // Dark: wash dimmed to 0.52 brightness, dark cell over it,
      // #f1f5f9 date number (tokens.css dark slate-800).
      const darkBg = bg.map((x) => x * 0.52);
      const darkCell = over([22, 16, 34], 0.52, darkBg);
      expect(contrast(darkCell, [241, 245, 249])).toBeGreaterThan(9);
    }
  });

  it('geometry, markers and snow untouched; no horizontal scroll', () => {
    const s = smart();
    expect(s.split('data-calendar-toggle-row').length - 1).toBe(1);
    expect(s.split('data-calendar-astro-row').length - 1).toBe(1);
    expect(s).toContain("const calendarCellSizeClass = 'min-h-[60px] @[400px]:min-h-[72px] @[560px]:min-h-[88px]';");
    expect(s).toContain('data-calendar-holiday-bar');
    expect(s).toContain('data-calendar-sabbath');
    expect(s).toContain('data-planner-marker');
    expect(s).toContain('data-calendar-market-pill');
    expect(s).toContain('data-naga-arrow');
    expect(planner()).toContain('min-h-[68px]');
    expect(planner()).toContain('sm:min-h-[88px]');
    expect(cell()).not.toContain('overflow-x');
    // Snow caps / flakes / Hero are not part of this change.
    expect(read('../snowCaps.ts')).toContain('flakeCountForWidth');
    expect(cell()).not.toContain('snowCaps');
  });

  it('backslash paths read the same files (Windows)', () => {
    const p = '..\\..\\components\\MonthThemeCell.tsx'.replace(/\\/g, '/');
    expect(read(p)).toContain('data-month-backdrop');
    const q = '..\\..\\index.css'.replace(/\\/g, '/');
    expect(read(q)).toContain('.month-cal-plain');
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
