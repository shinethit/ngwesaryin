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

export const CURRENT_APP_VERSION = 'v7.7.43';
export const CURRENT_BUILD_NUMBER = 452;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.7.43',
  buildNumber: 452,
  releaseDate: '2026-12-18',
  releaseTime: '7:00 AM (MMT)',
  titleMy: "ဥပုသ်၊ ရက်ရာဇာ/ပြဿဒါး၊ နဂါးခေါင်း",
  titleEn: "Sabbath, Yat Yaza/Pyathada, Naga head",
  tag: 'feature',
  tagLabelMy: 'Feature အသစ်',
  tagLabelEn: 'New Feature',
  descriptionMy: "ပြက္ခဒိန်မှာ ဥပုသ်/အဖိတ်၊ ရက်ရာဇာ/ပြဿဒါးနဲ့ နဂါးခေါင်း နှိပ်ခလုတ်တွေ ပါလာပါတယ်။",
  descriptionEn: "The calendar gains Sabbath/eve, Yat Yaza/Pyathada and Naga head tap chips.",
  changesMy: [
    "ဘာကြောင့် ဖြစ်ရတာလဲ — ပြက္ခဒိန်မှာ မြန်မာရက်၊ ဈေးနေ့နဲ့ ရုံးပိတ်ရက်သာ ရှိပြီး ဥပုသ်၊ ရက်ရာဇာ/ပြဿဒါးနဲ့ နဂါးခေါင်း မရှိသေးတာပါ။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — ပြက္ခဒိန်အောက်မှာ နှိပ်ခလုတ် သုံးခု ထပ်ထည့်ထားပါတယ် — ဥပုသ်၊ ရက်ရာဇာ/ပြဿဒါး၊ နဂါးခေါင်း။ စာလုံးကိုယ်တိုင် နှိပ်ရပြီး အရောင် ပြောင်းပါတယ်။",
    "ဥပုသ်နေ့ကို အစိမ်းပြာ အစက်၊ အဖိတ်နေ့ကို အစိမ်းပြာ စက်ဝိုင်းနဲ့ ပြပါတယ် — လဆန်း ၈ ရက်၊ လပြည့်၊ လဆုတ် ၈ ရက်၊ လကွယ် အားလုံးပါ။",
    "ရက်ရာဇာကို အစိမ်း စိန်ပုံ၊ ပြဿဒါးကို အနီ လေးထောင့်နဲ့ ပြပါတယ် — မွန်းလွဲပိုင်းသာ ပြဿဒါးကျတဲ့နေ့မှာ အလွတ် လေးထောင့်ပါ။",
    "နဂါးခေါင်း အရပ်ကို မြှားသေးသေးနဲ့ ပြပါတယ် — မြန်မာလအလိုက် အရပ် ပြောင်းပါတယ်။",
    "နေ့တစ်နေ့ နှိပ်လိုက်ရင် မြန်မာရက် အပြည့်အစုံ၊ ဥပုသ်/အဖိတ်၊ ရက်ရာဇာ/ပြဿဒါး (မွန်းလွဲဆိုရင် ရေးပြထားပါတယ်)၊ နဂါးခေါင်း အရပ်နဲ့ ရုံးပိတ်ရက် ရှိရင် အတူ ပေါ်ပါတယ်။",
    "ရိုးရာအယူအဆ မှတ်ချက်က ⓘ အောက်မှာသာ ရှိပါတယ် — ကျမ်းဂန်ဇယားများ ကွဲလွဲနိုင်ကြောင်း ဖော်ပြထားပါတယ်။",
    "ဥပုသ်က အစတည်းက ဖွင့်ထားပြီး ရက်ရာဇာ/ပြဿဒါးနဲ့ နဂါးခေါင်းက မရှုပ်အောင် ပိတ်ထားပါတယ် — လိုမှ နှိပ်ဖွင့်ပါ၊ ရွေးထားတာ သိမ်းထားပါတယ်။",
    "ဈေးနေ့၊ မြန်မာပြက္ခဒိန်၊ ရုံးပိတ်ရက်၊ ရက်သတ္တပတ်/လ အားလုံး အရင်အတိုင်းပါ — ဘေးတိုက် ဆွဲစရာ ဘယ်မှာမှ မရှိပါ။",
    "စမ်းသပ်စစ်ဆေးမှု ရလဒ် — ဥပုသ်၊ ရက်ရာဇာ/ပြဿဒါး အုပ်စုအားလုံး၊ နဂါးခေါင်း၊ ဈေးနေ့ မပြောင်းတာတို့ကို အလိုအလျောက် စမ်းသပ်မှုများဖြင့် စစ်ထားပါတယ် — ဖုန်းပေါ်မှာ တိုက်ရိုက် စစ်ဆေးရန် ကျန်နေပါသေးတယ်။",
  ],
  changesEn: [
    "Root cause — the calendar had the Myanmar date, market day and holidays, but no Sabbath, Yat Yaza/Pyathada or Naga head yet.",
    "Fix — three more tap chips under the calendar chips: Sabbath, Yat Yaza/Pyathada and Naga head. The label itself is the button and changes colour.",
    "Sabbath days get a teal dot and Sabbath eve a teal ring — waxing 8, full moon, waning 8 and new moon, all of them.",
    "Yat Yaza is an emerald diamond, Pyathada a rose square — hollow when only the afternoon is Pyathada.",
    "The Naga head direction shows as a small arrow, changing with the Myanmar month.",
    "Tap a day and the full Myanmar date, Sabbath/eve, Yat Yaza/Pyathada (afternoon labelled), Naga head direction and any holiday show together.",
    "The traditional-belief note sits under a small ⓘ — published tables can differ from one another.",
    "Sabbath starts on; Yat Yaza/Pyathada and Naga head start off so the grid stays clear — tap them on when wanted, choices are saved.",
    "Market day, Myanmar calendar, holidays and Week/Month are exactly as before — no horizontal scrolling anywhere.",
    "Verification — Sabbath, every Yat Yaza/Pyathada group, Naga head and the unchanged market anchor were checked with automated tests — a direct check on a phone is still owed.",
  ],
  changesTh: [],
  changesZh: [],
};
