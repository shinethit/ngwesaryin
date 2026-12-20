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

export const CURRENT_APP_VERSION = 'v7.7.77';
export const CURRENT_BUILD_NUMBER = 486;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.7.77',
  buildNumber: 486,
  releaseDate: '2026-12-20',
  releaseTime: '9:30 AM (MMT)',
  titleMy: "အကောင့်လုံခြုံရေး တင်းကျပ်မှု",
  titleEn: "Account security hardening",
  tag: 'security',
  tagLabelMy: 'လုံခြုံရေး',
  tagLabelEn: 'Security',
  descriptionMy: "အီးမေးလ် အတည်မပြုထားတဲ့ အကောင့်က သူတစ်ပါး အကောင့်ထဲ ဝင်လို့မရတော့ပါ၊ ပိုက်ဆံအိတ် ပိုင်ရှင်စစ်ဆေးမှုလည်း တင်းကျပ်ထားပါသည်။",
  descriptionEn: "An unverified email can no longer enter someone else's account, and wallet ownership checks are stricter.",
  changesMy: [
      "ဘာကြောင့် ဖြစ်ရတာလဲ — အီးမေးလ် အတည်မပြုထားဘဲ တူညီတဲ့ အီးမေးလ်နဲ့ ဖွင့်ထားတဲ့ အကောင့်က မူလအကောင့်နဲ့ ချိတ်မိနိုင်ပြီး မျှဝေပိုက်ဆံအိတ် ဖိတ်ခေါ်မှုကိုလည်း ကြားဖြတ်ယူနိုင်ပါသည်။ မှတ်တမ်း ပြင်ဆင်ချိန် ပဋိပက္ခဖြစ်ရင် သူတစ်ပါး မှတ်တမ်း အချက်အလက် ပေါ်နိုင်ပြီး ပိုက်ဆံအိတ် အမည် ဆင်တူရုံနဲ့ မျှဝေအိတ်ထဲ ရေးနိုင်ပါသည်။",
      "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — အကောင့်ချိတ်ခြင်း၊ ဖိတ်ခေါ်မှု လက်ခံခြင်းနဲ့ အထူးအခွင့်အရေး အားလုံးကို အီးမေးလ် အတည်ပြုပြီးမှာသာ ခွင့်ပြုပါသည်။ အတည်မပြုထားတဲ့ အကောင့်က သီးခြား အကောင့်အဖြစ်သာ ဝင်နိုင်ပြီး မူလအကောင့်ကို မထိနိုင်ပါ။ မှတ်တမ်း ပဋိပက္ခမှာ ပိုင်ရှင်စစ်ဆေးမှု အရင်လုပ်ပြီး ခွင့်မရှိရင် အချက်အလက် မပြပါ။ ပိုက်ဆံအိတ် ကိုက်ညီမှုကို အတိအကျသာ စစ်ပြီး ပြင်ဆင်ချိန် သူတစ်ပါး အိတ်သို့ ရွှေ့လို့မရပါ။ စက်ပစ္စည်း မှတ်တမ်း ဖျက်ခြင်းနဲ့ အသိပေးချက် ရပ်ခြင်းမှာလည်း ပိုင်ရှင်စစ်ဆေးမှု ထည့်ထားပါသည်။",
      "စမ်းသပ်စစ်ဆေးမှု ရလဒ် — လုံခြုံရေး စမ်းသပ်ချက် အသစ်များနဲ့ စမ်းသပ်ချက်အားလုံး စစ်ဆေးထားပါသည်။",
    ],
  changesEn: [
      "Root cause — an account opened with the same email but never verified could be linked into the original account and intercept shared-wallet invitations. A record edit conflict could also reveal another person's record details, and a merely similar wallet name could write into a shared wallet.",
      "How it was fixed — account linking, invitation acceptance and special privileges now require a verified email. An unverified account signs in only as its own separate account and cannot touch the original. Edit conflicts check ownership first and reveal nothing without permission. Wallet matching is exact, and editing can no longer move a record into someone else's wallet. Device-record removal and notification unsubscribe now check ownership too.",
      "Verification — new security tests plus the full test suite were checked.",
    ],
  changesTh: [],
  changesZh: [],
};
