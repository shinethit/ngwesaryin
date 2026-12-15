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

export const CURRENT_APP_VERSION = 'v7.7.13';
export const CURRENT_BUILD_NUMBER = 422;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.7.13',
  buildNumber: 422,
  releaseDate: '2026-12-15',
  releaseTime: '12:00 PM (MMT)',
  titleMy: "နေ့စဉ်မှတ်စု အပြည့်အစုံနှင့် ပြက္ခဒိန် ရက်အမည် အပြည့်",
  titleEn: "Complete Daily Notes and full calendar weekday names",
  tag: 'fix',
  tagLabelMy: 'ပြင်ဆင်ချက်',
  tagLabelEn: 'Fix',
  descriptionMy: "နေ့စဉ်မှတ်စုတွင် အမှတ်အသား အကြံပြုချက်/စုစည်းမှု/စီမံမှု၊ အရောင်၊ ပုံစံများ၊ စာပုံစံချမှု၊ ပေါင်းစပ်ရှာဖွေမှု၊ အနှစ်ချုပ်၊ TXT/Markdown/JSON ထုတ်ယူမှုနှင့် သီးသန့် PIN လော့ခ် အပြည့်ပါလာပြီး ပြက္ခဒိန် ရက်အမည်နှင့် ဈေးနေ့အမည်များ အပြည့်အစုံ ပြပါတယ်။",
  descriptionEn: "Daily Notes gains tag suggestions/cloud/management, colours, templates, formatting, combined search, stats, TXT/Markdown/JSON export and a journal-only PIN lock, and calendar weekday and market-day names show in full.",
  changesMy: [
    "ဘာကြောင့် ဖြစ်ရတာလဲ — နေ့စဉ်မှတ်စုက ပိတ်ထားလျှင် ဘယ်နေရာမှာမှ မမြင်ရဘဲ ဖွင့်ထားလျှင်လည်း အရောင်၊ ပုံစံ၊ အမှတ်အသား စီမံမှုတို့ မရှိသဖြင့် ဗလာနီးပါး ခံစားရပြီး၊ ပြက္ခဒိန်တွင် ရက်အမည်အပြည့်အစား အတိုကောက်အပိုင်းအစများသာ ပြကာ ဈေးနေ့အမည်များ ဖြတ်ခံနေရပါတယ်။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — မှတ်စု ပိတ်ထားချိန်တွင် ပင်မမျက်နှာပြင် ပြက္ခဒိန်အောက်၌ ရှင်းလင်းသော မိတ်ဆက်ကတ် ပေါ်လာပြီး နှိပ်လျှင် ဖွင့်နိုင်ပါတယ် — အတင်းဖွင့်ခြင်း မဟုတ်ပါ၊ မူလအားဖြင့် ပိတ်ထားဆဲ၊ ကိုယ်တစ်ယောက်တည်းသာ မြင်ရပါတယ်။ ဖွင့်/ပိတ် အခြေအနေက စက်အားလုံးမှာ အလိုအလျောက် တူညီသွားပါမည် — ကွန်ပျူတာမှာ ဖွင့်လျှင် ဖုန်းမှာလည်း ဖွင့်ပြီး၊ အင်တာနက်မရှိချိန် ပြောင်းထားတာလည်း ပြန်ချိတ်မိလျှင် sync ဖြစ်ပါမည်။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — #အမှတ်အသား ရိုက်ချိန် အလိုအလျောက် အကြံပြုချက် ပေါ်လာပြီး၊ အမှတ်အသား စုစည်းမှု (အရေအတွက်နှင့်တကွ) ကို နှိပ်ရင် စစ်ထုတ်နိုင်ကာ အမည်ပြောင်း/ဖျက်လည်း ရပါတယ်။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — မှတ်စုတစ်ခုချင်းကို အရောင် ၆ မျိုးထဲက ရွေးထားနိုင်ပြီး ကတ်များ အရောင်ဖြင့် ပြကာ အရောင်အလိုက် စစ်ထုတ်နိုင်ပါတယ်။ ပြက္ခဒိန်ပုံစံတွင်လည်း အရောင်အစက်များ ပြပါတယ်။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — နေ့စဉ် ပြန်သုံးသပ်မှု၊ ကျေးဇူးတင်စရာ၊ ခရီး၊ အလုပ်၊ ငွေကြေး၊ ကျန်းမာရေး ပုံစံ ၆ မျိုးနှင့် ရေးစရာ အကြံပြုချက်များ ပါလာပြီး နှိပ်လိုက်လျှင် စရေးနိုင်ပါတယ်။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — စာလုံးထူ၊ စာလုံးစောင်း၊ ခေါင်းစဉ်နှင့် စာရင်း ပုံစံချနိုင်ပြီး အစမ်းကြည့်မှုလည်း ပါပါတယ်။ စိတ်အခြေအနေ၊ နေရာ၊ အမှတ်အသား (Bookmark) တို့က ကတ်ပေါ်မှာ ရှင်းရှင်းလင်းလင်း ပြပါတယ်။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — စာသား၊ အမှတ်အသား၊ စိတ်အခြေအနေ၊ အရောင်၊ နေရာ အားလုံးပေါင်းပြီး ရှာဖွေ/စစ်ထုတ်နိုင်ပါတယ်။ မှတ်စု အနှစ်ချုပ်တွင် စုစုပေါင်း၊ စကားလုံး၊ ဆက်တိုက်ရက်၊ စိတ်အခြေအနေ အရေအတွက်များ ပြပါတယ်။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — မှတ်စုအားလုံးကို TXT၊ Markdown သို့မဟုတ် JSON ဖိုင်အဖြစ် ထုတ်ယူနိုင်ပါတယ်။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — မှတ်စုအတွက်သာ သီးသန့် PIN ထားနိုင်/ပြောင်းနိုင်/ဖယ်နိုင်ပြီး မျက်နှာပြင်က ထွက်လျှင် သို့မဟုတ် ၅ မိနစ်ကြာလျှင် အလိုအလျောက် လော့ခ်ကျပါတယ်။ PIN ကို လျှို့ဝှက်ကုဒ်ဖြင့်သာ သိမ်းပြီး စာသားအဖြစ် မသိမ်းပါ။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — ပြက္ခဒိန် ရက်အမည်များ (တနင်္လာ၊ အင်္ဂါ၊ ဗုဒ္ဓဟူး၊ ကြာသပတေး၊ သောကြာ၊ စနေ၊ တနင်္ဂနွေ) အပြည့်အစုံ ပြတော့ပြီး ဈေးနေ့အမည်များ (ရွှေညောင်၊ ညောင်ရွှေ၊ ဟိုပုံး၊ တောင်ကြီး၊ တောင်နီ) လည်း ဖြတ်မခံရတော့ပါ — ဖုန်း၊ တက်ဘလက်နှင့် ကွန်ပျူတာ အားလုံးမှာပါ။ ပမာဏပြသမှု မပြောင်းပါ။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — ပြက္ခဒိန်ပုံစံတွင် မှတ်စုရှိသောရက်ကို နှိပ်လျှင် ထိုနေ့ မှတ်စုများသာ ပြပြီး ယခင်နှစ်များက ဒီနေ့ မှတ်စုများလည်း စာရင်းအပေါ်မှာ ပြပါတယ်။ အမှတ်အသား (Bookmark) များသာ သီးသန့်လည်း ကြည့်နိုင်ပါတယ်။",
    "စမ်းသပ်စစ်ဆေးမှု ရလဒ် — မှတ်စု feature အသစ်များ၊ ပြက္ခဒိန် စာသားအပြည့်ပြသမှုနှင့် PIN လော့ခ်တို့ကို အလိုအလျောက် စမ်းသပ်မှုများ၊ မျက်နှာပြင် စစ်ဆေးမှုများနှင့် အစအဆုံး စမ်းသပ်မှုဖြင့် စစ်ထားပါတယ် — ဖုန်းပေါ်မှာ တိုက်ရိုက် စစ်ဆေးရန် ကျန်နေပါသေးတယ်။",
  ],
  changesEn: [
    "Root cause — Daily Notes were invisible while off and felt empty while on (no colours, templates or tag management), and the calendar showed weekday fragments instead of full names while market-day names were clipped.",
    "How it was fixed — While off, a clear introduction card under the Home calendar explains Daily Notes and offers to turn it on — never forced; still off by default and only you can see it. The on/off setting now syncs across your devices: turn it on on Windows and it turns on on iPhone too, and a change made offline syncs when you reconnect.",
    "How it was fixed — Typing # now suggests your existing tags, and a tag cloud with counts filters on tap, with rename and delete for tags.",
    "How it was fixed — Each note can carry one of six colours; cards show the colour, you can filter by colour, and the calendar view shows coloured dots.",
    "How it was fixed — Six templates (daily reflection, gratitude, travel, work, money, health) and writing suggestions start a note on tap.",
    "How it was fixed — Bold, italic, headings and lists are supported with a preview. Mood, place and bookmark show clearly on each card.",
    "How it was fixed — Search and filters combine text, tag, mood, colour and place. Journal stats show totals, words, streaks and mood counts.",
    "How it was fixed — All notes export as TXT, Markdown or JSON files.",
    "How it was fixed — A journal-only PIN can be set, changed or removed; leaving the section or waiting five minutes locks it again. The PIN is stored only as a secure hash, never as text.",
    "How it was fixed — Calendar weekday names (Monday to Sunday) now show in full and market-day names (Shwe Nyaung, Nyaung Shwe, Hopone, Taunggyi, Taung Ni) are never clipped — on phone, tablet and desktop. Amount display is unchanged.",
    "How it was fixed — In calendar view, tapping a day shows only that day's notes, notes from this day in past years show at the top, and bookmarked notes can be viewed on their own.",
    "Verification — The new journal features, full calendar text and PIN lock were checked with automated tests, screen checks and an end-to-end pass — a direct check on a phone is still owed.",
  ],
  changesTh: [],
  changesZh: [],
};
