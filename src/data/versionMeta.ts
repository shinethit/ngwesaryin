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

export const CURRENT_APP_VERSION = 'v7.7.82';
export const CURRENT_BUILD_NUMBER = 491;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.7.82',
  buildNumber: 491,
  releaseDate: '2026-12-20',
  releaseTime: '5:30 PM (MMT)',
  titleMy: "ပြက္ခဒိန်အလှက တစ်ခုလုံးမှာပဲ၊ အကွက်တွေ ရှင်းသွားပါပြီ",
  titleEn: "The calendar theme is on the whole calendar, and the cells are clean",
  tag: 'fix',
  tagLabelMy: 'ပြင်ဆင်ချက်',
  tagLabelEn: 'Fix',
  descriptionMy: "အကွက်တိုင်းက ပုံလေးတွေ ဖယ်လိုက်ပါပြီ။ ပြက္ခဒိန်တစ်ခုလုံး နောက်ခံမှာ လ၏အရောင်ဖျော့ဖျော့နဲ့ ထောင့်မှာ လာဘ်ကောင်လေး တစ်ကောင်တည်းသာ ရှိပါတော့သည်။",
  descriptionEn: "The picture in every cell is gone. The whole calendar now carries one pale month colour with a single mascot in the corner.",
  changesMy: [
      "ဘာကြောင့် ဖြစ်ရတာလဲ — လအလိုက် အလှကို ရက်အကွက်တိုင်းမှာ ပုံလေးတစ်ပုံစီ ထည့်ထားခဲ့လို့ ပြက္ခဒိန်တစ်ခုလုံး ရှုပ်ထွေးပြီး ကိန်းဂဏန်းတွေ ဖတ်ရခက်သလို ဖြစ်နေပါသည်။",
      "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — အကွက်တိုင်းက ပုံတွေနဲ့ အရောင်လွှာတွေ အကုန် ဖယ်လိုက်ပါပြီ။ သာမန်ရက်အကွက်တွေ လုံးဝ ရှင်းသွားပြီး ပြက္ခဒိန်တစ်ခုလုံး နောက်ခံမှာသာ လ၏အရောင်ဖျော့ဖျော့ တစ်လွှာနဲ့ အောက်ညာထောင့်မှာ ကိုယ်ပိုင် လာဘ်ကောင်လေး တစ်ကောင်တည်း — ကြောင်လေး၊ ပစ်တိုင်းထောင်လေး သို့မဟုတ် ဇီးကွက်မိသားစု — ရာသီအလိုက် ပစ္စည်းလေးတစ်ခုနဲ့အတူ ရှိပါတော့သည်။ ခရစ္စမတ်၊ ချစ်သူများနေ့၊ သင်္ကြန်၊ သီတင်းကျွတ်၊ တန်ဆောင်တိုင်၊ နှစ်သစ်ကူးလို နေ့ထူးတွေမှာသာ အမှတ်အသားအသေးလေး တစ်ခုစီ ရှိပြီး အကွက်ကို မဖုံးပါ။ လကို ရွှေ့လိုက်တာနဲ့ အလှက အဲဒီလအလိုက် အလိုအလျောက် ပြောင်းပါသည် — ရွေးစရာ မလိုပါ။ စာရင်းပြက္ခဒိန်နဲ့ အစီအစဉ်ပြက္ခဒိန် နှစ်ခုလုံး အတူတူပါ။ ဥပုသ်၊ ရုံးပိတ်ရက် အနီတန်း၊ ဈေးနေ့၊ နဂါးခေါင်း မြား၊ မြန်မာရက်၊ ဒီနေ့နဲ့ ရွေးထားတဲ့ရက်၊ အကွက်အရွယ်နဲ့ အပေါ်တန်း နှစ်တန်း အရင်အတိုင်းပါ။ နှင်းနဲ့ Hero ပုံ မထိထားပါ။",
      "စမ်းသပ်စစ်ဆေးမှု ရလဒ် — သာမန်အကွက်တွေမှာ ပုံ လုံးဝ မရှိတော့တာ၊ ပြက္ခဒိန်တစ်ခုမှာ နောက်ခံ တစ်ခုနဲ့ လာဘ်ကောင် တစ်ကောင်တည်း ရှိတာ၊ ဒီဇင်ဘာကနေ ဇန်နဝါရီ၊ ဧပြီ ရွှေ့ရင် နောက်ခံနဲ့ လာဘ်ကောင် ပြောင်းတာ၊ နေ့ထူး အမှတ်တွေ ရက်အမှန်မှာသာ အသေးလေး ရှိတာ၊ ကိန်းဂဏန်း ဖတ်ရလွယ်မှု၊ အလှပိတ်ထားသလို ဖယ်ကြည့်လည်း အရွယ်အစား အတိအကျ တူတာ၊ Bar တွေ မြဲနေတာ၊ ဘေးတိုက် Scroll မရှိတာ လပေါင်း ၁၂ လလုံး၊ အမှောင်ပုံစံနဲ့ မျက်နှာပြင်ကြီးပါ ပုံထုတ်စစ်ပြီး စမ်းသပ်ချက်အသစ်တွေ၊ စမ်းသပ်ချက်အားလုံး၊ build ပါ စစ်ဆေးထားပါသည်။ ဖုန်းအစစ်မှာ ထပ်စစ်ဖို့ လိုပါသေးသည်။",
    ],
  changesEn: [
      "Root cause — the month theme put a small picture in every single day cell, so the whole calendar looked cluttered and the numbers were harder to read.",
      "How it was fixed — every per-cell picture and wash is removed. Ordinary days are completely clean, and the theme now lives on the whole calendar only: one very pale month-tinted background behind the grid with exactly one of our own mascots in the bottom-right corner — the lucky cat, the pyit-taing-htaung doll or the owl family — with its one seasonal accessory. Real special days only (Christmas, Valentine's Day, Thingyan, Myanmar New Year, Thadingyut, Tazaungdaing, New Year's Day) carry one small mark that never covers the cell. The theme follows the displayed month automatically as you navigate, with no picker to set, in both the calendar summary and the Planner calendar. The Sabbath dot, holiday red bar, market pill, naga arrow, Myanmar date, today and the chosen day, the cell sizes and the two top rows are exactly as before, and the snow and Hero picture are untouched.",
      "Verification — new tests and renders of all twelve months, dark mode and a large screen cover zero art in ordinary cells, one background and one mascot per calendar, the background and mascot changing from December to January to April, small marks on the real special dates only, number contrast, identical geometry with the theme hidden, the bars pinned and no sideways scroll, alongside the full test suite and build. A real-phone check is still needed.",
    ],
  changesTh: [],
  changesZh: [],
};
