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

export const CURRENT_APP_VERSION = 'v7.7.27';
export const CURRENT_BUILD_NUMBER = 436;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.7.27',
  buildNumber: 436,
  releaseDate: '2026-12-15',
  releaseTime: '6:00 PM (MMT)',
  titleMy: "ပမာဏ ရိုက်ထည့်မှု ပြင်ဆင်ချက်",
  titleEn: "Amount input cleanup",
  tag: 'fix',
  tagLabelMy: 'ပြင်ဆင်ချက်',
  tagLabelEn: 'Fix',
  descriptionMy: "Quick chip ဖယ်ပြီး နံပါတ် keyboard စနစ်တကျ ပြင်ထားပါတယ်။",
  descriptionEn: "Quick chips removed, numeric keyboards fixed.",
  changesMy: [
    "ပမာဏ အကွက်တွေအောက်က quick chip တွေ ဖယ်ထားပါတယ်။",
    "ပမာဏ ရိုက်ရင် နံပါတ် keyboard တန်းပေါ်ပါတယ်။",
    "ဖုန်းအကွက်တွေမှာ နံပါတ် keyboard ပေါ်ပါတယ်။",
    "မြန်မာဂဏန်း ရိုက်ထည့်လို့ ရဆဲပါ။",
    "တခြား လုပ်ဆောင်ချက် မပြောင်းပါဘူး။",
  ],
  changesEn: [
    "Removed quick amount chips under amount fields.",
    "Amount fields bring up the numeric keyboard.",
    "Phone fields bring up the numeric keyboard.",
    "Myanmar digits still accepted.",
    "No other behaviour changed.",
  ],
  changesTh: [],
  changesZh: [],
};
