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

export const CURRENT_APP_VERSION = 'v7.8.7';
export const CURRENT_BUILD_NUMBER = 516;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.8.7',
  buildNumber: 516,
  releaseDate: '2026-12-26',
  releaseTime: '8:30 AM (MMT)',
  titleMy: "ပိတ်မိနေတဲ့ မှတ်တမ်း အလိုအလျောက် ပြန်ပို့ပါပြီ",
  titleEn: "Stuck records resend automatically",
  tag: 'fix',
  tagLabelMy: 'ပြင်ဆင်ချက်',
  tagLabelEn: 'Fix',
  descriptionMy: "ဧည့်သည်အမည်နဲ့ ပိတ်မိနေတဲ့ မှတ်တမ်းကို အကောင့်အမည်နဲ့ ပြန်ပို့ပေးပါမည်။",
  descriptionEn: "Records stuck under the guest name are resent under your account automatically.",
  changesMy: [
      "ဘာကြောင့် ဖြစ်ရတာလဲ — အင်တာနက်/VPN မရချိန် ထည့်ထားတဲ့ မှတ်တမ်းတချို့က ဧည့်သည်အမည်နဲ့ သိမ်းမိပြီး အကောင့် ပြန်ဝင်ပြီးတာတောင် Cloud ကို မရောက်ဘဲ FAILED ပြနေခဲ့ပါတယ်။",
      "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — အကောင့် ပြန်ဝင်တာနဲ့ အဲဒီမှတ်တမ်းတွေကို ကိုယ့်အကောင့်အမည်နဲ့ ပြန်ပြောင်းပြီး အလိုအလျောက် ထပ်ပို့ပေးပါမည်။ မှတ်တမ်း မပျောက်ပါ၊ ဖျက်စရာ မလိုပါ။",
      "စမ်းသပ်စစ်ဆေးမှု ရလဒ် — ဧည့်သည်အမည်နဲ့ ပိတ်မိနေတဲ့ မှတ်တမ်း ပြန်ပို့တာကို စမ်းသပ်ချက်အားလုံးနဲ့ build နဲ့အတူ စစ်ဆေးထားပါသည်။ ဖုန်းအစစ်မှာ ထပ်စစ်ဖို့ လိုပါသေးသည်။",
],
  changesEn: [
      "Root cause — some records entered while internet/VPN was down were queued under the guest name, so even after signing back in they could never reach the cloud and stayed FAILED.",
      "How it was fixed — once your account is back, those records are retargeted to your account and resent automatically. Nothing is lost and nothing needs deleting.",
      "Verification — retargeting guest-queued records was checked alongside the full test suite and the build. A real-phone check is still needed.",
],
  changesTh: [],
  changesZh: [],
};
