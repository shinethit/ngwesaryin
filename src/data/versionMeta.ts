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

export const CURRENT_APP_VERSION = 'v7.7.38';
export const CURRENT_BUILD_NUMBER = 447;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.7.38',
  buildNumber: 447,
  releaseDate: '2026-12-16',
  releaseTime: '7:30 PM (MMT)',
  titleMy: "မှတ်စု အကြောင်းအရာ ပေါင်း၊ ပြက္ခဒိန် အပတ်/လ၊ ပိုက်ဆံအိတ် တစ်ခုတည်း၊ သင်္ကေတပုံ ပြန်ထား",
  titleEn: "Journal topics merged, calendar week/month, one wallet choice, icons restored",
  tag: 'fix',
  tagLabelMy: 'ပြင်ဆင်ချက်',
  tagLabelEn: 'Fix',
  descriptionMy: "မှတ်စု အကန့်နဲ့ ပုံစံ ပေါင်းပြီး စိတ်အခြေအနေ ရောင်ပြေး slider၊ မှတ်စု သုံးသပ်ချက် ပါလာပါတယ်။ ပြက္ခဒိန် အပတ်/လ ရွေးနိုင်ပြီး အစီရင်ခံစာ အကျဉ်းချုပ်နဲ့ ဘတ်ဂျက် ကျစ်လစ်သွားကာ သုံးလို့ရတာ အနှုတ် မပြတော့ဘဲ ပိုက်ဆံအိတ် ရွေးချယ်မှုက နေရာတိုင်း တစ်ခုတည်း ဖြစ်ပြီး ကဏ္ဍ သင်္ကေတပုံတွေ ပြန်ပေါ်လာပါတယ်။",
  descriptionEn: "Journal sections and templates merge into one topic list with a mood gradient slider and insights. The calendar gains a week/month toggle, the Report summary and Budget page are compact, safe-to-spend never goes negative, the wallet choice is one choice everywhere, and category picture icons are restored.",
  changesMy: [
    "ဘာကြောင့် ဖြစ်ရတာလဲ — မှတ်စု ရေးတဲ့နေရာမှာ အကန့် (နေ့စဉ်/အလုပ်/ကျန်းမာရေး…) နဲ့ ပုံစံ (နေ့စဉ် ပြန်သုံးသပ်မှု/အလုပ် မှတ်တမ်း/ကျန်းမာရေး မှတ်စု…) က ခပ်ဆင်ဆင် နှစ်စုံ ရှိနေလို့ ဘယ်ဟာ ရွေးရမလဲ ရှုပ်နေပါတယ်။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — နှစ်ခုကို အကြောင်းအရာ စာရင်းတစ်ခုတည်း ပေါင်းလိုက်ပါပြီ — နေ့စဉ်၊ အလုပ်၊ ကျန်းမာရေး၊ မိသားစု၊ အတွေးအခေါ်၊ ကျေးဇူးတင်စရာ၊ ခရီး၊ ငွေကြေး။ အကြောင်းအရာ တစ်ခုကို ရွေးလိုက်ရင် သူ့အကွက်တွေ ပွင့်လာပြီး သူ့ခလုတ်က စာရင်းက ပျောက်သွားပါတယ် — တစ်ရက်ထဲ နှစ်ခါ ထည့်လို့ မရတော့ပါ။ အကွက်ကို × နဲ့ ဖယ်ရင် ခလုတ် ပြန်ပေါ်လာပြီး စာရေးထားရင် ဖယ်ခင် အရင် မေးပါတယ်။ အကြောင်းအရာ အများကြီးကို မှတ်စုတစ်ခုတည်းမှာ တွဲရေးနိုင်သလို သီးသန့်လည်း ရေးနိုင်ပါတယ်။ မှတ်စုဟောင်းတွေ (အကန့်နဲ့ ရေးထားတာ၊ ပုံစံနဲ့ ရေးထားတာ၊ စာသားသက်သက်) အားလုံး အရင်အတိုင်း ပွင့်ပြီး စာ မပျက်ပါ။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — စိတ်အခြေအနေကို ခလုတ် ၅ ခုအစား ရောင်ပြေး slider နဲ့ ရွေးရပါပြီ — အရမ်းကောင်း (အပြာ)၊ ကောင်း (အစိမ်း)၊ ပုံမှန် (အဝါ)၊ စိတ်မကောင်း (လိမ္မော်)၊ အရမ်းဆိုး (အနီ)။ ဆွဲရွေးလိုက်တာနဲ့ အရောင်နဲ့ စာသား ပေါ်လာပြီး × နဲ့ ဖယ်နိုင်ပါတယ်။ သိမ်းထားတဲ့ အမှတ်အသားက အရင်အတိုင်းမို့ မှတ်စုဟောင်းနဲ့ အနှစ်ချုပ်တွေ မပြောင်းပါ။",
    "ဘာကြောင့် ဖြစ်ရတာလဲ — မှတ်စု ရေးတဲ့ sheet က ရွေ့နေတုန်း မငြိမ်သေးပါ — ဖုန်း keyboard ပွင့်/ပိတ်နဲ့ စာမျက်နှာ ရွေ့တိုင်းကို sheet က လိုက်ရွေ့နေခဲ့တာပါ။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — sheet ကို ငြိမ်အောင် ချုပ်ထားပါပြီ — keyboard ပွင့်လာရင် စာရေးတဲ့ အလယ်ပိုင်းကသာ ကျုံ့သွားပြီး ခေါင်းစဉ်နဲ့ သိမ်းခလုတ် နေရာ မရွေ့တော့ပါ။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — မှတ်စု သုံးသပ်ချက် ပါလာပါပြီ — ဒီအပတ်/ဒီလ ရေးခဲ့တဲ့ မှတ်စုနဲ့ ရက်၊ အကြောင်းအရာအလိုက် အရေအတွက်၊ နောက်ဆုံး ၁၄ ရက် စိတ်အခြေအနေ အရောင်တန်းများ၊ မကြာခဏ သုံးတဲ့ #အမှတ်အသားနဲ့ စကားလုံးများ၊ ဆက်တိုက်ရက်တွေကို ကိုယ့်စက်ထဲမှာပဲ ရေတွက်ပြပါတယ်။ ကိုယ်တစ်ယောက်တည်းသာ မြင်ရပြီး အမှတ်/အဆင့် သတ်မှတ်တာ မပါပါ။",
    "ဘာကြောင့် ဖြစ်ရတာလဲ — စာရင်း ထည့်ရင်း ဆိုင်အမည်/အချက်အလက် ပြင်တာ ၃ ကြိမ်မှာ စာရင်းအတန်း ၃ တန်း ထပ်ပေါ်လာခဲ့ပါတယ် — သိမ်းပြီးသား ဖောင်ကို နောက်တစ်ကြိမ် submit ဝင်သွားရင် ပြင်တာအစား အသစ်အဖြစ် ထပ်ဝင်သွားနိုင်ခဲ့တာပါ။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — ဖောင်တစ်ခုက စာရင်း တစ်တန်းတည်းသာ သိမ်းနိုင်အောင် ချုပ်ထားပါပြီ — ဆိုင်အမည် ပြင်တာ၊ သိမ်းခလုတ် နှစ်ခါ နှိပ်တာ၊ ဆိုင်အမည်အကွက်ထဲ Enter နှိပ်တာတွေက စာရင်း အသစ် မဖန်တီးတော့ပါ။ သိမ်းတာ မအောင်မြင်ရင်တော့ ပြန်သိမ်းနိုင်ပါတယ်။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — ပင်မမျက်နှာပြင် Hero က refresh ခလုတ်ကို ဖယ်လိုက်ပြီး ကာလ အမည် (ယခုလ စသည်) ကို အပြည့်အစုံ ပြထားပါတယ် — အရင်က စာပြတ် ပေါ်နေတာပါ။ စိတ်ကြိုက် ရက်အပိုင်းအခြား ရွေးတဲ့ အကွက်လည်း မျက်နှာပြင်အပြင် မထွက်တော့ဘဲ ရက်စွဲ အကွက် နှစ်ခုလုံး သပ်သပ်ရပ်ရပ် ဝင်ဆံ့ပါတယ်။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — ပြက္ခဒိန်မှာ ဒီအပတ်တစ်ခုတည်း ပြမလား၊ တစ်လလုံး ပြမလား ရွေးနိုင်ပါပြီ — ရွေးထားတာကို မှတ်ထားပြီး ရွေးထားတဲ့ရက်ရဲ့ မှတ်တမ်းတွေက အရင်အတိုင်း အောက်မှာ ပေါ်ပါတယ်။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — အစီရင်ခံစာရဲ့ «ဒီကာလ အကျဉ်းချုပ်» ကို စာကြောင်းစာရင်းအစား ဝင်ငွေ/ထွက်ငွေ/ကျန်ငွေ အကွက်သုံးခုနဲ့ ယခင်ကာလနှင့် နှိုင်းတဲ့ အတန်းတိုလေးတွေ ပါတဲ့ ပုံစံ ပြောင်းထားပါတယ် — တစ်ချက်ကြည့်ရုံနဲ့ ဘယ်လောက်၊ ယခင်ထက် ဘယ်လောက် ကွာလဲ မြင်ရပြီး အမှတ်/အဆင့် သတ်မှတ်တာ မပါပါ။",
    "ဘာကြောင့် ဖြစ်ရတာလဲ — «ဒီနေ့ သုံးလို့ရတာ» က အနှုတ်ပြနေခဲ့ပါတယ် — လက်ကျန်ထဲက ပေးရန်ရှိတာနဲ့ ဘတ်ဂျက် ကတိကဝတ်တွေ နှုတ်လိုက်ရင် အနှုတ်ထွက်တာကို ဒီအတိုင်း ပြနေခဲ့တာပါ။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — သုံးလို့ရတာက အနှုတ် မပြတော့ပါ — ကျော်လွန်နေရင် ၀ ပြပြီး «ဘတ်ဂျက် ကျော်လွန်နေပါပြီ» ဆိုတာနဲ့ လိုငွေ ပမာဏကို သီးသန့် ပြထားပါတယ်။ «ဒါကို ဝယ်လို့ ရနိုင်မလား» မှာလည်း အတူတူပါပဲ။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — အစီရင်ခံစာရဲ့ ကာလ ရွေးတာကို ခလုတ်စာရင်းအစား dropdown ပြောင်းပြီး ပိုက်ဆံအိတ် ရွေးတာနဲ့ တစ်တန်းတည်း ထားလိုက်ပါတယ် — ရွေးစရာ ကာလတွေနဲ့ လုပ်ဆောင်ပုံက အရင်အတိုင်းပါပဲ၊ နေရာသာ သက်သာသွားပါတယ်။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — ဘတ်ဂျက် စာမျက်နှာရဲ့ အပေါ်ပိုင်းနဲ့ အကျဉ်းချုပ် ကတ်ကြီး လေးခုကို ကျစ်လစ်အောင် လုပ်ထားပါတယ် — ခေါင်းစဉ် တစ်ကြောင်း၊ အကျဉ်းချုပ် တစ်ခုတည်းမှာ အကွက်လေးခု၊ ရှင်းလင်းချက်က ⓘ အောက်မှာပါ။",
    "ဘာကြောင့် ဖြစ်ရတာလဲ — ပိုက်ဆံအိတ် တစ်ခုကို ပင်မမျက်နှာပြင်မှာ ရွေးထားပေမဲ့ ဘတ်ဂျက် စာမျက်နှာမှာ «ရောထားသည်» လို့ ပြနေခဲ့ပါတယ် — ဘတ်ဂျက် စာမျက်နှာက သူ့အလိုလို သီးသန့် ရွေးချယ်မှုတစ်ခု ကိုင်ထားခဲ့တာပါ။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — ပိုက်ဆံအိတ် ရွေးချယ်မှုက နေရာတိုင်းမှာ တစ်ခုတည်း ဖြစ်ပါပြီ — ဘယ်နေရာမှာ ရွေးရွေး ပင်မမျက်နှာပြင်၊ အစီရင်ခံစာ၊ ဘတ်ဂျက်၊ မှတ်တမ်း၊ အကြွေး၊ ဈေးနှိုင်းယှဉ်အားလုံးမှာ အတူတူ လိုက်ပြောင်းပြီး စက်အချင်းချင်းလည်း sync ဖြစ်ပါတယ်။ သီးသန့် ပိုက်ဆံအိတ်ကို ရွေးထားရင်လည်း ကိန်းဂဏန်းတွေ ပျောက်မသွားတော့ပါ။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — ငွေကြေးကျန်းမာမှု ကတ်နဲ့ အဆင့် သတ်မှတ်တာကို ဖယ်လိုက်ပါပြီ — နေရာသုံးခုမှာ တွက်ပုံ သုံးမျိုး ကွဲနေပြီး အသေးစိတ် လင့်ခ်ကလည်း တစ်နေရာမှာ အလုပ်မလုပ်ခဲ့လို့ပါ။ လက်ကျန် အနှုတ်ပြရင် အမှတ်အသားလေးတော့ အရင်အတိုင်း ပေါ်ပါတယ်။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — ကဏ္ဍ သင်္ကေတပုံတွေကို အရင်ပုံစံအတိုင်း ပြန်ထားလိုက်ပါပြီ — အရောင်ပါတဲ့ ပုံလေးတွေ ပြန်ပေါ်လာပြီး ကဏ္ဍ ၁၇ ခုနဲ့ ကဏ္ဍခွဲ ၅၄ ခုလုံးမှာ သက်ဆိုင်ရာ သင်္ကေတ တစ်ခါတည်း သတ်မှတ်ထားပါတယ်။ အရင် ရွေးထားတဲ့ သင်္ကေတတွေလည်း အရင်အတိုင်း ပြန်ပေါ်ပါတယ်။",
    "စမ်းသပ်စစ်ဆေးမှု ရလဒ် — အကြောင်းအရာ ရွေး/ဖယ်၊ စိတ်အခြေအနေ ၅ ဆင့်၊ သုံးသပ်ချက်၊ ဆိုင်အမည် ၃ ကြိမ် ပြင်ပြီး စာရင်း တစ်တန်း၊ ပြက္ခဒိန် အပတ်/လ ပြောင်း၊ ကာလ အကျဉ်းချုပ် ကိန်းဂဏန်း၊ သုံးလို့ရတာ အနှုတ် မပြတော့တာ၊ ကာလ dropdown၊ ဘတ်ဂျက် ကျစ်လစ်မှု၊ ပိုက်ဆံအိတ် ရွေးရင် နေရာတိုင်း လိုက်ပြောင်းတာ၊ သင်္ကေတပုံ ပြန်ပေါ်တာကို အလိုအလျောက် စမ်းသပ်မှုများ၊ မျက်နှာပြင် စစ်ဆေးမှုများနဲ့ အစအဆုံး စမ်းသပ်မှုဖြင့် စစ်ထားပါတယ် — ဖုန်းပေါ်မှာ တိုက်ရိုက် စစ်ဆေးရန် ကျန်နေပါသေးတယ်။",
  ],
  changesEn: [
    "Root cause — The journal editor had two near-duplicate pickers: Sections (Daily/Work/Health…) and Templates (Daily reflection/Work log/Health note…), so it was unclear which one to choose.",
    "How it was fixed — They are now one topic list: Daily, Work, Health, Family, Thoughts, Gratitude, Travel and Money. Choosing a topic opens its boxes and its button disappears from the list, so the same topic cannot be added twice in one entry; removing the box with its × brings the button back, asking first when the box holds writing. Several topics can be combined in one entry or kept separate. Older entries (written by section, by template, or as plain text) all open as before with nothing lost.",
    "How it was fixed — Mood is now a colour-gradient slider instead of five buttons: Great (blue), Good (green), Okay (yellow), Low (orange), Very bad (red). Dragging shows the colour and label, and × clears it. The stored marker is unchanged, so older notes and summaries read exactly as before.",
    "Root cause — The journal editor sheet still shifted: it was chasing every phone keyboard and viewport movement instead of staying still.",
    "How it was fixed — The sheet is now pinned still: when the keyboard opens only the writing area in the middle shrinks, while the title and Save button stay in place.",
    "How it was fixed — Journal insights are added: notes and days written this week and this month, counts by topic, the last 14 days of mood as colour bars, frequent #tags and words, and writing streaks — counted on your own device, visible only to you, with no scores or verdicts.",
    "Root cause — Correcting a shop name/details three times while entering a transaction created three transaction lines: a second submit of an already-saved form could land as a brand-new record instead of the same edit.",
    "How it was fixed — One form can now save exactly one transaction: correcting shop details, double-tapping Save, or pressing Enter inside a shop-name field can no longer create another line. A blocked or failed save can still be retried.",
    "How it was fixed — The refresh button is removed from the Home hero, period labels (This Month and the rest) now show in full instead of truncated, and the custom date-range box no longer overflows: both date fields fit neatly inside it.",
    "How it was fixed — The calendar can now show only this week or the whole month; the choice is remembered, and the selected day's records still appear below as before.",
    "How it was fixed — The Report period summary is no longer a list of sentences: it is now three tiles (income, expense, net) with short current-vs-previous bars, so how much and how it compares with the previous period is visible at a glance. No scores or verdicts.",
    "Root cause — “Safe to spend today” could show a negative amount: balance minus what is due and budget commitments was displayed raw when it went below zero.",
    "How it was fixed — Safe to spend never shows negative now: when over budget it shows 0 with a clear over-budget note and the shortfall amount separately. “Can I afford this?” behaves the same way.",
    "How it was fixed — The Report period selector is now a dropdown on the same row as the wallet selector instead of a row of chips; the same periods and behaviour, in less space.",
    "How it was fixed — The Budget page header and its four tall summary cards are compact now: a one-line title, one summary card with four figures, and the explanation under the ⓘ icon.",
    "Root cause — A wallet chosen on the Home screen still showed as “mixed” on the Budget page, because that page kept its own separate wallet-scope choice.",
    "How it was fixed — The wallet choice is now one choice everywhere: pick it anywhere and Home, Reports, Budget, Records, Debts and Compare all follow, and it syncs between devices. Figures for a Separate wallet no longer vanish either.",
    "How it was fixed — The financial-health card and its tier scoring are removed: the three places computed it three different ways and its detail link was a dead end in one of them. The plain negative-balance marker still shows as before.",
    "How it was fixed — Category icons are back to the earlier presentation: the colour pictures return, every one of the 17 categories and 54 sub-categories has a fitting icon set in one go, and icons chosen earlier show again as they were.",
    "Verification — Topic add/remove, all five mood steps, insights, correcting a shop three times leaving one transaction, calendar week/month switching, period-summary figures, safe-to-spend never negative, the period dropdown, compact Budget, the wallet choice following everywhere, and restored category icons were checked with automated tests, screen checks and end-to-end tests — a direct check on a phone is still owed.",
  ],
  changesTh: [],
  changesZh: [],
};
