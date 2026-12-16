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

export const CURRENT_APP_VERSION = 'v7.7.36';
export const CURRENT_BUILD_NUMBER = 445;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.7.36',
  buildNumber: 445,
  releaseDate: '2026-12-16',
  releaseTime: '4:30 PM (MMT)',
  titleMy: "Device စာရင်း",
  titleEn: "Signed-in devices",
  tag: 'fix',
  tagLabelMy: 'ပြင်ဆင်ချက်',
  tagLabelEn: 'Fix',
  descriptionMy: "ဝင်ထားသော device များ ကြည့်ပြီး ထုတ်လို့ ရပါတယ်။",
  descriptionEn: "See and sign out your devices.",
  changesMy: [
    "လုံခြုံရေး ဆက်တင်မှာ ဝင်ထားသော device များ စာရင်း ပါလာပါတယ်။",
    "Device တစ်ခုချင်း အဝေးက ထုတ်လို့ ရပါတယ်။",
    "အခြား device အားလုံး တစ်ခါတည်း ထုတ်လို့ ရပါတယ်။",
    "နောက်ဆုံးသုံးချိန်နဲ့ ဝင်ထားတဲ့နည်း ပြပါတယ်။",
    "တခြား လုပ်ဆောင်ချက် မပြောင်းပါဘူး။",
  ],
  changesEn: [
    "Security settings now list your signed-in devices.",
    "Sign out any device remotely.",
    "Sign out all other devices at once.",
    "Shows last active time and sign-in method.",
    "No other behaviour changed.",
  ],
  changesTh: [],
  changesZh: [],
};
