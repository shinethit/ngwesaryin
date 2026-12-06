import { BudgetConfig, Category, Debt, PlanLimits, PlanType, Transaction, UNBUDGETED_CATEGORY_ID, Wallet } from '../types';

export const DEFAULT_PLAN_LIMITS: Record<PlanType, PlanLimits> = {
  // [v7.5.55] SINGLE SOURCE OF TRUTH for plan limits. Every handler/modal
  // must read the CURRENT plan's row — Guest and Free each enforce their OWN
  // numbers, never shared, never falling back to another plan's row.
  // maxTransactions window: per CALENDAR MONTH for both Guest and Free
  // (count transactions dated on/after the 1st of the current month;
  // resets to 0 on the 1st of next month). Block the moment the count
  // reaches the limit. Guest = 15, Free = 150 (user decision 2026-11-06).
  guest: {
    maxTransactions: 15,
    maxDebts: 0,
    maxWallets: 1,
    maxBudgetCategories: 0,
    maxRecurringTransactions: 5,
    maxCollaborators: 2,
    maxVehicles: 1,
    hasBudgets: false,
    hasDebts: false,
    hasSavings: false,
    hasWalletSharing: false,
    hasExport: false,
    hasReceipts: false,
    hasCustomCategories: false,
    hasAdvancedCharts: false,
  },
  free: {
    maxTransactions: 150,
    maxDebts: 5,
    maxWallets: 2,
    maxBudgetCategories: 5,
    maxRecurringTransactions: 20,
    maxCollaborators: 10,
    maxVehicles: 1,
    hasBudgets: true,
    hasDebts: true,
    hasSavings: true,
    hasWalletSharing: true,
    hasExport: false,
    hasReceipts: true,
    hasCustomCategories: false,
    hasAdvancedCharts: true,
  },
  premium: {
    maxTransactions: 999999,
    maxDebts: 999999,
    maxWallets: 999,
    maxBudgetCategories: 999999,
    maxRecurringTransactions: 999999,
    maxCollaborators: 999999,
    maxVehicles: 999999,
    hasBudgets: true,
    hasDebts: true,
    hasSavings: true,
    hasWalletSharing: true,
    hasExport: true,
    hasReceipts: true,
    hasCustomCategories: true,
    hasAdvancedCharts: true,
  },
};

export const INITIAL_WALLETS: Wallet[] = [
  {
    id: 'cash',
    name: 'ငွေသား (လက်ဝယ်)',
    nameEn: 'Cash', nameTh: 'เงินสด (ในมือ)', nameZh: '现金（手头）',
    balance: 0,
    initialBalance: 0,
    color: '#10B981', // emerald
    icon: 'Banknote',
    isDefault: true,
  },
];

