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

export const CURRENT_APP_VERSION = 'v7.7.89';
export const CURRENT_BUILD_NUMBER = 498;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.7.89',
  buildNumber: 498,
  releaseDate: '2026-12-21',
  releaseTime: '3:00 PM (MMT)',
  titleMy: "ပုံလေးတွေ မပျောက်တော့ပါ၊ အပြာရောင် ? မပေါ်တော့ပါ",
  titleEn: "Category pictures stay, no more blue question marks",
  tag: 'fix',
  tagLabelMy: 'ပြင်ဆင်ချက်',
  tagLabelEn: 'Fix',
  descriptionMy: "Update လုပ်တိုင်း ဖုန်းထဲက အမျိုးအစားပုံလေးတွေ ပျက်မသွားတော့ပါ။ ပုံတစ်ပုံ တင်မရရင်လည်း အပြာရောင် ? အစား အရောင်ပါ သင်္ကေတလေး ပြပြီး နောက်ကွယ်က ပြန်ကြိုးစားပါတယ်။",
  descriptionEn: "An update no longer throws away the category pictures already on the phone. If a picture still cannot load, its coloured symbol shows instead of a blue question mark while it retries quietly.",
  changesMy: [
      "ဘာကြောင့် ဖြစ်ရတာလဲ — ပုံဖိုင်တွေ အွန်လိုင်းမှာ အကောင်းအတိုင်း ရှိနေခဲ့ပါတယ်။ ပြဿနာက အက်ပ်ထဲမှာပါ — Version အသစ် တင်တိုင်း အဟောင်း Cache တစ်ခုလုံး ဖျက်ပစ်ခဲ့လို့ ဖုန်းက ဒေါင်းထားပြီးသား အမျိုးအစားခွဲပုံလေးတွေ (ပုံ ၄၆၃ ပုံထဲက အများစု) အကုန်ပျောက်ပြီး ပြန်ဒေါင်းရပါတယ်။ တစ်ရက်အတွင်း Update ၄ ခါ ဖြစ်ပြီး ဖုန်းလိုင်း နှေးနေချိန်မှာ ပုံတွေ ပြန်မရတော့ အပြာရောင် ? တွေ ပေါ်လာတာပါ။",
      "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — ပုံတွေနဲ့ Font တွေကို Update က ဘယ်တော့မှ မဖျက်တဲ့ သီးခြား အမြဲတမ်း Cache ထဲ ပြောင်းထားပါတယ်။ ဒီ Version တင်တဲ့အခါ ဖုန်းထဲမှာ ရှိပြီးသား ပုံတွေကို အဲဒီ Cache ထဲ အရင် ကူးယူပြီးမှ အဟောင်းကို ဖျက်ပါတယ်။ ပုံတစ်ပုံ တင်မရရင် ဒါမှမဟုတ် ကြာနေရင် အပြာရောင် ? မပြတော့ဘဲ အမျိုးအစားရဲ့ အရောင်ပါ သင်္ကေတလေး ချက်ချင်းပြပြီး နောက်ကွယ်က အချိန်ခြားပြီး ပြန်ကြိုးစားပါတယ်။ စာရင်း၊ အမျိုးအစားရွေးတဲ့နေရာ၊ မှတ်စု၊ ကြောင်လေးတို့ပုံနဲ့ အကောင့်ပုံအထိ အကုန်လုံး ဒီစည်းကမ်း တစ်ခုတည်းပါ။",
      "စမ်းသပ်စစ်ဆေးမှု ရလဒ် — နောက်ခံ သိမ်းဆည်းစနစ်အစစ်ကို စမ်းသပ်ချက်ထဲ တိုက်ရိုက် မောင်းပြီး အဟောင်း Cache ထဲက ပုံကို Update ပြီးနောက် အင်တာနက်မရှိဘဲ ပြန်ရတာ၊ ပုံတွေ တင်မရအောင် ပိတ်ထားတဲ့အခါ စာရင်းမျက်နှာမှာ ? တစ်ခုမှ မပေါ်ဘဲ အရောင်ပါ သင်္ကေတတွေ ပေါ်တာ၊ မျက်နှာအားလုံး Bar မြဲပြီး ဘေးတိုက် Scroll မရှိတာ၊ စမ်းသပ်ချက်အားလုံးနဲ့ build စစ်ဆေးထားပါသည်။ ဖုန်းအစစ်မှာ ထပ်စစ်ဖို့ လိုပါသေးသည်။",
    ],
  changesEn: [
      "Root cause — the picture files online were fine the whole time. The fault was in the app: every update deleted the whole old cache, so the subcategory pictures the phone had already downloaded (most of 463 pictures) were thrown away and had to be fetched again. Four updates in about a day, then a slow phone connection, and the pictures that could not come back showed as blue question marks.",
      "How it was fixed — pictures and fonts now live in their own permanent cache that no update deletes, and this version first copies the pictures already on the phone into it before the old cache goes. If a picture still fails or hangs, its coloured category symbol shows at once instead of a blue question mark while the picture retries quietly with backoff. Records, the icon picker, Journal, the mascots and the account photo all follow the same one rule.",
      "Verification — the real background cache code was run inside the tests: a picture from the old cache is still served offline after the update, Records rendered with every picture blocked shows coloured symbols and not one broken mark, every view keeps its bars pinned with no sideways scroll, alongside the full test suite and the build. A real-phone check is still needed.",
    ],
  changesTh: [],
  changesZh: [],
};
