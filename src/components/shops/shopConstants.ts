export interface RegionTownship {
  id: string;
  nameMy: string;
  nameEn: string;
  nameTh?: string;
  nameZh?: string;
}

export interface RegionData {
  id: string;
  nameMy: string;
  nameEn: string;
  nameTh?: string;
  nameZh?: string;
  townships: RegionTownship[];
}

export interface PresetTag {
  value: string;
  labelMy: string;
  labelEn: string;
  labelTh?: string;
  labelZh?: string;
  iconName: 'all' | 'grocery' | 'pharmacy' | 'restaurant' | 'workshop' | 'wholesale' | 'other';
  color: string;
  bgColor: string;
  textColor: string;
  borderColor: string;
}

export const PRESET_TAGS: PresetTag[] = [
  { 
    value: 'all', 
    labelMy: 'အားလုံး', 
    labelEn: 'All Types', labelTh: 'ทุกประเภท', labelZh: '所有类型', 
    iconName: 'all',
    color: 'emerald',
    bgColor: 'bg-slate-100',
    textColor: 'text-slate-800',
    borderColor: 'border-slate-200'
  },
  { 
    value: 'grocery', 
    labelMy: 'ကုန်စုံဆိုင် / Store', 
    labelEn: 'Grocery / Store', labelTh: 'ร้านของชำ / ร้านค้า', labelZh: '杂货店 / 商店', 
    iconName: 'grocery',
    color: 'amber',
    bgColor: 'bg-amber-50',
    textColor: 'text-amber-800',
    borderColor: 'border-amber-200/80'
  },
  { 
    value: 'pharmacy', 
    labelMy: 'ဆေးဆိုင်', 
    labelEn: 'Pharmacy', labelTh: 'ร้านขายยา', labelZh: '药店', 
    iconName: 'pharmacy',
    color: 'emerald',
    bgColor: 'bg-emerald-50',
    textColor: 'text-emerald-800',
    borderColor: 'border-emerald-200/80'
  },
  // [v7.6.43] New sub-types under ကျန်းမာရေး, per the user's example
  // (ဆေးရုံ, ဆေးခန်း, ဆေးဆိုင် under one parent category).
  {
    value: 'clinic',
    labelMy: 'ဆေးခန်း',
    labelEn: 'Clinic', labelTh: 'คลินิก', labelZh: '诊所',
    iconName: 'pharmacy',
    color: 'teal',
    bgColor: 'bg-teal-50',
    textColor: 'text-teal-800',
    borderColor: 'border-teal-200/80'
  },
  {
    value: 'hospital',
    labelMy: 'ဆေးရုံ',
    labelEn: 'Hospital', labelTh: 'โรงพยาบาล', labelZh: '医院',
    iconName: 'pharmacy',
    color: 'rose',
    bgColor: 'bg-rose-50',
    textColor: 'text-rose-800',
    borderColor: 'border-rose-200/80'
  },
  { 
    value: 'restaurant', 
    labelMy: 'စားသောက်ဆိုင် / Cafe', 
    labelEn: 'Restaurant / Cafe', labelTh: 'ร้านอาหาร / คาเฟ่', labelZh: '餐馆 / 咖啡馆', 
    iconName: 'restaurant',
    color: 'orange',
    bgColor: 'bg-orange-50',
    textColor: 'text-orange-800',
    borderColor: 'border-orange-200/80'
  },
  { 
    value: 'workshop', 
    labelMy: 'ဝပ်ရှော့ / ပြင်ဆင်ရေး', 
    labelEn: 'Workshop / Repairs', labelTh: 'อู่ซ่อม / ซ่อมแซม', labelZh: '修理厂 / 维修', 
    iconName: 'workshop',
    color: 'sky',
    bgColor: 'bg-sky-50',
    textColor: 'text-sky-800',
    borderColor: 'border-sky-200/80'
  },
  { 
    value: 'wholesale', 
    labelMy: 'လက်ကားဆိုင် / ဖြန့်ချိရေး', 
    labelEn: 'Wholesale / Distribution', labelTh: 'ร้านขายส่ง / จำหน่าย', labelZh: '批发 / 经销', 
    iconName: 'wholesale',
    color: 'indigo',
    bgColor: 'bg-indigo-50',
    textColor: 'text-indigo-800',
    borderColor: 'border-indigo-200/80'
  },
  // [v7.5.72] sm3 shop types — real presets so imported sm3 shops group
  // under their own type instead of piling under 'Other'.
  { 
    value: 'car-rental', 
    labelMy: 'ကားငှားခြင်း', 
    labelEn: 'Car Rental', labelTh: 'เช่ารถ', labelZh: '租车', 
    iconName: 'other',
    color: 'rose',
    bgColor: 'bg-rose-50',
    textColor: 'text-rose-800',
    borderColor: 'border-rose-200/80'
  },
  { 
    value: 'real-estate', 
    labelMy: 'အိမ်ခြံမြေ', 
    labelEn: 'Real Estate', labelTh: 'อสังหาริมทรัพย์', labelZh: '房地产', 
    iconName: 'other',
    color: 'teal',
    bgColor: 'bg-teal-50',
    textColor: 'text-teal-800',
    borderColor: 'border-teal-200/80'
  },
  { 
    value: 'advertising', 
    labelMy: 'ကြော်ငြာ', 
    labelEn: 'Advertising', labelTh: 'โฆษณา', labelZh: '广告', 
    iconName: 'other',
    color: 'blue',
    bgColor: 'bg-blue-50',
    textColor: 'text-blue-800',
    borderColor: 'border-blue-200/80'
  },
  { 
    value: 'oversea-employment', 
    labelMy: 'နိုင်ငံခြား အလုပ်အကိုင်', 
    labelEn: 'Oversea Employment', labelTh: 'งานต่างประเทศ', labelZh: '海外就业', 
    iconName: 'other',
    color: 'lime',
    bgColor: 'bg-lime-50',
    textColor: 'text-lime-800',
    borderColor: 'border-lime-200/80'
  },
  { 
    value: 'insurance', 
    labelMy: 'အာမခံ', 
    labelEn: 'Insurance', labelTh: 'ประกันภัย', labelZh: '保险', 
    iconName: 'other',
    color: 'amber',
    bgColor: 'bg-amber-50',
    textColor: 'text-amber-800',
    borderColor: 'border-amber-200/80'
  },
  { 
    value: 'local-employment', 
    labelMy: 'ပြည်တွင်း အလုပ်အကိုင်', 
    labelEn: 'Local Employment', labelTh: 'งานในประเทศ', labelZh: '国内就业', 
    iconName: 'other',
    color: 'emerald',
    bgColor: 'bg-emerald-50',
    textColor: 'text-emerald-800',
    borderColor: 'border-emerald-200/80'
  },
  { 
    value: 'seaman-shipping', 
    labelMy: 'သင်္ဘောသား & သင်္ဘော', 
    labelEn: 'Seaman & Shipping', labelTh: 'ลูกเรือและเดินเรือ', labelZh: '海员与航运', 
    iconName: 'other',
    color: 'sky',
    bgColor: 'bg-sky-50',
    textColor: 'text-sky-800',
    borderColor: 'border-sky-200/80'
  },
  { 
    value: 'general-services', 
    labelMy: 'အထွေထွေ ဝန်ဆောင်မှု', 
    labelEn: 'General Services', labelTh: 'บริการทั่วไป', labelZh: '一般服务', 
    iconName: 'other',
    color: 'indigo',
    bgColor: 'bg-indigo-50',
    textColor: 'text-indigo-800',
    borderColor: 'border-indigo-200/80'
  },
  { 
    value: 'custom-clearance', 
    labelMy: 'အကောက်ခွန် ရှင်းလင်းရေး', 
    labelEn: 'Custom Clearance', labelTh: 'พิธีการศุลกากร', labelZh: '海关清关', 
    iconName: 'other',
    color: 'orange',
    bgColor: 'bg-orange-50',
    textColor: 'text-orange-800',
    borderColor: 'border-orange-200/80'
  },
  { 
    value: 'other', 
    labelMy: 'အခြားဆိုင်များ', 
    labelEn: 'Other Stores', labelTh: 'ร้านค้าอื่น ๆ', labelZh: '其他商店', 
    iconName: 'other',
    color: 'purple',
    bgColor: 'bg-purple-50',
    textColor: 'text-purple-800',
    borderColor: 'border-purple-200/80'
  },
  { 
    value: 'unknown', 
    labelMy: 'အမည်မသိ / Import လုပ်ထားသော', 
    labelEn: 'Unknown / Imported', labelTh: 'ไม่ทราบชื่อ / นำเข้าแล้ว', labelZh: '未知 / 已导入', 
    iconName: 'other',
    color: 'slate',
    bgColor: 'bg-slate-200',
    textColor: 'text-slate-600',
    borderColor: 'border-slate-300'
  },
];

