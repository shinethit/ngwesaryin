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

export const CURRENT_APP_VERSION = 'v7.7.0';
export const CURRENT_BUILD_NUMBER = 414;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.7.0',
  buildNumber: 414,
  releaseDate: '2026-12-13',
  releaseTime: '12:00 PM (MMT)',
  titleMy: "Smart Calendar ခလုတ်များနှင့် နေ့စဉ်မှတ်စု (Daily Notes)",
  titleEn: "Smart Calendar toggles and Daily Notes",
  tag: 'feature',
  tagLabelMy: 'Feature အသစ်',
  tagLabelEn: 'New Feature',
  descriptionMy: "Smart Calendar ပေါ်တွင် ခလုတ် သုံးခုဖြင့် ဈေးနေ့၊ မြန်မာရက်စွဲနှင့် လပြည့်/လကွယ်၊ တရားဝင် ရုံးပိတ်ရက်များကို ဖွင့်/ပိတ် ကြည့်နိုင်ပါပြီ။ နေ့စဉ်မှတ်စု (Daily Notes) လည်း အသစ်ပါလာပြီး မူလအားဖြင့် ပိတ်ထားကာ သုံးလိုမှ Settings တွင် ဖွင့်သုံးရပါမည် — မှတ်စုများသည် ကိုယ်တစ်ယောက်တည်းသာ မြင်ရပြီး Shared Wallet အဖွဲ့ဝင်များ မမြင်ရပါ။",
  descriptionEn: "Three toggles on the Smart Calendar now show market days, Myanmar dates with full/new moons, and official public holidays. Daily Notes is also new — off by default, enable it in Settings only if you want it; only you can see your notes and shared-wallet members cannot.",
  changesMy: [
    "ဘာကြောင့် ဖြစ်ရတာလဲ — Smart Calendar တွင် ဝင်ငွေ/ထွက်ငွေသာ မြင်ရပြီး ဈေးနေ့၊ မြန်မာရက်စွဲနှင့် ရုံးပိတ်ရက်များအတွက် သီးခြားပြက္ခဒိန် ဖွင့်ရခဲ့သလို၊ နေ့တိုင်းအဖြစ်အပျက်များကို ရက်စွဲနဲ့တကွ မှတ်ထားစရာနေရာလည်း မရှိခဲ့ပါ။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — ဈေးနေ့ ခလုတ်ဖြင့် ရွှေညောင်၊ ညောင်ရွှေ၊ ဟိုပုံး၊ တောင်ကြီး၊ တောင်နီ ၅ ရက် အလှည့်ကျ ဈေးနေ့များကို ပြက္ခဒိန်ပေါ်တွင် တိုက်ရိုက် မြင်ရပါပြီ — တောင်ကြီးဈေးနေ့ကို ရွှေရောင်ဖြင့် ထင်ရှားစေထားပါတယ်။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — မြန်မာပြက္ခဒိန် ခလုတ်ဖြင့် မြန်မာရက်စွဲ၊ လပြည့်/လကွယ် အမှတ်အသားနှင့် မြန်မာနှစ်/လ ခေါင်းစဉ်ကို မြင်ရပါပြီ။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — ရုံးပိတ်ရက် ခလုတ်ဖြင့် တရားဝင် ကြေညာထားသော ၂၀၂၆ နှင့် ၂၀၂၇ ရုံးပိတ်ရက်များကို အနီရောင်အစက်ဖြင့် မြင်ရပြီး ရက်စွဲကို နှိပ်လျှင် ပိတ်ရက်အမည် ပေါ်လာပါတယ်။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — နေ့စဉ်မှတ်စု (Daily Notes) အသစ် ပါလာပါပြီ — မူလအားဖြင့် ပိတ်ထားပြီး သုံးလိုမှ Settings ထဲရှိ \"နေ့စဉ်မှတ်စု သုံးမည်\" ခလုတ်ကို ဖွင့်သုံးရပါမည်။ ပိတ်ထားချိန်တွင် မှတ်စု ဘာမျှ မပေါ်ပါ။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — ဖွင့်ပြီးလျှင် ပြက္ခဒိန်ရက်စွဲအလိုက် မှတ်စု အများကြီး ရေးနိုင်ပြီး Sidebar ရှိ \"၈ - နေ့စဉ်မှတ်စု\" တွင် အားလုံး ကြည့်ရှာ၍ ရပါပြီ။ မှတ်စုများသည် ကိုယ်တစ်ယောက်တည်းသာ မြင်ရပြီး Shared Wallet အဖွဲ့ဝင်များ မမြင်ရပါ။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — ပိတ်လိုက်လျှင် မှတ်စုများ မပျက်ပါ — ပြန်ဖွင့်လျှင် ပြန်မြင်ရပါမည်။ Guest မှတ်စုများသည် စက်ထဲမှာသာ ရှိပြီး အကောင့်ဝင်ပြီး ပေါင်းထည့်ရန် ရွေးချယ်မှ Cloud မှာ သိမ်းပါမည်။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — Backup (JSON) ဖိုင်ထဲတွင် နေ့စဉ်မှတ်စုများလည်း ပါဝင်ပါပြီ — ဖိုင်ကို သူများ မမြင်အောင် သိမ်းပါ။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — အသုံးပြုသူ လမ်းညွှန်တွင် Smart Calendar ခလုတ် သုံးခု အသုံးပြုပုံနှင့် နေ့စဉ်မှတ်စု ရေးပုံ အပိုင်းအသစ်ကို ထည့်သွင်းထားပါပြီ။",
    "စမ်းသပ်စစ်ဆေးမှု ရလဒ် — ပြက္ခဒိန်အချက်အလက်၊ မှတ်စုကိုယ်ပိုင်လုံခြုံမှုနှင့် ပိတ်ထားချိန် မှတ်စု မပေါ်ခြင်းတို့ကို စမ်းသပ်မှု အစုံအလင်ဖြင့် စစ်ဆေးထားပါတယ် — ဖုန်းပေါ်မှာ တိုက်ရိုက် စစ်ဆေးရန် ကျန်နေပါသေးတယ်။",
  ],
  changesEn: [
    "Root cause — The Smart Calendar showed only income and expenses, so market days, Myanmar dates and public holidays meant opening a separate calendar, and there was nowhere to keep dated daily notes.",
    "How it was fixed — The Market day toggle shows the 5-day rotation (Shwe Nyaung, Nyaung Shwe, Hopone, Taunggyi, Taung Ni) right on the calendar — Taunggyi market day is highlighted in gold.",
    "How it was fixed — The Myanmar calendar toggle shows the Myanmar date, full/new moon markers, and the Myanmar year/month heading.",
    "How it was fixed — The Public holidays toggle marks the officially announced 2026 and 2027 public holidays with a rose dot — tap a date to see the holiday name.",
    "How it was fixed — Daily Notes is new — it is off by default; turn on \"Use Daily Notes\" in Settings only if you want it. While off, no notes appear anywhere.",
    "How it was fixed — Once enabled, write several notes per calendar date and see or search them all under \"8 - Daily Notes\" in the Sidebar. Only you can see your notes; shared-wallet members cannot.",
    "How it was fixed — Turning Daily Notes off keeps every note — turn it back on to see them again. Guest notes stay on this device until you sign in and choose to merge them into the cloud.",
    "How it was fixed — Backup (JSON) files now also contain your Daily Notes — keep the file private.",
    "How it was fixed — The User Guide now explains the three Smart Calendar toggles and adds a Writing Daily Notes topic.",
    "Verification — Calendar data, note privacy, and the off-by-default behaviour are covered by the full test suite — a direct check on a phone is still owed.",
  ],
  changesTh: [],
  changesZh: [],
};
