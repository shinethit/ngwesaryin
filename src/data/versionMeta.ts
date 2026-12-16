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

export const CURRENT_APP_VERSION = 'v7.7.37';
export const CURRENT_BUILD_NUMBER = 446;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.7.37',
  buildNumber: 446,
  releaseDate: '2026-12-16',
  releaseTime: '4:30 PM (MMT)',
  titleMy: "Dashboard",
  titleEn: "Dashboard",
  tag: 'fix',
  tagLabelMy: 'ပြင်ဆင်ချက်',
  tagLabelEn: 'Fix',
  descriptionMy: "dash လိပ်စာမှာ dashboard အသစ်။",
  descriptionEn: "New dashboard on the dash address.",
  changesMy: [
    "Dashboard ကို dash လိပ်စာသီးခြားမှာ ထားပါတယ်။",
    "User စာရင်းနဲ့ device တွေ စစ်လို့ ရပါတယ်။",
    "Audit မှတ်တမ်း ကြည့်လို့ ရပါတယ်။",
    "Broadcast နဲ့ activation code စီမံလို့ ရပါတယ်။",
    "တခြား လုပ်ဆောင်ချက် မပြောင်းပါဘူး။",
  ],
  changesEn: [
    "Dashboard now lives on the dash address.",
    "Review users and their devices.",
    "View the audit log.",
    "Manage broadcasts and activation codes.",
    "No other behaviour changed.",
  ],
  changesTh: [],
  changesZh: [],
};
