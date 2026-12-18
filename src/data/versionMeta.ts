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

export const CURRENT_APP_VERSION = 'v7.7.46';
export const CURRENT_BUILD_NUMBER = 455;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.7.46',
  buildNumber: 455,
  releaseDate: '2026-12-18',
  releaseTime: '7:00 AM (MMT)',
  titleMy: "စစ်ဆေးမှတ်တမ်း အသုံးပြုသူ",
  titleEn: "Audit log identity",
  tag: 'feature',
  tagLabelMy: 'Feature အသစ်',
  tagLabelEn: 'New Feature',
  descriptionMy: "စစ်ဆေးမှတ်တမ်းမှာ အသုံးပြုသူ မြင်ရပါပြီ။",
  descriptionEn: "Audit log shows who acted.",
  changesMy: [
    "စစ်ဆေးမှတ်တမ်းမှာ ပြုလုပ်သူနဲ့ ပစ်မှတ် နာမည်/email မြင်ရပါပြီ။",
    "Activation code သုံးသူလည်း နာမည်/email နဲ့ မြင်ရပါပြီ။",
    "တခြား လုပ်ဆောင်ချက် မပြောင်းပါဘူး။",
  ],
  changesEn: [
    "Audit log now shows actor and target name/email.",
    "Activation code user shown by name/email too.",
    "No other behaviour changed.",
  ],
  changesTh: [],
  changesZh: [],
};
