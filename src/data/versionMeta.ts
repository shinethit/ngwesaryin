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

export const CURRENT_APP_VERSION = 'v7.6.96';
export const CURRENT_BUILD_NUMBER = 410;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.6.96',
  buildNumber: 410,
  releaseDate: '2026-12-11',
  releaseTime: '12:00 PM (MMT)',
  titleMy: "Entry ဖောင်ထဲက စုငွေအိုးရွေးခြင်းနဲ့ စာရင်းညှိချက် ဦးတည်ချက် pill",
  titleEn: "Savings-pot picker in the entry form and reconcile direction pills",
  tag: 'feature',
  tagLabelMy: 'Feature အသစ်',
  tagLabelEn: 'New Feature',
  descriptionMy: "ထွက်ငွေ Entry ဖောင်ထဲမှာပင် စုငွေအိုးကို ရွေးပြီး ငွေ ထည့်နိုင်ပါပြီ — ကဏ္ဍကို အလိုအလျောက် သတ်မှတ်ပါတယ်။ စာရင်းညှိချက် စာကြောင်းများတွင်လည်း ပိုငွေ/လိုငွေ ဦးတည်ချက် pill ပေါ်လာပါပြီ — စုစုပေါင်း တွက်နည်းကို မထိထားပါ။",
  descriptionEn: "The expense entry form itself can now send money to a savings pot — the category is set automatically. Reconcile lines also show a surplus/deficit direction pill now — the totals rules are untouched.",
  changesMy: [
    "ဘာကြောင့် ဖြစ်ရတာလဲ — Entry ဖောင်ထဲတွင် စုငွေအိုး ရွေးစရာ မရှိခဲ့ပါ — အိုးထဲ ငွေထည့်ရန် Wallet Tab / Budget Tab ၏ အတွင်းအဆင့်များသို့ သွားရပြီး၊ စာရင်းညှိချက် စာကြောင်းများတွင်လည်း ပိုငွေ/လိုငွေ ဦးတည်ချက် pill မပေါ်ခဲ့ပါ။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — ထွက်ငွေ Entry ဖောင်တွင် ကဏ္ဍရွေးချယ်မှုအောက်၌ 'စုငွေအိုးထဲ ထည့်မည်' ခလုတ် ထည့်ထားပါပြီ — ဖွင့်ထားသော အိုးရှိမှသာ ပေါ်ပြီး၊ ဖွင့်လိုက်လျှင် ကဏ္ဍကို အလိုအလျောက် သတ်မှတ်ကာ ရွေးထားသော အိုးထဲသို့ ငွေ အမှန်တကယ် ရွေ့သွားပါတယ်။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — အိုးသို့ လွှဲသော မှတ်တမ်းကို ရှိပြီးသား ပုံစံအတိုင်း ဖန်တီးပါတယ် — ထွက်ငွေ၊ `[စုငွေအိုး: အမည်]` မှတ်ချက်၊ အိုးထဲ contribution ပေါင်းထည့်ခြင်းတို့နဲ့အတူ၊ ခွဲ/ပစ္စည်း/ဆိုင်အမည် မပါဘဲ၊ Wallet Tab လမ်းကြောင်းကိုလည်း အရင်အတိုင်း ထားပါတယ်။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — စာရင်းညှိချက် စာကြောင်း ဖန်တီးသည့် နေရာ နှစ်ခုလုံးတွင် ဦးတည်ချက် ကဏ္ဍခွဲကို သတ်မှတ်ပေးလိုက်ပါပြီ — ပိုငွေဆို 'ပိုငွေညှိချက်'၊ လိုငွေဆို 'လိုငွေညှိချက်' pill ပေါ်လာပြီး၊ စုစုပေါင်း တွက်နည်းကို လုံးဝ မထိထားပါ။",
    "စမ်းသပ်စစ်ဆေးမှု ရလဒ် — အိုးရွေးချယ်မှု ပေါ်/မပေါ် အခြေအနေများ၊ အိုးလွှဲမှတ်တမ်း ပုံစံ၊ ညှိချက် ကဏ္ဍခွဲအမှတ်အသားနှင့် စုစုပေါင်း ဖယ်ထုတ်မှု မပြောင်းလဲခြင်းတို့ကို အလိုအလျောက် စစ်ဆေးအတည်ပြုထားပါတယ် — ဖုန်းပေါ်မှာ တိုက်ရိုက် စစ်ဆေးရန် ကျန်နေပါသေးတယ်။",
  ],
  changesEn: [
    "Root cause — the entry form had no savings-pot choice — sending money to a pot meant digging through the Wallet or Budget tab — and reconcile lines never showed a surplus/deficit direction pill.",
    "How it was fixed — the expense entry form now has an 'Add to a savings pot' switch under the category picker — it appears only when an open pot exists, and switching it on sets the category automatically and really moves the money into the chosen pot.",
    "How it was fixed — a pot transfer is built with the existing shape — an expense, a '[စုငွေအိုး: name]' note, and a contribution appended to the pot — with no splits, items or shop name, and the Wallet Tab path is left exactly as it was.",
    "How it was fixed — both reconcile creation sites now stamp the direction sub-category — surplus lines show a 'Surplus Adjustment' pill and deficit lines a 'Deficit Adjustment' pill — with the totals rules left completely untouched.",
    "Verification — the picker show/hide conditions, the pot-transfer record shape, the reconcile sub-category stamping and the unchanged totals exclusion were checked with automated tests — a direct check on a phone is still owed.",
  ],
  changesTh: [],
  changesZh: [],
};
