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

export const CURRENT_APP_VERSION = 'v7.7.91';
export const CURRENT_BUILD_NUMBER = 500;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.7.91',
  buildNumber: 500,
  releaseDate: '2026-12-21',
  releaseTime: '6:00 PM (MMT)',
  titleMy: "စာရင်း နှစ်ခါ မဝင်တော့ပါ၊ ပြန်ပို့လည်း တစ်ခါပဲ",
  titleEn: "No more double entries, resends count once",
  tag: 'fix',
  tagLabelMy: 'ပြင်ဆင်ချက်',
  tagLabelEn: 'Fix',
  descriptionMy: "လိုင်းမကောင်းလို့ ပြန်ပို့ရင်လည်း စာရင်း နှစ်ခါ မဝင်တော့ပါ။ ပို့နေတုန်း ပြင်လိုက်တာလည်း မပျောက်တော့ပါ။",
  descriptionEn: "Resending on a weak connection no longer enters a record twice, and an edit made while sending is no longer lost.",
  changesMy: [
      "ဘာကြောင့် ဖြစ်ရတာလဲ — လိုင်းမကောင်းချိန် စာရင်းတစ်ခု ပို့နေတုန်း ပြင်လိုက်ရင် အသစ်ပြင်ထားတာက ပျောက်သွားနိုင်ပြီး၊ ပို့ပြီးသား စာရင်းကို အဖြေမရလို့ ပြန်ပို့ရင်လည်း နှစ်ခါ ဝင်သွားနိုင်ခဲ့ပါတယ်။",
      "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — စာရင်းတစ်ခုအတွက် တန်းစီထားတာ တစ်ခုပဲ ရှိတော့ပြီး နောက်ဆုံးပြင်ထားတာက အနိုင်ရပါတယ်။ ဖျက်တာက ပြင်ထားတာကို အမြဲ အနိုင်ရပြီး ပို့နေတုန်း ပြင်ရင် အသစ်က နောက်က တန်းစီပြီး ဆက်ပို့ပါတယ်။ ပို့တိုင်းမှာ မှတ်ပုံတင်နံပါတ်တစ်ခု ပါသွားလို့ အတူတူပဲ ပြန်ပို့ရင် ရလဒ်အဟောင်းကိုပဲ ပြန်ပေးပြီး နှစ်ခါ မဝင်တော့ပါ။ နံပါတ်တူပြီး အကြောင်းအရာ မတူရင်တော့ လက်မခံဘဲ အမှားပြပါတယ်။",
      "စမ်းသပ်စစ်ဆေးမှု ရလဒ် — တန်းစီတာ ပေါင်းစည်းတာ၊ ဖျက်တာ အနိုင်ရတာ၊ ပို့နေတုန်း ပြင်တာ မပျောက်တာ၊ ပြန်ပို့ရင် တစ်ခါပဲ ဝင်တာတွေကို စမ်းသပ်ချက်အသစ်တွေနဲ့ စစ်ထားပါသည်။ ဖုန်းအစစ်မှာ ထပ်စစ်ဖို့ လိုပါသေးသည်။"
],
  changesEn: [
      "Root cause — editing a record while it was still sending on a weak connection could lose the newer edit, and resending a record whose reply never arrived could enter it twice.",
      "How it was fixed — each record now has exactly one queued send and the latest edit wins. A delete always beats an edit, and an edit made mid-send queues behind it instead of replacing it. Every send carries a registration number, so an identical resend returns the original result and never enters twice; the same number with different content is refused with an error.",
      "Verification — new tests cover queue merging, delete winning, mid-send edits surviving, and resends counting once. A real-phone check is still needed."
],
  changesTh: [],
  changesZh: [],
};
