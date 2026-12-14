// [v7.5.77 GUIDE-REWRITE-7577] Regression: the User Guide must match the
// current app. Reads UserGuideModal.tsx as text and asserts the corrected
// strings are present and the stale/false strings are gone.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';

const GUIDE_SRC = readFileSync(
  new URL('../../components/UserGuideModal.tsx', import.meta.url),
  'utf8',
);

describe('User Guide v7.5.77 — matches the current app', () => {
  it('budget model is multi-category with an 80% warning (no 75%)', () => {
    expect(GUIDE_SRC).toContain('ကဏ္ဍ တစ်ခုထက်ပို၍ ရွေးနိုင်သည်');
    expect(GUIDE_SRC).toContain('၈၀% ရောက်ရှိ');
    expect(GUIDE_SRC).not.toContain('၇၅%');
    expect(GUIDE_SRC).not.toContain('ဘတ်ဂျက်နှင့် စာရင်းဇယား');
  });
  it('plan limits are stated (Guest 15 / Free 150 per month)', () => {
    expect(GUIDE_SRC).toContain('၁၅ ခု');
    expect(GUIDE_SRC).toContain('၁၅၀');
    expect(GUIDE_SRC).not.toContain('full functionality');
  });
  it('export is Premium-only and in the right places', () => {
    expect(GUIDE_SRC).toContain('Excel / CSV ထုတ်ယူမည်');
    expect(GUIDE_SRC).toContain('Premium အသုံးပြုသူများသာ');
  });
  it('features that do not exist are not claimed', () => {
    expect(GUIDE_SRC).not.toContain('စလစ်/ပြေစာ ပုံများ');
    expect(GUIDE_SRC).not.toContain('receipt images');
    expect(GUIDE_SRC).not.toContain('အတိုးနှုန်းများကို သတ်မှတ်နိုင်သည်');
    expect(GUIDE_SRC).not.toContain('optional interest');
  });
  it('button names match the real UI', () => {
    expect(GUIDE_SRC).toContain('+ ငွေဆပ်မည်');
    expect(GUIDE_SRC).not.toContain('+ ပြန်ဆပ်မည်');
    expect(GUIDE_SRC).toContain('အပြည့်အဝခွင့်ပြု');
    expect(GUIDE_SRC).toContain('လျှို့ဝှက်နံပါတ် ဖွင့်မည်');
    expect(GUIDE_SRC).toContain('ကိုယ်တိုင် Cloud Sync ပြုလုပ်မည်');
    expect(GUIDE_SRC).not.toContain('App Install ပြုလုပ်ရန်');
    expect(GUIDE_SRC).not.toContain('"PIN သော့" Menu');
    expect(GUIDE_SRC).not.toContain('"+ စာရင်းသစ်"');
    expect(GUIDE_SRC).not.toContain('1-Click Cloud Sync');
  });
  it('missing topics are now covered', () => {
    expect(GUIDE_SRC).toContain("pick('၄။ ဈေးနှုန်း နှိုင်းယှဉ်ခြင်း', '4. Compare Price', lang)");
    expect(GUIDE_SRC).toContain('ကဏ္ဍနှင့် ကဏ္ဍခွဲများ စီမံခန့်ခွဲခြင်း');
    expect(GUIDE_SRC).toContain('ယာဉ်၊ ဆီစာရင်းနှင့် ထိန်းသိမ်းမှု');
    expect(GUIDE_SRC).toContain('ဆိုင်လိပ်စာ ရှာဖွေခြင်းနှင့် သိမ်းဆည်းခြင်း');
    expect(GUIDE_SRC).toContain('ပညာပေး ဆောင်းပါးများ ဖတ်ရှုခြင်း');
    expect(GUIDE_SRC).toContain('အကြံပြုချက် ပေးပို့ခြင်း');
  });
});

