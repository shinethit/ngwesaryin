// [v7.6.90] Four-language strings for the shop-picker clarity
// fixes: cross-tab directory search, similar-shop section and the
// add-form "open existing shop" action. Pure module (no React, no
// Firebase) so tests can prove th/zh are real translations, never
// the English fallback. TH/ZH are builder-authored — no
// native-speaker check.
export type PickerDict = { my: string; en: string; th: string; zh: string };

export const SHOP_PICKER_STRINGS: Record<string, PickerDict> = {
  crossTabTitle: {
    my: 'အခြား စာရင်းတွင် တွေ့သည်',
    en: 'Found in the other list',
    th: 'พบในรายการอื่น',
    zh: '在另一个列表中找到',
  },
  crossTabInPrivate: {
    my: 'ကိုယ်ပိုင်စာရင်းတွင် ရှိသည်',
    en: 'In your private list',
    th: 'อยู่ในรายการส่วนตัวของคุณ',
    zh: '在您的私人列表中',
  },
  crossTabInPublic: {
    my: 'ပြည်သူ့လမ်းညွှန်တွင် ရှိသည်',
    en: 'In the public directory',
    th: 'อยู่ในไดเรกทอรีสาธารณะ',
    zh: '在公共目录中',
  },
  crossTabIgnoresFilter: {
    my: 'ဤရလဒ်များသည် စစ်ထုတ်မှု (filter) ကို ထည့်မတွက်ပါ — အမည်တူသည်ကို ပြခြင်းဖြစ်သည်',
    en: 'These matches ignore the active filters — shown by name only',
    th: 'ผลลัพธ์เหล่านี้ไม่สนใจตัวกรองที่ใช้งานอยู่ — แสดงตามชื่อเท่านั้น',
    zh: '这些匹配项忽略当前筛选器 — 仅按名称显示',
  },
  refineSearchNote: {
    my: 'ရလဒ် {0} ခုထက် များနေသဖြင့် ပထမ {0} ခုသာ ပြထားသည် — ရှာဖွေမှုကို တိတိကျကျ ထပ်ရှာပါ',
    en: 'More than {0} matches — showing the first {0}; refine your search',
    th: 'มีผลลัพธ์มากกว่า {0} รายการ — แสดง {0} รายการแรก โปรดค้นหาให้เจาะจงยิ่งขึ้น',
    zh: '超过 {0} 个匹配项 — 仅显示前 {0} 个；请缩小搜索范围',
  },
  similarShopsTitle: {
    my: 'ဆင်တူသော ဆိုင်များ',
    en: 'Similar shops',
    th: 'ร้านค้าที่คล้ายกัน',
    zh: '类似商店',
  },
  openExistingShop: {
    my: 'ရှိနေသော ဆိုင်ကို ဖွင့်မည်',
    en: 'Open the existing shop',
    th: 'เปิดร้านค้าที่มีอยู่',
    zh: '打开现有商店',
  },
  duplicateNameExists: {
    my: 'အမည်တူ ဆိုင် ရှိနေပါပြီ — အမည်တူ ဆိုင်အသစ် ထည့်လို့ မရပါ',
    en: 'A shop with this name already exists — a duplicate cannot be added',
    th: 'มีร้านค้าชื่อนี้อยู่แล้ว — ไม่สามารถเพิ่มร้านค้าซ้ำได้',
    zh: '已存在同名商店 — 无法添加重复商店',
  },
};
