// [v7.5.70] Regression: built-in debt pseudo-categories must resolve to
// real display names. The trend chart legend used `cat?.name || catId`,
// which showed the raw key "cat_debt_issued" because debt categories are
// not in the user category list — the helper's built-in map is the fix.
import { describe, it, expect } from 'vitest';
import { formatKyatAmount, formatLakhAmount, formatMMK, getCategoryDisplayName } from '../formatters';

describe('getCategoryDisplayName — debt pseudo-categories (v7.5.70)', () => {
  it('resolves cat_debt_issued in Myanmar', () => {
    expect(getCategoryDisplayName('cat_debt_issued', [], 'my')).toBe('ချေးငွေ ထုတ်ပေးခြင်း');
  });

  it('resolves cat_debt_issued in English', () => {
    expect(getCategoryDisplayName('cat_debt_issued', [], 'en')).toBe('Debt Issued');
  });

  it('resolves cat_debt_received in Myanmar', () => {
    expect(getCategoryDisplayName('cat_debt_received', [], 'my')).toBe('ချေးငွေ ရယူခြင်း');
  });

  it('prefers a real category from the list over the built-in map', () => {
    const cats = [{ id: 'cat_debt_issued', name: 'ကိုယ်ပိုင်အမည်', nameEn: 'Custom Name' }];
    expect(getCategoryDisplayName('cat_debt_issued', cats, 'my')).toBe('ကိုယ်ပိုင်အမည်');
    expect(getCategoryDisplayName('cat_debt_issued', cats, 'en')).toBe('Custom Name');
  });

  it('never returns a raw cat_ key for an unknown id', () => {
    expect(getCategoryDisplayName('cat_mystery_xyz', [], 'my')).not.toContain('cat_');
  });
});

// [i18n84 lakh scaling]
describe('lakh scaling (§4.7)', () => {
  const VECTORS: ReadonlyArray<readonly [number, string, string, string, string]> = [
    [1507502, '15.07502 သိန်း', '15.07502 L', '15.07502 แสน', '150.7502 万'],
    [305000, '3.05 သိန်း', '3.05 L', '3.05 แสน', '30.5 万'],
    [100000, '1 သိန်း', '1 L', '1 แสน', '10 万'],
    [99999, '0.99999 သိန်း', '0.99999 L', '0.99999 แสน', '9.9999 万'],
    [50000, '0.5 သိန်း', '0.5 L', '0.5 แสน', '5 万'],
  ];
  it('formats the §4.7 vector table exactly in all four languages', () => {
    for (const [amount, my, en, th, zh] of VECTORS) {
      expect(formatLakhAmount(amount, 'my')).toBe(my);
      expect(formatLakhAmount(amount, 'en')).toBe(en);
      expect(formatLakhAmount(amount, 'th')).toBe(th);
      expect(formatLakhAmount(amount, 'zh')).toBe(zh);
    }
  });
  it('keeps the Thai number identical to the Myanmar number', () => {
    expect(formatLakhAmount(1507502, 'th').replace(' แสน', '')).toBe(
      formatLakhAmount(1507502, 'my').replace(' သိန်း', ''),
    );
  });
  it('scales only the lakh form in zh (x10); the kyat form never scales', () => {
    expect(formatLakhAmount(305000, 'zh')).toBe('30.5 万');
    expect(formatKyatAmount(305000, 'zh')).toBe('305,000 缅元');
    expect(formatKyatAmount(99999, 'zh')).toBe('99,999 缅元');
    expect(formatKyatAmount(305000, 'my')).toBe('305,000 ကျပ်');
    expect(formatKyatAmount(1507502, 'en')).toBe('1,507,502 MMK');
  });
  it('zero and non-finite amounts are stable in all four languages', () => {
    for (const lang of ['my', 'en', 'th', 'zh'] as const) {
      expect(formatLakhAmount(0, lang)).toBe('0' + (lang === 'my' ? ' သိန်း' : lang === 'en' ? ' L' : lang === 'th' ? ' แสน' : ' 万'));
      expect(formatKyatAmount(0, lang)).toBe('0' + (lang === 'my' ? ' ကျပ်' : lang === 'en' ? ' MMK' : lang === 'th' ? ' จ๊าด' : ' 缅元'));
      expect(formatLakhAmount(NaN, lang)).toBe('—');
      expect(formatLakhAmount(Infinity, lang)).toBe('—');
      expect(formatKyatAmount(NaN, lang)).toBe('—');
      expect(formatKyatAmount(-Infinity, lang)).toBe('—');
    }
  });
  it('formatMMK is unchanged (no language parameter)', () => {
    expect(formatMMK(1507502)).toBe('1,507,502 MMK');
    expect(formatMMK(1507502, true)).toBe('၁,၅၀၇,၅၀၂ ကျပ်');
  });
});
