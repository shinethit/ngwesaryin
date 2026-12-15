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

export const CURRENT_APP_VERSION = 'v7.7.23';
export const CURRENT_BUILD_NUMBER = 432;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.7.23',
  buildNumber: 432,
  releaseDate: '2026-12-15',
  releaseTime: '6:00 PM (MMT)',
  titleMy: "Localization bug ပြင်ဆင်ချက်",
  titleEn: "Localization bug fixes",
  tag: 'fix',
  tagLabelMy: 'ပြင်ဆင်ချက်',
  tagLabelEn: 'Fix',
  descriptionMy: "မြန်မာဂဏန်း search နှင့် စုဆောင်းအိုး ဘာသာပြန် bug နှစ်ခု ပြင်ထားပါတယ်။",
  descriptionEn: "Fixed Myanmar-digit search and savings-pot translation bugs.",
  changesMy: [
    "ရှာဖွေမှုမှာ မြန်မာဂဏန်း ရိုက်ရှာလို့ ရသွားပါတယ်။",
    "စုဆောင်းအိုး စာသားမှာ ဘာသာစကား ၄ မျိုးလုံး မှန်သွားပါတယ်။",
    "Localization audit က တွေ့တဲ့ bug ၂ ခု ပြင်ထားပါတယ်။",
    "တခြား လုပ်ဆောင်ချက် မပြောင်းပါဘူး။",
    "စာရင်းအချက်အလက် မထိခိုက်ပါဘူး။",
  ],
  changesEn: [
    "Search now matches Myanmar digits.",
    "Savings pot text is correct in all four languages.",
    "Two bugs from the localization audit fixed.",
    "No other behaviour changed.",
    "Your data is untouched.",
  ],
  changesTh: [],
  changesZh: [],
};
