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

export const CURRENT_APP_VERSION = 'v7.7.78';
export const CURRENT_BUILD_NUMBER = 487;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.7.78',
  buildNumber: 487,
  releaseDate: '2026-12-20',
  releaseTime: '10:15 AM (MMT)',
  titleMy: "ဒီနေ့ သုံးလို့ရသည် ဘေးမှာ ပစ်တိုင်းထောင်",
  titleEn: "Pyit-taing-htaung beside Safe to spend today",
  tag: 'fix',
  tagLabelMy: 'ပြင်ဆင်ချက်',
  tagLabelEn: 'Fix',
  descriptionMy: "အစိမ်းကွက်ထဲက ကြောင်မျဉ်းပုံအစား ပစ်တိုင်းထောင်လေး ရောက်လာပါပြီ။",
  descriptionEn: "The little pyit-taing-htaung doll replaces the plain line cat.",
  changesMy: [
      "ဘာကြောင့် ဖြစ်ရတာလဲ — «ဒီနေ့ သုံးလို့ရသည်» ဘေးမှာ အစိမ်းကွက်လေးထဲက ကြောင်မျဉ်းပုံ အရိုးရှင်းလေးပဲ ရှိနေလို့ မလှပါ။ App ထဲမှာ ကိုယ်ပိုင် ပစ်တိုင်းထောင်ပုံ ရှိပြီးသား ဖြစ်ပါတယ်။",
      "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — «ဒီနေ့ သုံးလို့ရသည်» ဘေးမှာ ပစ်တိုင်းထောင်လေးကို လဲထည့်ပေးထားပါသည် — လဲလည်းပြန်ထောင်တဲ့ ပစ်တိုင်းထောင်လိုပဲ နေ့စဉ်ငွေ အစီအစဉ်အတွက် သင့်တော်ပါသည်။ အပေါ် Hero Card ထဲက လာဘ်ကောင်ကြောင်လေးကတော့ အရင်အတိုင်း ဆက်ရှိနေပြီး ကိန်းဂဏန်း၊ တွက်ချက်ပုံနဲ့ ကတ်အမြင့် ဘာမှ မပြောင်းပါ။",
      "စမ်းသပ်စစ်ဆေးမှု ရလဒ် — ပစ်တိုင်းထောင် နှစ်နေရာလုံး ပါတာ၊ ကြောင်မျဉ်းပုံ မကျန်တာ၊ Hero ကြောင်လေး အရင်အတိုင်းရှိတာ စမ်းသပ်ချက် အသစ်တွေနဲ့ စမ်းသပ်ချက်အားလုံး၊ build ပါ စစ်ဆေးထားပြီး ဖုန်းနဲ့ ကွန်ပျူတာ အရွယ်နှစ်မျိုးလုံး တိုင်းတာစစ်ဆေးထားပါသည်။ ဖုန်းအစစ်မှာ ထပ်စစ်ဖို့ လိုပါသေးသည်။",
    ],
  changesEn: [
      "Root cause — beside Safe to spend today sat only a plain line cat in a small green box, and it did not look good. The app already carries our own pyit-taing-htaung doll picture.",
      "How it was fixed — the little pyit-taing-htaung doll now stands beside Safe to spend today — knocked down, it always gets back up, which suits a daily money plan. The lucky cat in the Hero card above stays exactly as it was, and the figure, the calculation and the card height are unchanged.",
      "Verification — new tests cover the doll in both places, no line cat left and the Hero cat untouched, alongside the full test suite and build, measured at phone and desktop sizes. A real-phone check is still needed.",
    ],
  changesTh: [],
  changesZh: [],
};
