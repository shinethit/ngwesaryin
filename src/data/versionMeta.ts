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

export const CURRENT_APP_VERSION = 'v7.7.21';
export const CURRENT_BUILD_NUMBER = 430;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.7.21',
  buildNumber: 430,
  releaseDate: '2026-12-15',
  releaseTime: '6:00 PM (MMT)',
  titleMy: "အသိပေးချက် scroll ပြင်ဆင်ချက်",
  titleEn: "Notification scroll fix",
  tag: 'fix',
  tagLabelMy: 'ပြင်ဆင်ချက်',
  tagLabelEn: 'Fix',
  descriptionMy: "အသိပေးချက် list အောက်ဆုံးရောက်ပြီး ပြန်တက်မရတဲ့ iPhone scroll ပြဿနာ ပြင်ထားပါတယ်။",
  descriptionEn: "Fixed the iPhone notification list getting stuck after scrolling to the bottom.",
  changesMy: [
    "အသိပေးချက် list ကို အောက်ဆုံးထိ ပွတ်ပြီး ပြန်တက်လို့ရအောင် ပြင်ထားပါတယ်။",
    "iPhone မှာ scroll က နောက်က page ဆီ ကူးသွားတဲ့ ပြဿနာ ကာကွယ်ထားပါတယ်။",
    "Modal အမြင့်ကို iOS address bar နဲ့ မခုန်အောင် ညှိထားပါတယ်။",
    "အသိပေးချက် dismiss/snooze/grouping အလုပ်လုပ်ပုံ မပြောင်းပါဘူး။",
    "တခြား modal တွေနဲ့ scroll အပြုအမူ တူညီသွားပါတယ်။",
  ],
  changesEn: [
    "The notification list now scrolls back up after reaching the bottom.",
    "Fixed iOS scroll chaining from the modal to the page behind it.",
    "Modal height no longer jumps with the iOS address bar.",
    "Dismiss, snooze and grouping behaviour is unchanged.",
    "Scroll behaviour now matches the other modals.",
  ],
  changesTh: [],
  changesZh: [],
};
