// [v7.7.80] A different quiet theme for every calendar month (user
// order 2026-12-20): December Christmas, January winter, February
// Valentine, April Thingyan, June the rain starting, July heavier
// rain, and so on — one theme per month, never the same twice.
// Pure data and date logic, kept apart from the drawing so the
// twelve months, the special days and the text contrast are
// unit-testable.
//
// Every wash is a translucent rgba pair, never an opaque colour:
// the cell's own background (white, a net tint, navy, or the dark
// theme's surface) shows through, the date numbers and markers
// stay exactly as readable, and no layout, row or cell size moves.
// Wash alpha stays at or below 0.13 (pinned by test, with the
// composited contrast computed there too).
//
// Special days never invent a date. Valentine's Day (14 February),
// Christmas Day (25 December) and New Year's Day are fixed
// Gregorian dates. Thingyan, Thadingyut and Tazaungdaing come from
// the app's own holiday data (calendarOverlays: the embedded
// official lists, else the computed Myanmar-calendar rules), so
// the lantern and the balloon sit on the real full-moon day of
// whatever year is on screen — the month theme around them is
// only the general season, never a claimed date.
import { holidayOn } from './calendarOverlays';

export type Rgba = readonly [number, number, number, number];

export type MonthMotifKind =
  | 'snowflake'
  | 'heart'
  | 'sun'
  | 'thingyan'
  | 'mango'
  | 'rain-light'
  | 'rain-heavy'
  | 'rain-leaf'
  | 'leaf-drop'
  | 'lantern'
  | 'balloon'
  | 'christmas';

export interface MonthTheme {
  /** 1 = January … 12 = December. */
  month: number;
  key: string;
  nameMy: string;
  nameEn: string;
  motif: MonthMotifKind;
  /** Cell wash, top-left to bottom-right. */
  washA: Rgba;
  washB: Rgba;
  /** Weekday-row wash (a little stronger, still translucent). */
  headA: Rgba;
  headB: Rgba;
  /** Grid border colour. */
  border: string;
  accent: string;
  accent2: string;
  accent3: string;
}

const T = (
  month: number,
  key: string,
  nameMy: string,
  nameEn: string,
  motif: MonthMotifKind,
  washA: Rgba,
  washB: Rgba,
  headA: Rgba,
  headB: Rgba,
  border: string,
  accent: string,
  accent2: string,
  accent3: string,
): MonthTheme => ({ month, key, nameMy, nameEn, motif, washA, washB, headA, headB, border, accent, accent2, accent3 });

