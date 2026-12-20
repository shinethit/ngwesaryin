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

export const CURRENT_APP_VERSION = 'v7.7.80';
export const CURRENT_BUILD_NUMBER = 489;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.7.80',
  buildNumber: 489,
  releaseDate: '2026-12-20',
  releaseTime: '1:00 PM (MMT)',
  titleMy: "ကတ်ပေါ်မှာ နှင်းပုံ၊ လတိုင်း ပြက္ခဒိန် အလှတစ်မျိုး",
  titleEn: "Snow resting on the cards, a theme for every calendar month",
  tag: 'fix',
  tagLabelMy: 'ပြင်ဆင်ချက်',
  tagLabelEn: 'Fix',
  descriptionMy: "နှင်းက စာသားနောက်ကွယ်မှာသာ ဖြည်းဖြည်းကျပြီး ကတ်နဲ့ Bar အပေါ်အစွန်းတွေမှာ ပုံနေပါသည်။ ပြက္ခဒိန်ကတော့ လတိုင်း အလှတစ်မျိုး ဝတ်ထားပါပြီ။",
  descriptionEn: "Snow drifts quietly behind the words and rests on the top edges of the cards and bars, and the calendar now wears a different theme every month.",
  changesMy: [
      "ဘာကြောင့် ဖြစ်ရတာလဲ — နှင်းတွေက မျက်နှာပြင်တစ်ခုလုံး စာသားတွေပေါ်အထိ ကျနေလို့ မျက်စိရှုပ်ပါသည်။ ပြက္ခဒိန်ကလည်း တစ်နှစ်လုံး အရောင်တစ်မျိုးတည်းဖြစ်ပြီး ခရစ္စမတ်သစ်ပင်က အကွက်အကွက် မလှသလို ကြောင်လေးရဲ့ Santa ဦးထုပ်ကလည်း ခေါင်းဘေးမှာ လွဲနေပါသည်။",
      "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — နှင်းပွင့်ကို ဖုန်းမှာ ၁၈ ပွင့်သာ လျှော့ချပြီး ကတ်နဲ့ Bar တွေရဲ့ နောက်ကွယ်မှာသာ ကျစေလို့ ကြားလပ်တွေမှာသာ မြင်ရပြီး စာသားပေါ် လုံးဝ မကျတော့ပါ။ အဓိကအလှကတော့ ကတ်နဲ့ အောက် Bar အပေါ်အစွန်းတွေမှာ နှင်းဖြူဖြူလေး ပုံလာပြီး လေးသွားတဲ့နေရာက အစွန်းအထိ လျှောကျသွားတာပါ။ ပြက္ခဒိန် နှစ်မျိုးစလုံးမှာ လတိုင်း အလှတစ်မျိုးစီ ထည့်ပေးထားပါသည် — ဒီဇင်ဘာ ခရစ္စမတ်၊ ဇန်နဝါရီ ဆောင်းတွင်း၊ ဖေဖော်ဝါရီ ချစ်သူများ၊ မတ် နွေဦး၊ ဧပြီ သင်္ကြန်၊ မေ သရက်သီး၊ ဇွန် မိုးစရွာ၊ ဇူလိုင် မိုးသည်းထန်၊ ဩဂုတ် စိမ်းလန်းမိုး၊ စက်တင်ဘာ ရာသီအကူးအပြောင်း၊ အောက်တိုဘာ သီတင်းကျွတ် မီးပုံး၊ နိုဝင်ဘာ တန်ဆောင်တိုင် မီးပုံးပျံ။ ဖေဖော်ဝါရီ ၁၄၊ သင်္ကြန်ရက်အစစ်၊ သီတင်းကျွတ်နဲ့ တန်ဆောင်မုန်း လပြည့်ရက်အစစ်တွေမှာ ပုံအကြီးလေး ပါပြီး ရက်စွဲကိန်း၊ ဥပုသ်အမှတ်၊ ပိတ်ရက် အနီတန်း၊ ဈေးနေ့ အားလုံး အရင်အတိုင်း ဖတ်ရလွယ်ပါသည်။ ခရစ္စမတ်သစ်ပင်ကို အလှပြန်ဆွဲပြီး Santa ဦးထုပ်ကို ကြောင်လေးခေါင်းပေါ် တည့်တည့် ဆောင်းပေးထားပါသည်။",
      "စမ်းသပ်စစ်ဆေးမှု ရလဒ် — လ ၁၂ လလုံး အလှမတူတာ၊ အထူးရက်တွေ ရက်အစစ်မှာ ကျတာ၊ စာဖတ်ရလွယ်မှု အချိုး၊ နှင်းပုံတာ/လျှောကျတာ/အစွန်းက ကျတာ၊ လှုပ်ရှားမှု လျှော့ချထားရင် နှင်းမကျတာ စမ်းသပ်ချက် အသစ်တွေနဲ့ စမ်းသပ်ချက်အားလုံး၊ build ပါ စစ်ဆေးထားပြီး လ ၁၂ လလုံး ပြက္ခဒိန်နဲ့ နှင်းပုံထားတဲ့ မျက်နှာပြင်ကို တိုင်းတာစစ်ဆေးထားပါသည်။ ဖုန်းအစစ်မှာ ထပ်စစ်ဖို့ လိုပါသေးသည်။",
    ],
  changesEn: [
      "Root cause — snow fell across the whole screen, over the words, and it was eye clutter. The calendar also wore one colour all year, the Christmas tree was blocky, and the cat's Santa hat floated beside its head.",
      "How it was fixed — only 18 faint flakes fall on a phone now, and they fall behind the cards and bars, seen only in the gaps and never over text. The real effect is soft snow resting on the top edges of the cards and the bottom bar, building slowly until a heavy spot slides to the end and drops in the margin. Both calendars wear a different theme every month: December Christmas, January winter, February Valentine, March warm summer, April Thingyan, May mango, June the rain beginning, July heavier rain, August green rains, September the season turning, October Thadingyut lanterns, November Tazaungdaing balloons. 14 February, the real Thingyan days and the real Thadingyut and Tazaungmone full moons carry larger art, while the date numbers, Sabbath dot, holiday red bar and market pills stay exactly as readable. The Christmas tree is drawn properly now, and the Santa hat sits on the cat's head.",
      "Verification — new tests cover all twelve different months, the special days landing on their real dates, text contrast, snow piling, sliding and falling at the edge, and no snow under reduced motion, alongside the full test suite and build, with all twelve calendar months and the snow-capped screen measured. A real-phone check is still needed.",
    ],
  changesTh: [],
  changesZh: [],
};
