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

export const CURRENT_APP_VERSION = 'v7.7.3';
export const CURRENT_BUILD_NUMBER = 417;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.7.3',
  buildNumber: 417,
  releaseDate: '2026-12-14',
  releaseTime: '12:00 PM (MMT)',
  titleMy: "မျက်နှာပြင်ကြီးများအတွက် ကော်လံခွဲ အပြင်အဆင်",
  titleEn: "Big-screen column layout for tablet and computer",
  tag: 'feature',
  tagLabelMy: 'Feature အသစ်',
  tagLabelEn: 'New Feature',
  descriptionMy: "Computer တွင် ကော်လံ ၃ ခု ခွဲပြထားပါပြီ — မီနူး၊ အဓိကအကြောင်းအရာနှင့် ပြက္ခဒိန်/အကျဉ်းချုပ်များ နေရာတကျ ပါဝင်ပြီး၊ Tablet တွင် ဘယ်ဘက်မီနူးနှင့် အဓိကအကြောင်းအရာ ဘေးချင်းယှဉ် ပြထားပါတယ်။ ဖုန်းအပြင်အဆင်ကို လုံးဝ မပြောင်းထားပါ။",
  descriptionEn: "Computer now shows 3 columns — menu, main content and calendar/summaries each in their place; tablet keeps the left menu beside the main content. The phone layout is completely unchanged.",
  changesMy: [
    "ဘာကြောင့် ဖြစ်ရတာလဲ — Tablet နှင့် Computer မျက်နှာပြင်ကြီးများတွင် အကြောင်းအရာများ အကျယ်တစ်လျှောက် ဆန့်ထွက်နေပြီး ဖတ်ရခက်ခဲ့ပါတယ် — ဖုန်းပုံစံအတိုင်းပဲ ကျယ်သွားခြင်းသာ ဖြစ်ခဲ့ပါတယ်။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — Computer တွင် ကော်လံ ၃ ခု ခွဲပြထားပါပြီ — ဘယ်ဘက်တွင် မီနူး၊ အလယ်တွင် အဓိကအကြောင်းအရာ၊ ညာဘက်တွင် ပြက္ခဒိန်နှင့် အကျဉ်းချုပ်များ ပါဝင်ပြီး၊ Tablet တွင် ဘယ်ဘက်မီနူးနှင့် အဓိကအကြောင်းအရာ ဘေးချင်းယှဉ် ပြထားပါတယ်။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — Computer မျက်နှာပြင် ကျဉ်းသော အကျယ်တွင် အလယ်ကော်လံကို ဖတ်ရလွယ်သော ကော်လံတစ်ခုတည်းအဖြစ် ထားပြီး၊ ညာဘက်ကော်လံထဲက ပြက္ခဒိန် ခလုတ်များလည်း အပြည့်အစုံ မြင်ရပါမယ်။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — ဖုန်းမျက်နှာပြင် (၇၆၈px အောက်) ကို လုံးဝ မပြောင်းထားပါ — အရင်အတိုင်း အတိအကျ ဖြစ်ပါတယ်။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — ညာဘက်ကော်လံတွင် မြင်ကွင်းအလိုက် အကျဉ်းချုပ်များ (ယခုလ၊ အကြွေး၊ ပိုက်ဆံအိတ် စသည်) ပြထားပြီး၊ ဆက်တင်မျက်နှာပြင်များကို ဖတ်ရလွယ်သော အကျယ်တွင် ထားပါပြီ။",
    "စမ်းသပ်စစ်ဆေးမှု ရလဒ် — အကျယ် လေးမျိုး (390/768/1024/1440) နှင့် ဘာသာစကား နှစ်မျိုးတွင် စစ်ဆေးမှုများနှင့် စမ်းသပ်မှု အစုံအလင် အောင်မြင်ထားပါတယ် — တကယ့် Tablet/Computer ပေါ်မှာ တိုက်ရိုက် စစ်ဆေးရန် ကျန်နေပါသေးတယ်။",
  ],
  changesEn: [
    "Root cause — On tablet and computer screens everything stretched full width and was hard to read — the phone layout simply got wider.",
    "How it was fixed — Computer now shows 3 columns — menu on the left, main content in the centre, calendar and summaries on the right; tablet keeps the left menu beside the main content.",
    "How it was fixed — At narrower computer widths the centre stays one readable column instead of squeezing cards side by side, and the calendar switches fit fully inside the right column.",
    "How it was fixed — The phone layout (under 768px) is completely unchanged — exactly as before.",
    "How it was fixed — The right column shows a summary for each view (this month, debts, wallets and so on), and settings screens stay at a readable width.",
    "Verification — Checks across four widths (390/768/1024/1440) and two languages plus the full test suite pass — a direct check on a real tablet/computer is still owed.",
  ],
  changesTh: [],
  changesZh: [],
};
