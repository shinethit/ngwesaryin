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

export const CURRENT_APP_VERSION = 'v7.7.72';
export const CURRENT_BUILD_NUMBER = 481;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.7.72',
  buildNumber: 481,
  releaseDate: '2026-12-20',
  releaseTime: '4:30 AM (MMT)',
  titleMy: "မှတ်စုနဲ့ အစီအစဉ်တွေ အလိုအလျောက် ပေါ်လာအောင် ပြင်ဆင်ချက်",
  titleEn: "Notes and plans appear automatically",
  tag: 'fix',
  tagLabelMy: 'ပြင်ဆင်ချက်',
  tagLabelEn: 'Fix',
  descriptionMy: "တခြား device က မှတ်စုနဲ့ အစီအစဉ်တွေလည်း စက္ကန့်ပိုင်းအတွင်း အလိုအလျောက် ပေါ်လာပါပြီ။",
  descriptionEn: "Notes and plans from another device now also appear automatically within seconds.",
  changesMy: [
      "ဘာကြောင့် ဖြစ်ရတာလဲ — စာရင်းတွေ ချက်ချင်းရောက်လာပေမယ့် မှတ်စု (Journal) နဲ့ အစီအစဉ် (Planner) တွေက Cloud အသိပေးချက်ကို နားမထောင်ဘဲ ကိုယ်တိုင် Sync နှိပ်မှ၊ အင်တာနက် ပြန်ရမှ၊ ဒါမှမဟုတ် စာမျက်နှာ ပြန်ဖွင့်မှ ပေါ်လာပါသည်။ Login ဝင်ချိန် လုံခြုံရေး token နောက်မှ ရရင်လည်း မှတ်စုအပိုင်းက အလိုအလျောက် ဆွဲယူတဲ့စနစ်မှာ မပါဘဲ ကျန်ခဲ့ပါသည်။",
      "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — တခြား device က အပြောင်းအလဲ ရှိတာနဲ့ မှတ်စုနဲ့ အစီအစဉ်တွေကိုပါ ချက်ချင်း အလိုအလျောက် ဆွဲယူပါပြီ။ App ပြန်ဖွင့်ချိန်၊ အင်တာနက် ပြန်ရချိန်နဲ့ ပုံမှန်စစ်ဆေးချိန်တွေမှာလည်း ပါဝင်ပြီး၊ ဆက်တိုက် အပြောင်းအလဲ များရင် တစ်ခါတည်း စုစစ်ပေးလို့ မိုဘိုင်းဒေတာ မဖြုန်းပါ။ Token နောက်မှ ရရင်လည်း မှတ်စုအပိုင်း အလိုအလျောက် ပြန်တပ်ပေးပြီး၊ မပို့ရသေးတဲ့ ကိုယ့်ပြင်ဆင်မှုတွေကို ဆွဲယူတာက မဖျက်ပါ။",
      "စမ်းသပ်စစ်ဆေးမှု ရလဒ် — အပြောင်းအလဲ အသိပေးချက်၊ ဆက်တိုက်ရောက်လာမှုကို စုစစ်ပုံ၊ token နောက်ကျတဲ့ အခြေအနေနဲ့ မပို့ရသေးတဲ့ ပြင်ဆင်မှု ကာကွယ်ပုံ စမ်းသပ်ချက် အသစ်တွေနဲ့ စမ်းသပ်ချက်အားလုံး၊ build ပါ စစ်ဆေးထားပါသည်။ ဖုန်းအစစ်မှာ စက္ကန့်ပိုင်း ရောက်တာ ထပ်စစ်ဖို့ လိုပါသေးသည်။",
    ],
  changesEn: [
      "Root cause — ledger entries arrived at once, but notes (Journal) and plans (Planner) never listened for the Cloud change notification, so they only appeared after manual Sync, the internet coming back, or reopening the page. When the security token landed after sign-in, the notes section also stayed out of the automatic pull for the whole session.",
      "How it was fixed — a change on another device now pulls notes and plans automatically at once too, including when you return to the app, when the internet comes back, and on the regular checks; a burst of changes is checked once together so mobile data is not wasted. A late token now installs the notes pull as well, and a pull never erases your own edit that has not been sent yet.",
      "Verification — new tests cover the change announcement, burst coalescing, the late-token case and unsent-edit protection, alongside the full test suite and build. Seconds-level arrival on a real phone still needs a phone check.",
    ],
  changesTh: [],
  changesZh: [],
};
