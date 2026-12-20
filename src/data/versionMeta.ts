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

export const CURRENT_APP_VERSION = 'v7.7.74';
export const CURRENT_BUILD_NUMBER = 483;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.7.74',
  buildNumber: 483,
  releaseDate: '2026-12-20',
  releaseTime: '8:00 AM (MMT)',
  titleMy: "လုပ်စရာအသေး (Sub To Do) + နဂါးခေါင်း + အရောင်စုံ icon",
  titleEn: "Subtasks, naga chip and coloured quick icons",
  tag: 'feature',
  tagLabelMy: 'အသစ်',
  tagLabelEn: 'Feature',
  descriptionMy: "အစီအစဉ်မှာ လုပ်စရာအသေးနဲ့ တိုးတက်မှု၊ နဂါးပုံက အပေါ်ခလုတ်ပေါ်မှာ၊ Quick Access အရောင်စုံ။",
  descriptionEn: "Plans gain subtasks with progress, the naga sits on its chip, Quick Access turns colourful.",
  changesMy: [
      "ဘာကြောင့် ဖြစ်ရတာလဲ — နဂါးခေါင်းပုံကို ပြက္ခဒိန်ရက်ကွက်တိုင်းထဲ ထည့်ထားမိလို့ နေရာမှားနေပြီး အရပ်မျက်နှာလည်း မရှင်းပါ။ အစီအစဉ် (Planner) မှာလည်း လုပ်စရာတစ်ခုအောက်က လုပ်စရာအသေးတွေ (Sub To Do) ခွဲထည့်၍ မရဘဲ တိုးတက်မှုလည်း မမြင်ရပါ။ ပင်မစာမျက်နှာ အမြန်ဝင်ရောက်ရန် (Quick Access) icon ၆ ခုကလည်း ခရမ်းရောင် တစ်ခုတည်းဖြင့် မှိုင်းနေပါသည်။",
      "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — နဂါးခေါင်းပုံကို အပေါ်က နဂါးခေါင်း ခလုတ် (chip) ပေါ်မှာသာ သေးသေးကျစ်ကျစ် ပြောင်းထည့်ပေးထားပြီး (အပေါ်တန်း နှစ်တန်းပဲ ဆက်ရှိ) ပြက္ခဒိန်ရက်ကွက်၊ အမှတ်အသား ရှင်းလင်းချက်နဲ့ ရက်အသေးစိတ်မှာ အရပ်မျက်နှာ မြှား (↑ ↓ ← →) သာ ပြပါသည်။ အစီအစဉ်တိုင်းမှာ လုပ်စရာအသေးများ (Sub To Do) ထည့်/ပြင်/ဖျက် နိုင်ပြီး စာရင်းထဲမှာပင် အမှတ်ခြစ်/ပြန်ဖြုတ် နိုင်ကာ တိုးတက်မှု (ဥပမာ 2/5) နဲ့ ဘားတန်း ပြပါသည် — ပြက္ခဒိန် ရက်အသေးစိတ်နဲ့ ယနေ့အစီအစဉ်များမှာလည်း 2/5 ပေါ်ပြီး ထပ်ခါအစီအစဉ်က နောက်အကြိမ်မှာ အသေးတွေ အမှတ်မခြစ်ဘဲ အပြည့်ပါလာပါသည်။ အသေးတွေက အစီအစဉ် မှတ်တမ်းတစ်ခုတည်းထဲမှာပဲ သိမ်းလို့ Sync၊ PIN လော့ခ် အရင်အတိုင်း အလုပ်လုပ်ပြီး အစီအစဉ်အဟောင်းတွေ မပျက်ပါ။ Quick Access icon ၆ ခုလုံး တစ်ခုချင်း အရောင်စုံ live icon ဖြစ်လာပါသည် (အရွယ်အစား၊ အမြင့် အရင်အတိုင်းပဲ)။",
      "စမ်းသပ်စစ်ဆေးမှု ရလဒ် — ရက်ကွက်မှာ မြှားသာ၊ ပုံက အပေါ်ခလုတ်ပေါ်မှာသာ၊ လုပ်စရာအသေး ဖတ်/ရေး/အမှတ်ခြစ်/တိုးတက်မှုနဲ့ အဟောင်းမပျက်တာ၊ Quick Access အရောင် ၆ မျိုး စမ်းသပ်ချက်တွေနဲ့ စမ်းသပ်ချက်အားလုံး၊ build ပါ စစ်ဆေးထားပြီး ဖုန်းနဲ့ ကွန်ပျူတာ အရွယ်နှစ်မျိုးလုံး တိုင်းတာစစ်ဆေးထားပါသည်။ ဖုန်းအစစ်မှာ ထပ်စစ်ဖို့ လိုပါသေးသည်။",
    ],
  changesEn: [
      "Root cause — the naga head picture had been put inside every calendar day cell, the wrong place for it, and the direction was unclear. A plan also could not carry subtasks (Sub To Do), so progress on a bigger task was invisible, and the six Quick Access icons on Home were all one dull violet.",
      "How it was fixed — the naga picture now sits only on its own Naga head chip at the top, small and compact (the top stays two rows), while every calendar cell, the legend and the day detail show only a clear direction arrow (↑ ↓ ← →). Every plan can now carry subtasks (Sub To Do): add, edit and delete them in the plan form, tick and untick them right in the list, with progress (for example 2/5) and a progress bar — 2/5 also shows in the calendar day detail and Today's plans, and a repeating plan carries its subtasks into the next occurrence, all unticked. Subtasks live inside the same plan record, so sync and the PIN lock work exactly as before and old plans are untouched. All six Quick Access icons are now live coloured tiles, each its own colour, at the same size and row height.",
      "Verification — tests cover arrows-only cells with the picture only on the top chip, subtask reading/writing/ticking/progress and old plans staying byte-identical, and the six Quick Access colours, alongside the full test suite and build, measured at phone and desktop sizes. A real-phone check is still needed.",
    ],
  changesTh: [],
  changesZh: [],
};
