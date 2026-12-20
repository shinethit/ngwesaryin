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

export const CURRENT_APP_VERSION = 'v7.7.75';
export const CURRENT_BUILD_NUMBER = 484;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.7.75',
  buildNumber: 484,
  releaseDate: '2026-12-20',
  releaseTime: '8:30 AM (MMT)',
  titleMy: "ဆိုင်အမည် နှစ်ထပ်ပေါ်တာ ပြင်ဆင်ချက်",
  titleEn: "Duplicate shop names fixed",
  tag: 'fix',
  tagLabelMy: 'ပြင်ဆင်ချက်',
  tagLabelEn: 'Fix',
  descriptionMy: "စာရင်းသွင်းချိန် ဆိုင်တစ်ဆိုင်တည်း နှစ်ခါ မပေါ်တော့ပါ။",
  descriptionEn: "One shop no longer appears twice when you enter a record.",
  changesMy: [
      "ဘာကြောင့် ဖြစ်ရတာလဲ — ဆိုင်အမည် အကြံပြုစာရင်းက အများပြင်ဆိုင်စာရင်းကိုသာ ထပ်မထပ် စစ်ပြီး ကိုယ်ပိုင်စာရင်းထဲက အမည်တူ မှတ်တမ်းနှစ်ခုကို မစစ်ပါ။ စာမရိုက်ခင် ပေါ်တဲ့ စာရင်းကလည်း လုံးဝ မစစ်လို့ ဆိုင်တစ်ဆိုင်တည်း နှစ်ခါ ပေါ်နေပါသည်။ (၁) နဲ့ (1)၊ နေရာလွတ် ကွာတာ၊ မမြင်ရတဲ့ စာလုံး ပါတာတွေကိုလည်း ဆိုင်အသစ်လို သတ်မှတ်မိပါသည်။",
      "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — ဆိုင်ရွေးရတဲ့ နေရာအားလုံး (စာရင်းသွင်း ဆိုင်အကွက်၊ ခွဲရေးတဲ့ တန်းတိုင်း၊ အလုံးစုံရှာဖွေမှု၊ Statement ဆိုင်ရွေးချယ်မှု၊ ကိုယ်ပိုင်ဆိုင်စာရင်း) မှာ ဆိုင်တစ်ဆိုင်ကို တစ်ခါပဲ ပြပါပြီ။ မြန်မာဂဏန်း/အင်္ဂလိပ်ဂဏန်း၊ နေရာလွတ်၊ ကွင်းစ နေရာလွတ်နဲ့ မမြင်ရတဲ့ စာလုံးတွေကို ဆိုင်တစ်ဆိုင်တည်းအဖြစ် မှတ်ပြီး ဆိုင်ခွဲ (၂) လို တကယ်ကွဲတဲ့ဆိုင်ကတော့ သီးခြား ဆက်ပေါ်ပါသည်။ အမည်တူ ဆိုင်အသစ် ထပ်ဖန်တီးလို့လည်း မရတော့ပါ။ ဆိုင်လမ်းညွှန်မှာ ထပ်နေသောဆိုင်နဲ့ အမည်မသိ (Unknown) ဆိုင်တွေကို အရင်စစ်ပြပြီး ကိုယ်တိုင် အတည်ပြုမှ သန့်ရှင်းပေးတဲ့ ခလုတ်လည်း ပါလာပါသည် — ထားမည့်ဆိုင်၊ ပေါင်းဖယ်မည့် မှတ်တမ်းနဲ့ စာရင်းအရေအတွက် အကုန်ပြပြီး Menu တွေ ပေါင်းပေးကာ စာရင်းများကို လုံးဝ မထိပါ။ ပြက္ခဒိန်မှာ ဒီဇင်ဘာ ၂၅ ခရစ္စမတ်နေ့ ကွက်လေးမှာ ဆန်တာဦးထုပ်ဆောင်းထားတဲ့ လာဘ်ကောင်ကြောင်လေး၊ နှင်းလူလေးနဲ့ နှင်းစက်လေးတွေ အလှဆင်ထားပြီး ရက်စွဲနဲ့ အမှတ်အသားတွေ အရင်အတိုင်း ရှင်းရှင်း မြင်ရပါသည်။ လာဘ်ကောင်ကြောင်လေး Hero Card မှာလည်း ရောက်လာပြီး စာရင်းရှင်းတမ်း PDF ထိပ်မှာ ပစ်တိုင်းထောင်လေး ပါလာပါသည်။ PDF လက်ကျန်ခလုတ်မှာလည်း 'လက်ကျန် အစဉ်လိုက်' လို့ ရှင်းရှင်း ရေးထားပြီး ဖွင့်လျှင် စာရင်းတစ်ကြောင်းချင်းအပြီး လက်ကျန်ကို ပြပေးပါသည်။",
      "စမ်းသပ်စစ်ဆေးမှု ရလဒ် — ကိုယ်ပိုင်အချင်းချင်း ထပ်တာ၊ အများပြင်နဲ့ ထပ်တာ၊ စာမရိုက်ခင် စာရင်း၊ (၁)/(1)၊ နေရာလွတ်နဲ့ မမြင်ရတဲ့ စာလုံး ပုံစံအားလုံး စမ်းသပ်ချက် အသစ်တွေနဲ့ စမ်းသပ်ချက်အားလုံး၊ build ပါ စစ်ဆေးထားပြီး ဖုန်း၊ ဖုန်းအလျားလိုက်နဲ့ ကွန်ပျူတာ အရွယ်တွေ တိုင်းတာစစ်ဆေးထားပါသည်။ ဖုန်းအစစ်မှာ ထပ်စစ်ဖို့ လိုပါသေးသည်။",
    ],
  changesEn: [
      "Root cause — the shop-name suggestions only checked the public directory for duplicates, never two same-name records in your own list, and the list shown before typing was not checked at all, so one shop appeared twice. A branch written (၁) or (1), different spacing, or an invisible character inside the name could also be treated as a brand-new shop.",
      "How it was fixed — every place you pick a shop (the entry shop field, every split row, global search, the Statement shop picker and your own shop list) now shows one shop once. Myanmar or Latin digits, spacing, bracket spacing and invisible characters count as the same shop, while a real branch such as (၂) still lists separately. A same-name shop can no longer be created again either. The shop directory also gained a cleanup button for duplicate and Unknown shops: it shows the keeper, every record to remove and the transaction counts first, and only merges menus and removes records after you confirm — transactions are never touched. The 25 December calendar cell also carries our lucky cat in a Santa hat with a snowman and snowflakes, with the date and every marker still clear. The lucky cat also sits in the Hero card, a little ပစ်တိုင်းထောင် doll heads the statement PDF, and the PDF balance switch is now clearly labelled Running balance — when on, it shows the balance after every record.",
      "Verification — new tests cover private duplicates, public duplicates, the before-typing list, (၁)/(1), spacing and invisible-character shapes, alongside the full test suite and build, measured at phone, phone-landscape and desktop sizes. A real-phone check is still needed.",
    ],
  changesTh: [],
  changesZh: [],
};
