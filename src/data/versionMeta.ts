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

export const CURRENT_APP_VERSION = 'v7.7.34';
export const CURRENT_BUILD_NUMBER = 443;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.7.34',
  buildNumber: 443,
  releaseDate: '2026-12-16',
  releaseTime: '4:30 PM (MMT)',
  titleMy: "မှတ်စု ခလုတ်များ ညီညီစီ၊ အနှုတ်အမှတ် နေရာရွှေ့၊ လာဘ်ကောင် ကြောင်",
  titleEn: "Even journal buttons, deficit badge moved up, lucky cat",
  tag: 'fix',
  tagLabelMy: 'ပြင်ဆင်ချက်',
  tagLabelEn: 'Fix',
  descriptionMy: "နေ့စဉ်မှတ်စုထဲက ပုံစံ၊ အကန့်နဲ့ စိတ်အခြေအနေ ခလုတ်တွေ အကျယ် အတူတူ ညီညီ စီထားပြီး «အနှုတ်ပြနေသည်» အမှတ်အသားက စုစုပေါင်းလက်ကျန် ဘေးကို ရွေ့သွားကာ «ဒီနေ့ သုံးလို့ရသည်» သင်္ကေတက လာဘ်ကောင် ကြောင် ဖြစ်သွားပါတယ်။",
  descriptionEn: "Template, Section and Mood buttons in Daily Notes now sit in even equal-width grids, the Negative Deficit badge moved beside the Total Balance label, and Safe to spend today has a lucky-cat icon.",
  changesMy: [
    "ဘာကြောင့် ဖြစ်ရတာလဲ — နေ့စဉ်မှတ်စု ရေးတဲ့နေရာက ပုံစံ (Template) ခလုတ်တွေက စာအရှည်/အတိုအလိုက် အကျယ် မတူကြလို့ အတန်းတွေ မညီ၊ ကော်လံတွေ မတည့်ဘဲ ရှုပ်နေသလို ဖြစ်နေပါတယ် — ရွေးလိုက်ရင် ✓ အမှတ်ကြောင့် ခလုတ် ပိုကျယ်လာပြီး ဘေးခလုတ်တွေပါ ရွေ့သွားပါတယ်။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — ပုံစံ ခလုတ်အားလုံးကို အကျယ် အတူတူ၊ အမြင့် အတူတူ ဇယားကွက် (grid) နဲ့ စီထားပါပြီ — ဖုန်းမှာ တစ်တန်း ၂ ခု၊ မျက်နှာပြင် ကျယ်ရင် တစ်တန်း ၃ ခု၊ အတန်းနဲ့ ကော်လံ အားလုံး တည့်ညီနေပြီး ရွေးထားတဲ့ ပုံစံတွေက အရောင်နဲ့ ✓ နဲ့ ရှင်းရှင်း ပေါ်ပါတယ်။ ရွေးတာ/ဖယ်တာက အရင်အတိုင်း အလုပ်လုပ်ပြီး ခလုတ် နှိပ်ရတာ မသေးပါ။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — အဲဒီ မျက်နှာပြင်ထဲက အကန့် (နေ့စဉ်/အလုပ်/ကျန်းမာရေး…) နဲ့ စိတ်အခြေအနေ ခလုတ်တွေလည်း ပုံစံတူ မညီတာမို့ အကျယ် အတူတူ ဇယားကွက်နဲ့ စီထားပါပြီ။ အရောင် အဝိုင်းတွေနဲ့ စာပြင်တဲ့ ကိရိယာတွေက အရင်ကတည်းက အရွယ် အတူတူမို့ မပြောင်းပါ။ #အမှတ်အသား ခလုတ်လေးတွေက ကိုယ်ရေးတဲ့ စာအရှည်အတိုင်း ပေါ်နေဆဲပါ — အကျယ် အတူတူ လုပ်ရင် ရှည်တဲ့ အမှတ်အသား ပြတ်သွားမှာမို့ပါ။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — ပင်မမျက်နှာပြင် စုစုပေါင်းလက်ကျန် အောက်က ကိန်းဂဏန်း အောက်မှာ သီးသန့်တစ်တန်း ယူထားတဲ့ «အနှုတ်ပြနေသည်» အမှတ်အသားကို စုစုပေါင်းလက်ကျန် စာတန်း ဘေးကို ရွှေ့ထားပါပြီ — တစ်တန်း သက်သာသွားပြီး အကြံပေး စာတန်းက ကိန်းဂဏန်း အောက်မှာ အရင်အတိုင်း ကျန်ပါတယ်။ အမှတ်အသားကို နှိပ်ရင် အသေးစိတ် ပွင့်တာ မပြောင်းပါ။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — «ဒီနေ့ သုံးလို့ရသည်» ဘေးက ဝက်ရုပ် သင်္ကေတကို လာဘ်ကောင် ကြောင် သင်္ကေတနဲ့ လဲထားပါပြီ — အခြား သင်္ကေတတွေနဲ့ ပုံစံ၊ အရွယ် အတူတူဖြစ်ပြီး ကိန်းဂဏန်းနဲ့ တွက်ချက်မှုက မပြောင်းပါ။",
    "စမ်းသပ်စစ်ဆေးမှု ရလဒ် — ပုံစံ/အကန့်/စိတ်အခြေအနေ ခလုတ်တွေရဲ့ အကျယ်၊ အမြင့်၊ အတန်းနဲ့ ကော်လံ တည့်ညီမှုကို မြန်မာ/အင်္ဂလိပ်၊ ဖုန်း/တက်ဘလက်/ကွန်ပျူတာ အကျယ် သုံးမျိုးလုံးမှာ အလိုအလျောက် တိုင်းတာ စစ်ထားပြီး ရွေးထားတဲ့ အခြေအနေ၊ သိမ်းဆည်းမှုနဲ့ မျက်နှာပြင်အားလုံး ပုံမှန် ပေါ်မပေါ်၊ «အနှုတ်ပြနေသည်» အမှတ်အသား နေရာအသစ်နဲ့ လာဘ်ကောင် ကြောင် သင်္ကေတကိုပါ စစ်ထားပါတယ် — ဖုန်းပေါ်မှာ တိုက်ရိုက် စစ်ဆေးရန် ကျန်နေပါသေးတယ်။",
  ],
  changesEn: [
    "Root cause — In the Daily Notes editor the template buttons were each as wide as their label, so rows and columns did not line up and looked uneven — and selecting one made it wider still (the ✓), pushing its neighbours sideways.",
    "How it was fixed — All template buttons now sit in an even grid with equal widths and equal heights — two per row on phones, three per row on wider screens — with every row and column aligned. Selected templates still show clearly in colour with a ✓, picking/removing works as before, and the tap targets stay full size.",
    "How it was fixed — The Section (Daily/Work/Health…) and Mood buttons in the same editor had the same uneven pattern, so they are in equal-width grids too. The colour circles and formatting tools were already equal squares and are unchanged. #Tag chips keep their natural widths, because forcing them equal would cut off long tags.",
    "How it was fixed — The “Negative Deficit” badge that took its own line under the Total Balance figure on Home now sits beside the Total Balance label, saving a line; the advice line stays under the figure, and tapping the badge still opens the health detail.",
    "How it was fixed — The pig icon beside “Safe to spend today” is now a lucky cat, in the same style and size as the other icons; the figure and its calculation are unchanged.",
    "Verification — Template, Section and Mood button widths, heights, row and column alignment were measured automatically in Myanmar and English at phone, tablet and computer widths, together with the selected state, saving, every screen rendering, the badge's new place and the lucky-cat icon — a direct check on a phone is still owed.",
  ],
  changesTh: [],
  changesZh: [],
};
