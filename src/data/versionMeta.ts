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

export const CURRENT_APP_VERSION = 'v7.8.2';
export const CURRENT_BUILD_NUMBER = 511;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.8.2',
  buildNumber: 511,
  releaseDate: '2026-12-24',
  releaseTime: '8:30 AM (MMT)',
  titleMy: "Smart Calendar မှာ နေ့ရွေးရင် ပြောင်းပါပြီ",
  titleEn: "Smart Calendar day tap works again",
  tag: 'fix',
  tagLabelMy: 'ပြင်ဆင်ချက်',
  tagLabelEn: 'Fix',
  descriptionMy: "Smart Calendar မှာ မှတ်တမ်းရှိတဲ့နေ့ကို နှိပ်ရင် အဲဒီနေ့ကို ရွေးပြီး အောက်က မှတ်တမ်းစာရင်းလည်း ပြောင်းပါမည်။",
  descriptionEn: "Tapping a day with records in the Smart Calendar now selects it and the records list below follows.",
  changesMy: [
      "ဘာကြောင့် ဖြစ်ရတာလဲ — Smart Calendar မှာ မှတ်တမ်းရှိတဲ့နေ့ကို နှိပ်ရင် ရက်မပြောင်းဘဲ ဒီနေ့ပဲ ပြနေခဲ့ပါတယ်။ နေ့ကွက်အလယ်က ဝင်/ထွက်/ကျန် ပမာဏဂဏန်းတွေက နှိပ်ချက်ကို မျိုချပြီး သိန်း/ကျပ် ပုံစံပဲ လှန်ပေးနေလို့ပါ။",
      "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — နေ့ကွက်ရဲ့ ဘယ်နေရာကို နှိပ်နှိပ်၊ ပမာဏဂဏန်းပေါ် နှိပ်ရင်ပါ အဲဒီနေ့ကို ရွေးပြီး အောက်က မှတ်တမ်းစာရင်းလည်း အဲဒီနေ့အတိုင်း ပြောင်းပါမည်။ သိန်း/ကျပ် လှန်တာကို ရွေးထားသောနေ့ အသေးစိတ်ကွက်ထဲမှာ နဂိုအတိုင်း သုံးလို့ရပါတယ်။",
      "စမ်းသပ်စစ်ဆေးမှု ရလဒ် — မှတ်တမ်းရှိတဲ့နေ့ကွက် အလယ်ကို တကယ်နှိပ်စမ်းပြီး ရွေးထားသောနေ့နဲ့ အောက်က မှတ်တမ်းစာရင်း ပြောင်းတာ၊ စမ်းသပ်ချက်အားလုံးနဲ့ build ကို စစ်ဆေးထားပါသည်။ ဖုန်းအစစ်မှာ ထပ်စစ်ဖို့ လိုပါသေးသည်။",
    ],
  changesEn: [
      "Root cause — tapping a day with records in the Smart Calendar never moved the selection from today. The income/expense/net amounts in the middle of the day cell swallowed the tap and only toggled lakh/exact figures.",
      "How it was fixed — a tap anywhere in the day cell, amounts included, now selects that day and the records list below follows it. The lakh/exact toggle still works in the selected-day detail panel.",
      "Verification — the centre of a day cell with records was tapped for real and the selected day plus the records list below changed, alongside the full test suite and the build. A real-phone check is still needed.",
    ],
  changesTh: [],
  changesZh: [],
};
