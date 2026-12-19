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

export const CURRENT_APP_VERSION = 'v7.7.70';
export const CURRENT_BUILD_NUMBER = 479;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.7.70',
  buildNumber: 479,
  releaseDate: '2026-12-19',
  releaseTime: '11:59 PM (MMT)',
  titleMy: "Sync ချက်ချင်းရောက်အောင် ပြင်ဆင်ချက်",
  titleEn: "Instant sync fix",
  tag: 'fix',
  tagLabelMy: 'ပြင်ဆင်ချက်',
  tagLabelEn: 'Fix',
  descriptionMy: "တခြား device က စာရင်းတွေ စက္ကန့်ပိုင်းအတွင်း အလိုအလျောက် ပေါ်လာပါပြီ။",
  descriptionEn: "Entries from another device now appear automatically within seconds.",
  changesMy: [
      "ဘာကြောင့် ဖြစ်ရတာလဲ — login ဝင်ချိန် အကောင့် အရင်ရောက်ပြီး လုံခြုံရေး token နောက်မှ ရရင် app က အလိုအလျောက် ဆွဲယူတဲ့ စနစ်ကို မတပ်မိဘဲ ကျန်ခဲ့ပြီး တခြား device က စာရင်းတွေ ကိုယ်တိုင် Sync နှိပ်မှ ဒါမှမဟုတ် မိနစ်အနည်းငယ် ကြာမှ ပေါ်လာပါသည်။ Cloud က ချက်ချင်း အသိပေးတဲ့ စနစ် ရှိပြီးသားပေမယ့် app ဘက်က နားထောင်တဲ့ အပိုင်း မပါသေးတာလည်း ပါပါသည်။",
      "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — token နောက်မှ ရရင်လည်း အလိုအလျောက် ဆွဲယူတဲ့ စနစ် ပြန်တပ်ပေးပြီး၊ Cloud အသိပေးချက်ကို app က နားထောင်ကာ စာရင်းအသစ် ရှိတာနဲ့ ချက်ချင်း ဆွဲယူပါသည်။ ၁၅ စက္ကန့်တစ်ခါ စစ်တာကိုလည်း အပြောင်းအလဲ ရှိမှ အပြည့်ဆွဲတဲ့ ပုံစံ ပြောင်းထားပြီး၊ app ဖွင့်ထားချိန် version အသစ် ရှိမရှိ ၅ မိနစ်တစ်ခါ စစ်ပေးပါသည်။ ကျန်နေတဲ့ စာရင်း ရှိစဉ် 100% လို့ မပြတော့ပါ။",
      "စမ်းသပ်စစ်ဆေးမှု ရလဒ် — token နောက်ကျမှ ရတဲ့ အခြေအနေ၊ Cloud အသိပေးချက် ဖတ်ပုံ၊ ရာခိုင်နှုန်း အမှန်ပြပုံ စမ်းသပ်ချက် အသစ်တွေနဲ့ စမ်းသပ်ချက်အားလုံး၊ build ပါ စစ်ဆေးထားပါသည်။ ဖုန်းအစစ်မှာ စက္ကန့်ပိုင်း ရောက်တာ ထပ်စစ်ဖို့ လိုပါသေးသည်။",
    ],
  changesEn: [
      "Root cause — when the account landed before the security token at sign-in, the app never installed its automatic pull, so another device's entries only appeared after manual Sync or minutes of waiting. Cloud already sent instant change notifications, but the app had no listener for them.",
      "How it was fixed — the automatic pull now installs whenever the token arrives, the app listens for Cloud change notifications and pulls within seconds, the 15-second check only pulls in full when something changed, and an open app checks for a new version every 5 minutes. The sync percentage no longer rounds up to a false 100% while a record is outstanding.",
      "Verification — new tests cover the late-token case, notification stream parsing and honest percentage, alongside the full test suite and build. Seconds-level arrival on a real phone still needs a phone check.",
    ],
  changesTh: [],
  changesZh: [],
};
