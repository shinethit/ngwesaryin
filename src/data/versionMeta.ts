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

export const CURRENT_APP_VERSION = 'v7.7.26';
export const CURRENT_BUILD_NUMBER = 435;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.7.26',
  buildNumber: 435,
  releaseDate: '2026-12-15',
  releaseTime: '6:00 PM (MMT)',
  titleMy: "နှစ်ဘာသာ ကွင်းစာ ရှင်းလင်းချက်",
  titleEn: "Bilingual label cleanup",
  tag: 'fix',
  tagLabelMy: 'ပြင်ဆင်ချက်',
  tagLabelEn: 'Fix',
  descriptionMy: "မလိုအပ်တဲ့ English ကွင်းစာတွေ ဖယ်ပြီး label ရှင်းထားပါတယ်။",
  descriptionEn: "Unnecessary English parentheticals removed from Myanmar labels.",
  changesMy: [
    "မြန်မာစာသားထဲ မလိုတဲ့ English ကွင်းစာ ဖယ်ထားပါတယ်။",
    "နည်းပညာစကားလုံးနဲ့ unit တွေမှာ ကွင်းစာ ကျန်ပါတယ်။",
    "Label တွေ တိုပြီး ရှင်းသွားပါတယ်။",
    "ထိုင်း/တရုတ် ဘာသာပြန် မပျောက်ပါဘူး။",
    "တခြား လုပ်ဆောင်ချက် မပြောင်းပါဘူး။",
  ],
  changesEn: [
    "Removed unnecessary English parentheticals from Myanmar text.",
    "Technical terms and units keep their parentheticals.",
    "Labels are shorter and clearer.",
    "Thai and Chinese coverage kept.",
    "No other behaviour changed.",
  ],
  changesTh: [],
  changesZh: [],
};