export const INITIAL_CATEGORIES: Category[] = [
  // Income categories
  {
    id: 'cat_salary',
    name: 'လစာ / လစဉ်ကြေး',
    nameEn: 'Salary', nameTh: 'เงินเดือน', nameZh: '工资',
    type: 'income',
    icon: 'Briefcase',
    color: '#10B981',
    subCategories: [
      { id: 'sub_sal_base', name: 'အခြေခံလစာ', nameEn: 'Base Salary', nameTh: 'เงินเดือนพื้นฐาน', nameZh: '基本工资', icon: 'pic:dollar-bills' },
      { id: 'sub_sal_ot', name: 'အချိန်ပိုကြေး (OT)', nameEn: 'Overtime Pay', nameTh: 'ค่าล่วงเวลา (OT)', nameZh: '加班费', icon: 'pic:alarm-clock' },
      { id: 'sub_sal_allowance', name: 'စရိတ်ထောက်ပံ့ကြေး', nameEn: 'Allowances', nameTh: 'เงินช่วยเหลือ/เบี้ยเลี้ยง', nameZh: '津贴', icon: 'pic:red-envelope' },
    ],
  },
  {
    id: 'cat_business',
    name: 'ဆိုင်ရောင်းရငွေ',
    nameEn: 'Business Sales', nameTh: 'รายได้จากการขาย', nameZh: '营业收入',
    type: 'income',
    icon: 'Store',
    color: '#059669',
    subCategories: [
      { id: 'sub_biz_retail', name: 'လက်လီရောင်းရငွေ', nameEn: 'Retail Sales', nameTh: 'ขายปลีก', nameZh: '零售收入', icon: 'pic:cash-register' },
      { id: 'sub_biz_wholesale', name: 'လက်ကားရောင်းရငွေ', nameEn: 'Wholesale Sales', nameTh: 'ขายส่ง', nameZh: '批发收入', icon: 'pic:delivery-truck' },
      { id: 'sub_biz_online', name: 'Online Shop ရောင်းရငွေ', nameEn: 'Online Orders', nameTh: 'ยอดขายร้านค้าออนไลน์', nameZh: '网店订单收入', icon: 'pic:browser-window' },
    ],
  },
  {
    id: 'cat_freelance',
    name: 'အလွတ်တန်းလုပ်ငန်း',
    nameEn: 'Freelance', nameTh: 'งานฟรีแลนซ์', nameZh: '自由职业',
    type: 'income',
    icon: 'Laptop',
    color: '#0D9488',
    subCategories: [
      { id: 'sub_free_project', name: 'ပရောဂျက်လုပ်ခ', nameEn: 'Project Work', nameTh: 'งานโครงการ', nameZh: '项目工作', icon: 'pic:presentation-board' },
      { id: 'sub_free_consult', name: 'အကြံပေးခ / သင်တန်းကြေး', nameEn: 'Consulting & Teaching', nameTh: 'ค่าที่ปรึกษา / ค่าสอน', nameZh: '咨询与教学费', icon: 'pic:graduation-cap' },
    ],
  },
  {
    id: 'cat_bonus',
    name: 'ဆုကြေး / လက်ဆောင်',
    nameEn: 'Bonus & Gift', nameTh: 'โบนัสและของขวัญ', nameZh: '奖金与礼金',
    type: 'income',
    icon: 'Gift',
    color: '#14B8A6',
    subCategories: [
      { id: 'sub_bon_perf', name: 'နှစ်ကုန်ဆုကြေး / Performance', nameEn: 'Bonus', nameTh: 'โบนัสสิ้นปี / ผลงาน', nameZh: '年终奖 / 绩效奖金', icon: 'pic:trophy' },
      { id: 'sub_bon_gift', name: 'မုန့်ဖိုး / လက်ဆောင်ငွေ', nameEn: 'Gift Money', nameTh: 'เงินค่าขนม / เงินของขวัญ', nameZh: '零花钱 / 礼金', icon: 'pic:gift-boxes' },
    ],
  },
  {
    id: 'cat_investment',
    name: 'အမြတ်ငွေ / အတိုး',
    nameEn: 'Investments', nameTh: 'การลงทุน', nameZh: '投资',
    type: 'income',
    icon: 'TrendingUp',
    color: '#047857',
    subCategories: [
      { id: 'sub_inv_interest', name: 'ဘဏ်အပ်ငွေအတိုး', nameEn: 'Bank Interest', nameTh: 'ดอกเบี้ยเงินฝากธนาคาร', nameZh: '银行存款利息', icon: 'pic:piggy-bank' },
      { id: 'sub_inv_dividend', name: 'အစုရှယ်ယာအမြတ်', nameEn: 'Dividends & Profit Share', nameTh: 'เงินปันผลและส่วนแบ่งกำไร', nameZh: '股息与利润分成', icon: 'pic:line-chart' },
    ],
  },
  {
    id: 'cat_income_other',
    name: 'အခြားဝင်ငွေ',
    nameEn: 'Other Income', nameTh: 'รายรับอื่น ๆ', nameZh: '其他收入',
    type: 'income',
    icon: 'PlusCircle',
    color: '#15803D',
    subCategories: [
      { id: 'sub_inc_misc', name: 'အထွေထွေဝင်ငွေ', nameEn: 'Miscellaneous', nameTh: 'รายรับเบ็ดเตล็ด', nameZh: '杂项收入', icon: 'pic:coins' },
    ],
  },
  {
    id: 'cat_transfer',
    name: 'ငွေလွှဲပြောင်းခြင်း',
    nameEn: 'Transfer', nameTh: 'การโอนเงิน', nameZh: '转账',
    type: 'expense',
    icon: 'ArrowLeftRight',
    color: '#6366F1',
    subCategories: [
      { id: 'sub_tf_out', name: 'ငွေလွှဲထွက်', nameEn: 'Transfer Out', nameTh: 'โอนออก', nameZh: '转出' },
      { id: 'sub_tf_in', name: 'ငွေလွှဲဝင်', nameEn: 'Transfer In', nameTh: 'โอนเข้า', nameZh: '转入' },
    ],
  },
  {
    // [v7.5.60 M-09] Dedicated category for reconcile adjustments —
    // NEVER salary/food. Used for BOTH directions (surplus = income tx,
    // deficit = expense tx); the tx's own `type` drives the totals, this
    // `type` only places the category in the expense picker/list.
    // Seeded here so the cloud sync merge (useSyncOperations) adds it to
    // existing users' category lists too.
    id: 'cat_reconcile',
    name: 'စာရင်းညှိချက်',
    nameEn: 'Balance Adjustment', nameTh: 'การปรับยอด', nameZh: '对账调整',
    type: 'expense',
    icon: 'Scale',
    color: '#64748B',
    subCategories: [
      { id: 'sub_rec_surplus', name: 'ပိုငွေညှိချက်', nameEn: 'Surplus Adjustment', nameTh: 'ปรับยอดส่วนเกิน', nameZh: '盈余调整', icon: 'pic:calculator' },
      { id: 'sub_rec_deficit', name: 'လိုငွေညှိချက်', nameEn: 'Deficit Adjustment', nameTh: 'ปรับยอดส่วนขาด', nameZh: '赤字调整', icon: 'pic:receipt' },
    ],
  },

  // Expense categories
  {
    id: 'cat_food',
    name: 'အစားအသောက်နှင့် ကုန်စုံ',
    nameEn: 'Food & Groceries', nameTh: 'อาหารและของชำ', nameZh: '餐饮与日用品',
    type: 'expense',
    icon: 'Utensils',
    color: '#EF4444',
    subCategories: [
      { id: 'sub_food_breakfast', name: 'မနက်စာ', nameEn: 'Breakfast', nameTh: 'อาหารเช้า', nameZh: '早餐', icon: 'pic:fried-egg' },
      { id: 'sub_food_lunch', name: 'နေ့လယ်စာ', nameEn: 'Lunch', nameTh: 'อาหารกลางวัน', nameZh: '午餐', icon: 'pic:rice-bowl' },
      { id: 'sub_food_dinner', name: 'ညနေစာ', nameEn: 'Dinner', nameTh: 'อาหารเย็น', nameZh: '晚餐', icon: 'pic:soup-bowl' },
      { id: 'sub_groc_market', name: 'စည်ပင်ဈေးဝယ် / ကုန်စုံ', nameEn: 'Fresh Market & Groceries', nameTh: 'ตลาดสดและของชำ', nameZh: '生鲜市场与杂货', icon: 'pic:fish' },
      { id: 'sub_groc_super', name: 'စူပါမားကတ်', nameEn: 'Supermarket', nameTh: 'ซูเปอร์มาร์เก็ต', nameZh: '超市', icon: 'pic:tin-can' },
      { id: 'sub_groc_kitchen', name: 'မီးဖိုချောင်သုံးကုန်', nameEn: 'Kitchen Supplies', nameTh: 'ของใช้ในครัว', nameZh: '厨房用品', icon: 'pic:oil-vinegar' },
      { id: 'sub_food_coffee', name: 'ကော်ဖီနှင့် မုန့်ဖိုး', nameEn: 'Coffee & Snacks', nameTh: 'กาแฟและของว่าง', nameZh: '咖啡与小吃', icon: 'pic:coffee-cup' },
      { id: 'sub_food_delivery', name: 'Food Delivery အရောက်ပို့', nameEn: 'Food Delivery', nameTh: 'สั่งอาหารเดลิเวอรี', nameZh: '外卖', icon: 'pic:pizza' },
    ],
  },
  {
    id: 'cat_transport',
    name: 'ခရီးစရိတ်နှင့် လမ်းစရိတ်',
    nameEn: 'Transportation & Travel', nameTh: 'การเดินทางและค่าเดินทาง', nameZh: '交通与出行',
    type: 'expense',
    icon: 'Bus',
    color: '#EAB308',
    subCategories: [
      { id: 'sub_trans_taxi', name: 'တက္ကစီ / Grab', nameEn: 'Taxi / Rideshare', nameTh: 'แท็กซี่ / เรียกรถ', nameZh: '出租车 / 网约车', icon: 'pic:taxi' },
      { id: 'sub_trans_bus', name: 'ဘတ်စကား / ရထား', nameEn: 'Bus & Public Transit', nameTh: 'รถบัสและขนส่งสาธารณะ', nameZh: '公交与公共交通', icon: 'pic:tram' },
      { id: 'sub_trans_flight', name: 'လေယာဉ် / အဝေးပြေးကား', nameEn: 'Flight & Long-distance Coach', nameTh: 'เครื่องบินและรถโดยสารทางไกล', nameZh: '飞机与长途客车', icon: 'pic:airplane' },
      { id: 'sub_trans_ferry', name: 'ဖယ်ရီ / သင်္ဘော', nameEn: 'Ferry & Water Transit', nameTh: 'เรือเฟอร์รีและขนส่งทางน้ำ', nameZh: '渡轮与水上交通', icon: 'pic:sailboat' },
      { id: 'sub_trans_toll', name: 'တံတားကြေး / လမ်းကြေး / Gate ကြေး', nameEn: 'Toll & Gate Fees', nameTh: 'ค่าผ่านสะพาน / ค่าผ่านทาง / ค่าประตู', nameZh: '过桥费 / 过路费 / 门费', icon: 'pic:ticket' },
    ],
  },
  {
    id: 'cat_vehicle',
    name: 'ယာဉ်စီမံခန့်ခွဲမှု',
    nameEn: 'Vehicle Management', nameTh: 'การจัดการยานพาหนะ', nameZh: '车辆管理',
    type: 'expense',
    icon: 'Car',
    color: '#0284C7',
    subCategories: [
      { id: 'sub_veh_fuel', name: 'စက်သုံးဆီ (ဓာတ်ဆီ/ဒီဇယ်)', nameEn: 'Fuel & Petrol', nameTh: 'น้ำมันเชื้อเพลิง (เบนซิน/ดีเซล)', nameZh: '燃油（汽油/柴油）', icon: 'pic:petrol-pump' },
      { id: 'sub_veh_maintenance', name: 'ပြုပြင်ထိန်းသိမ်းမှု / ဝန်ဆောင်ခ', nameEn: 'Maintenance & Service', nameTh: 'ซ่อมบำรุง / บริการ', nameZh: '维修保养 / 服务', icon: 'pic:wrench' },
      { id: 'sub_veh_parts', name: 'အပိုပစ္စည်းနှင့် ဆီလဲလှယ်ခြင်း', nameEn: 'Spare Parts & Engine Oil', nameTh: 'อะไหล่และน้ำมันเครื่อง', nameZh: '零部件与机油', icon: 'pic:bolt' },
      { id: 'sub_veh_tire', name: 'တာယာနှင့် လေဖိအား', nameEn: 'Tires & Wheel Alignment', nameTh: 'ยางและตั้งศูนย์ล้อ', nameZh: '轮胎与四轮定位' },
      { id: 'sub_veh_wash', name: 'ကားဆေး / သန့်ရှင်းရေး', nameEn: 'Car Wash & Detailing', nameTh: 'ล้างรถ / ทำความสะอาด', nameZh: '洗车 / 清洁', icon: 'pic:car-wash' },
      { id: 'sub_veh_license', name: 'လိုင်စင် / အခွန်နှင့် အာမခံ', nameEn: 'License, Tax & Insurance', nameTh: 'ใบอนุญาต / ภาษีและประกันภัย', nameZh: '牌照 / 税费与保险', icon: 'pic:certificate' },
    ],
  },
  {
    id: 'cat_utilities',
    name: 'အိမ်စရိတ်နှင့် ဘေလ်များ',
    nameEn: 'Bills & Utilities', nameTh: 'ค่าใช้จ่ายในบ้านและบิลต่าง ๆ', nameZh: '家庭开支与账单',
    type: 'expense',
    icon: 'Home',
    color: '#8B5CF6',
    subCategories: [
      { id: 'sub_util_rent', name: 'အိမ်ငှားခ', nameEn: 'House Rent', nameTh: 'ค่าเช่าบ้าน', nameZh: '房租', icon: 'pic:building' },
      { id: 'sub_util_elec', name: 'လျှပ်စစ်မီတာခ', nameEn: 'Electricity Bill', nameTh: 'ค่าไฟฟ้า', nameZh: '电费', icon: 'pic:electricity-bill' },
      { id: 'sub_net_mobile', name: 'ဖုန်းဘေလ်ငွေဖြည့် / ဒေတာ', nameEn: 'Mobile Data / Topup', nameTh: 'เติมเงินมือถือ / ดาต้า', nameZh: '手机话费 / 流量充值', icon: 'pic:smartphone' },
      { id: 'sub_net_fiber', name: 'အိမ်သုံး Wifi လစဉ်ကြေး', nameEn: 'Home Fiber Wifi', nameTh: 'WiFi ไฟเบอร์บ้านรายเดือน', nameZh: '家庭光纤宽带月费', icon: 'pic:globe' },
      { id: 'sub_util_water', name: 'ရေဖိုး / သန့်ရှင်းရေး', nameEn: 'Water & Maintenance', nameTh: 'ค่าน้ำ / ค่าทำความสะอาด', nameZh: '水费与维护费', icon: 'pic:water-bill' },
    ],
  },
  {
    id: 'cat_shopping',
    name: 'ဈေးဝယ်ခြင်း / အဝတ်အထည်',
    nameEn: 'Shopping', nameTh: 'ช้อปปิ้ง', nameZh: '购物',
    type: 'expense',
    icon: 'ShoppingCart',
    color: '#EC4899',
    subCategories: [
      { id: 'sub_shop_clothes', name: 'အဝတ်အထည်နှင့် ဖိနပ်', nameEn: 'Clothes & Footwear', nameTh: 'เสื้อผ้าและรองเท้า', nameZh: '服装与鞋类', icon: 'pic:dress' },
      { id: 'sub_shop_electronics', name: 'အီလက်ထရောနစ် / ဖုန်းဆက်စပ်', nameEn: 'Gadgets & Electronics', nameTh: 'อุปกรณ์อิเล็กทรอนิกส์ / อุปกรณ์เสริมโทรศัพท์', nameZh: '电子产品 / 手机配件', icon: 'pic:computer' },
      { id: 'sub_shop_personal', name: 'ကိုယ်ရေးကိုယ်တာ သုံးကုန်', nameEn: 'Personal Care', nameTh: 'ของใช้ส่วนตัว', nameZh: '个人护理用品', icon: 'pic:soap-dispenser' },
    ],
  },
  {
    id: 'cat_health',
    name: 'ဆေးဝါးနှင့် ကျန်းမာရေး',
    nameEn: 'Health & Medical', nameTh: 'ยาและสุขภาพ', nameZh: '医药与健康',
    type: 'expense',
    icon: 'HeartPulse',
    color: '#F43F5E',
    subCategories: [
      { id: 'sub_med_pharmacy', name: 'ဆေးဝါးဝယ်ယူစရိတ်', nameEn: 'Medicines', nameTh: 'ค่ายา', nameZh: '药品费用', icon: 'pic:capsule' },
      { id: 'sub_med_doctor', name: 'ဆေးခန်း / ဆရာဝန်ပြစရိတ်', nameEn: 'Clinic & Doctor', nameTh: 'คลินิก / ค่าพบแพทย์', nameZh: '诊所 / 医生诊费', icon: 'pic:stethoscope' },
      { id: 'sub_med_fitness', name: 'အားကစား / Gym', nameEn: 'Fitness & Sports', nameTh: 'กีฬา / ฟิตเนส', nameZh: '运动 / 健身', icon: 'pic:soccer-ball' },
    ],
  },
  {
    id: 'cat_charity',
    name: 'အလှူဒါန / လူမှုရေး',
    nameEn: 'Donation & Charity', nameTh: 'การบริจาค / การกุศล', nameZh: '捐赠与慈善',
    type: 'expense',
    icon: 'HeartHandshake',
    color: '#D97706',
    subCategories: [
      { id: 'sub_cha_religious', name: 'ဘုန်းကြီးကျောင်း / ဆွမ်း', nameEn: 'Religious & Merit', nameTh: 'วัด / ทำบุญ', nameZh: '寺庙 / 布施', icon: 'pic:oil-lamp' },
      { id: 'sub_cha_social', name: 'မင်္ဂလာဆောင် / လူမှုရေး', nameEn: 'Social Events & Gifts', nameTh: 'งานแต่งงาน / งานสังคม', nameZh: '婚礼 / 社交活动', icon: 'pic:balloons' },
      { id: 'sub_cha_family', name: 'မိဘထောက်ပံ့ကန်တော့ငွေ', nameEn: 'Family Support', nameTh: 'เงินสนับสนุนพ่อแม่', nameZh: '赡养父母费用', icon: 'pic:heart-gift' },
    ],
  },
  {
    id: 'cat_entertainment',
    name: 'ဖျော်ဖြေရေး / အပန်းဖြေ',
    nameEn: 'Entertainment', nameTh: 'บันเทิง / พักผ่อน', nameZh: '娱乐 / 休闲',
    type: 'expense',
    icon: 'Film',
    color: '#A855F7',
    subCategories: [
      { id: 'sub_ent_movie', name: 'ရုပ်ရှင် / ပွဲလမ်း', nameEn: 'Movies & Outings', nameTh: 'ภาพยนตร์ / เที่ยวเล่น', nameZh: '电影与外出游玩', icon: 'pic:cd-disc' },
      { id: 'sub_ent_sub', name: 'Netflix / Spotify Subscriptions', nameEn: 'Digital Subscriptions', nameTh: 'สมัครสมาชิก Netflix / Spotify', nameZh: 'Netflix / Spotify 订阅', icon: 'pic:music-note' },
      { id: 'sub_ent_travel', name: 'ခရီးသွား / အပန်းဖြေ', nameEn: 'Travel & Trips', nameTh: 'ท่องเที่ยว / พักผ่อน', nameZh: '旅行 / 度假', icon: 'pic:suitcase' },
    ],
  },
  {
    id: 'cat_expense_other',
    name: 'အထွေထွေ အသုံးစရိတ်',
    nameEn: 'Other Expense', nameTh: 'ค่าใช้จ่ายอื่น ๆ', nameZh: '其他支出',
    type: 'expense',
    icon: 'MoreHorizontal',
    color: '#64748B',
    subCategories: [
      { id: 'sub_exp_misc', name: 'အထွေထွေအသေးသုံး', nameEn: 'General Misc', nameTh: 'ค่าใช้จ่ายเบ็ดเตล็ดทั่วไป', nameZh: '一般杂项' },
    ],
  },
];