// [v7.6.43] Two-level shop taxonomy, approved by the user 2026-11-25:
// Category (parent) -> Subcategory (child). A shop stores the
// SUBCATEGORY value in `note` (unchanged since v7.5.72) and, from
// this version on, the parent id in `shopCategory`. The parent is
// DERIVED ON READ from the stored value, so the ~1,160 legacy
// public shops need no doc rewrite and no data migration: every
// one of the 16 old flat values maps to exactly one parent below.
// Custom note text (no preset) falls back to the stored parent,
// or to 'other' when no parent was ever stored.
export interface ShopCategoryDef {
  id: string;
  labelMy: string;
  labelEn: string;
  labelTh?: string;
  labelZh?: string;
  subTypes: string[];
}

export const SHOP_CATEGORIES: ShopCategoryDef[] = [
  { id: 'food', labelMy: 'စားသောက်ကုန်', labelEn: 'Food & Grocery', labelTh: 'อาหารและของชำ', labelZh: '餐饮与日用品', subTypes: ['grocery', 'restaurant', 'wholesale'] },
  { id: 'health', labelMy: 'ကျန်းမာရေး', labelEn: 'Health', labelTh: 'สุขภาพ', labelZh: '健康', subTypes: ['pharmacy', 'clinic', 'hospital'] },
  { id: 'vehicle', labelMy: 'ယာဉ်', labelEn: 'Vehicles', labelTh: 'ยานพาหนะ', labelZh: '车辆', subTypes: ['workshop', 'car-rental'] },
  { id: 'jobs', labelMy: 'အလုပ်အကိုင်', labelEn: 'Jobs', labelTh: 'งาน', labelZh: '工作', subTypes: ['oversea-employment', 'local-employment', 'seaman-shipping'] },
  { id: 'services', labelMy: 'ဝန်ဆောင်မှု', labelEn: 'Services', labelTh: 'บริการ', labelZh: '服务', subTypes: ['general-services', 'insurance', 'real-estate', 'advertising', 'custom-clearance'] },
  { id: 'other', labelMy: 'အခြား', labelEn: 'Other', labelTh: 'อื่น ๆ', labelZh: '其他', subTypes: ['other', 'unknown'] },
];

