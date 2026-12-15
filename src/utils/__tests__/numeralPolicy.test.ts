import { describe, expect, it } from 'vitest';
import { fmtCount, parseMyanmarNumber } from '../myanmarDigits';
import { formatDateDisplay, formatMMK, formatShortDate } from '../formatters';

// Numeral policy (localization audit §8): money/percent Latin always,
// prose counts Myanmar digits in Myanmar UI, Latin otherwise.
describe('numeral policy', () => {
  it('fmtCount: Myanmar digits for my, Latin for en/th/zh, grouped', () => {
    expect(fmtCount(30, 'my')).toBe('၃၀');
    expect(fmtCount(1500, 'my')).toBe('၁,၅၀၀');
    expect(fmtCount(1500, 'en')).toBe('1,500');
    expect(fmtCount(1500, 'th')).toBe('1,500');
    expect(fmtCount(0, 'my')).toBe('၀');
    expect(fmtCount(Number.NaN, 'my')).toBe('—');
  });

  it('formatMMK is Latin always (no Myanmar branch)', () => {
    expect(formatMMK(2000)).toBe('2,000 MMK');
    expect(formatMMK(-1507502)).toBe('-1,507,502 MMK');
  });

  it('prose date Myanmar digits in my, Latin in en; short date Latin', () => {
    expect(formatDateDisplay('2026-12-16', 'my')).toBe('၂၀၂၆ ခုနှစ်၊ ၁၂ လ၊ ၁၆ ရက်');
    expect(formatDateDisplay('2026-12-16', 'en')).toBe('16 Dec 2026');
    expect(formatShortDate('2026-12-16')).toBe('16/12/2026');
  });

  it('parseMyanmarNumber accepts Myanmar-digit input (type=text fields)', () => {
    expect(parseMyanmarNumber('၅၀၀၀၀')).toBe(50000);
    expect(parseMyanmarNumber('၃.၅')).toBe(3.5);
    expect(parseMyanmarNumber('၅')).toBe(5);
  });
});
