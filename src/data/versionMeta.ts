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

export const CURRENT_APP_VERSION = 'v7.6.92';
export const CURRENT_BUILD_NUMBER = 406;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.6.92',
  buildNumber: 406,
  releaseDate: '2026-12-09',
  releaseTime: '12:00 PM (MMT)',
  titleMy: 'Report PDF မှာ Smart Filter များ ထည့်ခြင်း — ကဏ္ဍ၊ အမျိုးအစား၊ ဆိုင်၊ ရှာဖွေစာသား',
  titleEn: 'Smart Filters for the Report PDF — category, type, shop and search',
  tag: 'fix',
  tagLabelMy: 'Bug Fix',
  tagLabelEn: 'Bug Fix',
  descriptionMy: 'Report PDF ထုတ်တဲ့အခါ ကာလ အပြင် ကဏ္ဍ၊ အမျိုးအစား၊ ဆိုင်၊ ရှာဖွေစာသားတို့ဖြင့်ပါ စစ်ထုတ်နိုင်ပါပြီ — PDF ခေါင်းစဉ်မှာ သုံးနေတဲ့ စစ်ထုတ်မှုတွေကို အမြဲ ပြထားပါတယ်။ မျက်နှာပြင် ကတ်တွေရဲ့ စုစုပေါင်းတွေ မပြောင်းပါ။',
  descriptionEn: 'The Report PDF can now be filtered by category, type, shop and search text as well as by period — and the statement header always shows which filters are applied. The on-screen card totals are unchanged.',
  changesMy: [
    'ဘာကြောင့် ဖြစ်ရတာလဲ — Report PDF ထုတ်တဲ့အခါ ကာလ တစ်ခုတည်းနဲ့သာ စစ်ထုတ်လို့ ရပြီး၊ ကဏ္ဍ၊ အမျိုးအစား၊ ဆိုင်၊ ရှာဖွေစာသားတို့ဖြင့် စစ်ထုတ်၍ မရခဲ့ပါ။',
    'ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — Reports tab မှာ စစ်ထုတ်မှု ကတ် အသစ် ထည့်ထားပါပြီ — ကဏ္ဍ + ကဏ္ဍခွဲ အများအပြား ရွေးနိုင်ပြီး၊ အမျိုးအစား (အားလုံး/ဝင်ငွေ/ထွက်ငွေ)၊ ဆိုင် တစ်ခု၊ ရှာဖွေစာသားတို့ဖြင့် PDF ကို စစ်ထုတ်နိုင်ပါပြီ — မျက်နှာပြင် ကတ်တွေရဲ့ စုစုပေါင်းတွေ မပြောင်းပါ။',
    'ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — PDF ခေါင်းစဉ်မှာ သုံးနေတဲ့ စစ်ထုတ်မှုတွေကို အမြဲ ပြထားပါပြီ — စစ်ထုတ်မှု မရှိရင်လည်း “စစ်ထုတ်မှု မရှိပါ” လို့ ပြပါတယ် — Browser print၊ iPhone အစမ်းကြည့်ခြင်းနဲ့ မျှဝေဖိုင် သုံးခုလုံးမှာ အတူတူ ပါပါတယ်။',
    'ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — ကဏ္ဍ စစ်မှုက split မှတ်တမ်းရဲ့ အပိုင်းတိုင်းကို စစ်ပြီး၊ ဆိုင် စစ်မှုက အမည်တူညီမှုကိုသာ သုံးပြီး၊ ရှာဖွေမှုက Records ရှာဖွေမှုနဲ့ အတူတူ ဖြစ်ပါတယ် — ရွေးချယ်မှုတွေ ဆန့်ကျင်နေရင် ဗလာစာရွက် ထွက်ပြီး ခေါင်းစဉ်မှာ အကြောင်းရင်း မြင်ရပါတယ်။',
    'စမ်းသပ်စစ်ဆေးမှု ရလဒ် — Filter တစ်ခုချင်း၊ ပေါင်းစပ်မှုများ၊ ကာလ preset ၈ ခု၊ လမ်းကြောင်း ၃ ခု၊ မျက်နှာပြင် ကတ်များ မပြောင်းခြင်းတို့ကို အလိုအလျောက် စမ်းသပ်မှုများနဲ့ စစ်ဆေးအတည်ပြုထားပါတယ် — ဖုန်းပေါ်မှာ တိုက်ရိုက် စစ်ဆေးရန် ကျန်နေပါသေးတယ်။',
  ],
  changesEn: [
    'Root cause — the Report PDF could only be filtered by period; it could not be filtered by category, type, shop or search text.',
    'How it was fixed — a new Filters card on the Reports tab filters the PDF by multiple categories and sub-categories, by type (All / Income / Expense), by one shop, and by search text — the on-screen card totals are unchanged.',
    'How it was fixed — the statement header always shows the filters in use, including a "No filters applied" line when none are active — identically in the browser print, the iPhone preview, and the shared file.',
    'How it was fixed — the category check reads every slice of a split record, the shop check uses folded-name equality only, and search matches the Records search exactly — a contradictory combination yields an empty statement whose header shows both filters as the explanation.',
    'Verification — single filters, combinations, all 8 period presets, all 3 export paths, and unchanged on-screen totals were checked with automated tests and renders — a direct check on a phone is still owed.',
  ],
  changesTh: [],
  changesZh: [],
};
