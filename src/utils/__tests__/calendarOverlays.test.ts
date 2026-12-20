// [v7.7.0] Calendar overlay data tests: market rotation (anchor +
// printed-2027 spot rows), embedded 2026/2027 holiday tables (exact
// date lists), derived certain rules verified in both embedded
// years, no guessed holidays outside the embedded years, and toggle
// persistence. No path comparisons in this file.
import { describe, expect, it } from 'vitest';
import {
  CALENDAR_OVERLAYS_KEY,
  DEFAULT_CALENDAR_OVERLAYS,
  derivedHolidaysForYear,
  holidayOn,
  holidaysForYear,
  loadCalendarOverlays,
  marketTownFor,
  parseCalendarOverlays,
  saveCalendarOverlays,
} from '../calendarOverlays';
import { myanmarDateForIso } from '../myanmarCalendar';

describe('market rotation', () => {
  it('anchor 2025-01-01 is ရွှေညောင် and the cycle order holds', () => {
    expect(marketTownFor('2025-01-01').nameMy).toBe('ရွှေညောင်');
    expect(marketTownFor('2025-01-02').nameMy).toBe('ညောင်ရွှေ');
    expect(marketTownFor('2025-01-03').nameMy).toBe('ဟိုပုံး');
    expect(marketTownFor('2025-01-04').nameMy).toBe('တောင်ကြီး');
    expect(marketTownFor('2025-01-05').nameMy).toBe('တောင်နီ');
    expect(marketTownFor('2025-01-06').nameMy).toBe('ရွှေညောင်');
    // Before the anchor the rotation still resolves.
    expect(marketTownFor('2024-12-31').nameMy).toBe('တောင်နီ');
  });

  it('printed 2027 calendar spot rows', () => {
    const spots: [string, string][] = [
      ['2027-01-01', 'ရွှေညောင်'],
      ['2027-01-04', 'တောင်ကြီး'],
      ['2027-04-01', 'ရွှေညောင်'],
      ['2027-04-13', 'ဟိုပုံး'],
      ['2027-10-01', 'တောင်ကြီး'],
      ['2027-10-15', 'ဟိုပုံး'],
      ['2027-12-01', 'တောင်နီ'],
      ['2027-12-24', 'ဟိုပုံး'],
      ['2027-12-25', 'တောင်ကြီး'],
      ['2027-12-26', 'တောင်နီ'],
    ];
    for (const [iso, town] of spots) {
      expect(marketTownFor(iso).nameMy, iso).toBe(town);
    }
  });

  it('spelling is ဟိုပုံး (never ဟတ်ပိုး) and the panel names are full', () => {
    expect(marketTownFor('2027-04-13').panelMy).toBe('ဟိုပုံးဈေး');
    expect(marketTownFor('2027-04-13').panelEn).toBe('Hopone market');
    const fifth = marketTownFor('2027-12-01');
    expect(fifth.nameMy).toBe('တောင်နီ');
    expect(fifth.panelMy).toBe('တောင်နီ/မိုင်းသောက် ဈေး');
    expect(fifth.panelEn).toBe('Taung Ni / Mine Thauk market');
    expect(marketTownFor('2027-01-04').isTaunggyi).toBe(true);
    expect(marketTownFor('2027-01-01').isTaunggyi).toBe(false);
  });
});

describe('embedded official holidays', () => {
  it('2027 has exactly the 32 dated Gazette holidays', () => {
    expect(holidaysForYear(2027).map((x) => x.date)).toEqual([
      '2027-01-01', '2027-01-04', '2027-01-08', '2027-02-07',
      '2027-02-12', '2027-03-01', '2027-03-02', '2027-03-22',
      '2027-03-27', '2027-04-10', '2027-04-11', '2027-04-12',
      '2027-04-13', '2027-04-14', '2027-04-15', '2027-04-16',
      '2027-04-17', '2027-04-18', '2027-05-01', '2027-05-20',
      '2027-05-21', '2027-07-18', '2027-07-19', '2027-10-14',
      '2027-10-15', '2027-10-16', '2027-11-13', '2027-11-22',
      '2027-11-23', '2027-12-25', '2027-12-27', '2027-12-28',
    ]);
    // Eid al-Adha / Deepavali 2027 are TBD: no forecast dates embedded.
    const names = holidaysForYear(2027).map((x) => x.nameEn).join(' ');
    expect(names).not.toContain('Eid');
    expect(names).not.toContain('Deepavali');
  });

  it('2026 has exactly 32 days incl. confirmed Eid and Deepavali', () => {
    expect(holidaysForYear(2026).map((x) => x.date)).toEqual([
      '2026-01-01', '2026-01-02', '2026-01-04', '2026-02-12',
      '2026-02-13', '2026-02-16', '2026-02-17', '2026-03-02',
      '2026-03-27', '2026-04-03', '2026-04-11', '2026-04-12',
      '2026-04-13', '2026-04-14', '2026-04-15', '2026-04-16',
      '2026-04-17', '2026-04-18', '2026-04-19', '2026-04-30',
      '2026-05-01', '2026-05-28', '2026-07-19', '2026-07-29',
      '2026-10-25', '2026-10-26', '2026-10-27', '2026-11-08',
      '2026-11-23', '2026-11-24', '2026-12-04', '2026-12-25',
    ]);
    expect(holidayOn('2026-05-28')?.nameEn).toBe('Eid al-Adha');
    expect(holidayOn('2026-11-08')?.nameEn).toBe('Deepavali');
    expect(holidayOn('2027-04-13')?.nameMy).toBe('သင်္ကြန်အကြိုနေ့');
    expect(holidayOn('2027-04-17')?.nameEn).toBe("Myanmar New Year's Day");
    expect(holidayOn('2027-06-15')).toBeNull();
  });
});

