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

export const CURRENT_APP_VERSION = 'v7.7.90';
export const CURRENT_BUILD_NUMBER = 499;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.7.90',
  buildNumber: 499,
  releaseDate: '2026-12-21',
  releaseTime: '3:00 PM (MMT)',
  titleMy: "Sync Failed တွေ ရှင်းပြီး စက်အချင်းချင်း ချက်ချင်းပေါ်မည်",
  titleEn: "Sync failures clear, devices update at once",
  tag: 'fix',
  tagLabelMy: 'ပြင်ဆင်ချက်',
  tagLabelEn: 'Fix',
  descriptionMy: "ပိုက်ဆံအိတ် ရွေးချယ်မှုနဲ့ မှတ်စုဆက်တင် Cloud မှာ သိမ်းနိုင်ပြီ။ အဟောင်း Failed တွေ အလိုအလျောက် ရှင်းပြီး ချိတ်ဆက်မှု ပြန်ရတာနဲ့ စာရင်းတွေ ချက်ချင်း ပေါ်လာပါမည်။",
  descriptionEn: "The wallet pick and journal setting now store in Cloud. Old failed items clear automatically and records appear as soon as a device reconnects.",
  changesMy: [
      "ဘာကြောင့် ဖြစ်ရတာလဲ — ပိုက်ဆံအိတ် ရွေးချယ်မှုနဲ့ မှတ်စုဖွင့်/ပိတ် ဆက်တင်တွေကို Cloud မှာ သိမ်းစရာ နေရာ မရှိခဲ့လို့ ပို့တိုင်း မအောင်မြင်ဘဲ Failed စာရင်းထဲ ထပ်နေခဲ့ပါတယ်။ တစ်ခါတစ်ရံ အကောင့် ချိတ်ဆက်မှု သက်တမ်းကုန်နေချိန် ထည့်တဲ့ စာရင်းကလည်း Cloud အဓိကနေရာကို မရောက်ဘဲ တစ်ဖက်စက်မှာ မပေါ်ခဲ့ပါ။",
      "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — ဆက်တင်နှစ်ခုလုံး Cloud မှာ သိမ်းနိုင်ပြီ၊ အဟောင်း Failed တွေ အလိုအလျောက် ပြန်ပို့ပြီး ရှင်းသွားပါမည် (နောက်ဆုံးရွေးထားတာကို အဟောင်းက မဖုံးပါ)။ ချိတ်ဆက်မှု ပြတ်နေချိန် ရေးတာတွေကို တခြားနေရာ မပို့ဘဲ တန်းစီထားပြီး ပြန်ချိတ်တာနဲ့ ချက်ချင်း ပို့ပါတယ်။ ချိတ်ဆက်မှု ပြန်ရချိန် အပြောင်းအလဲ ရှိရင် အလိုအလျောက် ဆွဲယူပြီး၊ ဆွဲမရရင် သတိပေးချက် ပြပါတယ်။",
      "စမ်းသပ်စစ်ဆေးမှု ရလဒ် — ဆက်တင် သိမ်းတာ၊ အဟောင်း Failed ပြန်ပို့တာ၊ ချိတ်ဆက်မှုမရှိချိန် တန်းစီထားတာတွေကို စမ်းသပ်ချက်အသစ်တွေနဲ့ စစ်ထားပါသည်။ ဖုန်းနဲ့ ကွန်ပျူတာ အစစ်မှာ ထပ်စစ်ဖို့ လိုပါသေးသည်။"
],
  changesEn: [
      "Root cause — the wallet pick and the journal on/off setting had nowhere to be stored in Cloud, so every send failed and piled up in the failed list. A record entered while the account connection had expired could also miss the main Cloud store and never appear on the other device.",
      "How it was fixed — both settings now store in Cloud, and old failed items resend and clear automatically without an old value overwriting your latest choice. Writes made while disconnected queue instead of going elsewhere and send the moment the connection returns. Changes made during a disconnect pull automatically on reconnect, and a failed pull now shows a warning.",
      "Verification — new tests cover setting storage, old failed-item resend, and queueing while disconnected. A real phone and computer check is still needed."
],
  changesTh: [],
  changesZh: [],
};
