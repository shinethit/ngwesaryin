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

export const CURRENT_APP_VERSION = 'v7.7.52';
export const CURRENT_BUILD_NUMBER = 461;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.7.52',
  buildNumber: 461,
  releaseDate: '2026-12-18',
  releaseTime: '2:30 PM (MMT)',
  titleMy: "Desktop ကတ်အစီအစဉ် — မှတ်တမ်းနှင့် မှတ်စု",
  titleEn: "Desktop card order — records and journal",
  tag: 'feature',
  tagLabelMy: 'Feature အသစ်',
  tagLabelEn: 'New Feature',
  descriptionMy: "Desktop မှာ ရွေးထားသောနေ့ မှတ်တမ်းများနဲ့ နေ့စဉ်မှတ်စုကို စာရိုက်ပြီး အမြန်ထည့်မည် ကတ်ရဲ့ အောက်မှာ ထားထားပါတယ်။",
  descriptionEn: "On Desktop the selected-day records and Daily Notes now sit under the Quick add by typing card.",
  changesMy: [
    "Desktop မှာ ရွေးထားသောနေ့ မှတ်တမ်းများနဲ့ နေ့စဉ်မှတ်စု ကတ်နှစ်ခုကို ‘စာရိုက်ပြီး အမြန်ထည့်မည်’ ကတ်ရဲ့ အောက်မှာ တစ်ကော်လံတည်း ကျစ်ကျစ်လျစ်လျစ် ထားထားပါသည်။",
    "ပြက္ခဒိန်က ညာဘက်ကော်လံမှာ သပ်သပ်ရှိနေဆဲဖြစ်ပြီး ရက်ရွေးတာနဲ့ မှတ်တမ်း၊ မှတ်စု လုပ်ဆောင်ချက်များ လုံးဝ မပြောင်းပါ။",
    "ဖုန်းမျက်နှာပြင် လုံးဝ မပြောင်းပါ။ မှတ်တမ်းများ၊ ပမာဏများ မပြောင်းပါ။",
  ],
  changesEn: [
    "On Desktop the selected-day records and Daily Notes cards now sit directly under the ‘Quick add by typing’ card, in the same column, compactly.",
    "The calendar keeps its own right column, and picking a day, the records and the journal all work exactly as before.",
    "The phone layout is unchanged. Every record and amount is unchanged.",
  ],
  changesTh: [],
  changesZh: [],
};
