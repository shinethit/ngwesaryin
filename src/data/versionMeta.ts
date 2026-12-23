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
  titleMy: "ရက်စွဲအဟောင်း စာရင်း မပျောက်တော့ပါ၊ လှုပ်ခါတင်ပြမှု အလုပ်လုပ်ပါပြီ",
  titleEn: "Backdated records stay safe, shake report works",
  tag: 'fix',
  tagLabelMy: 'ပြင်ဆင်ချက်',
  tagLabelEn: 'Fix',
  descriptionMy: "၂၀၂၆ မတိုင်ခင် ရက်စွဲနဲ့ စာရင်းတွေ FORBIDDEN ဖြစ်နေတာကို ပြင်ပြီး Sync ဆွဲချချိန် စာရင်းမပျောက်အောင် ကာကွယ်ထားပါတယ်။",
  descriptionEn: "Pre-2026 dated records no longer fail with FORBIDDEN, and sync-down can no longer erase unsynced records.",
  changesMy: [
      "ဘာကြောင့် ဖြစ်ရတာလဲ — ၂၀၂၆ မတိုင်ခင် ရက်စွဲ (ဥပမာ ၂၀၂၅-၀၇-၀၃) နဲ့ စာရင်းထည့်ရင် စနစ်ဘက်က သိမ်းဆည်းနေရာကို မှားရှာမိလို့ FORBIDDEN ဖြစ်ပြီး စာရင်း မတက်ခဲ့ပါ။ အဲဒီစာရင်းကို လက်ဖြင့် Sync ဆွဲချရင် ဖုန်းထဲကပါ ပျောက်သွားနိုင်ခဲ့ပြီး iPhone မှာ လှုပ်ခါတင်ပြမှုကလည်း ခွင့်ပြုချက် မတောင်းမိလို့ အလုပ်မလုပ်ခဲ့ပါ။ အင်တာနက် မရှိရင် ဝင်ထားပြီးသား အကောင့်ကိုပါ စက်က မမှတ်မိလို့ Login မျက်နှာပြင်မှာပဲ ရပ်နေခဲ့ပါတယ်။ ပင်မမျက်နှာ Hero မှာလည်း လက်ကျန်အနှုတ် ပြနေရင် ကာလရွေးချယ်မှုနဲ့ မျက်လုံးခလုတ် ထပ်နေခဲ့ပါတယ်။",
      "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — စနစ်ဘက်မှာ ရက်စွဲအဟောင်းတွေအတွက် ရှိပြီးသား သိမ်းဆည်းနေရာကို သုံးအောင် ပြင်ထားပြီး (စနစ် ပြင်ဆင်မှု တပ်ဆင်ပြီးမှ အသက်ဝင်ပါမည်) App ဘက်မှာတော့ မတက်သေးတဲ့၊ မအောင်မြင်သေးတဲ့၊ မျှဝေအိတ်နဲ့ စာရင်းတွေကို Sync ဆွဲချချိန်မှာ ဘယ်တော့မှ မဖျက်တော့ပါ။ မအောင်မြင်ခဲ့တဲ့ စာရင်းတွေက Update ပြီးတာနဲ့ အလိုအလျောက် ပြန်တက်ဖို့ ကြိုးစားပါမည်။ iPhone မှာ လှုပ်ခါတင်ပြဖို့ ခွင့်ပြုချက် တောင်းတဲ့ အသိပေးချက်ပေါ်လာပြီး လက်ဖြင့်တင်ပြမှုလည်း နဂိုအတိုင်း ရပါတယ်။ အင်တာနက် မရှိရင် Login မှာ ရပ်နေတာကိုလည်း ပြင်ထားပါတယ် — ဝင်ထားပြီးသား အကောင့်ကို စက်က မှတ်မိပြီး စက်ထဲက ဒေတာနဲ့ ဆက်သုံးလို့ရပါမည်၊ အင်တာနက် ပြန်ရရင် အလိုအလျောက် Sync လုပ်ပါမည်။ Hero မှာ ကာလနဲ့ မျက်လုံးခလုတ်က တစ်စုတည်း အောက်တန်းဆင်းသွားနိုင်ပြီး ထပ်မနေတော့ပါ၊ ဒီနေ့သုံးလို့ရသည့် ပမာဏကိုလည်း ပိုဖတ်ရလွယ်အောင် နောက်ခံအရောင် ထည့်ထားပါတယ်။ ဆီထည့်ချိန် မိုင်းလစ် ပျက်နေရင် 'မိုင်းလစ် ပျက်နေသည်' ကို ဖွင့်ထားလိုက်ရုံပါပဲ — ဆီစရိတ်ကို ပုံမှန်အတိုင်း သိမ်းပြီး ဆီစားနှုန်း မတွက်ပါ၊ မိုင်းလစ် ပြန်ကောင်းတဲ့ ပထမမှတ်တမ်းက အခြေခံအသစ် ဖြစ်သွားပါမည်။",
      "စမ်းသပ်စစ်ဆေးမှု ရလဒ် — ရက်စွဲအဟောင်း စာရင်း သိမ်းဆည်းမှု၊ Sync ဆွဲချချိန် စာရင်းမပျောက်မှု၊ မအောင်မြင်စာရင်း အလိုအလျောက်ပြန်တက်မှု၊ လှုပ်ခါခွင့်ပြုချက် အသိပေးချက်နဲ့ Setting၊ အင်တာနက်မရှိဘဲ ဝင်ရောက်မှုနဲ့ ပြန်ချိတ်ဆက်မှု၊ Hero ကို မျက်နှာပြင် အကျယ် 360/390 မှာ စစ်ဆေးထားပြီး စမ်းသပ်ချက်အားလုံးနဲ့ build ကို စစ်ထားပါသည်။ စနစ် ပြင်ဆင်မှု တပ်ဆင်ပြီးနောက် ဖုန်းအစစ်မှာ ထပ်စစ်ဖို့ လိုပါသေးသည်။",
    ],
  changesEn: [
      "Root cause — a record dated before 2026 (for example 2025-07-03) failed with FORBIDDEN and never reached the system, because the system looked for the wrong storage partition for old dates. A manual sync-down could then erase that record from the phone as well. On iPhone, shake to report never asked for motion permission, so it silently did nothing. With no internet, the device did not remember the signed-in account, so the app stopped at the login screen. On the home Hero, a negative balance made the period picker and eye button overlap.",
      "How it was fixed — the system now uses the existing storage for old dates (this takes effect once the system update is applied), and the app never deletes pending, failed, shared-wallet or never-confirmed records during a sync-down. Failed records automatically retry after this update. Offline no longer stops at the login screen — a previously signed-in account is remembered on the device and opens its locally stored data, syncing automatically when the connection returns. iPhone now shows a one-time prompt to allow shake to report, manual reporting still works as before, the Hero period and eye controls wrap together without overlapping, and the safe-to-spend figure sits on a readable scrim. If the odometer is broken at a fill-up, turn on 'Odometer broken' — the fuel expense saves as usual, consumption is skipped, and the first good reading becomes the new baseline.",
      "Verification — backdated-record storage, sync-down preservation, automatic retry of failed records, the shake permission prompt and settings toggle, offline entry and reconnect, and the Hero at 360/390 widths were checked, alongside the full test suite and the build. A real-phone check is still needed after the system update is applied.",
    ],
  changesTh: [],
  changesZh: [],
};
