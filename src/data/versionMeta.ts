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

export const CURRENT_APP_VERSION = 'v7.6.99';
export const CURRENT_BUILD_NUMBER = 413;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.6.99',
  buildNumber: 413,
  releaseDate: '2026-12-13',
  releaseTime: '12:00 PM (MMT)',
  titleMy: "ရွှေနှင့်ခရမ်း အဓိကအရောင်၊ အကြွေးအဝါရောင်၊ လမ်းညွှန်အသစ်နှင့် လက်ကျန်အနှုတ် ပြင်ဆင်မှု",
  titleEn: "Gold + purple main colours, yellow debts, new guide topics and the negative-balance edit fix",
  tag: 'feature',
  tagLabelMy: 'Feature အသစ်',
  tagLabelEn: 'New Feature',
  descriptionMy: "ရွှေရောင်နှင့် ခရမ်းရောင်ကို အဓိကအရောင်အဖြစ် ထားလိုက်ပါပြီ — အစိမ်းရောင်ကို ဝင်ငွေ/အောင်မြင်မှုနေရာမှာသာ သုံးပြီး၊ အကြွေးကို အဝါရောင်/ပန်းရောင်ဖြင့် ခွဲထားပါတယ်။ လမ်းညွှန် ခေါင်းစဉ် ၁၅ ခုနှင့် ဆောင်းပါး ၅ ပုဒ် အသစ်ပါဝင်ပြီး၊ လက်ကျန်အနှုတ် ပိုက်ဆံအိတ်ကို ပြင်ဆင်နိုင်ပါပြီ။ အပြင်အဆင်ကို လုံးဝ မထိထားပါ။",
  descriptionEn: "Gold and purple are now the main colours — green is kept only for money in and success, and debts are split yellow/rose. Fifteen new guide topics and five new Learn articles are included, and negative-balance wallets can be edited again. Layout is completely untouched.",
  changesMy: [
    "ဘာကြောင့် ဖြစ်ရတာလဲ — အဓိကအရောင်မှာ အစိမ်းရောင် ကျန်နေခဲ့ပြီး၊ အကြွေးကလည်း ဝင်ငွေနဲ့ အရောင်တူနေခဲ့ပါတယ် — ရရန်ရှိနဲ့ ပေးရန်ရှိကို အရောင်နဲ့ ခွဲမရခဲ့ပါ။ လက်ကျန်အနှုတ်ဖြစ်နေတဲ့ ပိုက်ဆံအိတ်ကိုလည်း ကဏ္ဍပြင်တာတောင် ပြင်မရခဲ့ပါ။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — ရွှေရောင် (amber) နဲ့ ခရမ်းရောင် (#8806CE) ကို အဓိကအရောင်အဖြစ် ထားလိုက်ပါပြီ — အစိမ်းရောင်ကိုတော့ ဝင်ငွေ/အောင်မြင်မှုနေရာမှာသာ သုံးပါတယ်။ စုငွေအိုး 'ထည့်မည်' နဲ့ Premium မျက်နှာပြင်တို့ကို ရွှေရောင်ဖြင့် ထားပါတယ်။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — အကြွေးကို အဝါရောင် (ရရန်ရှိ) နဲ့ ပန်းရောင် (ပေးရန်ရှိ) ဖြင့် ခွဲထားလိုက်ပါပြီ — ရက်လွန်တာကို အနီရောင် ဆက်ထားပြီး၊ ဦးတည်ချက်စာသားနဲ့ မြှားသင်္ကေတတွေလည်း အမြဲပါတယ်။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — အသုံးပြုသူ လမ်းညွှန်မှာ ခေါင်းစဉ် ၁၅ ခု အသစ်နဲ့ ပညာပေး ဆောင်းပါး ၅ ပုဒ် ထည့်ထားပါပြီ။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — လက်ကျန်အနှုတ် ပိုက်ဆံအိတ်ကို ပြင်တဲ့အခါ အနှုတ်လက်ကျန်ကြောင့် တားမြစ်ခြင်း မရှိတော့ပါ (အသစ်ဖွင့်တဲ့ လက်ကျန်အတွက်သာ တားပါတယ်)။",
    "စမ်းသပ်စစ်ဆေးမှု ရလဒ် — ဘာသာစကား လေးမျိုးနှင့် အကျယ် လေးမျိုးတွင် စစ်ဆေးမှုများနှင့် စမ်းသပ်မှု အစုံအလင် အောင်မြင်ထားပါတယ် — ဖုန်းပေါ်မှာ တိုက်ရိုက် စစ်ဆေးရန် ကျန်နေပါသေးတယ်။",
  ],
  changesEn: [
    "Root cause — Green still read as the brand colour, debts shared income's colour so receivable and payable could not be told apart by colour, and a negative-balance wallet could not be edited even for its categories.",
    "How it was fixed — Gold (amber) and purple (#8806CE) are now the main colours — green is kept only for money in and success. The savings-pot Add button and the Premium screens use gold.",
    "How it was fixed — Debts are now yellow (receivable) and rose (payable) — overdue stays red, and direction words plus arrow icons are always shown.",
    "How it was fixed — The User Guide gains 15 new topics and Learn gains 5 new articles.",
    "How it was fixed — Editing a negative-balance wallet is no longer blocked by its balance (the block now applies to opening balances only).",
    "Verification — The full test suite and harness checks across four languages and four widths pass — a direct check on a phone is still owed.",
  ],
  changesTh: [],
  changesZh: [],
};
