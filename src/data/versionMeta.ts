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

export const CURRENT_APP_VERSION = 'v7.7.55';
export const CURRENT_BUILD_NUMBER = 464;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.7.55',
  buildNumber: 464,
  releaseDate: '2026-12-18',
  releaseTime: '5:00 PM (MMT)',
  titleMy: "အစီအစဉ် Pop-up",
  titleEn: "Planner popup",
  tag: 'fix',
  tagLabelMy: 'ပြင်ဆင်ချက်',
  tagLabelEn: 'Fix',
  descriptionMy: "Dashboard ကတ်က အစီအစဉ် ကို နှိပ်ရင် မှတ်စုနဲ့ ပုံစံတူ Pop-up ပွင့်ပြီး ရွေးထားသောနေ့ အစီအစဉ်တွေ ထည့်၊ ပြင်၊ အမှတ်ခြစ်နိုင်ပါတယ်။",
  descriptionEn: "Tapping Planner on the Dashboard card opens a popup in the same style as notes, to add, edit and tick that day's plans.",
  changesMy: [
    "ဘာကြောင့် ဖြစ်ရတာလဲ — Dashboard ကတ်က အစီအစဉ် ကို နှိပ်ရင် မှတ်စုလိုမျိုး Pop-up မပွင့်ဘဲ Planner စာမျက်နှာကြီးဆီ ရောက်သွားခဲ့တာပါ။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — အစီအစဉ် ကို နှိပ်ရင် မှတ်စုနဲ့ ပုံစံတူ Pop-up ပွင့်ပြီး ရွေးထားသောနေ့ အစီအစဉ်တွေ ကြည့်နိုင်၊ ထည့်နိုင်၊ ပြင်နိုင်၊ ပြီးကြောင်း အမှတ်ခြစ်နိုင်ပါတယ်။ Planner အပြည့်အစုံက နေ့စဉ်မှတ်စု စာမျက်နှာမှာ အတိုင်းပဲ ရှိပြီး PIN လော့ခ်နဲ့ နေ့စဉ်မှတ်စု အဖွင့်/အပိတ် မပြောင်းပါ။",
    "စမ်းသပ်စစ်ဆေးမှု ရလဒ် — ဖုန်းနဲ့ Desktop အရွယ်တွေမှာ Pop-up ပွင့်တာ၊ အစီအစဉ် ထည့်/ပြင်/အမှတ်ခြစ်ပြီး သိမ်းထားတာ၊ မှတ်စု Pop-up၊ PIN လော့ခ်၊ ပိတ်ထားချိန်နဲ့ view အားလုံး စမ်းသပ်စစ်ဆေးထားပါသည်။ မှတ်စု၊ အစီအစဉ်၊ မှတ်တမ်းများ မပြောင်းပါ။",
  ],
  changesEn: [
    "Root cause — tapping Planner on the Dashboard card navigated away to the big Planner page instead of opening a popup like notes.",
    "How it was fixed — tapping Planner now opens a popup in the same style as notes, showing the selected day's plans with add, edit and tick-done. The full Planner stays on the Journal screen, and the PIN lock and Daily Notes on/off choice are unchanged.",
    "Verification — the popup opening, adding/editing/ticking a plan and its saved data, the notes popup, the PIN lock, the turned-off state and every view were tested at phone and Desktop sizes. Notes, plans and records are unchanged.",
  ],
  changesTh: [],
  changesZh: [],
};
