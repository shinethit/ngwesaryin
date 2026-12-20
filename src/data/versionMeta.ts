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

export const CURRENT_APP_VERSION = 'v7.7.79';
export const CURRENT_BUILD_NUMBER = 488;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.7.79',
  buildNumber: 488,
  releaseDate: '2026-12-20',
  releaseTime: '10:20 AM (MMT)',
  titleMy: "Cloud သို့ တကယ်ရောက်မှ အောင်မြင်ပြမည်",
  titleEn: "Synced only when the cloud confirms",
  tag: 'fix',
  tagLabelMy: 'ပြင်ဆင်ချက်',
  tagLabelEn: 'Fix',
  descriptionMy: "အင်တာနက်မရချိန် သိမ်းထားတာ Cloud ရောက်မှ အောင်မြင်ပြပြီး မရောက်သေးရင် queue ထဲမှာ ဆက်စောင့်ပါသည်။",
  descriptionEn: "Offline saves count as synced only once the cloud confirms; until then they wait in the queue.",
  changesMy: [
      "ဘာကြောင့် ဖြစ်ရတာလဲ — အင်တာနက်မရချိန် (offline) စာရင်းသိမ်းရင် ဒီစက်ထဲမှာပဲ လက်ခံထားတာကို Cloud ရောက်ပြီလို့ မှားပြနိုင်ပါသည်။ ပို့ဆောင်ရန် ကျန်စာရင်း (queue) ထဲက စာရင်းအချို့သာ ရောက်ရင်လည်း အကုန်ရောက်ပြီလို့ ထင်နိုင်ပြီး ဆက်တင် အချို့ကလည်း Cloud မှာ သိမ်းစရာနေရာ မရှိသေးဘဲ အောင်မြင်ပြီလို့ ပြနိုင်ပါသည်။",
      "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — Cloud က တကယ်လက်ခံအတည်ပြုမှသာ အောင်မြင်ပြပါသည်။ မရောက်သေးရင် စာရင်းကို ပို့ဆောင်ရန် ကျန်စာရင်း (queue) ထဲမှာ ဆက်ထားပြီး အင်တာနက်ပြန်ရချိန် အလိုအလျောက် ပြန်ပို့ပါသည် — ဖျက်ထားတဲ့ စာရင်းလည်း ပြန်မပေါ်တော့ပါ။ ဘာသာစကား၊ PIN ဆက်တင်များ Cloud မှာ သိမ်းနိုင်လာပြီး သိမ်းစရာနေရာ မရှိသေးတဲ့ ဆက်တင် (နေ့စဉ်မှတ်စု ဖွင့်/ပိတ်၊ ပိုက်ဆံအိတ်အစု ရွေးချယ်မှု) ကိုတော့ အောင်မြင်ပြီလို့ မပြဘဲ မရောက်သေးကြောင်း အမှန်အတိုင်း ပြပါသည်။",
      "စမ်းသပ်စစ်ဆေးမှု ရလဒ် — အင်တာနက်မရချိန် သိမ်းတာ၊ queue ထဲ ကျန်နေတာ၊ အလိုအလျောက် ပြန်ပို့တာ၊ ဖျက်စာရင်း ပြန်မပေါ်တာ၊ ဆက်တင် သိမ်းနိုင်တာ/မသိမ်းနိုင်တာ စမ်းသပ်ချက် အသစ်တွေနဲ့ စမ်းသပ်ချက်အားလုံး စစ်ဆေးထားပါသည်။ ဖုန်းအစစ်မှာ ထပ်စစ်ဖို့ လိုပါသေးသည်။",
    ],
  changesEn: [
      "Root cause — when you saved a record offline, the app could show it as synced while it had only been accepted on this device. If only some queued records reached the cloud, it could still look as if everything had arrived, and some settings could read as saved even though the cloud had nowhere to store them yet.",
      "How it was fixed — a record now counts as synced only when the cloud confirms it arrived. Until then it stays in the pending queue and is sent again automatically when you are back online, and a deleted record no longer comes back. Language and PIN settings now save to the cloud, while settings the cloud cannot store yet (the daily-notes switch and the wallet-group choice) are shown honestly as not saved instead of as a success.",
      "Verification — new tests cover saving offline, records waiting in the queue, automatic resending, deleted records staying deleted, and settings that save or honestly report they cannot, alongside the full test suite. A real-phone check is still needed.",
    ],
  changesTh: [],
  changesZh: [],
};
