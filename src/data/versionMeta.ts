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

export const CURRENT_APP_VERSION = 'v7.8.6';
export const CURRENT_BUILD_NUMBER = 515;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.8.6',
  buildNumber: 515,
  releaseDate: '2026-12-26',
  releaseTime: '8:30 AM (MMT)',
  titleMy: "မီနူး Update မအောင်ရင် အလိုအလျောက် ထပ်တင်ပါပြီ",
  titleEn: "Menu updates retry automatically",
  tag: 'fix',
  tagLabelMy: 'ပြင်ဆင်ချက်',
  tagLabelEn: 'Fix',
  descriptionMy: "ဆိုင်မီနူး ဈေးနှုန်း တင်တာ မအောင်ရင် စက်ထဲ သိမ်းပြီး အလိုအလျောက် ထပ်တင်ပေးပါမည်။",
  descriptionEn: "A failed shop menu price update is saved on this device and retried automatically.",
  changesMy: [
      "ဘာကြောင့် ဖြစ်ရတာလဲ — BOC လို အများပြင်ဆိုင်ရဲ့ မီနူးဈေးနှုန်း တင်တာက တစ်ကြိမ်တည်း ကြိုးစားပြီး မအောင်ရင် ပျောက်သွားလို့ Wi-Fi ရှိရက်နဲ့ မအောင်မြင်ပါ ပြနေခဲ့ပါတယ်။",
      "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — မအောင်ရင် စက်ထဲမှာ သိမ်းထားပြီး အလိုအလျောက် ထပ်တင်ပေးပါမည်။ အင်တာနက်ကို အပြစ်မတင်တော့ပါ။",
      "စမ်းသပ်စစ်ဆေးမှု ရလဒ် — သိမ်းထားတာ၊ အောင်ရင် ရှင်းတာ၊ မအောင်ရင် ဆက်စောင့်တာကို စမ်းသပ်ချက်အားလုံးနဲ့ build နဲ့အတူ စစ်ဆေးထားပါသည်။ ဖုန်းအစစ်မှာ ထပ်စစ်ဖို့ လိုပါသေးသည်။",
],
  changesEn: [
      "Root cause — a public shop menu price update (like BOC) was a single attempt with no queue, so one failed write was lost and showed failure even with Wi-Fi on.",
      "How it was fixed — a failed menu update is now saved on this device and retried automatically until it lands. The message no longer blames your connection.",
      "Verification — queue persistence, clearing on success, and keeping failures queued were checked alongside the full test suite and the build. A real-phone check is still needed.",
],
  changesTh: [],
  changesZh: [],
};
