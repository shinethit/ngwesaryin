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

export const CURRENT_APP_VERSION = 'v7.7.64';
export const CURRENT_BUILD_NUMBER = 473;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.7.64',
  buildNumber: 473,
  releaseDate: '2026-12-19',
  releaseTime: '6:00 PM (MMT)',
  titleMy: "Sync နှင့် ပိုက်ဆံအိတ် တစ်နေရာတည်း",
  titleEn: "Sync and one wallet everywhere",
  tag: 'fix',
  tagLabelMy: 'ပြင်ဆင်ချက်',
  tagLabelEn: 'Fix',
  descriptionMy: "ရပ်နေတဲ့ စာရင်းတွေ ပြန်ရောက်ပြီး ရွေးထားတဲ့ အိတ်က နေရာတိုင်းမှာ လိုက်ပါမည်။",
  descriptionEn: "Stuck records go through, and the picked wallet is followed everywhere.",
  changesMy: [
    "ဘာကြောင့် ဖြစ်ရတာလဲ — စာရင်းတချို့ Cloud သို့ မရောက်ဘဲ ရပ်နေပြီး၊ ပိုက်ဆံအိတ်တစ်ခု ရွေးထားရင်လည်း ဘတ်ဂျက်အပါအဝင် နေရာတချို့မှာ အိတ်အားလုံးရဲ့ ကိန်းဂဏန်းတွေ ပြနေပါသည်။ အစီရင်ခံစာ စာမျက်နှာလည်း မလိုအပ်ဘဲ ရှည်နေပါသည်။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — ကိုယ့်စာရင်းကို ကိုယ်ပိုင်အကောင့်အဖြစ် မှန်မှန်သိပြီး၊ တပြိုင်တည်း ပို့မိလို့ တိုက်မိတဲ့ စာရင်းတွေ အလိုအလျောက် ပြန်ကြိုးစားပါမည်။ ရပ်နေခဲ့တဲ့ စာရင်းတွေလည်း ကိုယ်တိုင် နှိပ်စရာမလိုဘဲ ပြန်ပို့ပါမည်။ ပိုက်ဆံအိတ်တစ်ခု ရွေးလိုက်ရင် ဘတ်ဂျက်၊ အစီရင်ခံစာ၊ ရှာဖွေမှု၊ ယာဉ်ဆီနှင့် ပြင်ဆင်မှု၊ အကြောင်းကြားချက် အပါအဝင် ငွေနဲ့ဆိုင်တဲ့ နေရာတိုင်းမှာ အဲဒီအိတ်နဲ့ဆိုင်တာပဲ ပြပါမည်။ ဒိုင်ယာရီနှင့် အစီအစဉ်ကတော့ အကောင့်ပိုင်ရှင်နဲ့ပဲ ဆိုင်လို့ အိတ်ရွေးတာနဲ့ မပြောင်းပါ။ အားလုံးရွေးရင် အရင်အတိုင်း ဖြစ်ပါသည်။ အစီရင်ခံစာမှာ အရေးကြီး အကျဉ်းချုပ်၊ လုပ်သင့်တာများနှင့် PDF ခလုတ်က ထိပ်မှာ ရှိပြီး၊ အသေးစိတ် ကတ် ၁၁ ခုက ခလုတ်တစ်တန်းစီ ဖြစ်သွားပါသည်။ နှိပ်လိုက်ရင် အဲဒီကတ် ပွင့်လာပြီး ဘာမှ ပျောက်မသွားပါ။",
    "စမ်းသပ်စစ်ဆေးမှု ရလဒ် — ကိုယ့်စာရင်း၊ မျှဝေအိတ်၊ ခွင့်မရှိသူကို ငြင်းတာ၊ တပြိုင်တည်းပို့မိတာ၊ ရပ်နေတဲ့စာရင်း ပြန်ပို့တာ၊ အိတ်တစ်ခုရွေးပြီး နေရာတိုင်း လိုက်ပြောင်းတာ၊ အစီရင်ခံစာ ခလုတ်တိုင်း ပွင့်တာနဲ့ စမ်းသပ်ချက်အားလုံး စစ်ဆေးထားပါသည်။ မှတ်တမ်းနဲ့ အချက်အလက်များ မပျောက်ပါ။",
  ],
  changesEn: [
    "Root cause — some records were stuck on their way to the cloud, and with one wallet picked, some places including the budget still showed figures for every wallet. The Reports page was also needlessly long.",
    "How it was fixed — your own records are now recognised as your own account, records that collide when sent at the same moment retry by themselves, and records that were stuck are sent again without you tapping anything. pick one wallet and every money surface shows only that wallet: budget, reports, search, vehicle fuel and servicing, and notifications. Journal and Planner belong to the account owner, so the wallet pick never changes them. Picking all is exactly as before. in Reports the key summary, suggested steps and the PDF button stay at the top, and the 11 detail cards are now one button row each. Tap one and that card opens in place; nothing is gone.",
    "Verification — own records, shared wallets, refusing someone with no access, records sent at the same moment, stuck records coming back, one wallet followed everywhere, every Reports button opening, and the full test suite were checked. No records or data are lost.",
  ],
  changesTh: [],
  changesZh: [],
};
