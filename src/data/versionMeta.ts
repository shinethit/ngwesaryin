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

export const CURRENT_APP_VERSION = 'v7.8.3';
export const CURRENT_BUILD_NUMBER = 512;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.8.3',
  buildNumber: 512,
  releaseDate: '2026-12-24',
  releaseTime: '8:30 AM (MMT)',
  titleMy: "Calendar အောက်က ယနေ့ မှတ်တမ်း၊ အောက်က ရွေးထားသောနေ့",
  titleEn: "Today below the calendar, selected day below that",
  tag: 'fix',
  tagLabelMy: 'ပြင်ဆင်ချက်',
  tagLabelEn: 'Fix',
  descriptionMy: "Smart Calendar အောက်ကပ်လျက်မှာ ယနေ့ မှတ်တမ်းပဲ ပြပြီး သူ့အောက်က ရွေးထားသောနေ့ မှတ်တမ်းများမှာမှ ရွေးထားတဲ့နေ့ကို ပြပါမည်။",
  descriptionEn: "Directly below the Smart Calendar shows today's records only; the selected-day section below it shows the day you picked.",
  changesMy: [
      "ဘာကြောင့် ဖြစ်ရတာလဲ — Smart Calendar အောက်ကပ်လျက်က အသေးစိတ်ကွက်က ရွေးထားတဲ့နေ့ကို လိုက်ပြနေလို့ သူ့အောက်က ရွေးထားသောနေ့ မှတ်တမ်းများနဲ့ နှစ်နေရာ ထပ်နေခဲ့ပါတယ်။",
      "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — Calendar အောက်ကပ်လျက်ကွက်ကို ယနေ့ မှတ်တမ်းပဲ ပြအောင် ပုံသေထားပြီး သူ့အောက်က ရွေးထားသောနေ့ မှတ်တမ်းများမှာမှ ရွေးထားတဲ့နေ့ကို ပြပါမည်။ နေ့ရွေးတာ၊ သိန်း/ကျပ် လှန်တာတွေ နဂိုအတိုင်း ရပါတယ်။",
      "စမ်းသပ်စစ်ဆေးမှု ရလဒ် — တခြားနေ့ကို ရွေးပြီး Calendar အောက်ကွက်က ယနေ့ပဲ ပြတာ၊ အောက်က ရွေးထားသောနေ့ မှတ်တမ်းများက ရွေးတဲ့နေ့ ပြတာကို စမ်းသပ်ချက်အားလုံးနဲ့ build နဲ့အတူ စစ်ဆေးထားပါသည်။ ဖုန်းအစစ်မှာ ထပ်စစ်ဖို့ လိုပါသေးသည်။",
    ],
  changesEn: [
      "Root cause — the detail panel directly below the Smart Calendar followed the selected day, so it duplicated the selected-day records section beneath it.",
      "How it was fixed — the panel directly below the calendar is pinned to today's records only, and the selected-day section below it shows the day you picked. Day selection and the lakh/exact toggle work as before.",
      "Verification — picking another day was checked: the panel below the calendar stays on today while the selected-day section shows the picked day, alongside the full test suite and the build. A real-phone check is still needed.",
    ],
  changesTh: [],
  changesZh: [],
};
