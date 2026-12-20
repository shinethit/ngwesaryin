import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import {
  isSeasonalDate,
  isSeasonalThemeOn,
  parseSeasonalThemeMode,
  shouldShowSnow,
} from '../seasonalTheme';

const read = (p: string) => readFileSync(new URL(p, import.meta.url), 'utf8');
const d = (y: number, m: number, day: number) => new Date(y, m - 1, day, 12);

describe('seasonal theme auto window (v7.7.61)', () => {
  it('on 1 December through 5 January inclusive', () => {
    expect(isSeasonalDate(d(2026, 12, 1))).toBe(true);
    expect(isSeasonalDate(d(2026, 12, 18))).toBe(true);
    expect(isSeasonalDate(d(2026, 12, 25))).toBe(true);
    expect(isSeasonalDate(d(2026, 12, 31))).toBe(true);
    expect(isSeasonalDate(d(2027, 1, 1))).toBe(true);
    expect(isSeasonalDate(d(2027, 1, 5))).toBe(true);
  });
  it('off just outside both boundaries and the rest of the year', () => {
    expect(isSeasonalDate(d(2026, 11, 30))).toBe(false);
    expect(isSeasonalDate(d(2027, 1, 6))).toBe(false);
    expect(isSeasonalDate(d(2026, 6, 15))).toBe(false);
    expect(isSeasonalDate(d(2027, 2, 1))).toBe(false);
  });
  it('on/off override the calendar in both directions', () => {
    expect(isSeasonalThemeOn('on', d(2026, 6, 15))).toBe(true);
    expect(isSeasonalThemeOn('off', d(2026, 12, 25))).toBe(false);
    expect(isSeasonalThemeOn('auto', d(2026, 12, 25))).toBe(true);
    expect(isSeasonalThemeOn('auto', d(2026, 6, 15))).toBe(false);
  });
  it('reduced motion gets no falling snow, even when forced on', () => {
    expect(shouldShowSnow('on', true, d(2026, 12, 25))).toBe(false);
    expect(shouldShowSnow('auto', true, d(2026, 12, 25))).toBe(false);
    expect(shouldShowSnow('on', false, d(2026, 6, 15))).toBe(true);
    expect(shouldShowSnow('off', false, d(2026, 12, 25))).toBe(false);
  });
  it('stored value parses defensively, default auto', () => {
    expect(parseSeasonalThemeMode(null)).toBe('auto');
    expect(parseSeasonalThemeMode('"on"')).toBe('on');
    expect(parseSeasonalThemeMode('"off"')).toBe('off');
    expect(parseSeasonalThemeMode('"auto"')).toBe('auto');
    expect(parseSeasonalThemeMode('nonsense')).toBe('auto');
    expect(parseSeasonalThemeMode('{bad')).toBe('auto');
  });
});

describe('seasonal wiring is light and reversible (v7.7.61)', () => {
  const COMP = read('../../components/SeasonalTheme.tsx');
  it('snow canvas never blocks a tap and stops while hidden', () => {
    // [v7.7.81] z-0 behind the shell, not z-30 over it: caps are DOM
    // children of the cards now (iOS scroll jitter) — see snowCaps7781.
    expect(COMP).toContain('pointer-events-none fixed inset-0 z-0');
    expect(COMP).toContain("document.addEventListener('visibilitychange'");
    expect(COMP).toContain('cancelAnimationFrame(raf)');
    // [v7.7.80] 110 flakes over the words was eye clutter (user);
    // 18 faint flakes behind the content now — see snowMonthThemes7780.
    expect(COMP).toContain('flakeCountForWidth(w)');
    expect(COMP).toContain("matchMedia('(prefers-reduced-motion: reduce)')");
    // Light mode flakes are blue-grey (white would vanish), dark white.
    expect(COMP).toContain('rgba(96,138,182,');
    expect(COMP).toContain('rgba(255,255,255,');
  });
  it('off renders nothing: snow, decor and greeting all return null', () => {
    expect(COMP).toContain('if (!active) return null;');
    expect(COMP.split('if (!isSeasonalThemeOn(seasonalThemeMode)) return null;').length - 1).toBe(2);
  });
  it('lights breathe gently and are static under reduced motion', () => {
    expect(COMP).toContain("animation: reduced ? undefined : `ngwe-seasonal-glow");
    expect(COMP).toContain('2.6s ease-in-out');
  });
  it('setting persists like the other display preferences', () => {
    const PREF = read('../../context/PreferencesContext.tsx');
    expect(PREF).toContain("const SEASONAL_THEME_KEY = 'ngwe_seasonal_theme';");
    expect(PREF).toContain('safeSetItem(SEASONAL_THEME_KEY, JSON.stringify(mode))');
    expect(read('../storage.ts')).toContain("'ngwe_seasonal_theme',");
    const SET = read('../../components/settings/CustomizationSection.tsx');
    expect(SET).toContain('data-seasonal-setting="true"');
    expect(SET).toContain("id={`settings-seasonal-${opt.id}`}");
    expect(SET).toContain('grid grid-cols-3');
  });
  it('no palette overhaul: Hero gradient and app colours unchanged', () => {
    const DASH = read('../../components/Dashboard.tsx');
    expect(DASH).toContain('from-[#230039] via-[#3A005D] to-[#530081]');
    expect(DASH).toContain('<SeasonalHeroDecor />');
    expect(DASH).toContain('<SeasonalGreeting lang={lang} />');
  });
  it('version 7.7.61/470, releasedAt untouched, 3 bullets, no admin', () => {
    const v = JSON.parse(read('../../../public/version.json'));
    expect(v.version).toBe('v7.7.82');
    expect(v.buildNumber).toBe(491);
    expect(v.releasedAt).toBe('2026-12-20T03:00:00.000Z');
    expect(v.changesMy).toHaveLength(3);
    expect(v.changesEn).toHaveLength(3);
    expect(JSON.stringify(v)).not.toContain('Admin');
    expect(read('../../../public/sw.js')).toContain("const APP_VERSION = 'v7.7.82';");
    expect(JSON.parse(read('../../../package.json')).version).toBe('7.7.82');
  });
});
