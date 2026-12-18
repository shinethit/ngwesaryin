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

export const CURRENT_APP_VERSION = 'v7.7.56';
export const CURRENT_BUILD_NUMBER = 465;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.7.56',
  buildNumber: 465,
  releaseDate: '2026-12-18',
  releaseTime: '6:00 PM (MMT)',
  titleMy: "အစီအစဉ် Pop-up အပြည့်အစုံ",
  titleEn: "Full Planner popup",
  tag: 'fix',
  tagLabelMy: 'ပြင်ဆင်ချက်',
  tagLabelEn: 'Fix',
  descriptionMy: "အစီအစဉ် Pop-up ထဲမှာ ထည့်၊ ပြင်၊ အမှတ်ခြစ်၊ မှတ်စုပြောင်း၊ ဖျက်နဲ့ ကျော်လွန်/ဒီနေ့/လာမည့်/ပြီးစီး အားလုံး ပါပါပြီ။",
  descriptionEn: "The Planner popup now has add, edit, tick, move to journal, delete, and overdue/today/upcoming/done — everything.",
  changesMy: [
    "ဘာကြောင့် ဖြစ်ရတာလဲ — Dashboard အစီအစဉ် Pop-up ထဲမှာ ဖျက်တာ၊ မှတ်စုအဖြစ် ပြောင်းတာနဲ့ တခြားနေ့ အစီအစဉ်တွေ မပါသေးလို့ စာမျက်နှာကြီးဆီ သွားနေရတာပါ။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — အစီအစဉ် Pop-up ထဲမှာ ထည့်၊ ပြင်၊ ပြီးကြောင်း အမှတ်ခြစ်/ပြန်ဖြုတ်၊ မှတ်စုပြောင်း၊ အတည်ပြုပြီး ဖျက် အားလုံး ပါလာပြီး Drop Down ဖြင့် ဤနေ့ သို့မဟုတ် ကျော်လွန်/ဒီနေ့/လာမည့်ရက်များ/ပြီးစီး အစီအစဉ်အားလုံး ကြည့်နိုင်ပါတယ်။ မပြီးသေး အရေအတွက်နဲ့ အချက်အလက်လည်း ပါပြီး PIN လော့ခ်နဲ့ နေ့စဉ်မှတ်စု အဖွင့်/အပိတ် မပြောင်းပါ။",
    "စမ်းသပ်စစ်ဆေးမှု ရလဒ် — ဖုန်းနဲ့ Desktop အရွယ်တွေမှာ လုပ်ဆောင်ချက် တစ်ခုချင်းစီ နှိပ်စမ်းပြီး သိမ်းထားသော အချက်အလက် ပြန်ဖတ်စစ်၊ မှတ်စု Pop-up၊ PIN လော့ခ်၊ ပိတ်ထားချိန်၊ Planner အပြည့်အစုံနဲ့ view အားလုံး စမ်းသပ်စစ်ဆေးထားပါသည်။ မှတ်စု၊ အစီအစဉ်၊ မှတ်တမ်းများ မပြောင်းပါ။",
  ],
  changesEn: [
    "Root cause — tapping Planner opened the popup, but delete, move-to-journal and other days' plans were still only on the big page.",
    "How it was fixed — tapping Planner now gives everything in the popup: add, edit, tick/untick done, move to journal, delete with confirmation, and a dropdown for this day or all plans grouped overdue/today/upcoming/done, plus the open count and info. The PIN lock and Daily Notes on/off choice are unchanged.",
    "Verification — every action was tapped through at phone and Desktop sizes with its saved data read back, plus the notes popup, PIN lock, turned-off state, the full Planner and every view. Notes, plans and records are unchanged.",
  ],
  changesTh: [],
  changesZh: [],
};
