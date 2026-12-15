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

export const CURRENT_APP_VERSION = 'v7.7.28';
export const CURRENT_BUILD_NUMBER = 437;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.7.28',
  buildNumber: 437,
  releaseDate: '2026-12-15',
  releaseTime: '6:00 PM (MMT)',
  titleMy: "Update dialog အသစ်",
  titleEn: "New update dialog",
  tag: 'fix',
  tagLabelMy: 'ပြင်ဆင်ချက်',
  tagLabelEn: 'Fix',
  descriptionMy: "လာဘ်ခေါ်ကြောင် motion နှင့် error handling အပြည့် ပါတဲ့ update dialog။",
  descriptionEn: "Animated mascot update dialog with full error handling.",
  changesMy: [
    "Version အသစ် dialog မှာ လာဘ်ခေါ်ကြောင် animate ပါလာပါတယ်။",
    "Update လုပ်နေတုန်း progress ပြပြီး ခလုတ် နှိပ်မရအောင် ကာကွယ်ထားပါတယ်။",
    "မအောင်မြင်ရင် အကြောင်းပြပြီး Retry ခလုတ် ပေါ်ပါတယ်။",
    "Offline ဖြစ်ရင် စာရင်း မပျောက်ကြောင်း အာမခံပါတယ်။",
    "အမိန့်ပေး စာသားတွေ ဖယ်ထားပါတယ်။",
  ],
  changesEn: [
    "The update dialog now has an animated lucky cat.",
    "Progress shows during update; buttons are safely disabled.",
    "On failure you see the reason and a Retry button.",
    "Offline never loses your data.",
    "No more commanding warning text.",
  ],
  changesTh: [],
  changesZh: [],
};
