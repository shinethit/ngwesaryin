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

export const CURRENT_APP_VERSION = 'v7.8.4';
export const CURRENT_BUILD_NUMBER = 513;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.8.4',
  buildNumber: 513,
  releaseDate: '2026-12-25',
  releaseTime: '8:30 AM (MMT)',
  titleMy: "အင်တာနက်ရှိပြီး VPN မရလည်း ဆက်သွားပါပြီ",
  titleEn: "Internet up but VPN down no longer sticks",
  tag: 'fix',
  tagLabelMy: 'ပြင်ဆင်ချက်',
  tagLabelEn: 'Fix',
  descriptionMy: "အင်တာနက်ရပြီး VPN မရတဲ့အခါ Login မှာ ရပ်မနေဘဲ သိမ်းထားတဲ့ စာရင်းနဲ့ ဆက်ဝင်လို့ရပြီး VPN ပြန်ရရင် အလိုအလျောက် Sync ပြန်လုပ်ပါမည်။",
  descriptionEn: "With internet but no VPN, the app no longer stands at login: it enters on your saved records and syncs by itself when the VPN returns.",
  changesMy: [
      "ဘာကြောင့် ဖြစ်ရတာလဲ — အင်တာနက်မရရင် ဝင်လို့ရပေမဲ့ အင်တာနက်ရပြီး VPN မရရင် ချိတ်ဆက်တဲ့ လမ်းက အဖြေမပြန်ဘဲ ကြာကြာ ရပ်နေလို့ Login မှာပဲ ဆက်မသွားဘဲ ဖြစ်နေခဲ့ပါတယ်။",
      "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — ချိတ်ဆက်မှုက ခဏအတွင်း အဖြေမပြန်ရင် သိမ်းထားတဲ့ စာရင်းနဲ့ အရင် ဝင်ထားပြီး နောက်ကွယ်က ဆက်ကြိုးစားပါမည်။ VPN ပြန်ရတာနဲ့ အလိုအလျောက် ပြန်ချိတ်ပြီး Sync လုပ်ပါမည်။ Session တကယ် ပျက်နေရင်တော့ Login ကိုပဲ ပြန်သွားပါမည်။",
      "စမ်းသပ်စစ်ဆေးမှု ရလဒ် — ချိတ်ဆက်မရတဲ့ အခြေအနေကို တုပပြီး ဝင်လို့ရတာ၊ Session ပျက်ရင် မဝင်တာ၊ စမ်းသပ်ချက်အားလုံးနဲ့ build ကို စစ်ဆေးထားပါသည်။ ဖုန်းအစစ်မှာ VPN ပိတ်ပြီး ထပ်စစ်ဖို့ လိုပါသေးသည်။"
],
  changesEn: [
      "Root cause \u2014 fully offline entry worked, but with internet and no VPN the connection hung without answering, so the app stood at the login screen and would not proceed.",
      "How it was fixed \u2014 if the connection does not answer within a short grace, the app enters on your saved records first and keeps retrying in the background. When the VPN returns it reconnects and syncs by itself. A genuinely expired session still returns to login.",
      "Verification \u2014 an unreachable-connection situation was simulated: entry works, a rejected session still does not enter, alongside the full test suite and the build. A real-phone check with the VPN off is still needed."
],
  changesTh: [],
  changesZh: [],
};