export const MONTH_THEMES: MonthTheme[] = [
  T(1, 'winter', 'ဆောင်းတွင်း', 'Winter', 'snowflake',
    [125, 186, 232, 0.12], [199, 224, 248, 0.06], [96, 155, 214, 0.30], [186, 219, 247, 0.18],
    'rgba(96,155,214,0.55)', '#4a86c4', '#8fc0e8', '#c7e0f8'),
  T(2, 'valentine', 'ချစ်သူများလ', 'Valentine', 'heart',
    [249, 168, 192, 0.13], [253, 214, 226, 0.07], [244, 114, 160, 0.28], [251, 190, 211, 0.18],
    'rgba(244,114,160,0.55)', '#e11d63', '#f472a0', '#fbc2d6'),
  T(3, 'summer', 'နွေဦး', 'Warm summer', 'sun',
    [251, 191, 86, 0.12], [254, 230, 178, 0.06], [245, 158, 40, 0.28], [252, 211, 116, 0.18],
    'rgba(245,158,40,0.55)', '#d97706', '#f59e0b', '#fcd34d'),
  T(4, 'thingyan', 'သင်္ကြန်', 'Thingyan', 'thingyan',
    [56, 178, 230, 0.12], [250, 204, 64, 0.08], [14, 150, 210, 0.28], [250, 204, 64, 0.22],
    'rgba(14,150,210,0.55)', '#0284c7', '#38bdf8', '#eab308'),
  T(5, 'mango', 'သရက်သီးလ', 'Mango season', 'mango',
    [251, 176, 64, 0.12], [163, 217, 140, 0.08], [240, 140, 30, 0.28], [190, 226, 150, 0.20],
    'rgba(240,140,30,0.55)', '#ea7a08', '#f6b73c', '#4d9a3d'),
  T(6, 'rain-start', 'မိုးစရွာ', 'Rain begins', 'rain-light',
    [125, 170, 220, 0.10], [190, 216, 240, 0.06], [90, 140, 200, 0.26], [170, 204, 236, 0.16],
    'rgba(90,140,200,0.50)', '#5b8cc4', '#93bde4', '#c4dcf4'),
  T(7, 'rain-heavy', 'မိုးသည်းထန်', 'Heavy rain', 'rain-heavy',
    [70, 120, 190, 0.13], [140, 180, 225, 0.07], [45, 95, 170, 0.32], [120, 165, 220, 0.20],
    'rgba(45,95,170,0.60)', '#2d5faa', '#5f8fd0', '#a9c8ec'),
  T(8, 'rain-green', 'စိမ်းလန်းမိုးလ', 'Green rains', 'rain-leaf',
    [74, 180, 130, 0.12], [140, 200, 220, 0.07], [30, 150, 105, 0.28], [120, 195, 215, 0.18],
    'rgba(30,150,105,0.55)', '#14906b', '#3d9bd6', '#7ed3a6'),
  T(9, 'transition', 'ရာသီအကူးအပြောင်း', 'Season turns', 'leaf-drop',
    [64, 180, 170, 0.10], [250, 200, 90, 0.09], [20, 150, 145, 0.26], [248, 190, 80, 0.22],
    'rgba(20,150,145,0.50)', '#0f8a82', '#e8930c', '#f6c453'),
  T(10, 'thadingyut', 'သီတင်းကျွတ်', 'Thadingyut lights', 'lantern',
    [124, 92, 200, 0.11], [251, 190, 80, 0.10], [100, 70, 180, 0.28], [250, 180, 70, 0.24],
    'rgba(150,110,60,0.60)', '#d97706', '#dc2626', '#fbbf24'),
  T(11, 'tazaungdaing', 'တန်ဆောင်တိုင်', 'Tazaungdaing balloons', 'balloon',
    [90, 150, 225, 0.11], [251, 176, 90, 0.09], [60, 120, 205, 0.28], [250, 165, 75, 0.22],
    'rgba(60,120,205,0.55)', '#dc2626', '#f59e0b', '#2563eb'),
  T(12, 'christmas', 'ခရစ္စမတ်', 'Christmas', 'christmas',
    [22, 140, 95, 0.11], [220, 60, 70, 0.07], [10, 115, 80, 0.30], [215, 55, 65, 0.20],
    'rgba(10,115,80,0.60)', '#0a7350', '#dc2626', '#eab308'),
];

/** Theme for a 0-indexed month (Date.getMonth()). */
export function monthThemeForMonth0(month0: number): MonthTheme {
  return MONTH_THEMES[((month0 % 12) + 12) % 12];
}

/** Theme for an ISO date's own month. */
export function monthThemeForDate(dateStr: string): MonthTheme {
  return monthThemeForMonth0(parseInt(dateStr.slice(5, 7), 10) - 1);
}

export const rgbaCss = (c: Rgba): string => `rgba(${c[0]},${c[1]},${c[2]},${c[3]})`;

export const monthWashCss = (t: MonthTheme): string =>
  `linear-gradient(150deg, ${rgbaCss(t.washA)} 0%, ${rgbaCss(t.washB)} 100%)`;

export const monthHeaderCss = (t: MonthTheme): string =>
  `linear-gradient(90deg, ${rgbaCss(t.headA)} 0%, ${rgbaCss(t.headB)} 100%)`;

export type SpecialDayKind =
  | 'new-year'
  | 'valentine'
  | 'thingyan'
  | 'myanmar-new-year'
  | 'thadingyut'
  | 'tazaungdaing'
  | 'christmas';

/**
 * The special art for one ISO date, or null. Fixed Gregorian days
 * by the calendar itself; the Myanmar festivals only where the
 * app's holiday data puts them (the real Thingyan core days and
 * the real full moons — bridge "(additional holiday)" days get
 * the plain month theme, so the lantern never claims a wrong day).
 */
export function specialDayFor(dateStr: string): SpecialDayKind | null {
  const md = dateStr.slice(5);
  if (md === '12-25') return 'christmas';
  if (md === '02-14') return 'valentine';
  if (md === '01-01') return 'new-year';
  const holiday = holidayOn(dateStr);
  if (!holiday) return null;
  const names = holiday.nameEn.split(' / ');
  if (names.includes("Myanmar New Year's Day")) return 'myanmar-new-year';
  if (names.includes('Thingyan Eve') || names.includes('Thingyan Day')) return 'thingyan';
  if (names.includes('Full Moon Day of Thadingyut')) return 'thadingyut';
  if (names.includes('Full Moon Day of Tazaungmone')) return 'tazaungdaing';
  return null;
}
