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

export const CURRENT_APP_VERSION = 'v7.7.20';
export const CURRENT_BUILD_NUMBER = 429;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.7.20',
  buildNumber: 429,
  releaseDate: '2026-12-15',
  releaseTime: '6:00 PM (MMT)',
  titleMy: "အရောင် 60-30-10 စနစ်",
  titleEn: "60-30-10 color discipline",
  tag: 'fix',
  tagLabelMy: 'ပြင်ဆင်ချက်',
  tagLabelEn: 'Fix',
  descriptionMy: "အရောင်စနစ်ကို 60-30-10 စည်းကမ်းနဲ့ ပြန်ညှိထားပါတယ် — neutral 60%၊ secondary 30%၊ accent 10% က အဓိက action အတွက်သာ။",
  descriptionEn: "Colour system retuned to the 60-30-10 rule — 60% neutral, 30% secondary, 10% accent for the one primary action.",
  changesMy: [
    "Neutral အရောင်တွေကို accent hue 4% tint လုပ်ထားလို့ screen က ရည်ရွယ်ချက်ရှိရှိ နွေးလာပါတယ်။",
    "ဝင်ငွေ/ထွက်ငွေ အရောင်က ဂဏန်းနှင့် အမှတ်အသားမှာပဲ ကျန်ပြီး card နောက်ခံတွေ neutral ဖြစ်သွားပါတယ်။",
    "Amber အပြည့်အရောင်က VIP/Premium အတွက်သာ ကျန်ပြီး warning တွေ neutral ဖြစ်သွားပါတယ်။",
    "Gradient တွေ single-hue ဖြစ်သွားလို့ screen တစ်ခုမှာ အဓိက action ထင်ရှားလာပါတယ်။",
    "Dark mode မှာလည်း pastel surface တွေ neutral ဖြစ်သွားပါတယ်။",
  ],
  changesEn: [
    "Neutrals are tinted with 4% of the accent hue, so screens feel intentionally warm.",
    "Income/expense colour now lives on the number and marker only; card surfaces are neutral.",
    "Full amber is reserved for VIP/Premium; warnings are neutral.",
    "Gradients are single-hue, so the primary action stands out on every screen.",
    "Dark-mode pastel surfaces are neutralised too.",
  ],
  changesTh: [],
  changesZh: [],
};
