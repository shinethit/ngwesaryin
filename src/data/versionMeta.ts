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

export const CURRENT_APP_VERSION = 'v7.7.47';
export const CURRENT_BUILD_NUMBER = 456;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.7.47',
  buildNumber: 456,
  releaseDate: '2026-12-18',
  releaseTime: '7:00 AM (MMT)',
  titleMy: "Dashboard စာသား ပြင်ဆင်ချက်",
  titleEn: "Dashboard wording fixes",
  tag: 'feature',
  tagLabelMy: 'Feature အသစ်',
  tagLabelEn: 'New Feature',
  descriptionMy: "Dashboard စာသားများ ပြင်ထားပါတယ်။",
  descriptionEn: "Dashboard wording corrected.",
  changesMy: [
    "Dashboard စာသားများ မြန်မာဘာသာ ပြန်စစ်ပြင်ထားပါတယ်။",
    "အခြေအနေ/ရလဒ် တံဆိပ်များ မြန်မာလို ပြပါပြီ။",
    "တခြား လုပ်ဆောင်ချက် မပြောင်းပါဘူး။",
  ],
  changesEn: [
    "Dashboard wording reviewed and corrected.",
    "Status and result labels now localized.",
    "No other behaviour changed.",
  ],
  changesTh: [],
  changesZh: [],
};