// Helper to get relative dates
const today = new Date();
const formatDate = (daysAgo: number): string => {
  const d = new Date(today);
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString().split('T')[0];
};

export const INITIAL_BUDGETS: BudgetConfig[] = [
  {
    id: 'cat_food',
    categoryId: 'cat_food',
    calcType: 'percentage', // ဝင်ငွေ၏ ၂၀%
    value: 20,
    walletId: 'all',
  },
  {
    id: 'cat_transport',
    categoryId: 'cat_transport',
    calcType: 'percentage', // ဝင်ငွေ၏ ၁၀%
    value: 10,
    walletId: 'all',
  },
  {
    // [v7.5.74] Vehicle (fuel) budget — fuel spending goes to cat_vehicle
    // (sub_veh_fuel, set in useVehicleHandlers) and previously had no
    // budget, so it never showed on a Budget card. 10% of income, all wallets.
    id: 'cat_vehicle',
    categoryId: 'cat_vehicle',
    calcType: 'percentage', // ဝင်ငွေ၏ ၁၀%
    value: 10,
    walletId: 'all',
  },
  {
    id: 'cat_utilities',
    categoryId: 'cat_utilities',
    calcType: 'fixed', // ငွေကျပ် ၁၀၀,၀၀၀
    value: 100000,
    walletId: 'cash', 
  },
  {
    id: UNBUDGETED_CATEGORY_ID,
    categoryId: UNBUDGETED_CATEGORY_ID, // အထွေထွေ (ဘတ်ဂျက်သီးသန့် မသတ်မှတ်ထားသော ကဏ္ဍများအားလုံး)
    calcType: 'fixed',
    value: 150000,
    walletId: 'all',
  },
];