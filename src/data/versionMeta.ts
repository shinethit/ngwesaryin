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

export const CURRENT_APP_VERSION = 'v7.7.97';
export const CURRENT_BUILD_NUMBER = 506;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.7.97',
  buildNumber: 506,
  releaseDate: '2026-12-22',
  releaseTime: '1:30 PM (MMT)',
  titleMy: "အကောင့်မျက်နှာ ရှင်းလင်းသွားပါပြီ",
  titleEn: "The account screen is clear and simple now",
  tag: 'fix',
  tagLabelMy: 'ပြင်ဆင်ချက်',
  tagLabelEn: 'Fix',
  descriptionMy: "နားမလည်နိုင်တဲ့ ID တွေ မပေါ်တော့ဘဲ ပိုက်ဆံအိတ် မျှဝေပုံကို တစ်ကြောင်းတည်း ရှင်းရှင်းလင်းလင်း ပြထားပါတယ်။",
  descriptionEn: "Confusing IDs are gone, and how to share a wallet is explained in one clear line.",
  changesMy: [
      "ဘာကြောင့် ဖြစ်ရတာလဲ — အကောင့်မျက်နှာမှာ နောက်ကွယ်က Workspace ID ကို ပြထားပြီး အခြားသူရဲ့ ID ရိုက်ထည့်ဖို့ပါ တောင်းထားလို့ သာမန်အသုံးပြုသူတွေ နားမလည်ဘဲ ရှုပ်ထွေးခဲ့ပါတယ်။ ရှင်းပြစာကလည်း သုံးနေရာ ထပ်နေခဲ့ပါတယ်။",
      "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — Workspace ID ကို နောက်ကွယ်မှာပဲ ထားပြီး မျက်နှာပြင်မှာ လုံးဝ မပြတော့သလို ရိုက်ထည့်ဖို့လည်း မတောင်းတော့ပါ။ ပူးပေါင်းအသုံးပြုခြင်းမှာ ရှင်းပြစာ တစ်ကြောင်းတည်းနဲ့ ပိုက်ဆံအိတ်များသို့ သွားတဲ့ ခလုတ် ပါပြီး ပိုက်ဆံအိတ်ကတ်ရဲ့ Share ခလုတ်ကနေ အီးမေးလ်ဖြင့် ဖိတ်ခေါ်ရပါမယ်။ သင့်ထံ မျှဝေထားသူစာရင်းနဲ့ Premium၊ Cloud သိမ်း/ဆွဲ၊ VPN ပြန်ချိတ်နဲ့ အကောင့်ထွက်ခလုတ်တွေက နဂိုအတိုင်း ရှိပါတယ်။",
      "စမ်းသပ်စစ်ဆေးမှု ရလဒ် — ID မပေါ်တော့တာ၊ ရှင်းပြစာ တစ်ကြောင်းတည်းဖြစ်တာ၊ ပိုက်ဆံအိတ်များသို့ သွားခလုတ် အလုပ်လုပ်တာနဲ့ မျက်နှာအားလုံး Bar မြဲပြီး ဘေးတိုက် Scroll မရှိတာကို စမ်းသပ်ချက်အားလုံးနဲ့ build စစ်ဆေးထားပါသည်။ ဖုန်းအစစ်မှာ ထပ်စစ်ဖို့ လိုပါသေးသည်။",
    ],
  changesEn: [
      "Root cause — the account screen showed a backend Workspace ID and even asked users to type an ID from someone else, which ordinary users cannot understand. The explanation was also repeated in three places.",
      "How it was fixed — Workspace IDs now stay in the backend only: they are never shown and never asked for. Sharing shows one clear line plus a button to Wallets, where each wallet card's Share button invites by email. The shared-with-you list, Premium, Cloud save/pull, VPN reconnect and sign-out are unchanged.",
      "Verification — no ID shown or asked, one explanation line, the Go to Wallets button, and every view with bars pinned and no sideways scroll were checked alongside the full test suite and the build. A real-phone check is still needed.",
    ],
  changesTh: [],
  changesZh: [],
};
