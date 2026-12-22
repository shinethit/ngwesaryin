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

export const CURRENT_APP_VERSION = 'v7.8.0';
export const CURRENT_BUILD_NUMBER = 509;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.8.0',
  buildNumber: 509,
  releaseDate: '2026-12-22',
  releaseTime: '5:40 PM (MMT)',
  titleMy: "Menu မှာ မလိုတဲ့ Scrollbar မပေါ်တော့ပါ",
  titleEn: "No more needless scrollbar on menus",
  tag: 'fix',
  tagLabelMy: 'ပြင်ဆင်ချက်',
  tagLabelEn: 'Fix',
  descriptionMy: "+ Menu မှာ အချက်အားလုံး မြင်နေရပေမယ့် ဘေးမှာ Scrollbar ပေါ်နေတာကို ဖယ်ပေးထားပါတယ်။",
  descriptionEn: "The + menu no longer shows a scrollbar when every item is already visible.",
  changesMy: [
      "ဘာကြောင့် ဖြစ်ရတာလဲ — ပြီးခဲ့တဲ့ Version မှာ Menu တွေကို မျက်နှာပြင်အတွင်း အပြည့်ဝင်အောင် အမြင့်ကန့်သတ်ချက် တပ်ပေးခဲ့ရာမှာ အချက်အားလုံး ဆန့်ဝင်နေတဲ့ Menu ကိုပါ အမြင့် အတိအကျ ကန့်သတ်မိပြီး ဘောင်အထူကြောင့် ၂ ပစ်ဇယ် လိုသွားလို့ Windows မှာ မလိုတဲ့ Scrollbar ပေါ်လာခဲ့ပါတယ်။ ထပ်ထည့်ဖို့ အစီအစဉ် မရှိပါ၊ အဲဒီ Scrollbar က အမှားပါ။",
      "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — Menu နဲ့ Dropdown အားလုံး (Hero +၊ ကာလ ရွေးချယ်မှု၊ ပိုက်ဆံအိတ် ရွေးချယ်မှု၊ Logo ရွေးချယ်မှု၊ Sync အသေးစိတ်) မှာ အချက်အားလုံး ဆန့်ဝင်ရင် အမြင့်ကန့်သတ်ချက်ရော Scroll ရော လုံးဝ မတပ်တော့ပါ။ မျက်နှာပြင် တကယ်တိုလို့ မဆန့်မှသာ Menu အတွင်း Scroll လုပ်ရပြီး အဲဒီအခါမှာလည်း Scrollbar တန်းကို ဖျောက်ထားပါတယ်။",
      "စမ်းသပ်စစ်ဆေးမှု ရလဒ် — Menu ဖွင့်ထားတဲ့ ပုံစံကို မျက်နှာပြင် အကျယ် အမျိုးမျိုးမှာ တိုင်းတာစစ်ပြီး Scrollbar မပေါ်တော့တာ၊ မျက်နှာပြင်တိုတဲ့အခါ နောက်ဆုံးအချက်ထိ Scroll ရောက်တာ၊ အချက်တိုင်းကို နှိပ်စမ်းတာနဲ့ စမ်းသပ်ချက်အားလုံး၊ build ကို စစ်ဆေးထားပါသည်။ ဖုန်းအစစ်မှာ ထပ်စစ်ဖို့ လိုပါသေးသည်။",
    ],
  changesEn: [
      "Root cause — in the previous version every menu was height-capped to stay inside the screen, but the cap was applied even when the whole menu already fit. The 1px borders left the box 2px short, so Windows drew a needless scrollbar beside the fully-visible + menu. Nothing extra was planned for that space; the scrollbar was a bug.",
      "How it was fixed — every menu and dropdown (Hero +, period picker, wallet picker, logo picker, sync details) now gets no height cap and no scrolling at all when all its items fit. Only when the screen is genuinely too short does the menu scroll inside itself, and even then the scrollbar track is hidden.",
      "Verification — the open menu was measured at several screen widths: no scrollbar when it fits, the last item still reachable by scrolling on a short screen, every item tapped, alongside the full test suite and the build. A real-phone check is still needed.",
    ],
  changesTh: [],
  changesZh: [],
};
