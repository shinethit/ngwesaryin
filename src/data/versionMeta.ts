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

export const CURRENT_APP_VERSION = 'v7.7.92';
export const CURRENT_BUILD_NUMBER = 501;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.7.92',
  buildNumber: 501,
  releaseDate: '2026-12-21',
  releaseTime: '7:00 PM (MMT)',
  titleMy: "Sync Failed ထပ်နေတာတွေ ရှင်းပြီး Cloud အခြေအနေ အမှန်ပြပါပြီ",
  titleEn: "Duplicate sync failures cleared, Cloud state shown honestly",
  tag: 'fix',
  tagLabelMy: 'ပြင်ဆင်ချက်',
  tagLabelEn: 'Fix',
  descriptionMy: "မအောင်မြင်တဲ့ Sync အရာ တစ်ခုတည်း ထပ်တလဲလဲ ပေါ်နေတာတွေ ရှင်းသွားပါပြီ။ နောက်စက်က အပြောင်းအလဲကို တကယ် ရမှသာ ရပြီးလို့ မှတ်ပြီး Sync မျက်နှာမှာ Cloud ဒေတာ နောက်ဆုံးရချိန်နဲ့ စက်ထဲ သိမ်းထားတာ ပြနေတာကို အမှန်အတိုင်း ပြထားပါတယ်။",
  descriptionEn: "The same failed sync item no longer piles up again and again. A change from another device is only marked received once it truly arrives, and the sync screen honestly shows when Cloud data last arrived or when saved-on-device data is showing.",
  changesMy: [
      "ဘာကြောင့် ဖြစ်ရတာလဲ — မအောင်မြင်တဲ့ Sync အရာတစ်ခုကို ပြန်ပို့တိုင်း အဟောင်းတွေ မရှင်းဘဲ အသစ်တွေ ထပ်တိုးနေခဲ့လို့ တစ်ခုတည်းက လေးခုအထိ ထပ်ပေါ်နေခဲ့ပါတယ်။ နောက်စက်က အပြောင်းအလဲကို စောင့်ကြည့်တဲ့ ချိတ်ဆက်မှု ပြန်ဆက်တဲ့အခါနဲ့ ပုံမှန် စစ်ဆေးတဲ့အခါမှာလည်း ဒေတာ တကယ် မရသေးခင် ရပြီးလို့ မှတ်လိုက်တာမျိုး ရှိခဲ့ပြီး Cloud ဒေတာ မရလို့ စက်ထဲ သိမ်းထားတာကို ပြနေချိန်မှာလည်း အသစ်ရသလို ထင်ရခဲ့ပါတယ်။ အမှားခေါင်းစဉ်ကလည်း သုံးနေတဲ့ စနစ်နဲ့ မကိုက်ဘဲ အဟောင်းနာမည် ပြနေခဲ့ပါတယ်။",
      "ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — မအောင်မြင်တဲ့ အရာတစ်ခုအတွက် နောက်ဆုံးတစ်ခုသာ ကျန်ပြီး အသစ် ပြန်ပို့လိုက်တာနဲ့ အဟောင်း Failed တွေ အလိုအလျောက် ရှင်းသွားပါမည်၊ ဖျက်ထားတဲ့ မှတ်တမ်းကို ပြန်မပေါ်အောင် ကာကွယ်ထားတာကတော့ နဂိုအတိုင်း အရင် အလုပ်လုပ်ပါတယ်။ ချိတ်ဆက်မှု ပြန်ဆက်တိုင်း အသစ် ဆွဲယူပြီး Cloud ဒေတာ တကယ် ရမှသာ ရပြီးလို့ မှတ်ပါတယ်၊ မရသေးရင် နောက်တစ်ခါ ထပ်စစ်ပြီး ထပ်ဆွဲပါတယ်။ Sync မျက်နှာမှာ Cloud ဒေတာ နောက်ဆုံးရချိန်၊ စက်ထဲ သိမ်းထားတာ (cached) ပြနေတာ၊ မရသေးတာကို အမှန်အတိုင်း ပြပြီး အမှားခေါင်းစဉ်ကလည်း သုံးနေတဲ့ စနစ်နဲ့ ကိုက်ညီသွားပါပြီ။",
      "စမ်းသပ်စစ်ဆေးမှု ရလဒ် — မအောင်မြင်တဲ့ အရာ လေးခု ထပ်နေတဲ့ အခြေအနေကို စမ်းသပ်ချက်ထဲ ထည့်ပြီး တစ်ခုတည်း ကျန်တာ၊ အသစ် ပို့ရင် အဟောင်းတွေ ရှင်းတာ၊ ဖျက်ထားတာ ပြန်မပေါ်တာ၊ ချိတ်ဆက်မှု ပြန်ဆက်ရင် အသစ် ဆွဲယူတာ၊ မရရင် အမှတ်အသား မရွေ့တာ၊ မျက်နှာအားလုံး Bar မြဲပြီး ဘေးတိုက် Scroll မရှိတာ၊ စမ်းသပ်ချက်အားလုံးနဲ့ build စစ်ဆေးထားပါသည်။ ဖုန်းအစစ်မှာ ထပ်စစ်ဖို့ လိုပါသေးသည်။",
      "ပိုက်ဆံအိတ် နာမည် ပြပါပြီ — စာရင်းမျက်နှာ လက်ကျန်ကတ်မှာ ပိုက်ဆံအိတ် တစ်ခုတည်း ရွေးထားရင် “ပိုက်ဆံအိတ် ၁ ခု” လို့ မပြတော့ဘဲ ထိုပိုက်ဆံအိတ်ရဲ့ နာမည်ကိုပဲ ပြပါမည်။ နာမည် ရှည်ရင်လည်း ခလုတ်ထဲမှာ တိုပြီး ပြပြီး ဘေးက ခလုတ်တွေ မပျောက်ပါ၊ ပိုက်ဆံအိတ် ရွေးတဲ့နေရာနဲ့ ငွေကြေး ခွဲခြမ်းချက်မှာလည်း တစ်ခုတည်းဆိုရင် နာမည်ပဲ ပြပါမည်။ အများကြီး ရွေးထားရင်တော့ နဂိုအတိုင်း အရေအတွက်ပဲ ပြပါသည်။",
    ],
  changesEn: [
      "Root cause — every retry of a failed sync item added another copy instead of clearing the old ones, so one item could show up four times. When the change-watching connection reconnected, and on the regular check, a change could also be marked received before the data had truly arrived, and saved-on-device data shown while Cloud data could not be fetched looked exactly like fresh data. The error heading also named the old system instead of the one actually in use.",
      "How it was fixed — only the newest failed item is kept for each record, and sending it again clears the old failed copies automatically, while the protection that keeps a deleted record deleted still runs first, exactly as before. Every reconnect fetches the latest data and only marks it received once Cloud data truly arrives; if it has not arrived yet, the next check tries again. The sync screen shows when Cloud data last arrived, when saved-on-device (cached) data is showing, or when it could not be fetched yet, and the error heading now matches the system actually in use.",
      "Verification — the state with four duplicate failed items was seeded in the tests: only one remains, sending again clears the old copies, a deleted record stays deleted, a reconnect fetches, a failed fetch keeps its place for the next try, every view keeps its bars pinned with no sideways scroll, alongside the full test suite and the build. A real-phone check is still needed.",
      "The wallet name now shows — when exactly one wallet is chosen, the Records balance card shows that wallet's name instead of a bare count of one. A long name shortens inside the button so the buttons beside it never disappear, and the wallet picker and the currency breakdown name a single wallet the same way. Several wallets still show the count, exactly as before.",
    ],
  changesTh: [],
  changesZh: [],
};