describe('derived certain rules', () => {
  it('National Day is Tazaungmone waning 10 in both embedded years', () => {
    for (const iso of ['2026-12-04', '2027-11-23']) {
      const md = myanmarDateForIso(iso);
      expect(md.monthIndex, iso).toBe(8);
      expect(md.phase, iso).toBe('waning');
      expect(md.day, iso).toBe(10);
      const derived = derivedHolidaysForYear(Number(iso.slice(0, 4)));
      expect(derived.some((x) => x.date === iso && x.nameEn.includes('National Day'))).toBe(true);
    }
  });

  it('Kayin New Year is Pyatho waxing 1 in both embedded years', () => {
    for (const iso of ['2027-01-08', '2027-12-28']) {
      const md = myanmarDateForIso(iso);
      expect(md.monthIndex, iso).toBe(10);
      expect(md.phase, iso).toBe('waxing');
      expect(md.day, iso).toBe(1);
    }
    const derived2027 = derivedHolidaysForYear(2027);
    expect(derived2027.some((x) => x.date === '2027-01-08')).toBe(true);
    expect(derived2027.some((x) => x.date === '2027-12-28')).toBe(true);
    // The Dec 27 companion is a bridge day: embedded only, not derived.
    expect(derived2027.some((x) => x.date === '2027-12-27')).toBe(false);
    // No Kayin New Year falls in 2026.
    expect(derivedHolidaysForYear(2026).some((x) => x.nameEn.includes('Kayin'))).toBe(false);
  });

  it('Thingyan core comes from the computed year turn', () => {
    for (const year of [2026, 2027, 2028]) {
      const derived = derivedHolidaysForYear(year);
      const core = derived.filter((x) => x.nameEn.startsWith('Thingyan') || x.nameEn.includes("New Year's Day") && x.date.includes('-04-'));
      expect(core.map((x) => x.date), String(year)).toEqual([
        `${year}-04-13`, `${year}-04-14`, `${year}-04-15`,
        `${year}-04-16`, `${year}-04-17`,
      ]);
    }
  });

  it('outside embedded years: certain rules only, nothing guessed', () => {
    const derived2028 = holidaysForYear(2028);
    const dates = derived2028.map((x) => x.date);
    // Fixed Gregorian + full-moon + Thingyan core are present.
    expect(dates).toContain('2028-01-01');
    expect(dates).toContain('2028-01-04');
    expect(dates).toContain('2028-12-25');
    expect(derived2028.some((x) => x.nameEn === 'Full Moon Day of Thadingyut')).toBe(true);
    // Announced/bridge days never appear as derived guesses.
    const names = derived2028.map((x) => x.nameEn).join(' ');
    expect(names).not.toContain('Eid');
    expect(names).not.toContain('Deepavali');
    expect(names).not.toContain('Chinese New Year');
    expect(names).not.toContain('Good Friday');
    expect(names).not.toContain('additional holiday');
  });

  it('same-day derived holidays merge names (2026-03-02)', () => {
    const entry = derivedHolidaysForYear(2026).find((x) => x.date === '2026-03-02');
    expect(entry?.nameEn).toBe("Peasants' Day / Full Moon Day of Tabaung");
  });
});

describe('toggle persistence', () => {
  it('defaults all ON and parses stored choices defensively', () => {
    expect(DEFAULT_CALENDAR_OVERLAYS).toEqual({ market: true, myanmar: true, holidays: true, sabbath: true, yatYaza: false, naga: false, planner: true });
    expect(parseCalendarOverlays(null)).toEqual(DEFAULT_CALENDAR_OVERLAYS);
    expect(parseCalendarOverlays('not json')).toEqual(DEFAULT_CALENDAR_OVERLAYS);
    expect(parseCalendarOverlays('{"market":false}')).toEqual({
      market: false, myanmar: true, holidays: true, sabbath: true, yatYaza: false, naga: false, planner: true,
    });
    expect(parseCalendarOverlays('{"market":false,"myanmar":false,"holidays":false}')).toEqual({
      market: false, myanmar: false, holidays: false, sabbath: true, yatYaza: false, naga: false, planner: true,
    });
  });

  it('load/save round-trip through the per-device key', () => {
    const store = new Map<string, string>();
    const storage = {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => { store.set(k, v); },
    };
    expect(loadCalendarOverlays(storage)).toEqual(DEFAULT_CALENDAR_OVERLAYS);
    saveCalendarOverlays({ market: false, myanmar: true, holidays: false, sabbath: true, yatYaza: false, naga: false, planner: true }, storage);
    expect(store.has(CALENDAR_OVERLAYS_KEY)).toBe(true);
    expect(CALENDAR_OVERLAYS_KEY).toBe('ngwe_calendar_overlays');
    expect(loadCalendarOverlays(storage)).toEqual({
      market: false, myanmar: true, holidays: false, sabbath: true, yatYaza: false, naga: false, planner: true,
    });
    expect(loadCalendarOverlays(null)).toEqual(DEFAULT_CALENDAR_OVERLAYS);
  });
});
