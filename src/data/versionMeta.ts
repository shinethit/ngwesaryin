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

export const CURRENT_APP_VERSION = 'v7.7.61';
export const CURRENT_BUILD_NUMBER = 470;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.7.61',
  buildNumber: 470,
  releaseDate: '2026-12-18',
  releaseTime: '6:00 PM (MMT)',
  titleMy: "ခရစ္စမတ် နှင်းကျ Theme",
  titleEn: "Christmas snow theme",
  tag: 'fix',
  tagLabelMy: 'ပြင်ဆင်ချက်',
  tagLabelEn: 'Fix',
  descriptionMy: "ဆောင်းတွင်းမှာ နှင်းကျပြီး ခရစ္စမတ် အလှဆင်လေးများ ပါပါပြီ။",
  descriptionEn: "Falling snow and small Christmas touches for winter.",
  changesMy: [
    "ဘာကြောင့် ဖြစ်ရတာလဲ — ခရစ္စမတ်နဲ့ ဆောင်းတွင်း ကာလမှာ App က ပုံမှန်အတိုင်းပဲ ဖြစ်နေပြီး ရာသီအလိုက် အလှဆင်တာ မရှိသေးပါ။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — နှင်းပွင့်လေးများ ဖြည်းဖြည်း ကျလာပြီး လက်ကျန်ကတ်မှာ မီးကြိုးလေး၊ ခရစ္စမတ်သစ်ပင်နဲ့ လက်ဆောင်လေး၊ နှုတ်ခွန်းဆက်စကား ပါလာပါသည်။ အရောင်နဲ့ အထားအသို မပြောင်းပါ။ ဆက်တင်ထဲက ရာသီ Theme မှာ အလိုအလျောက် (ဒီဇင်ဘာ ၁ – ဇန်နဝါရီ ၅)၊ ဖွင့်မည်၊ ပိတ်မည် ရွေးနိုင်ပြီး ပိတ်ထားရင် ပုံမှန် App အတိုင်းပဲ ဖြစ်ပါသည်။ App ပိတ်ထားချိန် နှင်းမကျလို့ ဘက်ထရီ မကုန်ပါ။",
    "စမ်းသပ်စစ်ဆေးမှု ရလဒ် — ဖုန်းနဲ့ Desktop အရွယ်၊ အလင်းနဲ့ အမှောင် နှစ်မျိုးလုံးမှာ နှင်းကျတာ၊ မီးကြိုးနဲ့ သစ်ပင်၊ နှုတ်ခွန်းဆက်၊ ဆက်တင်က အလိုအလျောက်/ဖွင့်/ပိတ် ရွေးတာနဲ့ ပိတ်ရင် ပုံမှန်ပြန်ဖြစ်တာ၊ view အားလုံး စမ်းသပ်စစ်ဆေးထားပါသည်။ မှတ်တမ်းနဲ့ အချက်အလက်များ မပြောင်းပါ။",
  ],
  changesEn: [
    "Root cause — through Christmas and winter the app looked exactly as usual, with no seasonal touches.",
    "How it was fixed — snowflakes now drift gently down, and the balance card carries a string of lights, a small Christmas tree with a gift, and a short greeting. Colours and layout are unchanged. Settings has Seasonal Theme: Auto (1 December to 5 January), On, or Off — off is exactly the normal app. Snow stops while the app is in the background, so it does not use battery.",
    "Verification — at phone and Desktop sizes, in light and dark, the falling snow, lights and tree, the greeting, the Auto/On/Off setting with off returning to the normal app, and every view were checked. Records and data are unchanged.",
  ],
  changesTh: [],
  changesZh: [],
};
