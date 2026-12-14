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

export const CURRENT_APP_VERSION = 'v7.7.2';
export const CURRENT_BUILD_NUMBER = 416;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.7.2',
  buildNumber: 416,
  releaseDate: '2026-12-14',
  releaseTime: '12:00 PM (MMT)',
  titleMy: "အမှားငယ်များ ရှင်းလင်းပြင်ဆင်မှု — PIN၊ ပိုက်ဆံအိတ်ဖျက် သတိပေးချက်နှင့် Back ခလုတ်",
  titleEn: "Cleanup fixes — PIN, wallet-delete warning and the Back button",
  tag: 'fix',
  tagLabelMy: 'Bug Fix',
  tagLabelEn: 'Bug Fix',
  descriptionMy: "အကောင့်၊ ငွေကြေး၊ ဆိုင်/ယာဉ်၊ အစီရင်ခံစာနှင့် UI ပိုင်းက အမှားငယ်များကို တစ်စုတည်း ပြင်ထားပါတယ် — ခေါင်းစဉ်တွေကို ဘာသာစကား တစ်မျိုးတည်းဖြင့် ပြပြီး ရှင်းလင်းချက်ငယ်တွေကို info ခလုတ်အောက်မှာ စုထားပါတယ်။",
  descriptionEn: "A bundle of small fixes across account, money, shops/vehicles, reports and UI — headings now show one language only and small explanations sit behind the info icon.",
  changesMy: [
    "ဘာကြောင့် ဖြစ်ရတာလဲ — Guest PIN မေ့ပြီး ပြန်ဝင်ရင် PIN အဟောင်း မပျက်ဘဲ ကျန်နေတာ၊ Lock ခလုတ်က PIN သတ်မှတ်ရင် နောက်တစ်ခါ ဖွင့်ချိန်မှာ မသော့ခတ်တာ စတဲ့ အကောင့်ပိုင်း အမှားငယ်တွေ ရှိခဲ့ပါတယ်။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — Guest PIN ပြန်ယူပြီးရင် PIN အဟောင်း ပျက်ပါပြီ၊ PIN သတ်မှတ်တိုင်း အက်ပ်ပြန်ဖွင့်ချိန်မှာ သော့ခတ်ပါမယ်၊ Guest ဒေတာ ပေါင်းထည့်မှုရလဒ်ကို အမှန်အတိုင်း ပြပါမယ်။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — ပိုက်ဆံအိတ် ဖျက်ချိန်မှာ အစလက်ကျန် ငွေ ဘယ်လောက် လျော့/တိုး သွားမလဲနှင့် ဘတ်ဂျက် ထိခိုက်မှုကို ကြိုတင် သတိပေးပါမယ်။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — ဆိုင်နှစ်ဆိုင် ပေါင်းချိန် ပစ္စည်းစာရင်း ထပ်နေတာ၊ မိုင်တာဂဏန်း မှားထည့်မိရင် ဆီစားနှုန်း လွဲနေတာ၊ လိုင်စင် သတိပေးချက် ကျော်သွားတတ်တာတွေ ပြင်ထားပါတယ်။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — အစီရင်ခံစာ ကာလ လက်ကျန်တွေ မှန်လာပြီး Statement PDF ကို Premium အသုံးပြုသူများသာ ထုတ်ယူနိုင်ပါမယ်။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — Tab ပြန်သွားရင် ဖတ်လက်စ နေရာကို မှတ်ထားပေးပြီး ဖုန်း Back ခလုတ်က Modal ကို အရင် ပိတ်ပေးပါမယ်။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — ခေါင်းစဉ်တွေကို ဘာသာစကား တစ်မျိုးတည်းဖြင့် ပြပြီး ရှင်းလင်းချက်ငယ်တွေကို ⓘ ခလုတ်အောက်မှာ စုထားပါတယ်။",
    "စမ်းသပ်စစ်ဆေးမှု ရလဒ် — စမ်းသပ်မှု အစုံအလင်နှင့် စစ်ဆေးမှုများ အောင်မြင်ထားပါတယ် — ဖုန်းပေါ်မှာ တိုက်ရိုက် စစ်ဆေးရန် ကျန်နေပါသေးတယ်။",
  ],
  changesEn: [
    "Root cause — Small account faults: a forgotten guest PIN survived recovery, a PIN set from the Lock button never locked on relaunch, and similar honesty gaps.",
    "How it was fixed — Guest PIN recovery now clears the old PIN, setting a PIN always locks on relaunch, and guest-data merge results are reported honestly.",
    "How it was fixed — Deleting a wallet now warns first how much your total money will drop or rise, and which budgets it affects.",
    "How it was fixed — Duplicate menu lines after merging shops, inflated fuel efficiency after an odometer typo, and licence reminders with silent gaps are fixed.",
    "How it was fixed — Report opening/closing balances now belong to the selected period, and Statement PDF export is Premium-only.",
    "How it was fixed — Returning to a tab restores your scroll position, and the phone Back button closes the open modal first.",
    "How it was fixed — Headings now show one language only, and small explanations sit behind the info icon.",
    "Verification — The full test suite and checks pass — a direct check on a phone is still owed.",
  ],
  changesTh: [],
  changesZh: [],
};
