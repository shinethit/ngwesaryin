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

export const CURRENT_APP_VERSION = 'v7.7.10';
export const CURRENT_BUILD_NUMBER = 419;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.7.10',
  buildNumber: 419,
  releaseDate: '2026-12-14',
  releaseTime: '12:00 PM (MMT)',
  titleMy: "ကဏ္ဍ အကြံပြုချက်၊ အလေ့အထ ကတ်၊ အရေးပေါ် ရန်ပုံငွေ ခန့်မှန်းချက်နှင့် CSV ကာလ ရွေးချယ်မှု",
  titleEn: "Category suggestions, habit card, emergency-fund estimate and CSV period choice",
  tag: 'feature',
  tagLabelMy: 'Feature အသစ်',
  tagLabelEn: 'New Feature',
  descriptionMy: "ကိုယ့်မှတ်တမ်းအရ ကဏ္ဍ အကြံပြုချက်၊ အေးအေးဆေးဆေး အလေ့အထ ကတ်၊ အရေးပေါ် ရန်ပုံငွေ ခန့်မှန်းချက်နဲ့ စမ်းကြည့်စရာ ဆွဲတံများ၊ မကြာခဏ သုံးတဲ့ ပမာဏသေး ပြသမှု၊ ပင်မမျက်နှာပြင် အမြန်လမ်းကြောင်းနဲ့ ရိုးရှင်းစွာ ပြတဲ့ ရွေးချယ်မှု၊ CSV ကာလ ရွေးချယ်မှုတို့ ပါဝင်ပါတယ်။",
  descriptionEn: "Category suggestions from your own records, a calm habit card, an emergency-fund estimate with what-if sliders, frequent small-spending lines, home-screen shortcuts with a minimal-view toggle, and CSV period choice.",
  changesMy: [
    "ဘာကြောင့် ဖြစ်ရတာလဲ — ကဏ္ဍကို ကိုယ့်မှတ်တမ်းအရ အကြံပြုတာ မရှိခဲ့ပါ၊ အရေးပေါ် ရန်ပုံငွေ ပစ်မှတ်ကို ကိုယ့်သုံးစွဲမှုအရ ခန့်မှန်းတာ မရှိခဲ့ပါ၊ မှတ်တမ်းတင်တဲ့ အလေ့အထကို အေးအေးဆေးဆေး ပြတာ မရှိခဲ့ပါ၊ CSV ထုတ်ရာမှာ ကာလ ရွေးလို့ မရခဲ့ပါ။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — ပစ္စည်း သို့မဟုတ် ဆိုင်အမည် ရေးလိုက်ရင် ကိုယ့်မှတ်တမ်းဟောင်းအရ ကဏ္ဍ အကြံပြုချက် ပေါ်လာပါမယ် — အကြံပြုချက်သာ ဖြစ်ပြီး နှိပ်မှသာ ပြောင်းပါတယ်၊ အလိုအလျောက် မပြောင်းပါ။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — ဖုန်း ပင်မမျက်နှာပြင်ကနေ ထွက်ငွေ/ဝင်ငွေ မှတ်တမ်း တိုက်ရိုက် ဖွင့်နိုင်တဲ့ အမြန်လမ်းကြောင်း ထည့်ထားပြီး၊ ပင်မမျက်နှာပြင်ကို ရိုးရှင်းစွာ ပြတဲ့ ရွေးချယ်မှုလည်း ပါပါတယ်။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — မှတ်တမ်းတင်တဲ့ ရက်အရေအတွက်နဲ့ ဆက်တိုက်ရက်ကို အေးအေးဆေးဆေး ပြတဲ့ ကတ် ထည့်ထားပါတယ် — အပြစ်တင်တဲ့ စကား မပါပါ၊ အသိပေးချက်လည်း မပို့ပါ။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — အရေးပေါ် ရန်ပုံငွေ ပစ်မှတ်ကို ပြီးခဲ့တဲ့ လတွေရဲ့ ပျမ်းမျှ ထွက်ငွေအရ ခန့်မှန်းပေးပြီး၊ လ အရေအတွက်နဲ့ တစ်လ စုမယ့်ပမာဏကို ဆွဲပြီး စမ်းကြည့်နိုင်ပါတယ် — ယူဆချက်ကို ကတ်ထဲမှာ ပြထားပါတယ်။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — သုံးစွဲမှု ပုံစံ ကတ်မှာ မကြာခဏ သုံးတဲ့ ပမာဏသေးတွေကို ထပ်ထည့်ပြထားပြီး၊ အချိန်အလိုက်နဲ့ ဆိုင်အလိုက် တိုးလာမှုကတော့ အရင်အတိုင်း ရှိပါတယ်။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — CSV ထုတ်ရာမှာ အားလုံး/ဒီလ/ပြီးခဲ့တဲ့လ/ဒီနှစ် ကာလကို ရွေးနိုင်ပါပြီ — မှတ်တမ်း အရေအတွက်ကို ကြိုပြထားပြီး၊ ဖိုင်ပုံစံနဲ့ အဆင့်သတ်မှတ်ချက်ကတော့ အရင်အတိုင်းပါ။",
    "စမ်းသပ်စစ်ဆေးမှု ရလဒ် — အကြံပြုကဏ္ဍ၊ အလေ့အထ၊ ရန်ပုံငွေ ခန့်မှန်းချက်၊ ပမာဏသေး ရှာဖွေမှုနဲ့ CSV ကာလတို့ကို အလိုအလျောက် စမ်းသပ်မှုများနဲ့ စစ်ဆေးထားပါတယ် — ဖုန်းပေါ်မှာ တိုက်ရိုက် စစ်ဆေးရန် ကျန်နေပါသေးတယ်။",
  ],
  changesEn: [
    "Root cause — There was no category suggestion from your own records, no emergency-fund target estimated from your own spending, no calm view of your recording habit, and CSV export could not be limited to a period.",
    "How it was fixed — Typing an item or shop name now shows a suggested category learned from your own past records — it is a suggestion only and changes nothing until you tap it.",
    "How it was fixed — Home-screen shortcuts open the expense and income forms directly, and Home gains a minimal-view toggle that hides the quick-access grid.",
    "How it was fixed — A calm recording-habit card shows logged days and days in a row — with no guilt wording and no notifications.",
    "How it was fixed — The emergency-fund estimate uses your average spending in recent complete months, with sliders for target months and monthly saving — the assumptions are stated in the card.",
    "How it was fixed — The spending-pattern card now also lists frequent small spending, beside the existing time-of-day and shop-creep lines.",
    "How it was fixed — CSV export can now be scoped to all, this month, last month or this year, with the record count shown first — the file format and its existing gate are unchanged.",
    "Verification — Category suggestion, habit counts, the fund estimate, small-spending detection and CSV periods were checked with automated tests — a direct check on a phone is still owed.",
  ],
  changesTh: [],
  changesZh: [],
};
