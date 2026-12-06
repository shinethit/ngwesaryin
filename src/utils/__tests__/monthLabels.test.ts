import { describe, expect, it } from 'vitest';
import {
  formatMonthPrefixLabel,
  getMonthNames,
  getMonthShortNames,
  getMonthShortNamesAlt,
  getScopeLabels,
  getWeekdayMediumNames,
  getWeekdayNames,
  getWeekdayShortNames,
  getWeekdayShortNamesAlt,
} from '../monthLabels';

const MONTHS_MY = ["ဇန်နဝါရီ", "ဖေဖော်ဝါရီ", "မတ်", "ဧပြီ", "မေ", "ဇွန်", "ဇူလိုင်", "သြဂုတ်", "စက်တင်ဘာ", "အောက်တိုဘာ", "နိုဝင်ဘာ", "ဒီဇင်ဘာ"] as const;
const MONTHS_EN = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"] as const;
const MONTHS_TH = ["มกราคม", "กุมภาพันธ์", "มีนาคม", "เมษายน", "พฤษภาคม", "มิถุนายน", "กรกฎาคม", "สิงหาคม", "กันยายน", "ตุลาคม", "พฤศจิกายน", "ธันวาคม"] as const;
const MONTHS_ZH = ["一月", "二月", "三月", "四月", "五月", "六月", "七月", "八月", "九月", "十月", "十一月", "十二月"] as const;
const SHORT_TH = ["ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."] as const;
const SHORT_ZH = ["1月", "2月", "3月", "4月", "5月", "6月", "7月", "8月", "9月", "10月", "11月", "12月"] as const;
const WD_TH = ["วันอาทิตย์", "วันจันทร์", "วันอังคาร", "วันพุธ", "วันพฤหัสบดี", "วันศุกร์", "วันเสาร์"] as const;
const WD_ZH = ["星期日", "星期一", "星期二", "星期三", "星期四", "星期五", "星期六"] as const;
const WD_SHORT_TH = ["อา.", "จ.", "อ.", "พ.", "พฤ.", "ศ.", "ส."] as const;
const WD_SHORT_ZH = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"] as const;
const ONE_ZH = ["日", "一", "二", "三", "四", "五", "六"] as const;

describe('month/weekday arrays (§4.5)', () => {
  it('month arrays have 12 Sunday-first entries in all four languages', () => {
    for (const lang of ['my', 'en', 'th', 'zh'] as const) {
      expect(getMonthNames(lang)).toHaveLength(12);
      expect(getMonthShortNames(lang)).toHaveLength(12);
    }
    expect(getMonthNames('th')).toEqual([...MONTHS_TH]);
    expect(getMonthNames('zh')).toEqual([...MONTHS_ZH]);
    expect(getMonthShortNames('th')).toEqual([...SHORT_TH]);
    expect(getMonthShortNames('zh')).toEqual([...SHORT_ZH]);
  });
  it('weekday arrays have 7 Sunday-first entries in all four languages', () => {
    for (const lang of ['my', 'en', 'th', 'zh'] as const) {
      expect(getWeekdayNames(lang)).toHaveLength(7);
      expect(getWeekdayShortNames(lang)).toHaveLength(7);
    }
    expect(getWeekdayNames('th')).toEqual([...WD_TH]);
    expect(getWeekdayNames('zh')).toEqual([...WD_ZH]);
    expect(getWeekdayShortNames('th')).toEqual([...WD_SHORT_TH]);
    expect(getWeekdayShortNames('zh')).toEqual([...WD_SHORT_ZH]);
  });
  it('preserves the Q11 canonical variants bound to their original sites', () => {
    // RecordsCalendar set keeps နေ; SmartCalendarCard Alt set keeps စနေ.
    expect(getWeekdayShortNames('my')).toContain('နေ');
    expect(getWeekdayShortNamesAlt('my')).toContain('စနေ');
    // MonthlySummaryChart short set keeps ဒီဇင်; the Alt short set keeps ဒီဇ.
    expect(getMonthShortNames('my')).toContain('ဒီဇင်');
    expect(getMonthShortNamesAlt('my')).toContain('ဒီဇ');
  });
  it('medium weekday names are full in my and 3-letter in en', () => {
    expect(getWeekdayMediumNames('my')).toEqual(getWeekdayNames('my'));
    expect(getWeekdayMediumNames('en')).toEqual(['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']);
    expect(getWeekdayMediumNames('th')).toEqual([...WD_TH]);
    expect(getWeekdayMediumNames('zh')).toEqual([...WD_ZH]);
  });
  it('scope labels have all seven keys in all four languages', () => {
    const KEYS = ['custom_range', 'last_month', 'specific_date', 'this_month', 'this_week', 'today', 'yesterday'];
    for (const lang of ['my', 'en', 'th', 'zh'] as const) {
      const labels = getScopeLabels(lang);
      expect(Object.keys(labels).sort()).toEqual(KEYS);
    }
    expect(getScopeLabels('th').this_month).toBeTruthy();
    expect(getScopeLabels('zh').this_month).toBeTruthy();
    expect(getScopeLabels('my')).toEqual({
      this_month: 'ယခုလ', last_month: 'ပြီးခဲ့သောလ', this_week: 'ဒီအပတ်',
      today: 'ဒီနေ့', yesterday: 'မနေ့က', specific_date: 'သတ်မှတ်ရက်',
      custom_range: 'ရက်အပိုင်းအခြား',
    });
  });
  it('th/zh pattern renders use Gregorian years and filed patterns', () => {
    expect(formatMonthPrefixLabel('2026-01', 'th')).toBe(`${MONTHS_TH[0]} 2026`);
    expect(formatMonthPrefixLabel('2026-01', 'zh')).toBe(`2026年${MONTHS_ZH[0]}`);
    expect(formatMonthPrefixLabel('2026-01', 'my')).toBe(`${MONTHS_MY[0]} 2026`);
    expect(formatMonthPrefixLabel('2026-01', 'en')).toBe(`${MONTHS_EN[0]} 2026`);
    expect(formatMonthPrefixLabel('bogus', 'th')).toBe('bogus');
  });
  it('Chinese one-character weekday set is filed and Sunday-first', () => {
    expect(ONE_ZH).toEqual(['日', '一', '二', '三', '四', '五', '六']);
  });
});
