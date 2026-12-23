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

export const CURRENT_APP_VERSION = 'v7.8.2';
export const CURRENT_BUILD_NUMBER = 511;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.8.2',
  buildNumber: 511,
  releaseDate: '2026-12-23',
  releaseTime: '9:30 PM (MMT)',
  titleMy: "Offline မှာလည်း ဝင်ပြီးသား အကောင့် သုံးနိုင်ပြီ",
  titleEn: "Signed-in account now opens offline",
  tag: 'fix',
  tagLabelMy: 'ပြင်ဆင်ချက်',
  tagLabelEn: 'Fix',
  descriptionMy: "အင်တာနက် မရှိလည်း ဝင်ပြီးသား အကောင့်နဲ့ စက်ထဲက မှတ်တမ်းတွေ ဖွင့်သုံးနိုင်ပါပြီ။",
  descriptionEn: "A signed-in account now opens on local records without internet.",
  changesMy: [
      "ဘာကြောင့် ဖြစ်ရတာလဲ — အကောင့် ဝင်ပြီးသား ဖြစ်ပေမယ့် အင်တာနက် မရှိတဲ့အခါ App ပြန်ဖွင့်ရင် ဝင်ထားတဲ့ အကောင့်ကို စက်ထဲမှာ မှတ်မထားလို့ Login စာမျက်နှာမှာ ရပ်နေပြီး စက်ထဲက မှတ်တမ်းတွေကို သုံးလို့ မရခဲ့ပါ။",
      "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — ဝင်ပြီးသား အကောင့်ရဲ့ အမည် အချက်အလက်ကိုသာ စက်ထဲ မှတ်ထားပြီး အင်တာနက် မရှိလည်း စက်ထဲက မှတ်တမ်းတွေကို ဖွင့်သုံးနိုင်အောင် လုပ်ပေးထားပါသည်။ Offline ထည့်တဲ့ မှတ်တမ်းတွေက စောင့်ဆိုင်းစာရင်းထဲ ဝင်နေပြီး အင်တာနက် ပြန်ရတာနဲ့ အလိုအလျောက် ပို့ပေးပါမည်။ အကောင့် ထွက်လိုက်ရင် ဒီမှတ်ချက်လည်း ပျက်သွားပါမည်။",
      "စမ်းသပ်စစ်ဆေးမှု ရလဒ် — Offline ဝင်ခွင့်၊ အကောင့် ထွက်ပြီးနောက် မဝင်နိုင်တာ၊ Session ပယ်ချခံရရင် Login ပြန်ရောက်တာတွေကို စမ်းသပ်ချက်အသစ်နဲ့ စစ်ထားပြီး စမ်းသပ်ချက်အားလုံးနဲ့ build ကိုလည်း စစ်ဆေးထားပါသည်။ ဖုန်းအစစ်မှာ Offline စမ်းဖို့ လိုပါသေးသည်။"
],
  changesEn: [
      "Root cause — even when already signed in, reopening the app without internet stopped at the login screen because the signed-in account was not remembered on the device, so the records on the device could not be used.",
      "How it was fixed — only the signed-in account identity is now remembered on the device, so the app opens on local records without internet. Records entered offline wait in the queue and send automatically when connectivity returns. Signing out removes this memory.",
      "Verification — offline entry, no entry after sign-out, and return to login when a session is rejected are covered by new tests, alongside the full test suite and the build. A real-phone offline check is still needed."
],
  changesTh: [],
  changesZh: [],
};
