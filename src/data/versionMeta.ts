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

export const CURRENT_APP_VERSION = 'v7.6.85';
export const CURRENT_BUILD_NUMBER = 399;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.6.85',
  buildNumber: 399,
  releaseDate: '2026-12-05',
  releaseTime: '12:00 PM (MMT)',
  titleMy: 'အက်ပ်ကို ထိုင်း နှင့် တရုတ် ဘာသာစကားဖြင့် သုံးနိုင်ပါပြီ',
  titleEn: 'The app now works in Thai and Chinese',
  tag: 'feature',
  tagLabelMy: 'Feature အသစ်',
  tagLabelEn: 'New Feature',
  descriptionMy: 'ဘာသာစကား ရွေးချယ်မှုမှာ မြန်မာ၊ အင်္ဂလိပ်၊ ထိုင်း၊ တရုတ် လေးမျိုးလုံး ပါလာပါပြီ။ ထိုင်း သို့မဟုတ် တရုတ် ရွေးလိုက်ရင် မျက်နှာပြင်တိုင်း၊ ရက်စွဲတွေနဲ့ ငွေပမာဏတွေက အဲဒီဘာသာစကားနဲ့ ပြပါတယ်။ အချို့စာသားတွေကို ဘာသာပြန်ချက် မရသေးလို့ အင်္ဂလိပ်လိုပဲ ပြနေပါသေးတယ်။',
  descriptionEn: 'The language picker now offers all four languages: Myanmar, English, Thai and Chinese. Picking Thai or Chinese renders every screen, date and amount in that language. A few helper texts have no translation filed yet, so they still show in English.',
  changesMy: [
    'ဘာကြောင့် ဖြစ်ရတာလဲ — ထိုင်း နှင့် တရုတ် ရွေးချယ်စရာ ပါခဲ့ပေမယ့် အက်ပ်က အင်္ဂလိပ်လိုပဲ ပြနေခဲ့ပါတယ် — ဘာသာစကား ရွေးချယ်မှုက အလုပ်မဖြစ်ခဲ့ပါဘူး။ ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — မြန်မာ၊ အင်္ဂလိပ်၊ ထိုင်း၊ တရုတ် လေးမျိုးလုံးအတွက် ဘာသာပြန်ထားတဲ့ စာသားတွေကို ထည့်သွင်းပြီး ဘာသာစကား ရွေးချယ်မှုက အမှန်တကယ် အလုပ်ဖြစ်အောင် ပြင်ပေးထားပါတယ် — ရက်စွဲတွေ၊ ငွေပမာဏတွေ (သိန်း/แสน/万) နဲ့ ဖောင်အညွှန်းတွေလည်း ရွေးထားတဲ့ ဘာသာစကားနဲ့ ပြပါတယ် — ဘာသာပြန်ချက် မရသေးတဲ့ အကူအညီစာသားတွေကိုတော့ အင်္ဂလိပ်လိုပဲ ဆက်ပြထားပါတယ်။ စမ်းသပ်စစ်ဆေးမှု ရလဒ် — ဘာသာစကား လေးမျိုးလုံး၊ ဖုန်းအကျယ် နှစ်မျိုးမှာ စခရင်တိုင်းကို စစ်ဆေးအတည်ပြုထားပါတယ် — ထိုင်း/တရုတ် စာလုံးပုံစံနဲ့ ပြသမှုကိုတော့ ဖုန်းပေါ်မှာ တိုက်ရိုက် စစ်ဆေးရန် ကျန်နေပါသေးတယ်။',
    'Face ID / Touch ID / Passkey ဖြင့် အကောင့်ဝင်နိုင်ပါပြီ။',
    'Login မှတ်ထားမည် (Save login) ကို ရွေးထားလျှင် အကောင့်မှ ထွက်မသွားဘဲ ဆက်လက်ဝင်ထားနိုင်ပါမည်။',
    'Google ဖြင့် ဝင်ခြင်းကို Sign In နှင့် Sign Up နှစ်ခုလုံးမှာ ဆက်ထားပြီး၊ VPN လိုအပ်ကြောင်း သတိပေးချက်ကို အမှားပေါ်မှသာ ပြပါမည်။',
    'Email အတည်ပြုရန် လိုအပ်ပါသည် — အတည်ပြုလင့်ခ် ပေးပို့နိုင်ပြီး အတည်ပြုထားမှ Shared Wallet များ သုံးနိုင်ပါမည်။',
    'Guest အနေဖြင့် သုံးထားသော စာရင်းများကို အကောင့်ဖွင့်လိုက်လျှင် အကောင့်ထဲ ရွှေ့ပြောင်းယူနိုင်ပါပြီ။',
    'Email တစ်စောင်လျှင် အကောင့်တစ်ခု — Gmail ၏ အစက် (.) နှင့် +tag ပါသော လိပ်စာများကို အကောင့်တစ်ခုတည်းအဖြစ် သတ်မှတ်ပါမည်။',
    'PIN မေ့သွားလျှင် အကောင့်ဖြင့် ပြန်အတည်ပြုပြီး PIN အသစ် ပြန်သတ်မှတ်နိုင်ပါပြီ။',
    'အကောင့်တစ်ခုစီ၏ PIN ကို သီးခြားသိမ်းဆည်းထားပါသည်။',
    'အကောင့်ဖျက်ရန် တောင်းဆိုလျှင် ရက် ၉၀ စောင့်ဆိုင်းကာလ ရှိပြီး၊ ထိုအတွင်း ပြန်ဝင်လျှင် အကောင့်ကို ပြန်လည်ရရှိနိုင်ပါမည်။',
    'အကောင့်ဝင်ရောက်မှု လုံခြုံရေးကို မြှင့်တင်ထားပါသည်။',
    'အက်ပ် ပထမအကြိမ် ဖွင့်ခြင်း ပိုမြန်လာပါပြီ — ဗားရှင်းမှတ်တမ်းနှင့် ဖောင်များကို လိုအပ်မှသာ ဖွင့်ယူပါမည်။',
    'အကောင့်ဝင်ရာတွင် ကြာမြင့်စွာ ရပ်နေခြင်းကို ပြင်ဆင်ထားပါပြီ။',
    'Safari တွင် Share/Extension မှ ဖြစ်သော အမှားကြောင့် အက်ပ် ပျက်မသွားအောင် ကာကွယ်ထားပါပြီ။',
  ],
  changesEn: [
    'Root cause — Thai and Chinese were offered in the picker, but the app only ever rendered English for them, so the choice did nothing. How it was fixed — filed Thai and Chinese strings are now wired in and the language choice actually applies: dates, amounts (lakh/แสน/万) and form labels all follow the picked language, while helper texts with no filed translation still show in English. Verification — every screen was checked in all four languages at two phone widths; Thai/Chinese font rendering still needs a direct check on a phone.',
    'You can now sign in with a passkey (Face ID / Touch ID).',
    'Choosing \'Keep me signed in (Save login)\' keeps you signed in on this device.',
    'Google sign-in stays in both Sign In and Sign Up, and the VPN note now appears only when sign-in fails.',
    'Email verification is now required — a verification link can be resent, and shared wallets need a verified email.',
    'Records kept as a guest can now be moved into your account when you sign up.',
    'One account per email — Gmail dots and +tags now resolve to a single account.',
    'If you forget your PIN, re-authenticate your account to clear it and set a new one.',
    'Each account\'s PIN is now stored separately.',
    'Deleting your account now starts a 90-day grace period — log back in within 90 days to restore it.',
    'Sign-in security has been strengthened.',
    'First load is faster — the version history and secondary screens now load only when opened.',
    'Fixed sign-in hanging while the account check ran.',
    'The app no longer closes on masked script errors from Safari Share extensions.',
  ],
  changesTh: [],
  changesZh: [],
};
