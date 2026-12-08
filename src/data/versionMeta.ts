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

export const CURRENT_APP_VERSION = 'v7.6.88';
export const CURRENT_BUILD_NUMBER = 402;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.6.88',
  buildNumber: 402,
  releaseDate: '2026-12-07',
  releaseTime: '12:00 PM (MMT)',
  titleMy: 'နာမည်တူ ပြည်သူ့ဆိုင်တွေ ပေါင်းပြီး တစ်ဆိုင်တည်း ဖြစ်အောင် လုပ်လို့ရပါပြီ',
  titleEn: 'Duplicate public shops can now be merged into one',
  tag: 'feature',
  tagLabelMy: 'Feature အသစ်',
  tagLabelEn: 'New Feature',
  descriptionMy: 'နာမည်တူ + အမျိုးအစားတူ ပြည်သူ့ဆိုင်တွေ ထပ်နေရင် တစ်စုံချင်း အစမ်းပြကြည့်ပြီး အတည်ပြုမှ တစ်ဆိုင်တည်း ပေါင်းနိုင်ပါပြီ — Menu နှစ်ဖက်လုံး မပျောက်ဘဲ ပေါင်းပါတယ်။',
  descriptionEn: 'Same-name, same-type public shops that appear twice can now be merged one pair at a time, only after a preview and confirmation — both menus are united, nothing is lost.',
  changesMy: [
    'ဘာကြောင့် ဖြစ်ရတာလဲ — ပြည်သူ့လမ်းညွှန်မှာ နာမည်တူ ဆိုင်မှတ်တမ်း နှစ်ခုရှိရင် ကတ် နှစ်ခု ပေါ်ပြီး Menu တွေလည်း တစ်ဖက်စီ ကွဲနေခဲ့ပါတယ် — ဆိုင်အသစ်ထည့်ချိန် တားထားပေမယ့် အမည်ပြောင်းတာ၊ တစ်ပြိုင်နက် ထည့်တာ၊ အရင်က ထည့်ထားတာတွေကြောင့် ထပ်နေတာ ကျန်နေခဲ့ပါတယ်။ ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — နာမည်တူ + အမျိုးအစားတူ ဆိုင်စုံတွေကို ရှာပြီး တစ်စုံချင်း အစမ်းပြ (ပေါင်းမယ့် ဖုန်း၊ လိပ်စာ၊ Menu နဲ့ ဖျက်မည့် မှတ်တမ်း အပါအဝင်) ကြည့်ပြီး အတည်ပြုမှ ပေါင်းပါတယ် — ဖုန်း တစ်လုံး တူတာ ဒါမှမဟုတ် မြို့နယ် တူတာမျိုး ထောက်ခံချက် မရှိရင် ပေါင်းခွင့် မပေးပါဘူး — Menu နှစ်ဖက်လုံးကို ပေါင်းပြီး ဈေးကွဲရင် အသစ်ဆုံး ဈေးကို ယူပါတယ် — အချက်အလက် အပြည့်စုံဆုံး မှတ်တမ်းကို ထားပြီး ကျန်တာကို ဖျက်ပါတယ်။ စမ်းသပ်စစ်ဆေးမှု ရလဒ် — ပေါင်းစည်းမှု စည်းမျဉ်း၊ ထောက်ခံချက် စစ်ဆေးမှု၊ Menu ပေါင်းစည်းမှုနဲ့ အပ်ဒိတ်ပြီးမှ ဖျက်တဲ့ အစီအစဉ်တို့ကို အလိုအလျောက် စမ်းသပ်မှုများနဲ့ အတည်ပြုထားပါတယ် — ထပ်နေတဲ့ ဆိုင်စုံတွေကို ဖုန်းပေါ်မှာ တိုက်ရိုက် စစ်ဆေးရန် ကျန်နေပါသေးတယ်။',
  ],
  changesEn: [
    'Root cause — when the public directory held two records with the same name, two cards appeared and their menus drifted apart — the create-time block could not stop renames, simultaneous creates or older records. How it was fixed — same-name, same-type shop pairs can now be found and merged one pair at a time, only after a preview showing the merged phones, addresses, menu and the record to be deleted — a pair with no shared phone and no matching township cannot be merged — both menus are united, with the newest price winning on conflicts, and the most complete record is kept. Verification — the merge rules, the corroboration safeguard, the menu union and the update-then-delete order are covered by automated tests; checking real duplicate pairs on a phone is still owed.',
  ],
  changesTh: [],
  changesZh: [],
};
