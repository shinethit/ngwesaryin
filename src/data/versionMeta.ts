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

export const CURRENT_APP_VERSION = 'v7.7.4';
export const CURRENT_BUILD_NUMBER = 418;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.7.4',
  buildNumber: 418,
  releaseDate: '2026-12-14',
  releaseTime: '12:00 PM (MMT)',
  titleMy: "လစဉ် ပေးရမည့်ငွေများ၊ အခုလုပ်သင့်သည်များနှင့် စာရိုက် အမြန်မှတ်ခြင်း",
  titleEn: "Monthly bills, things to do now and quick add by typing",
  tag: 'feature',
  tagLabelMy: 'Feature အသစ်',
  tagLabelEn: 'New Feature',
  descriptionMy: "အစီရင်ခံစာတွင် လစဉ် ပေးဆောင်ရမည့်ငွေများနှင့် အခုလုပ်သင့်သည်များ ပါလာပြီး၊ ပင်မစာမျက်နှာတွင် စာရိုက်ပြီး အမြန်မှတ်နိုင်ပါပြီ။ လမ်းညွှန်က ခေါင်းစဉ်စာရင်း ပုံစံ ဖြစ်သွားပြီး ပြက္ခဒိန်ချုပ်က နောက်ဆုံးမှတ်တမ်းများ အပေါ်သို့ ရောက်သွားပါတယ်။",
  descriptionEn: "Reports gains monthly bills and things to do now, and the home page gains quick add by typing. The guide becomes a headings list, and the calendar summary moves above recent transactions.",
  changesMy: [
    "ဘာကြောင့် ဖြစ်ရတာလဲ — လတိုင်း ပေးရမည့်ငွေတွေကို တစ်နေရာတည်းမှာ မမြင်ရဘဲ ရက်ကျော်သွားမှ သိရတတ်ပြီး၊ စာရင်းတစ်ခု မှတ်ဖို့ကလည်း အဆင့်များနေခဲ့ပါတယ်။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — အစီရင်ခံစာတွင် လစဉ် ပေးဆောင်ရမည့်ငွေများကို စုပြထားပြီး ပေးရမည့်ရက်၊ ထပ်နေတာ၊ ဈေးတက်လာတာနှင့် ကြာနေပြီ မပေးရသေးတာကို သတိပေးပါမယ် — ပေးပြီးရင် တစ်ချက်နှိပ်ပြီး မှတ်နိုင်ပါတယ်။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — အစီရင်ခံစာ အပေါ်ပိုင်းတွင် အခုလုပ်သင့်သည်များ အများဆုံး ၃ ခု ပြထားပြီး နှိပ်ရင် သက်ဆိုင်ရာနေရာကို သွားပေးရုံပါပဲ — အလိုအလျောက် ဘာမှ မလုပ်ပါ။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — ငွေကြေးခံနိုင်ရည် အမှတ်တွင် အပိုင်းတစ်ခုချင်းစီ၏ အဓိပ္ပာယ်နှင့် ဘာလုပ်ရင် ကောင်းလာမလဲကို ရှင်းရှင်းလင်းလင်း ထည့်ပြထားပါတယ်။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — ပင်မစာမျက်နှာတွင် စာရိုက်ပြီး အမြန်မှတ်နိုင်ပါပြီ — ဥပမာ \"ကော်ဖီ ၅၀၀၀\" ရိုက်ရင် ခန့်မှန်းပြပြီး စစ်ဆေးပြီးမှ သိမ်းပါမယ်၊ တန်းပြီး မသိမ်းပါ။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — အသုံးပြုပုံ လမ်းညွှန်တွင် ခေါင်းစဉ်များကို အရင်ပြပြီး ခေါင်းစဉ်တစ်ခုကို နှိပ်မှ အဲဒီအကြောင်းတစ်ခုတည်းကို အကျယ်ပြည့် ဖတ်ရပါမယ် — ပြန်သွားရန် ခလုတ်လည်း ပါပါတယ်။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — ပင်မစာမျက်နှာတွင် စာရင်းပြက္ခဒိန်ချုပ်ကို နောက်ဆုံးမှတ်တမ်းများ အပေါ်သို့ ရွှေ့ထားပြီး မြန်မာနှစ်/လနှင့် အင်္ဂလိပ်နှစ်/လကို တစ်ကြောင်းတည်း ပြထားပါတယ်။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — နောက်ဆုံးမှတ်တမ်းများတွင် သတ်မှတ်ထားတဲ့ အိုင်ကွန်အတိအကျ ပြပြီး ကဏ္ဍနှင့် ကဏ္ဍခွဲ နှစ်မျိုးလုံး ပြထားပါပြီ — အရင်က ကဏ္ဍခွဲတစ်ခုတည်းသာ ပြပြီး အိုင်ကွန် လွဲနေခဲ့ပါတယ်။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — Computer မျက်နှာပြင်တွင် အကြောင်းအရာများ အကျယ်အပြည့် ပြထားပြီး ဘေးအလွတ်နေရာများ မရှိတော့ပါ။ ဘတ်ဂျက်ကတ်ကို လက်ကျန်ကတ်အောက်တွင် ထားပြီး၊ စာရင်းပြက္ခဒိန်ချုပ်အတွက် သီးသန့်ကော်လံတစ်ခု ထားထားပါတယ်။",
    "စမ်းသပ်စစ်ဆေးမှု ရလဒ် — စမ်းသပ်မှု အစုံအလင်နှင့် အကျယ် လေးမျိုး (390/768/1024/1440) စစ်ဆေးမှုများ အောင်မြင်ထားပါတယ် — ဖုန်းပေါ်မှာ တိုက်ရိုက် စစ်ဆေးရန် ကျန်နေပါသေးတယ်။",
  ],
  changesEn: [
    "Root cause — Monthly payments were scattered, so a due date was easy to miss until it was already late, and recording one entry took several steps.",
    "How it was fixed — Reports now gathers your monthly bills in one place with due countdowns and short notes for duplicates, price rises and long-unpaid items — tap once to mark one paid.",
    "How it was fixed — The top of Reports shows at most 3 things to do now; tapping one only takes you to the right place — nothing happens automatically.",
    "How it was fixed — Each part of the financial resilience score now explains in plain words what it means and what helps it improve.",
    "How it was fixed — Quick add by typing on the home page — type \"coffee 5000\" and check the proposed record before saving; it never saves straight away.",
    "How it was fixed — The user guide now lists topic headings first; tapping a heading opens that one topic full width, with a back button to the list.",
    "How it was fixed — On the home page the Smart Calendar Summary now sits above Recent transactions, and the Myanmar and Gregorian month headings share one line.",
    "How it was fixed — Recent transactions now show the exact icon you set, with both the category and subcategory names — before, only the subcategory showed and the icon could differ.",
    "How it was fixed — On computer the content now fills the full screen width with no empty side margins. The budget card sits below the balance card, and the calendar summary keeps its own single column.",
    "Verification — The full test suite and checks across four widths (390/768/1024/1440) pass — a direct check on a phone is still owed.",
  ],
  changesTh: [],
  changesZh: [],
};
