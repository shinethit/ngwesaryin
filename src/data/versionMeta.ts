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

export const CURRENT_APP_VERSION = 'v7.7.83';
export const CURRENT_BUILD_NUMBER = 492;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.7.83',
  buildNumber: 492,
  releaseDate: '2026-12-20',
  releaseTime: '7:00 PM (MMT)',
  titleMy: "လိုင်းပြန်ရတာနဲ့ ဖျက်ထားတာ တန်းရောက်ပါပြီ",
  titleEn: "Deletes land the moment you are back online",
  tag: 'fix',
  tagLabelMy: 'ပြင်ဆင်ချက်',
  tagLabelEn: 'Fix',
  descriptionMy: "အင်တာနက် ပြန်ရတာနဲ့ ဖျက်ထားတဲ့ စာရင်းတွေ ချက်ချင်း ပို့ပြီး ဖျက်ရန် ကျန်တဲ့ အရေအတွက်ကိုလည်း Sync အခြေအနေမှာ မြင်ရပါပြီ။",
  descriptionEn: "Deleted records send the moment the connection returns, and the sync status shows how many deletes are still pending.",
  changesMy: [
      "ဘာကြောင့် ဖြစ်ရတာလဲ — အင်တာနက် ပြတ်နေတုန်း ဖျက်ထားတဲ့ စာရင်းက လိုင်းပြန်ရပြီးတာတောင် တစ်မိနစ်နီးပါး ကြာမှ Cloud ကို ရောက်ပါသည်။ ဖျက်ဖို့ ကြိုးစားတိုင်း စောင့်ဆိုင်းချိန် တိုးလာပြီး လိုင်းပြန်ရချိန်မှာ အဲဒီစောင့်ဆိုင်းချိန်ကို ဆက်စောင့်နေရလို့ပါ။ ဖျက်ပြီးသား စာရင်းက စာရင်းထဲမှာ မရှိတော့လို့ ပို့ရန်ကျန် အမှတ်အသားလည်း ပြစရာ မရှိပါ။ မျှဝေပိုက်ဆံအိတ် မျှဝေမှု ရပ်တာနဲ့ ဖျက်မှတ်တမ်း ရှင်းတာတွေကလည်း Cloud မှာ လက်ခံမယ့်နေရာ မရှိလို့ ထပ်ခါထပ်ခါ ကြိုးစားပြီး နောက်ဆုံး ရပ်သွားနိုင်ပါသည်။ ကိုယ်တိုင် Sync ဆွဲချိန်မှာ Cloud မရောက်ရင် စက်ထဲက မှတ်တမ်းဟောင်းကိုပဲ ပြန်ပြပြီး အောင်မြင်သလို အချိန်ပါ အသစ်ဖြစ်သွားပါသည်။",
      "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — လိုင်းပြန်ရတာနဲ့ စောင့်ဆိုင်းနေတဲ့ အလုပ်အားလုံးရဲ့ စောင့်ဆိုင်းချိန်ကို ချက်ချင်း ပြန်စပြီး တန်းပို့ပါသည်။ ဖျက်ရန် ကျန်နေတဲ့ အရေအတွက်ကို Sync အခြေအနေမှာ အရေအတွက်နဲ့ ပြပေးပါသည်။ မျှဝေမှု ရပ်ခြင်းနဲ့ ဖျက်မှတ်တမ်း ရှင်းခြင်းအတွက် Cloud မှာ လက်ခံတဲ့နေရာ ထည့်ပေးထားပြီး ပိုင်ရှင်မဟုတ်ရင် လက်မခံပါ။ ကိုယ်တိုင် Sync ဆွဲလို့ Cloud မရောက်ရင် မှတ်တမ်းဟောင်းကိုသာ ပြထားကြောင်း အမှန်အတိုင်း ပြောပြီး နောက်ဆုံး Sync အချိန်ကို မရွှေ့တော့ပါ။",
      "စမ်းသပ်စစ်ဆေးမှု ရလဒ် — လိုင်းပြန်ရတာနဲ့ ဖျက်အလုပ် တန်းထွက်တာ၊ ဖျက်ရန် ကျန် အရေအတွက် မှန်တာ၊ မျှဝေမှု ရပ်တာနဲ့ ဖျက်မှတ်တမ်း ရှင်းတာ Cloud က လက်ခံတာ၊ မှတ်တမ်းဟောင်းကို အောင်မြင်သလို မပြတာ စမ်းသပ်ချက် အသစ်တွေနဲ့ စမ်းသပ်ချက်အားလုံး စစ်ဆေးထားပါသည်။ ဖုန်းအစစ်မှာ ထပ်စစ်ဖို့ လိုပါသေးသည်။",
    ],
  changesEn: [
      "Root cause — a record deleted while offline took almost a minute to reach Cloud after reconnecting: each failed attempt earned a longer wait, and coming back online still honoured that wait. The deleted record is gone from every list, so no pending badge could show it either. Stopping a shared wallet and clearing deletion markers also had nowhere to land in Cloud, so they retried and could finally give up. And a manual pull that could not reach Cloud quietly showed the device's old copy while reporting success and a fresh sync time.",
      "How it was fixed — the moment the connection returns, every waiting task's wait resets and it sends at once. The sync status now shows how many deletes are still pending. Cloud now accepts unsharing and deletion-marker clearing, owner only. A manual pull that cannot reach Cloud says plainly that only the cached copy is shown and no longer moves the last-sync time.",
      "Verification — new tests cover the delete leaving at once on reconnect, the pending-delete count, Cloud accepting unshare and marker clearing, and the cached copy never reporting success, alongside the full test suite. A real-phone check is still needed.",
    ],
  changesTh: [],
  changesZh: [],
};
