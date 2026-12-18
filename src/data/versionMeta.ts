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

export const CURRENT_APP_VERSION = 'v7.7.62';
export const CURRENT_BUILD_NUMBER = 471;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.7.62',
  buildNumber: 471,
  releaseDate: '2026-12-19',
  releaseTime: '6:00 PM (MMT)',
  titleMy: "PDF လက်ကျန် အရောင် ၃ မျိုး",
  titleEn: "Three balance colours in PDF",
  tag: 'fix',
  tagLabelMy: 'ပြင်ဆင်ချက်',
  tagLabelEn: 'Fix',
  descriptionMy: "PDF လက်ကျန်မှာ ပမာဏအလိုက် အရောင် ၃ မျိုး ပြပါပြီ။",
  descriptionEn: "The PDF balance now shows three colours by amount.",
  changesMy: [
    "ဘာကြောင့် ဖြစ်ရတာလဲ — PDF စာရင်းရှင်းတမ်းမှာ ထွက်ငွေ ဝင်ငွေထက် များပြီး လက်ကျန် အနှုတ်ဖြစ်နေရင်လည်း အမည်းရောင်ပဲ ပြနေလို့ အနှုတ်ဖြစ်နေတာ သတိမထားမိနိုင်ပါ။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — PDF လက်ကျန်မှာ အရောင် ၃ မျိုး ဖြစ်ပါပြီ။ အနှုတ်ဆိုရင် အနီဖျော့ နောက်ခံနဲ့ အနီစာ၊ ၀ ကနေ ၁၀၀,၀၀၀ အထိဆိုရင် အဝါ နောက်ခံနဲ့ အနီစာ၊ ၁၀၀,၀၀၀ ကျော်ရင် အစိမ်းဖျော့ နောက်ခံနဲ့ အစိမ်းစာ ဖြစ်ပါသည်။ ဂရပ်ဖ်အလယ်က လက်ကျန်ရော ဘေးက လက်ကျန်စာရင်းပါ တူတူ ဖြစ်ပြီး ဝင်ငွေ/ထွက်ငွေ ပမာဏ အရောင်တွေ၊ အနှုတ်လက္ခဏာနဲ့ ကိန်းဂဏန်းတွေ မပြောင်းပါ။",
    "စမ်းသပ်စစ်ဆေးမှု ရလဒ် — လက်ကျန် -၁၊ ၀၊ ၁၀၀,၀၀၀၊ ၁၀၀,၀၀၁ အစွန်းတန်ဖိုးများနဲ့ အရောင် ၃ မျိုးလုံး နမူနာ PDF ထုတ်ပြီး မြင်ရတာ၊ view အားလုံးနဲ့ စမ်းသပ်ချက်အားလုံး စစ်ဆေးထားပါသည်။ မှတ်တမ်းနဲ့ အချက်အလက်များ မပြောင်းပါ။",
  ],
  changesEn: [
    "Root cause — in the PDF statement, when expense was more than income and the balance was negative, it still showed in plain black, so a negative balance was easy to miss.",
    "How it was fixed — the PDF balance now has three colours. Negative: pale red background with red text. 0 to 100,000: yellow background with red text. Over 100,000: pale green background with green text. The chart centre and the balance row beside it match, and income/expense amount colours, the minus sign and the figures are unchanged.",
    "Verification — the exact boundary balances -1, 0, 100,000 and 100,001 and all three colours were produced in sample PDFs and confirmed; every view and the full test suite were checked. Records and data are unchanged.",
  ],
  changesTh: [],
  changesZh: [],
};
