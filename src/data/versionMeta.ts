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

export const CURRENT_APP_VERSION = 'v7.7.33';
export const CURRENT_BUILD_NUMBER = 442;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.7.33',
  buildNumber: 442,
  releaseDate: '2026-12-16',
  releaseTime: '2:30 PM (MMT)',
  titleMy: "မှတ်စု ပုံစံများ ပေါင်းရေးနိုင်၊ #အမှတ်အသား အကွက်သီးသန့်",
  titleEn: "Combinable journal templates, separate #tags field",
  tag: 'fix',
  tagLabelMy: 'ပြင်ဆင်ချက်',
  tagLabelEn: 'Fix',
  descriptionMy: "ခရီးသွား မှတ်စုနဲ့ အလုပ် မှတ်တမ်းကို မှတ်စုတစ်ခုတည်းမှာ အကွက်ခွဲပြီး ပေါင်းရေးနိုင်သလို သီးသန့်လည်း ရေးနိုင်ပြီး #အမှတ်အသား အကွက်သီးသန့် ပါလာကာ ပြက္ခဒိန်ချုပ် ခေါင်းစဉ်နဲ့ လရွေးအကွက် တစ်တန်းတည်း ဖြစ်သွားပါတယ်။",
  descriptionEn: "A travel log and a work log can now sit as separate box sections in one journal entry, or stay as separate entries; hashtags get their own field, and the calendar summary heading and month selector share one line.",
  changesMy: [
    "ဘာကြောင့် ဖြစ်ရတာလဲ — ခရီးသွား မှတ်စု ရေးထားပြီး အလုပ် မှတ်တမ်း ပုံစံကို နှိပ်လိုက်ရင် ခရီးသွား အကွက်တွေ ပျောက်သွားသလို ဖြစ်ခဲ့ပါတယ် — စာတွေ လုံးဝ မပျက်ပေမယ့် အလုပ်ပုံစံရဲ့ ပထမအကွက်ထဲ အကုန် စုပြုံရောက်သွားပြီး အကွက်ခေါင်းစဉ်တွေ ပျောက်ခဲ့ပါတယ်။ မှတ်စုဟောင်း ပြင်တဲ့အခါမှာလည်း ပုံစံရွေးစရာ မပေါ်ခဲ့ပါ။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — ပုံစံတွေကို တစ်ခုထက်ပို ရွေးနိုင်ပါပြီ — ခရီးသွား မှတ်စု ရေးပြီး အလုပ် မှတ်တမ်းကို ထပ်ရွေးရင် အလုပ်အကွက်တွေက ခရီးသွား အကွက်တွေဘေးမှာ သီးသန့် အပိုင်းအဖြစ် ပေါ်လာပြီး ရေးထားတာတွေ တစ်ခုမှ မရွေ့၊ မပျက်ပါ။ မှတ်စုဟောင်း ပြင်တဲ့အခါမှာလည်း ပုံစံ ထပ်ထည့်နိုင်ပြီး သီးသန့် မှတ်စုအဖြစ် ခွဲရေးချင်ရင်လည်း အရင်အတိုင်း မှတ်စုအသစ် ဖွင့်ရေးနိုင်ပါတယ်။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — ပုံစံတစ်ခုကို ဖယ်ချင်ရင် အဲဒီအပိုင်းရဲ့ × ကို နှိပ်ပါ — အထဲမှာ စာရေးထားရင် ပျက်မယ်ဆိုတာ အရင် မေးပြီးမှ ဖယ်ပြီး အခြားအပိုင်းတွေက မပျက်ပါ။ သိမ်းပြီး ပြန်ဖွင့်ရင် အပိုင်းအားလုံး ရေးထားတဲ့အတိုင်း ပြန်ပေါ်ပြီး မှတ်စုဟောင်းတွေ (ပုံစံတစ်ခု၊ ပုံစံမပါ) လည်း အရင်အတိုင်း ပွင့်ပါတယ်။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — #အမှတ်အသား အကွက်သီးသန့် ထည့်ထားပါတယ် — အမှတ်အသား ရိုက်ထည့်ပြီး ထည့်မည်ကို နှိပ်ရင် အမှတ်အသားလေးတွေ အဖြစ် ပေါ်လာပြီး × နဲ့ တစ်ခုချင်း ဖယ်နိုင်ပါတယ်။ စာထဲမှာ အရင်က ရေးထားတဲ့ #အမှတ်အသားတွေက ဒီအကွက်ထဲ အလိုအလျောက် ရောက်လာပြီး သိမ်းပြီး ပြန်ဖွင့်ရင် နှစ်ခါ မထပ်ပါ။ အမှတ်အသားနဲ့ ရှာတာ၊ စစ်ထုတ်တာလည်း အရင်အတိုင်း အလုပ်လုပ်ပါတယ်။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — စာရင်းပြက္ခဒိန်ချုပ် ခေါင်းစဉ်နဲ့ လရွေးတဲ့ အကွက်ကို ဖုန်းမှာပါ တစ်တန်းတည်း ထားလိုက်ပါပြီ — ခေါင်းစဉ် အပြည့်အစုံနဲ့ လ အမည် အပြည့်အစုံ ဖတ်ရပြီး ရှေ့လ/နောက်လ မြှားတွေလည်း အရင်အတိုင်း အလုပ်လုပ်ပါတယ်။",
    "စမ်းသပ်စစ်ဆေးမှု ရလဒ် — ခရီးသွား အကွက်ရေး၊ အလုပ်ပုံစံ ထပ်ရွေး၊ ခရီးသွား စာ ကျန်မကျန်၊ သိမ်းပြီး ပြန်ဖွင့်ရင် နှစ်ပိုင်းလုံး ရှိမရှိ၊ စာပါတဲ့ ပုံစံ ဖယ်ရင် မေးမမေး၊ သီးသန့် မှတ်စု ရေးလို့ရမရ၊ #အမှတ်အသား ထည့်/ဖယ်/ရှာဖွေ၊ ပြက္ခဒိန် ခေါင်းစဉ်နဲ့ လရွေးအကွက် တစ်တန်းတည်း ဖြစ်မဖြစ်ကို အလိုအလျောက် စမ်းသပ်မှုများ၊ မျက်နှာပြင် စစ်ဆေးမှုများနဲ့ အစအဆုံး စမ်းသပ်မှုဖြင့် စစ်ထားပါတယ် — ဖုန်းပေါ်မှာ တိုက်ရိုက် စစ်ဆေးရန် ကျန်နေပါသေးတယ်။",
  ],
  changesEn: [
    "Root cause — Writing a travel log and then tapping the work template made the travel boxes seem to vanish: the words were not deleted, but they were all collapsed into the work template's first box and their box headings were lost. The template picker also did not appear at all when editing an existing note.",
    "How it was fixed — Templates are now multi-select: write the travel log, then pick the work log and its boxes appear as their own section beside the travel boxes — nothing already written moves or disappears. Templates can also be added while editing an older note, and writing a separate entry still works exactly as before.",
    "How it was fixed — To remove one template section, tap its × — if it holds writing you are asked first, and the other sections are untouched. Saving and reopening shows every section as written, and older entries (one template, or none) open unchanged.",
    "How it was fixed — Hashtags now have their own field: type a tag, tap Add, and it appears as a chip you can remove with its ×. Hashtags already written inside older notes move into this field automatically, and saving then reopening never duplicates them. Finding and filtering notes by tag works as before.",
    "How it was fixed — The Smart Calendar Summary heading and the month selector now share one line on phones too — the full heading and full month name stay readable, and the previous/next month arrows work as before.",
    "Verification — Writing the travel boxes, adding the work template, the travel writing staying put, both sections surviving save and reopen, the confirm before removing a section with writing, writing a separate entry, adding/removing/searching #tags, and the calendar heading and month selector sharing one row were checked with automated tests, screen checks and end-to-end tests — a direct check on a phone is still owed.",
  ],
  changesTh: [],
  changesZh: [],
};
