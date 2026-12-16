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

export const CURRENT_APP_VERSION = 'v7.7.30';
export const CURRENT_BUILD_NUMBER = 439;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.7.30',
  buildNumber: 439,
  releaseDate: '2026-12-15',
  releaseTime: '8:00 PM (MMT)',
  titleMy: "မှတ်တမ်းပမာဏ ပြင်ဆင်ချက်၊ မှတ်စု+အစီအစဉ်",
  titleEn: "Record amount fix, journal + planner",
  tag: 'fix',
  tagLabelMy: 'ပြင်ဆင်ချက်',
  tagLabelEn: 'Fix',
  descriptionMy: "နေ့စဉ်မှတ်စု ပထမမျက်နှာပြင် ရှင်းလင်းသွားပြီး အကန့် ၆ ခု၊ အရောင်အကွက်သက်သက်၊ icon သက်သက် စာပုံစံချ ခလုတ်များ ပါလာကာ ပင်မမျက်နှာပြင် အမြန်ဝင်ရောက်ရန် ခေါက်သိမ်းနိုင်ပြီး အောက်ဘက် + မီနူးထဲ မှတ်စုနှင့် ငွေစု ပါလာပါတယ်။",
  descriptionEn: "Daily Notes opens clean with six topic sections, swatch-only colours and icon-only formatting; Quick Access folds from its heading, and the bottom + menu gains Journal and Savings.",
  changesMy: [
    "ဘာကြောင့် ဖြစ်ရတာလဲ — မှတ်စုမျက်နှာပြင် ဖွင့်လိုက်ရင် အကြံပြုချက်နဲ့ ပုံစံတွေက အပေါ်မှာ နေရာယူထားလို့ မှတ်စုစာရင်း မမြင်ရဘဲ၊ အရောင်အမည်တွေ စာသားနဲ့ ပြပြီး စာပုံစံချ ခလုတ်တွေလည်း စာသားများနေကာ အကြောင်းအရာအလိုက် အကန့် မရှိခဲ့ပါ။ ပင်မမျက်နှာပြင်မှာလည်း \"ရိုးရှင်းစွာ ပြမည်\" ခလုတ်က တစ်တန်းလုံး နေရာယူနေခဲ့ပါတယ်။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — မှတ်စု ပထမမျက်နှာပြင်ကို ရှင်းလင်းအောင် ပြန်စီထားပါတယ် — ရေးရန် ခလုတ်၊ အကန့်များ၊ ရှာဖွေမှုနဲ့ မှတ်စုစာရင်းသာ အရင်မြင်ရပြီး ပုံစံ/အကြံပြုချက်၊ အနှစ်ချုပ်/အမှတ်အသား/အရောင် စစ်ထုတ်မှု/ထုတ်ယူမှု၊ ပြက္ခဒိန်နဲ့ PIN တို့ကို ခလုတ်နှိပ်မှ ပွင့်တဲ့ အပိုင်းတွေထဲ ထည့်ထားပါတယ် — feature တစ်ခုမှ မလျော့ပါ။ အကန့် ၆ ခု (နေ့စဉ်၊ အလုပ်၊ ကျန်းမာရေး၊ မိသားစု၊ အတွေးအခေါ်၊ ကျေးဇူးတင်စရာ) ပါလာပြီး အကန့်အလိုက် ကြည့်နိုင်၊ ရေးနိုင်၊ ရွှေ့နိုင်ကာ မှတ်စုဟောင်းတွေက \"နေ့စဉ်\" အကန့်ထဲ အလိုအလျောက် ရောက်နေပြီး ရှာဖွေမှု၊ အမှတ်အသား၊ အရောင်တို့ အကန့်အားလုံးမှာ အလုပ်လုပ်ပါတယ်။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — အရောင်ရွေးရာမှာ အရောင်အကွက်များသာ ပြတော့ပြီး အမည်စာသား မပြတော့ပါ။ စာလုံးထူ၊ စာလုံးစောင်း၊ ခေါင်းစဉ်၊ စာရင်း၊ လုပ်စရာစာရင်း၊ ကိုးကားချက်၊ လင့်ခ် ခလုတ်တွေက icon များသာ ဖြစ်သွားပါတယ်။ ပင်မမျက်နှာပြင်က တစ်တန်းလုံး ခလုတ်ကို ဖယ်ပြီး အမြန်ဝင်ရောက်ရန် ခေါင်းစဉ်ဘေးမှာ ဖွင့်/ပိတ် ခလုတ်ငယ် ထားလိုက်ပါတယ် — ပိတ်ရင် အမြန်လင့်ခ်တွေ ချောမွေ့စွာ ခေါက်သိမ်းပြီး အခြေအနေကို မှတ်ထားပါတယ်။ အောက်ဘက် + မီနူးထဲလည်း နေ့စဉ်မှတ်စုနဲ့ ငွေစု ထည့်ထားပြီး စာရင်းပြက္ခဒိန်ချုပ် ခေါင်းစဉ်နဲ့ လ ရွေးချယ်မှုကို နေရာဆန့်ရင် တစ်တန်းတည်း၊ ကတ်ကျဉ်းရင် လ ရွေးချယ်မှု အကျယ်အပြည့် အောက်တစ်တန်းနဲ့ ဖတ်ရလွယ်အောင် ပြတော့ပါတယ်။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — ကဏ္ဍ icon ရွေးရာမှာ လှုပ်ရှားသော၊ အရောင်၊ အဖြူအမည်း အုပ်စု ၃ ခု ပြန်ပါလာပြီး မူလကဏ္ဍအားလုံးကို သင့်တော်လှပတဲ့ အရောင် icon တွေ ပြန်သတ်မှတ်ထားပါတယ် — ကိုယ်တိုင် ရွေးထားတဲ့ icon တွေက မပြောင်းပါ။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — မှတ်တမ်းပမာဏ ပျောက်ဆုံးမှု ပြင်ဆင်ချက် — ထည့်ထားတဲ့ မှတ်တမ်းတွေရဲ့ ပမာဏ ၀ ဖြစ်သွားတဲ့ ပြဿနာကို အမြစ်က ပြင်ထားပါတယ်။ ပမာဏ ရိုက်ထည့်ထားရင် သိမ်းတဲ့ပမာဏက ၀ ဘယ်တော့မှ မဖြစ်တော့ဘဲ၊ ပစ္စည်းစာရင်း/ခွဲရေးစာရင်းထဲမှာ ပမာဏ ကျန်နေတဲ့ မှတ်တမ်းဟောင်းတွေက အလိုအလျောက် ပြန်တွက်ပြီး ပြန်ပေါ်လာပါမယ်။ အဟောင်း/တစ်စိတ်တစ်ပိုင်း ဒေတာက ပမာဏရှိတဲ့ မှတ်တမ်းကို ၀ နဲ့ ထပ်မရေးနိုင်တော့ပါ။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — အစီအစဉ်ကို မှတ်စုထဲမှာပဲ ပေါင်းထည့်ထားပါတယ် — ရက်စွဲ၊ ခေါင်းစဉ်၊ မှတ်ချက်နဲ့ ပြီးစီးအမှတ်ခြစ်တို့ ပါပြီး ဒီနေ့/လာမည့်ရက်/ကျော်လွန်/ပြီးစီးအလိုက် အုပ်စုခွဲပြကာ ရွေးထားတဲ့နေ့ရဲ့ မှတ်စုဘေးမှာလည်း ပေါ်ပါတယ်။ အစီအစဉ်ကို မှတ်စုအဖြစ် ပြောင်းနိုင်ပြီး ကိုယ်တစ်ယောက်တည်းသာ မြင်ရ၍ PIN ဖြင့်လည်း ကာကွယ်ထားကာ မှတ်စု ပိတ်ထားရင် အစီအစဉ်လည်း မပေါ်ပါ။",
    "စမ်းသပ်စစ်ဆေးမှု ရလဒ် — မှတ်စု အကန့်များ၊ ဖွင့်/ပိတ် ခလုတ်၊ + မီနူး၊ icon အုပ်စုများနဲ့ ပြက္ခဒိန် ခေါင်းစဉ်တို့ကို အလိုအလျောက် စမ်းသပ်မှုများ၊ မျက်နှာပြင် စစ်ဆေးမှုများနဲ့ အစအဆုံး စမ်းသပ်မှုဖြင့် စစ်ထားပါတယ် — ဖုန်းပေါ်မှာ တိုက်ရိုက် စစ်ဆေးရန် ကျန်နေပါသေးတယ်။",
  ],
  changesEn: [
    "Root cause — Opening Daily Notes showed prompts and templates first, so the entries themselves were below the fold; colour names were written out as text, formatting buttons were wordy, and there were no topic sections. On Home, the \"Minimal view\" button took a whole line by itself.",
    "How it was fixed — The journal first screen is clean now: write button, section tabs, search, then your entries. Templates/prompts, stats/tags/colour filters/export, calendar and PIN live behind tidy toggle chips — no feature was removed. Six fixed sections (Daily, Work, Health, Family, Thoughts, Gratitude) with counts let you browse, write and move notes by section; existing notes sit in Daily automatically, and search, tags and colours work across and within sections.",
    "How it was fixed — Colour pickers show swatches only, with no visible colour names, and bold, italic, heading, list, checklist, quote and link are icon-only buttons. The full-line \"Minimal view\" button on Home is gone; a compact open/close toggle beside the Quick Access heading folds and unfolds the quick links smoothly and is remembered across reloads. The bottom + menu gains Journal and Savings, and the Smart Calendar Summary heading and month selector share one line where the card is wide enough, and in narrow cards the selector takes the full width under the heading so the month name stays readable.",
    "How it was fixed — The category icon picker has its three groups back (Live, Color, Black & white), and every default category gets a suitable pictorial icon — icons you chose yourself are unchanged.",
    "How it was fixed — Record amount data-loss fix: records whose amount turned to 0 are fixed at the root. A typed amount can never save as 0 again, older zeroed records whose items/splits still carry the money are recomputed and restored automatically, and stale or partial data can no longer overwrite a record that carries an amount with 0.",
    "How it was fixed — Planner is combined into the journal: plans carry a date, title, optional note and a done tick, grouped as overdue, today, upcoming and done, and shown beside that day's journal. A plan can move into the journal without duplicating data; only you can see plans, the PIN lock covers them, and they stay hidden while Daily Notes is off.",
    "Verification — Journal sections, the fold toggle, the + menu, icon groups and the calendar header were checked with automated tests, screen checks and end-to-end tests — a direct check on a phone is still owed.",
  ],
  changesTh: [],
  changesZh: [],
};
