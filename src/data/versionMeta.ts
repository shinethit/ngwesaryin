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

export const CURRENT_APP_VERSION = 'v7.7.29';
export const CURRENT_BUILD_NUMBER = 438;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.7.29',
  buildNumber: 438,
  releaseDate: '2026-12-15',
  releaseTime: '6:00 PM (MMT)',
  titleMy: "အသိပေးချက် ဆက်တင် row",
  titleEn: "Notification settings row",
  tag: 'fix',
  tagLabelMy: 'ပြင်ဆင်ချက်',
  tagLabelEn: 'Fix',
  descriptionMy: "Icon၊ မီး၊ switch၊ gear နဲ့ ရှင်းလင်းတဲ့ ဆက်တင် row။",
  descriptionEn: "Clear settings row with icon, light, switch and gear.",
  changesMy: [
    "အသိပေးချက် ဆက်တင် row မှာ မီးအရောင်နဲ့ Push အခြေအနေ ပြပါတယ်။",
    "Push ဖွင့်/ပိတ် switch ကို row ထဲမှာပဲ ထည့်ထားပါတယ်။",
    "Gear နှိပ်ရင် ဆက်တင် အပြည့် ပွင့်ပါတယ်။",
    "စာရှည် သေးသေးလေးတွေ ဖယ်ထားပါတယ်။",
    "တခြား လုပ်ဆောင်ချက် မပြောင်းပါဘူး။",
  ],
  changesEn: [
    "Push status now shows as a light in the settings row.",
    "The push on/off switch sits right in the row.",
    "Tap the gear for full settings.",
    "Long small text removed.",
    "No other behaviour changed.",
  ],
  changesTh: [],
  changesZh: [],
};
