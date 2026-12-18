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

export const CURRENT_APP_VERSION = 'v7.7.63';
export const CURRENT_BUILD_NUMBER = 472;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.7.63',
  buildNumber: 472,
  releaseDate: '2026-12-19',
  releaseTime: '6:00 PM (MMT)',
  titleMy: "PDF လက်ကျန် ကော်လံ",
  titleEn: "Running balance in PDF",
  tag: 'fix',
  tagLabelMy: 'ပြင်ဆင်ချက်',
  tagLabelEn: 'Fix',
  descriptionMy: "PDF မှာ လက်ကျန် ကော်လံကို ရွေးပြီး ပြနိုင်ပါပြီ။",
  descriptionEn: "The PDF can now show a running balance column.",
  changesMy: [
    "ဘာကြောင့် ဖြစ်ရတာလဲ — PDF စာရင်းရှင်းတမ်းမှာ ကာလအတွင်း စုစုပေါင်းပဲ ပြပြီး မှတ်တမ်းတစ်ခုချင်းအပြီး လက်ကျန် ဘယ်လောက်ကျန်တာ မမြင်ရပါ။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — စာရင်းရှင်းတမ်းကတ်မှာ လက်ကျန် ကော်လံ ပြမည် ခလုတ် ပါပါပြီ။ ပုံမှန် ပိတ်ထားပြီး ပိတ်ထားရင် PDF အရင်အတိုင်းပဲ ဖြစ်ပါသည်။ ဖွင့်ရင် ရက်စဉ်လိုက် ကာလအစ လက်ကျန်၊ မှတ်တမ်းတိုင်းအပြီး လက်ကျန်၊ ကာလအဆုံး လက်ကျန် ပြပြီး အရောင် ၃ မျိုး တူတူ ဖြစ်ပါသည်။ ငွေလွှဲနှင့် လက်ကျန်ညှိချက်များ မပါကြောင်း PDF မှာပဲ ရေးထားပါသည်။",
    "စမ်းသပ်စစ်ဆေးမှု ရလဒ် — ကာလအစ + ကာလအတွင်း အသားတင် = ကာလအဆုံး ကိုက်တာ၊ ပိုက်ဆံအိတ် တစ်ခု/အားလုံး၊ ငွေလွှဲ၊ မှတ်တမ်းမရှိတဲ့ ကာလ၊ -၁၊ ၀၊ ၁၀၀,၀၀၀၊ ၁၀၀,၀၀၁ အစွန်းတန်ဖိုးများနဲ့ ပိတ်ထားရင် အရင် PDF အတိုင်း ဖြစ်တာကို နမူနာ PDF များနဲ့ စစ်ဆေးထားပါသည်။ မှတ်တမ်းနဲ့ အချက်အလက်များ မပြောင်းပါ။",
  ],
  changesEn: [
    "Root cause — the PDF statement showed only the period totals, so the balance after each record could not be seen.",
    "How it was fixed — the Statement card now has a Show running balance switch. It is off by default, and off is exactly the previous PDF. On, the records print in date order with the opening balance, the balance after every record and the closing balance, in the same three colours. The PDF itself notes that transfers and balance adjustments are excluded.",
    "Verification — opening plus period net equals closing, single and all wallets, transfers, an empty period, the exact boundaries -1, 0, 100,000 and 100,001, and off returning the previous PDF were checked in sample PDFs. Records and data are unchanged.",
  ],
  changesTh: [],
  changesZh: [],
};
