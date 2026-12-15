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

export const CURRENT_APP_VERSION = 'v7.7.22';
export const CURRENT_BUILD_NUMBER = 431;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.7.22',
  buildNumber: 431,
  releaseDate: '2026-12-15',
  releaseTime: '6:00 PM (MMT)',
  titleMy: "အသိပေးချက် UI ပြင်ဆင်ချက်",
  titleEn: "Notification UI cleanup",
  tag: 'fix',
  tagLabelMy: 'ပြင်ဆင်ချက်',
  tagLabelEn: 'Fix',
  descriptionMy: "အသိပေးချက် modal မှာ ထပ်နေတဲ့ ခလုတ်တွေ ဖယ်၊ စာသားချုံ့ပြီး list နေရာ ချဲ့ထားပါတယ်။",
  descriptionEn: "Notification modal deduped and trimmed, with the list given most of the screen.",
  changesMy: [
    "အသိပေးချက် list က screen ရဲ့ ၈၀% လောက် ရသွားပါတယ်။",
    "စမ်းသပ်မည် ခလုတ်နှင့် အမျိုးအစား ရွေးချယ်မှု ထပ်နေတာ ဖယ်ထားပါတယ်။",
    "ရှင်းလင်းချက်စာသားတွေ တစ်ကြောင်းစီ ချုံ့ထားပါတယ်။",
    "Push/test/per-type ဆက်တင်တွေ ခေါက်သိမ်းထားပြီး လိုမှ ဖွင့်ကြည့်လို့ရပါတယ်။",
    "Dismiss/snooze/grouping အလုပ်လုပ်ပုံ မပြောင်းပါဘူး။",
  ],
  changesEn: [
    "The notification list now gets about 80% of the screen.",
    "Removed the duplicated Test button and type selection.",
    "Explanatory text trimmed to one line each.",
    "Push, test and per-type settings are collapsed until needed.",
    "Dismiss, snooze and grouping behaviour is unchanged.",
  ],
  changesTh: [],
  changesZh: [],
};
