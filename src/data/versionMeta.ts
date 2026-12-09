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

export const CURRENT_APP_VERSION = 'v7.6.90';
export const CURRENT_BUILD_NUMBER = 404;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.6.90',
  buildNumber: 404,
  releaseDate: '2026-12-09',
  releaseTime: '12:00 PM (MMT)',
  titleMy: "အပေါ်/အောက် ဘားတွေ ငြိမ်အောင်၊ ရှိနေတဲ့ဆိုင်ကို ရှာတွေ့အောင်နဲ့ ဆိုင်စုံ ပေါင်းပြီးတဲ့ အဖြေ မြင်ရအောင် ပြင်ပြီး၊ Version History ကို bullet နဲ့ ပြင်ခြင်း",
  titleEn: "Bars stay pinned, existing shops surface in search, merge results stay visible, and Version History uses bullets",
  tag: 'fix',
  tagLabelMy: 'Bug Fix',
  tagLabelEn: 'Bug Fix',
  descriptionMy: "scroll လုပ်ရင် အပေါ်/အောက် ဘားတွေ ဖုန်းပေါ်မှာ ပျောက်နေတာကို ပြင်လိုက်ပါပြီ။ ရှိနေတဲ့ ဆိုင်ကို ရှာမတွေ့ဘဲ ထပ်ထည့်မိတာကိုလည်း ပြင်လိုက်ပါပြီ — ရှာဖွေမှုက tab နှစ်ခုလုံးကို ရှာပြီး ရှိနေတဲ့ဆိုင်ကို တိုက်ရိုက်ဖွင့်ပါတယ်။ ဆိုင်စုံ ပေါင်းပြီးရင် ဘာဖြစ်သွားလဲ အဖြေ မြင်ရပါပြီ။ Version History ထဲက စာအပြင်လိုက်ကြီး မှတ်တမ်းတွေကိုလည်း bullet တွေ ခွဲလိုက်ပါပြီ။ ကဏ္ဍခွဲ အသစ်ထည့်ရင် အိုင်ကွန်ကို တခါတည်း ရွေးလို့ရပါပြီ။",
  descriptionEn: "Fixed the top and bottom bars disappearing while scrolling on a phone. Fixed adding a duplicate shop because search could not find the existing one — search now spans both tabs and opens the existing shop directly. Merge results now stay visible after each merge. And the prose-block Version History entries are now bullets. Sub-category icons can now be picked inline while adding.",
  changesMy: [
    "အပေါ်/အောက် ဘား — ဖုန်းပေါ်မှာ scroll လုပ်ရင် ဘားတွေ ပျောက်နေခဲ့ပါတယ် — desktop မှာတော့ ငြိမ်ပါတယ်။",
    "ဘားနှစ်ခုလုံးကို compositing layer ပေးပြီး၊ အပေါ်ဘားမှာ WebKit sticky ထည့်ပြီး၊ overflow-x: clip ကို body မှ html သို့ ရွှေ့လိုက်ပါပြီ — အရွယ်အစား၊ နေရာ၊ z-index မပြောင်းပါ။",
    "ဆိုင်ရှာဖွေမှု — ရှိနေတဲ့ဆိုင်က တခြား tab မှာမို့ ရှာမတွေ့ဘဲ၊ အမည်တူ ထပ်ထည့်လို့ မရဘူးဆိုတဲ့ သတိပေးချက်သာ ပေါ်နေခဲ့ပါတယ်။",
    "ဆိုင်ရှာဖွေမှုက tab နှစ်ခုလုံး၊ အမည်ကို fold လုပ်ပြီး ရှာပါပြီ — တခြား tab မှာ တွေ့ရင် အဲဒီ tab ကို ပြောင်းပြီး ဆိုင်ကို တိုက်ရိုက်ဖွင့်ပါတယ်။ ဆင်တူတဲ့ ဆိုင်တွေကိုလည်း သီးခြား အပိုင်းနဲ့ ပြပါတယ်။",
    "မှတ်တမ်းထည့်တဲ့ ဆိုင်အမည် ရွေးချယ်မှုက fold လုပ်ပြီး တိုက်ဆိုင်မှုကို ပြပြီး၊ အတိအကျ တူတဲ့ဆိုင်ကို အမြဲ ပြပါတယ် — အမည်တူရင် အသစ်အဖြစ် မပြတော့ပါ။",
    "အသေးစိတ်ဖြည့်ဖို့ လင့်ခ်က ပြည်သူ့စာရင်း မရောက်ခင် ဖောင်ဖွင့်မိတာကို စောင့်ပြီးမှ ဖွင့်ပါပြီ — နောက်မှ ဆိုင်တွေ့ရင် ပြင်ဆင်တဲ့ ဖောင်အဖြစ် ပြောင်းပါတယ်။",
    "ဆိုင်ထည့်တဲ့ ဖောင်မှာ အမည်တူ ဆိုင် ရှိနေကြောင်း ချက်ချင်း ပြပြီး၊ ရှိနေတဲ့ဆိုင်ကို ဖွင့်တဲ့ ခလုတ် ပါပါတယ် — သိမ်းချိန် တားမြစ်ချက်က အရင်အတိုင်း ကျန်ပါတယ်။",
    "ကဏ္ဍခွဲ ထည့်ချိန် အိုင်ကွန် — ကဏ္ဍခွဲ အသစ်ထည့်ရင် အိုင်ကွန်ကို တခါတည်း ရွေးလို့ရပါပြီ — မရွေးထားရင် အဓိကကဏ္ဍအိုင်ကွန်ကို ဆက်သုံးပါတယ်။",
    "ဆိုင်စုံ ပေါင်းခြင်း — ပေါင်းလို့ရတဲ့ စုံ မရှိရင် ခလုတ်က ဘာကြောင့် နှိပ်၍မရလဲ မပြောဘဲ မှိန်နေခဲ့ပါတယ်။",
    "ပေါင်းလို့ရတဲ့ စုံ မရှိရင် ခလုတ်အောက်မှာ အကြောင်းရင်း ပြပါပြီ — ခလုတ်က ပေါင်းလို့ရတဲ့ စုံ ရှိမှသာ ပွင့်ပါတယ် — tab ပြောင်းလည်း စကင်ဖတ်ထားတာ မပျောက်တော့ပါ။",
    "တစ်စုံချင်း ပေါင်းပြီးရင်လည်း ဘယ်ဆိုင်ကို ထားပြီး ဘယ်ဆိုင်ကို ဖျက်ခဲ့လဲ အဖြေ မြင်ရပါပြီ — အားလုံးပေါင်းပြီးရင်လည်း ပေါင်းပြီး/ပေါင်း၍မရ စုံတွေရဲ့ အမည်စာရင်း မြင်ရပါတယ်။",
    "Version History — စာအပြင်လိုက်ကြီး ဖြစ်နေတဲ့ ဗားရှင်း ၇၉–၈၉ မှတ်တမ်းတွေကို အဓိပ္ပာယ် အတိအကျ bullet တွေ ခွဲလိုက်ပါပြီ — အချက်အလက် ဘာမှ မပြောင်း၊ မလျော့ပါ။",
    "စမ်းသပ်စစ်ဆေးမှု — အလိုအလျောက် စမ်းသပ်မှုများ၊ မျက်နှာပြင်တိုင်း render စစ်ဆေးမှုများနဲ့ အတည်ပြုထားပါတယ် — ဖုန်းပေါ်မှာ တိုက်ရိုက် စစ်ဆေးရန် ကျန်နေပါသေးတယ်။",
  ],
  changesEn: [
    "Top and bottom bars vanished while scrolling on a phone, though they stayed pinned on desktop.",
    "Both bars now get a compositing layer, the top bar gets a WebKit sticky prefix, and overflow-x: clip moved from body to html — size, position and z-index unchanged.",
    "Shop search could not find an existing shop on the other tab, so adding it only produced the duplicate-name warning.",
    "Directory search now spans both tabs with folded-name matching — a match on the other tab switches tab and opens the shop directly. Similar shops are shown in their own section too.",
    "The transaction shop picker uses folded matching and always shows an exact match — a folded-equal name is never shown as new.",
    "The fill-details link now waits for the public snapshot before opening the form, and converts a prefilled form to edit when the shop then appears.",
    "The add-shop form warns at once when a folded-equal name exists, with an action to open the existing shop — the save-time block stays as before.",
    "Sub-category icons can now be picked inline while adding a sub-category — leave it unset and the parent category icon still applies.",
    "Merge-all looked dead when no pair was mergeable: the button stayed dim with no reason shown.",
    "The button now shows the reason underneath when nothing is mergeable, stays disabled until at least one pair is mergeable, and scan results survive tab switches.",
    "After a per-pair merge the kept and removed shops are shown, and after merge-all the merged and refused pairs are listed by name.",
    "Version History — the prose-block entries for versions 7.6.79–7.6.89 were split into bullets with the meaning preserved exactly; no fact was added or dropped.",
    "Verification — covered by automated tests and full view-group renders; direct checks on a phone are still owed.",
  ],
  changesTh: [],
  changesZh: [],
};
