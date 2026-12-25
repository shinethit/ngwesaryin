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

export const CURRENT_APP_VERSION = 'v7.8.5';
export const CURRENT_BUILD_NUMBER = 514;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.8.5',
  buildNumber: 514,
  releaseDate: '2026-12-25',
  releaseTime: '8:30 AM (MMT)',
  titleMy: "ဆီဖောင်တိုင်းမှာ မိုင်းလစ် ပျက်နေသည် ရွေးလို့ရပါပြီ",
  titleEn: "Odometer broken switch in every fuel form",
  tag: 'fix',
  tagLabelMy: 'ပြင်ဆင်ချက်',
  tagLabelEn: 'Fix',
  descriptionMy: "စာရင်းထည့်တဲ့ ဆီဖောင်မှာလည်း မိုင်းလစ် ပျက်နေသည် ခလုတ် ပါလာပါပြီ။",
  descriptionEn: "The add-record fuel form now has the Odometer broken switch too.",
  changesMy: [
      "ဘာကြောင့် ဖြစ်ရတာလဲ — မိုင်းလစ် ပျက်နေသည် ရွေးစရာက ယာဉ်စီမံခန့်ခွဲမှု ဆီဖောင်မှာပဲ ရှိပြီး စာရင်းထည့်တဲ့ ဆီဖောင်မှာ မရှိလို့ မိုင်းလစ် ပျက်နေချိန် ဆီထည့်တာ မှတ်ဖို့ နေရာ မတွေ့ခဲ့ပါ။",
      "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — စာရင်းထည့်တဲ့ ဆီဖောင်မှာလည်း မိုင်တာ အောက်မှာ မိုင်းလစ် ပျက်နေသည် ခလုတ် ထည့်ထားပါသည်။ ဖွင့်ထားရင် မိုင်တာ ထည့်စရာ မလိုဘဲ ဆီစရိတ်ကို ပုံမှန် သိမ်းပြီး ဆီစားနှုန်း မတွက်ပါ။ မိုင်းလစ် ပြန်ကောင်းတဲ့ ပထမမှတ်တမ်းက အခြေခံအသစ် ဖြစ်သွားပါမည်။",
      "စမ်းသပ်စစ်ဆေးမှု ရလဒ် — ခလုတ်ပါတာ၊ သိမ်းတဲ့အခါ ပျက်နေကြောင်း မှတ်တာ၊ ဆီစားနှုန်း မတွက်တာကို စမ်းသပ်ချက်အားလုံးနဲ့ build နဲ့အတူ စစ်ဆေးထားပါသည်။ ဖုန်းအစစ်မှာ ထပ်စစ်ဖို့ လိုပါသေးသည်။"
],
  changesEn: [
      "Root cause — the odometer-broken option only existed in the vehicle-management fuel form, not in the add-record fuel form, so there was nowhere to choose it while recording fuel with a broken odometer.",
      "How it was fixed — the add-record fuel form now has the same Odometer broken switch under the odometer field. Turn it on and no reading is needed: the fuel expense saves as usual and consumption is not calculated. The first good reading after repair starts a new baseline.",
      "Verification — the switch, the broken flag on save, and skipping consumption were checked alongside the full test suite and the build. A real-phone check is still needed."
],
  changesTh: [],
  changesZh: [],
};
