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

export const CURRENT_APP_VERSION = 'v7.7.51';
export const CURRENT_BUILD_NUMBER = 460;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.7.51',
  buildNumber: 460,
  releaseDate: '2026-12-18',
  releaseTime: '12:30 PM (MMT)',
  titleMy: "Dashboard အခြေအနေ အစီရင်ခံစာ",
  titleEn: "Dashboard presence and reports",
  tag: 'feature',
  tagLabelMy: 'Feature အသစ်',
  tagLabelEn: 'New Feature',
  descriptionMy: "Dashboard မှာ အသုံးပြုသူ အခြေအနေတွေ မြင်ရပါပြီ။",
  descriptionEn: "Dashboard shows user presence and reports.",
  changesMy: [
    "Dashboard မှာ online/offline အခြေအနေ မြင်ရပါပြီ။",
    "အစီရင်ခံစာနဲ့ စနစ် အခြေအနေ tab ပါလာပါပြီ။",
    "တခြား လုပ်ဆောင်ချက် မပြောင်းပါဘူး။",
  ],
  changesEn: [
    "Dashboard now shows online/offline presence.",
    "Reports and system status tabs added.",
    "No other behaviour changed.",
  ],
  changesTh: [],
  changesZh: [],
};
