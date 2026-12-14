// [v7.7.0] Myanmar calendar engine tests: the real conversion
// functions against the printed 2027 calendar / official holiday
// dates (spec section 3 tables), Thingyan year turns, watat years,
// and the April both-years subtitle. No path comparisons in this
// file, so no Windows separator risk.
import { describe, expect, it } from 'vitest';
import {
  formatMyanmarDate,
  myanmarCellLabel,
  myanmarDateFor,
  myanmarDateForIso,
  myanmarMonthName,
  myanmarMonthSubtitle,
  myanmarYearType,
  thingyanYearTurn,
  toMyanmarDigits,
} from '../myanmarCalendar';

function moonsOfYear(year: number): string[] {
  const out: string[] = [];
  for (let m = 1; m <= 12; m++) {
    const days = new Date(year, m, 0).getDate();
    for (let d = 1; d <= days; d++) {
      const md = myanmarDateFor(year, m, d);
      if (md.phase === 'full' || md.phase === 'new') {
        out.push(
          `${year}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')} ${myanmarMonthName(md, true)} ${md.phase}`,
        );
      }
    }
  }
  return out;
}

describe('Myanmar engine: 2027 full/new moons (printed calendar, 25 dates)', () => {
  it('matches all 25 dates exactly', () => {
    expect(moonsOfYear(2027)).toEqual([
      '2027-01-07 နတ်တော် new',
      '2027-01-22 ပြာသို full',
      '2027-02-06 ပြာသို new',
      '2027-02-21 တပို့တွဲ full',
      '2027-03-07 တပို့တွဲ new',
      '2027-03-22 တပေါင်း full',
      '2027-04-06 တပေါင်း new',
      '2027-04-21 တန်ခူး full',
      '2027-05-05 တန်ခူး new',
      '2027-05-20 ကဆုန် full',
      '2027-06-04 ကဆုန် new',
      '2027-06-19 နယုန် full',
      '2027-07-03 နယုန် new',
      '2027-07-18 ဝါဆို full',
      '2027-08-02 ဝါဆို new',
      '2027-08-17 ဝါခေါင် full',
      '2027-08-31 ဝါခေါင် new',
      '2027-09-15 တော်သလင်း full',
      '2027-09-30 တော်သလင်း new',
      '2027-10-15 သီတင်းကျွတ် full',
      '2027-10-29 သီတင်းကျွတ် new',
      '2027-11-13 တန်ဆောင်မုန်း full',
      '2027-11-28 တန်ဆောင်မုန်း new',
      '2027-12-13 နတ်တော် full',
      '2027-12-27 နတ်တော် new',
    ]);
  });
});

describe('Myanmar engine: 2026 full moons (official holiday dates)', () => {
  it('matches the 2026 full-moon holidays incl. ဒုဝါဆို', () => {
    const full = moonsOfYear(2026).filter((x) => x.endsWith('full'));
    expect(full).toContain('2026-03-02 တပေါင်း full');
    expect(full).toContain('2026-04-30 ကဆုန် full');
    expect(full).toContain('2026-07-29 ဒုဝါဆို full');
    expect(full).toContain('2026-10-26 သီတင်းကျွတ် full');
    expect(full).toContain('2026-11-24 တန်ဆောင်မုန်း full');
    // First Waso full moon exists in the big-watat year too.
    expect(full).toContain('2026-06-29 ပဝါဆို full');
    expect(full).toHaveLength(13);
  });
});

describe('Myanmar engine: Thingyan year turns and watat years', () => {
  it('year increments on Apr 17 in 2025-2028', () => {
    expect(thingyanYearTurn(2025)).toBe('2025-04-17');
    expect(thingyanYearTurn(2026)).toBe('2026-04-17');
    expect(thingyanYearTurn(2027)).toBe('2027-04-17');
    expect(thingyanYearTurn(2028)).toBe('2028-04-17');
    expect(myanmarDateForIso('2027-04-16').year).toBe(1388);
    expect(myanmarDateForIso('2027-04-17').year).toBe(1389);
  });

  it('watat years 1382-1397', () => {
    expect(myanmarYearType(1382)).toBe('little-watat');
    expect(myanmarYearType(1383)).toBe('regular');
    expect(myanmarYearType(1385)).toBe('big-watat');
    expect(myanmarYearType(1388)).toBe('big-watat');
    expect(myanmarYearType(1389)).toBe('regular');
    expect(myanmarYearType(1391)).toBe('little-watat');
    expect(myanmarYearType(1393)).toBe('big-watat');
    expect(myanmarYearType(1396)).toBe('little-watat');
    expect(myanmarYearType(1397)).toBe('regular');
  });
});

