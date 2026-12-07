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

export const CURRENT_APP_VERSION = 'v7.6.87';
export const CURRENT_BUILD_NUMBER = 401;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.6.87',
  buildNumber: 401,
  releaseDate: '2026-12-07',
  releaseTime: '12:00 PM (MMT)',
  titleMy: 'အစီရင်ခံစာမှာ ကာလတစ်ခုတည်း ရွေးပြီး အပေါ်/အောက် ဘားတွေ ငြိမ်နေပါပြီ',
  titleEn: 'One shared period for Reports, and the top and bottom bars stay pinned',
  tag: 'feature',
  tagLabelMy: 'Feature အသစ်',
  tagLabelEn: 'New Feature',
  descriptionMy: 'အစီရင်ခံစာ (Reports) မှာ ကာလရွေးချယ်မှု နှစ်ခု ကွဲနေတာကို တစ်ခုတည်း ပေါင်းလိုက်ပါပြီ — တစ်ခုရွေးလိုက်ရင် အစီရင်ခံစာ၊ စာရင်းရှင်းတမ်း PDF နဲ့ စုငွေကတ် သုံးခုလုံး အဲဒီကာလအတိုင်း ပြပါတယ်။ အပေါ်ဘားနဲ့ အောက်ဘားကိုလည်း အဖြူရောင် အလုံး ပြောင်းပြီး blur ဖြုတ်လိုက်ပါပြီ — scroll လုပ်နေစဉ်လည်း ငြိမ်နေရမှာပါ။',
  descriptionEn: 'The two separate period pickers in Reports are now one shared period — one choice drives the report, the statement PDF and the Savings card together. The top and bottom bars now use a solid white surface with no blur, so they should stay pinned while scrolling.',
  changesMy: [
    'ဘာကြောင့် ဖြစ်ရတာလဲ — အစီရင်ခံစာ စာမျက်နှာမှာ ကာလရွေးချယ်မှု နှစ်ခု သီးခြားစီ ရှိနေခဲ့ပါတယ် — အပေါ်က အစီရင်ခံစာက တစ်ကာလ၊ အောက်က စာရင်းရှင်းတမ်းက နောက်တစ်ကာလ ဖြစ်နေနိုင်ပါတယ်။ ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — ကာလကတ် တစ်ခုတည်း အပေါ်မှာ ထားလိုက်ပါပြီ — ချစ်ပ်ရှစ်ခု (ဒီနေ့၊ ဒီအပတ်၊ ဒီလ၊ ပြီးခဲ့တဲ့လ၊ ဒီသုံးလပတ်၊ ဒီနှစ်၊ အချိန်အားလုံး၊ စိတ်ကြိုက်) နဲ့ စိတ်ကြိုက် ရက်စွဲရွေးချယ်မှုက အဲဒီကတ်ထဲမှာပဲ ရှိပါတယ် — ရွေးလိုက်တဲ့ ကာလက အစီရင်ခံစာ၊ စာရင်းရှင်းတမ်း PDF နဲ့ စုငွေကတ်တို့ကို တစ်ပြိုင်နက် သက်ရောက်ပါတယ် — ကျန်တဲ့ ကတ်တွေရဲ့ စုစုပေါင်းကတော့ အရင်အတိုင်း အချိန်အားလုံးအတိုင်း ကျန်ပါတယ်။ စမ်းသပ်စစ်ဆေးမှု ရလဒ် — ကာလ ရှစ်မျိုးလုံးရဲ့ ရက်အပိုင်းအခြားနဲ့ ဘာသာစကား လေးမျိုးလုံးရဲ့ ဖတ်စာကို အလိုအလျောက် စမ်းသပ်မှုများနဲ့ အတည်ပြုထားပါတယ် — ကတ်ရဲ့ အမြင့်နဲ့ ချစ်ပ်အစီအစဉ်ကိုတော့ ဖုန်းပေါ်မှာ တိုက်ရိုက် စစ်ဆေးရန် ကျန်နေပါသေးတယ်။',
    'ဘာကြောင့် ဖြစ်ရတာလဲ — scroll လုပ်ရင် အပေါ်ဘားက အပေါ်ကို လိုက်တက်သွားပြီး အောက်ဘားက အောက်ကို လိုက်ဆင်းသွားပါတယ် — ဘားနှစ်ခုလုံးမှာ ပါတဲ့ blur ကြောင့် ဖြစ်နိုင်ပါတယ်။ ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — ဘားနှစ်ခုလုံးရဲ့ နောက်ခံကို အဖြူရောင် အလုံး ပြောင်းပြီး blur ကို ဖြုတ်လိုက်ပါတယ် — ဘားတွေရဲ့ နေရာ၊ အရွယ်အစားနဲ့ ပုံစံ ကျန်တာတွေ အကုန် အရင်အတိုင်း ကျန်ပါတယ်။ စမ်းသပ်စစ်ဆေးမှု ရလဒ် — ကုဒ်မှာ ဘားနှစ်ခုလုံး blur မပါတော့ဘူးဆိုတာ အလိုအလျောက် စမ်းသပ်မှုနဲ့ အတည်ပြုထားပါတယ် — ဖုန်းပေါ်မှာ အမြန် scroll လုပ်ပြီး ငြိမ်နေမနေ တိုက်ရိုက် စစ်ဆေးရန် ကျန်နေပါသေးတယ်။',
  ],
  changesEn: [
    'Root cause — the Reports screen had two independent period pickers: the report at the top could show one period while the statement below showed another. How it was fixed — there is now one period card at the top with eight chips (Today, This week, This month, Last month, This quarter, This year, All time, Custom) and the custom date range inside the same card — the chosen period drives the report, the statement PDF and the Savings card together, while every other card keeps its all-time totals. Verification — all eight periods and all four languages are covered by automated tests; the card height and chip wrapping still need a direct check on a phone.',
    'Root cause — scrolling moved the top bar upward and the bottom bar downward off screen; the blur shared by both bars was the prime suspect. How it was fixed — both bars now use a solid white surface with the blur removed — their position, size and everything else stay exactly as before. Verification — automated tests confirm neither bar carries blur anymore; a fast-scroll check on a phone is still owed to prove both bars stay pinned.',
  ],
  changesTh: [],
  changesZh: [],
};
