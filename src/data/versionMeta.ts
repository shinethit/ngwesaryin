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

export const CURRENT_APP_VERSION = 'v7.7.93';
export const CURRENT_BUILD_NUMBER = 502;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.7.93',
  buildNumber: 502,
  releaseDate: '2026-12-21',
  releaseTime: '9:00 PM (MMT)',
  titleMy: "စာရင်း ပို့တာ မပိတ်မိတော့ပါ၊ ချက်ချင်း ဝင်ပါမည်",
  titleEn: "Sending a record no longer locks itself out",
  tag: 'fix',
  tagLabelMy: 'ပြင်ဆင်ချက်',
  tagLabelEn: 'Fix',
  descriptionMy: "စာရင်းအသစ် ပို့တဲ့အခါ ကိုယ့်အချင်းချင်း ပြန်စောင့်ပြီး မဝင်ခဲ့တဲ့ ပြဿနာ ရှင်းသွားပါပြီ။ ပြန်ပို့ရင် နှစ်ခါ မဝင်တဲ့ ကာကွယ်မှုကတော့ နဂိုအတိုင်း ရှိပါတယ်။",
  descriptionEn: "A new record no longer waits on itself and fails to land. The protection that keeps a resend from entering twice stays exactly as before.",
  changesMy: [
      "ဘာကြောင့် ဖြစ်ရတာလဲ — စာရင်းအသစ် ပို့တဲ့လမ်းကြောင်းမှာ စစ်ဆေးမှု နှစ်ခါ ထပ်ဝင်နေခဲ့လို့ ပထမတစ်ခါက နေရာယူထားတာကို ဒုတိယတစ်ခါက ကိုယ့်အချင်းချင်း ပြန်စောင့်နေပြီး အချိန်ကုန်မှ မအောင်မြင်ဘဲ စာရင်း မဝင်ခဲ့ပါ။ ပြန်ပို့ရင်လည်း နှစ်ခါ မဝင်အောင် ကာကွယ်ထားတဲ့ စည်းကမ်းကပဲ ကိုယ့်ကိုယ်ကို ပိတ်မိနေခဲ့တာပါ။",
      "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — ထပ်နေတဲ့ လမ်းကြောင်း တစ်ခုကို ဖယ်လိုက်ပြီး စစ်ဆေးမှုက တစ်ခါပဲ ဝင်ပါတော့မည်၊ စာရင်းအသစ်ရော စာရင်းတစ်ခုချင်း ပြင်/ဖျက်တာရော အကုန် ပါဝင်ပါတယ်။ နောင်မှာ လမ်းကြောင်း ထပ်မှားထည့်မိရင်တောင် ဒုတိယအခါကို အလိုအလျောက် ကျော်သွားအောင် အကာအကွယ် ထပ်ထည့်ထားပါတယ်။ ပြန်ပို့ရင် နှစ်ခါ မဝင်တဲ့ ကာကွယ်မှုကတော့ နဂိုအတိုင်း အလုပ်လုပ်ပါတယ်။",
      "စမ်းသပ်စစ်ဆေးမှု ရလဒ် — လမ်းကြောင်း စာရင်းမှာ ထပ်နေတာ မပါတော့တာ၊ အကာအကွယ် ပါတာ၊ စာရင်းအသစ်နဲ့ စာရင်းတစ်ခုချင်းစီမှာ စစ်ဆေးမှု တစ်ခါပဲ ဝင်တာတွေကို စမ်းသပ်ချက်အသစ်နဲ့ စစ်ထားပါသည်။ စမ်းသပ်ချက်အားလုံးနဲ့ build လည်း စစ်ဆေးထားပါသည်။ ဖုန်းအစစ်မှာ ထပ်စစ်ဖို့ လိုပါသေးသည်။",
    ],
  changesEn: [
      "Root cause — the check that stops a resend from entering twice was running twice on the new-record route, so the second run waited on the claim the first run had just taken until it timed out and the record never landed. The protection was locking itself out.",
      "How it was fixed — the duplicated route pattern is removed so the check runs exactly once, covering both a new record and editing or deleting a single record. A guard now skips any second run automatically, so even a future duplicated pattern cannot break sending again. Resends still count once, exactly as before.",
      "Verification — a new test pins the route list with no duplicate, the guard in place, and the check matching a new record and a single record exactly once, alongside the full test suite and the build. A real-phone check is still needed.",
    ],
  changesTh: [],
  changesZh: [],
};
