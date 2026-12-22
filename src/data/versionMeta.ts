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

export const CURRENT_APP_VERSION = 'v7.7.99';
export const CURRENT_BUILD_NUMBER = 508;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.7.99',
  buildNumber: 508,
  releaseDate: '2026-12-22',
  releaseTime: '5:00 PM (MMT)',
  titleMy: "Menu နောက်ဆုံးအချက် မဖုံးတော့ပါ၊ ကဏ္ဍခွဲ တစ်ခုတည်းပါ",
  titleEn: "Menu last item no longer covered, one subcategory field",
  tag: 'fix',
  tagLabelMy: 'ပြင်ဆင်ချက်',
  tagLabelEn: 'Fix',
  descriptionMy: "+ Menu ရဲ့ နောက်ဆုံးအချက် ဖုံးနေတာနဲ့ ဆိုင် Form မှာ ကဏ္ဍခွဲ နှစ်ခါ ပေါ်နေတာကို ပြင်ပေးထားပါတယ်။",
  descriptionEn: "The + menu's last item is no longer covered, and the shop form shows subcategory only once.",
  changesMy: [
      "ဘာကြောင့် ဖြစ်ရတာလဲ — ပင်မမျက်နှာက အဝါရောင် + ခလုတ်ရဲ့ Menu ဟာ Hero ကတ်အတွင်းမှာပဲ ဖွင့်ခဲ့လို့ အောက်က ဘတ်ဂျက်ကတ်ရဲ့ တိုးတက်မှုတန်းတွေက Menu ရဲ့ နောက်ဆုံးအချက် (ငွေစု) ကို ဖုံးသွားပြီး နှိပ်လို့ မရခဲ့ပါ။ ဆိုင်ထည့်တဲ့ Form မှာလည်း ကဏ္ဍခွဲ ရွေးချယ်မှုအောက်မှာ ကဏ္ဍခွဲ စာရိုက်ကွက်တစ်ခု ထပ်ပါနေလို့ နှစ်ခါ ဖြစ်နေခဲ့ပါတယ်။",
      "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — Menu နဲ့ Dropdown အားလုံး (Hero +၊ ကာလ ရွေးချယ်မှု၊ ပိုက်ဆံအိတ် ရွေးချယ်မှု၊ Logo ရွေးချယ်မှု၊ Sync အသေးစိတ်) ကို ကတ်အပြင်ဘက်မှာ ဖွင့်ပြီး မျက်နှာပြင်အတွင်း အပြည့်ဝင်အောင် နေရာညှိ၊ လိုရင် အပေါ်ဘက် လှန်ဖွင့်ပေးထားလို့ ဘယ်အချက်မှ မဖုံးတော့ပါ။ ဆိုင် Form မှာ ကဏ္ဍခွဲ တစ်ခုတည်းသာ ကျန်ပြီး စိတ်ကြိုက် ကဏ္ဍခွဲ ထည့်တာလည်း နဂိုအတိုင်း ရပါတယ်။ သိမ်းထားပြီးသား ဆိုင်အချက်အလက်တွေ ဘာမှ မပျက်ပါ။",
      "စမ်းသပ်စစ်ဆေးမှု ရလဒ် — Menu ဖွင့်ထားတဲ့ ပုံစံကို မျက်နှာပြင် အကျယ် အမျိုးမျိုးမှာ စစ်ပြီး အချက်တိုင်းကို နှိပ်စမ်းထားသလို ဆိုင် Form မှာ ကဏ္ဍခွဲ တစ်ခုတည်းဖြစ်တာ၊ စိတ်ကြိုက် ထည့်ပြီး သိမ်း/ပြန်ဖွင့် စစ်တာနဲ့ စမ်းသပ်ချက်အားလုံး၊ build ကို စစ်ဆေးထားပါသည်။ ဖုန်းအစစ်မှာ ထပ်စစ်ဖို့ လိုပါသေးသည်။",
    ],
  changesEn: [
      "Root cause — the yellow + menu on the home screen opened inside the Hero card, so the budget card's progress bars below painted over its last item (Savings) and it could not be tapped. The shop form also showed a second free-text subcategory field under the subcategory chips, so subcategory appeared twice.",
      "How it was fixed — every menu and dropdown (Hero +, period picker, wallet picker, logo picker, sync details) now opens outside its card, clamped inside the screen and flipping upward when needed, so nothing is ever covered or cut off. The shop form keeps one subcategory control only, custom subcategories still work as before, and no saved shop data is lost.",
      "Verification — the open menu was checked at several screen widths with every item tapped, the shop form was checked for a single subcategory control with custom add, save and reopen, alongside the full test suite and the build. A real-phone check is still needed.",
    ],
  changesTh: [],
  changesZh: [],
};
