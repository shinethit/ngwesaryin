// [v7.7.0] Smart Calendar overlay data: the southern Shan market-day
// rotation, Myanmar public holidays, and the per-device toggle
// preferences. Market cycle: a 5-day rotation that never pauses,
// anchored at 2025-01-01 = ရွှေညောင် (verified against the printed
// 2025 and 2027 market-day calendars; the cycle extrapolates by the
// same rule beyond 2027). Holidays: the official 2026 and 2027 lists
// are embedded as data (2027 State Gazette announcement; 2026
// official-notice lists). Outside those years only certain rules are
// derived — fixed Gregorian dates, full-moon holidays, the Thingyan
// core from the computed year turn, National Day (Tazaungmone
// waning 10) and Kayin New Year (Pyatho waxing 1). Bridge/announced
// days (Chinese New Year, Eid al-Adha, Deepavali, Good Friday, extra
// days) appear ONLY in the embedded years; nothing guessed is ever
// presented as official. Toggle preferences persist per-device in
// localStorage (guest mode works; no Firestore change).
import { myanmarDateFor, thingyanYearTurn } from './myanmarCalendar';

// ---------- market-day rotation ----------

export interface MarketTown {
  /** Pill / short name, Myanmar. */
  nameMy: string;
  /** Pill / short name, English. */
  nameEn: string;
  /** Selected-day panel name (with ဈေး / market), Myanmar. */
  panelMy: string;
  /** Selected-day panel name, English. */
  panelEn: string;
  /** တောင်ကြီး gets the amber emphasis pill. */
  isTaunggyi: boolean;
}

export const MARKET_TOWNS: MarketTown[] = [
  { nameMy: 'ရွှေညောင်', nameEn: 'Shwe Nyaung', panelMy: 'ရွှေညောင်ဈေး', panelEn: 'Shwe Nyaung market', isTaunggyi: false },
  { nameMy: 'ညောင်ရွှေ', nameEn: 'Nyaung Shwe', panelMy: 'ညောင်ရွှေဈေး', panelEn: 'Nyaung Shwe market', isTaunggyi: false },
  { nameMy: 'ဟိုပုံး', nameEn: 'Hopone', panelMy: 'ဟိုပုံးဈေး', panelEn: 'Hopone market', isTaunggyi: false },
  { nameMy: 'တောင်ကြီး', nameEn: 'Taunggyi', panelMy: 'တောင်ကြီးဈေး', panelEn: 'Taunggyi market', isTaunggyi: true },
  // Pill shows တောင်နီ (as in the reference printed calendar); the
  // panel gives the full တောင်နီ/မိုင်းသောက် name.
  { nameMy: 'တောင်နီ', nameEn: 'Taung Ni', panelMy: 'တောင်နီ/မိုင်းသောက် ဈေး', panelEn: 'Taung Ni / Mine Thauk market', isTaunggyi: false },
];

const MARKET_ANCHOR_UTC = Date.UTC(2025, 0, 1);

/** Market town for an ISO date (YYYY-MM-DD) by the 5-day rotation. */
export function marketTownFor(iso: string): MarketTown {
  const [y, m, d] = iso.split('-').map((p) => parseInt(p, 10));
  const days = Math.round((Date.UTC(y, m - 1, d) - MARKET_ANCHOR_UTC) / 86400000);
  const index = ((days % 5) + 5) % 5;
  return MARKET_TOWNS[index];
}

// ---------- public holidays ----------

export interface PublicHoliday {
  /** ISO date (YYYY-MM-DD). */
  date: string;
  nameMy: string;
  nameEn: string;
}

function h(date: string, nameMy: string, nameEn: string): PublicHoliday {
  return { date, nameMy, nameEn };
}

