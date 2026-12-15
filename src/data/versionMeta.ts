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

export const CURRENT_APP_VERSION = 'v7.7.14';
export const CURRENT_BUILD_NUMBER = 423;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.7.14',
  buildNumber: 423,
  releaseDate: '2026-12-15',
  releaseTime: '6:00 PM (MMT)',
  titleMy: "အင်တာနက်မရှိဘဲ ဖွင့်နိုင်မှုနှင့် ဆာဗာချိတ်မရချိန် အသိပေးချက်",
  titleEn: "Opens offline and a clear notice when the server is unreachable",
  tag: 'fix',
  tagLabelMy: 'ပြင်ဆင်ချက်',
  tagLabelEn: 'Fix',
  descriptionMy: "App ဖိုင်များ ကြိုသိမ်းမှုက ဖိုင်တစ်ခုပျက်ကွက်လျှင်လည်း မပျက်တော့ဘဲ စတင်ချိန်တွင် စက်ထဲက ဒေတာဖြင့် တန်းပေါ်လာကာ ဆာဗာချိတ်မရချိန် ရှင်းလင်းသော အသိပေးစာတန်းနှင့် အခြားလိပ်စာ လင့်ခ် ပေါ်လာပါတယ်။",
  descriptionEn: "Pre-caching survives one failed file, startup renders on-device data immediately, and an unreachable server shows a clear notice with a link to the other app address.",
  changesMy: [
    "ဘာကြောင့် ဖြစ်ရတာလဲ — အင်တာနက် မရှိချိန် သို့မဟုတ် ဆာဗာနဲ့ ချိတ်မရချိန်တွင် App မပွင့်ခဲ့ပါ။ App ဖိုင်များ ကြိုသိမ်းရာတွင် ဖိုင်တစ်ခု ပျက်ကွက်/ကြာမြင့်လျှင် သိမ်းဆည်းမှုတစ်ခုလုံး ပျက်ပြီး offline ပုံစံ မရှိတော့ဘဲ၊ စတင်ချိန်တွင်လည်း ကွန်ရက်ကို စောင့်နေရသဖြင့် စက်ထဲက ဒေတာ ရှိပါလျက် မျက်နှာပြင် မပေါ်ခဲ့ပါ။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — App ဖိုင်များကို တစ်ခုချင်းစီ အချိန်ကန့်သတ်ချက်ဖြင့် ကြိုသိမ်းတော့ပြီး ဖိုင်တစ်ခု ပျက်ကွက်လျှင်လည်း offline ပုံစံ ဆက်ရှိနေကာ ပျက်ကွက်သောဖိုင်ကို နောက်တစ်ကြိမ် အင်တာနက်ရချိန် အလိုအလျောက် ဖြည့်ပါမည်။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — App ဖွင့်လိုက်သည်နှင့် စက်ထဲက ဒေတာဖြင့် ပင်မမျက်နှာပြင် တန်းပေါ်လာပြီး အကောင့်/ဆာဗာ စစ်ဆေးမှုက နောက်ကွယ်မှာ ဆက်လုပ်ကာ ရလာလျှင် အလိုအလျောက် မွမ်းမံပါမည် — ကွန်ရက်ကို စောင့်နေစရာ မလိုတော့ပါ။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — ဆာဗာနဲ့ ချိတ်မရချိန်တွင် ရှင်းလင်းသော အသိပေးစာတန်း ပေါ်လာပြီး စက်ထဲက ဒေတာဖြင့် ဆက်သုံးနိုင်ကာ မှတ်တမ်းအသစ်များလည်း သိမ်းထားပြီး ချိတ်မိလျှင် အလိုအလျောက် Sync လုပ်ပါမည်။ အခြားလိပ်စာဖြင့် ဖွင့်ရန် လင့်ခ်လည်း ပါပါတယ်။",
    "စမ်းသပ်စစ်ဆေးမှု ရလဒ် — အင်တာနက် လုံးဝပိတ်ထားချိန် ပြန်ဖွင့်ခြင်း၊ ဆာဗာ ချိတ်မရချိန် ဖွင့်ခြင်း၊ ဖိုင်တစ်ခု ပျက်ကွက်ချိန် ကြိုသိမ်းခြင်းတို့ကို အလိုအလျောက် စမ်းသပ်မှုများနှင့် မျက်နှာပြင် စစ်ဆေးမှုများဖြင့် စစ်ထားပါတယ် — ဖုန်းပေါ်မှာ တိုက်ရိုက် စစ်ဆေးရန် ကျန်နေပါသေးတယ်။",
  ],
  changesEn: [
    "Root cause — The app would not open offline or when the server could not be reached. Pre-caching the app files was all-or-nothing, so one failed or hanging file destroyed the whole offline copy, and startup waited on the network even though your data was already on the device.",
    "How it was fixed — App files are now pre-cached one by one with time limits; one failed file no longer breaks offline mode, and the missing file is filled in automatically the next time you are online.",
    "How it was fixed — The app now opens straight onto your on-device data; account and server checks continue in the background and update the screen when they arrive — no more waiting on the network to start.",
    "How it was fixed — When the server cannot be reached, a clear notice appears: you can keep using and adding records on this device, they sync automatically once connected, and a link to the other app address is included.",
    "Verification — Reopening with the network fully off, opening while the server is unreachable, and pre-caching with one file failing were checked with automated tests and screen checks — a direct check on a phone is still owed.",
  ],
  changesTh: [],
  changesZh: [],
};
