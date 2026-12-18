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

export const CURRENT_APP_VERSION = 'v7.7.48';
export const CURRENT_BUILD_NUMBER = 457;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.7.48',
  buildNumber: 457,
  releaseDate: '2026-12-18',
  releaseTime: '7:00 AM (MMT)',
  titleMy: "Dashboard အဆင့်မြှင့်တင်ချက်",
  titleEn: "Dashboard upgrade",
  tag: 'feature',
  tagLabelMy: 'Feature အသစ်',
  tagLabelEn: 'New Feature',
  descriptionMy: "Dashboard စီမံခန့်ခွဲမှု အဆင့်မြှင့်ထားပါတယ်။",
  descriptionEn: "Dashboard management upgraded.",
  changesMy: [
    "Dashboard မှာ အသုံးပြုသူ စီမံရန် လုပ်ဆောင်ချက်များ ပါလာပါပြီ။",
    "အကြံပြုချက် ပြန်ကြားရန်နဲ့ ခွဲခြမ်းစိတ်ဖြာချက် ပါလာပါပြီ။",
    "တခြား လုပ်ဆောင်ချက် မပြောင်းပါဘူး။",
  ],
  changesEn: [
    "Dashboard user management actions added.",
    "Feedback replies and analytics added.",
    "No other behaviour changed.",
  ],
  changesTh: [],
  changesZh: [],
};
