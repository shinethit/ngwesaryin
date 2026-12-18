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

export const CURRENT_APP_VERSION = 'v7.7.50';
export const CURRENT_BUILD_NUMBER = 459;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.7.50',
  buildNumber: 459,
  releaseDate: '2026-12-18',
  releaseTime: '12:30 PM (MMT)',
  titleMy: "ယာဉ်စီမံ သပ်သပ်နှင့် Desktop + ခလုတ်",
  titleEn: "Vehicle Management alone and the Desktop + button",
  tag: 'feature',
  tagLabelMy: 'Feature အသစ်',
  tagLabelEn: 'New Feature',
  descriptionMy: "ကိုယ်ပိုင်ကဏ္ဍများထဲ ယာဉ်စီမံအကွက်များ မပေါ်တော့အောင် ပြင်ပြီး Desktop + ခလုတ်ကို ကတ်အလယ်မှာ ထားထားပါတယ်။",
  descriptionEn: "Custom categories no longer show vehicle fields, and the Desktop + button sits centred in the card.",
  changesMy: [
    "ကျောင်း ယာဉ် အသုံး လို ကိုယ်ပိုင်ကဏ္ဍများထဲမှာ ယာဉ်စီမံ ဆီဖိုး၊ မိုင်နှုန်း အကွက်များ မပေါ်တော့ပါ — ပုံမှန်ဖောင်ပဲ ပေါ်ပါသည်။",
    "ယာဉ်စီမံခန့်ခွဲမှုက သပ်သပ်ပဲ ဖြစ်ပါသည် — ဆီဖိုး၊ ဝန်ဆောင်မှု၊ တာယာ အကွက်များ အဲဒီကဏ္ဍမှာပဲ ပေါ်ပြီး ခရီးစရိတ်ကဏ္ဍလည်း ပုံမှန်အတိုင်း ဖြစ်ပါသည်။",
    "ငွေလွှဲ နာမည်ပါသော ကိုယ်ပိုင်ကဏ္ဍများလည်း ပုံမှန်ကဏ္ဍအတိုင်းပဲ ဖြစ်ပါသည်။",
    "Desktop လက်ကျန်ကတ်က ရွှေရောင် + ခလုတ်ကို ကတ်အပေါ်ကပ်မနေအောင် အလယ်မှာ ညီညီညာညာ ထားထားပါသည်။",
    "မှတ်တမ်းများ၊ ပမာဏများ လုံးဝ မပြောင်းပါ။ ဖုန်းမျက်နှာပြင် မပြောင်းပါ။",
  ],
  changesEn: [
    "Custom categories like school vehicle use no longer show vehicle fuel or odometer fields — just the normal form.",
    "Vehicle Management stands alone — fuel, service and tire fields appear only there, and Transport is a normal category again.",
    "Custom categories with transfer in the name also stay normal categories.",
    "The gold + button on the Desktop balance card now sits centred in the card instead of hugging the top.",
    "Every record and amount is unchanged. The phone layout is unchanged.",
  ],
  changesTh: [],
  changesZh: [],
};
