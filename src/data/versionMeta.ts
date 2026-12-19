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

export const CURRENT_APP_VERSION = 'v7.7.71';
export const CURRENT_BUILD_NUMBER = 480;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.7.71',
  buildNumber: 480,
  releaseDate: '2026-12-20',
  releaseTime: '4:00 AM (MMT)',
  titleMy: "ပိုက်ဆံအိတ် ပိုင်ဆိုင်မှု စစ်ဆေးချက်",
  titleEn: "Wallet ownership check",
  tag: 'security',
  tagLabelMy: 'လုံခြုံရေး',
  tagLabelEn: 'Security',
  descriptionMy: "ကိုယ့်ပိုက်ဆံအိတ် မဟုတ်ရင် စာရင်း လက်မခံတော့ပါ။",
  descriptionEn: "Entries are no longer accepted into a wallet that is not yours.",
  changesMy: [
      "ဘာကြောင့် ဖြစ်ရတာလဲ — ကိုယ့်ပိုက်ဆံအိတ် မဟုတ်တဲ့၊ ဒါမှမဟုတ် မရှိတဲ့ ပိုက်ဆံအိတ် အမှတ်အသားနဲ့ စာရင်းသွင်းရင် Cloud က လက်ခံပြီး စာရင်း ဖန်တီးပေးနေတာ တွေ့ရပါသည်။ တခြားသူရဲ့ စာရင်းတွေ ထိခိုက်တာ မရှိပေမယ့် မမှန်တဲ့ ပိုက်ဆံအိတ်ထဲ စာရင်း ဝင်သွားနိုင်တဲ့ အပေါက် ဖြစ်ပါသည်။",
      "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — စာရင်းသွင်း၊ ပြင်၊ လွှဲ၊ အစုလိုက် ပို့တဲ့ လမ်းကြောင်း အားလုံးမှာ ပိုက်ဆံအိတ်က ကိုယ်ပိုင် ဒါမှမဟုတ် မျှဝေထားတဲ့ ပိုက်ဆံအိတ်ရဲ့ အဖွဲ့ဝင် ဖြစ်မှ လက်ခံအောင် ပိတ်လိုက်ပါပြီ။ မမှန်တဲ့ ပိုက်ဆံအိတ်ဆိုရင် စာရင်း လုံးဝ မဖန်တီးပါ။ ရှိပြီးသား စာရင်းကို ပိုက်ဆံအိတ် မပြောင်းဘဲ ပြင်/ဖျက်တာကတော့ ဆက်ရပါသည်။",
      "စမ်းသပ်စစ်ဆေးမှု ရလဒ် — ကိုယ်ပိုင် ပိုက်ဆံအိတ်၊ မျှဝေ အဖွဲ့ဝင်၊ သူစိမ်း ပိုက်ဆံအိတ်၊ မရှိတဲ့ ပိုက်ဆံအိတ် လေးမျိုးလုံး စမ်းသပ်ချက် အသစ်နဲ့ စမ်းသပ်ချက်အားလုံး၊ build ပါ စစ်ဆေးထားပါသည်။",
    ],
  changesEn: [
      "Root cause — an entry sent with a wallet marker that was not yours, or did not exist, was still accepted and created. No other person's records were touched, but an entry could land in a wallet it did not belong to.",
      "How it was fixed — every create, edit, transfer and batch path now accepts only your own wallet or a shared wallet you are a member of. An invalid wallet creates nothing. Editing or deleting an existing entry without changing its wallet still works.",
      "Verification — new tests cover own wallet, shared member, foreign wallet and unknown wallet, alongside the full test suite and build.",
    ],
  changesTh: [],
  changesZh: [],
};
