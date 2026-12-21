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

export const CURRENT_APP_VERSION = 'v7.7.94';
export const CURRENT_BUILD_NUMBER = 503;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.7.94',
  buildNumber: 503,
  releaseDate: '2026-12-21',
  releaseTime: '9:30 PM (MMT)',
  titleMy: "Shared Wallet မှာ ဘယ်သူ ထည့်ထားလဲ နာမည် ပေါ်ပါပြီ",
  titleEn: "Shared wallets now show who added each record",
  tag: 'fix',
  tagLabelMy: 'ပြင်ဆင်ချက်',
  tagLabelEn: 'Fix',
  descriptionMy: "မျှဝေထားတဲ့ ပိုက်ဆံအိတ်ထဲက မှတ်တမ်းတိုင်းမှာ ထည့်သူနာမည်ကို 👤 တံဆိပ်လေးနဲ့ ပြထားပါတယ် — မှတ်တမ်းစာရင်း၊ အသေးစိတ်၊ Dashboard၊ ပြက္ခဒိန်နဲ့ ရှာဖွေမှုမှာ အတူတူပဲ ဖြစ်ပြီး ကိုယ်ပိုင်အိတ်တွေမှာတော့ နဂိုအတိုင်း ရှင်းရှင်းပဲ ရှိပါတယ်။",
  descriptionEn: "Every record in a shared wallet now carries a small 👤 chip with the name of the person who added it — the same name in Records, the detail view, Dashboard, the calendars and search, while your own wallets stay exactly as clean as before.",
  changesMy: [
      "ဘာကြောင့် ဖြစ်ရတာလဲ — ထည့်သူနာမည် ပြတဲ့ တံဆိပ်က အက်ပ်ထဲမှာ ရှိပြီးသားဖြစ်ပေမဲ့ Cloud က ထည့်သူနံပါတ်ကိုသာ ပြန်ပေးပြီး နာမည် မပါလာလို့ တခြားသူ ထည့်ထားတဲ့ မှတ်တမ်းတွေမှာ နာမည် လုံးဝ မပေါ်ခဲ့ပါဘူး။ ကိုယ်ပိုင် မျှဝေအိတ်ကို ပိုင်ရှင်ကိုယ်တိုင် ကြည့်တဲ့အခါမှာလည်း မျှဝေထားတယ်လို့ မမှတ်မိတဲ့ အချက်တစ်ခု ရှိခဲ့ပြီး မှတ်တမ်းကို ပြင်လိုက်ရင် မူရင်းထည့်သူနေရာမှာ ပြင်သူ ဖြစ်သွားနိုင်ခဲ့ပါတယ်။",
      "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — မှတ်တမ်းအသစ် ထည့်တိုင်း ထည့်သူနာမည်ကို Cloud မှာပါ သိမ်းပြီး ပြန်ပေးအောင် လုပ်ထားပါတယ်၊ ပြင်လိုက်ရင်လည်း မူရင်းထည့်သူ အတိုင်းပဲ ကျန်ပါတယ်။ နာမည်တံဆိပ်လေးကို ရှိပြီးသား အတန်းထဲမှာပဲ ထည့်ထားလို့ နေရာ အပို မစားဘဲ မှတ်တမ်းစာရင်း၊ အသေးစိတ်၊ Dashboard ရွေးထားတဲ့နေ့၊ ပြက္ခဒိန် နှစ်ခုစလုံးနဲ့ ရှာဖွေမှုမှာ နာမည် အတူတူ ပေါ်ပါတယ်။ ကိုယ်ပိုင်အိတ်နဲ့ Journal / Planner မှာတော့ ဘာမှ မပြောင်းပါ။ နာမည် မသိမ်းရသေးတဲ့ အဟောင်းတွေမှာ ပိုင်ရှင် ထည့်ထားတာ သေချာရင် ပိုင်ရှင်နာမည်၊ ကိုယ်တိုင် ထည့်ထားရင် ကိုယ်တိုင်၊ မသေချာရင် ထည့်သူ မသိ လို့ပဲ အမှန်အတိုင်း ပြပါတယ် — မှန်းပြီး နာမည် မတပ်ပါ။ နာမည်ကို အဲဒီအိတ်ကို မြင်ရတဲ့ အဖွဲ့ဝင်တွေပဲ မြင်ရပြီး စာရင်းရှင်းတမ်း PDF က နဂိုအတိုင်းပါပဲ။",
      "စမ်းသပ်စစ်ဆေးမှု ရလဒ် — အဖွဲ့ဝင် အများအပြား ထည့်ထားတဲ့ မှတ်တမ်းတွေ၊ နာမည်ရှည်၊ နာမည်မသိတဲ့ အဟောင်း၊ ကိုယ်ပိုင်အိတ် မပြောင်းလဲတာ၊ ပြင်ရင် မူရင်းထည့်သူ ကျန်တာ၊ မျက်နှာအားလုံး Bar မြဲပြီး ဘေးတိုက် Scroll မရှိတာကို စမ်းသပ်ချက်အားလုံးနဲ့ build စစ်ဆေးထားပါသည်။ ဖုန်းအစစ်မှာ အဖွဲ့ဝင်အစစ်တွေနဲ့ ထပ်စစ်ဖို့ လိုပါသေးသည်။",
    ],
  changesEn: [
      "Root cause — the name chip already existed in the app, but Cloud returned only the adder identity number and never the name, so entries added by someone else showed no name at all. The owner looking at their own shared wallet was also not recognised as looking at a shared wallet, and editing a record could replace the original adder with the editor.",
      "How it was fixed — every new record now stores the adder name in Cloud as well and returns it to every member, and an edit keeps the original adder exactly as they were. The small name chip rides an existing row, so it takes no extra space, and the same name shows in Records, the detail view, the Dashboard day list, both calendars and search. Your own wallets and Journal / Planner are unchanged. where no name was stored yet, the app shows the owner name only when the owner truly added it, You for your own entries, and an honest Adder unknown when it cannot be sure — a name is never guessed. Only members who can see that wallet see the name, and the Statement PDF is unchanged.",
      "Verification — records added by several members, a long name, an unknown older record, an unchanged own wallet, an edit keeping the original adder, and every view with its bars pinned and no sideways scroll were checked alongside the full test suite and the build. A real-phone check with real members is still needed.",
    ],
  changesTh: [],
  changesZh: [],
};
