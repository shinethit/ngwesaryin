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

export const CURRENT_APP_VERSION = 'v7.6.97';
export const CURRENT_BUILD_NUMBER = 411;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.6.97',
  buildNumber: 411,
  releaseDate: '2026-12-12',
  releaseTime: '12:00 PM (MMT)',
  titleMy: "ဘားနှစ်ခု ရွေ့ခြင်းကို အရင်းခံက ပြင်ဆင်ခြင်း",
  titleEn: "Bar pinning root fix — fixed header, root overflow removed",
  tag: 'fix',
  tagLabelMy: 'Bug Fix',
  tagLabelEn: 'Bug Fix',
  descriptionMy: "iPhone တွင် ဘားနှစ်ခု ရွေ့ခြင်းကို အရင်းခံက ပြင်ဆင်ခြင်း — html/body မှ overflow အန္တရာယ်ကို ဖယ်ရှားပြီး၊ အပေါ်ဘားကို fixed အဖြစ် ပြောင်းကာ ဘားအမြင့်နှင့် ညီသော နေရာလွတ် ထည့်ထားပါတယ်။ အောက်ဘား၏ နေရာ၊ အရွယ်နှင့် ပုံစံကို လုံးဝ မထိထားပါ။",
  descriptionEn: "The bars moving on iPhone is fixed at the root — the overflow hazard is removed from html and body, the header is now fixed with a matching-height spacer, and the bottom bar's position, size and styling are completely untouched.",
  changesMy: [
    "ဘာကြောင့် ဖြစ်ရတာလဲ — iPhone တွင် စာမျက်နှာကို အောက်သို့ ဆွဲချလိုက်လျှင် အပေါ်ဘားနှင့် အောက်ဘား နေရာရွေ့သွားခဲ့သည် — အပေါ်ဘားက sticky ဖြစ်ပြီး၊ html တွင် overflow-x: clip ရှိနေခြင်းကို WebKit က မှားယွင်းစွာ ကိုင်တွယ်ခြင်းကြောင့် ဖြစ်ပါသည်။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — html နှင့် body မှ overflow အန္တရာယ်ကို လုံးဝ ဖယ်ရှားလိုက်ပါပြီ — ဘားများ၏ ဘိုးဘေးတွင် ပုံမှန်မဟုတ်သော overflow လုံးဝ မကျန်တော့ပါ။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — အပေါ်ဘားကို fixed အဖြစ် ပြောင်းပြီး၊ ဘားအမြင့်နှင့် ညီမျှသော နေရာလွတ် ထည့်ထားပါပြီ — အကြောင်းအရာ ဘားအောက်တွင် ဖုံးကွယ်ခြင်း မရှိတော့ပါ။ အောက်ဘားကို လုံးဝ မထိထားပါ။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — မြင်ကွင်းတိုင်းတွင် အလျားလိုက် overflow ကို အရင်းအမြစ်မှာပင် စစ်ဆေးထားပါပြီ — clip စည်းမျဉ်း ပြန်လိုအပ်ခြင်း မရှိတော့ပါ။",
    "စမ်းသပ်စစ်ဆေးမှု ရလဒ် — ဘာသာစကား လေးမျိုး၊ အကျယ် လေးမျိုးတွင် ဘားအမြင့် တိုင်းတာမှုများနှင့် စမ်းသပ်မှု အစုံအလင်ကို စစ်ဆေးအတည်ပြုထားပါတယ် — ဖုန်းပေါ်မှာ တိုက်ရိုက် စစ်ဆေးရန် ကျန်နေပါသေးတယ်။",
  ],
  changesEn: [
    "Root cause — On iPhone the two bars moved while scrolling — the header was sticky under a root overflow-x: clip that WebKit mishandles.",
    "How it was fixed — The root overflow hazard is removed entirely from html and body — no non-visible overflow remains on any bar ancestor.",
    "How it was fixed — The header is now fixed, with a matching-height spacer so content never hides under it — the bottom bar is untouched.",
    "How it was fixed — Horizontal overflow was checked at its source in every view, so the clip never needs to return.",
    "Verification — Harness measurements across four languages and four widths plus the full test suite pass — a direct check on a phone is still owed.",
  ],
  changesTh: [],
  changesZh: [],
};
