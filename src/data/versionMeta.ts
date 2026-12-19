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

export const CURRENT_APP_VERSION = 'v7.7.67';
export const CURRENT_BUILD_NUMBER = 476;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.7.67',
  buildNumber: 476,
  releaseDate: '2026-12-19',
  releaseTime: '6:00 PM (MMT)',
  titleMy: "Sync မညီတာ အလိုအလျောက် ရှင်းလင်းချက်",
  titleEn: "Sync mismatch auto-reconciliation",
  tag: 'fix',
  tagLabelMy: 'ပြင်ဆင်ချက်',
  tagLabelEn: 'Fix',
  descriptionMy: "ဖျက်ပြီးသား မှတ်တမ်းရဲ့ ကျန်နေတဲ့ မိတ္တူကို device က အလိုအလျောက် ရှင်းပေးပါပြီ။",
  descriptionEn: "Devices now auto-clear leftover copies of voided records.",
  changesMy: [
      "ဘာကြောင့် ဖြစ်ရတာလဲ — အွန်လိုင်းမှာ ဖျက်ပြီး (void) ဖြစ်သွားတဲ့ မှတ်တမ်းရဲ့ မိတ္တူက တခြား device တွေထဲမှာ ကျန်နေပြီး sync အရေအတွက် 209/210 လို မညီဘဲ pending ပြနေပါသည်။ app ပြန်ဖွင့်တိုင်း အတည်ပြုပြီးသား စာရင်းက အလွတ်က စတာကြောင့် အဲဒီ မိတ္တူကို ဘယ်တော့မှ မရှင်းနိုင်ခဲ့ပါ။",
      "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — အွန်လိုင်းစာရင်းက ဖျက်ပြီးသား မှတ်တမ်း id တွေကို အတိအလင်း ပြန်ပို့ပေးပြီး၊ device က အဲဒီ id နဲ့ တိုက်မိတဲ့ local မိတ္တူနဲ့ သူ့ရဲ့ queue အလုပ်တွေကို အလိုအလျောက် ရှင်းထုတ်ပါသည်။ အွန်လိုင်းစာရင်းမှာ မပါရုံနဲ့ ဘာကိုမှ မဖျက်ပါ — offline သွင်းထားတဲ့ မှတ်တမ်း အသစ်တွေ လုံးဝ မပျောက်ပါ။ လက်ကျန်နဲ့ မှတ်တမ်း အစစ်တွေ မပြောင်းပါ။",
      "စမ်းသပ်စစ်ဆေးမှု ရလဒ် — void မိတ္တူ ရှင်းတာ၊ offline မှတ်တမ်း မပျောက်တာ၊ စာရင်း တစ်ပိုင်းပဲ ရောက်လာရင် မဖျက်တာ စတဲ့ စမ်းသပ်ချက် အသစ် ၁၀ ခုနဲ့ စမ်းသပ်ချက် အားလုံး ဖြတ်ပြီး စစ်ဆေးထားပါသည်။",
    ],
  changesEn: [
      "Root cause — a copy of a record already voided online stayed on other devices, so sync showed a mismatched count like 209/210 with a pending item that never cleared. The confirmed-record set starts empty on every app load, so that copy could never be pruned.",
      "How it was fixed — the online records now explicitly list the ids it has voided, and each device automatically removes the matching local copy together with its queued tasks. A record merely missing from the online list is never deleted, so offline entries cannot be lost. Balances and real records are unchanged.",
      "Verification — 10 new tests cover purging a void copy, keeping offline records, and never deleting on a partial list, and the full test suite was checked.",
    ],
  changesTh: [],
  changesZh: [],
};
