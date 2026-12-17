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

export const CURRENT_APP_VERSION = 'v7.7.41';
export const CURRENT_BUILD_NUMBER = 450;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.7.41',
  buildNumber: 450,
  releaseDate: '2026-12-17',
  releaseTime: '7:30 PM (MMT)',
  titleMy: "အရောင်အကွက် ပြင်၊ ခလုတ်တစ်တန်း၊ အောက်မျဉ်း U၊ အရောင်စုံ သင်္ကေတ",
  titleEn: "Colour palette fixed, one-row toolbar, Underline, colourful topic icons",
  tag: 'fix',
  tagLabelMy: 'ပြင်ဆင်ချက်',
  tagLabelEn: 'Fix',
  descriptionMy: "အရောင်တွေ ထပ်နေတာ ပြင်ပြီး လေးထောင့် အကွက်တွေ ဖြစ်သွားကာ ခလုတ်တန်း တစ်တန်းတည်း၊ အောက်မျဉ်း U အသစ်၊ အကြောင်းအရာ အရောင်စုံ သင်္ကေတတွေ ပါလာပါတယ်။",
  descriptionEn: "The stacked colour circles are fixed as square swatches, the toolbar is one row, Underline is new, and topic icons are colourful.",
  changesMy: [
    "ဘာကြောင့် ဖြစ်ရတာလဲ — အရောင်ရွေးတဲ့ အကွက်က ကျဉ်းတဲ့ ခလုတ်အရွယ်ထဲမှာ ချုပ်မိနေလို့ အရောင်စက်ဝိုင်းတွေ တစ်ခုပေါ်တစ်ခု ထပ်ပြီး ပြတ်နေခဲ့တာပါ။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — အရောင်တွေက လေးထောင့် အကွက်တွေအဖြစ် တစ်တန်းတည်း သပ်ရပ်စွာ ပွင့်လာပါပြီ၊ ရွေးထားတဲ့အရောင်မှာ ✓ ပါပြီး ဘယ်ဖုန်းအရွယ်မှာမှ မပြတ်တော့ပါ။ အပြင် နှိပ်ရင် ပိတ်ပါတယ်။",
    "မှတ်စု ခလုတ်တန်း — B / I / U အပါအဝင် လေးထောင့် ခလုတ်သေးတွေနဲ့ တစ်တန်းတည်း ဖြစ်သွားပါပြီ၊ ဘေးတိုက် ဆွဲစရာ မရှိပါ။ ကျန်တဲ့ ကိရိယာ ၄ ခုက … ခလုတ်အောက်မှာ ရှိပါတယ်။",
    "ခလုတ်နဲ့ အရောင်အကွက်တွေ လက်နဲ့ နှိပ်လို့လွယ်တဲ့ အရွယ်ပါ — ရွေးထားတဲ့ အရောင်က ခလုတ်ပေါ်မှာလည်း ပေါ်ပါတယ်။",
    "အောက်မျဉ်း (U) အသစ် — ရွေးထားတဲ့စာကို အောက်မျဉ်း ဆွဲနိုင်ပါပြီ၊ သိမ်းပြီး ပြန်ဖွင့်ရင်လည်း၊ မှတ်စုစာရင်းမှာလည်း အောက်မျဉ်းနဲ့ ပေါ်ပါတယ်။",
    "မှတ်စု အကြောင်းအရာ ၈ ခု — တစ်ခုချင်း သူ့အရောင်နဲ့သူ၊ အရောင်စုံ သင်္ကေတတွေ ဖြစ်သွားပါပြီ။",
    "ဆိုင်လမ်းညွှန် — ရှာတဲ့ အကွက် ပိုကျယ်လာပါပြီ၊ ရေးထားတာ မပြတ်တော့ပါ။",
    "ဆိုင်လမ်းညွှန် ကျစ်လစ်မြင်ကွင်း — ကတ်တွေ တကယ် ကျစ်လစ်သွားပြီး ခလုတ်တွေ တစ်တန်းတည်း ဖြစ်ပါတယ်။ လုပ်ဆောင်ပုံ မပြောင်းပါ။",
    "မှတ်စုဟောင်းတွေ အရင်အတိုင်း ပွင့်ပါတယ် — အရောင်၊ အမှတ်အသား၊ စာ ဘာမှ မပျက်ပါ။",
    "စမ်းသပ်စစ်ဆေးမှု ရလဒ် — ခလုတ်နဲ့ အရောင်အကွက်တွေကို အတိုင်းအတာ တိုင်းတာစစ်ဆေးပြီး အလိုအလျောက် စမ်းသပ်မှုများဖြင့် စစ်ထားပါတယ် — ဖုန်းပေါ်မှာ တိုက်ရိုက် စစ်ဆေးရန် ကျန်နေပါသေးတယ်။",
  ],
  changesEn: [
    "Root cause — the colour menu was squeezed into the width of its own small button, so the colour circles stacked on top of each other and were clipped.",
    "Fix — colours now open as one neat row of square swatches, the chosen one ticked, never clipped at any phone size. Tap outside to close.",
    "Journal toolbar — small square buttons including B / I / U in ONE row, no horizontal scrolling. The other 4 tools sit under the … button.",
    "Buttons and swatches are easy to tap — the chosen colour also shows on the button.",
    "New Underline (U) — underline selected text; it stays underlined after saving, reopening and in the notes list.",
    "All 8 journal topics now have their own colour — colourful icons, not plain purple.",
    "Shop directory — the search box is wider, typed text no longer cut off.",
    "Shop compact view — cards are really compact now, actions in one row. Behaviour unchanged.",
    "Older notes open exactly as before — colour, tags and text intact.",
    "Verification — buttons and swatches measured, automated tests run — a direct check on a phone is still owed.",
  ],
  changesTh: [],
  changesZh: [],
};
