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

export const CURRENT_APP_VERSION = 'v7.7.98';
export const CURRENT_BUILD_NUMBER = 507;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.7.98',
  buildNumber: 507,
  releaseDate: '2026-12-22',
  releaseTime: '1:45 PM (MMT)',
  titleMy: "ထိုင်းနဲ့ တရုတ် စာသားနှစ်ခု ပြန်ပေါ်လာပါပြီ",
  titleEn: "Two Thai and Chinese lines show again",
  tag: 'fix',
  tagLabelMy: 'ပြင်ဆင်ချက်',
  tagLabelEn: 'Fix',
  descriptionMy: "အကောင့်မျှဝေခြင်းဆိုင်ရာ စာသားနှစ်ခု ထိုင်းနဲ့ တရုတ် ဘာသာမှာ မပေါ်ဘဲ လွတ်နေတာကို ပြင်ပေးထားပါတယ်။",
  descriptionEn: "Two account-sharing lines that were missing in Thai and Chinese now show again.",
  changesMy: [
      "ဘာကြောင့် ဖြစ်ရတာလဲ — ပြီးခဲ့တဲ့ Version မှာ အကောင့်မျှဝေခြင်းဆိုင်ရာ စာသားနှစ်ခုကို ထိုင်းနဲ့ တရုတ် ဘာသာပြန်ဇယားထဲ ပုံစံမှားပြီး ထည့်မိလို့ ထိုင်း/တရုတ် ဘာသာနဲ့ သုံးရင် အဲဒီစာသားနှစ်ခု မပေါ်ဘဲ လွတ်နေခဲ့ပါတယ်။ မြန်မာနဲ့ English မှာ မထိခိုက်ခဲ့ပါ။",
      "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — အဲဒီစာသားနှစ်ခုရဲ့ ဘာသာပြန်ကို ပုံစံမှန်အောင် ပြင်ပေးထားပြီး နောင်မှာ ဒီလိုပုံစံမှား ထပ်မဝင်အောင် စမ်းသပ်ချက်အသစ်နဲ့ ကာကွယ်ထားပါတယ်။ တခြားစာသားတွေ မပြောင်းပါ။",
      "စမ်းသပ်စစ်ဆေးမှု ရလဒ် — ဘာသာပြန်ဇယားတစ်ခုလုံးရဲ့ ပုံစံကို စမ်းသပ်ချက်အသစ်နဲ့ စစ်ထားပြီး စမ်းသပ်ချက်အားလုံးနဲ့ build ကို စစ်ဆေးထားပါသည်။ ဖုန်းအစစ်မှာ ထပ်စစ်ဖို့ လိုပါသေးသည်။",
    ],
  changesEn: [
      "Root cause — in the previous version, two account-sharing lines were added to the Thai and Chinese translation table in the wrong format, so those two lines did not show in Thai or Chinese. Myanmar and English were not affected.",
      "How it was fixed — the translations for those two lines are now stored in the correct format, and a new test guards the whole table so this cannot happen again. No other wording changed.",
      "Verification — a new test checks the format of the entire translation table, alongside the full test suite and the build. A real-phone check is still needed.",
    ],
  changesTh: [],
  changesZh: [],
};
