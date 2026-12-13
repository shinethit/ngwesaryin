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

export const CURRENT_APP_VERSION = 'v7.6.98';
export const CURRENT_BUILD_NUMBER = 412;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.6.98',
  buildNumber: 412,
  releaseDate: '2026-12-12',
  releaseTime: '12:00 PM (MMT)',
  titleMy: "အရောင်အသစ် — ခရမ်းရောင် အဓိကအရောင်နှင့် သုံးရောင်စပ် အစီအစဉ်",
  titleEn: "New colours — violet anchor #8806CE in a triadic scheme",
  tag: 'feature',
  tagLabelMy: 'Feature အသစ်',
  tagLabelEn: 'New Feature',
  descriptionMy: "အရောင်အစီအစဉ်အသစ် — #8806CE ကို အဓိကအရောင်အဖြစ် ထားပြီး၊ ဝင်ငွေ/ထွက်ငွေ အဓိပ္ပာယ်ကို အရောင်ဖြင့် ရှင်းရှင်းလင်းလင်း ခွဲထားပါတယ်။ အပြင်အဆင်နှင့် ဘားများ၏ နေရာကို လုံးဝ မထိထားပါ။",
  descriptionEn: "A new colour scheme — #8806CE as the primary colour, with money-in and money-out kept clearly distinct by colour. Layout and bar positions are completely untouched.",
  changesMy: [
    "ဘာကြောင့် ဖြစ်ရတာလဲ — အရင်က အဓိကအရောင်ကို indigo နှင့် အစိမ်းရောင် နှစ်မျိုးခွဲသုံးထားခဲ့ပြီး၊ တောင်းဆိုထားသော အရောင် #8806CE အတွက် နေရာ မရှိခဲ့ပါ။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — #8806CE ကို violet-600 အဖြစ် ထားပြီး အရောင်အဆင့် ၁၁ ဆင့်ကို အသစ်တည်ဆောက်ထားပါတယ် — indigo နှင့် purple တို့ကို အဆင့်တူ violet အဖြစ် ပြောင်းထားပါတယ်။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — အစိမ်းရောင်ကို ဝင်ငွေ/အောင်မြင်မှုအတွက်သာ သုံးပြီး၊ ပန်းရောင်ကို ထွက်ငွေ/အန္တရာယ်အတွက် စာသားကို ပိုရင့်အောင် ပြောင်းထားပါတယ် — ဇယားများတွင် အရောင် ၁၂ ရောင်ပါသော အစီအစဉ်သစ်နှင့် အညွှန်းများ သုံးထားပါတယ်။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — PWA အရောင်၊ စတင်သည့် မျက်နှာပြင်၊ စာသားရွေးချယ်မှုနှင့် ဘားများ၏ လက်ရှိအခြေအနေတို့ကို violet ဖြင့် ပြောင်းထားပါတယ် — အပြင်အဆင်၊ အကွာအဝေးနှင့် ဘားများ၏ နေရာကို လုံးဝ မထိထားပါ။",
    "စမ်းသပ်စစ်ဆေးမှု ရလဒ် — ဘာသာစကား လေးမျိုးနှင့် အကျယ် လေးမျိုးတွင် စစ်ဆေးမှုများနှင့် စမ်းသပ်မှု အစုံအလင် အောင်မြင်ထားပါတယ် — ဖုန်းပေါ်မှာ တိုက်ရိုက် စစ်ဆေးရန် ကျန်နေပါသေးတယ်။",
  ],
  changesEn: [
    "Root cause — The old scheme split the brand between indigo and emerald as the primary colour, and the ordered anchor #8806CE had no place in it.",
    "How it was fixed — A new violet scale is built around #8806CE as violet-600, and indigo and purple now use the violet scale at the same steps.",
    "How it was fixed — Emerald now means money in and success only, rose means money out and danger with darker text, and the charts use a new 12-colour palette with labels.",
    "How it was fixed — The PWA theme colour, boot splash, text selection and the active bar states now use violet, while the layout, spacing and the bars' positions are unchanged.",
    "Verification — The full test suite and harness checks across four languages and four widths pass — a direct check on a phone is still owed.",
  ],
  changesTh: [],
  changesZh: [],
};;
