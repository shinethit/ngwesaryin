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

export const CURRENT_APP_VERSION = 'v7.7.76';
export const CURRENT_BUILD_NUMBER = 485;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.7.76',
  buildNumber: 485,
  releaseDate: '2026-12-20',
  releaseTime: '10:00 AM (MMT)',
  titleMy: "ဒေတာ လုံခြုံရေး ပြင်ဆင်ချက်များ",
  titleEn: "Data-safety fixes",
  tag: 'fix',
  tagLabelMy: 'ပြင်ဆင်ချက်',
  tagLabelEn: 'Fix',
  descriptionMy: "Sync အတည်ပြုချက် အမှန်အတိုင်း၊ Backup အကုန်ပါ၊ အကြွေး မူလပိုက်ဆံအိတ်။",
  descriptionEn: "Honest sync confirmation, complete backups, debts keep their wallet.",
  changesMy: [
      "ဘာကြောင့် ဖြစ်ရတာလဲ — ကိုယ်ပိုင်ဒေတာ လုံခြုံရေးကို အသေးစိတ် ပြန်စစ်ရာမှာ အရေးကြီးတဲ့ နေရာ ငါးခု တွေ့ခဲ့ပါသည်။ ပို့ဆောင်ရန် ကျန်စာရင်းများကို ခလုတ်တစ်ချက် နှိပ်ရုံနဲ့ အတည်ပြုချက် မတောင်းဘဲ ရှင်းပစ်နိုင်ပါသည်။ စာရင်းများ Cloud သို့ တိုက်ရိုက်ပို့ရာမှာ အချို့သာ ရောက်ရင် ရောက်ပြီးသားတွေကိုလည်း အတည်မပြုဘဲ အကုန်ရောက်ပြီလို့ ပြောနိုင်ပါသည်။ စက်နှစ်ခု ပြင်ဆင်ချက် တိုက်ဆိုင်ရင် ‘ဤစက်မူ ထားမည်’ က Cloud မရောက်ဘဲ အောင်မြင်ပြီလို့ ထင်ပြီး ပဋိပက္ခကို ပိတ်ပစ်နိုင်ပါသည်။ စကားဝှက်ခတ် Backup (E2EE) မှာ ဆီမှတ်တမ်း၊ ပြုပြင်ထိန်းသိမ်းမှု၊ တာယာလေဖိအား၊ နေ့စဉ်မှတ်စုနဲ့ အခြားအချက်အလက်များ မပါဘဲ အကုန်ပါတယ်လို့ ရေးထားပါသည်။ အကြွေးပြင်ရင်လည်း ရွေးထားတဲ့ ပိုက်ဆံအိတ်က အကြွေးရဲ့ မူလပိုက်ဆံအိတ်ကို ကျော်သွားပြီး ငွေကြေးမတူရင် ပမာဏ အဓိပ္ပာယ် ပြောင်းသွားနိုင်ပါသည်။",
      "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — ပို့ဆောင်ရန် ကျန်စာရင်း ရှင်းခလုတ်က အရေအတွက် အတိအကျ ပြပြီး ဖိကိုင်အတည်ပြုမှ ရှင်းပါသည် (နေရာနှစ်ခုလုံး)။ တိုက်ရိုက်ပို့ဆောင်မှုက Cloud က တကယ်လက်ခံတဲ့ စာရင်းတွေကိုသာ အတည်ပြုပြီး ကျန်အရေအတွက်ကို အမှန်အတိုင်း ပြပါသည် — ‘၁၀၀% ရောက်ပြီ’ က ကျန်နေသေးရင် မပေါ်ပါ။ ‘ဤစက်မူ ထားမည်’ က Cloud က အတည်ပြုမှသာ အောင်မြင်ပြီး မရောက်သေးရင် ပဋိပက္ခကို မဖြေရှင်းရသေးဘဲ ဆက်ပြကာ ဤစက်မူကို မဖျက်ပါ။ Backup သုံးမျိုးလုံး (သာမန်၊ စကားဝှက်ခတ်၊ အကုန်ဖျက်ခါနီး အလိုအလျောက်) က ဖိုင်တည်ဆောက်ပုံ တစ်ခုတည်းကို သုံးလို့ စကားဝှက်ခတ် Backup မှာလည်း အကုန် ပါလာပါပြီ၊ Backup အဟောင်းတွေလည်း ဆက်ထည့်လို့ ရပါသည်။ အကြွေးပြင်ရင် မူလပိုက်ဆံအိတ်နဲ့ပဲ ပွင့်ပြီး ပိုက်ဆံအိတ် ပြောင်းတာက ကိုယ်တိုင် ရွေးမှသာ ဖြစ်ကာ ငွေကြေးမတူတဲ့ ပိုက်ဆံအိတ်သို့ ရွှေ့တာကို ရှင်းရှင်းလင်းလင်း တားပေးပါသည်။",
      "စမ်းသပ်စစ်ဆေးမှု ရလဒ် — အချို့သာ ရောက်တဲ့ ပို့ဆောင်မှု၊ မရောက်သေးတဲ့ ပဋိပက္ခ၊ အတည်ပြုချက် တောင်းတဲ့ ရှင်းလင်းမှု၊ Backup ပါဝင်ပစ္စည်း အကုန်နဲ့ အဟောင်းဖိုင် ပြန်ထည့်တာ၊ အကြွေး မူလပိုက်ဆံအိတ်နဲ့ ငွေကြေးတားမြစ်ချက် စမ်းသပ်ချက် အသစ်တွေနဲ့ စမ်းသပ်ချက်အားလုံး၊ build ပါ စစ်ဆေးထားပြီး ဖုန်းနဲ့ ကွန်ပျူတာ အရွယ်နှစ်မျိုးလုံး တိုင်းတာစစ်ဆေးထားပါသည်။ ဖုန်းအစစ်မှာ ထပ်စစ်ဖို့ လိုပါသေးသည်။",
    ],
  changesEn: [
      "Root cause — a detailed review of how your own data is kept safe found five important places. The pending sync queue could be cleared with one tap and no confirmation. A direct push to Cloud where only some records arrived could leave the arrived ones unconfirmed and still say everything was done. When two devices edited the same record, ‘keep this device’s version’ could read a failed send as success and close the conflict. The passphrase-encrypted backup omitted fuel logs, maintenance, tire pressure, Daily Notes and other data while the copy promised the full dataset. Editing a debt could also open on the globally picked wallet instead of the debt’s own, silently moving it and, in a different currency, changing what the amount means.",
      "How it was fixed — clearing pending sync work now names the exact count and needs a press-and-hold confirmation, in both places. A direct push confirms only the records Cloud actually accepted and reports the real remainder — ‘100% pushed’ never covers records still unconfirmed. ‘Keep this device’s version’ succeeds only when Cloud confirms it; otherwise the conflict stays visible and unresolved and your device copy is kept. All three backups (plain, encrypted and the automatic one before clearing everything) now share one builder, so the encrypted backup carries everything too, and older backups still restore. A debt edit always opens on its own wallet, the wallet changes only when you pick one yourself, and moving a debt to a different-currency wallet is blocked with a clear message.",
      "Verification — new tests cover a partial push, an unconfirmed conflict, the counted clear confirmation, the full backup contents and an old-shape restore, and the debt’s own wallet with the currency block, alongside the full test suite and build, measured at phone and desktop sizes. A real-phone check is still needed.",
    ],
  changesTh: [],
  changesZh: [],
};
