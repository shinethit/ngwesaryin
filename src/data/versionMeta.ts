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

export const CURRENT_APP_VERSION = 'v7.6.95';
export const CURRENT_BUILD_NUMBER = 409;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.6.95',
  buildNumber: 409,
  releaseDate: '2026-12-11',
  releaseTime: '12:00 PM (MMT)',
  titleMy: "ရှင်းပြတဲ့ အကျဉ်းချုပ်၊ ဘတ်ဂျက် အရှိန်နဲ့ ခံနိုင်ရည်အဆင့်",
  titleEn: "Plain-language summary, budget pace and resilience score",
  tag: 'feature',
  tagLabelMy: 'Feature အသစ်',
  tagLabelEn: 'New Feature',
  descriptionMy: "Reports ထိပ်မှာ ဒီကာလ အကျဉ်းချုပ်ကို စာနဲ့ ရှင်းပြပေးပါပြီ — ဘတ်ဂျက် ကတ်တိုင်းမှာ အရှိန်လိုင်း ပါပြီး၊ ခံနိုင်ရည်အဆင့်နဲ့ သုံးလို့ရတဲ့ ငွေ စစ်ဆေးမှုတို့ ပါဝင်ပါတယ်။ တွက်နည်းတိုင်းကို ကတ်ထဲမှာပဲ မြင်နိုင်ပါတယ်။",
  descriptionEn: "Reports now opens with a plain-language summary of the period — budget cards carry a pace line, and a resilience score plus a safe-to-spend check are included. Every formula is visible inside its own card.",
  changesMy: [
    "ဘာကြောင့် ဖြစ်ရတာလဲ — Reports မှာ နံပါတ်တွေ ချည်းပဲ ရှိပြီး၊ ဒီကာလ ဘာထူးခြားလဲ၊ ယခင်ကာလနဲ့ ဘာကွာလဲ၊ နောက်ဘာလုပ်သင့်လဲဆိုတာ စာနဲ့ ရှင်းပြပေးတာ မရှိခဲ့ပါ — ဘတ်ဂျက် တစ်ခုချင်းစီမှာလည်း အရှိန်အတိုင်း သုံးနေလား၊ တစ်ရက် ဘယ်လောက်ကျန်လဲဆိုတာ မမြင်ရပါ။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — Reports ထိပ်မှာ ရွေးထားတဲ့ ကာလအတွက် အကျဉ်းချုပ် ကတ် ထည့်ထားပါပြီ — အများဆုံး သုံးတဲ့ ကဏ္ဍ၊ ယခင်ကာလနဲ့ နှိုင်းယှဉ်ချက်၊ နောက်တစ်လှမ်း တစ်ခု၊ ဒီနေ့ သုံးလို့ရတဲ့ ငွေတို့ကို စာနဲ့ ပြပါတယ်။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — ဘတ်ဂျက် ကတ်တိုင်းမှာ အရှိန်လိုင်း ပါပါပြီ — ကျန်ငွေကို ကျန်ရက်နဲ့ စားပြီး တစ်ရက်စာ ဘယ်လောက်ကျန်လဲ၊ ပုံမှန်အတိုင်းလား၊ ပိုသုံးနေလားဆိုတာ ပြပါတယ် — ဘတ်ဂျက် တစ်အုပ်စုလုံးအတွက် တစ်ကြိမ်တည်း တွက်ပါတယ်။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — ခံနိုင်ရည်အဆင့် (၀–၁၀၀) ကတ် အသစ်နဲ့ 'ဒါကို ဝယ်လို့ ရနိုင်မလား' စစ်ဆေးမှု ထည့်ထားပါပြီ — အဆင့်ကို တိုင် ၅ ခု ခွဲပြပြီး၊ တိုင်တစ်ခုချင်းစီကို နှိပ်ရင် တွက်နည်းနဲ့ ထည့်သွင်းတဲ့ နံပါတ်အတိအကျ မြင်ရပါတယ် — ဒေတာ မရှိတဲ့ တိုင်ကို ပျမ်းမျှထဲ မထည့်ပါ။ သုံးစွဲမှု ပုံစံ ကတ်မှာလည်း အချိန်အလိုက် သုံးစွဲမှုနဲ့ ဆိုင်အလိုက် တိုးလာမှုကို ပြထားပါတယ်။",
    "စမ်းသပ်စစ်ဆေးမှု ရလဒ် — အဆင့် တွက်နည်း၊ အရှိန်၊ သုံးလို့ရတဲ့ ငွေ၊ အချိန်အလိုက် ခွဲခြမ်းမှုနဲ့ တိုးလာမှု စစ်ဆေးခြင်းတို့ကို အလိုအလျောက် စမ်းသပ်မှုများနဲ့ စစ်ဆေးအတည်ပြုထားပါတယ် — ဖုန်းပေါ်မှာ တိုက်ရိုက် စစ်ဆေးရန် ကျန်နေပါသေးတယ်။",
  ],
  changesEn: [
    "Root cause — Reports showed numbers only, with no plain-language explanation of what stood out, how this period compares with the last, or what to do next — and budget cards did not show whether spending was on pace or how much was left per day.",
    "How it was fixed — a summary card now sits at the top of Reports for the selected period — the top spending category, the comparison with the previous period, one next move, and the safe-to-spend amount, all in plain words.",
    "How it was fixed — every budget card now carries a pace line — remaining money per day left, days left, and whether spending is ahead of, on, or behind the linear pace — computed once per budget group, never per single category.",
    "How it was fixed — a new Resilience Score (0–100) with five visible pillars and a 'Can I afford this?' check are added — tapping a pillar shows its exact formula and inputs, pillars with no data are excluded from the average and shown as such, and a patterns card shows time-of-day spending and shop creep.",
    "Verification — the score formulas, pace, safe-to-spend, time-of-day buckets and creep detection were checked with automated tests — a direct check on a phone is still owed.",
  ],
  changesTh: [],
  changesZh: [],
};
