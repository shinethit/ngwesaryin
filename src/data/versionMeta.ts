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

export const CURRENT_APP_VERSION = 'v7.7.44';
export const CURRENT_BUILD_NUMBER = 453;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.7.44',
  buildNumber: 453,
  releaseDate: '2026-12-18',
  releaseTime: '7:00 AM (MMT)',
  titleMy: "Dashboard ခွင့်ပြုချက်",
  titleEn: "Dashboard access",
  tag: 'feature',
  tagLabelMy: 'Feature အသစ်',
  tagLabelEn: 'New Feature',
  descriptionMy: "Dashboard ဝင်ခွင့် ပြင်ထားပါတယ်။",
  descriptionEn: "Dashboard access fixed.",
  changesMy: [
    "Dashboard လိပ်စာမှာ ခွင့်ပြုချက် စစ်ဆေးမှု ပြင်ထားပါတယ်။",
    "ခွင့်ရှိတဲ့ အကောင့် dashboard ဝင်လို့ ရပါပြီ။",
    "တခြား လုပ်ဆောင်ချက် မပြောင်းပါဘူး။",
  ],
  changesEn: [
    "Fixed permission check on the dashboard address.",
    "Authorised accounts can open the dashboard.",
    "No other behaviour changed.",
  ],
  changesTh: [],
  changesZh: [],
};
