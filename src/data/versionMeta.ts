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

export const CURRENT_APP_VERSION = 'v7.7.40';
export const CURRENT_BUILD_NUMBER = 449;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.7.40',
  buildNumber: 449,
  releaseDate: '2026-12-17',
  releaseTime: '7:30 PM (MMT)',
  titleMy: "ပြက္ခဒိန် ခလုတ်တစ်ခု၊ မှတ်စု ကျစ်လစ်၊ ဆိုင်လမ်းညွှန် အသွင်သစ်",
  titleEn: "One calendar chip, compact journal, shop directory redesign",
  tag: 'fix',
  tagLabelMy: 'ပြင်ဆင်ချက်',
  tagLabelEn: 'Fix',
  descriptionMy: "ရက်သတ္တပတ်/လ ခလုတ်တစ်ခု၊ မှတ်စု အကြောင်းအရာ ၂ တန်း၊ ဘေးတိုက်ဆွဲစရာ မရှိ၊ အမြန်ခလုတ် ၆ ခု တစ်တန်း၊ ဆိုင်လမ်းညွှန် အစိမ်းရင့်/ရွှေ၊ slider သေး၊ အရောင်အကွက် တစ်ခုတည်း။",
  descriptionEn: "One week/month chip, journal topics in 2 rows, no horizontal scroll, 6 quick links in one row, emerald/gold shop directory, compact mood slider, one colour box.",
  changesMy: [
    "ပြက္ခဒိန် — ဈေးနေ့ ခလုတ်တန်းမှာပဲ ခလုတ်တစ်ခုတည်းနဲ့ ရက်သတ္တပတ် / လ ပြောင်းနိုင်ပါပြီ။",
    "မှတ်စု အကြောင်းအရာ ၈ ခုက ဖုန်းမျက်နှာပြင်မှာ ၂ တန်းတည်းနဲ့ အားလုံး ပေါ်ပါတယ်။",
    "ဘေးတိုက် ဆွဲရတာ လုံးဝ မရှိတော့ပါ — မှတ်စု အကြောင်းအရာနဲ့ တခြားနေရာတွေမှာ dropdown / အောက်ဆင်း တန်းတွေ သုံးထားပါတယ်။",
    "အမြန် ဝင်ရောက်ရန် ခလုတ် ၆ ခုက တစ်တန်းတည်း ဖြစ်သွားပါပြီ။",
    "ဆိုင်လမ်းညွှန် — အစိမ်းရင့်နဲ့ ရွှေရောင်၊ ကတ်တွေ ကျစ်လစ်သပ်ရပ်သွားပြီး ဖုန်းနဲ့ KPay တူရင် နံပါတ် တစ်ကြိမ်တည်း ပြပါတယ်။ လုပ်ဆောင်ပုံ မပြောင်းပါ။",
    "မှတ်စု စိတ်အခြေအနေ slider သေးကျစ်သွားပါပြီ — အဆင့် ၅ ဆင့်နဲ့ အရောင်တွေ အရင်အတိုင်းပါ။",
    "မှတ်စု အရောင်ကို B / I ခလုတ်တန်းက အကွက်တစ်ခုတည်းကနေ ရွေးရပါပြီ — မှတ်စုဟောင်းတွေ အရင်အတိုင်း ပွင့်ပါတယ်။",
    "မှတ်စု — #အမှတ်အသား အကွက် သီးသန့် မရှိတော့ပါ၊ အကြောင်းအရာကသာ အမျိုးအစားခွဲတာ ဖြစ်ပါတယ်။ စာထဲ # နဲ့ ရေးထားတာနဲ့ မှတ်စုဟောင်းက အမှတ်အသားတွေ မပျက်ပါ။",
    "မှတ်စု ရက်စွဲ တစ်ကြောင်းတည်း ဖြစ်ပြီး သင်္ကေတတွေ သပ်ရပ်တူညီသွားကာ ရှင်းလင်းချက်က ⓘ အောက်မှာပဲ ရှိပါတယ်။",
    "စမ်းသပ်စစ်ဆေးမှု ရလဒ် — အလိုအလျောက် စမ်းသပ်မှုနဲ့ မျက်နှာပြင် စစ်ဆေးမှုများဖြင့် စစ်ထားပါတယ် — ဖုန်းပေါ်မှာ တိုက်ရိုက် စစ်ဆေးရန် ကျန်နေပါသေးတယ်။",
  ],
  changesEn: [
    "Calendar — one chip on the market-day row switches Week / Month.",
    "All 8 journal topics fit in 2 rows on a phone.",
    "No horizontal scrolling anywhere — journal topics and other rows use dropdowns or wrap.",
    "The 6 Quick Access links sit in one row.",
    "Shop directory — emerald and gold, compact neutral cards, and a number that is both phone and KPay shows once. Behaviour unchanged.",
    "The journal mood slider is compact — same 5 steps and colours.",
    "Journal colour is picked from one box in the B / I toolbar — older notes open as before.",
    "Journal — the separate # Tags field is gone; topics are the classification. Inline #words and older notes' tags are kept, no data loss.",
    "Journal date is one line, icons are consistent, and explanations sit under the ⓘ icon.",
    "Verification — checked with automated tests and screen checks — a direct check on a phone is still owed.",
  ],
  changesTh: [],
  changesZh: [],
};
