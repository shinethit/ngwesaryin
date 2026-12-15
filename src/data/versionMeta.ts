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

export const CURRENT_APP_VERSION = 'v7.7.24';
export const CURRENT_BUILD_NUMBER = 433;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.7.24',
  buildNumber: 433,
  releaseDate: '2026-12-15',
  releaseTime: '6:00 PM (MMT)',
  titleMy: "Localization အဆင့်ဆင့် ပြင်ဆင်ချက်",
  titleEn: "Localization overhaul",
  tag: 'fix',
  tagLabelMy: 'ပြင်ဆင်ချက်',
  tagLabelEn: 'Fix',
  descriptionMy: "ဝေါဟာရ၊ typography၊ ဂဏန်းစနစ်၊ ဘာသာပြန် coverage နှင့် ပိုက်ဆံအိတ်အသစ် ခလုတ် ပြင်ထားပါတယ်။",
  descriptionEn: "Terminology, typography, numeral policy, translation coverage and Add Wallet entry fixed.",
  changesMy: [
    "ဝေါဟာရ တစ်သမတ်တည်း — အသိပေးချက်၊ ပိုက်ဆံအိတ်၊ ကဏ္ဍ။",
    "မြန်မာစာ line-height နှင့် စာလုံးအကွာအဝေး ပြင်ထားပါတယ်။",
    "ငွေပမာဏ Latin ဂဏန်း၊ ရက်စွဲနှင့် အရေအတွက် မြန်မာဂဏန်း စနစ်။",
    "ထိုင်း/တရုတ် ဘာသာပြန် အပြည့်အစုံ ပါလာပါတယ်။",
    "ပိုက်ဆံအိတ်အသစ် ခလုတ် ထင်ရှားလာပါတယ်။",
  ],
  changesEn: [
    "Consistent terms — notifications, wallets, categories.",
    "Myanmar line-height and letter-spacing fixed.",
    "Money in Latin digits, dates and counts in Myanmar digits.",
    "Full Thai and Chinese translation coverage.",
    "The Add Wallet button is now clear and reachable.",
  ],
  changesTh: [],
  changesZh: [],
};
