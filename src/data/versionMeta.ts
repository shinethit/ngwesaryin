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

export const CURRENT_APP_VERSION = 'v7.7.96';
export const CURRENT_BUILD_NUMBER = 505;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.7.96',
  buildNumber: 505,
  releaseDate: '2026-12-22',
  releaseTime: '12:30 PM (MMT)',
  titleMy: "မျှဝေအိတ် အဖွဲ့ဝင် မြင်ရပြီ၊ ထည့်သူနာမည်လည်း ပေါ်ပြီ",
  titleEn: "Shared wallet members can see the wallet, adder names show",
  tag: 'fix',
  tagLabelMy: 'ပြင်ဆင်ချက်',
  tagLabelEn: 'Fix',
  descriptionMy: "မျှဝေခံရသူက အကောင့် နောက်မှ ဖွင့်ရင်လည်း မျှဝေအိတ်ကို မြင်ရပြီး စာရင်း ထည့်လို့ ရပါပြီ။ မှတ်တမ်း ထည့်သူနာမည်လည်း အလိုအလျောက် ပါလာပါပြီ။",
  descriptionEn: "If you were invited to a shared wallet before opening your account, the wallet now appears and you can add records. The adder name is also filled in automatically.",
  changesMy: [
      "ဘာကြောင့် ဖြစ်ရတာလဲ — အိတ်မျှဝေချိန်မှာ ဖိတ်ခံရသူ အကောင့် မရှိသေးရင် ဖိတ်ကြားချက်က မချိတ်မိဘဲ ကျန်ခဲ့ပြီး အကောင့် ဖွင့်ပြီးနောက်လည်း ပြန်မချိတ်လို့ မျှဝေအိတ် မပေါ်၊ စာရင်း ထည့်ရင် ခွင့်မရှိလို့ ပြခဲ့ပါတယ်။ ထည့်သူနာမည်လည်း မပို့မိရင် လွတ်နေခဲ့ပါတယ်။",
      "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — အကောင့် ဖွင့်ချိန်နဲ့ ဝင်ချိန်မှာ ဖိတ်ကြားချက်ကို အလိုအလျောက် ချိတ်ပေးပြီး မျှဝေအိတ် ချက်ချင်း ပေါ်ပါတယ်။ မှတ်တမ်း ထည့်တိုင်း ထည့်သူနာမည်ကို Cloud က အလိုအလျောက် ဖြည့်ပေးပါတယ်။",
      "စမ်းသပ်စစ်ဆေးမှု ရလဒ် — ဖိတ်ပြီးမှ အကောင့်ဖွင့်တဲ့ အခြေအနေ၊ အဖွဲ့ဝင် စာရင်းထည့်တာ၊ ထည့်သူနာမည် ပေါ်တာကို စမ်းသပ်ချက်အသစ်တွေနဲ့ စစ်ထားပါသည်။ ဖုန်းအစစ်မှာ ထပ်စစ်ဖို့ လိုပါသေးသည်။",
    ],
  changesEn: [
      "Root cause — if the invited person had no account yet when the wallet was shared, the invitation stayed unlinked and was never claimed after they registered, so the shared wallet never appeared and adding a record was refused. The adder name also stayed empty when it was not sent.",
      "How it was fixed — invitations now link automatically when the account is created and when signing in, so the shared wallet appears right away. The adder name is filled in automatically for every new record.",
      "Verification — invite-before-register, member adding a record, and the adder name showing are covered by new tests. A real-phone check is still needed.",
    ],
  changesTh: [],
  changesZh: [],
};
