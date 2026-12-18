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

export const CURRENT_APP_VERSION = 'v7.7.58';
export const CURRENT_BUILD_NUMBER = 467;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.7.58',
  buildNumber: 467,
  releaseDate: '2026-12-18',
  releaseTime: '6:00 PM (MMT)',
  titleMy: "အမှား တင်ပြရန် စနစ်",
  titleEn: "Bug report system",
  tag: 'fix',
  tagLabelMy: 'ပြင်ဆင်ချက်',
  tagLabelEn: 'Fix',
  descriptionMy: "အမှား တွေ့ရင် လှုပ်ခါပြီး တင်ပြနိုင်ပါပြီ။",
  descriptionEn: "Shake or press F9 to report a bug.",
  changesMy: [
    "ဖုန်း လှုပ်ခါပြီး အမှား တင်ပြနိုင်ပါပြီ။",
    "Desktop မှာ F9 နှိပ်ပြီး တင်ပြနိုင်ပါပြီ။",
    "စာ မရိုက်ဘဲ ပို့နိုင်ပါပြီ။",
  ],
  changesEn: [
    "Shake your phone to report a bug.",
    "Press F9 on desktop to report.",
    "Send a report with no typing.",
  ],
  changesTh: [],
  changesZh: [],
};
