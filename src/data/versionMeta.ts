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

export const CURRENT_APP_VERSION = 'v7.7.39';
export const CURRENT_BUILD_NUMBER = 448;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.7.39',
  buildNumber: 448,
  releaseDate: '2026-12-16',
  releaseTime: '7:30 PM (MMT)',
  titleMy: "ဆိုင်နာမည် သိမ်းဆည်းမှု",
  titleEn: "Shop name saving",
  tag: 'fix',
  tagLabelMy: 'ပြင်ဆင်ချက်',
  tagLabelEn: 'Fix',
  descriptionMy: "ဆိုင်နာမည် မပျောက်တော့၊ စာရင်း မပွားတော့ပါ။",
  descriptionEn: "Shop names stick, entries stop duplicating.",
  changesMy: [
    "ဆိုင်နာမည် စာရင်းမှာ သိမ်းထားပြီး မပျောက်တော့ပါဘူး။",
    "စာရင်း ပွားနေတာတွေ အလိုအလျောက် ရှင်းသွားပါမယ်။",
    "ဝင်ငွေ အရင်းအမြစ် မှတ်ချက်လည်း သိမ်းထားပါတယ်။",
    "ပြင်ပြီးသား စာရင်း ထပ်မပွားတော့ပါဘူး။",
    "တခြား လုပ်ဆောင်ချက် မပြောင်းပါဘူး။",
  ],
  changesEn: [
    "Shop names are saved and no longer disappear.",
    "Duplicate entries clean up automatically.",
    "Income source notes are saved too.",
    "Edited entries no longer duplicate.",
    "No other behaviour changed.",
  ],
  changesTh: [],
  changesZh: [],
};