// Official 2026 list (32 days). Eid al-Adha May 28 (confirmed by
// immigration/bank notices); Deepavali Nov 8 (Union Government
// Notification 138/2026).
const HOLIDAYS_2026: PublicHoliday[] = [
  h('2026-01-01', 'နိုင်ငံတကာနှစ်သစ်ကူးနေ့', "International New Year's Day"),
  h('2026-01-02', 'နိုင်ငံတကာနှစ်သစ်ကူးနေ့ (အပိုပိတ်ရက်)', "International New Year's Day (additional holiday)"),
  h('2026-01-04', 'လွတ်လပ်ရေးနေ့', 'Independence Day'),
  h('2026-02-12', 'ပြည်ထောင်စုနေ့', 'Union Day'),
  h('2026-02-13', 'ပြည်ထောင်စုနေ့ (အပိုပိတ်ရက်)', 'Union Day (additional holiday)'),
  h('2026-02-16', 'တရုတ်နှစ်သစ်ကူးနေ့ (အပိုပိတ်ရက်)', 'Chinese New Year (additional holiday)'),
  h('2026-02-17', 'တရုတ်နှစ်သစ်ကူးနေ့', 'Chinese New Year'),
  h('2026-03-02', 'တောင်သူလယ်သမားနေ့ / တပေါင်းလပြည့်နေ့', "Peasants' Day / Full Moon Day of Tabaung"),
  h('2026-03-27', 'တပ်မတော်နေ့', 'Armed Forces Day'),
  h('2026-04-03', 'သောကြာနေ့ကြီး', 'Good Friday'),
  h('2026-04-11', 'သင်္ကြန်ရုံးပိတ်ရက်', 'Thingyan holiday'),
  h('2026-04-12', 'သင်္ကြန်ရုံးပိတ်ရက်', 'Thingyan holiday'),
  h('2026-04-13', 'သင်္ကြန်အကြိုနေ့', 'Thingyan Eve'),
  h('2026-04-14', 'သင်္ကြန်အကျနေ့', 'Thingyan Day'),
  h('2026-04-15', 'သင်္ကြန်အကြတ်နေ့', 'Thingyan Day'),
  h('2026-04-16', 'သင်္ကြန်အတက်နေ့', 'Thingyan Day'),
  h('2026-04-17', 'နှစ်ဆန်းတစ်ရက်နေ့', "Myanmar New Year's Day"),
  h('2026-04-18', 'သင်္ကြန်ရုံးပိတ်ရက်', 'Thingyan holiday'),
  h('2026-04-19', 'သင်္ကြန်ရုံးပိတ်ရက်', 'Thingyan holiday'),
  h('2026-04-30', 'ကဆုန်လပြည့်နေ့', 'Full Moon Day of Kason'),
  h('2026-05-01', 'အလုပ်သမားနေ့', 'Labour Day'),
  h('2026-05-28', 'ကုရ်ဘာနီအစ်နေ့', 'Eid al-Adha'),
  h('2026-07-19', 'အာဇာနည်နေ့', "Martyrs' Day"),
  h('2026-07-29', 'ဝါဆိုလပြည့်နေ့', 'Full Moon Day of Waso'),
  h('2026-10-25', 'သီတင်းကျွတ်လပြည့်နေ့ (အပိုပိတ်ရက်)', 'Full Moon Day of Thadingyut (additional holiday)'),
  h('2026-10-26', 'သီတင်းကျွတ်လပြည့်နေ့', 'Full Moon Day of Thadingyut'),
  h('2026-10-27', 'သီတင်းကျွတ်လပြည့်နေ့ (အပိုပိတ်ရက်)', 'Full Moon Day of Thadingyut (additional holiday)'),
  h('2026-11-08', 'ဒီပါဝလီနေ့', 'Deepavali'),
  h('2026-11-23', 'တန်ဆောင်မုန်းလပြည့်နေ့ (အပိုပိတ်ရက်)', 'Full Moon Day of Tazaungmone (additional holiday)'),
  h('2026-11-24', 'တန်ဆောင်မုန်းလပြည့်နေ့', 'Full Moon Day of Tazaungmone'),
  h('2026-12-04', 'အမျိုးသားနေ့', 'National Day'),
  h('2026-12-25', 'ခရစ္စမတ်နေ့', 'Christmas Day'),
];

