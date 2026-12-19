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

export const CURRENT_APP_VERSION = 'v7.7.69';
export const CURRENT_BUILD_NUMBER = 478;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.7.69',
  buildNumber: 478,
  releaseDate: '2026-12-19',
  releaseTime: '6:00 PM (MMT)',
  titleMy: "Bar ကပ်နေတာနဲ့ အလိုအလျောက် Sync",
  titleEn: "Pinned bars and automatic sync",
  tag: 'fix',
  tagLabelMy: 'ပြင်ဆင်ချက်',
  tagLabelEn: 'Fix',
  descriptionMy: "Bar နှစ်ခုလုံး အမြဲကပ်နေပြီး စာရင်းတွေ အလိုအလျောက် ချက်ချင်း sync ဖြစ်ပါပြီ။",
  descriptionEn: "Both bars stay pinned and entries now sync automatically at once.",
  changesMy: [
      "ဘာကြောင့် ဖြစ်ရတာလဲ — ကွန်ပျူတာမှာ အောက်ခြေ bar က စာမျက်နှာအဆုံးမှာသာ ပေါ်ပြီး၊ စာရင်းသွင်းပြီးရင် တခြား device မှာ ကိုယ်တိုင် Sync နှိပ်မှ ဒါမှမဟုတ် မိနစ်အနည်းငယ်ကြာမှ ပေါ်လာပါသည်။ အလိုအလျောက် ဆွဲယူတဲ့စနစ် မရှိတာ၊ မအောင်မြင်ရင် ပြန်ကြိုးစားချိန် ကြာတာ၊ ပို့ပြီးကြောင်း အမှတ်အသား မရှင်းတာတို့ ကြောင့်ဖြစ်ပါသည်။",
      "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — ကွန်ပျူတာနဲ့ tablet မှာ အပေါ် bar ရော အောက်ခြေ bar ပါ မျက်နှာပြင်မှာ အမြဲကပ်နေပါပြီ၊ ဖုန်းပုံစံ မပြောင်းပါ။ Data စာမျက်နှာနဲ့ တခြားစာမျက်နှာတွေ မျက်နှာပြင်ကျယ်သလောက် ကျယ်ကျယ်သုံးပြီး ကတ်တွေ တန်းပိုခွဲပြပါသည်။ စာရင်းသွင်း၊ ပြင်၊ ဖျက်တိုင်း ချက်ချင်း အလိုအလျောက် ပို့ပြီး၊ app ဖွင့်ထားချိန် ၁၅ စက္ကန့်တစ်ခါ တခြား device က အပြောင်းအလဲတွေကို အလိုအလျောက် ဆွဲယူပါသည်။ App ကို ပြန်ဖွင့်ချိန်၊ အင်တာနက်ပြန်ရချိန်မှာလည်း ချက်ချင်း sync လုပ်ပြီး၊ မအောင်မြင်ရင် ခဏအတွင်း ပြန်ကြိုးစားပါသည်။ ပို့ပြီးတာနဲ့ pending အမှတ်အသား ချက်ချင်း ရှင်းသွားပါပြီ။ ကိုယ်တိုင် Sync နှိပ်စရာ မလိုတော့ပါ။",
      "စမ်းသပ်စစ်ဆေးမှု ရလဒ် — bar ကပ်နေတာ၊ မျက်နှာပြင်အရွယ်အလိုက် အကျယ်၊ အလိုအလျောက် ပို့/ဆွဲ sync နဲ့ အမှတ်အသား ရှင်းတာ စမ်းသပ်ချက် အသစ်တွေနဲ့ စမ်းသပ်ချက်အားလုံး၊ build ပါ စစ်ဆေးထားပါသည်။ ဖုန်းအစစ်မှာ အလိုအလျောက် sync ချက်ချင်းရောက်တာ ထပ်စစ်ဖို့ လိုပါသေးသည်။",
    ],
  changesEn: [
      "Root cause — on computer the bottom bar only appeared at the very end of the page, and an entry made on one device only showed on another after manual Sync or minutes of waiting: there was no automatic pull, retries waited too long, and the pending badge was not cleared when a send was confirmed.",
      "How it was fixed — on computer and tablet both the top and bottom bars now stay pinned on screen; the phone layout is unchanged. The Data page and other wide pages use the full screen width with more card columns. every create, edit and delete is sent automatically at once, and while the app is open it pulls other devices' changes every 15 seconds. It also syncs immediately when you return to the app or the internet comes back, retries quickly after a failure, and clears the pending badge as soon as a send is confirmed. No manual Sync needed.",
      "Verification — new tests cover the pinned bars, screen-width layout, automatic push/pull sync and badge clearing, alongside the full test suite and build. Immediate auto-sync on a real phone still needs a phone check.",
    ],
  changesTh: [],
  changesZh: [],
};
