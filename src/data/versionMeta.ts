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

export const CURRENT_APP_VERSION = 'v7.7.25';
export const CURRENT_BUILD_NUMBER = 434;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.7.25',
  buildNumber: 434,
  releaseDate: '2026-12-15',
  releaseTime: '6:00 PM (MMT)',
  titleMy: "Label စာသား ပြင်ဆင်ချက်",
  titleEn: "Label wording fix",
  tag: 'fix',
  tagLabelMy: 'ပြင်ဆင်ချက်',
  tagLabelEn: 'Fix',
  descriptionMy: "Optional အကွက်တွေကို (မထည့်လည်းရ) လို့ တစ်သမတ်တည်း ပြင်ထားပါတယ်။",
  descriptionEn: "Optional fields use one clear Myanmar marker.",
  changesMy: [
    "မထည့်မနေရ မဟုတ်တဲ့ အကွက်တွေ (မထည့်လည်းရ) လို့ ရှင်းရှင်း ပြပါတယ်။",
    "ရွေးချယ်ရန် ဆိုတာ ရွေးရတဲ့နေရာမှာပဲ ကျန်ပါတယ်။",
    "Label တွေ တိုပြီး လိုရင်းရောက်သွားပါတယ်။",
    "ထိုင်း/တရုတ် ဘာသာပြန် မပျောက်ပါဘူး။",
    "တခြား လုပ်ဆောင်ချက် မပြောင်းပါဘူး။",
  ],
  changesEn: [
    "Optional fields now clearly say (optional) in Myanmar.",
    "Select wording stays only where you actually select.",
    "Labels are shorter and to the point.",
    "Thai and Chinese coverage kept.",
    "No other behaviour changed.",
  ],
  changesTh: [],
  changesZh: [],
};
