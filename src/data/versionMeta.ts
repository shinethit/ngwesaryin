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

export const CURRENT_APP_VERSION = 'v7.7.59';
export const CURRENT_BUILD_NUMBER = 468;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.7.59',
  buildNumber: 468,
  releaseDate: '2026-12-18',
  releaseTime: '6:00 PM (MMT)',
  titleMy: "လှုပ်ခါ တင်ပြမှု ပြင်ဆင်ချက်",
  titleEn: "Shake report fix",
  tag: 'fix',
  tagLabelMy: 'ပြင်ဆင်ချက်',
  tagLabelEn: 'Fix',
  descriptionMy: "iPhone မှာ လှုပ်ခါပြီး အမှား တင်ပြလို့ ရပါပြီ။",
  descriptionEn: "Shake to report now works on iPhone.",
  changesMy: [
    "iPhone မှာ လှုပ်ခါ တင်ပြမှု အလုပ်လုပ်ပါပြီ။",
  ],
  changesEn: [
    "Shake to report fixed on iPhone.",
  ],
  changesTh: [],
  changesZh: [],
};
