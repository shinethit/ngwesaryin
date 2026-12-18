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

export const CURRENT_APP_VERSION = 'v7.7.53';
export const CURRENT_BUILD_NUMBER = 462;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.7.53',
  buildNumber: 462,
  releaseDate: '2026-12-18',
  releaseTime: '3:30 PM (MMT)',
  titleMy: "နေ့စဉ်မှတ်စု ကတ်မှာ အစီအစဉ် (Planner)",
  titleEn: "Planner on the Daily Notes card",
  tag: 'feature',
  tagLabelMy: 'Feature အသစ်',
  tagLabelEn: 'New Feature',
  descriptionMy: "Dashboard က နေ့စဉ်မှတ်စု ကတ်ခေါင်းစဉ်မှာ ‘မှတ်စု | အစီအစဉ်’ ပါလာပြီး အစီအစဉ် ကို နှိပ်လိုက်တာနဲ့ Planner တိုက်ရိုက် ပွင့်ပါတယ်။",
  descriptionEn: "The Dashboard Daily Notes card header now has Notes | Planner tabs; tapping Planner opens it directly.",
  changesMy: [
    "ဘာကြောင့် ဖြစ်ရတာလဲ — Dashboard က နေ့စဉ်မှတ်စု ကတ်မှာ အစီအစဉ် (Planner) ဆီ သွားစရာ မရှိခဲ့ဘဲ အဲဒီနေ့ အစီအစဉ် မရှိရင် Planner ရှိမှန်းတောင် မသိနိုင်ခဲ့ပါ။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — ကတ်ခေါင်းစဉ် တစ်တန်းတည်းမှာ ‘မှတ်စု | အစီအစဉ်’ ထည့်ထားပြီး အစီအစဉ် ကို နှိပ်လိုက်တာနဲ့ Planner တိုက်ရိုက် ပွင့်ပါတယ်။ PIN လော့ခ်နဲ့ နေ့စဉ်မှတ်စု အဖွင့်/အပိတ် မပြောင်းပါ။",
    "စမ်းသပ်စစ်ဆေးမှု ရလဒ် — ဖုန်းနဲ့ Desktop အရွယ်တွေမှာ ကတ်ကနေ အစီအစဉ်/မှတ်စု နှိပ်ဝင်တာ၊ PIN လော့ခ်၊ ပိတ်ထားချိန်နဲ့ view အားလုံး စမ်းသပ်စစ်ဆေးထားပါသည်။ မှတ်စု၊ အစီအစဉ်၊ မှတ်တမ်းများ မပြောင်းပါ။",
  ],
  changesEn: [
    "Root cause — the Dashboard Daily Notes card had no way into the Planner, and with no plan that day nothing even showed the Planner exists.",
    "How it was fixed — the card header row now carries Notes | Planner tabs, and tapping Planner opens the Planner directly. The PIN lock and the Daily Notes on/off choice are unchanged.",
    "Verification — tapping through from the card to Planner and Notes, the PIN lock, the turned-off state and every view were tested at phone and Desktop sizes. Notes, plans and records are unchanged.",
  ],
  changesTh: [],
  changesZh: [],
};
