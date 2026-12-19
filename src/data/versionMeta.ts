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

export const CURRENT_APP_VERSION = 'v7.7.66';
export const CURRENT_BUILD_NUMBER = 475;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.7.66',
  buildNumber: 475,
  releaseDate: '2026-12-19',
  releaseTime: '6:00 PM (MMT)',
  titleMy: "အစီရင်ခံစာ ကတ်အလွတ် ပြင်ဆင်ချက်",
  titleEn: "Reports blank card fix",
  tag: 'fix',
  tagLabelMy: 'ပြင်ဆင်ချက်',
  tagLabelEn: 'Fix',
  descriptionMy: "အစီရင်ခံစာ ကတ်ပွင့်ရင် အချက်အလက် ချက်ချင်း ပေါ်ပါပြီ။",
  descriptionEn: "Opened Reports cards show their detail right away.",
  changesMy: [
    "ဘာကြောင့် ဖြစ်ရတာလဲ — အစီရင်ခံစာမှာ ကတ်လေးကို နှိပ်ပွင့်လိုက်ရင် အသေးစိတ် အချက်အလက် မပေါ်ဘဲ အလွတ်ကတ်ကြီးပဲ ပေါ်နေပါသည်။ ကတ်လေးရဲ့ အမြင့်က ပွင့်လာတဲ့ အသေးစိတ်အထိ လိုက်ရှည်သွားလို့ အချက်အလက်က အောက်ကို တွန်းချခံရတာ ဖြစ်ပါသည်။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — ကတ်လေးက ပိတ်ထားချိန်မှာသာ တန်းအမြင့်တူ ဆွဲရှည်ပြီး၊ ပွင့်လိုက်ရင် ကတ်လေးအရွယ်အတိုင်း နေကာ အသေးစိတ်က သူ့အောက်မှာ ချက်ချင်း ပေါ်လာပါသည်။ ခံနိုင်ရည်အဆင့်၊ ဘေလ်အရေအတွက်နဲ့ လက်ကျန်လို အဓိကကိန်းတွေကိုလည်း ကတ်လေးပေါ်မှာတင် မြင်ရပါပြီ။ ကိန်းဂဏန်းနဲ့ မှတ်တမ်း ဘာမှ မပြောင်းပါ။",
    "စမ်းသပ်စစ်ဆေးမှု ရလဒ် — ကွန်ပျူတာနဲ့ ဖုန်း အရွယ်နှစ်မျိုးလုံးမှာ ကတ် ၁၁ ခုလုံး တစ်ခုစီ နှိပ်ပွင့်ပြီး အချက်အလက် ကတ်အောက်မှာ မှန်မှန်ပေါ်တာ၊ တစ်ခုနဲ့တစ်ခု မထပ်တာ၊ ဘေးတိုက် မရွှေ့တာနဲ့ စမ်းသပ်ချက်အားလုံး တိုင်းတာ စစ်ဆေးထားပါသည်။",
  ],
  changesEn: [
    "Root cause — in Reports, tapping a small card open showed a huge blank card instead of the detail. The tile stretched to the full height of the opened detail, pushing the real content below it.",
    "How it was fixed — a tile stretches to row height only while closed; opened, it keeps its small size and the detail appears right below it. Key figures such as the resilience score, bill count and balance now show on the tiles themselves. No figure or record changed.",
    "Verification — all 11 cards were tapped open one by one at computer and phone sizes and measured: content right below each tile, no overlap, no sideways scrolling, and the full test suite were checked.",
  ],
  changesTh: [],
  changesZh: [],
};
