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

export const CURRENT_APP_VERSION = 'v7.7.95';
export const CURRENT_BUILD_NUMBER = 504;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.7.95',
  buildNumber: 504,
  releaseDate: '2026-12-22',
  releaseTime: '8:00 AM (MMT)',
  titleMy: "မှတ်တမ်း ခေါင်းစဉ် ဒေါင်လိုက် ကွဲမနေတော့ပါ",
  titleEn: "Record titles no longer stack letter by letter",
  tag: 'fix',
  tagLabelMy: 'ပြင်ဆင်ချက်',
  tagLabelEn: 'Fix',
  descriptionMy: "ကဏ္ဍခွဲနာမည် ရှည်တဲ့ မှတ်တမ်းတွေမှာ ကဏ္ဍခေါင်းစဉ်က ဒေါင်လိုက် တစ်လုံးချင်း ကွဲမနေတော့ဘဲ အပြည့်အဝ ဖတ်လို့ရပါပြီ — ကဏ္ဍခွဲတံဆိပ်လေးက အောက်တစ်ကြောင်းကို ဆင်းသွားပြီး ကျန်တဲ့ မှတ်တမ်းတွေကတော့ နဂိုအတိုင်း ကျစ်ကျစ်လစ်လစ်ပဲ ရှိပါတယ်။",
  descriptionEn: "On records with a long sub-category name, the category title no longer breaks into a vertical letter-by-letter stack — the sub-category chip moves to its own line below, and every other record stays exactly as compact as before.",
  changesMy: [
      "ဘာကြောင့် ဖြစ်ရတာလဲ — မှတ်တမ်းတစ်ကြောင်းမှာ ကဏ္ဍခေါင်းစဉ်နဲ့ ကဏ္ဍခွဲတံဆိပ်က တစ်တန်းတည်း ရှိနေပြီး တံဆိပ်နာမည် ရှည်တဲ့အခါ (ဥပမာ စက်သုံးဆီ (ဓာတ်ဆီ/ဒီဇယ်)) ခေါင်းစဉ်နေရာကို အလွန်ကျဉ်းသွားအောင် ညှစ်ပစ်လို့ ယာဉ်စီမံခန့်ခွဲမှု ဆိုတဲ့ စာက ဒေါင်လိုက် တစ်လုံးချင်း ကွဲပြီး ဖတ်မရဖြစ်ခဲ့ပါတယ်။ တံဆိပ်က အရမ်းရှည်ရင် ခလုတ်တွေအောက်ထိ ကျော်ထွက်နိုင်တဲ့ အချက်လည်း ရှိခဲ့ပါတယ်။",
      "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — ခေါင်းစဉ်ကို သူ့သဘာဝအကျယ်အတိုင်း နေရာပေးထားလို့ ခေါင်းစဉ်နဲ့ တံဆိပ် တစ်တန်းတည်း မဆန့်ရင် တံဆိပ်က အောက်တစ်ကြောင်းကို အလိုအလျောက် ဆင်းသွားပြီး ခေါင်းစဉ်က အပြည့်အဝ ပေါ်ပါတယ်။ ဆန့်တဲ့ မှတ်တမ်းတွေမှာတော့ ဘာမှ မပြောင်းပါ။ တံဆိပ်နာမည် အရမ်းရှည်ရင် အဆုံးမှာ … နဲ့ တိုပြပြီး နာမည်အပြည့်အစုံကို ဖိထားကြည့်လို့ ရပါတယ်။ မှတ်တမ်းစာရင်းနဲ့ ရှာဖွေမှု နှစ်ခုစလုံးမှာ ပြင်ထားပြီး Dashboard၊ ပြက္ခဒိန်နဲ့ အသေးစိတ်မှာတော့ နဂိုကတည်းက မှန်နေလို့ မထိပါ။ Cloud / ပြင် / ဖျက် ခလုတ်တွေက နဂိုနေရာမှာပဲ နှိပ်လို့ရပြီး ဘေးတိုက် Scroll လုံးဝ မရှိပါ။",
      "စမ်းသပ်စစ်ဆေးမှု ရလဒ် — ခေါင်းစဉ်ရှည် + တံဆိပ်ရှည်၊ ခေါင်းစဉ်တို + တံဆိပ်ရှည်၊ မျှဝေအိတ် ထည့်သူနာမည်တံဆိပ်၊ ဆိုင်တံဆိပ်နဲ့ မှတ်ချက်ပါတဲ့ မှတ်တမ်းတွေကို ဖုန်းအကျယ် 360 / 390၊ မြန်မာ / English၊ အမှောင်ပုံစံနဲ့ ကွန်ပျူတာအကျယ်မှာ စမ်းထားပြီး မျက်နှာအားလုံး Bar မြဲပြီး ဘေးတိုက် Scroll မရှိတာကို စမ်းသပ်ချက်အားလုံးနဲ့ build စစ်ဆေးထားပါသည်။ ဖုန်းအစစ်မှာ ထပ်စစ်ဖို့ လိုပါသေးသည်။",
    ],
  changesEn: [
      "Root cause — the category title and the sub-category chip share one line in a record row, and when the chip name is long (for example Fuel (Petrol/Diesel)) it squeezed the title column almost shut, so a title like Vehicle Management broke into a vertical letter-by-letter stack that could not be read. A very long chip could also spill under the action buttons.",
      "How it was fixed — the title now keeps its natural width, so whenever title and chip do not fit side by side the chip moves to its own line below and the title shows in full. Rows that already fit are unchanged. A very long chip name is shortened with … and its full name shows on long-press. Records and search are both fixed; Dashboard, the calendars and the detail view were already correct and are untouched. The Cloud / edit / delete buttons stay exactly where they were, tappable, with no sideways scroll anywhere.",
      "Verification — long title with long chip, short title with long chip, the shared-wallet adder chip, and records with shop chips and notes were checked at phone widths 360 / 390, in Myanmar and English, in dark mode and at desktop width, with every view's bars pinned and no sideways scroll, alongside the full test suite and the build. A real-phone check is still needed.",
    ],
  changesTh: [],
  changesZh: [],
};