describe('Myanmar engine: sample dates vs printed 2027 calendar', () => {
  it('day-level samples', () => {
    const samples: [string, string, string][] = [
      ['2027-01-01', '၁၃၈၈ နတ်တော် လဆုတ် ၈ ရက်', '1388 Nadaw waning 8'],
      ['2027-01-08', '၁၃၈၈ ပြာသို လဆန်း ၁ ရက်', '1388 Pyatho waxing 1'],
      ['2027-04-01', '၁၃၈၈ တပေါင်း လဆုတ် ၁၀ ရက်', '1388 Tabaung waning 10'],
      ['2027-04-07', '၁၃၈၈ နှောင်းတန်ခူး လဆန်း ၁ ရက်', '1388 Late Tagu waxing 1'],
      ['2027-04-13', '၁၃၈၈ နှောင်းတန်ခူး လဆန်း ၇ ရက်', '1388 Late Tagu waxing 7'],
      ['2027-04-21', '၁၃၈၉ တန်ခူး လပြည့်', '1389 Tagu full moon'],
      ['2027-10-01', '၁၃၈၉ သီတင်းကျွတ် လဆန်း ၁ ရက်', '1389 Thadingyut waxing 1'],
      ['2027-12-01', '၁၃၈၉ နတ်တော် လဆန်း ၃ ရက်', '1389 Nadaw waxing 3'],
      ['2026-07-29', '၁၃၈၈ ဒုဝါဆို လပြည့်', '1388 Second Waso full moon'],
    ];
    for (const [iso, my, en] of samples) {
      const md = myanmarDateForIso(iso);
      expect(formatMyanmarDate(md, true), iso).toBe(my);
      expect(formatMyanmarDate(md, false), iso).toBe(en);
    }
  });

  it('cell labels: numeral, full and new words', () => {
    expect(myanmarCellLabel(myanmarDateForIso('2027-04-13'), true)).toBe('၇');
    expect(myanmarCellLabel(myanmarDateForIso('2027-04-13'), false)).toBe('7');
    expect(myanmarCellLabel(myanmarDateForIso('2027-04-21'), true)).toBe('လပြည့်');
    expect(myanmarCellLabel(myanmarDateForIso('2027-04-21'), false)).toBe('Full');
    expect(myanmarCellLabel(myanmarDateForIso('2027-04-06'), true)).toBe('လကွယ်');
    expect(myanmarCellLabel(myanmarDateForIso('2027-04-06'), false)).toBe('New');
    expect(toMyanmarDigits(1388)).toBe('၁၃၈၈');
  });
});

describe('Myanmar subtitle: both years when the month straddles Thingyan', () => {
  it('April 2027 shows 1388-89 and all spanned months', () => {
    expect(myanmarMonthSubtitle(2027, 3, true)).toBe(
      'မြန်မာ ၁၃၈၈–၈၉ · တပေါင်း / နှောင်းတန်ခူး / တန်ခူး',
    );
    expect(myanmarMonthSubtitle(2027, 3, false)).toBe(
      'Myanmar 1388–89 · Tabaung / Late Tagu / Tagu',
    );
  });

  it('a non-straddling month shows one year', () => {
    const jan = myanmarMonthSubtitle(2027, 0, false);
    expect(jan.startsWith('Myanmar 1388 · ')).toBe(true);
    expect(jan).not.toContain('–');
    const may = myanmarMonthSubtitle(2027, 4, true);
    expect(may.startsWith('မြန်မာ ၁၃၈၉ · ')).toBe(true);
  });
});
