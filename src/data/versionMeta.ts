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

export const CURRENT_APP_VERSION = 'v7.7.35';
export const CURRENT_BUILD_NUMBER = 444;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.7.35',
  buildNumber: 444,
  releaseDate: '2026-12-16',
  releaseTime: '4:30 PM (MMT)',
  titleMy: "Icon ပုံစံ ညီညွတ်မှု",
  titleEn: "Consistent category icons",
  tag: 'fix',
  tagLabelMy: 'ပြင်ဆင်ချက်',
  tagLabelEn: 'Fix',
  descriptionMy: "ကဏ္ဍ icon အားလုံး ပုံစံတစ်မျိုးတည်း ပြပါတယ်။",
  descriptionEn: "All category icons share one style.",
  changesMy: [
    "ကဏ္ဍ icon တွေ ပုံစံတစ်မျိုးတည်း ဖြစ်သွားပါတယ်။",
    "Budget စာရင်းမှာ icon ရောနေတာ ရှင်းသွားပါတယ်။",
    "ရွေးထားတဲ့ icon တွေ ဆက်ပြီး ပြပါတယ်။",
    "စာရင်း data မပျောက်ပါဘူး။",
    "တခြား လုပ်ဆောင်ချက် မပြောင်းပါဘူး။",
  ],
  changesEn: [
    "Category icons now use one consistent style.",
    "Mixed icons in the budget list are fixed.",
    "Your chosen icons still show.",
    "No data is lost.",
    "No other behaviour changed.",
  ],
  changesTh: [],
  changesZh: [],
};
