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

export const CURRENT_APP_VERSION = 'v7.7.65';
export const CURRENT_BUILD_NUMBER = 474;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.7.65',
  buildNumber: 474,
  releaseDate: '2026-12-19',
  releaseTime: '6:00 PM (MMT)',
  titleMy: "ကတ်များ ၃ တန်း",
  titleEn: "Cards in 3 columns",
  tag: 'fix',
  tagLabelMy: 'ပြင်ဆင်ချက်',
  tagLabelEn: 'Fix',
  descriptionMy: "အစီရင်ခံစာနဲ့ ဘတ်ဂျက် ကတ်တွေ ၃ တန်း စီပြီး PDF ခလုတ် အပေါ်ဆုံး ရောက်ပါပြီ။",
  descriptionEn: "Reports and budget cards in 3 columns, PDF button at the top.",
  changesMy: [
    "ဘာကြောင့် ဖြစ်ရတာလဲ — အစီရင်ခံစာမှာ ကတ်တွေက ဘေးကို အပြည့်ရှည်ပြီး တစ်တန်းစီ ဖြစ်နေလို့ နေရာ အများကြီး စားနေပါသည်။ ချုံ့လိုက်ရုံနဲ့ မထူးပါ။ ဘတ်ဂျက်မှာလည်း မလိုဘဲ နေရာ သုံးထားတာ ရှိပါသည်။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — အစီရင်ခံစာ ကတ်တွေကို ၃ တန်း စီထားပါပြီ။ ကတ်လေးကို နှိပ်ရင် အသေးစိတ် အပြည့် ပွင့်လာပါသည်။ PDF ထုတ်ယူမည် ခလုတ်က အပေါ်ဆုံး ပိုက်ဆံအိတ်နဲ့ လ ကြားမှာ ရှိပြီး လက်ကျန် ကော်လံ ခလုတ်လည်း ဘေးမှာ ပါပါသည်။ ဘတ်ဂျက် ကတ်တွေ၊ စုငွေအိုး၊ အကြွေး၊ ကဏ္ဍနှင့် ဒေတာ စီမံခန့်ခွဲမှုမှာလည်း မျက်နှာပြင်ကျယ်ရင် ၃ တန်း စီပြီး နေရာစားတာတွေ လျှော့ထားပါသည်။ ကိန်းဂဏန်းနဲ့ လုပ်ဆောင်ချက် ဘာမှ မပြောင်းပါ။",
    "စမ်းသပ်စစ်ဆေးမှု ရလဒ် — ကွန်ပျူတာနဲ့ ဖုန်း အရွယ်နှစ်မျိုးလုံးမှာ အစီရင်ခံစာ/ဘတ်ဂျက် အရင်/အပြီး တိုင်းတာ၊ ကတ် ၁၁ ခုလုံး နှိပ်ပွင့်တာ၊ PDF ခလုတ်နဲ့ လက်ကျန် ခလုတ် အလုပ်လုပ်တာ၊ ဘေးတိုက် မရွှေ့တာနဲ့ စမ်းသပ်ချက်အားလုံး စစ်ဆေးထားပါသည်။ မှတ်တမ်းနဲ့ အချက်အလက်များ မပြောင်းပါ။",
  ],
  changesEn: [
    "Root cause — in Reports every card stretched the full width in its own row, so the page ate a lot of space. Collapsing them alone did not help. The budget also used space it did not need.",
    "How it was fixed — Reports cards are now arranged in 3 columns. Tap a small card and its full detail opens. The Export PDF button is at the very top, between the wallet and the month, with the running-balance switch beside it. Budget cards, savings pots, debts, categories and data management also use 3 columns on a wide screen, and wasted space is cut. No figure or function changed.",
    "Verification — Reports and Budget measured before and after at computer and phone sizes, all 11 cards tapped open, the PDF button and balance switch working, no sideways scrolling, and the full test suite were checked. Records and data are unchanged.",
  ],
  changesTh: [],
  changesZh: [],
};
