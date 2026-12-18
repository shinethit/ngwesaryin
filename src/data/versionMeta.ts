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

export const CURRENT_APP_VERSION = 'v7.7.49';
export const CURRENT_BUILD_NUMBER = 458;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.7.49',
  buildNumber: 458,
  releaseDate: '2026-12-18',
  releaseTime: '7:00 AM (MMT)',
  titleMy: "Desktop + ခလုတ်၊ ကဏ္ဍခွဲ အိုင်ကွန်နှင့် Dashboard",
  titleEn: "Desktop + button, sub-category icons and Dashboard",
  tag: 'feature',
  tagLabelMy: 'Feature အသစ်',
  tagLabelEn: 'New Feature',
  descriptionMy: "Desktop + ခလုတ်၊ ကဏ္ဍခွဲ အိုင်ကွန်များနှင့် Dashboard အဆင့်မြှင့်တင် ပေါင်းစည်းထားပါတယ်။",
  descriptionEn: "Desktop + button, sub-category icons and the Dashboard upgrade combined.",
  changesMy: [
    "Desktop ပင်မလက်ကျန်ကတ်နှင့် စာရင်းစာမျက်နှာတွင် ဖုန်းနှင့်အတူ + ခလုတ် ထည့်ထားပါသည် — မှတ်စု၊ ဝင်ငွေ၊ အကြွေး၊ ထွက်ငွေ၊ ငွေစု အားလုံး ပါပါသည်။",
    "အပေါ်ထောင့်က \"ထည့်မည်\" နှင့် ဘေးဘားက \"+ မှတ်တမ်းသစ်\" ခလုတ်အပိုများ ဖြုတ်ထားပါသည်။",
    "ထပ်နေသော \"ကား ပြင်/ထိန်းစရိတ်\" ကဏ္ဍကို \"ယာဉ်စီမံခန့်ခွဲမှု\" အောက်သို့ ပေါင်းပြထားပါသည် — မှတ်တမ်းများ၊ ပမာဏများ လုံးဝ မပျောက်ပါ။",
    "စာရင်းတန်းများတွင် ကဏ္ဍခွဲရှိလျှင် ကဏ္ဍခွဲ အိုင်ကွန်၊ မရှိလျှင် ကဏ္ဍ အိုင်ကွန် ပြပါသည်။",
    "ကဏ္ဍ ထည့်/ပြင် ဖောင်ထဲမှာပင် ကဏ္ဍခွဲတိုင်း၏ အိုင်ကွန် ရွေးနိုင်ပါပြီ။",
    "ဖုန်းမျက်နှာပြင် မပြောင်းပါ။",
    "Dashboard စနစ် အဆင့်မြှင့်ထားပါသည်။",
    "အကြံပြုချက် ပြန်ကြားမှုနှင့် ခွဲခြမ်းစိတ်ဖြာချက် ပါလာပါပြီ။",
  ],
  changesEn: [
    "Desktop Home balance card and Records now have the same + button as the phone — Journal, Income, Debt, Expense and Savings.",
    "The redundant top-corner Add and rail New Record buttons are removed.",
    "The duplicate car-repair category now shows under Vehicle Management — every record and amount is kept.",
    "Record rows show the sub-category icon when there is one, else the category icon.",
    "Sub-category icons can be chosen right in the add/edit category form.",
    "The phone layout is unchanged.",
    "The Dashboard system has been upgraded.",
    "Feedback replies and analytics added.",
  ],
  changesTh: [],
  changesZh: [],
};