export const SHOP_CATEGORY_IDS: string[] = SHOP_CATEGORIES.map((c) => c.id);

export const SUBCATEGORY_PARENT: Record<string, string> = {};
for (const cat of SHOP_CATEGORIES) {
  for (const sub of cat.subTypes) SUBCATEGORY_PARENT[sub] = cat.id;
}

export interface ResolvedShopTaxonomy {
  categoryId: string;
  subType: string;
}

/**
 * Resolve a shop's two levels from what is stored. Known subcategory
 * values map to their parent deterministically; custom/empty notes
 * trust a valid stored parent and otherwise fall back to 'other'.
 * 'Unknown ...' import stubs always read as Unknown under Other,
 * whatever their stored note says (the same override ShopsView
 * always applied when grouping and filtering).
 */
export function resolveShopTaxonomy(shop: {
  name?: string;
  note?: string;
  shopCategory?: string;
}): ResolvedShopTaxonomy {
  if ((shop.name || '').startsWith('Unknown ')) {
    return { categoryId: 'other', subType: 'unknown' };
  }
  const note = (shop.note || '').trim();
  const parent = SUBCATEGORY_PARENT[note];
  if (parent) return { categoryId: parent, subType: note };
  const stored = (shop.shopCategory || '').trim();
  if (stored && SHOP_CATEGORY_IDS.includes(stored)) {
    return { categoryId: stored, subType: note || 'other' };
  }
  return { categoryId: 'other', subType: note || 'other' };
}

