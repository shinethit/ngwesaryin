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

export const CURRENT_APP_VERSION = 'v7.6.93';
export const CURRENT_BUILD_NUMBER = 407;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.6.93',
  buildNumber: 407,
  releaseDate: '2026-12-10',
  releaseTime: '12:00 PM (MMT)',
  titleMy: "လှုပ်ရှားသော အိုင်ကွန် ၂၀၀ — ထိမှ လှုပ်မည်",
  titleEn: "200 animated icons — they move when tapped",
  tag: 'feature',
  tagLabelMy: 'Feature အသစ်',
  tagLabelEn: 'New Feature',
  descriptionMy: "Category/Sub-category icon တွေမှာ လှုပ်ရှားသော IconsRoom အိုင်ကွန် ၂၀၀ လုံး ရွေးနိုင်ပါပြီ — ထိမှ လှုပ်ပြီး၊ Picker မှာ အုပ်စုလိုက်၊ စာမျက်နှာခွဲနဲ့ ကြည့်နိုင်ပါတယ်။ အသံမပါဘဲ၊ Free/Premium ခွဲခြားမှု မရှိပါ။",
  descriptionEn: "All 200 animated IconsRoom icons can now be chosen for category and sub-category icons — they move when tapped, and the picker groups them with pagination and a filter. No sound, and no Free/Premium split.",
  changesMy: [
    "ဘာကြောင့် ဖြစ်ရတာလဲ — Category/Sub-category icon တွေမှာ လှုပ်ရှားသော အိုင်ကွန် ရွေးစရာ မရှိခဲ့ပါ — IconsRoom အိုင်ကွန် ၂၀၀ ကို ထိမှ လှုပ်အောင် ထည့်ပေးဖို့ တောင်းဆိုထားပါတယ်။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — IconsRoom အိုင်ကွန် ၂၀၀ လုံးကို `anim:` ဖြင့် ရွေးနိုင်ပါပြီ — Picker မှာ အုပ်စု ၁၂ ခု၊ စာမျက်နှာခွဲနဲ့ စစ်ထုတ်မှုတို့နဲ့ ပါပြီး၊ ထိတိုင်း လှုပ်ပါတယ် — Free/Premium ခွဲခြားမှု မရှိပါ။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — အိုင်ကွန်တွေကို သီးခြား chunk တစ်ခုတည်းနဲ့ ပထမဆုံး လိုအပ်မှသာ ဆွဲယူပါတယ် — အက်ပ် စတင်ဖွင့်ချိန် မနှေးပါ — အသံတော့ မပါပါ။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — `anim:` တန်ဖိုးက ပုံသေ ကဏ္ဍအိုင်ကွန်ကို ဖုံးကွယ်ခြင်း မရှိတော့ပါ — ကဏ္ဍခွဲ အစမ်းကြည့်မှာလည်း ကိုယ်ရွေးထားတဲ့ လှုပ်ရှားအိုင်ကွန်ပဲ မြင်ရပါတယ်။",
    "စမ်းသပ်စစ်ဆေးမှု ရလဒ် — အိုင်ကွန် ၂၀၀ လုံး၊ အုပ်စု ၁၂ ခု၊ စာမျက်နှာခွဲခြင်း၊ ထိပြီး ပြန်လှုပ်ခြင်း၊ ပုံသေ ကဏ္ဍမှာ ဖုံးကွယ်မှု မရှိခြင်းတို့ကို အလိုအလျောက် စစ်ဆေးအတည်ပြုထားပါတယ် — ဖုန်းပေါ်မှာ တိုက်ရိုက် စစ်ဆေးရန် ကျန်နေပါသေးတယ်။",
  ],
  changesEn: [
    "Root cause — category and sub-category icons had no animated choice — all 200 IconsRoom icons were requested, playing only when tapped.",
    "How it was fixed — all 200 IconsRoom icons are now selectable as `anim:` values — the picker shows 12 groups with pagination and a group filter, every tap replays the motion, and there is no Free/Premium split.",
    "How it was fixed — the icons ship in a single separate chunk fetched only the first time one is needed, so app startup is unchanged — with no sound.",
    "How it was fixed — an `anim:` value is no longer masked by a default category pictorial — the sub-category preview shows the chosen animated icon too.",
    "Verification — all 200 icons, 12 groups, pagination, tap replay, and no masking on default categories were checked with automated tests — a direct check on a phone is still owed.",
  ],
  changesTh: [],
  changesZh: [],
};
