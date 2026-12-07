export interface VersionItem {
  version: string;
  buildNumber: number;
  releaseDate: string;
  releaseTime: string;
  titleMy: string;
  titleEn: string;
  titleTh?: string;
  titleZh?: string;
  tag?: 'current' | 'major' | 'security' | 'fix' | 'feature';
  tagLabelMy: string;
  tagLabelEn: string;
  tagLabelTh?: string;
  tagLabelZh?: string;
  descriptionMy: string;
  descriptionEn: string;
  descriptionTh?: string;
  descriptionZh?: string;
  changesMy: string[];
  changesEn: string[];
  changesTh?: string[];
  changesZh?: string[];
}

export const CURRENT_APP_VERSION = 'v7.6.86';
export const CURRENT_BUILD_NUMBER = 400;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.6.86',
  buildNumber: 400,
  releaseDate: '2026-12-06',
  releaseTime: '12:00 PM (MMT)',
  titleMy: 'နာမည်ရှိရင် Menu Update လုပ်လို့ရပါပြီ',
  titleEn: 'Menu updates now work with just a shop name',
  tag: 'feature',
  tagLabelMy: 'Feature အသစ်',
  tagLabelEn: 'New Feature',
  descriptionMy: 'ဆိုင်နာမည်သက်သက် ရိုက်ထည့်ထားလည်း Menu Update လုပ်လို့ရပါပြီ — အတည်ပြုလိုက်ရင် နာမည်သက်သက် ဆိုင်မှတ်တမ်း အသစ် အလိုအလျောက် ဖန်တီးပြီး Menu ရေးပေးပါတယ်။ အသေးစိတ်ဖြည့်ဖို့ သတိပေးချက်ကတော့ အရင်အတိုင်း ကျန်ပါတယ်။',
  descriptionEn: 'A shop name alone is now enough for a menu update — confirming creates a new name-only private shop record and writes the menu. The fill-in-details reminder stays exactly as before.',
  changesMy: [
    'ဘာကြောင့် ဖြစ်ရတာလဲ — ဆိုင်နာမည်သက်သက် ရိုက်ထည့်ထားတဲ့ စာရင်းမှာ Menu Update လုပ်ဖို့ ဆိုင်အသေးစိတ် (ဖုန်း/လိပ်စာ) ဖြည့်ပြီးမှ ရခဲ့တာမို့၊ အသေးစိတ်မဖြည့်သေးတဲ့ ဆိုင်တွေရဲ့ Menu က အပ်ဒိတ်မဖြစ်ခဲ့ပါဘူး။ ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — နာမည်ရှိရင် Menu Update လုပ်လို့ရပါပြီ — အတည်ပြုလိုက်ရင် နာမည်သက်သက် ကိုယ်ပိုင်ဆိုင်မှတ်တမ်း အသစ် အလိုအလျောက် ဖန်တီးပြီး Menu ရေးပေးပါတယ် — အသေးစိတ်ဖြည့်ဖို့ သတိပေးချက် (အဝါရောင် အမှတ်အသား) ကတော့ အရင်အတိုင်း ကျန်ပါတယ်။ စမ်းသပ်စစ်ဆေးမှု ရလဒ် — ဆိုင်အသစ်၊ ဆိုင်ဟောင်း၊ သတိပေးချက် ငြင်းထားတဲ့ ဆိုင်နဲ့ အများပြင်ဆိုင်တို့ကို မြန်မာ/အင်္ဂလိပ်၊ ဖုန်းအကျယ် နှစ်မျိုးမှာ စစ်ဆေးအတည်ပြုထားပါတယ်။',
  ],
  changesEn: [
    'Root cause — a menu update for a typed shop name needed the shop details (phone/address) filled first, so shops without details never got their menu updated. How it was fixed — a name alone is now enough: confirming creates a new name-only private shop record and writes the menu — the fill-in-details reminder (amber badge) stays exactly as before. Verification — a brand-new shop, an existing shop, a dismissed shop and a public shop were checked in Myanmar and English at two phone widths.',
  ],
  changesTh: [],
  changesZh: [],
};
