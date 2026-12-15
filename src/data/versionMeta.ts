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

export const CURRENT_APP_VERSION = 'v7.7.12';
export const CURRENT_BUILD_NUMBER = 421;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.7.12',
  buildNumber: 421,
  releaseDate: '2026-12-15',
  releaseTime: '12:00 PM (MMT)',
  titleMy: "ကော်လံကျယ်၊ ပြက္ခဒိန်စာသား အပြည့်နှင့် နေ့စဉ်မှတ်စု အပြည့်အစုံ",
  titleEn: "Wider side columns, full calendar text and a fuller Daily Notes",
  tag: 'fix',
  tagLabelMy: 'ပြင်ဆင်ချက်',
  tagLabelEn: 'Fix',
  descriptionMy: "ကွန်ပျူတာ မျက်နှာပြင်ကြီးတွင် ဘေးကော်လံများ ကျယ်လာပြီး ပြက္ခဒိန် ရက်ကွက်စာသားများ အပြည့်ပြကာ iPhone တွင် အပေါ်/အောက် bar များ နေရာငြိမ်လာပါတယ်။ နေ့စဉ်မှတ်စုတွင် ပြက္ခဒိန်ပုံစံ၊ ရေးစရာအကြံပြုချက်၊ အမှတ်အသား၊ နေရာအမည်၊ ထုတ်ယူခြင်းနှင့် PIN လော့ခ်တို့ ပါလာပါတယ်။",
  descriptionEn: "Side columns grow on wide screens, calendar day-cell text shows in full, and the iPhone top/bottom bars stay pinned. Daily Notes gains a calendar view, writing prompts, bookmarks, place names, export and a PIN lock.",
  changesMy: [
    "ဘာကြောင့် ဖြစ်ရတာလဲ — ကွန်ပျူတာ မျက်နှာပြင် ကြီးလာသော်လည်း ဘေးကော်လံများက အကျယ် ပုံသေ (ဘယ် 240px၊ ညာ 380px) ဖြစ်နေပြီး ပြက္ခဒိန် ရက်ကွက်ထဲက ပမာဏဂဏန်း အလယ်က ပြတ်ကျကာ ဈေးနေ့စာသား ဖြတ်ခံရပြီး၊ iPhone တွင် အပေါ်/အောက် bar များ နေရာမငြိမ်ဘဲ ရွေ့နေခဲ့ပါတယ်။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — ဘေးကော်လံများ မျက်နှာပြင်အလိုက် ကျယ်လာပါတယ် — ဘယ်ဘက်က 1440px တွင် 280px၊ 1600px တွင် 300px၊ ညာဘက် ပြက္ခဒိန်ကော်လံက 420/460/480px အထိ ကျယ်လာပြီး အလယ်ကော်လံက ကျန်နေရာအပြည့် ယူပါတယ်။ ဖုန်းနှင့် တက်ဘလက် ပုံစံ မပြောင်းပါ။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — ပြက္ခဒိန် ရက်ကွက်ထဲက ဝင်ငွေ/ထွက်ငွေ/အသားတင် ပမာဏ၊ မြန်မာရက်နှင့် ဈေးနေ့အမည်များ စာလုံးအရွယ် ကြီးလာပြီး ဖြတ်မခံရတော့ဘဲ အပြည့်အစုံ ပြပါတယ် — ဖုန်း၊ တက်ဘလက်နှင့် ကွန်ပျူတာ အားလုံးမှာပါ။ မှတ်တမ်းစာရင်း ပြက္ခဒိန်က ပမာဏများလည်း အပြည့်ပြပါတယ်။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — iPhone တွင် အပေါ်/အောက် bar များ နေရာငြိမ်ငြိမ် ကပ်နေပါတယ် — notch/home indicator နေရာလွတ်ကို ထည့်တွက်ထားပြီး၊ စာရိုက်ချိန် keyboard ပေါ်လာလျှင် အောက် bar ခဏဝှက်ထားကာ၊ ဆွဲဖတ်ချိန် မျက်နှာပြင် ခုန်မသွားတော့ပါ။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — နေ့စဉ်မှတ်စုတွင် ပြက္ခဒိန် ပုံစံ ပါလာပြီး မှတ်စုရှိသောရက်များကို အစက်နှင့် အရေအတွက်ဖြင့် ပြကာ ရက်ကို နှိပ်လျှင် ထိုနေ့ မှတ်စုများသာ ပြပါတယ်။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — နေ့စဉ် ရေးစရာ အကြံပြုချက် တစ်ခုစီ ပေါ်လာပြီး နှိပ်လိုက်လျှင် ထိုမေးခွန်းဖြင့် မှတ်စုအသစ် စရေးနိုင်ပါတယ်။ ယခင်နှစ်များက ဒီနေ့ မှတ်စုများလည်း စာရင်းအပေါ်မှာ ပြပါတယ်။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — မှတ်စုကို အမှတ်အသား (Bookmark) တပ်ထားနိုင်ပြီး အမှတ်အသားများသာ သီးသန့် ပြန်ကြည့်နိုင်ပါတယ်။ မှတ်စုရေးချိန် နေရာအမည်လည်း ထည့်ထားနိုင်ပြီး မှတ်စုပေါ်မှာ နေရာတံဆိပ်အဖြစ် ပြပါတယ်။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — မှတ်စု အရေအတွက်၊ ရေးခဲ့သောရက်၊ ဒီလ အရေအတွက်တို့ကို အပေါ်မှာ ပြပြီး မှတ်စုအားလုံးကို စာသားဖိုင်အဖြစ် ထုတ်ယူနိုင်ပါတယ်။ မှတ်စုတစ်ခုချင်းတွင် စကားလုံးအရေအတွက်လည်း ပြပါတယ်။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — App PIN ဖွင့်ထားလျှင် နေ့စဉ်မှတ်စုက လော့ခ်ချထားပြီး PIN ထည့်မှသာ ကြည့်နိုင်ပါတယ် — စာရင်းရော ပြက္ခဒိန်အောက်က မှတ်စုရောပါ။ မူလအားဖြင့် ပိတ်ထားဆဲဖြစ်ပြီး ကိုယ်တစ်ယောက်တည်းသာ မြင်ရပါတယ်။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — ဓာတ်ပုံ/အသံ ထည့်ခြင်းနှင့် GPS နေရာအလိုအလျောက် ယူခြင်းတို့ မပါသေးပါ — သိမ်းဆည်းပုံစံ မပြောင်းဘဲ လုံခြုံစွာ ထည့်နိုင်သည့် နည်းလမ်း မရှိသေးသောကြောင့် ဖြစ်ပါတယ်။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — အင်တာနက်မရှိဘဲ ဖွင့်နိုင်အောင် ပြင်ထားပါတယ် — App ဖိုင်အားလုံးကို ကြိုသိမ်းထားပြီး ဖိုင်တစ်ခု ပျက်ကွက်လျှင်လည်း offline ပုံစံ မပျက်တော့ဘဲ သိမ်းထားသော မှတ်တမ်းများဖြင့် ပင်မမျက်နှာပြင် ပေါ်လာပါတယ်။ VPN မလိုပါ။",
    "စမ်းသပ်စစ်ဆေးမှု ရလဒ် — ကော်လံအကျယ်၊ ပြက္ခဒိန်စာသား အပြည့်ပြသမှု၊ bar နေရာငြိမ်မှုနှင့် နေ့စဉ်မှတ်စု အသစ်များကို အလိုအလျောက် စမ်းသပ်မှုများနှင့် မျက်နှာပြင် စစ်ဆေးမှုများဖြင့် စစ်ထားပါတယ် — ဖုန်းပေါ်မှာ တိုက်ရိုက် စစ်ဆေးရန် ကျန်နေပါသေးတယ်။",
  ],
  changesEn: [
    "Root cause — On wide screens the side columns stayed fixed (left 240px, right 380px), so calendar day-cell amounts broke mid-number and market-day names were clipped, and on iPhone the top and bottom bars would not stay pinned.",
    "How it was fixed — The side columns now grow with the screen: the left rail is 280px from 1440px and 300px from 1600px, the right calendar column reaches 420/460/480px, and the centre takes the rest. Phone and tablet layouts are unchanged.",
    "How it was fixed — Calendar day-cell income, expense, net, Myanmar date and market-day names are larger and show in full, never clipped — on phone, tablet and desktop. Amounts in the Records calendar also show in full.",
    "How it was fixed — On iPhone the top and bottom bars stay pinned: notch and home-indicator safe areas are honoured, the bottom bar hides only while the keyboard is open, and scrolling no longer rubber-bands the page.",
    "How it was fixed — Daily Notes gains a calendar view: days with notes show a dot and count, and tapping a day shows only that day's notes.",
    "How it was fixed — A daily writing prompt appears, and tapping it starts a new note with that question. Notes from this day in past years also show at the top of the list.",
    "How it was fixed — Notes can be bookmarked and filtered to bookmarked only. A place name can be added while writing and shows as a place label on the note.",
    "How it was fixed — Note counts, days written and this month's count show at the top, all notes can be exported as a text file, and each note shows its word count.",
    "How it was fixed — With an app PIN set, Daily Notes start locked and need the PIN to view — in the list and below the calendar. It is still off by default and only you can see it.",
    "How it was fixed — Photos, voice notes and automatic GPS location are not included yet, because there is no safe way to add them without changing how notes are stored.",
    "How it was fixed — The app now opens offline: every app file is cached ahead of time, one failed file no longer breaks offline mode, and Home renders with your saved records. No VPN needed.",
    "Verification — Column widths, full calendar text, pinned bars and the new Daily Notes features were checked with automated tests and screen checks — a direct check on a phone is still owed.",
  ],
  changesTh: [],
  changesZh: [],
};
