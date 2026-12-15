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

export const CURRENT_APP_VERSION = 'v7.7.18';
export const CURRENT_BUILD_NUMBER = 427;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.7.18',
  buildNumber: 427,
  releaseDate: '2026-12-15',
  releaseTime: '6:00 PM (MMT)',
  titleMy: "Settings အသစ်၊ Swipe နှင့် Safe to Spend",
  titleEn: "New Settings, swipe navigation and Safe to Spend",
  tag: 'fix',
  tagLabelMy: 'ပြင်ဆင်ချက်',
  tagLabelEn: 'Fix',
  descriptionMy: "Settings ကို အုပ်စု ၅ ခု ပြန်ဖွဲ့ပြီး swipe navigation၊ အကောင့်သစ်အတွက် tutorial dialog နှင့် Flow ပုံစံ Safe to Spend၊ budget သတိပေးချက်၊ demo data၊ theme များ ထည့်ထားပါတယ်။",
  descriptionEn: "Settings regrouped into five tabs, plus swipe navigation, a new-account tutorial dialog, and Flow-style Safe to Spend, budget warnings, demo data, and themes.",
  changesMy: [
    "Settings tab ၅ ခု — အထွေထွေ / အသိပေးချက် / ငွေကြေး / လုံခြုံရေး / အဆင့်မြင့်။ မလိုအပ်တာတွေ ဖယ်ထားပြီး လုပ်ဆောင်ချက် မပျောက်ပါဘူး။",
    "Main menu များကြား ဘယ်/ညာ slide လုပ်ပြီး သွားလို့ရပါတယ်။",
    "Getting Started ကတ် အသေ ဖယ်ပြီး အကောင့်သစ်ကိုသာ တစ်ဆင့်ချင်း tutorial dialog ပြပါတယ်၊ ပြီးရင် ထပ်မပေါ်ဘဲ Settings ကနေ ပြန်ခေါ်လို့ရပါတယ်။",
    "Home ထိပ်မှာ Safe to Spend — ဒီနေ့ သုံးလို့ရတဲ့ ပမာဏ ဂဏန်းကြီး တစ်လုံး။",
    "Budget 80% မှာ သတိပေး၊ 100% မှာ အနီပြပါတယ်။ Demo data နှင့် အရောင် theme ရွေးချယ်မှုလည်း ပါပါတယ်။",
  ],
  changesEn: [
    "Five Settings tabs — General / Notifications / Money / Security / Advanced. Clutter removed, no feature lost.",
    "Swipe left/right between the main menus.",
    "The fixed Getting Started card is gone; new accounts get a step-by-step tutorial dialog that does not reappear, and can be replayed from Settings.",
    "Safe to Spend at the top of Home — one big number for what you can spend today.",
    "Budget warnings at 80% and 100%, plus demo data and colour themes.",
  ],
  changesTh: [],
  changesZh: [],
};
