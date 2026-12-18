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

export const CURRENT_APP_VERSION = 'v7.7.57';
export const CURRENT_BUILD_NUMBER = 466;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.7.57',
  buildNumber: 466,
  releaseDate: '2026-12-18',
  releaseTime: '6:00 PM (MMT)',
  titleMy: "အစီအစဉ် ထပ်လုပ်၊ သတိပေး၊ အရေးကြီးမှု",
  titleEn: "Planner repeat, reminder, priority",
  tag: 'fix',
  tagLabelMy: 'ပြင်ဆင်ချက်',
  tagLabelEn: 'Fix',
  descriptionMy: "အစီအစဉ်မှာ အရေးကြီးမှု၊ နေ့တိုင်း/အပတ်တိုင်း/လတိုင်း/နှစ်တိုင်း ထပ်လုပ်တာနဲ့ သတိပေးချိန် ပါပါပြီ။",
  descriptionEn: "Plans now have priority, daily/weekly/monthly/yearly repeat and a reminder time.",
  changesMy: [
    "ဘာကြောင့် ဖြစ်ရတာလဲ — အစီအစဉ်မှာ ရက်စွဲနဲ့ ခေါင်းစဉ်သာ ပါလို့ အထပ်ထပ် လုပ်ရမည့်အရာ၊ သတိပေးချက်နဲ့ အရေးကြီးတာ ရှေ့ထားတာ မရသေးပါ။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — အစီအစဉ် Pop-up နဲ့ စာမျက်နှာကြီး နှစ်ခုလုံးမှာ အရေးကြီးမှု (မြင့်/အလယ်/နိမ့်၊ အရောင်ပါ၊ မြင့်တာ ရှေ့ဆုံး)၊ ထပ်လုပ်မည် (နေ့တိုင်း/အပတ်တိုင်း/လတိုင်း/နှစ်တိုင်း — ပြီးကြောင်း အမှတ်ခြစ်ရင် နောက်တစ်ကြိမ် တစ်ခါတည်း ထည့်ပေးပြီး ထပ်မပွားပါ) နဲ့ သတိပေးချိန် ပါလာပါသည်။ Dashboard ကတ်မှာ ကျော်လွန်နဲ့ ဒီနေ့ မပြီးသေး အရေအတွက် ပြပြီး သတိပေးချက်က App ဖွင့်ထားချိန်သာ ပေါ်ပါသည် (App ပိတ်ထားရင် အကြောင်းကြားချက် မလာပါ)။ PIN လော့ခ်နဲ့ နေ့စဉ်မှတ်စု အဖွင့်/အပိတ် မပြောင်းပါ။",
    "စမ်းသပ်စစ်ဆေးမှု ရလဒ် — ဖုန်းနဲ့ Desktop အရွယ်တွေမှာ ထည့်၊ အမှတ်ခြစ်ရင် နောက်တစ်ကြိမ် ထပ်မပွားဘဲ ပေါ်တာ၊ ပြန်ဖြုတ်/ပြန်ခြစ်၊ အရေးကြီးမှု အစဉ်၊ သတိပေးချက်နဲ့ အရေအတွက်၊ PIN လော့ခ်၊ ပိတ်ထားချိန်၊ Planner အပြည့်အစုံနဲ့ view အားလုံး နှိပ်စမ်းပြီး သိမ်းထားသော အချက်အလက် ပြန်ဖတ်စစ်ထားပါသည်။ လကုန်ရက်နဲ့ ရက်ထပ်နှစ်များလည်း စမ်းပြီး မှတ်စု၊ အစီအစဉ်၊ မှတ်တမ်းများ မပြောင်းပါ။",
  ],
  changesEn: [
    "Root cause — plans held only a date and a title, so repeating jobs, reminders and putting the important ones first were not possible.",
    "How it was fixed — plans in both the popup and the full Planner now have priority (High/Medium/Low, coloured, high first), repeat (daily/weekly/monthly/yearly — ticking one done adds the next exactly once, never a duplicate) and an optional reminder time. The Dashboard card shows how many are overdue or due today, and reminders only show while the app is open (a closed app sends no notification). The PIN lock and Daily Notes on/off choice are unchanged.",
    "Verification — at phone and Desktop sizes, adding, ticking done with the next occurrence appearing exactly once, untick/re-tick, priority order, the reminder and due count, the PIN lock, turned-off state, the full Planner and every view were tapped through with saved data read back, plus month-end and leap-year dates. Notes, plans and records are unchanged.",
  ],
  changesTh: [],
  changesZh: [],
};
