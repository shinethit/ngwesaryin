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

export const CURRENT_APP_VERSION = 'v7.7.32';
export const CURRENT_BUILD_NUMBER = 441;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.7.32',
  buildNumber: 441,
  releaseDate: '2026-12-16',
  releaseTime: '11:30 AM (MMT)',
  titleMy: "ရွေးထားသောနေ့ မှတ်တမ်း ပြက္ခဒိန်အောက်",
  titleEn: "Selected-day records under the calendar",
  tag: 'fix',
  tagLabelMy: 'ပြင်ဆင်ချက်',
  tagLabelEn: 'Fix',
  descriptionMy: "ပင်မမျက်နှာပြင်မှာ ပြက္ခဒိန်၊ ရွေးထားသောနေ့ မှတ်တမ်း၊ မှတ်စု အစဉ်အတိုင်း ပြန်စီထားပါတယ်။",
  descriptionEn: "Home is reordered to calendar, selected-day records, then Journal.",
  changesMy: [
    "ဘာကြောင့် ဖြစ်ရတာလဲ — ပင်မမျက်နှာပြင်မှာ ပြက္ခဒိန်အောက်မှာ မှတ်စု (Journal) က အရင်လာပြီး ရွေးထားသောနေ့ မှတ်တမ်းများက မှတ်စုအောက်မှာမှ ရှိနေလို့ ရွေးထားတဲ့နေ့ရဲ့ မှတ်တမ်းကို ကြည့်ဖို့ မှတ်စုကို ကျော်ဆင်းရပါတယ်။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — ရွေးထားသောနေ့ မှတ်တမ်းများကို ပြက္ခဒိန် အောက်တည့်တည့်မှာ ထားလိုက်ပါတယ် — ပြက္ခဒိန်မှာ ရက်ရွေးလိုက်တာနဲ့ အဲဒီနေ့ရဲ့ မှတ်တမ်းတွေ အောက်မှာ တန်းပေါ်ပါတယ်။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — မှတ်စု (Journal) ကို မှတ်တမ်းများရဲ့ အောက်မှာ ထားလိုက်ပါတယ် — မှတ်စု ပိတ်ထားရင် ဖွင့်ဖို့ ကတ်ကလည်း အဲဒီနေရာမှာပဲ ပေါ်ပါတယ်။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — ဖုန်း၊ တက်ဘလက်နဲ့ ကွန်ပျူတာ မျက်နှာပြင်အားလုံးမှာ အစဉ်က အတူတူပါပဲ — ပြက္ခဒိန်၊ ရွေးထားသောနေ့ မှတ်တမ်း၊ မှတ်စု ဆိုတဲ့ အစဉ်အတိုင်း ပေါ်ပါတယ်။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — နေရာအစဉ်ပဲ လဲထားတာပါ — မှတ်တမ်း၊ မှတ်စုနဲ့ ပြက္ခဒိန် data နဲ့ လုပ်ဆောင်ချက်တွေ တစ်ခုမှ မပြောင်းပါ။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — ရွေးထားတဲ့နေ့ တစ်ခုတည်းကို ပြက္ခဒိန်၊ မှတ်တမ်းနဲ့ မှတ်စု သုံးနေရာလုံးက အတူသုံးနေဆဲမို့ ရက်ပြောင်းရင် သုံးနေရာလုံး အတူ လိုက်ပြောင်းပါတယ်။",
    "ဘာကြောင့် ဖြစ်ရတာလဲ — VPN မပါရင် Login screen မှာပဲ ရပ်နေပါတယ်။ အက်ပ်လိပ်စာက ပွင့်ပေမယ့် ဝင်ရောက်ရန် ဆာဗာ (Google/Firebase) ချိတ်ဆက်မှုက ပိတ်ဆို့ခံရရင် မကျဘဲ ကြာရှည် ရပ်နေလို့ ဝင်ရောက်ခလုတ်က အဆုံးမရှိ လည်နေပြီး ဘာကြောင့်မှန်း မပြ၊ အခြားလိပ်စာလည်း မပြခဲ့ပါ။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — Email၊ အကောင့်သစ်၊ Passkey နဲ့ စကားဝှက် ပြန်သတ်မှတ်မှု ဝင်ရောက်မှုအားလုံးကို အချိန်အကန့်အသတ် ထားလိုက်ပါတယ် — ဆာဗာ မတုံ့ပြန်ရင် အဆုံးမရှိ မစောင့်တော့ဘဲ ရှင်းလင်းတဲ့ အကြောင်းကြားစာ ပြပါတယ်။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — ဝင်ရောက်မှု ကြာနေရင် ဒါမှမဟုတ် သိမ်းထားတဲ့ အကောင့်ကို စစ်မရရင် Login screen မှာ အကြောင်းရင်း၊ အခြားလိပ်စာ (ngwesaryin.pages.dev ↔ www.ngwesaryin.cc.cd) နဲ့ ဒီစက်ထဲမှာပဲ အကောင့်မဝင်ဘဲ သုံးနိုင်တဲ့ ခလုတ်ကို ပြထားပါတယ် — စောင့်တာ ရပ်ပြီး ပြန်ကြိုးစားလို့လည်း ရပါတယ်။ အကောင့် data ကတော့ လုံခြုံရေးအရ အမှန်တကယ် ဝင်ရောက်မှသာ ပွင့်ပါတယ်။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — ဆိုင်အချက်အလက် သိမ်းဆည်းလိုက်ရင် \"ဖျက်ပြီးပါပြီ\" လို့ မှားပေါ်နေတာကို ပြင်ထားပါတယ် — ကိုယ်ပိုင်ဆိုင်ကို ပြည်သူ့လမ်းညွှန်သို့ ရွှေ့သိမ်းတဲ့အခါ မူရင်းကို ဖယ်တဲ့ အဆင့်ရဲ့ ဖျက်ပြီး အကြောင်းကြားစာက တစ်ခုတည်း ပေါ်နေခဲ့တာပါ။ အခုတော့ သိမ်းရင် \"သိမ်းဆည်းပြီးပါပြီ\" လို့သာ ပေါ်ပြီး ဖျက်ပြီး စာသားက ဖျက်တဲ့အခါမှာသာ ပေါ်ပါတယ်။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — မှတ်စု ရေးတဲ့ sheet ရွေ့/ဖြတ်နေတာကို ထပ်ပြင်ထားပါတယ် — စာရိုက်အကွက်တွေ 16px ထက် ငယ်နေလို့ iPhone က နှိပ်လိုက်ရင် အလိုအလျောက် zoom ချဲ့ပြီး sheet က ရွေ့သွားခဲ့တာပါ။ အကွက်အားလုံးကို 16px ထားပြီး နောက်ခံစာမျက်နှာကိုလည်း လုံးဝ မရွေ့အောင် ချုပ်ထားပါတယ်။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — နေ့စဉ်မှတ်စု ဖွင့်/ပိတ် ခလုတ်ကို အကောင့်မျက်နှာပြင်ကနေ ဆက်တင် (အထွေထွေ) ထဲ ရွှေ့ထားပါတယ် — ဖွင့်/ပိတ် လုပ်နိုင်တာ အဲဒီနေရာတစ်ခုတည်းမှာပဲ ဖြစ်ပြီး ပင်မမျက်နှာပြင်က မှတ်စုကတ်က ဆက်တင်ဆီ ညွှန်ပြပေးရုံသာ ဖြစ်ပါတယ်။ ဖွင့်/ပိတ် အခြေအနေ သိမ်းဆည်းမှုနဲ့ စက်အချင်းချင်း ချိတ်ဆက်မှုက မပြောင်းပါ — ပိတ်လိုက်ရင် မှတ်စုများ မပျက်ဘဲ ပြန်ဖွင့်ရင် ပြန်ပေါ်ပါတယ်။",
    "စမ်းသပ်စစ်ဆေးမှု ရလဒ် — အစဉ်အတိုင်း ပေါ်မှု၊ ရက်ရွေးရင် မှတ်တမ်းပြောင်းမှု၊ မှတ်စု ဖွင့်နိုင်မှု၊ ဆက်တင်ထဲက ဖွင့်/ပိတ် ခလုတ် အလုပ်လုပ်မှုကို အလိုအလျောက် စမ်းသပ်မှုများ၊ မျက်နှာပြင် စစ်ဆေးမှုများနဲ့ အစအဆုံး စမ်းသပ်မှုဖြင့် စစ်ထားပါတယ် — ဖုန်းပေါ်မှာ တိုက်ရိုက် စစ်ဆေးရန် ကျန်နေပါသေးတယ်။",
  ],
  changesEn: [
    "Root cause — On Home the Journal sat directly under the calendar and the selected day's records were below the Journal, so checking the day you picked meant scrolling past the Journal first.",
    "How it was fixed — Records for the selected day now sit directly under the calendar — pick a day and that day's records appear right below it.",
    "How it was fixed — The Journal now sits below those records — and while Daily Notes is off, its turn-on card sits in that same place.",
    "How it was fixed — The order is the same on phone, tablet and computer screens: calendar, selected-day records, then Journal.",
    "How it was fixed — Only the order was swapped — record, journal and calendar data and behaviour are unchanged.",
    "How it was fixed — One selected day is still shared by the calendar, the records and the Journal, so changing the day moves all three together.",
    "Root cause — Without VPN the app stopped at the login screen. The app address itself loads, but when the sign-in server (Google/Firebase) connection is blocked it hangs instead of failing, so the sign-in button spun forever with no explanation and no other address offered.",
    "How it was fixed — Email sign-in, account creation, passkey and password reset now have a time bound: if the server does not answer, the wait ends with a clear message instead of spinning forever.",
    "How it was fixed — When sign-in takes too long, or your saved sign-in cannot be checked, the login screen explains why and offers the other address (ngwesaryin.pages.dev ↔ www.ngwesaryin.cc.cd) plus using the app on this device without signing in; you can also stop waiting and try again. Account data still opens only after a real sign-in, for security.",
    "How it was fixed — Saving shop details no longer wrongly shows \"Shop deleted\": when a private shop was saved into the public directory, removing the original copy produced a deleted message as the only notice. Saving now says \"Shop saved\", and the deleted message appears only when you actually delete.",
    "How it was fixed — The journal editor sheet shifting/clipping is fixed further: its text fields were under 16px, so iPhone auto-zoomed on tap and dragged the sheet. All fields are now 16px and the page behind the sheet is fully locked so it cannot move.",
    "How it was fixed — The Daily Notes on/off switch moved from the Account screen into Settings (General) — that is now the only place it can be turned on or off, and the Daily Notes card on Home only points you to Settings. How the on/off state is saved and synced between devices is unchanged — turning it off keeps every note, and turning it back on brings them back.",
    "Verification — The order, records updating when a day is picked, the Journal still opening, and the on/off switch working from Settings were checked with automated tests, screen checks and end-to-end tests — a direct check on a phone is still owed.",
  ],
  changesTh: [],
  changesZh: [],
};
