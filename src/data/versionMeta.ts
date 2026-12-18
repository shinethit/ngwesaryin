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

export const CURRENT_APP_VERSION = 'v7.7.45';
export const CURRENT_BUILD_NUMBER = 454;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.7.45',
  buildNumber: 454,
  releaseDate: '2026-12-18',
  releaseTime: '7:00 AM (MMT)',
  titleMy: "Dashboard Google ဝင်ခွင့်",
  titleEn: "Dashboard Google sign-in",
  tag: 'feature',
  tagLabelMy: 'Feature အသစ်',
  tagLabelEn: 'New Feature',
  descriptionMy: "Dashboard Google ဝင်ခွင့် ပြင်ထားပါတယ်။",
  descriptionEn: "Dashboard Google sign-in fixed.",
  changesMy: [
    "Dashboard မှာ Google နဲ့ ဝင်လို့ ရအောင် ပြင်ထားပါတယ်။",
    "အသုံးပြုသူ စာရင်းမှာ နာမည်နဲ့ email မြင်ရပါပြီ။",
    "တခြား လုပ်ဆောင်ချက် မပြောင်းပါဘူး။",
  ],
  changesEn: [
    "Google sign-in on the dashboard fixed.",
    "User list now shows name and email.",
    "No other behaviour changed.",
  ],
  changesTh: [],
  changesZh: [],
};
