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

export const CURRENT_APP_VERSION = 'v7.7.81';
export const CURRENT_BUILD_NUMBER = 490;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.7.81',
  buildNumber: 490,
  releaseDate: '2026-12-20',
  releaseTime: '1:15 PM (MMT)',
  titleMy: "ကတ်ပေါ်က နှင်း မတုန်တော့ပါ",
  titleEn: "The snow on the cards no longer trembles",
  tag: 'fix',
  tagLabelMy: 'ပြင်ဆင်ချက်',
  tagLabelEn: 'Fix',
  descriptionMy: "နှင်းဦးထုပ်လေးတွေက ကတ်နဲ့ တစ်သားတည်း ကပ်နေလို့ Scroll လုပ်လည်း မတုန်၊ မကျန်ရစ်တော့ပါ။",
  descriptionEn: "The snow caps are part of each card now, so they scroll with it exactly and never tremble or lag.",
  changesMy: [
      "ဘာကြောင့် ဖြစ်ရတာလဲ — ဖုန်းမှာ Scroll လုပ်ရင် ကတ်ပေါ်က နှင်းတွေ တုန်နေပါသည်။ နှင်းဦးထုပ်ကို မျက်နှာပြင်ပေါ် သီးခြားအလွှာတစ်ခုအနေနဲ့ Scroll နေရာကို ကြည့်ပြီး ထပ်ခါထပ်ခါ ပြန်ဆွဲနေခဲ့လို့ iPhone က စာမျက်နှာကို အရင်ရွှေ့လိုက်ချိန်မှာ နှင်းက နောက်က လိုက်ဆွဲနေရပြီး တုန်သလို မြင်ရတာပါ။ နှင်းပွင့်တွေ စာသားပေါ် မကျအောင် ဖုံးထားတဲ့ အလွှာကလည်း အလားတူ နောက်ကျပါသည်။",
      "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — နည်းလမ်းကိုယ်တိုင် ပြောင်းလိုက်ပါသည်။ နှင်းဦးထုပ်လေးက ကတ်တစ်ခုချင်းစီနဲ့ အောက် Bar ထဲမှာ တကယ်ကပ်ပါသွားပြီဖြစ်လို့ Scroll လုပ်ရင် ကတ်နဲ့အတူ တစ်သားတည်း ရွေ့ပြီး မတုန်၊ မကျန်ရစ်၊ မလွဲတော့ပါ။ ဦးထုပ်က အငြိမ်သာ ဖြစ်ပြီး နှင်းပုံလာတာ၊ လျှောကျတာ လှုပ်ရှားမှုတွေကိုတော့ မတုန်အောင် ဖြုတ်ထားပါသည် — အမှန်အတိုင်း ပြောရရင် အဲဒီအလှကို စွန့်လိုက်တာပါ။ ကျနေတဲ့ နှင်းပွင့်အနည်းငယ်ကလည်း ကတ်တွေရဲ့ နောက်ကွယ်မှာ တကယ်ရောက်သွားလို့ ကြားလပ်တွေမှာသာ မြင်ရပြီး စာသားပေါ် လုံးဝ မကျပါ။ Hero Card ထဲမှာလည်း အငြိမ်ဆောင်းရာသီ ပုံလေး ထည့်ပေးထားပါသည် — မလှုပ်တဲ့ နှင်းပွင့်လေးတွေ၊ ထောင့်တွေမှာ ထင်းရှူးပင် အရိပ်တွေ၊ အောက်ခြေမှာ နှင်းမြေပြင်၊ သစ်ပင်ဘေးမှာ နှင်းလူလေး၊ ကိုယ်ပိုင် လာဘ်ကောင်ကြောင်လေးနဲ့ ပစ်တိုင်းထောင်လေးကတော့ အရင်နေရာမှာပါ။ ပုံက စာသားနောက်ကွယ်မှာသာ ဖြစ်ပြီး ကိန်းဂဏန်း ဖတ်ရလွယ်မှုနဲ့ ကတ်အမြင့် မပြောင်းပါ။ ပြက္ခဒိန် လအလိုက် အလှ ၁၂ မျိုး၊ သစ်ပင်နဲ့ ကြောင်လေး ဦးထုပ် အရင်အတိုင်းပါ။",
      "စမ်းသပ်စစ်ဆေးမှု ရလဒ် — ဦးထုပ်က ကတ်ထဲက အစိတ်အပိုင်းအစစ် ဖြစ်တာ၊ Scroll မလုပ်မီနဲ့ လုပ်ပြီးနောက် ကတ်နဲ့ ဦးထုပ် အကွာအဝေး အတိအကျ တူညီနေတာ၊ Scroll နေရာကြည့်ပြီး ဆွဲတဲ့ ကုဒ် လုံးဝ မကျန်တာ၊ ပိတ်လိုက်ရင် ဦးထုပ်အားလုံး ပျောက်တာ၊ Bar တွေ မြဲနေတာ၊ ဘေးတိုက် Scroll မရှိတာ စမ်းသပ်ချက် အသစ်တွေနဲ့ စမ်းသပ်ချက်အားလုံး၊ build ပါ စစ်ဆေးထားပါသည်။ ဖုန်းအစစ်မှာ ထပ်စစ်ဖို့ လိုပါသေးသည်။",
    ],
  changesEn: [
      "Root cause — on the phone, the snow on the cards trembled while scrolling. The caps were repainted on a separate layer from the scroll position, and the iPhone moves the page first, so the snow was always drawn a moment behind the cards. The layer that hid flakes over the words lagged the same way.",
      "How it was fixed — the method itself changed. Each snow cap is now truly attached inside its card and the bottom bar, so it scrolls as one piece with the card: no trembling, no lagging, no drifting. The caps are still, and the growing and sliding motion is removed so they can never tremble — honestly, that little show is given up. The few falling flakes now sit truly behind the cards, seen only in the gaps and never over a word. The Hero card also carries a still winter scene of our own: snowflakes that do not move, pine silhouettes in the corners, a low snow ground, and a little snowman beside the tree, with our lucky cat and pyit-taing-htaung doll where they already were. The picture sits behind the words, and the figures and the card height are unchanged. The twelve calendar month themes, the tree and the cat's hat are exactly as before.",
      "Verification — new tests and measurements cover the cap being a real part of its card, the distance between card and cap being identical before and after scrolling, no scroll-position drawing code left at all, every cap gone when snow is off, the bars pinned and no sideways scroll, alongside the full test suite and build. A real-phone check is still needed.",
    ],
  changesTh: [],
  changesZh: [],
};
