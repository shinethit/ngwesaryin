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

export const CURRENT_APP_VERSION = 'v7.7.84';
export const CURRENT_BUILD_NUMBER = 493;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.7.84',
  buildNumber: 493,
  releaseDate: '2026-12-20',
  releaseTime: '9:30 PM (MMT)',
  titleMy: "ပြက္ခဒိန် နောက်ခံအရောင် အခု ရှင်းရှင်းလင်းလင်း မြင်ရပါပြီ",
  titleEn: "The calendar background colour is now clearly visible",
  tag: 'fix',
  tagLabelMy: 'ပြင်ဆင်ချက်',
  tagLabelEn: 'Fix',
  descriptionMy: "အရင်က ဖျော့လွန်းလို့ မမြင်ရတဲ့ လအလိုက် နောက်ခံအရောင်ကို အခု တစ်ချက်ကြည့်တာနဲ့ မြင်ရအောင် လုပ်ထားပါသည်။ အကွက်တွေ ရှင်းနေဆဲ၊ လာဘ်ကောင် တစ်ကောင်တည်းပါ။",
  descriptionEn: "The month colour behind the calendar was too pale to see. Now it reads at a glance, with the cells still clean and one mascot only.",
  changesMy: [
      "ဘာကြောင့် ဖြစ်ရတာလဲ — နောက်ခံအရောင်က အဖြူနီးပါး ဖျော့နေတဲ့ အရောင်ကို အကွက်တွေရဲ့ အဖြူလွှာက ထပ်ဖုံးထားလို့ ဖုန်းမှာ အဖြူနဲ့ ခွဲမရအောင် ဖြစ်နေပါသည်။ တွက်ချက်ကြည့်တော့ ဖေဖော်ဝါရီအကွက်က အဖြူစင်စင်နဲ့ ကွာခြားချက် မရှိသလောက် ဖြစ်နေခဲ့ပါသည်။",
      "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — လတိုင်းအတွက် တကယ့်ရာသီအရောင် ထင်ထင်ရှားရှား ထည့်ပြီး အကွက်အဖြူလွှာကို ပါးအောင် လုပ်လိုက်ပါသည်။ ဒီဇင်ဘာ မြစိမ်း၊ ဖေဖော်ဝါရီ ပန်းရောင်၊ သင်္ကြန် ရေပြာ၊ ဇူလိုင် မိုးပြာရင့် — ရက်သတ္တပတ်တန်းလည်း အရောင်အတူတူ ဝတ်ပါသည်။ သာမန်အကွက်တွေ ပုံမရှိဘဲ ရှင်းနေဆဲ၊ ထောင့်မှာ လာဘ်ကောင် တစ်ကောင်တည်း၊ နေ့ထူးမှာ အမှတ်အသေးလေးသာ ရှိပါသည်။ ဝင်ငွေ အစိမ်း၊ ထွက်ငွေ အနီ အကွက်တွေမှာ ကိုယ်ပိုင်အနားသတ်လေး ထည့်ထားလို့ ရာသီအရောင်နဲ့ မရောပါ။ ဒီနေ့၊ ရွေးထားတဲ့ရက်၊ ဥပုသ်၊ ရုံးပိတ်ရက် အနီတန်း၊ ဈေးနေ့၊ မြန်မာရက်၊ အကွက်အရွယ် အားလုံး အရင်အတိုင်းပါ။ အမှောင်ပုံစံမှာလည်း အမည်းမဟုတ်ဘဲ ရာသီအရောင်ရင့် မြင်ရပါသည်။ စာရင်းပြက္ခဒိန်နဲ့ အစီအစဉ်ပြက္ခဒိန် နှစ်ခုလုံး အတူတူပါ။",
      "စမ်းသပ်စစ်ဆေးမှု ရလဒ် — လပေါင်း ၁၂ လလုံး အကွက်ပေါ် တကယ်ကျတဲ့ အရောင်ကို တွက်ချက်ပြီး အဖျော့ဆုံးနေရာမှာတောင် ရှင်းရှင်းမြင်ရတာ၊ ရက်ကိန်းဂဏန်း ဖတ်ရလွယ်မှု အမှောင်ပုံစံအပါ၊ ပုံထုတ်စစ်တာမှာ နောက်ခံ တစ်ခု၊ လာဘ်ကောင် တစ်ကောင်၊ အကွက်ထဲပုံ မရှိ၊ အရွယ်အစား မပြောင်း၊ Bar တွေ မြဲ၊ ဘေးတိုက် Scroll မရှိတာ စမ်းသပ်ချက်အသစ်တွေ၊ စမ်းသပ်ချက်အားလုံး၊ build ပါ စစ်ဆေးထားပါသည်။ ဖုန်းအစစ်မှာ ထပ်စစ်ဖို့ လိုပါသေးသည်။",
    ],
  changesEn: [
      "Root cause — the background tint was a near-white pastel, and the white veil of the cells covered it again, so on a phone it could not be told from white. Computed, a February cell sat within a few RGB units of pure white.",
      "How it was fixed — every month now carries a real, saturated seasonal colour behind the grid and the cell veil is thinner, so the shading reads at a glance: Christmas emerald, Valentine rose, Thingyan water blue-teal, deeper July rain blue, and the weekday band wears the same colour. Ordinary cells stay completely clean, exactly one mascot sits in the corner, and real special days keep only their small mark. Income-green and expense-red days gain a coloured hairline of their own so they never blend into the season. Today, the chosen day, the Sabbath dot, the holiday red bar, the market pill, the Myanmar date and every cell size are exactly as before, dark mode shows a deep seasonal tint instead of black, and both the calendar summary and the Planner calendar match.",
      "Verification — new tests compute the colour a phone really paints for all twelve months (clearly visible even at the palest point, the date number above 7:1 in light mode and above 9:1 in dark), and renders cover one background, one mascot, zero per-cell art, identical geometry, the bars pinned and no sideways scroll, alongside the full test suite and build. A real-phone check is still needed.",
    ],
  changesTh: [],
  changesZh: [],
};