/**
 * [v7.6.71] The custom parent-type label a shop carries, if any.
 * Stored in `customCategory` (the ShopModal custom parent); the
 * grouping id in `shopCategory` stays 'other', so grouping and
 * filtering never see this value. Empty / whitespace-only reads
 * as absent — a preset pick stores '' and legacy docs lack the
 * field entirely.
 */
export function customCategoryLabel(shop: {
  customCategory?: string;
}): string {
  return (shop.customCategory || '').trim();
}

/**
 * [v7.6.71] Custom parent-type labels worth offering again: the
 * distinct labels on the LOADED shops (the same combined
 * public + private list the form's duplicate check consults),
 * first-seen order. Dropped: empties, the generic 'other' /
 * 'unknown' values, and anything that merely repeats a preset
 * (id or label in either language) — the preset chip already
 * offers that. The label rides on the shop doc, so it travels
 * with the shop to other devices on the same account; no new
 * collection is needed.
 */
export function collectCustomCategoryLabels(
  shops: readonly { customCategory?: string }[],
): string[] {
  const presetWords = new Set<string>();
  for (const cat of SHOP_CATEGORIES) {
    presetWords.add(cat.id.toLowerCase());
    presetWords.add(cat.labelMy.trim().toLowerCase());
    presetWords.add(cat.labelEn.trim().toLowerCase());
  }
  const out: string[] = [];
  const seen = new Set<string>();
  for (const s of shops || []) {
    const label = (s.customCategory || '').trim();
    if (!label) continue;
    const key = label.toLowerCase();
    if (key === 'other' || key === 'unknown') continue;
    if (presetWords.has(key)) continue;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(label);
  }
  return out;
}

