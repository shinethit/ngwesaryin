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

export const CURRENT_APP_VERSION = 'v7.7.85';
export const CURRENT_BUILD_NUMBER = 494;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.7.85',
  buildNumber: 494,
  releaseDate: '2026-12-20',
  releaseTime: '10:30 PM (MMT)',
  titleMy: "ပြက္ခဒိန် လတိုင်းမှာ ကိုယ်ပိုင် ရေဆေးပန်းချီနဲ့ လာဘ်ကောင်အဖွဲ့ ပါလာပါပြီ",
  titleEn: "Every calendar month now has its own watercolour scene and luck-creature group",
  tag: 'fix',
  tagLabelMy: 'ပြင်ဆင်ချက်',
  tagLabelEn: 'Fix',
  descriptionMy: "အရောင်လဲရုံသက်သက် မဟုတ်တော့ပါ။ ဇန်နဝါရီ ဆောင်း၊ ဖေဖော်ဝါရီ ထမနဲ၊ ဧပြီ သင်္ကြန်၊ အောက်တိုဘာ ဆီမီးနဲ့ ကထိန်၊ နိုဝင်ဘာ တောင်ကြီး မီးပုံးပျံ၊ ဒီဇင်ဘာ ခရစ္စမတ် — လတိုင်း မတူတဲ့ ပုံပါ။ ပိတ်ရက်တွေ အကုန် အရင်အတိုင်းပါ။",
  descriptionEn: "No more colour-swapping: January cold, February htamanè, April Thingyan, October oil lamps, November Taunggyi balloons, December Christmas — a different scene every month, holidays exactly as before.",
  changesMy: [
      "ဘာကြောင့် ဖြစ်ရတာလဲ — အရင်ဗားရှင်းက ပြက္ခဒိန်နောက်ခံမှာ အရောင်ပဲ လဲပေးထားတာမို့ ရာသီအလိုက် အလှအပ မပါခဲ့ပါ။ လတိုင်းအတွက် သီးသန့် အကြောင်းအရာ သေချာရှာဖွေပြီး ပုံဆွဲ၊ အရင်စမ်းပြပြီးမှ အတည်ပြုချက်အတိုင်း ထည့်ထားတာ ဖြစ်ပါသည်။",
      "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — လပေါင်း ၁၂ လလုံး ကိုယ်ပိုင် ရေဆေးနောက်ခံ ရှိပါသည်။ ဇန်နဝါရီ လည်ပင်းစည်းနဲ့ လက်ဖက်ရည်၊ ဖေဖော်ဝါရီ ထမနဲ၊ မတ် အပူနဲ့ ယပ်တောင်၊ ဧပြီ သင်္ကြန်ရေ၊ မေ ညောင်ရေသွန်း၊ ဇွန် မိုးနဲ့ ကျောင်း၊ ဇူလိုင် ဝါဆို ဖယောင်းတိုင်၊ ဩဂုတ် လှေနဲ့ ကြာပန်းမိုး၊ စက်တင်ဘာ အင်းလေးလှေ၊ အောက်တိုဘာ ဆီမီးနဲ့ ကထိန်၊ နိုဝင်ဘာ တောင်ကြီး မီးပုံးပျံ၊ ဒီဇင်ဘာ အနီ-အဖြူ ခရစ္စမတ် — လာဘ်ကောင်အဖွဲ့ကလည်း လအလိုက် ဝတ်စားပြီး အကွက်လွတ်နေရာမှာ ထိုင်နေပါသည်။ ရုံးပိတ်ရက် အနီတန်း၊ ဥပုသ်၊ ရက်ရာဇာ၊ နဂါးခေါင်း၊ ဈေးနေ့၊ မြန်မာရက်၊ ငွေပမာဏ၊ အစီအစဉ်တွေ၊ ဒီနေ့နဲ့ ရွေးထားတဲ့ရက်၊ အကွက်အရွယ် အားလုံး နဂိုအတိုင်း လုံးဝ မပြောင်းပါ။ ပုံတွေက အကွက်တွေရဲ့ နောက်မှာပဲ ရှိလို့ ကိန်းဂဏန်းတစ်ခုမှ မဖုံးပါ။ စာရင်းပြက္ခဒိန်နဲ့ အစီအစဉ်ပြက္ခဒိန် နှစ်ခုလုံး အတူတူ၊ အမှောင်ပုံစံမှာလည်း ညဘက်ပုံအဖြစ် မြင်ရပါသည်။ ပုံကြီးတွေ မပါပါ — လတစ်လစာ ပုံက ၁၀၀ KB အောက်သာ ရှိပြီး အဲဒီလကို ဖွင့်မှသာ ခေါ်ယူပါသည်။",
      "စမ်းသပ်စစ်ဆေးမှု ရလဒ် — လပေါင်း ၁၂ လလုံး ပုံထုတ်စစ်တာ၊ အစီအစဉ်ပြက္ခဒိန်၊ အမှောင်ပုံစံ၊ မျက်နှာပြင်ကြီး၊ အကွက်လွတ် လုံးဝမရှိတဲ့လနဲ့ ရက်သတ္တပတ်မြင်ကွင်း၊ အရွယ်အစား မပြောင်းတာ၊ ပိတ်ရက်-ဥပုသ်-ဈေးနေ့ အမှတ်တွေ အရင်အတိုင်း ရှိနေတာ၊ Bar တွေ မြဲပြီး ဘေးတိုက် Scroll မရှိတာ စမ်းသပ်ချက်အသစ်တွေ၊ စမ်းသပ်ချက်အားလုံး၊ build ပါ စစ်ဆေးထားပါသည်။ ဖုန်းအစစ်မှာ ထပ်စစ်ဖို့ လိုပါသေးသည်။",
    ],
  changesEn: [
      "Root cause — the previous version only swapped the colour behind the calendar, so no month had any real seasonal beauty. Each month was researched on its own, drawn, shown as a demo first, and only then put in exactly as approved.",
      "How it was fixed — all twelve months carry their own watercolour shading: January scarves and tea, February htamanè, March heat and fans, April Thingyan water, May banyan watering, June rain and school, July Waso candles, August boat and lotus rain, September the Inle boat, October oil lamps and Kathina, November Taunggyi balloons, December red-and-white Christmas — and the luck-creature group dresses for the month and sits in the month's empty cells. The holiday red bar, the Sabbath dot, yat-yaza, the naga arrow, the market pill, Myanmar dates, money amounts, planner entries, today, the chosen day and every cell size are exactly original, nothing changed. The pictures sit behind the grid, so no number is ever covered. Both the calendar summary and the Planner calendar match, dark mode shows an evening version, and there are no heavy pictures: one month of art is under 100 KB and loads only when that month is opened.",
      "Verification — renders of all twelve months, the Planner calendar, dark mode, a big screen, a month with no empty cell at all and the week view, identical geometry, holiday, Sabbath and market marks present exactly as before, the bars pinned and no sideways scroll, alongside new tests, the full test suite and the build. A real-phone check is still needed.",
    ],
  changesTh: [],
  changesZh: [],
};
