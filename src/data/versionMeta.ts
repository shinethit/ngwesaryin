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

export const CURRENT_APP_VERSION = 'v7.7.87';
export const CURRENT_BUILD_NUMBER = 496;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.7.87',
  buildNumber: 496,
  releaseDate: '2026-12-21',
  releaseTime: '11:30 AM (MMT)',
  titleMy: "ရှာဖွေရေးစနစ်မှာ စာမျက်နှာ အစစ်အမှန် သိအောင် ပြင်ထားပါပြီ",
  titleEn: "Search engines now see the real public pages",
  tag: 'fix',
  tagLabelMy: 'ပြင်ဆင်ချက်',
  tagLabelEn: 'Fix',
  descriptionMy: "ကိုယ်ရေးအချက်အလက် မူဝါဒ စာမျက်နှာမှာ အဓိက လိပ်စာ သတ်မှတ်ပေးပြီး robots.txt နဲ့ sitemap.xml အစစ် ထည့်ထားပါသည်။",
  descriptionEn: "The privacy page now declares its main address, with a real robots.txt and sitemap.xml.",
  changesMy: [
      "ဘာကြောင့် ဖြစ်ရတာလဲ — ကိုယ်ရေးအချက်အလက် မူဝါဒ စာမျက်နှာမှာ အဓိက လိပ်စာ မသတ်မှတ်ထားလို့ လိပ်စာ နှစ်မျိုးလုံးက စာမျက်နှာ အတူတူ နှစ်ခု ဖြစ်နေတယ်လို့ ရှာဖွေရေးစနစ်က သတိပေးခဲ့ပါသည်။ robots.txt နဲ့ sitemap.xml ကလည်း ဖိုင်အစစ် မရှိလို့ အက်ပ် စာမျက်နှာကိုပဲ ပြန်ပြနေခဲ့ပါသည်။",
      "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — မူဝါဒ စာမျက်နှာမှာ www လိပ်စာကို အဓိကအဖြစ် သတ်မှတ်ပေးပြီး အများမြင် စာမျက်နှာ နှစ်ခုတည်း ပါတဲ့ sitemap.xml နဲ့ robots.txt အစစ် ထည့်ထားပါသည်။ အက်ပ် အသုံးပြုပုံ ဘာမှ မပြောင်းပါ။",
      "စမ်းသပ်စစ်ဆေးမှု ရလဒ် — ဖိုင်အသစ်တွေ ရှိတာ၊ အဓိက လိပ်စာ မှန်တာ စမ်းသပ်ချက်အသစ်နဲ့ စစ်ပြီး စမ်းသပ်ချက်အားလုံး ဖြတ်ထားပါသည်။",
    ],
  changesEn: [
      "Root cause — the privacy page declared no main address, so both hostnames looked like duplicate pages to search engines, and robots.txt and sitemap.xml had no real files, so the app page answered instead.",
      "How it was fixed — the privacy page now declares the www address as its main one, with a real robots.txt and a sitemap.xml listing only the two public pages. Nothing in the app changes.",
      "Verification — new checks cover the files and the declared address, alongside the full test suite.",
    ],
  changesTh: [],
  changesZh: [],
};