export const MYANMAR_REGIONS: RegionData[] = [
  {
    id: 'yangon',
    nameMy: 'ရန်ကုန်တိုင်းဒေသကြီး',
    nameEn: 'Yangon Region', nameTh: 'Yangon Region', nameZh: 'Yangon Region',
    townships: [
      { id: 'latha', nameMy: 'လသာ', nameEn: 'Latha', nameTh: 'Latha', nameZh: 'Latha' },
      { id: 'lanmadaw', nameMy: 'လမ်းမတော်', nameEn: 'Lanmadaw', nameTh: 'Lanmadaw', nameZh: 'Lanmadaw' },
      { id: 'pabedan', nameMy: 'ပန်းဘဲတန်း', nameEn: 'Pabedan', nameTh: 'Pabedan', nameZh: 'Pabedan' },
      { id: 'kyauktada', nameMy: 'ကျောက်တံတား', nameEn: 'Kyauktada', nameTh: 'Kyauktada', nameZh: 'Kyauktada' },
      { id: 'kamayut', nameMy: 'ကမာရွတ်', nameEn: 'Kamayut', nameTh: 'Kamayut', nameZh: 'Kamayut' },
      { id: 'bahan', nameMy: 'ဗဟန်း', nameEn: 'Bahan', nameTh: 'Bahan', nameZh: 'Bahan' },
      { id: 'sanchaung', nameMy: 'စမ်းချောင်း', nameEn: 'Sanchaung', nameTh: 'Sanchaung', nameZh: 'Sanchaung' },
      { id: 'hlaing', nameMy: 'လှိုင်', nameEn: 'Hlaing', nameTh: 'Hlaing', nameZh: 'Hlaing' },
      { id: 'mayangone', nameMy: 'မရမ်းကုန်း', nameEn: 'Mayangone', nameTh: 'Mayangone', nameZh: 'Mayangone' },
      { id: 'yankin', nameMy: 'ရန်ကင်း', nameEn: 'Yankin', nameTh: 'Yankin', nameZh: 'Yankin' },
      { id: 'insein', nameMy: 'အင်းစိန်', nameEn: 'Insein', nameTh: 'Insein', nameZh: 'Insein' },
      { id: 'north_okalapa', nameMy: 'မြောက်ဥက္ကလာပ', nameEn: 'North Okkalapa', nameTh: 'North Okkalapa', nameZh: 'North Okkalapa' },
      { id: 'south_okalapa', nameMy: 'တောင်ဥက္ကလာပ', nameEn: 'South Okkalapa', nameTh: 'South Okkalapa', nameZh: 'South Okkalapa' },
      { id: 'thingangyun', nameMy: 'သင်္ဃန်းကျွန်း', nameEn: 'Thingangyun', nameTh: 'Thingangyun', nameZh: 'Thingangyun' },
      { id: 'thaketa', nameMy: 'သာကေတ', nameEn: 'Thaketa', nameTh: 'Thaketa', nameZh: 'Thaketa' },
      { id: 'dawbon', nameMy: 'ဒေါပုံ', nameEn: 'Dawbon', nameTh: 'Dawbon', nameZh: 'Dawbon' },
      { id: 'tamwe', nameMy: 'တာမွေ', nameEn: 'Tamwe', nameTh: 'Tamwe', nameZh: 'Tamwe' },
      { id: 'mingalartaungnyunt', nameMy: 'မင်္ဂလာတောင်ညွန့်', nameEn: 'Mingalar Taung Nyunt', nameTh: 'Mingalar Taung Nyunt', nameZh: 'Mingalar Taung Nyunt' },
      { id: 'mingaladon', nameMy: 'မင်္ဂလာဒုံ', nameEn: 'Mingaladon', nameTh: 'Mingaladon', nameZh: 'Mingaladon' },
      { id: 'shwepyitha', nameMy: 'ရွှေပြည်သာ', nameEn: 'Shwepyitha', nameTh: 'Shwepyitha', nameZh: 'Shwepyitha' },
      { id: 'hlaingtharya', nameMy: 'လှိုင်သာယာ', nameEn: 'Hlaingtharya', nameTh: 'Hlaingtharya', nameZh: 'Hlaingtharya' },
      { id: 'dagon_north', nameMy: 'ဒဂုံမြို့သစ်မြောက်ပိုင်း', nameEn: 'North Dagon', nameTh: 'North Dagon', nameZh: 'North Dagon' },
      { id: 'dagon_south', nameMy: 'ဒဂုံမြို့သစ်တောင်ပိုင်း', nameEn: 'South Dagon', nameTh: 'South Dagon', nameZh: 'South Dagon' },
      { id: 'dagon_east', nameMy: 'ဒဂုံမြို့သစ်အရှေ့ပိုင်း', nameEn: 'East Dagon', nameTh: 'East Dagon', nameZh: 'East Dagon' },
      { id: 'dagon_seikkan', nameMy: 'ဒဂုံမြို့သစ်ဆိပ်ကမ်း', nameEn: 'Dagon Seikkan', nameTh: 'Dagon Seikkan', nameZh: 'Dagon Seikkan' },
    ]
  },
  {
    id: 'mandalay',
    nameMy: 'မန္တလေးတိုင်းဒေသကြီး',
    nameEn: 'Mandalay Region', nameTh: 'Mandalay Region', nameZh: 'Mandalay Region',
    townships: [
      { id: 'chanayethazan', nameMy: 'ချမ်းအေးသာစံ', nameEn: 'Chanayethazan', nameTh: 'Chanayethazan', nameZh: 'Chanayethazan' },
      { id: 'mahaoatmyay', nameMy: 'မဟာအောင်မြေ', nameEn: 'Maha Aung Mye', nameTh: 'Maha Aung Mye', nameZh: 'Maha Aung Mye' },
      { id: 'pyigyidagun', nameMy: 'ပြည်ကြီးတံခွန်', nameEn: 'Pyigyidagun', nameTh: 'Pyigyidagun', nameZh: 'Pyigyidagun' },
      { id: 'chanmyathazi', nameMy: 'ချမ်းမြသာစည်', nameEn: 'Chanmyathazi', nameTh: 'Chanmyathazi', nameZh: 'Chanmyathazi' },
      { id: 'aungmyethazan', nameMy: 'အောင်မြေသာစံ', nameEn: 'Aungmyethazan', nameTh: 'Aungmyethazan', nameZh: 'Aungmyethazan' },
      { id: 'patheingyi', nameMy: 'ပုသိမ်ကြီး', nameEn: 'Patheingyi', nameTh: 'Patheingyi', nameZh: 'Patheingyi' },
      { id: 'pyinoolwin', nameMy: 'ပြင်ဦးလွင်', nameEn: 'Pyin Oo Lwin', nameTh: 'Pyin Oo Lwin', nameZh: 'Pyin Oo Lwin' },
      { id: 'nyaungu', nameMy: 'ညောင်ဦး', nameEn: 'Nyaung-U', nameTh: 'Nyaung-U', nameZh: 'Nyaung-U' },
      { id: 'myingyan', nameMy: 'မြင်းခြံ', nameEn: 'Myingyan', nameTh: 'Myingyan', nameZh: 'Myingyan' },
    ]
  },
  {
    id: 'naypyitaw',
    nameMy: 'နေပြည်တော် ပြည်ထောင်စုနယ်မြေ',
    nameEn: 'Naypyitaw Union Territory', nameTh: 'Naypyitaw Union Territory', nameZh: 'Naypyitaw Union Territory',
    townships: [
      { id: 'zayarthiri', nameMy: 'ဇေယျာသီရိ', nameEn: 'Zayarthiri', nameTh: 'Zayarthiri', nameZh: 'Zayarthiri' },
      { id: 'zabuthiri', nameMy: 'ဇမ္ဗူသီရိ', nameEn: 'Zabuthiri', nameTh: 'Zabuthiri', nameZh: 'Zabuthiri' },
      { id: 'dekkhinathiri', nameMy: 'ဒက္ခိဏသီရိ', nameEn: 'Dekkhinathiri', nameTh: 'Dekkhinathiri', nameZh: 'Dekkhinathiri' },
      { id: 'pyinmana', nameMy: 'ပျဉ်းမနား', nameEn: 'Pyinmana', nameTh: 'Pyinmana', nameZh: 'Pyinmana' },
      { id: 'leweway', nameMy: 'လယ်ဝေး', nameEn: 'Lewe', nameTh: 'Lewe', nameZh: 'Lewe' },
      { id: 'tatkon', nameMy: 'တပ်ကုန်း', nameEn: 'Tatkon', nameTh: 'Tatkon', nameZh: 'Tatkon' },
    ]
  },
  {
    id: 'shan',
    nameMy: 'ရှမ်းပြည်နယ်',
    nameEn: 'Shan State', nameTh: 'Shan State', nameZh: 'Shan State',
    townships: [
      { id: 'taunggyi', nameMy: 'တောင်ကြီး', nameEn: 'Taunggyi', nameTh: 'Taunggyi', nameZh: '东枝' },
      { id: 'lashio', nameMy: 'လားရှိုး', nameEn: 'Lashio', nameTh: 'Lashio', nameZh: '腊戍' },
      { id: 'kengtung', nameMy: 'ကျိုင်းတုံ', nameEn: 'Kengtung', nameTh: 'Kengtung', nameZh: 'Kengtung' },
      { id: 'kalaw', nameMy: 'ကလော', nameEn: 'Kalaw', nameTh: 'Kalaw', nameZh: 'Kalaw' },
      { id: 'nyaundshwe', nameMy: 'ညောင်ရွှေ', nameEn: 'Nyaungshwe', nameTh: 'Nyaungshwe', nameZh: 'Nyaungshwe' },
      { id: 'muse', nameMy: 'မူဆယ်', nameEn: 'Muse', nameTh: 'Muse', nameZh: '木姐' },
      { id: 'tachileik', nameMy: 'တာချီလိတ်', nameEn: 'Tachileik', nameTh: 'Tachileik', nameZh: '大其力' },
    ]
  },
  {
    id: 'mon',
    nameMy: 'မွန်ပြည်နယ်',
    nameEn: 'Mon State', nameTh: 'Mon State', nameZh: 'Mon State',
    townships: [
      { id: 'mawlamyine', nameMy: 'မော်လမြိုင်', nameEn: 'Mawlamyine', nameTh: 'Mawlamyine', nameZh: '毛淡棉' },
      { id: 'thaton', nameMy: 'သထုံ', nameEn: 'Thaton', nameTh: 'Thaton', nameZh: 'Thaton' },
      { id: 'mudon', nameMy: 'မုဒုံ', nameEn: 'Mudon', nameTh: 'Mudon', nameZh: 'Mudon' },
      { id: 'ye', nameMy: 'ရေး', nameEn: 'Ye', nameTh: 'Ye', nameZh: 'Ye' },
    ]
  },
  {
    id: 'kayin',
    nameMy: 'ကရင်ပြည်နယ်',
    nameEn: 'Kayin State', nameTh: 'Kayin State', nameZh: 'Kayin State',
    townships: [
      { id: 'hpaan', nameMy: 'ဘားအံ', nameEn: 'Hpa-An', nameTh: 'Hpa-An', nameZh: 'Hpa-An' },
      { id: 'myawaddy', nameMy: 'မြဝတီ', nameEn: 'Myawaddy', nameTh: 'Myawaddy', nameZh: 'Myawaddy' },
      { id: 'kawkareik', nameMy: 'ကော့ကရိတ်', nameEn: 'Kawkareik', nameTh: 'Kawkareik', nameZh: 'Kawkareik' },
    ]
  },
  {
    id: 'bago',
    nameMy: 'ပဲခူးတိုင်းဒေသကြီး',
    nameEn: 'Bago Region', nameTh: 'Bago Region', nameZh: 'Bago Region',
    townships: [
      { id: 'bago_ts', nameMy: 'ပဲခူး', nameEn: 'Bago', nameTh: 'Bago', nameZh: 'Bago' },
      { id: 'taungoo', nameMy: 'တောင်ငူ', nameEn: 'Taungoo', nameTh: 'Taungoo', nameZh: 'Taungoo' },
      { id: 'pyay_ts', nameMy: 'ပြည်', nameEn: 'Pyay', nameTh: 'Pyay', nameZh: 'Pyay' },
    ]
  },
  {
    id: 'sagaing',
    nameMy: 'စစ်ကိုင်းတိုင်းဒေသကြီး',
    nameEn: 'Sagaing Region', nameTh: 'Sagaing Region', nameZh: 'Sagaing Region',
    townships: [
      { id: 'monywa_ts', nameMy: 'မုံရွာ', nameEn: 'Monywa', nameTh: 'Monywa', nameZh: 'Monywa' },
      { id: 'sagaing_ts', nameMy: 'စစ်ကိုင်း', nameEn: 'Sagaing', nameTh: 'Sagaing', nameZh: 'Sagaing' },
      { id: 'shwebo', nameMy: 'ရွှေဘို', nameEn: 'Shwebo', nameTh: 'Shwebo', nameZh: 'Shwebo' },
    ]
  },
  {
    id: 'ayeyarwady',
    nameMy: 'ဧရာဝတီတိုင်းဒေသကြီး',
    nameEn: 'Ayeyarwady Region', nameTh: 'Ayeyarwady Region', nameZh: 'Ayeyarwady Region',
    townships: [
      { id: 'pathein_ts', nameMy: 'ပုသိမ်', nameEn: 'Pathein', nameTh: 'Pathein', nameZh: 'Pathein' },
      { id: 'hinthada', nameMy: 'ဟင်္သာတ', nameEn: 'Hinthada', nameTh: 'Hinthada', nameZh: 'Hinthada' },
      { id: 'myaungmya', nameMy: 'မြောင်းမြ', nameEn: 'Myaungmya', nameTh: 'Myaungmya', nameZh: 'Myaungmya' },
    ]
  },
  {
    id: 'magway',
    nameMy: 'မကွေးတိုင်းဒေသကြီး',
    nameEn: 'Magway Region', nameTh: 'Magway Region', nameZh: 'Magway Region',
    townships: [
      { id: 'magway_ts', nameMy: 'မကွေး', nameEn: 'Magway', nameTh: 'Magway', nameZh: 'Magway' },
      { id: 'pakokku', nameMy: 'ပခုက္ကူ', nameEn: 'Pakokku', nameTh: 'Pakokku', nameZh: 'Pakokku' },
    ]
  },
  {
    id: 'rakhine',
    nameMy: 'ရခိုင်ပြည်နယ်',
    nameEn: 'Rakhine State', nameTh: 'Rakhine State', nameZh: 'Rakhine State',
    townships: [
      { id: 'sittwe', nameMy: 'စစ်တွေ', nameEn: 'Sittwe', nameTh: 'Sittwe', nameZh: 'Sittwe' },
      { id: 'thandwe', nameMy: 'သံတွဲ', nameEn: 'Thandwe', nameTh: 'Thandwe', nameZh: 'Thandwe' },
    ]
  },
  {
    id: 'kachin',
    nameMy: 'ကချင်ပြည်နယ်',
    nameEn: 'Kachin State', nameTh: 'Kachin State', nameZh: 'Kachin State',
    townships: [
      { id: 'myitkyina', nameMy: 'မြစ်ကြီးနား', nameEn: 'Myitkyina', nameTh: 'Myitkyina', nameZh: '密支那' },
      { id: 'bhamo', nameMy: 'ဗန်းမော်', nameEn: 'Bhamo', nameTh: 'Bhamo', nameZh: 'Bhamo' },
    ]
  },
  {
    id: 'chin',
    nameMy: 'ချင်းပြည်နယ်',
    nameEn: 'Chin State', nameTh: 'Chin State', nameZh: 'Chin State',
    townships: [
      { id: 'hakha', nameMy: 'ဟားခါး', nameEn: 'Hakha', nameTh: 'Hakha', nameZh: 'Hakha' },
    ]
  },
  {
    id: 'kayah',
    nameMy: 'ကယားပြည်နယ်',
    nameEn: 'Kayah State', nameTh: 'Kayah State', nameZh: 'Kayah State',
    townships: [
      { id: 'loikaw', nameMy: 'လွိုင်ကော်', nameEn: 'Loikaw', nameTh: 'Loikaw', nameZh: 'Loikaw' },
    ]
  },
  {
    id: 'tanintharyi',
    nameMy: 'တနင်္သာရီတိုင်းဒေသကြီး',
    nameEn: 'Tanintharyi Region', nameTh: 'Tanintharyi Region', nameZh: 'Tanintharyi Region',
    townships: [
      { id: 'dawei', nameMy: 'ထားဝယ်', nameEn: 'Dawei', nameTh: 'Dawei', nameZh: 'Dawei' },
      { id: 'myeik', nameMy: 'မြိတ်', nameEn: 'Myeik', nameTh: 'Myeik', nameZh: 'Myeik' },
    ]
  }
];
