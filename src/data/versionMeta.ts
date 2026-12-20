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

export const CURRENT_APP_VERSION = 'v7.7.73';
export const CURRENT_BUILD_NUMBER = 482;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.7.73',
  buildNumber: 482,
  releaseDate: '2026-12-20',
  releaseTime: '7:00 AM (MMT)',
  titleMy: "အစီအစဉ် ပြက္ခဒိန်",
  titleEn: "Planner calendar",
  tag: 'feature',
  tagLabelMy: 'အသစ်',
  tagLabelEn: 'Feature',
  descriptionMy: "အစီအစဉ်တွေကို Google Calendar ပုံစံ ပြက္ခဒိန်နဲ့ ကြည့်နိုင်ပါပြီ၊ Smart Calendar မှာလည်း ပေါ်ပါသည်။",
  descriptionEn: "Plans now have a Google Calendar style month view, and show on the Smart Calendar too.",
  changesMy: [
      "ဘာကြောင့် ဖြစ်ရတာလဲ — အစီအစဉ် (Planner) က စာရင်းပုံစံပဲ ရှိပြီး ပြက္ခဒိန်နဲ့ မကြည့်နိုင်ပါ။ စာရင်းပြက္ခဒိန်ချုပ် (Smart Calendar) မှာလည်း အစီအစဉ်တွေကို မှတ်စုအရေအတွက်ထဲ ရောရေတွက်ထားလို့ ဘောပင်အမှတ်က မှတ်စုလား၊ အစီအစဉ်လား မခွဲနိုင်ဘဲ ရက်အသေးစိတ်မှာလည်း အစီအစဉ် မပေါ်ပါ။ ဥပုသ်က အဖွင့်အပိတ် ခလုတ်တစ်ခု နေရာယူထားပြီး ရုံးပိတ်ရက် အစက်ကလည်း အခြားအမှတ်တွေနဲ့ ရောနေကာ နဂါးခေါင်းက မြှားလေးပဲ ဖြစ်ပါသည်။",
      "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — Google Calendar ပုံစံ လ-ပြက္ခဒိန် ထည့်ပေးထားပါသည် (ပင်မစာမျက်နှာ အစီအစဉ် popup နဲ့ မှတ်စုစာမျက်နှာ အစီအစဉ် နှစ်နေရာလုံး)။ အစီအစဉ်တွေ သူ့ရက်မှာ အရောင်ဘားလေးတွေနဲ့ ပေါ်ပြီး (အရေးကြီးအဆင့် အရောင်၊ ထပ်ခါအမှတ်၊ များရင် +N) ရက်ကို နှိပ်ရင် အဲဒီနေ့ အစီအစဉ်တွေနဲ့ ထည့်/ပြင်/ဖျက် ပုံစံအဟောင်းအတိုင်း သုံးနိုင်ကာ ပြက္ခဒိန် | စာရင်း ပြောင်းကြည့်နိုင်ပါသည်။ Smart Calendar မှာ အစီအစဉ် အမှတ်သီးသန့်၊ ရက်အသေးစိတ်ထဲ အစီအစဉ်များ၊ ပြက္ခဒိန်အောက်မှာ ယနေ့ အစီအစဉ်များ အပိုင်း ပါလာပြီး အဖွင့်အပိတ်က ရှိပြီးသား ဒုတိယတန်းထဲမှာပဲ ဖြစ်လို့ အပေါ်တန်း နှစ်တန်းပဲ ဆက်ရှိပါသည် (မူလ ဖွင့်ထား)။ ဥပုသ်က ခလုတ်မဟုတ်တော့ဘဲ လပြည့်/လကွယ်လို အမှတ်အသားအဖြစ် ပြက္ခဒိန်အောက်မှာ သေးသေးလေး ပြပြီး ရုံးပိတ်ရက်က အစက်အစား ရက်ကွက်အပေါ် အနီဘားတန်း ဖြစ်ကာ နဂါးခေါင်းက အရပ်မျက်နှာအတိုင်း လှည့်တဲ့ ကိုယ်ပိုင်ဆွဲ နဂါးခေါင်းပုံ ဖြစ်လာပါသည်။",
      "စမ်းသပ်စစ်ဆေးမှု ရလဒ် — လ-ကွက် တွက်ပုံ၊ ရက်အလိုက် အစီအစဉ် စုပုံ၊ Smart Calendar အမှတ်နဲ့ အဖွင့်အပိတ်၊ ဥပုသ် အမှတ်အသား၊ ရုံးပိတ်ရက် အနီဘား၊ နဂါးခေါင်း အရပ် စမ်းသပ်ချက် အသစ်တွေနဲ့ စမ်းသပ်ချက်အားလုံး၊ build ပါ စစ်ဆေးထားပြီး ဖုန်းနဲ့ ကွန်ပျူတာ အရွယ်နှစ်မျိုးလုံး တိုင်းတာစစ်ဆေးထားပါသည်။ ဖုန်းအစစ်မှာ ထပ်စစ်ဖို့ လိုပါသေးသည်။",
    ],
  changesEn: [
      "Root cause — the Planner was a list only, with no calendar to see it on. In the Calendar Summary (Smart Calendar) plans were counted inside the notes count, so the pen marker could mean a note, a plan, or both, and the day detail showed no plans at all. The Sabbath took up a toggle, the public-holiday dot crowded the other markers, and the naga head was only a small arrow.",
      "How it was fixed — a Google Calendar style month view now sits in both Planner places (the Dashboard popup and the Journal screen). Plans appear on their dates as small coloured bars (priority colour, repeat mark, +N when crowded); tapping a date shows that day's plans with the same add/edit/delete form as before, and Calendar | List switches between the two. The Smart Calendar gained its own plan marker, the plans inside the day detail, and a Today's plans section under the calendar, with the on/off chip in the existing second row so the top stays two rows (on by default). The Sabbath is no longer a toggle — a small indicator under the grid, like full and new moon — a public holiday is a thin red bar across the cell instead of a dot, and the naga head is an original drawn naga picture facing its direction.",
      "Verification — new tests cover the month grid, plans grouped by date, the Smart Calendar marker and toggle, the Sabbath indicator, the holiday red bar and the naga direction, alongside the full test suite and build, measured at phone and desktop sizes. A real-phone check is still needed.",
    ],
  changesTh: [],
  changesZh: [],
};