// Official 2027 list (State Gazette announcement): 34 holidays, 32
// dated + Eid al-Adha and Deepavali to be announced — the two TBD
// days are NOT embedded (no forecast dates are presented as official).
const HOLIDAYS_2027: PublicHoliday[] = [
  h('2027-01-01', 'နိုင်ငံတကာနှစ်သစ်ကူးနေ့', "International New Year's Day"),
  h('2027-01-04', 'လွတ်လပ်ရေးနေ့', 'Independence Day'),
  h('2027-01-08', 'ကရင်နှစ်သစ်ကူးနေ့', 'Kayin New Year Day'),
  h('2027-02-07', 'တရုတ်နှစ်သစ်ကူးနေ့', 'Chinese New Year'),
  h('2027-02-12', 'ပြည်ထောင်စုနေ့', 'Union Day'),
  h('2027-03-01', 'တောင်သူလယ်သမားနေ့ (အပိုပိတ်ရက်)', "Peasants' Day (additional holiday)"),
  h('2027-03-02', 'တောင်သူလယ်သမားနေ့', "Peasants' Day"),
  h('2027-03-22', 'တပေါင်းလပြည့်နေ့', 'Full Moon Day of Tabaung'),
  h('2027-03-27', 'တပ်မတော်နေ့', 'Armed Forces Day'),
  h('2027-04-10', 'သင်္ကြန်ရုံးပိတ်ရက်', 'Thingyan holiday'),
  h('2027-04-11', 'သင်္ကြန်ရုံးပိတ်ရက်', 'Thingyan holiday'),
  h('2027-04-12', 'သင်္ကြန်ရုံးပိတ်ရက်', 'Thingyan holiday'),
  h('2027-04-13', 'သင်္ကြန်အကြိုနေ့', 'Thingyan Eve'),
  h('2027-04-14', 'သင်္ကြန်အကျနေ့', 'Thingyan Day'),
  h('2027-04-15', 'သင်္ကြန်အကြတ်နေ့', 'Thingyan Day'),
  h('2027-04-16', 'သင်္ကြန်အတက်နေ့', 'Thingyan Day'),
  h('2027-04-17', 'နှစ်ဆန်းတစ်ရက်နေ့', "Myanmar New Year's Day"),
  h('2027-04-18', 'သင်္ကြန်ရုံးပိတ်ရက်', 'Thingyan holiday'),
  h('2027-05-01', 'အလုပ်သမားနေ့', 'Labour Day'),
  h('2027-05-20', 'ကဆုန်လပြည့်နေ့', 'Full Moon Day of Kason'),
  h('2027-05-21', 'ကဆုန်လပြည့်နေ့ (အပိုပိတ်ရက်)', 'Full Moon Day of Kason (additional holiday)'),
  h('2027-07-18', 'ဝါဆိုလပြည့်နေ့', 'Full Moon Day of Waso'),
  h('2027-07-19', 'အာဇာနည်နေ့', "Martyrs' Day"),
  h('2027-10-14', 'သီတင်းကျွတ်လပြည့်နေ့ (အပိုပိတ်ရက်)', 'Full Moon Day of Thadingyut (additional holiday)'),
  h('2027-10-15', 'သီတင်းကျွတ်လပြည့်နေ့', 'Full Moon Day of Thadingyut'),
  h('2027-10-16', 'သီတင်းကျွတ်လပြည့်နေ့ (အပိုပိတ်ရက်)', 'Full Moon Day of Thadingyut (additional holiday)'),
  h('2027-11-13', 'တန်ဆောင်မုန်းလပြည့်နေ့', 'Full Moon Day of Tazaungmone'),
  h('2027-11-22', 'အမျိုးသားအောင်ပွဲနေ့ (အပိုပိတ်ရက်)', 'National Victory Day (additional holiday)'),
  h('2027-11-23', 'အမျိုးသားအောင်ပွဲနေ့', 'National Victory Day'),
  h('2027-12-25', 'ခရစ္စမတ်နေ့', 'Christmas Day'),
  h('2027-12-27', 'ကရင်နှစ်သစ်ကူးနေ့ (အပိုပိတ်ရက်)', 'Kayin New Year Day (additional holiday)'),
  h('2027-12-28', 'ကရင်နှစ်သစ်ကူးနေ့', 'Kayin New Year Day'),
];

const EMBEDDED: Record<number, PublicHoliday[]> = {
  2026: HOLIDAYS_2026,
  2027: HOLIDAYS_2027,
};