// [v7.6.99 GUIDE-SPEC §7.3] 15 new topics + 5 Learn articles, exact text.
import { readFileSync as readFileSync7699 } from 'node:fs';
const EDU_SRC_7699 = readFileSync7699(
  new URL('../../data/educationData.ts', import.meta.url),
  'utf8',
);
describe('User Guide v7.7.0 — 15 new topics, 5 new articles', () => {
  it('all 15 new topics are present with exact titles; 49 topics total (v7.7.0 Daily Notes)', () => {
    for (const t of [
      'Dashboard ကို ဖတ်ရှုခြင်းနှင့် Smart Calendar အကျဉ်းချုပ်',
      '၄။ စာရင်းတစ်ခုကို ကဏ္ဍအလိုက် ခွဲရေးခြင်း',
      'ပစ္စည်းအမည် အကြံပြုချက်နှင့် ယခင်ဈေး',
      'ဝင်ငွေ "ဘယ်ကရလဲ" နှင့် ဆိုင်အမည်',
      'စုငွေအိုး (Savings Pots) — ခွဲစုခြင်း',
      'စာရင်းညှိချက် လိုင်းများ — ပိုငွေ / လိုငွေ',
      'ဘတ်ဂျက် အရှိန်နှင့် "ဒါကို ဝယ်လို့ ရနိုင်မလား"',
      'ခံနိုင်ရည်အမှတ်၊ ကာလအကျဉ်းချုပ်နှင့် သုံးစွဲမှုပုံစံ',
      'စာရင်းရှင်းတမ်း (Statement) နှင့် Smart Filters',
      'အိုင်ကွန် ရွေးခြင်း — Live / အရောင် / အဖြူအမည်း',
      'ထပ်နေသော ဆိုင်များ ပေါင်းခြင်း',
      'ဆိုင် Menu ဈေးနှုန်း အသစ် တင်ခြင်း',
      'ဆောင်းပါးအသစ်များ — ငွေကို ကာကွယ်ခြင်း၊ ငွေစီးဆင်းမှု၊ တည်ငြိမ်မှု',
      'ဗားရှင်းအသစ် ရရှိလျှင် Update လုပ်ပုံ',
      'အသိပေးချက် ခေါင်းလောင်း (Bell) ကို ကြည့်ခြင်း',
      'ဆက်တင် ၄ မျိုး ခွဲခြားစီမံခြင်း (Settings Hub)',
    ]) expect(GUIDE_SRC).toContain(t);
    expect(GUIDE_SRC.match(/categoryId: '/g)?.length).toBe(58); // [v7.7.4] 55 + bills / things-to-do / quick-add topics
  });
  it('G-06 pills wording is v7.6.96-onward, never "after this version"', () => {
    expect(GUIDE_SRC).toContain('v7.6.96 မှ စတင်သော စာရင်းညှိချက် လိုင်းများတွင်သာ ပေါ်သည်');
    expect(GUIDE_SRC).toContain('older reconciled lines show no pill');
    expect(GUIDE_SRC).not.toContain('ဤဗားရှင်းနောက်ပိုင်း');
  });
  it('G-09 carries noJump exactly once; the render condition honours it', () => {
    expect(GUIDE_SRC.match(/noJump: true/g)?.length).toBe(1);
    expect(GUIDE_SRC).toContain('!openTopic.noJump');
    expect(GUIDE_SRC).toContain('noJump?: boolean');
    expect(GUIDE_SRC).toContain('စာရင်းရှင်းတမ်း (Statement) နှင့် Smart Filters');
  });
  it('5 new Learn articles exist with the spec ids; 18 articles total', () => {
    for (const id of ['art_protect_money', 'art_pay_yourself_first', 'art_cashflow_basics', 'art_inflation_safety_net', 'art_stability_growing_together']) {
      expect(EDU_SRC_7699).toContain(`id: '${id}'`);
    }
    expect(EDU_SRC_7699.match(/id: 'art_/g)?.length).toBe(18);
    expect(EDU_SRC_7699).toContain('Before You Invest It');
  });
  it('no investment wording in the new articles except the A-04 disclaimer', () => {
    const tail = EDU_SRC_7699.slice(EDU_SRC_7699.indexOf("id: 'art_protect_money'"));
    const stripped = tail
      .replace('Before You Invest It', '')
      .replace('ရင်းနှီးမြှုပ်နှံမှုအကြောင်း ဤအက်ပ်တွင် မပါဝင်ပါ — ဤဆောင်းပါးသည် စုဆောင်းခြင်းအကြောင်းသာ ဖြစ်ပါတယ်။', '')
      .replace('This app has no investment feature — this article is about saving only.', '');
    expect(stripped).not.toMatch(/invest/i);
    expect(tail).toContain('ရင်းနှီးမြှုပ်နှံမှုအကြောင်း ဤအက်ပ်တွင် မပါဝင်ပါ');
    expect(tail).toContain('This app has no investment feature');
  });
});
