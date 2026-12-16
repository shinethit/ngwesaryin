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

export const CURRENT_APP_VERSION = 'v7.7.31';
export const CURRENT_BUILD_NUMBER = 440;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.7.31',
  buildNumber: 440,
  releaseDate: '2026-12-16',
  releaseTime: '8:00 AM (MMT)',
  titleMy: "အစီအစဉ် tab၊ Hero ပေါင်းစည်းမှု",
  titleEn: "Planner tab, Hero merge",
  tag: 'fix',
  tagLabelMy: 'ပြင်ဆင်ချက်',
  tagLabelEn: 'Fix',
  descriptionMy: "အစီအစဉ်ကို မှတ်စုခေါင်းစဉ်အောက် tab ကြီးအဖြစ် မြင်သာအောင် ထားပြီး မှတ်စု sheet ရွေ့တာ ပြင်ကာ ဒီနေ့ သုံးလို့ရသည် ကို Hero ထဲ ပေါင်းပြီး အပေါ်ခလုတ် ၃ ခု ဖယ်ထားပါတယ်။",
  descriptionEn: "Planner is a clear tab under the journal heading, the journal sheet no longer shifts, safe-to-spend merges into the Hero, and the three top buttons are removed.",
  changesMy: [
    "ဘာကြောင့် ဖြစ်ရတာလဲ — အစီအစဉ် (Planner) ဝင်ပေါက်က မှတ်စု အကန့်ခွဲတွေနဲ့ ရှာဖွေမှုအောက်က ခလုတ်ငယ်တန်းထဲမှာ ပုံစံ/အနှစ်ချုပ်/PIN ခလုတ်တွေနဲ့ ရောပြီး မြှုပ်နေလို့ မတွေ့ရပါ။ မှတ်စုရေးတဲ့ sheet က နောက်ခံစာမျက်နှာကို မချုပ်ထားလို့ keyboard ပွင့်ရင် ရွေ့ပြီး ဖြတ်သွားပါတယ်။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — မှတ်စုခေါင်းစဉ်အောက်မှာ မှတ်စု | အစီအစဉ် tab ကြီး နှစ်ခု ထားလိုက်လို့ ဖွင့်လိုက်တာနဲ့ ပထမမျက်နှာပြင်မှာတင် မြင်ရပြီး နှိပ်ရင် အစီအစဉ်စာရင်း တန်းပွင့်ပါတယ် — အစီအစဉ် data နဲ့ လုပ်ဆောင်ချက် မပြောင်းပါ။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — မှတ်စုရေးတဲ့ sheet ကို မြင်ရတဲ့ မျက်နှာပြင်အတိုင်း အတိအကျ ချုပ်ထားပြီး နောက်ခံ scroll ကို ပိတ်ထားလို့ keyboard ပွင့်လည်း မရွေ့၊ မဖြတ်တော့ပါ။ အကူအညီ sheet နဲ့ လ ရွေးတဲ့ sheet မှာလည်း ပုံစံတူ ပြင်ထားပါတယ်။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — ဒီနေ့ သုံးလို့ရသည် ပမာဏကို သီးခြားကတ်အဖြစ် မပြတော့ဘဲ Hero ကတ်ထဲမှာပဲ ပေါင်းပြထားပါတယ် — တွက်ချက်ပုံ မပြောင်းဘဲ ပမာဏ တစ်နေရာတည်းမှာသာ ပေါ်ပါတယ်။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — Hero အောက်က ဝင်ငွေ၊ ထွက်ငွေ၊ အကြွေး ခလုတ်တွေ ဖယ်လိုက်ပါတယ် — အောက်ဘက် + မီနူးထဲမှာ ဝင်ငွေ၊ ထွက်ငွေ၊ အကြွေး၊ မှတ်စုနဲ့ ငွေစု အားလုံး ပါပြီးသားမို့ နေရာ လွတ်သွားပြီး အောက်ကတ်တွေ အပေါ်တက်လာပါတယ်။ အကြွေး ခလုတ်ကို ဧည့်သည်အနေနဲ့ နှိပ်ရင် Sign in လုပ်ဖို့ ပြတဲ့ dialog က App တစ်ခုလုံးကို ပျက်ကျစေတဲ့ ပြဿနာကိုလည်း ပြင်ထားပါတယ် — အကြောင်းရင်းက dialog ပိတ်ထားချိန်မှာ မပါတဲ့ အစိတ်အပိုင်းတွေ ပွင့်လာချိန်မှ ပေါ်လာလို့ဖြစ်ပြီး အခုတော့ dialog ပုံမှန် ပွင့်လာပါတယ်။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — မှတ်စု ပုံစံ (template) ကို မျဉ်းတိုနဲ့ အကြံပြုချက်စာသား မဟုတ်တော့ဘဲ အကြောင်းအရာတစ်ခုချင်းစီကို သူ့အကွက်နဲ့သူ ခွဲထားပါတယ် — အကွက်တိုင်းမှာ ခေါင်းစဉ်နဲ့ ရေးစရာနေရာ ပါပြီး အလွတ်အကွက်တွေ မသိမ်းပါ။ သိမ်းထားတဲ့စာက ဖတ်ရလွယ်တဲ့ စာသားအဖြစ်ပဲ ရှိနေပြီး ပြန်ဖွင့်ရင် အကွက်တွေ ပြန်ပေါ်ကာ မှတ်စုဟောင်းတွေလည်း မပျက်ပါ။ စာရိုက်ထားပြီးမှ ပုံစံကို နှိပ်ရင်လည်း ရိုက်ထားတဲ့စာ မပျောက်ဘဲ ပထမအကွက်ထဲ ရောက်သွားပါတယ်။",
    "စမ်းသပ်စစ်ဆေးမှု ရလဒ် — အစီအစဉ် ထည့်/အမှတ်ခြစ်/ပြင်/ဖျက်၊ မှတ်စု သိမ်း၊ + မီနူး လင့်ခ်တွေ (ဧည့်သည် အကြွေး Sign in dialog အပါအဝင်)၊ ပုံစံနှိပ်ရင် ရိုက်ထားတဲ့စာ မပျောက်မှုနဲ့ ဒီနေ့ သုံးလို့ရသည် ပမာဏ တူညီမှုကို အလိုအလျောက် စမ်းသပ်မှုများ၊ မျက်နှာပြင် စစ်ဆေးမှုများနဲ့ အစအဆုံး စမ်းသပ်မှုဖြင့် စစ်ထားပါတယ် — ဖုန်းပေါ်မှာ တိုက်ရိုက် စစ်ဆေးရန် ကျန်နေပါသေးတယ်။",
  ],
  changesEn: [
    "Root cause — The Planner entry was a small chip buried in the toggle row under the section tabs and search, mixed in with Templates/Stats/PIN, so it could not be found. The journal editor sheet also left the page behind it un-locked, so opening the keyboard shifted and clipped it.",
    "How it was fixed — Full-width Notes | Planner tabs now sit directly under the journal heading, visible in the first viewport; tapping Planner opens the plan list right there. Plan data and behaviour are unchanged.",
    "How it was fixed — The journal editor sheet is pinned to exactly the visible viewport with the background scroll locked, so it no longer shifts or clips when the keyboard opens. The same fix covers the help sheet and the month-picker sheet.",
    "How it was fixed — Safe to spend today is merged into the Hero card instead of a separate card — same calculation, and the figure appears in exactly one place.",
    "How it was fixed — The Income, Expense and Debt buttons under the Hero are removed — the bottom + menu already covers Income, Expense, Debt, Journal and Savings, so the cards below move up with no empty gap. Tapping Debt as a guest also no longer crashes the whole app — root cause: parts of the sign-in dialog only appeared when it opened, which the app could not reconcile; the dialog now opens normally.",
    "How it was fixed — Journal templates are no longer dash lines with suggestion text: each topic is its own box with its own label and writing area, and empty boxes save nothing. The saved entry stays readable plain text, reopening shows the same boxes filled, and older entries open unaffected. If you tap a template after typing, your typed text is kept in the first box instead of being replaced.",
    "Verification — Planner add/tick/edit/delete, journal save, the + menu links (including the guest Debt sign-in dialog), typed text surviving a template tap, and the safe-to-spend figure were checked with automated tests, screen checks and end-to-end tests — a direct check on a phone is still owed.",
  ],
  changesTh: [],
  changesZh: [],
};
