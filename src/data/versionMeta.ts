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

export const CURRENT_APP_VERSION = 'v7.7.1';
export const CURRENT_BUILD_NUMBER = 415;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.7.1',
  buildNumber: 415,
  releaseDate: '2026-12-14',
  releaseTime: '12:00 PM (MMT)',
  titleMy: "Data Sync တပုံစံတည်း — စုငွေအိုး ဖျက်တာ စက်တိုင်းမှာ ပျက်ပါပြီ",
  titleEn: "Data Sync made uniform — a deleted savings pot now disappears on every device",
  tag: 'fix',
  tagLabelMy: 'Bug Fix',
  tagLabelEn: 'Bug Fix',
  descriptionMy: "စုငွေအိုး၊ လစဉ် စုငွေပန်းတိုင်၊ နေ့စဉ် ကန့်သတ်ချက်နှင့် ကိုယ်ပိုင် ဆီဆိုင်စာရင်းတို့ကို စက်တိုင်းမှာ အမြဲ တူညီအောင် ပြင်ထားပါတယ် — ဖျက်တာက စက်တိုင်းမှာ ပျက်ပြီး၊ လိုင်းမရှိချိန် ရေးထားတာတွေလည်း လိုင်းပြန်ရတာနဲ့ အလိုအလျောက် ပို့ပေးပါမယ်။",
  descriptionEn: "Savings pots, the monthly savings goal, the daily limit and your custom gas stations now stay the same on every device — a delete removes it everywhere, and offline changes are sent automatically when the connection returns.",
  changesMy: [
    "ဘာကြောင့် ဖြစ်ရတာလဲ — စုငွေအိုးကို တစ်ဖက်ဖုန်းမှာ ဖျက်လိုက်ပေမဲ့ နောက်တစ်ဖက်မှာ ဆက်ပေါ်နေပြီး ပြန်ပေါ်လာတတ်ပါတယ် — စာရင်းဟောင်းက အနိုင်ယူနေခဲ့လို့ပါ။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — စုငွေအိုး၊ လစဉ် စုငွေပန်းတိုင်၊ နေ့စဉ် ကန့်သတ်ချက်နှင့် ကိုယ်ပိုင် ဆီဆိုင်စာရင်းတို့က စက်တိုင်းမှာ အမြဲ တူညီတော့မှာ ဖြစ်ပြီး ဖျက်တာကလည်း စက်တိုင်းမှာ ပျက်ပါမယ်။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — လိုင်းမရှိချိန် ရေးထားတာတွေက ပျောက်မသွားဘဲ လိုင်းပြန်ရတာနဲ့ အလိုအလျောက် ပို့ပေးပါမယ်။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — ဖျက်ထားတဲ့ ဘတ်ဂျက်/ကဏ္ဍကို ပြန်ဖန်တီးရင် စက်တိုင်းမှာ ပြန်ပေါ်လာပါမယ်။",
    "စမ်းသပ်စစ်ဆေးမှု ရလဒ် — ဖုန်းနှစ်လုံး ပုံစံတူ စမ်းသပ်မှုနှင့် စမ်းသပ်မှု အစုံအလင် အောင်မြင်ထားပါတယ် — ဖုန်းပေါ်မှာ တိုက်ရိုက် စစ်ဆေးရန် ကျန်နေပါသေးတယ်။",
  ],
  changesEn: [
    "Root cause — A savings pot deleted on one phone kept showing on the other and could come back, because the old local list always won over the cloud list.",
    "How it was fixed — Savings pots, the monthly savings goal, the daily limit and your custom gas stations now stay the same on every device, and a delete removes it everywhere.",
    "How it was fixed — Changes made offline are kept safely and sent automatically when the connection returns.",
    "How it was fixed — A deleted budget or category that you create again now reappears on every device.",
    "Verification — Two-device simulation and the full test suite pass — a direct check on a phone is still owed.",
  ],
  changesTh: [],
  changesZh: [],
};
