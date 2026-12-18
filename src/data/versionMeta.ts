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

export const CURRENT_APP_VERSION = 'v7.7.54';
export const CURRENT_BUILD_NUMBER = 463;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.7.54',
  buildNumber: 463,
  releaseDate: '2026-12-18',
  releaseTime: '4:30 PM (MMT)',
  titleMy: "Database error ပြင်ဆင်ချက်",
  titleEn: "Database error fix",
  tag: 'fix',
  tagLabelMy: 'ပြင်ဆင်ချက်',
  tagLabelEn: 'Fix',
  descriptionMy: "Database error ပြနေတဲ့ မှတ်တမ်းတွေ ပြင်ပြီး အလိုအလျောက် ပြန်ပို့ပေးပါသည်။",
  descriptionEn: "Records showing Database error are fixed and resent automatically.",
  changesMy: [
    "ဘာကြောင့် ဖြစ်ရတာလဲ — Database ဆီ မှတ်တမ်းပို့တဲ့နေရာမှာ အချက်အလက် အစဉ် ၃ နေရာ လွဲနေလို့ ရက်စွဲနေရာကို ဂဏန်းတစ်လုံး ရောက်ပြီး မှတ်တမ်းအများကြီး Database error ပြနေခဲ့တာပါ။ မှတ်တမ်းတွေ မပျက်ပါ၊ စက်ထဲမှာ ကျန်နေပါသည်။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — အစဉ်ကို မှန်အောင် ပြင်ထားပြီး error နဲ့ ရပ်နေတဲ့ မှတ်တမ်းတွေကို အလိုအလျောက် ပြန်ပို့ပေးပါသည်။ Database မရောက်သေးတဲ့ မှတ်တမ်းတွေလည်း မှန်တဲ့ လမ်းကြောင်းကနေ ပြန်ပို့ပါသည်။",
    "စမ်းသပ်စစ်ဆေးမှု ရလဒ် — အချက်အလက် ၄၄ ခု အစဉ်မှန်တာ၊ error မှတ်တမ်း ပြန်ပို့တာနဲ့ စမ်းသပ်မှုအားလုံး စစ်ဆေးထားပါသည်။",
  ],
  changesEn: [
    "Root cause — three values were out of order when records were sent to the database, so a single number landed in a date field and many records showed Database error. No records were lost; they stayed on the device.",
    "How it was fixed — the order is corrected, records stopped by this error are resent automatically, and records not yet in the database go through the correct path.",
    "Verification — all 44 values aligned, error-record resending, and the full test suite were checked.",
  ],
  changesTh: [],
  changesZh: [],
};
