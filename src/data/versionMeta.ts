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

export const CURRENT_APP_VERSION = 'v7.7.86';
export const CURRENT_BUILD_NUMBER = 495;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.7.86',
  buildNumber: 495,
  releaseDate: '2026-12-20',
  releaseTime: '11:30 PM (MMT)',
  titleMy: "ပြက္ခဒိန် ပုံတွေကို အတည်ပြုထားတဲ့ စမ်းသပ်ပုံအတိုင်း ပြန်ပြင်ထားပါပြီ",
  titleEn: "The calendar pictures now match the approved demo",
  tag: 'fix',
  tagLabelMy: 'ပြင်ဆင်ချက်',
  tagLabelEn: 'Fix',
  descriptionMy: "လာဘ်ကောင်အဖွဲ့က လတိုင်း ကတ်အောက်ခြေ ညာဘက်မှာ ကြီးကြီး ချစ်ဖို့ကောင်းကောင်း ပြန်ပါလာပြီး အကွက်တွေက ထောင့်ဝိုင်း ကတ်လေးတွေ ဖြစ်သွားပါပြီ။ ပိတ်ရက်တွေ အကုန် အရင်အတိုင်းပါ။",
  descriptionEn: "The luck-creature group is back large and cute at the bottom-right every month, and the days are separated rounded cards again. Holidays exactly as before.",
  changesMy: [
      "ဘာကြောင့် ဖြစ်ရတာလဲ — အရင်ဗားရှင်းမှာ နောက်ခံပုံကို အကွက်တွေအောက်မှာပဲ ဆွဲဆန့်ထားပြီး အကွက်တွေက ကပ်လျက် ဖောက်ထွင်းမြင်ရလို့ လူပုံတွေ အကွက်တွေထဲ ပြတ်တောက်နေကာ လာဘ်ကောင်အဖွဲ့ကလည်း အကွက်လွတ်ထဲ ညှပ်ထားလို့ ဒီဇင်ဘာမှာ တံဆိပ်လေးလို သေးသွားခဲ့ပါတယ်။ အတည်ပြုထားတဲ့ စမ်းသပ်ပုံနဲ့ မတူတာ မှန်ပါတယ်။",
      "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — ရေဆေးပုံက ခေါင်းစဉ်၊ ခလုတ်တွေ၊ ရက်သတ္တပတ်တန်းနဲ့ အကွက်အားလုံး အပါအဝင် ကတ်တစ်ခုလုံး နောက်ခံမှာ ပုံမပျက် ရှိနေပြီး ရက်အကွက်တွေက စမ်းသပ်ပုံလိုပဲ ကြားလပ်ရှိတဲ့ ထောင့်ဝိုင်း အဖြူကတ်လေးတွေ ဖြစ်လို့ ကိန်းဂဏန်းတွေ ရှင်းရှင်းလင်းလင်း မြင်ရပါတယ်။ လာဘ်ကောင်အဖွဲ့က လတိုင်း ကတ်အောက်ခြေ ညာဘက်မှာ ရှေ့ကနေ ကြီးကြီး ထိုင်နေပြီး ရက်စွဲ၊ ငွေပမာဏ၊ ဈေးနေ့၊ အစီအစဉ် တစ်ခုမှ မဖုံးပါ။ ရုံးပိတ်ရက် အနီတန်း၊ ဥပုသ်၊ ရက်ရာဇာ၊ နဂါးခေါင်း၊ မြန်မာရက်၊ ဒီနေ့နဲ့ ရွေးထားတဲ့ရက် အားလုံး နဂိုအတိုင်းပါ။ စာရင်းပြက္ခဒိန်နဲ့ အစီအစဉ်ပြက္ခဒိန် နှစ်ခုလုံး၊ အမှောင်ပုံစံလည်း ပါပါတယ်။ တကယ့်အကွက်တွေမှာ အမှတ်အသား အပြည့်ပါလို့ စမ်းသပ်ပုံထက် ရှည်တာတော့ ရှိပါတယ်။",
      "စမ်းသပ်စစ်ဆေးမှု ရလဒ် — စမ်းသပ်ပုံနဲ့ ယှဉ်ထားတဲ့ လပေါင်း ၁၂ လပုံတွေ၊ အစီအစဉ်ပြက္ခဒိန် ၁၂ လ၊ အမှောင်ပုံစံ၊ မျက်နှာပြင်ကြီး၊ အကွက်လွတ် မရှိတဲ့လနဲ့ ရက်သတ္တပတ်မြင်ကွင်း၊ လာဘ်ကောင် အရွယ်အစားနဲ့ စာမဖုံးတာ တိုင်းတာစစ်ဆေးမှု၊ ပိတ်ရက်-ဥပုသ်-ဈေးနေ့ အမှတ်တွေ အရင်အတိုင်း ရှိတာ၊ Bar တွေ မြဲပြီး ဘေးတိုက် Scroll မရှိတာ၊ စမ်းသပ်ချက်အားလုံးနဲ့ build စစ်ဆေးထားပါသည်။ ဖုန်းအစစ်မှာ ထပ်စစ်ဖို့ လိုပါသေးသည်။",
    ],
  changesEn: [
      "Root cause — the previous version stretched the scene under the grid only, the edge-to-edge translucent cells sliced the figures across the dates, and the luck-creature group was squeezed into the empty cells, so December showed a tiny stamp. It truly did not match the approved demo.",
      "How it was fixed — the watercolour now grounds the whole card, heading, chips, weekday band and grid, without distorting any figure, and the days are the demo's separated rounded white cards with real gaps, so every number stays clear. The luck-creature group stands large and in front at the bottom-right every month and covers no date, amount, market pill or plan. The holiday red bar, the Sabbath dot, yat-yaza, the naga arrow, Myanmar dates, today and the chosen day are exactly original, in both calendars and in dark mode. The real cells keep every marker, so the card is honestly taller than the demo.",
      "Verification — all twelve months rendered beside the demo, the Planner twelve, dark mode, a big screen, a month with no empty cell and the week view, the creatures measured large with no word covered, holiday, Sabbath and market marks identical to before, the bars pinned and no sideways scroll, alongside the full test suite and the build. A real-phone check is still needed.",
    ],
  changesTh: [],
  changesZh: [],
};
