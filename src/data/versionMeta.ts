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

export const CURRENT_APP_VERSION = 'v7.6.91';
export const CURRENT_BUILD_NUMBER = 405;

export const LATEST_VERSION_ENTRY: VersionItem = {
  version: 'v7.6.91',
  buildNumber: 405,
  releaseDate: '2026-12-09',
  releaseTime: '12:00 PM (MMT)',
  titleMy: 'ရှာမရှာခင် အားလုံးပေါင်းမည် ခလုတ် ဘာကြောင့် နှိပ်၍မရလဲ သိရအောင် ပြင်ခြင်း',
  titleEn: 'The Merge All button now explains itself before any search',
  tag: 'fix',
  tagLabelMy: 'Bug Fix',
  tagLabelEn: 'Bug Fix',
  descriptionMy: '“အားလုံး ပေါင်းမည်” ခလုတ်ကို နှိပ်လို့ မရချိန်မှာ ဘာကြောင့်လဲ စာသား ပြပါပြီ — ရှာဖွေမှု မလုပ်ရသေးရင် ရှာတဲ့ ခလုတ်ကို အရင် နှိပ်ဖို့ ပြောပြီး၊ ရှာဖွေပြီး အုပ်စု မတွေ့ရင်လည်း နာမည်တူ + အမျိုးအစားတူ စုံ မတွေ့တာပါလို့ ရှင်းရှင်းလင်းလင်း ပြပါတယ်။ ရှာဖွေမှု မအောင်မြင်ရင်လည်း ပြန်ရှာဖို့ ခလုတ်အောက်မှာပဲ ပြပါတယ်။',
  descriptionEn: 'The Merge All button now explains why it cannot be tapped: before any search it says to search first, after a search with no groups it says no same-name, same-type pairs were found instead of claiming no duplicates exist, and after a failed search it says to retry, right under the button.',
  changesMy: [
    'ဘာကြောင့် ဖြစ်ရတာလဲ — “အားလုံး ပေါင်းမည်” ခလုတ်က ရှာဖွေမှု မလုပ်ရသေးချိန်မှာ ဘာကြောင့် နှိပ်၍မရလဲ ဘာမှ မပြောဘဲ မှိန်နေခဲ့ပါတယ် — Panel ပိတ်ပြီး ပြန်ဖွင့်တိုင်းလည်း အဲဒီ အခြေအနေပဲ ပြန်ဖြစ်ပါတယ်။',
    'ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — ရှာဖွေမှု မလုပ်ရသေးရင် ခလုတ်အောက်မှာ “ထပ်နေသော ဆိုင်များ ရှာမည်” ကို အရင် နှိပ်ဖို့ စာသား ပြပါပြီ — ခလုတ်က ရှာဖွေပြီး ပေါင်း၍ ရသော စုံ ရှိမှသာ ပွင့်ပါတယ် — ရှာဖွေခြင်းက တောင်းဆိုမှသာ ဖြစ်ပြီး အလိုအလျောက် မရှာပါ။',
    'ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — ရှာဖွေပြီး အုပ်စု မတွေ့ရင် “ထပ်နေသော ဆိုင် မတွေ့ပါ” လို့ အတိအကျ မပြောတော့ဘဲ၊ နာမည်တူ + အမျိုးအစားတူ စုံ မတွေ့တာပါလို့ ပြပါပြီ — နာမည်တူ ဆိုင်တွေ ရှိနေပြီး အမျိုးအစား မတူလို့ အုပ်စု မဖွဲ့ရင် အဲဒီအရေအတွက်ကိုပါ ပြပါတယ် — ဘယ်စုံကို ပေါင်းလို့ ရတယ် ဆိုတဲ့ စည်းမျဉ်းကိုတော့ လုံးဝ မပြောင်းပါ။',
    'ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — ရှာဖွေမှု မအောင်မြင်ရင် ခလုတ်အောက်မှာပဲ ပြန်ရှာဖို့ စာသား ပြပါပြီ — ရှာဖွေတဲ့ ခလုတ်ကို ထပ်နှိပ်ရင် ပြန်ရှာပါတယ်။',
    'စမ်းသပ်စစ်ဆေးမှု ရလဒ် — ရှာဖွေမှု မလုပ်ရသေး၊ ရှာဖွေပြီး အုပ်စု မတွေ့၊ ရှာဖွေမှု မအောင်မြင်၊ ပေါင်း၍ မရသော စုံသာ ရှိ၊ ပေါင်း၍ ရသော စုံ ရှိ ဆိုတဲ့ အခြေအနေတွေကို မြန်မာ/အင်္ဂလိပ်၊ ဖုန်းအကျယ် နှစ်မျိုးမှာ စစ်ဆေးအတည်ပြုထားပါတယ် — ဖုန်းပေါ်မှာ တိုက်ရိုက် စစ်ဆေးရန် ကျန်နေပါသေးတယ်။',
  ],
  changesEn: [
    'Root cause — the "Merge all" button stayed dim before any search with nothing saying why it could not be tapped, and every panel close and reopen landed back in that same unexplained state.',
    'How it was fixed — before any search, a line under the button now says to tap "Find duplicate shops" first; the button still opens only after a search finds at least one mergeable pair, and searching stays on demand with no auto-scan.',
    'How it was fixed — when a search finds no groups, the text no longer claims no duplicates were found; it says no same-name, same-type pairs were found, and names the count of same-name shops left ungrouped because their types differ — the rule for which pairs can merge is unchanged.',
    'How it was fixed — when a search fails, a line under the button itself says to retry, and tapping the search button again retries.',
    'Verification — the pre-scan, no-groups, scan-error, refused-only and mergeable states were checked in Myanmar and English at two phone widths; a direct check on a phone is still owed.',
  ],
  changesTh: [],
  changesZh: [],
};
