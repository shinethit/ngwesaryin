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

export const CURRENT_APP_VERSION = 'v7.6.94';
export const CURRENT_BUILD_NUMBER = 408;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.6.94',
  buildNumber: 408,
  releaseDate: '2026-12-10',
  releaseTime: '12:00 PM (MMT)',
  titleMy: "အိုင်ကွန် ရွေးရာမှာ Tab သုံးခု ခွဲထားခြင်း — လှုပ်ရှားသော / အရောင် / အဖြူအမည်း",
  titleEn: "Icon picker split into three tabs — Live, Color, Black & white",
  tag: 'feature',
  tagLabelMy: 'Feature အသစ်',
  tagLabelEn: 'New Feature',
  descriptionMy: "Category/Sub-category icon ရွေးတဲ့ Picker ကို Tab သုံးခုနဲ့ ခွဲထားပါပြီ — လှုပ်ရှားသော၊ အရောင်၊ အဖြူအမည်း။ ရွေးထားတဲ့ အိုင်ကွန်အလိုက် သင့်တော်တဲ့ Tab က အလိုအလျောက် ပွင့်ပြီး၊ ရွေးချယ်မှုနဲ့ သော့ခတ်မှုတွေက အရင်အတိုင်းပါပဲ။",
  descriptionEn: "The category and sub-category icon picker is now split into three tabs — Live, Color and Black & white. The opening tab follows the icon already chosen, and selection and pictorial locking behave exactly as before.",
  changesMy: [
    "ဘာကြောင့် ဖြစ်ရတာလဲ — Category icon ရွေးတဲ့ Picker မှာ လှုပ်ရှားသော အိုင်ကွန်၊ အရောင် အိုင်ကွန်၊ အဖြူအမည်း အိုင်ကွန်တွေ အားလုံး တစ်ခုတည်း ဆွဲချစာရင်းမှာ ရောနေပြီး၊ လိုချင်တဲ့ အမျိုးအစား ရှာရ ခက်ခဲ့ပါတယ်။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — Picker အပေါ်မှာ Tab သုံးခု ခွဲထားပါပြီ — လှုပ်ရှားသော၊ အရောင်၊ အဖြူအမည်း — Tab တစ်ခုကို နှိပ်မှ အဲဒီ အမျိုးအစားကိုသာ ပြပါတယ်။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — စဖွင့်တဲ့ Tab က ရွေးထားတဲ့ အိုင်ကွန်အလိုက် အလိုအလျောက် ဖြစ်ပါတယ် — `anim:` ဆို လှုပ်ရှားသော၊ `pic:` ဆို အရောင်၊ အဖြူအမည်း နာမည် ဆို အဖြူအမည်း၊ ဘာမှ မရွေးရသေးရင် အရောင် Tab ပါ။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — ရွေးချယ်မှု၊ သော့ခတ်မှု (lock) နဲ့ လှုပ်ရှားအိုင်ကွန်တွေကို ထိမှ လှုပ်တဲ့ အပြုအမူတွေ အကုန် အရင်အတိုင်းပါ — လှုပ်ရှားသော အိုင်ကွန်တွေကိုလည်း အရင်လို ပထမဆုံး လိုအပ်မှသာ ဆွဲယူပါတယ်။",
    "စမ်းသပ်စစ်ဆေးမှု ရလဒ် — Tab သုံးခုလုံး၊ စဖွင့် Tab ရွေးချယ်မှု၊ Tab ပြောင်းတဲ့အခါ တစ်ခုတည်းသာ ပြခြင်း၊ သော့ခတ်ထားတဲ့ အရောင် အိုင်ကွန် နှိပ်တဲ့အခါ Upgrade ပေါ်လာခြင်းတို့ကို အလိုအလျောက် စစ်ဆေးအတည်ပြုထားပါတယ် — ဖုန်းပေါ်မှာ တိုက်ရိုက် စစ်ဆေးရန် ကျန်နေပါသေးတယ်။",
  ],
  changesEn: [
    "Root cause — the category icon picker showed animated, color and black-and-white icons all in one long scrolling list, so finding the wanted kind was hard.",
    "How it was fixed — the picker now has three tabs on top — Live, Color, Black & white — and only the active tab's icons are shown.",
    "How it was fixed — the opening tab follows the chosen icon — `anim:` opens Live, `pic:` opens Color, a black-and-white name opens Black & white, and nothing chosen opens Color.",
    "How it was fixed — selection, the pictorial lock behaviour and tap-to-play on animated icons are all unchanged — the animated icons are still fetched only the first time the Live tab is opened.",
    "Verification — all three tabs, the opening-tab choice, one-family-at-a-time rendering and the locked color icon opening the upgrade modal were checked with automated tests — a direct check on a phone is still owed.",
  ],
  changesTh: [],
  changesZh: [],
};