function isoOf(y: number, m: number, d: number): string {
  return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

function addDaysIso(iso: string, delta: number): string {
  const [y, m, d] = iso.split('-').map((p) => parseInt(p, 10));
  const dt = new Date(Date.UTC(y, m - 1, d + delta));
  return isoOf(dt.getUTCFullYear(), dt.getUTCMonth() + 1, dt.getUTCDate());
}

/**
 * Certain-rule holidays for a Gregorian year (used outside the
 * embedded 2026/2027 lists, and to verify the derived rules against
 * them): fixed Gregorian dates, full-moon holidays, Thingyan core
 * from the computed year turn, National Day (Tazaungmone waning 10),
 * Kayin New Year (Pyatho waxing 1). Same-day holidays merge names.
 */
export function derivedHolidaysForYear(year: number): PublicHoliday[] {
  const byDate = new Map<string, PublicHoliday>();
  const add = (date: string, nameMy: string, nameEn: string) => {
    const existing = byDate.get(date);
    if (!existing) {
      byDate.set(date, h(date, nameMy, nameEn));
      return;
    }
    if (!existing.nameMy.split(' / ').includes(nameMy)) {
      existing.nameMy = `${existing.nameMy} / ${nameMy}`;
    }
    if (!existing.nameEn.split(' / ').includes(nameEn)) {
      existing.nameEn = `${existing.nameEn} / ${nameEn}`;
    }
  };

  // Fixed Gregorian dates.
  add(isoOf(year, 1, 1), 'နိုင်ငံတကာနှစ်သစ်ကူးနေ့', "International New Year's Day");
  add(isoOf(year, 1, 4), 'လွတ်လပ်ရေးနေ့', 'Independence Day');
  add(isoOf(year, 2, 12), 'ပြည်ထောင်စုနေ့', 'Union Day');
  add(isoOf(year, 3, 2), 'တောင်သူလယ်သမားနေ့', "Peasants' Day");
  add(isoOf(year, 3, 27), 'တပ်မတော်နေ့', 'Armed Forces Day');
  add(isoOf(year, 5, 1), 'အလုပ်သမားနေ့', 'Labour Day');
  add(isoOf(year, 7, 19), 'အာဇာနည်နေ့', "Martyrs' Day");
  add(isoOf(year, 12, 25), 'ခရစ္စမတ်နေ့', 'Christmas Day');

  // Thingyan core: New Year day is the computed year turn; the four
  // days before it are အကြို / အကျ / အကြတ် / အတက်.
  const turn = thingyanYearTurn(year);
  add(addDaysIso(turn, -4), 'သင်္ကြန်အကြိုနေ့', 'Thingyan Eve');
  add(addDaysIso(turn, -3), 'သင်္ကြန်အကျနေ့', 'Thingyan Day');
  add(addDaysIso(turn, -2), 'သင်္ကြန်အကြတ်နေ့', 'Thingyan Day');
  add(addDaysIso(turn, -1), 'သင်္ကြန်အတက်နေ့', 'Thingyan Day');
  add(turn, 'နှစ်ဆန်းတစ်ရက်နေ့', "Myanmar New Year's Day");

  // Myanmar-calendar rules, found by scanning the year.
  const fullMoonHolidays: Record<number, [string, string]> = {
    2: ['ကဆုန်လပြည့်နေ့', 'Full Moon Day of Kason'],
    4: ['ဝါဆိုလပြည့်နေ့', 'Full Moon Day of Waso'],
    7: ['သီတင်းကျွတ်လပြည့်နေ့', 'Full Moon Day of Thadingyut'],
    8: ['တန်ဆောင်မုန်းလပြည့်နေ့', 'Full Moon Day of Tazaungmone'],
    12: ['တပေါင်းလပြည့်နေ့', 'Full Moon Day of Tabaung'],
  };
  for (let m = 1; m <= 12; m++) {
    const daysInMonth = new Date(year, m, 0).getDate();
    for (let d = 1; d <= daysInMonth; d++) {
      const md = myanmarDateFor(year, m, d);
      const iso = isoOf(year, m, d);
      if (md.phase === 'full' && fullMoonHolidays[md.monthIndex]) {
        const [nameMy, nameEn] = fullMoonHolidays[md.monthIndex];
        add(iso, nameMy, nameEn);
      }
      // National Day = Tazaungmone waning 10.
      if (md.monthIndex === 8 && md.phase === 'waning' && md.day === 10) {
        add(iso, 'အမျိုးသားနေ့', 'National Day');
      }
      // Kayin New Year = Pyatho waxing 1.
      if (md.monthIndex === 10 && md.phase === 'waxing' && md.day === 1) {
        add(iso, 'ကရင်နှစ်သစ်ကူးနေ့', 'Kayin New Year Day');
      }
    }
  }

  return [...byDate.values()].sort((a, b) => a.date.localeCompare(b.date));
}

/** Holidays for a year: the embedded official list, else derived rules. */
export function holidaysForYear(year: number): PublicHoliday[] {
  return EMBEDDED[year] ?? derivedHolidaysForYear(year);
}

/** The public holiday on an ISO date, or null. */
export function holidayOn(iso: string): PublicHoliday | null {
  const year = parseInt(iso.slice(0, 4), 10);
  return holidaysForYear(year).find((entry) => entry.date === iso) ?? null;
}

// ---------- toggle preferences (per-device localStorage) ----------

export interface CalendarOverlays {
  market: boolean;
  myanmar: boolean;
  holidays: boolean;
  // [v7.7.43] Myanmar calendar add-on chips. Sabbath defaults ON
  // (a plain calendar fact, like the three above); the traditional-
  // belief chips default OFF so the grid stays uncluttered until the
  // user taps them on. Old stored prefs (three keys) keep working:
  // the new keys simply take these defaults.
  sabbath: boolean;
  yatYaza: boolean;
  naga: boolean;
  // [v7.7.73] Planner plans on the Smart Calendar. Defaults ON
  // (the plans are the user's own, like the notes marker); the
  // chip in the second toggle row hides them. Old stored prefs
  // without the key take the default. `sabbath` above stays in
  // the stored shape so old prefs keep parsing, but it is no
  // longer a toggle: the Sabbath dot is an always-on
  // indicator now, like the full/new moon marks.
  planner: boolean;
}

export const CALENDAR_OVERLAYS_KEY = 'ngwe_calendar_overlays';

export const DEFAULT_CALENDAR_OVERLAYS: CalendarOverlays = {
  market: true,
  myanmar: true,
  holidays: true,
  sabbath: true,
  yatYaza: false,
  naga: false,
  planner: true,
};

export function parseCalendarOverlays(raw: string | null): CalendarOverlays {
  if (!raw) return { ...DEFAULT_CALENDAR_OVERLAYS };
  try {
    const parsed = JSON.parse(raw) as Partial<CalendarOverlays>;
    return {
      market: typeof parsed.market === 'boolean' ? parsed.market : true,
      myanmar: typeof parsed.myanmar === 'boolean' ? parsed.myanmar : true,
      holidays: typeof parsed.holidays === 'boolean' ? parsed.holidays : true,
      sabbath: typeof parsed.sabbath === 'boolean' ? parsed.sabbath : true,
      yatYaza: typeof parsed.yatYaza === 'boolean' ? parsed.yatYaza : false,
      naga: typeof parsed.naga === 'boolean' ? parsed.naga : false,
      planner: typeof parsed.planner === 'boolean' ? parsed.planner : true,
    };
  } catch {
    return { ...DEFAULT_CALENDAR_OVERLAYS };
  }
}

interface OverlayStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

function defaultStorage(): OverlayStorage | null {
  try {
    return typeof localStorage !== 'undefined' ? localStorage : null;
  } catch {
    return null;
  }
}

export function loadCalendarOverlays(
  storage: OverlayStorage | null = defaultStorage(),
): CalendarOverlays {
  if (!storage) return { ...DEFAULT_CALENDAR_OVERLAYS };
  try {
    return parseCalendarOverlays(storage.getItem(CALENDAR_OVERLAYS_KEY));
  } catch {
    return { ...DEFAULT_CALENDAR_OVERLAYS };
  }
}

export function saveCalendarOverlays(
  overlays: CalendarOverlays,
  storage: OverlayStorage | null = defaultStorage(),
): void {
  if (!storage) return;
  try {
    storage.setItem(CALENDAR_OVERLAYS_KEY, JSON.stringify(overlays));
  } catch {
    // Per-device preference only — a storage failure must never break
    // the calendar.
  }
}
