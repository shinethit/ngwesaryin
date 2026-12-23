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

export const CURRENT_APP_VERSION = 'v7.8.1';
export const CURRENT_BUILD_NUMBER = 510;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.8.1',
  buildNumber: 510,
  releaseDate: '2026-12-23',
  releaseTime: '8:30 AM (MMT)',
  titleMy: "အရင်နှစ် ရက်စွဲ မှတ်တမ်း FORBIDDEN ပြင်ဆင်ချက်",
  titleEn: "Earlier-year dated records no longer show FORBIDDEN",
  tag: 'fix',
  tagLabelMy: 'ပြင်ဆင်ချက်',
  tagLabelEn: 'Fix',
  descriptionMy: "၂၀၂၅ လို အရင်နှစ်ရက်စွဲနဲ့ ထည့်တဲ့ မှတ်တမ်း FORBIDDEN ပြပြီး မရောက်တာကို ပြင်ပေးထားပါတယ်။",
  descriptionEn: "Records dated in an earlier year such as 2025 no longer fail with FORBIDDEN.",
  changesMy: [
      "ဘာကြောင့် ဖြစ်ရတာလဲ — ၂၀၂၅ ခုနှစ်လို အရင်နှစ်ရက်စွဲနဲ့ မှတ်တမ်းထည့်တဲ့အခါ Cloud ဘက်က နှစ်အလိုက် သိမ်းတဲ့နေရာ ရှိပြီးသားဖြစ်ပေမယ့် လအလိုက် နေရာအသစ် ထပ်ဆောက်ဖို့ ကြိုးစားပြီး ခွင့်မရှိလို့ FORBIDDEN ပြကာ မှတ်တမ်း မရောက်ခဲ့ပါ။ ထည့်ပြီးသား မှတ်တမ်း ပျောက်သွားသလို ဖြစ်တာလည်း ဒါကြောင့်ပါ — စက်ထဲမှာ ကျန်နေပါသည်။",
      "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — နှစ်အလိုက် နေရာ ရှိပြီးသားဆိုရင် နေရာအသစ် မဆောက်တော့ဘဲ မှတ်တမ်းကို တိုက်ရိုက် သိမ်းပေးထားပြီး၊ နေရာဆောက်တဲ့ အလုပ်က မှတ်တမ်းသိမ်းတာကို ဘယ်တော့မှ မပိတ်ဆို့နိုင်အောင် ခွဲထားပါသည်။ FORBIDDEN နဲ့ ရပ်နေတဲ့ မှတ်တမ်းတွေလည်း App update ပြီးတာနဲ့ အလိုအလျောက် ပြန်ပို့ပေးပါမည် — ကိုယ်တိုင် ဘာမှ လုပ်စရာ မလိုပါ။",
      "စမ်းသပ်စစ်ဆေးမှု ရလဒ် — စမ်းသပ်အကောင့်နဲ့ ၂၀၂၅ ရက်စွဲ မှတ်တမ်း ထည့်စမ်းပြီး အမှား ပြန်ဖြစ်တာကို အရင် အတည်ပြုကာ ပြင်ပြီးနောက် ပြန်စမ်းထားပါသည်။ စမ်းသပ်ချက်အားလုံးနဲ့ build ကိုလည်း စစ်ဆေးထားပါသည်။ ဖုန်းအစစ်မှာ ထပ်စစ်ဖို့ လိုပါသေးသည်။",
    ],
  changesEn: [
      "Root cause — a record dated in an earlier year such as 2025 already had a yearly storage area in the Cloud, but the system still tried to build a new monthly area and was refused, showing FORBIDDEN, so the record never arrived. A just-entered record seeming to disappear was the same failure — it stayed on the device.",
      "How it was fixed — when the yearly area already exists the record is now stored directly with no new area built, and area-building can never block saving a record again. Records stopped with FORBIDDEN also resend automatically after the app updates — nothing to do by hand.",
      "Verification — a 2025-dated record was entered on a test account to confirm the failure first, then retested after the fix, alongside the full test suite and the build. A real-phone check is still needed.",
    ],
  changesTh: [],
  changesZh: [],
};
