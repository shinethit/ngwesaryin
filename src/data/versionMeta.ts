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

export const CURRENT_APP_VERSION = 'v7.7.88';
export const CURRENT_BUILD_NUMBER = 497;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.7.88',
  buildNumber: 497,
  releaseDate: '2026-12-21',
  releaseTime: '12:00 PM (MMT)',
  titleMy: "ကတ်တွေ ရှင်းရှင်းလင်းလင်း၊ နှင်းက အပေါ်ဘားမှာပဲ",
  titleEn: "Clean cards, snow only in the top bar",
  tag: 'fix',
  tagLabelMy: 'ပြင်ဆင်ချက်',
  tagLabelEn: 'Fix',
  descriptionMy: "စာရင်းကတ်တွေပေါ်က နှင်းမျဉ်းပါးလေး မရှိတော့ပါ။ နှင်းပုံလေးတွေက အပေါ်ဘားမှာပဲ သဘာဝကျကျ စုနေပါတယ်။",
  descriptionEn: "The thin snow line on the record cards is gone. Settled snow piles now sit only in the top bar.",
  changesMy: [
      "ဘာကြောင့် ဖြစ်ရတာလဲ — ကတ်တိုင်းရဲ့ အပေါ်အစွန်းမှာ နှင်းပါးပါးလေး ဆွဲထားခဲ့လို့ တကယ့်စာရင်းမျက်နှာမှာ နှင်းနဲ့မတူဘဲ လှိုင်းတွန့်မျဉ်းလေးလို ဖြစ်နေပြီး စာရင်းရှည်လေ ရှုပ်လေ ဖြစ်ခဲ့ပါတယ်။",
      "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — ရွေးထားတဲ့ B ပုံစံအတိုင်း ကတ်တွေ၊ အောက်ဘားနဲ့ နောက်ခံ နှင်းကျတာတွေ အကုန်ဖယ်ပြီး အပေါ်ဘားတစ်ခုတည်းမှာပဲ အထူအပါး မညီတဲ့ နှင်းပုံလေးတွေ ငြိမ်ငြိမ်လေး စုထားပါတယ်။ Scroll လုပ်ရင် တုန်စရာ မရှိပါ၊ စာနဲ့ ခလုတ်တွေ တစ်ခုမှ မဖုံးပါ။ ပြက္ခဒိန်ပုံနဲ့ ပင်မကတ်က ခရစ္စမတ် အလှဆင်တွေ နဂိုအတိုင်းပါ။",
      "စမ်းသပ်စစ်ဆေးမှု ရလဒ် — စာရင်း၊ ပင်မ၊ ဆန်းစစ်မှုနဲ့ အခြားမျက်နှာတွေ ဖုန်းအရွယ်နဲ့ မျက်နှာပြင်ကြီးမှာ ကတ်ပေါ် နှင်းမရှိတာ၊ အပေါ်ဘားမှာ နှင်းတစ်ခုတည်း ရှိတာ၊ Bar တွေ မြဲပြီး ဘေးတိုက် Scroll မရှိတာ၊ စမ်းသပ်ချက်အားလုံးနဲ့ build စစ်ဆေးထားပါသည်။ ဖုန်းအစစ်မှာ ထပ်စစ်ဖို့ လိုပါသေးသည်။",
    ],
  changesEn: [
      "Root cause — a thin snow strip was drawn on the top edge of every card, so on the real Records screen it read as a stray wavy line rather than snow, and a long list only got more cluttered.",
      "How it was fixed — exactly the chosen option B: snow is removed from every card, the bottom bar and the falling background, and one still ground of uneven settled piles sits only in the top bar. Nothing can jitter while scrolling and no word or button is covered. The calendar pictures and the home Christmas scene are exactly as before.",
      "Verification — Records, Home, Analytics and the other views rendered at phone and big-screen sizes with no snow on any card, one snow ground in the top bar, the bars pinned and no sideways scroll, alongside the full test suite and the build. A real-phone check is still needed.",
    ],
  changesTh: [],
  changesZh: [],
};
