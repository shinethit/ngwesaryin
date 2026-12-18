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

export const CURRENT_APP_VERSION = 'v7.7.60';
export const CURRENT_BUILD_NUMBER = 469;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.7.60',
  buildNumber: 469,
  releaseDate: '2026-12-18',
  releaseTime: '6:00 PM (MMT)',
  titleMy: "မျက်နှာပြင် ရှင်းလင်းချက်",
  titleEn: "Interface cleanup",
  tag: 'fix',
  tagLabelMy: 'ပြင်ဆင်ချက်',
  tagLabelEn: 'Fix',
  descriptionMy: "မလိုအပ်တဲ့ ခလုတ်တွေ ဖယ်ထားပါတယ်။",
  descriptionEn: "Removed unneeded buttons.",
  changesMy: [
    "မျက်နှာပြင် ပိုရှင်းသွားပါပြီ။",
  ],
  changesEn: [
    "Cleaner interface.",
  ],
  changesTh: [],
  changesZh: [],
};
