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

export const CURRENT_APP_VERSION = 'v7.7.42';
export const CURRENT_BUILD_NUMBER = 451;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.7.42',
  buildNumber: 451,
  releaseDate: '2026-12-17',
  releaseTime: '8:30 PM (MMT)',
  titleMy: "အရောင် ရုပ်ပုံ သင်္ကေတ၊ ပြက္ခဒိန် နှိပ်ခလုတ်များ",
  titleEn: "Colour picture topic icons, calendar tap chips",
  tag: 'fix',
  tagLabelMy: 'ပြင်ဆင်ချက်',
  tagLabelEn: 'Fix',
  descriptionMy: "မှတ်စု အကြောင်းအရာ ၈ ခု App ရဲ့ အရောင် ရုပ်ပုံ သင်္ကေတတွေ ဖြစ်သွားပြီး ပြက္ခဒိန်က ခလုတ်သေးလေးတွေ ဖယ်ကာ စာလုံးကိုယ်တိုင် နှိပ်ရတဲ့ အရောင်ပြောင်း ခလုတ်တွေ ဖြစ်သွားပါတယ်။",
  descriptionEn: "All 8 journal topics use the app's Colour picture icons, and the calendar's small switches became tap chips that change colour.",
  changesMy: [
    "ဘာကြောင့် ဖြစ်ရတာလဲ — မှတ်စု အကြောင်းအရာ သင်္ကေတတွေက အရောင်အကွက်ပေါ်က လိုင်းသင်္ကေတတွေပဲ ဖြစ်နေပြီး ပြက္ခဒိန်မှာလည်း ဈေးနေ့ စတဲ့ ခလုတ်သေးသေးလေးတွေ ပါနေခဲ့တာပါ။",
    "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — အကြောင်းအရာ ၈ ခုစလုံး App ရဲ့ အရောင် ရုပ်ပုံ သင်္ကေတတွေ ဖြစ်သွားပါပြီ — နေ့စဉ် မှတ်စုစာအုပ်၊ အလုပ် ကွန်ပျူတာ၊ ကျန်းမာရေး နှလုံး၊ မိသားစု ဓာတ်ပုံဘောင်။",
    "အတွေးအခေါ် မီးအိမ်၊ ကျေးဇူးတင်စရာ လက်နှစ်ဖက်နဲ့ နှလုံး၊ ခရီး လေယာဉ်၊ ငွေကြေး ရွှေဒင်္ဂါး — တစ်ခုချင်း ပုံတစ်ပုံ၊ အရွယ်တူ၊ နှစ်တန်းတည်းပါ။",
    "မှတ်စုစာရင်းနဲ့ ပြက္ခဒိန်အောက်က မှတ်စုမှာလည်း အဲဒီ ရုပ်ပုံတွေပဲ ပေါ်ပါတယ် — လူတိုင်းအတွက် ပေါ်ပြီး အင်တာနက်မရှိလည်း ပေါ်ပါတယ်။",
    "ရွေးလိုက်တဲ့ အကြောင်းအရာက ပျောက်သွားပြီး ဖယ်လိုက်ရင် ပြန်ပေါ်လာတာ အရင်အတိုင်းပါ၊ မှတ်စုဟောင်းတွေ ဘာမှ မပျက်ပါ။",
    "ပြက္ခဒိန် — ဈေးနေ့ / မြန်မာပြက္ခဒိန် / ရုံးပိတ်ရက် ဘေးက ခလုတ်သေးလေးတွေ ဖယ်လိုက်ပါပြီ၊ စာလုံးကိုယ်တိုင် နှိပ်ရတဲ့ ခလုတ် ဖြစ်သွားပါတယ်။",
    "နှိပ်လိုက်ရင် အရောင် ပြောင်းပါတယ် — ဖွင့်ထားရင် သူ့အရောင်နဲ့၊ ပိတ်ထားရင် အဖြူ၊ ပြက္ခဒိန်ထဲမှာလည်း ပေါ်/ပျောက် ချက်ချင်း ပြောင်းပါတယ်။",
    "ရက်သတ္တပတ် / လ ခလုတ် အရင်နေရာမှာပဲ အလုပ်လုပ်ပါတယ်၊ သိမ်းထားတဲ့ ရွေးချယ်မှုတွေ အရင်အတိုင်း ကျန်ပါတယ်။",
    "ဘေးတိုက် ဆွဲစရာ ဘယ်မှာမှ မရှိပါ — စာလုံးတွေ ခလုတ်ထဲမှာပဲ ဆံ့အောင် ထားပါတယ်။",
    "စမ်းသပ်စစ်ဆေးမှု ရလဒ် — ပုံတွေ တကယ်ပေါ်တာ၊ ခလုတ်တစ်ခု နှိပ်တိုင်း အရောင်နဲ့ ပြက္ခဒိန် ပြောင်းတာ တိုင်းတာစစ်ဆေးပြီး အလိုအလျောက် စမ်းသပ်မှုများဖြင့် စစ်ထားပါတယ် — ဖုန်းပေါ်မှာ တိုက်ရိုက် စစ်ဆေးရန် ကျန်နေပါသေးတယ်။",
  ],
  changesEn: [
    "Root cause — journal topic icons were only line icons on coloured tiles, and the calendar still had small switch buttons beside Market day and the rest.",
    "Fix — all 8 topics now use the app's own Colour picture icons — Daily a notebook, Work a computer, Health a heart, Family a photo frame.",
    "Thoughts a lamp, Gratitude hands with a heart, Travel an aeroplane, Money gold coins — one picture each, same size, still two rows.",
    "The same pictures show in the notes list and under the calendar — for everyone, and offline too.",
    "A chosen topic still disappears and returns when removed; older notes are intact.",
    "Calendar — the small switches beside Market day / Myanmar calendar / Public holidays are gone; the label itself is the button.",
    "Tap it and the colour changes — on in its own colour, off white — and the calendar below shows or hides it at once.",
    "The Week / Month chip stays where it was and saved choices are kept exactly as before.",
    "No horizontal scrolling anywhere — labels fit inside their chip.",
    "Verification — pictures really loading and every chip changing colour and calendar were measured, automated tests run — a direct check on a phone is still owed.",
  ],
  changesTh: [],
  changesZh: [],
};
