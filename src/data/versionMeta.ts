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

export const CURRENT_APP_VERSION = 'v7.7.11';
export const CURRENT_BUILD_NUMBER = 420;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.7.11',
  buildNumber: 420,
  releaseDate: '2026-12-15',
  releaseTime: '12:00 PM (MMT)',
  titleMy: "ပြက္ခဒိန်ချုပ် အပြည့်ပြသမှု၊ ရွေးထားသောနေ့ မှတ်တမ်းနှင့် နေ့စဉ်မှတ်စု တိုးချဲ့မှု",
  titleEn: "Full calendar text, selected-day records and a fuller day journal",
  tag: 'feature',
  tagLabelMy: 'Feature အသစ်',
  tagLabelEn: 'New Feature',
  descriptionMy: "ပြက္ခဒိန်ချုပ်က နေရာအပြည့်ယူပြီး စာသားအပြည့်ပြကာ၊ အောက်ကစာရင်းက ရွေးထားသောနေ့ မှတ်တမ်းတွေကိုသာ ပြတော့ပြီး၊ ပြက္ခဒိန်အောက်မှာ စိတ်အခြေအနေနှင့် အမှတ်အသားပါသော နေ့စဉ်မှတ်စု ပါလာပါတယ်။ ငွေကြေးကျန်းမာမှု ကတ်ကို ပင်မမျက်နှာပြင်က ဖယ်ထားပြီး ဝင်ငွေ/ထွက်ငွေ/အကြွေး ခလုတ်တွေက လက်ကျန်ကတ်အောက် တန်းစီလာပါတယ်။",
  descriptionEn: "The calendar summary fills its space with full, uncut text, the list below shows the selected day's records, and a day journal with mood and tags sits below the calendar. The Financial Health card leaves Home and the Income/Expense/Debt buttons move directly under the balance card.",
  changesMy: [
    "ဘာကြောင့် ဖြစ်ရတာလဲ — ပြက္ခဒိန်ချုပ်က ရနိုင်တဲ့နေရာကို အပြည့်မသုံးဘဲ ရက်ကွက်ထဲက ပမာဏနှင့် ဈေးနေ့စာသားတွေ ပြတ်တောက်နေခဲ့ပြီး၊ အောက်ကစာရင်းက ရွေးထားသောနေ့အစား နောက်ဆုံးမှတ်တမ်းတွေကိုသာ ပြနေခဲ့ပါတယ်။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — ပြက္ခဒိန်ချုပ်က ရနိုင်တဲ့နေရာအပြည့် ယူထားပြီး ရက်ကွက်ထဲက ဝင်ငွေ/ထွက်ငွေ/အသားတင် ပမာဏနှင့် ဈေးနေ့အမည်တွေကို မပြတ်တော့ဘဲ အပြည့်အစုံ ပြထားပါတယ် — ဖုန်း၊ တက်ဘလက်နှင့် ကွန်ပျူတာ အားလုံးမှာပါ။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — ပင်မမျက်နှာပြင်က ငွေကြေးကျန်းမာမှု ကတ်ကို ဖယ်ရှားထားပါတယ်။ ကျန်းမာမှုတွက်ချက်မှုနှင့် အခြားနေရာက ပြသမှုတွေကတော့ အရင်အတိုင်း ရှိပါတယ်။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — ပြက္ခဒိန်အောက်က မှတ်တမ်းစာရင်းက ပြက္ခဒိန်မှာ ရွေးထားသောနေ့၏ မှတ်တမ်းတွေကိုသာ ပြတော့ပြီး ခေါင်းစဉ်မှာ ရက်စွဲကို ဖော်ပြထားပါတယ်။ မှတ်တမ်းမရှိသောနေ့ဆိုလျှင်လည်း ရှင်းရှင်းလင်းလင်း ပြထားပါတယ်။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — ပြက္ခဒိန်အောက်မှာ ရွေးထားသောနေ့အတွက် နေ့စဉ်မှတ်စု နေရာ ပါလာပြီး ဝှက်/ပြ ခလုတ်၊ စိတ်အခြေအနေ ရွေးချယ်မှု၊ #အမှတ်အသား၊ ဆက်တိုက်ရေးထားသော ရက်အရေအတွက်နှင့် ယခင်နှစ်များက ဒီနေ့မှတ်စုများ ပါဝင်ပါတယ်။ မူလအားဖြင့် ပိတ်ထားဆဲဖြစ်ပြီး ကိုယ်တစ်ယောက်တည်းသာ မြင်ရပါတယ်။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — ဝင်ငွေ၊ ထွက်ငွေနှင့် အကြွေး ခလုတ် သုံးခုကို လက်ကျန်ကတ် (Hero) အောက် တန်းစီထားပါတယ် — မျက်နှာပြင် အရွယ်အားလုံးမှာပါ။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — အသုံးပြုနည်း လမ်းညွှန်တွင် ခေါင်းစဉ်တစ်ခု ဖတ်နေချိန် \"နားလည်ပါပြီ\" ကို နှိပ်လျှင် လမ်းညွှန်က ထွက်မသွားတော့ဘဲ ခေါင်းစဉ်စာရင်းသို့ ပြန်ရောက်ပါတယ်။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — လမ်းညွှန် ပေါ့ပ်အပ်ကို ဆွဲဖတ်ချိန်တွင် နောက်ကစာမျက်နှာ မရွေ့တော့ပါ။ ပိတ်လိုက်လျှင် ပုံမှန်အတိုင်း ပြန်ဆွဲနိုင်ပါတယ်။",
    "ဘယ်လို ပြင်ထားလဲ — ထွက်ငွေမှတ်တမ်း ပြင်ဆင်ရာတွင် ပမာဏကြီးကို ရိုက်ထည့်လိုက်လျှင် ပစ္စည်းစာရင်းထဲသို့ပါ တစ်ပါတည်း ပြောင်းပေးလိုက်သဖြင့် ရိုက်ထည့်ထားသော ပမာဏအတိုင်း သိမ်းဆည်းပါတော့သည် — ပစ္စည်းများစွာပါပြီး စုစုပေါင်းကို လျှော့ချလိုက်သည့်တိုင်အောင်ပါ (အရင်က သိမ်းပြီးပြီဟု ပြသော်လည်း ပမာဏဟောင်းပဲ ကျန်နေခဲ့ပါသည်)။",
    "စမ်းသပ်စစ်ဆေးမှု ရလဒ် — ပြက္ခဒိန်စာသား အပြည့်ပြသမှု၊ ရွေးထားသောနေ့ မှတ်တမ်း၊ နေ့စဉ်မှတ်စု အသစ်များ၊ ခလုတ်နေရာနှင့် လမ်းညွှန် အပြုအမူတို့ကို အလိုအလျောက် စမ်းသပ်မှုများနှင့် မျက်နှာပြင် စစ်ဆေးမှုများဖြင့် စစ်ထားပါတယ် — ဖုန်းပေါ်မှာ တိုက်ရိုက် စစ်ဆေးရန် ကျန်နေပါသေးတယ်။",
  ],
  changesEn: [
    "Root cause — The calendar summary did not use its full space and day-cell amounts and market-day names were cut off, while the list below showed the latest records instead of the selected day.",
    "How it was fixed — The calendar summary now fills its available space and day-cell income, expense, net and market-day names show in full, never cut off — on phone, tablet and desktop.",
    "How it was fixed — The Financial Health card is removed from Home. The health calculation and its views elsewhere are unchanged.",
    "How it was fixed — The records list below the calendar now shows the selected day's records only, with the date named in its heading, and a clear empty state for days with no records.",
    "How it was fixed — A day journal sits below the calendar for the selected day, with a show/hide button, mood picker, #tags, writing streak and notes from this day in past years. It is still off by default and only you can see it.",
    "How it was fixed — The Income, Expense and Debt buttons now sit directly under the balance card (Hero) at every screen size.",
    "How it was fixed — In the User Guide, tapping \"Got It\" while reading a topic returns to the headings list instead of leaving the guide.",
    "How it was fixed — Scrolling the guide popup no longer scrolls the page behind it, and normal scrolling returns when it closes.",
    "How it was fixed — typing the big amount while editing an expense now updates the item rows too, so the amount you typed is the amount saved, even with several items when you reduce the total (before, it showed a success message but kept the old amount).",
    "Verification — Full calendar text, selected-day records, the fuller day journal, button placement and guide behaviour were checked with automated tests and screen checks — a direct check on a phone is still owed.",
  ],
  changesTh: [],
  changesZh: [],
};
