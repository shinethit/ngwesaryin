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

export const CURRENT_APP_VERSION = 'v7.7.68';
export const CURRENT_BUILD_NUMBER = 477;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.7.68',
  buildNumber: 477,
  releaseDate: '2026-12-19',
  releaseTime: '6:00 PM (MMT)',
  titleMy: "Sync အမြန်နှုန်းနဲ့ Session တည်ငြိမ်မှု ပြင်ဆင်ချက်",
  titleEn: "Sync reliability and session stability fix",
  tag: 'fix',
  tagLabelMy: 'ပြင်ဆင်ချက်',
  tagLabelEn: 'Fix',
  descriptionMy: "စာရင်းအများအပြား ဆက်တိုက် sync လုပ်ချိန်နဲ့ session သက်တမ်းတိုးချိန် မပြတ်တောက်အောင် ပြင်ဆင်ထားပါပြီ။",
  descriptionEn: "Multiple queued entries now save cleanly in order without session timeout errors.",
  changesMy: [
      "ဘာကြောင့် ဖြစ်ရတာလဲ — စာရင်းအများကြီးကို တစ်ပြိုင်နက်တည်း Cloud ပို့ချိန်မှာ တစ်ခုနဲ့တစ်ခု တိုက်မိခြင်း၊ ဖျက်ပြီးသား မှတ်တမ်း ရက်စွဲပြောင်းပြီး ပြန်ပေါ်နိုင်ခြင်းနဲ့ ၁၅ မိနစ်တစ်ခါ session သက်တမ်းကုန်ချိန် ခဏတာ error တက်ခြင်းတို့ ဖြစ်နိုင်ပါသည်။",
      "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — စာရင်းပို့တဲ့ အလုပ်တွေကို တစ်ခုချင်း စနစ်တကျ တန်းစီပို့စေပြီး၊ ဖျက်ပြီးသား မှတ်တမ်းတွေ ရက်စွဲမတူရင်တောင် ပြန်မပေါ်အောင် တားဆီးပေးထားပါသည်။ Session သက်တမ်းမကုန်ခင် ကြိုတင်သက်တမ်းတိုးပြီး tab အများကြီးကြား လုံခြုံစွာ ညှိပေးပါတယ်။",
      "စမ်းသပ်စစ်ဆေးမှု ရလဒ် — တန်းစီရေးသားမှု mutex၊ ဖျက်ပြီးသား မှတ်တမ်း ကာကွယ်မှု၊ queue အလှည့်ကျပို့စနစ်နဲ့ session ကြိုတင်သက်တမ်းတိုး စမ်းသပ်ချက် အသစ်တွေနဲ့ စမ်းသပ်ချက် အားလုံး ဖြတ်ပြီး စစ်ဆေးထားပါသည်။",
    ],
  changesEn: [
      "Root cause — sending many queued entries at once could contend with each other, stale deleted entries with edited dates risked coming back, and expiring sessions logged brief timeout errors before renewing.",
      "How it was fixed — ledger saves are now queued cleanly in order on both device and host, deleted entries are blocked from returning across edited dates, and expiring sessions renew proactively across tabs without contention.",
      "Verification — new unit tests cover ordered locking, deletion guards, ordered queue chunks, and proactive token renewal alongside the full test suite and build.",
    ],
  changesTh: [],
  changesZh: [],
};
