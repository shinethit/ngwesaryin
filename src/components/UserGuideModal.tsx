import React, { useEffect, useState } from 'react';
import { X, BookOpen, Search, Sparkles, CheckCircle2, Wallet, ArrowLeftRight, HandCoins, PieChart, Cloud, ShieldCheck, Lock, Smartphone, HelpCircle, Plus, RefreshCw, TrendingUp, FileSpreadsheet, Zap, Users, KeyRound, ShieldAlert, LogOut, UserPlus, Layers, Activity, Database, Crown, Tags, Car, Store, GraduationCap, MessageCircle, NotebookPen, Settings, ArrowLeft, ChevronRight } from 'lucide-react';
import { useModalDismiss } from '../hooks/useModalDismiss';
import { FortuneLogo, LogoStyle } from './FortuneLogo';
import { getOfficialAppUrl } from '../lib/appUrl';
import type { Lang } from '../utils/i18n';
import { pick, pickTpl, textOf } from '../utils/i18nText';

interface UserGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: Lang;
  logoStyle?: LogoStyle;
  // [v7.5.60 G-N5] Optional — when provided, each topic that maps to
  // a real tab shows an "အခု သွားလုပ်မည် →" button to jump there.
  onNavigateTab?: (tab: string) => void;
}

export const UserGuideModal: React.FC<UserGuideModalProps> = ({
  isOpen,
  onClose,
  lang,
  logoStyle = 'pixiu',
  onNavigateTab,
}) => {
  const { backdropProps } = useModalDismiss(onClose); // [v7.7.2 F-03]
  const [searchQuery, setSearchQuery] = useState('');
  // [v7.7.4] Headings list first: null = the list of topic
  // headings; a number = that one topic open on its own page.
  const [selectedTopic, setSelectedTopic] = useState<number | null>(null);

  // [v7.5.60 G-N5] Which guide category jumps to which app tab.
  // Categories without a real destination (getting started, cloud /
  // PIN, data management, troubleshooting) get no button.
  // [v7.5.75] Budgets now has its own top-level tab ('budget').
  // [v7.5.77 GUIDE-REWRITE-7577] New guide categories jump to their tabs.
  const CATEGORY_TAB: Record<string, string> = {
    cashflow: 'transactions',
    debts: 'debts',
    wallets: 'wallets',
    shared_wallets: 'wallets',
    budgets: 'budget',
    plans: 'plans',
    settings: 'settings',
    categories: 'categories',
    vehicles: 'vehicles',
    shops: 'shops',
    education: 'education',
    feedback: 'feedback',
  };

  useEffect(() => {
    if (isOpen) setSelectedTopic(null);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (selectedTopic !== null) setSelectedTopic(null);
        else onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose, selectedTopic]);

  // [v7.7.11] Scroll-lock (user order 2026-12-14): while the guide
  // is open the page behind it must not scroll — body overflow is
  // locked and restored exactly on close/unmount, and the popup's
  // own scroller contains overscroll (class below) so reaching
  // its end never chains into the page.
  useEffect(() => {
    if (!isOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const categories = [
    {
      id: 'getting_started',
      icon: BookOpen,
      title: pick('စတင်အသုံးပြုပုံ', 'Getting Started', lang),
      desc: pick('Google Sign-In နှင့် ဧည့်သည်စနစ် သုံးစွဲပုံ', 'Google Auth & Guest Mode', lang),
    },
    {
      id: 'cashflow',
      icon: ArrowLeftRight,
      title: pick('ဝင်ငွေ/ထွက်ငွေ ရေးသွင်းခြင်း', 'Income & Expenses', lang),
      desc: pick('စာရင်းသစ် ထည့်ခြင်း၊ ပြင်ခြင်း၊ ဖျက်ခြင်း', 'Adding & managing cash flow', lang),
    },
    {
      id: 'debts',
      icon: HandCoins,
      title: pick('အကြွေးစာရင်း စီမံခန့်ခွဲမှု', 'Debt Management', lang),
      desc: pick('ရရန်/ပေးရန် အကြွေးနှင့် ဆပ်ငွေမှတ်တမ်း', 'Receivables, Payables & Repayments', lang),
    },
    {
      id: 'wallets',
      icon: Wallet,
      title: pick('ပိုက်ဆံအိတ်နှင့် ငွေလွှဲခြင်း', 'Wallets & Transfers', lang),
      desc: pick('KPay, WavePay, Cash သီးသန့်ခွဲခြင်း', 'Multi-wallets & internal transfers', lang),
    },
    {
      id: 'shared_wallets',
      icon: Users,
      title: pick('မျှဝေထားသော ပိုက်ဆံအိတ်နှင့် ခွင့်ပြုချက်များ', 'Shared Wallets & Permissions', lang),
      desc: pick('ပိုက်ဆံအိတ် မျှဝေခြင်းနှင့် လုပ်ပိုင်ခွင့် သတ်မှတ်ခြင်း', 'Sharing wallets & granular access control', lang),
    },
    {
      id: 'budgets',
      icon: PieChart,
      title: pick('ဘတ်ဂျက်၊ အစီရင်ခံစာ နှင့် ဈေးနှုန်း', 'Budget, Reports & Price Compare', lang),
      desc: pick('ဘတ်ဂျက် သတ်မှတ်ခြင်း၊ စာရင်းဇယားနှင့် ဈေးနှုန်း နှိုင်းယှဉ်ခြင်း', 'Budgets, monthly charts & price comparison', lang),
    },
    {
      id: 'plans',
      icon: Crown,
      title: pick('အစီအစဉ် & Premium', 'Plans & Premium', lang),
      desc: pick('ဧည့်သည်/Free ကန့်သတ်ချက်နှင့် Premium', 'Plan limits & Premium', lang),
    },
    {
      id: 'categories',
      icon: Tags,
      title: pick('ကဏ္ဍနှင့် ကဏ္ဍခွဲများ', 'Categories', lang),
      desc: pick('ကဏ္ဍ ထည့်ခြင်း၊ ပြင်ခြင်း၊ ဖျက်ခြင်း', 'Managing categories', lang),
    },
    {
      id: 'vehicles',
      icon: Car,
      title: pick('ယာဉ်စီမံခန့်ခွဲမှု', 'Vehicles', lang),
      desc: pick('ဆီစာရင်း၊ ထိန်းသိမ်းမှုနှင့် တာယာ', 'Fuel logs, maintenance & tyres', lang),
    },
    {
      id: 'shops',
      icon: Store,
      title: pick('ဆိုင်လိပ်စာ', 'Shops', lang),
      desc: pick('ဆိုင်များ ရှာဖွေခြင်းနှင့် သိမ်းခြင်း', 'Finding & saving shops', lang),
    },
    {
      id: 'education',
      icon: GraduationCap,
      title: pick('ပညာပေး', 'Learn', lang),
      desc: pick('ငွေကြေး ပညာပေး ဆောင်းပါးများ', 'Financial literacy articles', lang),
    },
    {
      id: 'feedback',
      icon: MessageCircle,
      title: pick('အကြံပြုချက်', 'Feedback', lang),
      desc: pick('အကြံပြုချက် ပေးပို့ခြင်းနှင့် အဆင့်သတ်မှတ်ခြင်း', 'Sending feedback & ratings', lang),
    },
    {
      id: 'settings',
      icon: Settings,
      title: pick('ဆက်တင်နှင့် စိတ်ကြိုက်ပြင်ဆင်မှု', 'Settings & Customization', lang),
      desc: pick('ဘာသာစကား၊ Theme၊ စာရင်းပြပုံနှင့် Backup', 'Language, Theme, Defaults & Backups', lang),
    },
    {
      id: 'cloud_security',
      icon: Cloud,
      title: pick('Cloud Sync & PIN Lock', 'Cloud Sync & Security', lang),
      desc: pick('အလိုအလျောက် သိမ်းခြင်းနှင့် PIN သော့', 'Auto sync, Excel export & PIN lock', lang),
    },
    {
      id: 'data_management',
      icon: Database,
      title: pick('ဒေတာ စီမံခန့်ခွဲမှု & သန့်ရှင်းရေး', 'Data Management & Reset', lang),
      desc: pick('စာရင်းဖျက်ခြင်း၊ Cloud စစ်ဆေးခြင်းနှင့် Backup သိမ်းဆည်းခြင်း', 'Cloud reconciliation, safe reset & backup restore', lang),
    },
    {
      id: 'troubleshooting',
      icon: ShieldAlert,
      title: pick('ချိတ်ဆက်မှု ပြဿနာများ ဖြေရှင်းနည်း', 'Troubleshooting & Network FAQs', lang),
      desc: pick('URL မှန်ကန်ရေးနှင့် Google Sign-in အမှားများ', 'App URL & sign-in connection issues', lang),
    },
  ];

  const guideTopics: { categoryId: string; title: string; icon: React.ComponentType<{ className?: string }>; steps: string[]; noJump?: boolean }[] = [
    {
      categoryId: 'getting_started',
      title: pick('၁။ Google, Email, Passkey သို့မဟုတ် ဧည့်သည်စနစ် ရွေးချယ်ခြင်း', '1. Choosing Sign-In or Guest Mode', lang),
      icon: Sparkles,
      steps: lang === 'my' ? [
        'အက်ပလီကေးရှင်း စတင်ဖွင့်ချိန်တွင် Google, Email/Password, Passkey သို့မဟုတ် ဧည့်သည်စနစ်ကို ရွေးချယ်နိုင်ပါသည်။',
        'Google / Email / Passkey ဖြင့် ဝင်ထားပါက အင်တာနက်ရှိချိန်တွင် စာရင်းဒေတာများကို Cloud ပေါ်သို့ Sync လုပ်သိမ်းဆည်းပေးသဖြင့် စက်ပြောင်းသုံးသည့်အခါ ပြန်လည်ရယူနိုင်ပါသည်။',
        'ဧည့်သည်စနစ်: အကောင့်ဖွင့်ရန် မလိုဘဲ စက်ထဲ၌သာ အလွယ်တကူ စမ်းသုံးနိုင်ပါသည်။ ဧည့်သည်အဖြစ် သုံးထားသော စာရင်းများသည် စက်ထဲမှာသာ ရှိပြီး၊ နောက်မှ Google/Email အကောင့်ဖြင့် ဝင်လိုက်လျှင် အကောင့်အသစ်သို့ ပြောင်းသွားကာ ဧည့်သည်စာရင်းများ ထိုအကောင့်မှာ မပေါ်ပါ (ဧည့်သည်အဖြစ် ပြန်ဝင်လျှင် ပြန်မြင်ရပါမည်)။',
      ] : [
        'Choose between Google Sign-In, Email/Password, Passkey, or Guest Mode on launch.',
        'Signed-in Accounts: Entries save on-device immediately and sync to your cloud account when internet is available so you can restore on another device.',
        'Guest Mode: Try the app without an account — data stays on this device only, with limits (see the Plans & Premium section). Signing in later with Google/Email moves you to a new account; your guest records will not show there (sign out and continue as guest to see them again).',
      ],
    },
    {
      categoryId: 'getting_started',
      title: pick('၂။ ဖုန်း သို့မဟုတ် ကွန်ပျူတာထဲ အက်ပ်အဖြစ် ထည့်သွင်းခြင်း', '2. Installing as App (PWA Installation)', lang),
      icon: Smartphone,
      steps: lang === 'my' ? [
        'Browser မလိုအပ်ဘဲ ဖုန်း HomeScreen သို့မဟုတ် Desktop တွင် သီးသန့် အက်ပလီကေးရှင်းအဖြစ် ထည့်သွင်း သုံးစွဲနိုင်ပါသည်။',
        'Mobile Sidebar အပေါ်ကတ်ဘေးရှိ "အက်ပ်သွင်းမည်" ခလုတ် (သို့မဟုတ် ဆက်တင် -> အဆင့်မြင့် -> အက်ပ်သွင်းမည်) ကို နှိပ်ပါ။',
        'အင်တာနက် မရှိသည့် အချိန်များတွင်လည်း စာရင်းမှတ်ခြင်းနှင့် ကြည့်ရှုခြင်းများကို Offline သုံးနိုင်ပြီး Cloud Sync နှင့် ငွေလဲနှုန်း စသည့် ဝန်ဆောင်မှုများအတွက် အင်တာနက် လိုအပ်ပါသည်။',
      ] : [
        'Install NgweSarYin directly to your Phone or Computer home screen as a standalone PWA app.',
        'Tap "အက်ပ်သွင်းမည်" (Install) next to your account card in the Mobile Sidebar — or use Install App under Settings -> Advanced.',
        'Record logging and browsing work offline on cached data; Cloud Sync, sign-in, and currency rate updates require an internet connection.',
      ],
    },
    {
      categoryId: 'getting_started',
      title: pick('၃။ Dashboard ကို ဖတ်ရှုခြင်းနှင့် Smart Calendar အကျဉ်းချုပ်', '3. Reading the Dashboard & Smart Calendar Summary', lang),
      icon: Activity,
      steps: lang === 'my' ? [
        'Dashboard တွင် ဝင်ငွေ၊ ထွက်ငွေ၊ လက်ကျန်နှင့် Quick Access ခလုတ်များ (ပညာပေး၊ အကြံပြုချက် စသည်) ကို တစ်နေရာတည်း မြင်ရသည်။',
        'Smart Calendar အကျဉ်းချုပ်တွင် ရက်စွဲတစ်ခုချင်းစီ၏ ဝင်ငွေ၊ ထွက်ငွေ၊ အသားတင် (ကျန်) ငွေကို ပြသည် — သိန်းဂဏန်းဖြင့် ပြထားပြီး၊ ပမာဏကို နှိပ်လျှင် ကျပ်အတိအကျ မြင်ရသည်။',
        'လကို ပြောင်းကြည့်နိုင်သည်။ ရက်စွဲတစ်ခုကို နှိပ်လျှင် ထိုနေ့၏ စာရင်းအားလုံး ပေါ်လာသည်။',
        'မျှဝေထားသော ပိုက်ဆံအိတ်မှ စာရင်းများလည်း သီးသန့် အမှတ်အသားဖြင့် ပါဝင်သည်။',
        'ပြက္ခဒိန်အပေါ်က ခလုတ် သုံးခုဖြင့် ဈေးနေ့ (ရွှေညောင်→ညောင်ရွှေ→ဟိုပုံး→တောင်ကြီး→တောင်နီ ၅ ရက် အလှည့်ကျ)၊ မြန်မာရက်စွဲနှင့် ရုံးပိတ်ရက်များကို ဖွင့်/ပိတ် ကြည့်နိုင်သည်။ ရုံးပိတ်ရက်များသည် တရားဝင် ကြေညာချက်အတိုင်း ဖြစ်ပြီး၊ ကြေညာထားသော နှစ်များတွင်သာ အပိုပိတ်ရက်များ ပါဝင်သည်။',
      ] : [
        'The Dashboard shows income, expenses, balance, and Quick Access buttons (Learn, Feedback, and more) in one place.',
        'The Smart Calendar Summary shows each date\'s income, expenses, and net — in lakhs by default; tap an amount to see the exact kyat value.',
        'Switch months freely. Tap any date to see all of that day\'s records.',
        'Records from shared wallets appear with their own shared marker.',
        'Use the three switches above the calendar to show or hide market days (Shwe Nyaung → Nyaung Shwe → Hopone → Taunggyi → Taung Ni, rotating every 5 days), Myanmar dates, and public holidays. Public holidays follow the official announcement, and additional holidays are included only for announced years.',
      ],
    },
    {
      // [v7.7.0] Daily Notes guide topic (opt-in). App-level
      // privacy wording only — no stronger claim.
      categoryId: 'getting_started',
      title: lang === 'my' ? '၄။ နေ့စဉ်မှတ်စု ရေးခြင်း' : '4. Writing Daily Notes',
      icon: NotebookPen,
      steps: lang === 'my' ? [
        'နေ့စဉ်မှတ်စုသည် မူလအားဖြင့် ပိတ်ထားပါသည်။ သုံးလိုလျှင် ဆက်တင်ထဲရှိ "နေ့စဉ်မှတ်စု သုံးမည်" ခလုတ်ကို ဖွင့်ပါ။ ပိတ်ထားချိန်တွင် မှတ်စု ဘာမျှ မပေါ်ပါ။',
        'ဖွင့်ပြီးလျှင် ပြက္ခဒိန်ချုပ် အောက်ရှိ "ဒီနေ့မှတ်စု" နေရာတွင် ရွေးထားသောနေ့အတွက် မှတ်စု ရေးနိုင်သည်။ တစ်နေ့တည်းတွင် မှတ်စု အများကြီး ရေးနိုင်ပြီး မှတ်စုရှိသောနေ့တွင် ခဲတံပုံ အမှတ်အသား ပေါ်သည်။ မျက်စိခလုတ်ဖြင့် ထိုနေရာကို ဝှက်/ပြ နိုင်သည်။',
        'မှတ်စုရေးချိန်တွင် စိတ်အခြေအနေ ရွေးနိုင်ပြီး #အမှတ်အသား (tag) များ ထည့်နိုင်သည် — ဥပမာ #မိသားစု။ မှတ်စုစာရင်းတွင် စိတ်အခြေအနေနှင့် tag အလိုက် စစ်ထုတ်နိုင်ပြီး ဆက်တိုက်ရေးထားသော ရက်အရေအတွက်နှင့် ယခင်နှစ်များက ဒီနေ့မှတ်စုများကိုလည်း ပြပေးသည်။',
        'Sidebar ရှိ "၈ - နေ့စဉ်မှတ်စု" တွင် မှတ်စုအားလုံးကို ရက်စွဲအလိုက် ကြည့်နိုင်ပြီး စာသားဖြင့် ရှာနိုင်သည်။',
        '🔒 ကိုယ်တစ်ယောက်တည်းသာ မြင်ရပါသည်။ မျှဝေထားသော ပိုက်ဆံအိတ် အဖွဲ့ဝင်များ မမြင်ရပါ။ မှတ်စုများသည် ကိုယ့်အကောင့်ဖြင့်သာ ဖွင့်၍ ရပါသည်။',
        'ဧည့်သည်အဖြစ် ရေးထားသော မှတ်စုများသည် ဒီစက်ထဲမှာသာ ရှိပါသည်။ အကောင့်ဝင်ပြီး ပေါင်းထည့်ရန် ရွေးချယ်မှ Cloud မှာ သိမ်းပါမည်။',
        'ပိတ်လိုက်လျှင် မှတ်စုများ မပျက်ပါ — ပြန်ဖွင့်လျှင် ပြန်မြင်ရပါမည်။ Backup (JSON) ဖိုင်ထဲတွင် နေ့စဉ်မှတ်စုများလည်း ပါဝင်သောကြောင့် ဖိုင်ကို သူများ မမြင်အောင် သိမ်းပါ။',
      ] : [
        'Daily Notes is off by default. To use it, open Settings (Account) and turn on "Use Daily Notes". While it is off, no notes appear anywhere.',
        'Once enabled, write notes for the selected day in the "Journal for this day" section below the calendar summary. You can write several notes on one day; days with notes show a pen marker, and the eye button shows or hides that section.',
        'While writing you can pick a mood and add #tags (for example #family). The notes list can filter by mood and tag, and shows your writing streak and notes from this day in past years.',
        'Open "8 - Daily Notes" in the Sidebar to see all your notes grouped by date and search their text.',
        '🔒 Only you can see this. Shared-wallet members cannot. Your notes open only with your own account in the app.',
        'Guest notes stay on this device. Sign in and choose to merge them to keep them in the cloud.',
        'Turning Daily Notes off does not delete anything — turn it back on to see your notes again. Backup (JSON) files also contain your Daily Notes, so keep the file private.',
      ],
    },
    {
      categoryId: 'getting_started',
      title: pick('၅။ အသိပေးချက် ခေါင်းလောင်း (Bell) ကို ကြည့်ခြင်း', '5. Checking the Notification Bell', lang),
      icon: ShieldCheck,
      steps: lang === 'my' ? [
        'အပေါ်ဘားရှိ ခေါင်းလောင်း (Bell) သင်္ကေတကို နှိပ်လျှင် အသိပေးချက်များ ပေါ်လာသည် — ပေးရန် ရက်နီးနေသော အကြွေးများနှင့် ဘတ်ဂျက် သတိပေးချက်များ ဖြစ်သည်။',
        'အသိပေးချက်တစ်ခုကို နှိပ်လျှင် သက်ဆိုင်ရာ အကြွေး သို့မဟုတ် ဘတ်ဂျက်သို့ တိုက်ရိုက် ရောက်သွားသည်။',
        'အသိပေးချက်များသည် အက်ပ်အတွင်းသာ ဖြစ်သည် — ဖုန်း အပြင်ဘက်သို့ ပေးပို့ခြင်း (push) မရှိပါ။',
      ] : [
        'Tap the bell icon in the top bar to see notifications — debts coming due and budget warnings.',
        'Tapping a notification takes you straight to that debt or budget.',
        'Notifications are in-app only — nothing is pushed outside the phone.',
      ],
    },
    {
      categoryId: 'cashflow',
      title: pick('၁။ ဝင်ငွေ / ထွက်ငွေ စာရင်းသစ် ရေးသွင်းပုံ', '1. Recording Incomes & Expenses', lang),
      icon: Plus,
      steps: lang === 'my' ? [
        'အောက်ခြေ အလယ်က "+" ခလုတ်၊ Dashboard ပေါ်က "ဝင်ငွေ" / "ထွက်ငွေ" ခလုတ်၊ Desktop ဘေးဘားရှိ "+ မှတ်တမ်းသစ်" (သို့) စာရင်း စာမျက်နှာက "ထည့်မည်" ခလုတ်ကို နှိပ်ပါ။',
        'ဝင်ငွေ (Income) သို့မဟုတ် ထွက်ငွေ (Expense) အမျိုးအစားကို ရွေးပါ။',
        'ပမာဏ၊ အကြောင်းအရာ၊ ကဏ္ဍနှင့် အသုံးပြုသည့် ပိုက်ဆံအိတ်တို့ကို ရွေးချယ်ပါ။',
        'လိုအပ်ပါက ရက်စွဲပြောင်းခြင်း၊ မှတ်စုရေးခြင်းနှင့် ကဏ္ဍခွဲများ (Subcategories) ကို ထည့်သွင်းနိုင်ပါသည်။',
      ] : [
        'Tap the green "+" button in the bottom bar, the "Income" / "Expense" buttons on Home, "+ New Record" in the Desktop rail, or "Add" on the Records page.',
        'Select Income or Expense transaction type.',
        'Enter amount, title, category, and target wallet.',
        'Optionally customize transaction date, subcategory, and detailed notes.',
      ],
    },
    {
      categoryId: 'cashflow',
      title: pick('၂။ စာရင်းများကို ရှာဖွေခြင်း၊ ပြင်ဆင်ခြင်းနှင့် ဖျက်ခြင်း', '2. Searching, Editing & Deleting Records', lang),
      icon: Search,
      steps: lang === 'my' ? [
        'အပေါ်ဘားရှိ "ရှာဖွေရန်" (⌘K) ခလုတ်ကို နှိပ်၍ အမည်၊ ပမာဏ၊ ရက်စွဲ သို့မဟုတ် မှတ်စုများဖြင့် စက္ကန့်ပိုင်းအတွင်း ရှာနိုင်ပါသည်။',
        'ဝင်ငွေ/ထွက်ငွေ စာရင်းဇယားတွင် သက်ဆိုင်ရာ စာရင်းကဒ်ပေါ်ရှိ ခဲတံပုံ (Edit) ခလုတ်ဖြင့် အချက်အလက်များကို ပြန်လည်ပြင်ဆင်နိုင်ပါသည်။',
        'အမှိုက်ပုံးပုံ (Delete) ခလုတ်ဖြင့် စာရင်းမှန်မှန် မှားမှား အလွယ်တကူ ဖျက်ပစ်နိုင်ပြီး ပိုက်ဆံအိတ် လက်ကျန်ငွေ အလိုအလျောက် ပြန်လည်ညှိပေးပါသည်။',
      ] : [
        'Use the top search bar (⌘K) to quickly query by keyword, category, note, or exact amount.',
        'Click the Edit (pencil) icon on any transaction card to modify details.',
        'Click Delete (trash) to remove transactions; wallet balances automatically recalculate.',
      ],
    },
    {
      categoryId: 'cashflow',
      title: pick('၃။ မျှဝေထားသော ပိုက်ဆံအိတ်အတွင်း သော့ခတ်ထားသော ခွင့်ပြုချက်များ', '3. Permission Locks in Shared Wallets', lang),
      icon: Lock,
      steps: lang === 'my' ? [
        'အခြားသူတစ်ဦး၏ မျှဝေထားသော ပိုက်ဆံအိတ်တွင် ပိုင်ရှင်မှ သင့်အတွက် ဝင်ငွေ သို့မဟုတ် ထွက်ငွေ ဆိုင်ရာ လုပ်ပိုင်ခွင့်များ ကန့်သတ်ထားပါက သော့ခတ် (Lock 🔒) သင်္ကေတဖြင့် ပေါ်နေမည်ဖြစ်ပါသည်။',
        'ခွင့်ပြုချက်မရှိသော လုပ်ဆောင်ချက်များ (ဥပမာ- ထွက်ငွေထည့်ခွင့်၊ ပြင်ဆင်ခွင့်၊ ဖျက်ခွင့်) ကို မတော်တဆ စာရင်းမမှားစေရန် စနစ်မှ အလိုအလျောက် ပိတ်ပင်ကာကွယ်ပေးထားပါသည်။',
        'လုပ်ပိုင်ခွင့်များ ပြောင်းလဲလိုပါက ထို ပိုက်ဆံအိတ်၏ မူရင်းပိုင်ရှင် (Owner) ထံ တောင်းဆိုနိုင်ပါသည်။',
      ] : [
        'If a wallet owner has restricted your permissions on a shared wallet, lock icons (🔒) and warnings will indicate unavailable actions.',
        'Actions without permission (such as adding, editing, or deleting expenses/incomes) are safely disabled by the system.',
        'To request permission adjustments, contact the owner of the shared wallet.',
      ],
    },
    {
      categoryId: 'cashflow',
      title: pick('၄။ စာရင်းတစ်ခုကို ကဏ္ဍအလိုက် ခွဲရေးခြင်း', '4. Splitting One Record Across Categories', lang),
      icon: Layers,
      steps: lang === 'my' ? [
        'ငွေပေးချေမှု တစ်ခုတည်းတွင် ကဏ္ဍအမျိုးမျိုး ပါဝင်နေလျှင် (ဥပမာ စျေးဝယ်တစ်ခုတည်း၌ အစားအသောက် + အိမ်သုံးပစ္စည်း) Split ကို ဖွင့်ပါ။',
        'အပိုင်းတစ်ခုချင်းစီတွင် ပစ္စည်းအမည်၊ ဈေး × အရေအတွက် = စုစုပေါင်း နှင့် ကဏ္ဍကို ထည့်ပါ။ အပိုင်းအားလုံး ပေါင်းလျှင် မူလပမာဏနှင့် တူရမည်။',
        'Split ဖွင့်ထားသော စာရင်းတွင် ဈေးနှုန်း နှိုင်းယှဉ်ခြင်း အတွက် ပစ္စည်းအမည်များကို သုံးသည် — ပစ္စည်းအမည်ကို တစ်ပုံစံတည်း ရေးပါ။',
        'မှတ်ချက် — စုငွေအိုးထဲ ထည့်သော စာရင်းတွင် Split သုံး၍ မရပါ။',
      ] : [
        'If one payment covers several categories (e.g. one shopping trip with food + household items), switch Split on.',
        'For each slice enter the item name, price × quantity = total, and its category. All slices together must equal the original amount.',
        'Split item names feed Compare Price — always spell each item name the same way.',
        'Note: Split cannot be used on a savings-pot transfer record.',
      ],
    },
    {
      categoryId: 'cashflow',
      title: pick('၅။ ပစ္စည်းအမည် အကြံပြုချက်နှင့် ယခင်ဈေး', '5. Item-Name Suggestions & Previous Price', lang),
      icon: Search,
      steps: lang === 'my' ? [
        'ပစ္စည်းအမည် ရိုက်လျှင် အရင်က ရေးခဲ့ဖူးသော အမည်များ အကြံပြုချက်အဖြစ် ပေါ်လာသည် — အဲဒီထဲက ရွေးလိုက်လျှင် စာလုံးပုံစံ တူညီပြီး ဈေးနှုန်း နှိုင်းယှဉ်ခြင်းက မှန်ကန်သည်။',
        'အရင်က ဝယ်ဖူးသော ပစ္စည်းဆိုလျှင် "ယခင်ဈေး" ကို ပြပေးသည် — ဈေးတက်သလား၊ ကျသလား ချက်ချင်း သိနိုင်သည်။',
        'ပစ္စည်းအမည်ကို ပုံစံမတူ ရေးမိလျှင် ပစ္စည်းကွဲအဖြစ် မှတ်ပြီး ဈေးသမိုင်း ကွဲသွားမည် — အမြဲ တစ်ပုံစံတည်း ရေးပါ။',
      ] : [
        'As you type an item name, names you entered before appear as suggestions — picking one keeps the spelling identical, so Compare Price stays correct.',
        'For an item you bought before, the previous price ("ယခင်ဈေး") is shown, so you can see at once whether the price rose or fell.',
        'A differently-spelled name is treated as a different item and splits its price history — always write it the same way.',
      ],
    },
    {
      categoryId: 'cashflow',
      title: pick('၆။ ဝင်ငွေ "ဘယ်ကရလဲ" နှင့် ဆိုင်အမည်', '6. Income "Received From" & Shop Name', lang),
      icon: Sparkles,
      steps: lang === 'my' ? [
        'ဝင်ငွေ စာရင်း ရေးချိန်တွင် "ဘယ်ကရလဲ" နေရာတွင် ငွေပေးသူ/ရင်းမြစ် အမည်ကို ရိုးရိုးစာသားဖြင့် ရေးနိုင်သည် — ဝယ်ယူမှု စာရင်းနှင့် မပတ်သက်ပါ၊ မှတ်စုသဘောသာ ဖြစ်သည်။',
        'ထွက်ငွေ စာရင်း ရေးချိန်တွင် ဆိုင်အမည်ကို ထည့်နိုင်သည် — ဆိုင်အမည် ထည့်ထားသော စာရင်းများသည် ဆိုင်အလိုက် ရှာဖွေခြင်းနှင့် ဈေးနှုန်း နှိုင်းယှဉ်ခြင်းတွင် အသုံးဝင်သည်။',
        'ဆိုင်အမည် မထည့်လည်း စာရင်း ရေးလို့ ရသည် — မဖြစ်မနေ ဖြည့်ရသော အကွက် မဟုတ်ပါ။',
      ] : [
        'On an income record, "Received from" (ဘယ်ကရလဲ) takes the payer/source name as plain text — a note only, with no purchase side effects.',
        'On an expense record you can add the shop name — records with a shop name are useful for shop search and price comparison.',
        'The shop name is optional — a record saves fine without it.',
      ],
    },
    {
      categoryId: 'debts',
      title: pick('၁။ ရရန်ရှိ / ပေးရန်ရှိ အကြွေးစာရင်း ရေးသွင်းပုံ', '1. Managing Receivables & Payables', lang),
      icon: HandCoins,
      steps: lang === 'my' ? [
        '"အကြွေးစာရင်း" မီနူးသို့ သွား၍ "ရရန်ရှိအကြွေး" (ငွေထုတ်ချေးထားခြင်း) သို့မဟုတ် "ပေးရန်ရှိအကြွေး" (ငွေချေးယူထားခြင်း) ထည့်သွင်းပါ။',
        'အကြွေးရှင်/အကြွေးယူသူ အမည်၊ ပမာဏ၊ တောင်းဆိုရမည့်/ဆပ်ရမည့် ရက်စွဲ (Due Date) နှင့် မှတ်စုတို့ကို သတ်မှတ်နိုင်သည်။',
        'ရက်လွန်နေသည့် အကြွေးများကို စနစ်မှ Red Alert သတိပေးချက်များဖြင့် ပေါ်လွင်စွာ ပြသပေးပါသည်။',
      ] : [
        'Navigate to the Debts tab and add "Receivable" (money owed to you) or "Payable" (money you owe).',
        'Set debtor/creditor name, amount, target due date, and an optional note.',
        'Overdue debts are highlighted with clear urgency badges.',
      ],
    },
    {
      categoryId: 'debts',
      title: pick('၂။ အကြွေး အပိုင်းလိုက် ဆပ်ခြင်း', '2. Partial & Full Debt Repayments', lang),
      icon: CheckCircle2,
      steps: lang === 'my' ? [
        'အကြွေးကဒ်ပေါ်ရှိ "+ ငွေဆပ်မည်" (ရရန်ရှိအကြွေးဆိုလျှင် "+ ငွေပြန်လက်ခံမည်") ခလုတ်ကို နှိပ်ပါ။',
        'ပြန်ဆပ်သည့် ပမာဏနှင့် လက်ခံရရှိသည့်/ပေးချေသည့် ပိုက်ဆံအိတ်ကို ရွေးပါ။',
        'အကြွေးကျန် ပမာဏ အလိုအလျောက် လျော့နည်းသွားမည်ဖြစ်ပြီး ပိုက်ဆံအိတ်ထဲသို့ ငွေစာရင်း အလိုအလျောက် ဝင်/ထွက် သွားမည် ဖြစ်ပါသည်။',
      ] : [
        'Click "+ Make Payment" (or "+ Receive Payment" for a receivable) on any debt record.',
        'Enter partial or full repayment amount and select the destination wallet.',
        'Remaining balance updates automatically and generates a corresponding wallet transaction.',
      ],
    },
    {
      categoryId: 'wallets',
      title: pick('၁။ KBZPay, WavePay, Cash ပိုက်ဆံအိတ်များ ခွဲခြားခြင်း', '1. Managing Multiple Wallets & Accounts', lang),
      icon: Wallet,
      steps: lang === 'my' ? [
        '"ပိုက်ဆံအိတ်များ" Tab တွင် KBZPay, WavePay, AYA Bank, လက်ငင်းငွေစသဖြင့် မိမိ သုံးစွဲသော Account များကို စီမံနိုင်ပါသည်။',
        'ပိုက်ဆံအိတ် အသစ်များ ထပ်တိုးခြင်း၊ စတင်လက်ကျန်ငွေ (Initial Balance) သတ်မှတ်ခြင်းများကို ပြုလုပ်နိုင်သည်။',
        'ပိုက်ဆံအိတ် တစ်ခုချင်းစီ၏ ဝင်ငွေ၊ ထွက်ငွေနှင့် စုစုပေါင်း လက်ကျန်ငွေများကို သီးသန့် စစ်ဆေးနိုင်ပါသည်။',
      ] : [
        'Organize accounts across KBZPay, WavePay, Cash, Bank Accounts, and custom mobile wallets.',
        'Add new wallets and set initial opening balances.',
        'View separate transaction histories and real-time net balances per wallet.',
      ],
    },
    {
      categoryId: 'wallets',
      title: pick('၂။ ပိုက်ဆံအိတ် အချင်းချင်း ငွေလွှဲခြင်းနှင့် Balance Reconciliation', '2. Wallet Transfers & Balance Reconcile', lang),
      icon: RefreshCw,
      steps: lang === 'my' ? [
        'ပိုက်ဆံအိတ် အချင်းချင်း ငွေလွှဲပြောင်းပါက (ဥပမာ KBZPay မှ Cash ထုတ်ယူခြင်း) "ငွေလွှဲမည်" (Transfer) ကို သုံးပါ။',
        'အစစ်အမှန် ပိုက်ဆံအိတ်ထဲရှိ ငွေနှင့် အက်ပလီကေးရှင်း စာရင်း မကိုက်ညီပါက "Balance Reconcile" (ပြန်လည်ညှိနှိုင်းခြင်း) ကို နှိပ်၍ ငွေပမာဏ အမှန်ကို ပြန်ညှိနိုင်ပါသည်။',
      ] : [
        'Use "Transfer" between wallets (e.g. Cash withdrawal from KBZPay) without affecting overall income/expense totals.',
        'Use "Reconcile Balance" if real-world wallet funds differ from app logs to adjust balances seamlessly.',
      ],
    },
    {
      categoryId: 'wallets',
      title: pick('၃။ မိသားစု/မိတ်ဆွေများနှင့် အတူသုံးရန် မျှဝေထားသော ပိုက်ဆံအိတ်အဖြစ် ပြောင်းလဲခြင်း', '3. Transforming into Shared Wallets for Collaboration', lang),
      icon: Users,
      steps: lang === 'my' ? [
        'မိမိ ပိုင်ဆိုင်သော မည်သည့် ပိုက်ဆံအိတ်မဆို ကတ်ပေါ်ရှိ "UserPlus (+လူပုံ)" ခလုတ်ကို နှိပ်၍ အခြားသူ၏ Google Gmail ထည့်သွင်းကာ မျှဝေသုံးစွဲနိုင်ပါသည်။',
        'အသေးစိတ် လုပ်ဆောင်ပုံများနှင့် အခွင့်အရေး ကန့်သတ်ပုံများကို "မျှဝေထားသော ပိုက်ဆံအိတ်နှင့် ခွင့်ပြုချက်များ" ကဏ္ဍတွင် အပြည့်အစုံ ကြည့်ရှုနိုင်ပါသည်။',
      ] : [
        'Click the UserPlus (+Person) icon on any wallet card to invite partners via their Google Gmail address.',
        'See the dedicated "Shared Wallets & Permissions" tab for complete access control and deletion rules.',
      ],
    },
    {
      categoryId: 'wallets',
      title: pick('၄။ စုစုပေါင်းထဲ ရောပြမည် / မရောပါ (သီးသန့်) သတ်မှတ်ခြင်း', '4. Include in Net Totals vs Separate Isolated Wallets', lang),
      icon: Layers,
      steps: lang === 'my' ? [
        'ပိုက်ဆံအိတ် တစ်ခုချင်းစီတွင် "စုစုပေါင်းထဲ ရောပြမည် (In Totals)" သို့မဟုတ် "စုစုပေါင်းထဲ မရောပါ (သီးသန့် - Separate)" ကို လွတ်လပ်စွာ သတ်မှတ်နိုင်ပါသည်။',
        'ပိုက်ဆံအိတ် ကတ်ပေါ်ရှိ "📊 စုစုပေါင်းထဲ ရောမည်" သို့မဟုတ် "🚫 စုစုပေါင်းထဲ မရောပါ" Badge လေးကို တစ်ချက်နှိပ်ရုံဖြင့် အလွယ်တကူ ပြောင်းလဲနိုင်ပါသည်။',
        'သီးသန့်ခွဲထားသော ပိုက်ဆံအိတ်များ၏ ငွေပမာဏကို ပင်မ Dashboard ရှိ စုစုပေါင်းထဲတွင် မရောနှောဘဲ သီးခြားခွဲထုတ် တွက်ချက်ပြသပေးပါသည်။',
        'ပိုက်ဆံအိတ်များ စာမျက်နှာထိပ်ရှိ "📊 စုစုပေါင်းထဲ ရောမည်" / "🚫 သီးသန့် မရောပါ" ခလုတ်များဖြင့် ရောထားသော အိတ်များ သို့မဟုတ် သီးသန့်အိတ်များကိုသာ ရွေးကြည့်နိုင်ပါသည်။',
      ] : [
        'Configure each wallet individually as "Include in Net Totals" or "Separate (Isolated from Net Balance)".',
        'Click directly on the "📊 In Totals" / "🚫 Separate" badge on any wallet card to quickly toggle its status.',
        'Balances of separate wallets are excluded from the main Dashboard Net Funds to avoid mixing private or specific budgets.',
        'Use the "📊 In Totals" / "🚫 Separate" filters at the top of the Wallets page to view only included or only separate wallets.',
      ],
    },
    {
      categoryId: 'wallets',
      title: pick('၅။ စုငွေအိုး (Savings Pots) — ခွဲစုခြင်း', '5. Savings Pots — Money Set Aside', lang),
      icon: Wallet,
      steps: lang === 'my' ? [
        'ပိုက်ဆံအိတ်များ စာမျက်နှာရှိ စုငွေအိုး ကဏ္ဍတွင် အိုးအသစ် ဖန်တီးနိုင်သည် — အမည်၊ ပန်းတိုင်ပမာဏနှင့် ချိတ်ထားမည့် ပိုက်ဆံအိတ် (မရွေးလည်း ရသည်) ကို သတ်မှတ်ပါ။',
        'ပိုက်ဆံအိတ် ရွေးထားလျှင် "အိုးထဲ ပို့မည်" ကို နှိပ်ရုံနှင့် ငွေ တကယ် အိုးထဲ ရောက်သွားပြီး ပိုက်ဆံအိတ် လက်ကျန် လျော့သွားသည်။ ပိုက်ဆံအိတ် မရွေးလျှင် တိုးတက်မှုကိုသာ ခြေရာခံသည်။',
        'ထွက်ငွေ စာရင်း ရေးချိန်တွင်လည်း "စုငွေအိုးထဲ ထည့်မည်" ကို ဖွင့်ပြီး အိုးကို ရွေးနိုင်သည် — ထိုစာရင်းသည် ထွက်ငွေ တစ်ကြိမ်အဖြစ် မှတ်ပြီး ငွေ အိုးထဲ ရောက်သွားသည်။ Split၊ ပစ္စည်း၊ ဆိုင်အမည်တို့နှင့် တွဲ၍ မရပါ။',
        'အိုးထဲ ရောက်ပြီးသော ငွေကို အသုံးစရိတ် စုစုပေါင်းတွင် ဆက်ပြီး ထွက်ငွေအဖြစ် ရေတွက်ထားသည် — အိုးထဲ ပို့ခြင်းသည် စာရင်းမှ ပျောက်သွားခြင်း မဟုတ်ပါ။',
      ] : [
        'In the Savings Pots section of the Wallets page you can create a pot — name, target amount, and an optional linked wallet.',
        'With a wallet linked, "Send to pot" really moves the money out of that wallet into the pot. With no wallet picked, the pot only tracks progress.',
        'When recording an expense you can also switch on "Add to a savings pot" and pick the pot — the record counts as one expense and the money goes into the pot. No splits, items, or shop name on such a record.',
        'Money sent to a pot still counts as an expense in your totals — sending it to a pot does not remove it from the books.',
      ],
    },
    {
      categoryId: 'wallets',
      title: pick('၆။ စာရင်းညှိချက် လိုင်းများ — ပိုငွေ / လိုငွေ', '6. Reconcile Lines — Surplus / Deficit', lang),
      icon: RefreshCw,
      steps: lang === 'my' ? [
        'ပိုက်ဆံအိတ် လက်ကျန်ကို အပြင်လက်ကျန်အမှန်နှင့် ညှိလိုက်လျှင် စာရင်းဇယားတွင် "စာရင်းညှိချက်" လိုင်း တစ်ကြောင်း ပေါ်လာသည် — ဘယ်တုန်းက၊ ဘယ်လောက် ညှိခဲ့သည်ကို အမြဲ မြင်ရသည်။',
        'ပိုငွေ ညှိခြင်း (ပိုက်ဆံအိတ်ထဲ အမှန်မှာ ပိုနေလျှင်) နှင့် လိုငွေ ညှိခြင်း (လိုနေလျှင်) ကို လိုင်းဘေးက တံဆိပ် (ပိုငွေညှိချက် / လိုငွေညှိချက်) ဖြင့် ခွဲခြားနိုင်သည်။',
        'ညှိချက်လိုင်းများသည် ဝင်ငွေ/ထွက်ငွေ စုစုပေါင်း၊ ဘတ်ဂျက်၊ အစီရင်ခံစာတို့တွင် ဘယ်တော့မှ မပါဝင်ပါ — လက်ကျန်ကိုသာ ညှိပေးသည်။',
        'တံဆိပ်များသည် v7.6.96 မှ စတင်သော စာရင်းညှိချက် လိုင်းများတွင်သာ ပေါ်သည် — ထိုအချိန်မတိုင်မီ ညှိခဲ့သော လိုင်းဟောင်းများတွင် တံဆိပ် မပါပါ။',
      ] : [
        'When you reconcile a wallet balance to the real-world amount, one visible "reconcile" line stays in the records — so when and by how much is always visible.',
        'A surplus adjustment (the wallet really held more) and a deficit adjustment (it held less) are told apart by the pill next to the line (ပိုငွေညှိချက် / လိုငွေညှိချက်).',
        'Reconcile lines are never counted in income/expense totals, budgets, or reports — they only adjust the balance.',
        'The pills appear only on lines reconciled since v7.6.96, when the direction pills were added — older reconciled lines show no pill.',
      ],
    },
    {
      categoryId: 'shared_wallets',
      title: pick('၁။ မျှဝေထားသော ပိုက်ဆံအိတ် ဖန်တီးခြင်းနှင့် အဖွဲ့ဝင်များ ဖိတ်ခေါ်ခြင်း', '1. Creating Shared Wallets & Inviting Members', lang),
      icon: UserPlus,
      steps: lang === 'my' ? [
        'ပိုက်ဆံအိတ်များ စာမျက်နှာတွင် မိမိမျှဝေလိုသော ပိုက်ဆံအိတ် ကတ်ပေါ်ရှိ "UserPlus (+လူပုံ)" ခလုတ်ကို နှိပ်ပါ။',
        'ဖိတ်ခေါ်လိုသော မိသားစုဝင်၊ မိတ်ဆွေ သို့မဟုတ် စီးပွားရေးလုပ်ဖော်ကိုင်ဖက်၏ Google အကောင့် Gmail လိပ်စာ (ဥပမာ- partner@gmail.com) ကို ရိုက်ထည့်၍ "ဖိတ်ခေါ်မည်" ကို နှိပ်ပါ။',
        'ဖိတ်ခေါ်ခံရသူသည် ၎င်း၏ Google အကောင့်ဖြင့် အက်ပ်အတွင်း Sign-In ဝင်ထားပါက ၎င်း၏ ပိုက်ဆံအိတ်စာရင်းတွင် ထို မျှဝေထားသော ပိုက်ဆံအိတ် ပေါ်လာမည်ဖြစ်ပါသည်။',
        'အွန်လိုင်း ချိတ်ဆက်ထားချိန်တွင် စာရင်းသွင်းမှုများနှင့် လက်ကျန်ငွေများသည် Cloud Sync စနစ်ဖြင့် အဖွဲ့ဝင်များထံ Update ဖြစ်ပေါ်ပါမည်။',
      ] : [
        'On the Wallets view, click the UserPlus (+Person) icon on any wallet card you wish to share.',
        'Enter the collaborator\'s Google Gmail address (e.g. partner@gmail.com) and click "Invite".',
        'When the collaborator signs into the app with that Google email, the shared wallet appears in their wallet list.',
        'Transactions and balance updates synchronize across signed-in devices via Google Cloud whenever online.',
      ],
    },
    {
      categoryId: 'shared_wallets',
      title: pick('၂။ အဖွဲ့ဝင်တစ်ဦးချင်းစီအလိုက် ခွင့်ပြုချက်များ သတ်မှတ်ခြင်း', '2. Granular Permissions per Collaborator', lang),
      icon: KeyRound,
      steps: lang === 'my' ? [
        'ပိုက်ဆံအိတ် ပိုင်ရှင် (Owner) သည် ဖိတ်ခေါ်ထားသော အီးမေးလ်တစ်ခုချင်းစီအတွက် လုပ်ပိုင်ခွင့် (၆) မျိုးကို စိတ်ကြိုက် On/Off သတ်မှတ်နိုင်ပါသည်:',
        '• ဝင်ငွေ (Income) ဆိုင်ရာ: အသစ်ထည့်ခွင့် (Add) ၊ ပြင်ဆင်ခွင့် (Edit) ၊ ဖျက်ခွင့် (Delete)',
        '• ထွက်ငွေ (Expense) ဆိုင်ရာ: အသစ်ထည့်ခွင့် (Add) ၊ ပြင်ဆင်ခွင့် (Edit) ၊ ဖျက်ခွင့် (Delete)',
        'လျင်မြန်စွာ ရွေးချယ်နိုင်ရန် "အပြည့်အဝခွင့်ပြု (Full Access)", "ထည့်ခွင့်သာ (Add Only)", "ဖတ်ရှုသာ (Read Only)" အသင့်သုံးခလုတ်များကိုလည်း အသုံးပြုနိုင်ပါသည်။',
        'ပိုင်ရှင်မှ ပိတ်ထားသော အခွင့်အရေးများအတွက် အဖွဲ့ဝင်၏ မျက်နှာပြင်တွင် သော့ခတ် (Lock 🔒) ပြထားပြီး ခွင့်ပြုချက်မရှိဘဲ စာရင်းသွင်းခြင်း/ပြင်ခြင်း/ဖျက်ခြင်းများကို စနစ်မှ တားမြစ်ထားပါသည်။',
      ] : [
        'The Wallet Owner can customize 6 distinct permissions independently for each collaborator:',
        '• Income permissions: Add, Edit, and Delete',
        '• Expense permissions: Add, Edit, and Delete',
        'Quick preset buttons are available: "Full Access", "Add Only", and "Read Only".',
        'Restricted actions display lock indicators (🔒) for collaborators, preventing unauthorized modifications.',
      ],
    },
    {
      categoryId: 'shared_wallets',
      title: pick('၃။ မျှဝေထားသော ပိုက်ဆံအိတ် ဖျက်ပိုင်ခွင့်နှင့် ထွက်ခွာခြင်း စည်းမျဉ်းများ', '3. Owner Deletion & Collaborator Leaving Rules', lang),
      icon: LogOut,
      steps: lang === 'my' ? [
        'မူရင်းပိုင်ရှင် (Owner) သာ ဖျက်ပိုင်ခွင့်ရှိခြင်း: ပိုင်ရှင်သာလျှင် မိမိ၏ ပိုက်ဆံအိတ် ကတ်ပေါ်ရှိ အမှိုက်ပုံးပုံ ခလုတ်ဖြင့် ထို ပိုက်ဆံအိတ် အား အပြီးတိုင် ဖျက်ပိုင်ခွင့် ရှိပါသည်။',
        'ပိုင်ရှင်မှ ဖျက်လိုက်ပါက မျှဝေထားသော အဖွဲ့ဝင်အားလုံးထံမှလည်း ထို ပိုက်ဆံအိတ် အလိုအလျောက် ပျက်သွားမည်ဖြစ်ပြီး၊ ထို ပိုက်ဆံအိတ်တွင် ရှိခဲ့သော မှတ်တမ်းများကို ပိုင်ရှင်၏ အခြား ပိုက်ဆံအိတ်သို့ လုံခြုံစွာ အလိုအလျောက် ပြောင်းရွှေ့ပေးပါသည်။',
        'ဖိတ်ခေါ်ခံရသူ (Collaborator) သည် ပိုက်ဆံအိတ်ကို ဖျက်ခွင့်မရှိပါ: Share ခံထားရသူများအတွက် ပိုက်ဆံအိတ် ဖျက်ခွင့် လုံးဝ မရှိစေရန် ပိတ်ပင်ထားပါသည်။',
        'မျှဝေထားသော ပိုက်ဆံအိတ်မှ ထွက်ခွာခြင်း: ဖိတ်ခေါ်ခံရသူသည် ထို ပိုက်ဆံအိတ်ကို မသုံးလိုတော့ပါက ပိုက်ဆံအိတ် ကတ်ပေါ်ရှိ "မျှဝေထားသော ပိုက်ဆံအိတ်မှ ထွက်ခွာမည်" (အဝါရောင် LogOut သင်္ကေတ) ကို နှိပ်၍ မိမိအကောင့်ကို အဖွဲ့ဝင်စာရင်းမှ အလွယ်တကူ ဖယ်ရှားထွက်ခွာနိုင်ပါသည်။ ပိုင်ရှင်၏ မူရင်း ပိုက်ဆံအိတ်မှာ မပျက်စီးဘဲ ဆက်လက်တည်ရှိနေမည်ဖြစ်ပါသည်။',
      ] : [
        'Only the Owner can delete the wallet: The owner has exclusive rights to delete the wallet via the Trash icon.',
        'When deleted by the owner, it is permanently removed for all collaborators as well, and remaining transactions are safely reassigned to the owner\'s other wallet.',
        'Collaborators CANNOT delete the wallet: Delete buttons are disabled and hidden for collaborators.',
        'Collaborators can Leave: Collaborators can click the amber "Leave Shared Wallet" (LogOut) icon to remove the wallet from their account only. The owner\'s original wallet remains intact.',
      ],
    },
    {
      categoryId: 'budgets',
      title: pick('၁။ လစဉ် ဘတ်ဂျက် ကန့်သတ်ချက်များ သတ်မှတ်ခြင်း', '1. Setting Monthly Category Budgets', lang),
      icon: PieChart,
      steps: lang === 'my' ? [
        '"ဘတ်ဂျက်" Tab တွင် ဘတ်ဂျက်အသစ် ဖန်တီး၍ ကဏ္ဍ တစ်ခုထက်ပို၍ ရွေးနိုင်သည် — ရွေးထားသော ကဏ္ဍအားလုံး၏ သုံးစွဲမှုကို ပေါင်း၍ ဘတ်ဂျက်တစ်ခုတည်းဖြင့် ထိန်းချုပ်ပါမည်။ ကဏ္ဍတစ်ခုသည် ဘတ်ဂျက်တစ်ခုတွင်သာ ပါဝင်နိုင်သည်။',
        'ဘတ်ဂျက်ကို ငွေပမာဏ အတိအကျ (သို့မဟုတ်) လဝင်ငွေ၏ ရာခိုင်နှုန်း အဖြစ် သတ်မှတ်နိုင်သည်။',
        'သုံးစွဲမှု 80% ရောက်လျှင် "80% ရောက်ရှိ" (Near Limit) သတိပေးချက် ပေါ်ပြီး၊ 100% ကျော်လျှင် "ဘတ်ဂျက်ကျော်လွန်" (Over Budget) ဖြစ်သွားပါမည်။',
      ] : [
        'Open the "Budget" tab and create a budget — you can pick MORE than one category for a single budget; spending across all selected categories is controlled by that one budget. Each category can belong to only one budget.',
        'Set a budget as a fixed amount or as a percentage of monthly income.',
        'At 80% spent you will see a "Near Limit" warning; above 100% it becomes "Over Budget".',
      ],
    },
    {
      categoryId: 'budgets',
      title: pick('၂။ စုဆောင်းငွေ ပန်းတိုင်နှင့် စာရင်းဇယား သုံးသပ်ချက်များ', '2. Monthly Charts & Savings Target', lang),
      icon: TrendingUp,
      steps: lang === 'my' ? [
        'လစဉ် စုဆောင်းလိုသော ငွေပမာဏ (Monthly Savings Target) ကို သတ်မှတ်၍ ပြည့်မီမှု ရာခိုင်နှုန်းကို စောင့်ကြည့်နိုင်ပါသည်။',
        'လအလိုက် သုံးစွဲမှု နှိုင်းယှဉ်ချက် Bar Charts များနှင့် ကဏ္ဍအလိုက် ရာခိုင်နှုန်းခွဲခြားချက် ရောင်စုံ Pie Charts များကို "အစီရင်ခံစာ" (Reports) Tab တွင် ကြည့်ရှုနိုင်ပါသည်။',
      ] : [
        'Configure a monthly savings target amount and track progress percentages live on Dashboard.',
        'Explore monthly comparison charts and visual category breakdown pie charts in the "Reports" tab.',
      ],
    },
    {
      categoryId: 'budgets',
      title: pick('၃။ ငွေကြေးကျန်းမာမှု အဆင့် ၇ ဆင့် အရောင်စနစ်', '3. 7-Tier Financial Health Score & Color Indicators', lang),
      icon: Activity,
      steps: lang === 'my' ? [
        'လစဉ် ဘတ်ဂျက် စာမျက်နှာတွင် မိမိ၏ ဝင်ငွေ၊ ထွက်ငွေနှင့် စုဆောင်းငွေ အချိုးအစားအပေါ် အခြေခံ၍ ငွေကြေးကျန်းမာမှု ရမှတ် (Score) ကို အဆင့် ၇ ဆင့်ဖြင့် အလိုအလျောက် သုံးသပ်ပြသပေးပါသည်။',
        '🌟 ခရမ်းရောင် (Violet Glow): စုဆောင်းငွေ ပန်းတိုင်ထက် အဆမတန် ကျော်လွန်အောင်မြင်နေချိန် (Super Surplus)',
        '🟢 အစိမ်းရောင် (Emerald): 100% ပန်းတိုင်ပြည့်မီပြီး အလွန်ကောင်းမွန်သော အခြေအနေ (Optimal Health)',
        '🌿 စိမ်းဖျော့ရောင် (Light Green): 80% – 99% အခြေအနေတည်ငြိမ်ကောင်းမွန်ချိန် (Stable Health)',
        '🟡 အဝါရောင် (Amber/Yellow): 60% – 79% အသုံးစရိတ် သတိထားသင့်သော အခြေအနေ (Moderate)',
        '🟠 လိမ္မော်ရောင် (Orange): 40% – 59% သုံးစွဲမှု များပြားနေ၍ ချွေတာရန် လိုအပ်ချိန် (Warning Alert)',
        '🔴 အနီရောင် (Red): 40% အောက် အသုံးစရိတ် အန္တရာယ်ရှိနေချိန် (Critical Alert)',
        '⬛🔴 အနက်နှင့် အနီရောင် (Dark Crimson/Black): အသုံးစရိတ်က ဝင်ငွေထက် ကျော်လွန်၍ အနှုတ်ပြနေချိန် (Severe Deficit Alert)',
        'ငွေကြေးကျန်းမာမှု ကတ် (Banner) ကို နှိပ်၍ အဆင့် ၇ ဆင့် ဇယားနှင့် ကျန်းမာရေးမြှင့်တင်ရန် အကြံပြုချက်များကို အပြည့်အစုံ ကြည့်ရှုနိုင်ပါသည်။ စာရင်း မရှိသေးလျှင် အဆင့်အစား မီးခိုးရောင် "ဒေတာ မရှိသေးပါ" အဖြစ် ပြသပါမည်။',
      ] : [
        'Budget & Analytics features an automated 7-tier financial health scoring algorithm based on your income, expense, and savings ratios.',
        '🌟 Violet Glow: Exceptional performance well beyond monthly savings target (Super Surplus).',
        '🟢 Emerald Green: 100% savings target achieved with prime health (Optimal Health).',
        '🌿 Light Green: 80% – 99% progress with resilient financial stability (Stable Health).',
        '🟡 Amber / Yellow: 60% – 79% performance, advisory check recommended (Moderate).',
        '🟠 Orange: 40% – 59% warning zone indicating elevated discretionary spending (Warning Alert).',
        '🔴 Red: Below 40% critical threshold requiring immediate budget cutbacks (Critical Alert).',
        '⬛🔴 Dark Crimson / Black: Spending exceeds income resulting in a cash deficit (Severe Deficit Alert).',
        'Tap the Financial Health banner/card to view the tier comparison chart and personalized financial tips. With no records yet it shows a grey "no data" state instead of a score.',
      ],
    },
    {
      categoryId: 'budgets',
      title: pick('၄။ ဈေးနှုန်း နှိုင်းယှဉ်ခြင်း', '4. Compare Price', lang),
      icon: TrendingUp,
      steps: lang === 'my' ? [
        '"ဈေးနှုန်း နှိုင်းယှဉ်" (Compare Price) Tab တွင် ပစ္စည်းတစ်ခုချင်းစီ၏ ဈေးအနိမ့်ဆုံး ဆိုင်နှင့် ဈေးနှုန်း သမိုင်းကို ကြည့်နိုင်သည်။',
        'ပစ္စည်းအမည်ကို အမြဲ တစ်ပုံစံတည်း ရေးပါ — စာလုံးကွဲရင် ပစ္စည်းကွဲအဖြစ် မှတ်ပါတယ် (အရေအတွက်နဲ့ ယူနစ် ကွာတာတော့ စနစ်က သူ့အလိုလို ညှိပေးပါတယ်)။',
        'ဈေးနှုန်း နှိုင်းယှဉ်ခြင်းသည် ဧည့်သည်စနစ်တွင် သုံးလို့ မရပါ — Google/Email အကောင့်ဖြင့် ဝင်ရန် လိုအပ်ပါသည်။',
      ] : [
        'In the "Compare Price" tab, see the cheapest shop for each item and its price history.',
        'Always write an item name the same way — a different spelling is treated as a different item (quantities and units are normalized automatically).',
        'Compare Price is locked in Guest Mode — sign in with Google/Email to use it.',
      ],
    },
    {
      categoryId: 'budgets',
      title: pick('၅။ ဘတ်ဂျက် အရှိန်နှင့် "ဒါကို ဝယ်လို့ ရနိုင်မလား"', '5. Budget Pace & "Can I Afford This?"', lang),
      icon: TrendingUp,
      steps: lang === 'my' ? [
        'ဘတ်ဂျက် တစ်ခုချင်းစီတွင် သုံးစွဲမှု အရှိန် (pace) ကို ပြသည် — ရက်ကျန်သေးသလောက် တစ်ရက်လျှင် ဘယ်လောက် သုံးနိုင်သေးသည်၊ ပုံမှန်ထက် ပိုသုံးနေသလား၊ နှေးနေသလား၊ ပုံမှန်အတိုင်းလား။',
        '"ဒါကို ဝယ်လို့ ရနိုင်မလား" တွင် ပမာဏနှင့် (လိုလျှင်) ကဏ္ဍကို ထည့်လျှင် လက်ကျန်၊ အကြွေး ပေးရန်ကျန်ငွေ၊ ဘတ်ဂျက် ကျန်ကတိကဝတ်များနှင့် ဝယ်ပြီးရင် ကျန်မည့်ငွေကို တွက်ပြ၍ အဆင်ပြေသလား၊ တင်းကျပ်သလား၊ ကျော်လွန်သလား ဆိုတာ ပြောပြသည်။',
        'ဤတွက်ချက်မှုများသည် အကြံပြုချက်သာ ဖြစ်သည် — ဝယ်ခြင်း/မဝယ်ခြင်းကို သင်ကိုယ်တိုင် ဆုံးဖြတ်ပါ။',
      ] : [
        'Each budget shows its spending pace — how much per remaining day you can still spend, and whether you are faster, slower, or on pace.',
        '"Can I afford this?" takes an amount (and optionally a category) and breaks down balance, debts due, remaining budget commitments, and what would be left after buying, with a comfortable / tight / over verdict.',
        'These figures are guidance only — the buy / don\'t-buy decision is yours.',
      ],
    },
    {
      categoryId: 'budgets',
      title: pick('၆။ ခံနိုင်ရည်အမှတ်၊ ကာလအကျဉ်းချုပ်နှင့် သုံးစွဲမှုပုံစံ', '6. Resilience Score, Period Summary & Spending Patterns', lang),
      icon: Activity,
      steps: lang === 'my' ? [
        'Analytics စာမျက်နှာတွင် ခံနိုင်ရည်အမှတ် (Resilience Score) ကို တိုင် ၅ တိုင်ဖြင့် ပြသည် — အရေးပေါ် ငွေ၊ အကြွေး ကျန်းမာမှု၊ စုဆောင်းနှုန်း၊ ဘတ်ဂျက် စည်းကမ်း၊ သုံးစွဲမှု အရှိန်။ တိုင်တစ်ခုကို နှိပ်လျှင် တွက်ချက်ပုံ အတိအကျ မြင်ရသည်။',
        'ဒေတာ မရှိသော တိုင်ကို ပျမ်းမျှတွင် မထည့်ဘဲ ချန်ထားပြီး အကြောင်းပြချက်ကို ပြထားသည်။ ဤကတ်သည် ဘတ်ဂျက်စာမျက်နှာက ၇ ဆင့် ငွေကြေးကျန်းမာမှုအဆင့်နှင့် မတူသော ကတ်ဖြစ်သည်။',
        'ကာလအကျဉ်းချုပ်တွင် ထိုကာလ၏ အကြီးဆုံး တစ်ကြိမ်သုံး၊ ယခင်ကာလနှင့် နှိုင်းယှဉ်ချက်နှင့် နောက်တစ်ဆင့် အကြံပြုချက် တစ်ခုကို ပြသည်။',
        'သုံးစွဲမှုပုံစံတွင် အချိန်အလိုက် သုံးစွဲမှုနှင့် ဈေးတက်လာသော ဆိုင်များ/ကဏ္ဍများကို ပြသည် — နောက်မှ ဖြည့်သော မှတ်တမ်းများ အချိန်ခွဲတွင် မပါဝင်ပါ။',
      ] : [
        'The Analytics page shows a Resilience Score on five pillars — emergency buffer, debt health, savings rate, budget discipline, spending pace. Tap a pillar to see the exact inputs and formula.',
        'A pillar with no data is left out of the average, with the reason shown. This is a different card from the 7-tier Financial Health Index on the Budget page.',
        'The period summary shows the largest single expense, comparison with the previous period, and one suggested next move.',
        'Spending patterns show time-of-day spending and shops/categories that crept up — backdated records are excluded from the time split.',
      ],
    },
    {
      categoryId: 'budgets',
      title: pick('၇။ စာရင်းရှင်းတမ်း (Statement) နှင့် Smart Filters', '7. Statement & Smart Filters', lang),
      icon: FileSpreadsheet,
      noJump: true,
      steps: lang === 'my' ? [
        'Analytics စာမျက်နှာရှိ Statement ကဏ္ဍတွင် စာရင်းရှင်းတမ်းကို ကြည့်နိုင်သည် — အမျိုးအစား (ဝင်ငွေ/ထွက်ငွေ)၊ ကဏ္ဍ၊ ဆိုင်၊ ရှာဖွေစာသားတို့ဖြင့် စစ်ထုတ်နိုင်ပြီး Filter အားလုံး ပြန်ဖြတ်နိုင်သည်။',
        'ပုံနှိပ်ထုတ်ယူ (Print/PDF) လျှင် သုံးထားသော Filter အားလုံးကို ခေါင်းစဉ်တွင် အမြဲ ဖော်ပြသည် — Filter မသုံးထားလျှင် "စစ်ထုတ်မှု မရှိပါ" ဟု ပြသည်။',
        'Filter များသည် ပုံနှိပ်စာရွက်အတွက်သာ သက်ရောက်သည် — မျက်နှာပြင်ပေါ်က စုစုပေါင်းများ မပြောင်းပါ။',
      ] : [
        'The Statement section of the Analytics page can be filtered by type (income/expense), category, shop, and search text, and all filters can be reset at once.',
        'When you print (or save as PDF), every active filter is always shown in the header — or "No filters applied" when none are set.',
        'Filters affect only the printed statement — on-screen totals do not change.',
      ],
    },
    {
      categoryId: 'plans',
      title: pick('၁။ အစီအစဉ် ကန့်သတ်ချက်များ', '1. Plan Limits (Guest / Free / Premium)', lang),
      icon: ShieldCheck,
      steps: lang === 'my' ? [
        'ဧည့်သည်: တစ်လ စာရင်း ၁၅ ခု အထိသာ ရေးသွင်းနိုင်သည်။ အကြွေးစာရင်း၊ ဘတ်ဂျက်၊ စုဆောင်းငွေ၊ Export တို့ကို သုံးလို့ မရပါ။ ပိုက်ဆံအိတ် ၁ ခုသာ ထားနိုင်သည်။',
        'Free (Google/Email အကောင့်ဖြင့် ဝင်ထားသူ): တစ်လ စာရင်း ၁၅၀ အထိ ရေးသွင်းနိုင်သည်။ အကြွေး ၅ ခု၊ ပိုက်ဆံအိတ် ၂ ခု၊ ဘတ်ဂျက် ကဏ္ဍ ၅ ခု အထိ ရသည်။ Export (Excel/JSON) မရပါ။',
        'စာရင်း ကန့်သတ်ချက်သည် ပြက္ခဒိန် တစ်လချင်း ဖြစ်ပြီး လ၏ ၁ ရက်နေ့တွင် ပြန်စပါသည်။',
        'Premium: ကန့်သတ်ချက် မရှိပါ — စာရင်းအကန့်အသတ်မရှိ၊ Export ရသည်၊ ကိုယ်ပိုင် ကဏ္ဍ ထည့်နိုင်သည်။',
      ] : [
        'Guest: up to 15 transactions per month. No debts, budgets, savings, or export. 1 wallet only.',
        'Free (signed in with Google/Email): up to 150 transactions per month, 5 debts, 2 wallets, 5 budget categories. No export (Excel/JSON).',
        'The transaction limit counts per calendar month and resets on the 1st.',
        'Premium: no limits — unlimited transactions, export, and custom categories.',
      ],
    },
    {
      categoryId: 'plans',
      title: pick('၂။ Premium ဝယ်ယူနည်း (ဈေးနှုန်းနှင့် Activation Code)', '2. Getting Premium (Prices & Activation Code)', lang),
      icon: Crown,
      steps: lang === 'my' ? [
        '"Premium ဈေးနှုန်း" (Plans) စာမျက်နှာတွင် Premium ဈေးနှုန်းများကို ကြည့်နိုင်သည် — ၁ လ ၂,၀၀၀ ကျပ်၊ ၁၂ လ ၂၀,၀၀၀ ကျပ်။',
        'အကောင့်ဖွင့်ပြီး ရက် ၃၀ အတွင်းဆိုလျှင် ၃ လ အခမဲ့ Premium Trial ကို ရယူနိုင်ပါသည်။',
        'KBZPay/WavePay ဖြင့် ငွေပေးချေပြီး Admin ထံမှ ရသော Activation Code ကို ထည့်သွင်းကာ Premium ဖွင့်နိုင်ပါသည်။',
      ] : [
        'See Premium prices on the "Plans" page — 2,000 MMK for 1 month, 20,000 MMK for 12 months.',
        'Within 30 days of creating your account you can claim a 3-month free Premium trial.',
        'Or pay with KBZPay/WavePay and enter the Activation Code you receive from Admin to unlock Premium.',
      ],
    },
    {
      categoryId: 'categories',
      title: pick('၁။ ကဏ္ဍနှင့် ကဏ္ဍခွဲများ စီမံခန့်ခွဲခြင်း', '1. Managing Categories & Subcategories', lang),
      icon: Tags,
      steps: lang === 'my' ? [
        'Sidebar ရှိ "ကဏ္ဍနှင့် ကဏ္ဍခွဲများ" တွင် ဝင်ငွေ/ထွက်ငွေ ကဏ္ဍများနှင့် ကဏ္ဍခွဲများကို ကြည့်ရှုနိုင်သည်။',
        'ကဏ္ဍအသစ် ထည့်ခြင်း၊ အမည်ပြောင်းခြင်း၊ ဖျက်ခြင်း တို့ကို ပြုလုပ်နိုင်သည် — ကိုယ်ပိုင် ကဏ္ဍ အသစ် ထပ်တိုးခြင်းသည် Premium အတွက်သာ ဖြစ်ပါသည်။',
        'စာရင်း ရေးသွင်းချိန်တွင် ကဏ္ဍနှင့် ကဏ္ဍခွဲကို ရွေးချယ်ပေးရမည် — အစီရင်ခံစာနှင့် ဘတ်ဂျက်တို့သည် ကဏ္ဍအပေါ် အခြေခံ၍ တွက်ချက်ပါသည်။',
      ] : [
        'Open "Categories & Subcategories" in the Sidebar to see all income/expense categories and subcategories.',
        'Add, rename, or delete categories — adding your own custom categories is Premium-only.',
        'Pick a category and subcategory when recording a transaction — reports and budgets are calculated by category.',
      ],
    },
    {
      categoryId: 'categories',
      title: pick('၂။ အိုင်ကွန် ရွေးခြင်း — Live / အရောင် / အဖြူအမည်း', '2. Picking Icons — Live / Color / Black & White', lang),
      icon: Sparkles,
      steps: lang === 'my' ? [
        'ကဏ္ဍ အိုင်ကွန် ရွေးချယ်ရာတွင် တက်ဘ် ၃ ခု ရှိသည် — "လှုပ်ရှားသော" (Live, လှုပ်ရှားသော အိုင်ကွန်)၊ "အရောင်" (ရောင်စုံ ပုံ အိုင်ကွန်)၊ "အဖြူအမည်း" (ရိုးရှင်းသော လိုင်း အိုင်ကွန်)။',
        'Live တက်ဘ်တွင် အိုင်ကွန်ကို နှိပ်ကြည့်လျှင် လှုပ်ရှားမှုကို မြင်ရသည် — အိုင်ကွန်များကို ထိမှ လှုပ်ရှားစေသည် (အမြဲ လှုပ်မနေပါ)။',
        'ရောင်စုံ ပုံ အိုင်ကွန်အချို့သည် အစီအစဉ်အလိုက် လော့ခ်ကျနေနိုင်သည် — လော့ခ်ကျနေသော အိုင်ကွန်ကို နှိပ်လျှင် Premium အကြောင်း ပေါ်လာသည်။ လိုင်း အိုင်ကွန်များနှင့် Live အိုင်ကွန်များတွင် လော့ခ် မရှိပါ။',
        'ရွေးထားသော အိုင်ကွန်သည် ကဏ္ဍတိုင်း (စာရင်း၊ ဘတ်ဂျက်၊ အစီရင်ခံစာ) တွင် တစ်ပုံစံတည်း ပေါ်သည်။',
      ] : [
        'The category icon picker has 3 tabs — "Live" (animated icons), "Color" (colour picture icons), and "Black & white" (plain line icons).',
        'On the Live tab, tap an icon to see it animate — icons animate only when tapped, never on their own.',
        'Some colour picture icons may be locked by plan — tapping a locked icon shows the Premium offer. Line icons and Live icons have no lock.',
        'The chosen icon appears the same way everywhere: records, budgets, and reports.',
      ],
    },
    {
      categoryId: 'vehicles',
      title: pick('၁။ ယာဉ်၊ ဆီစာရင်းနှင့် ထိန်းသိမ်းမှု', '1. Vehicles, Fuel Logs & Maintenance', lang),
      icon: Car,
      steps: lang === 'my' ? [
        'Sidebar ရှိ "ယာဉ်စီမံခန့်ခွဲမှု" တွင် မိမိ၏ ယာဉ် (ကား/ဆိုင်ကယ်) များကို ထည့်သွင်းနိုင်သည် — ဧည့်သည်/Free အကောင့်တွင် ၁ စီးသာ ရသည်။',
        '"ဆီဖြည့်မည်" ဖြင့် ဆီဖြည့်တိုင်း ရက်စွဲ၊ ဆီပမာဏ၊ ဈေးနှုန်းနှင့် ကီလိုမီတာ မှတ်နိုင်ပြီး ဆီစားနှုန်းနှင့် ဆီဈေး ပြောင်းလဲမှုကို ဂရပ်ဖြင့် ကြည့်နိုင်သည်။',
        'ထိန်းသိမ်းမှု မှတ်တမ်းများ (ဥပမာ အင်ဂျင်ဝိုင် လဲခြင်း) နှင့် တာယာ လေပေါင်ကိုလည်း မှတ်နိုင်သည်။',
      ] : [
        'Add your vehicles (car/motorbike) under "Vehicle Management" in the Sidebar — Guest/Free accounts get 1 vehicle.',
        'Log every fuel fill-up with date, amount, price, and odometer to track fuel consumption and price trends on a chart.',
        'Record maintenance (e.g. engine oil changes) and tyre pressure too.',
      ],
    },
    {
      categoryId: 'shops',
      title: pick('၁။ ဆိုင်လိပ်စာ ရှာဖွေခြင်းနှင့် သိမ်းဆည်းခြင်း', '1. Finding & Saving Shops', lang),
      icon: Store,
      steps: lang === 'my' ? [
        'အောက်ခြေ bar ရှိ "ဆိုင်လိပ်စာ" တွင် ဆိုင်အမည်၊ ဖုန်း၊ KPay၊ မြို့နယ် တို့ဖြင့် ဆိုင်များကို ရှာဖွေနိုင်သည်။',
        'မိမိ အသုံးပြုသော ဆိုင်ကို "+ ဆိုင်အသစ် ထည့်သွင်းမည်" ဖြင့် ကိုယ်ပိုင် ဆိုင်လိပ်စာအဖြစ် သိမ်းထားနိုင်သည် — ကိုယ်ပိုင်ဆိုင် သိမ်းဆည်းခြင်းသည် Premium အတွက်သာ ဖြစ်ပါသည်။',
        'ဆိုင်အချက်အလက် အသစ် ထည့်သွင်းပေးခြင်းဖြင့် အခြားသူများလည်း ထိုဆိုင်ကို ရှာတွေ့နိုင်ပါသည်။',
      ] : [
        'Find shops by name, phone, KPay, or township in "Shops & Addresses" in the bottom bar.',
        'Save a shop you use with "+ Add Shop" as your own shop contact — saving personal shops is Premium-only.',
        'You can also submit a new shop so other users can find it.',
      ],
    },
    {
      categoryId: 'shops',
      title: pick('၂။ ထပ်နေသော ဆိုင်များ ပေါင်းခြင်း', '2. Merging Duplicate Shops', lang),
      icon: Store,
      steps: lang === 'my' ? [
        'ဆိုင်လိပ်စာ စာမျက်နှာတွင် "ထပ်နေသော ဆိုင်များ ရှာမည်" ကို နှိပ်လျှင် နာမည်တူ + ကဏ္ဍတူ ပြည်သူ့ဆိုင်များကို ရှာပေးသည်။',
        'တွေ့သော အတွဲတစ်ခုချင်းစီကို အစမ်းကြည့် (preview) ဖြင့် ပြပြီး အတည်ပြုမှသာ ပေါင်းသည် — ထားမည့်မှတ်တမ်းကို ရွေးနိုင်ပြီး နှစ်ဖက်စလုံးရဲ့ မီနူးများ ပေါင်းသွားကာ ဘာတစ်ခုမှ မပျောက်ပါ။',
        'အတွဲအားလုံးကို တစ်ခါတည်း ပေါင်းလိုလျှင် "အားလုံး ပေါင်းမည်" (Merge All) ကို သုံးနိုင်သည် — အကျဉ်းချုပ် စာရင်းကို အရင်ပြ၍ အတည်ပြုပြီးမှ ပေါင်းသည်။',
        'နာမည်တူသော်လည်း ကဏ္ဍမတူသော ဆိုင်များကို ထပ်နေသည်ဟု မသတ်မှတ်ပါ။',
      ] : [
        'On the Shops page, "Find duplicate shops" looks for public shops with the same name and the same category.',
        'Each pair found is shown as a preview and merged only after your confirmation — you pick the record to keep, both menus are united, and nothing is lost.',
        '"Merge All" merges every group at once — it shows a summary list first and merges only after you confirm.',
        'Shops with the same name but a different category are not treated as duplicates.',
      ],
    },
    {
      categoryId: 'shops',
      title: pick('၃။ ဆိုင် မီနူး ဈေးနှုန်း အသစ် တင်ခြင်း', '3. Refreshing Shop Menu Prices', lang),
      icon: RefreshCw,
      steps: lang === 'my' ? [
        'ဝယ်ဖူးသော ဆိုင်များ၏ ဈေးနှုန်း အသစ်များ ရှိလာလျှင် ဆိုင်အားလုံးရဲ့ မီနူးကို တစ်ခါတည်း အသစ် တင်ပေးရန် အကြောင်းကြားချက် ပေါ်လာသည်။',
        'ပြောင်းလဲမှု တစ်ခုချင်းစီကို အတန်းလိုက် ပြထားသည် — အတန်းများသည် အစတွင် အမှန်ခြစ်ထား၍ မလိုသော အတန်းကို အမှန်ခြစ် ဖြုတ်ထားနိုင်သည်။',
        'ဈေးကွာခြားမှု အလွန်ကြီးသော အတန်းတွင် ယူနစ် မှန်မမှန် ပြန်စစ်ရန် သတိပေးချက် ပါသည် — ဈေးတင်ခြင်း မပြုမီ ယူနစ်ကို သေချာကြည့်ပါ။',
        'မလုပ်လိုလျှင် "မလုပ်တော့" (Skip) ကို နှိပ်နိုင်သည် — မီနူး အဟောင်းအတိုင်း ဆက်ရှိမည်။',
      ] : [
        'When newer prices exist for shops you bought from, one prompt offers to refresh all shop menus at once.',
        'Each change is shown as a row — rows start checked, and you can untick any row to exclude it.',
        'A row with a very large price difference carries a unit double-check warning — verify the unit before updating.',
        'Tap "Skip" if you don\'t want to update — the old menus stay as they are.',
      ],
    },
    {
      categoryId: 'education',
      title: pick('၁။ ပညာပေး ဆောင်းပါးများ ဖတ်ရှုခြင်း', '1. Reading Financial Literacy Articles', lang),
      icon: GraduationCap,
      steps: lang === 'my' ? [
        'Desktop ဘေးဘား (သို့) Mobile မီနူးမှ "ပညာပေး" ကို ဖွင့်လျှင် ငွေကြေး ပညာပေး ဆောင်းပါးများကို ဖတ်နိုင်သည်။',
        'ဆောင်းပါးများကို ကဏ္ဍအလိုက် ရွေးဖတ်နိုင်ပြီး၊ ရှာဖွေနိုင်ကာ၊ ကြိုက်သော ဆောင်းပါးကို Bookmark သိမ်းထားနိုင်သည်။',
        'ဆောင်းပါးတိုင်းတွင် အဓိက မှတ်သားဖွယ်ရာများ (Key Takeaways) ပါဝင်သည်။',
      ] : [
        'Open "Learn" from the Desktop navigation rail or Mobile menu to read financial literacy articles.',
        'Browse by category, search articles, and bookmark the ones you like.',
        'Every article ends with key takeaways.',
      ],
    },
    {
      categoryId: 'education',
      title: pick('၂။ ဆောင်းပါးအသစ်များ — ငွေကို ကာကွယ်ခြင်း၊ ငွေစီးဆင်းမှု၊ တည်ငြိမ်မှု', '2. New Articles — Protecting Money, Cash Flow & Stability', lang),
      icon: GraduationCap,
      steps: lang === 'my' ? [
        'ပညာပေး စာမျက်နှာတွင် ဆောင်းပါးအသစ် ၅ ပုဒ် ထပ်ထည့်ထားသည် — "ငွေကို မဆုံးရှုံးအောင် ကာကွယ်ခြင်း"၊ "ဝင်ငွေရတာနဲ့ အရင်ဆုံး စုပါ"၊ "ငွေစီးဆင်းမှုနှင့် ဘတ်ဂျက် အခြေခံ"၊ "ငွေဖောင်းပွမှုနှင့် အရေးပေါ် ငွေ"၊ "ငွေကြေးတည်ငြိမ်မှုနှင့် အတူတူ တိုးတက်ခြင်း"။',
        'ဆောင်းပါးတိုင်းတွင် အက်ပ်နှင့် ချိတ်ဆက်ပုံ ပါဝင်သည် — စာရင်းနှင့် ဘတ်ဂျက်ကို သုံး၍ အဲဒီအချက်ကို လက်တွေ့ ဘယ်လို လုပ်နိုင်သည်ကို ပြထားသည်။',
        'ဆောင်းပါးများကို ကဏ္ဍအလိုက် ရွေးဖတ်နိုင်ပြီး၊ ရှာဖွေနိုင်ကာ၊ Bookmark သိမ်းထားနိုင်သည် — ဖတ်ပြီး ဆောင်းပါးများကို Bookmark ဖြင့်သာ ပြန်ကြည့်နိုင်သည်။',
      ] : [
        'The Learn page has 5 new articles — protecting money from loss, paying yourself first, cash-flow and budgeting basics, inflation and the safety net, and financial stability and growing together.',
        'Every article ends with how the app helps in practice — how records and budgets let you actually do that point.',
        'Browse by category, search, and bookmark — the bookmark filter shows only the articles you saved.',
      ],
    },
    {
      categoryId: 'feedback',
      title: pick('၁။ အကြံပြုချက် ပေးပို့ခြင်း', '1. Sending Feedback', lang),
      icon: MessageCircle,
      steps: lang === 'my' ? [
        'Desktop ဘေးဘား (သို့) Mobile မီနူးမှ "အကြံပြုချက်" ကို ဖွင့်လျှင် အက်ပ်အပေါ် အကြံပြုချက် ပေးနိုင်သည်။',
        'ကြယ် (Star) ၁–၅ လုံးဖြင့် အဆင့်သတ်မှတ်ပြီး၊ ကဏ္ဍရွေးကာ၊ စာဖြင့် အကြံပြုချက် ရေးပို့နိုင်သည်။',
        'ပေးပို့ပြီးသော အကြံပြုချက်များနှင့် Admin ၏ အကြောင်းပြန်ချက်များကို ထိုစာမျက်နှာတွင် ပြန်ကြည့်နိုင်သည်။',
      ] : [
        'Open "Feedback" from the Desktop navigation rail or Mobile menu to share feedback about the app.',
        'Rate with 1–5 stars, pick a category, and write your feedback.',
        'You can review your submitted feedback and Admin replies on the same page.',
      ],
    },
    {
      categoryId: 'settings',
      title: pick('၁။ ဆက်တင် ၄ မျိုး ခွဲခြားစီမံခြင်း', '1. Organized 4-Tab Settings Hub', lang),
      icon: Settings,
      steps: lang === 'my' ? [
        'အထွေထွေ (General): စက်ဘာသာစကား Auto/Manual ပြောင်းခြင်း၊ နေ့စဉ် အသိပေးချက်နှင့် PIN လုံခြုံရေးများ ထားရှိပါသည်။',
        'စိတ်ကြိုက် (Customize): Light/Dark Mode၊ စတင်ဖွင့်မည့် စာမျက်နှာ၊ Quick Entry ပုံသေအမျိုးအစား၊ Lucky Logo နှင့် Vehicles/Shops module ဖွင့်/ပိတ်တို့ ပါဝင်သည်။',
        'ချိန်ညှိမှု (Configuration) & အဆင့်မြင့် (Advanced): သိန်း/ကျပ် ပြသပုံ (Lakh/Kyat)၊ နေ့စဉ်သုံးစွဲမှု ကန့်သတ်ချက်၊ Sync Health၊ Backup Export/Import နှင့် Tour ပြန်ကြည့်ခြင်းတို့ ပါဝင်သည်။',
      ] : [
        'General: Manage device auto-detected or manual language, daily reminders, and PIN shortcuts.',
        'Customize: Switch Light/Dark mode, choose default start screen & entry type, toggle Lucky Logo, and enable/hide Vehicles or Shops.',
        'Configuration & Advanced: Configure Lakh/Kyat display, daily spending limit, Sync Health, Backup Export/Import, and Replay Starter Tour.',
      ],
    },
    {
      categoryId: 'cloud_security',
      title: pick('၁။ Cloud Auto Sync နှင့် CSV / Excel / PDF Export', '1. Cloud Sync & Export Options', lang),
      icon: FileSpreadsheet,
      steps: lang === 'my' ? [
        'Google, Email သို့မဟုတ် Passkey ဖြင့် ဝင်ထားသူများ၏ စာရင်းများသည် အင်တာနက် ရှိချိန်တွင် Cloud ပေါ်သို့ အလိုအလျောက် Sync လုပ်သိမ်းဆည်းပေးပါသည်။',
        '"ဒေတာ စီမံခန့်ခွဲမှု" (ဆက်တင် -> အဆင့်မြင့်) ထဲရှိ CSV / Excel Export (Excel / CSV ထုတ်ယူမည်) ခလုတ်ဖြင့် စာရင်းများကို CSV သို့မဟုတ် .xlsx Excel ဖိုင်အဖြစ် ထုတ်ယူနိုင်သည် — Premium အသုံးပြုသူများသာ ရပါသည်။',
        '"အစီရင်ခံစာ" (Reports) စာမျက်နှာတွင် လစဉ် စာရင်းရှင်းတမ်း PDF ထုတ်ယူနိုင်ပြီး "ဒေတာ စီမံခန့်ခွဲမှု" ထဲတွင် "JSON Backup သိမ်းမည်" (Premium အသုံးပြုသူများသာ) ပြုလုပ်နိုင်ပါသည်။',
      ] : [
        'Data saves locally first and auto-syncs in the background when signed in and connected to the internet.',
        'Export all transactions to CSV or real Excel (.xlsx) using "Export CSV" / "Export Excel (.xlsx)" inside Data Management (accessible via Settings -> Advanced or Sidebar) — Premium only.',
        'Monthly summary PDF statements can be generated in Reports, and full JSON Backup exports are inside Data Management (Premium only).',
      ],
    },
    {
      categoryId: 'cloud_security',
      title: pick('၂။ PIN Lock ခေတ်မီ ဂဏန်း ၄ လုံး လုံခြုံရေး သော့', '2. App Launch 4-Digit PIN Lock & Privacy Curtain', lang),
      icon: Lock,
      steps: lang === 'my' ? [
        'အက်ပလီကေးရှင်း စဖွင့်ချိန်တွင် သူတစ်ပါး မမြင်ရစေရန် ၄-လုံးပါ PIN Code သော့ ခတ်ထားနိုင်ပါသည်။',
        'အကောင့် (Account) စာမျက်နှာ သို့မဟုတ် ဆက်တင် -> အထွေထွေ ထဲရှိ "လျှို့ဝှက်နံပါတ် ဖွင့်မည်" (အက်ပ် PIN Lock) တွင် အချိန်မရွေး ဖွင့်/ပိတ်/ပြောင်းလဲနိုင်ပါသည်။',
        'PIN Lock ဖွင့်ထားပါက အက်ပ် ပြောင်းထွက်ချိန်တွင် Privacy Curtain ဖုံးအုပ်ပေးပြီး ၂ မိနစ်ကျော်ကြာပါက အလိုအလျောက် Lock ချပေးပါသည် — ချက်ချင်း Lock ချလိုပါက အပေါ်ဘား သို့မဟုတ် Sidebar ရှိ သော့ပုံခလုတ် ("အက်ပ်ကို လော့ခ်ချမည်") ကို နှိပ်နိုင်ပါသည်။',
      ] : [
        'Protect app privacy with a 4-digit PIN lock on app startup.',
        'Enable, update, or disable the PIN in Account or Settings -> General under "App PIN Lock".',
        'With PIN enabled, switching away places a Privacy Curtain over the screen and locks automatically after 2 minutes away; tap the Lock icon in the top bar or Sidebar ("Lock App") to lock immediately.',
      ],
    },
    {
      categoryId: 'cloud_security',
      title: pick('၃။ VPN ဖွင့်ထားချိန် လိုင်းမငြိမ်ပါက အဆင်ပြေစွာ သုံးစွဲနည်း', '3. Using App Smoothly with VPN Active', lang),
      icon: ShieldCheck,
      steps: lang === 'my' ? [
        'ငွေစာရင်း အက်ပ်သည် Local-First Offline-First စနစ်ဖြင့် တည်ဆောက်ထားသဖြင့် VPN ဖွင့်ထားချိန် သို့မဟုတ် အင်တာနက် လိုင်းကျနေချိန်တွင်လည်း ဒေတာများ လုံးဝ မပျောက်ပျက်ပါ။',
        'VPN လိုင်းမငြိမ်ပါက စက်ထဲ၌ Instant Auto-Save စနစ်ဖြင့် ချက်ချင်း သိမ်းထားမည်ဖြစ်ပြီး VPN လိုင်းပြန်ကောင်းချိန်မှ Cloud သို့ နောက်ကွယ်မှ အလိုအလျောက် Sync ပြုလုပ်ပေးပါသည်။',
        'VPN ပိတ်/ဖွင့် ပြုလုပ်ပါက သို့မဟုတ် လိုင်းမငြိမ်ပါက Sidebar ထဲက "🔄 ကိုယ်တိုင် Cloud Sync ပြုလုပ်မည်" ကို နှိပ်၍ အချိန်မရွေး ပြန်လည် ချိတ်ဆက်နိုင်ပါသည်။',
      ] : [
        'NgweSarYin uses Local-First Offline architecture, ensuring zero data loss even if your VPN drops or fluctuates.',
        'When your VPN is slow, entries save instantly to local storage first, then sync to Cloud automatically when connected.',
        'If switching VPN servers, tap "🔄 Force Manual Cloud Sync" in the Sidebar anytime to refresh sync status.',
      ],
    },
    {
      categoryId: 'data_management',
      title: pick('၁။ Cloud Reconciliation စနစ် (ဖျက်ထားသော စာရင်းများ ပြန်မပေါ်လာစေခြင်း)', '1. Cloud Reconciliation & Permanent Deletion', lang),
      icon: RefreshCw,
      steps: lang === 'my' ? [
        'NgweSarYin ၏ Cloud Sync စနစ်သည် "Reconcile-and-Purge" နည်းပညာကို အသုံးပြုထားသဖြင့် ဖျက်ပစ်လိုက်သော စာရင်းများ၊ အကြွေးမှတ်တမ်းများနှင့် ပိုက်ဆံအိတ် အဟောင်းများ Cloud မှ ပြန်လည် ပေါ်လာခြင်း မရှိစေရန် အလိုအလျောက် သန့်စင်ပေးပါသည်။',
        'ငွေစာရင်း သို့မဟုတ် အကြွေးစာရင်းတစ်ခုခုကို ဖျက်လိုက်သည့်အခါ သင့်ဖုန်း/စက်တွင်းမှ ချက်ချင်း ဖယ်ရှားပေးပြီး အွန်လိုင်းရှိချိန်တွင် Firestore Cloud မှပါ Sync ဖျက်သိမ်းပေးပါသည်။',
        'အခြား စက် သို့မဟုတ် Browser တစ်ခုခုမှ အကောင့်ပြန်ဖွင့်ချိန်တွင်လည်း Cloud နှင့် Sync ပြီးသားဖြစ်ပါက ဖျက်ပြီးသား စာရင်းဟောင်းများ ပြန်လည် မပေါ်လာစေရန် ထိန်းသိမ်းပေးပါသည်။',
      ] : [
        'NgweSarYin incorporates a "Reconcile-and-Purge" synchronization engine so deleted entries or old wallets stay deleted across sync.',
        'Whenever a transaction, debt, or wallet is deleted, it clears locally right away and deletes the corresponding Firestore document when online.',
        'Once synced, signing in on another device reflects the cleaned, reconciled dataset without old records reappearing.',
      ],
    },
    {
      categoryId: 'data_management',
      title: pick('၂။ ဒေတာအားလုံး ရှင်းလင်းဖျက်သိမ်းခြင်း', '2. Complete Data Reset (Danger Zone)', lang),
      icon: Database,
      steps: lang === 'my' ? [
        'စမ်းသပ်ထားသော စာရင်းမှတ်တမ်းအားလုံးကို ရှင်းလင်းပြီး စာရင်းအသစ် စတင်လိုပါက Sidebar ရှိ "ဒေတာ စီမံခန့်ခွဲမှု" (Data Management) သို့ သွားပါ။',
        '"ဒေတာအားလုံး ဖျက်မည် (Clear All Data)" ခလုတ်ကို နှိပ်ပါက စက်တွင်းရှိ စာရင်းများအပြင် Google Cloud ပေါ်ရှိ Transactions, Debts, စိတ်ကြိုက် ပိုက်ဆံအိတ်များ, Budgets စာရင်းများကိုပါ အပြီးတိုင် သန့်ရှင်းပေးပါမည်။',
        'သန့်ရှင်းရေး ပြီးဆုံးပါက မူလ အခြေခံ "ငွေသား (Cash)" ပိုက်ဆံအိတ်တစ်ခုသာ ကျန်ရှိစေမည်ဖြစ်ပြီး လက်ကျန်ငွေ 0 ဖြင့် စိတ်သန့်သန့် အသစ်ပြန်လည် စတင်နိုင်ပါသည်။',
      ] : [
        'To reset your entire dataset and begin anew, navigate to "Data Management" in the sidebar.',
        'Clicking "Clear All Data" completely cleans both local device memory and remote Firestore cloud collections (transactions, debts, custom wallets, budgets).',
        'Leaves only a clean default "Cash" wallet with 0 balance for a pristine fresh start.',
      ],
    },
    {
      categoryId: 'data_management',
      title: pick('၃။ JSON Backup ဖိုင် ထုတ်ယူခြင်းနှင့် ပြန်လည်သွင်းခြင်း', '3. JSON Backup Export & Restore', lang),
      icon: FileSpreadsheet,
      steps: lang === 'my' ? [
        '"ဒေတာ စီမံခန့်ခွဲမှု" ကဏ္ဍတွင် "JSON Backup သိမ်းမည်" (Export Backup) ကို နှိပ်၍ မိမိ၏ စာရင်းဒေတာအားလုံးကို ဖိုင်အဖြစ် ကွန်ပျူတာ သို့မဟုတ် ဖုန်းထဲသို့ ဒေါင်းလုဒ်ဆွဲထားနိုင်ပါသည်။',
        'နောင်တစ်ချိန်တွင် ထိုဒေတာများကို ပြန်လည်အသုံးပြုလိုပါက "JSON Backup ထည့်မည်" (Import Backup) ကို နှိပ်ပြီး ယခင်သိမ်းထားသော .json ဖိုင်ကို ရွေးချယ်ပေးရုံဖြင့် စာရင်းအားလုံး ချက်ချင်း ပြန်လည်ရောက်ရှိလာမည် ဖြစ်ပါသည်။',
        'JSON Backup ဖိုင်ထုတ်ယူခြင်းကို ဒေတာလုံခြုံရေးအတွက် အသုံးပြုသူတိုင်း (Free နှင့် ဧည့်သည်အပါအဝင်) အခမဲ့ အသုံးပြုနိုင်ပြီး Export ပြုလုပ်ထားသည့် မှတ်တမ်းအချိန်ကိုလည်း ကြည့်ရှုနိုင်ပါသည်။',
      ] : [
        'Click "Export JSON backup" in Data Management to download your complete financial records into a local JSON file.',
        'To restore on any device, click "Import JSON backup" and select your previously saved .json file to recover all records seamlessly.',
        'Full JSON backup export is available free for every account (including Free & Guest) for data safety, with local export history tracking.',
      ],
    },
    {
      categoryId: 'troubleshooting',
      title: pick('၁။ "ngwesaryin.ai.studio" DNS / Hostname Error ဖြစ်နေပါက', '1. "ngwesaryin.ai.studio" DNS / Hostname Error', lang),
      icon: ShieldAlert,
      steps: lang === 'my' ? [
        'ngwesaryin.ai.studio ဟူသော Domain မှာ အမှန်တကယ် မရှိသော အမည်ဖြစ်သဖြင့် Browser တွင် ရိုက်ထည့်ပါက DNS_PROBE_FINISHED_NXDOMAIN ဟု ပြသပါမည်။',
        `မှန်ကန်သော အက်ပ်လင့်ခ်မှာ ${getOfficialAppUrl()} သာ ဖြစ်ပါသည် — ဤ URL အပြည့်အစုံကိုသာ အသုံးပြုပါ။`,
        'အက်ပ်ကို သူငယ်ချင်း၊ မိသားစုထံ မျှဝေလိုပါက အပေါ်ရှိ "မျှဝေရန် (Share)" ခလုတ် သို့မဟုတ် Sidebar ရှိ "အက်ပ်လင့်ခ်နှင့် မျှဝေရန် လမ်းညွှန်" မှတစ်ဆင့် တိုက်ရိုက် Copy ကူး၍ ပေးပို့နိုင်ပါသည်။',
      ] : [
        '"ngwesaryin.ai.studio" is an invalid domain and will return DNS NXDOMAIN error.',
        `The only official app link is ${getOfficialAppUrl()} — always use that full URL.`,
        'Use the "Share App" button in the Navbar or Sidebar to copy the genuine web link directly.',
      ],
    },
    {
      categoryId: 'troubleshooting',
      title: pick('၂။ Google Sign-in Pop-up တွင် "Connection Refused" ဖြစ်နေပါက', '2. Google Sign-in "Connection Refused" Error', lang),
      icon: RefreshCw,
      steps: lang === 'my' ? [
        'မြန်မာနိုင်ငံရှိ အင်တာနက် အော်ပရေတာတချို့ (MPT, Atom, Ooredoo, Wi-Fi) သည် Google Firebase Auth Domain (firebaseapp.com) အား ချိတ်ဆက်ခွင့် ပိတ်ပင်ထားတတ်ပါသည်။',
        'ဖြေရှင်းနည်း ၁: Now VPN (သို့မဟုတ်) အဆင်ပြေရာ VPN တစ်ခုခုကို ဖွင့်ပြီးမှ "Google အကောင့်ဖြင့် ဝင်မည်" ကို ပြန်နှိပ်ပါ။',
        'ဖြေရှင်းနည်း ၂ (VPN မလိုသောနည်း): Login မျက်နှာပြင်တွင် "Email & Password" ကို ရွေးချယ်ပြီး မိမိ၏ Email ဖြင့် အကောင့်သစ်ဖွင့်ကာ ချက်ချင်း ဝင်ရောက် အသုံးပြုနိုင်ပါသည်။',
        'ဖြေရှင်းနည်း ၃: Browser Pop-up Blocker ပိတ်ထားကြောင်း စစ်ဆေးပါ (သို့) Passkey စနစ်ကို Account ထဲတွင် ချိတ်ဆက်ပြီး Pop-up မလိုဘဲ အမြန်ဝင်ရောက်နိုင်ပါသည်။',
      ] : [
        'Myanmar telecom networks frequently block Google auth/Firebase servers, resulting in ERR_CONNECTION_REFUSED.',
        'Solution 1: Turn on Now VPN or your preferred VPN before clicking Google Sign-In.',
        'Solution 2 (No VPN needed): Switch to "Email & Password" on the login screen to register or log in without VPN.',
        'Solution 3: Check that browser pop-ups are allowed, or register a Passkey inside Account for fast biometric sign-in later.',
      ],
    },
    {
      categoryId: 'troubleshooting',
      title: pick('၃။ ဗားရှင်းအသစ် ရရှိလျှင် Update လုပ်ပုံ', '3. Updating When a New Version Arrives', lang),
      icon: Zap,
      steps: lang === 'my' ? [
        'ဗားရှင်းအသစ် ထွက်လျှင် "ဗားရှင်းအသစ် ရရှိပါပြီ" အကြောင်းကြားချက် ပေါ်လာပြီး ဤဗားရှင်းတွင် ပြောင်းလဲထားသည်များ အပြည့်အစုံကို တစ်ခါတည်း ပြပေးသည်။',
        '"Update လုပ်မည်" ကို နှိပ်လျှင် အက်ပ်က ဗားရှင်းအသစ်ကို ယူပြီး ပြန်ဖွင့်သည် — စာရင်းများ မပျောက်ပါ။',
        'စာရိုက်နေချိန်/ဖောင်ဖြည့်နေချိန်တွင် ဗားရှင်းအသစ် ရောက်လာလျှင် ရိုက်ထားတာ မပျောက်အောင် အလိုအလျောက် မယူသေးပါ — ပြီးမှ "Update လုပ်မည်" ကို နှိပ်ပါ။',
      ] : [
        'When a new version is released, a "New Version Available" notice appears showing the full list of changes in this version at once.',
        'Tap "Update" and the app loads the new version and reloads — your records are not lost.',
        'If a new version arrives while you are typing in a form, it is not applied automatically, so nothing you typed is lost — tap "Update" when finished.',
      ],
    },
    {
      categoryId: 'cloud_security',
      title: pick('Passkey ဖြင့် ဝင်ရောက်ခြင်း', 'Signing In with a Passkey', lang),
      icon: KeyRound,
      steps: lang === 'my' ? [
        'အကောင့်စာမျက်နှာ (Account) တွင် Passkey ထည့်ထားပါက နောက်တစ်ကြိမ် ဝင်ချိန်တွင် စကားဝှက် ရိုက်စရာမလိုဘဲ ဖုန်း၏ Face ID / လက်ဗွေ / PIN ဖြင့် အတည်ပြု၍ ဝင်နိုင်ပါသည်။',
        'Passkey သည် ထိုစက်ထဲတွင်သာ ရှိပါသည် — ဖုန်းအသစ်ပြောင်းလျှင် Google/Email ဖြင့် အရင်ဝင်ပြီး Passkey အသစ် ပြန်ထည့်ပါ။',
        'မသုံးတော့သော Passkey ကို အကောင့်စာမျက်နှာမှ ပြန်ဖျက်နိုင်ပါသည်။',
      ] : [
        'Add a passkey in Account, then sign in next time with Face ID / fingerprint / device PIN instead of typing a password.',
        'A passkey lives on that device only — on a new phone, sign in with Google/Email first and add a new passkey.',
        'Remove a passkey you no longer use from the Account screen.',
      ],
    },
    {
      categoryId: 'wallets',
      title: pick('ငွေကြေးအမျိုးမျိုး ပိုက်ဆံအိတ်', 'Multi-Currency Wallets', lang),
      icon: Wallet,
      steps: lang === 'my' ? [
        'ပိုက်ဆံအိတ်အသစ် ဖွင့်ချိန် (သို့မဟုတ် ပြင်ချိန်) တွင် ကျပ် (MMK) အပြင် ဘတ်၊ ဒေါ်လာ စသော ငွေကြေးကို ရွေးနိုင်ပြီး လဲလှယ်နှုန်း (Exchange Rate) ကို ထည့်ထားနိုင်ပါသည်။',
        'ထိုပိုက်ဆံအိတ်၏ လက်ကျန်ကို သူ့ငွေကြေးဖြင့်ပင် ပြပြီး စုစုပေါင်းနှင့် အစီရင်ခံစာများတွင် လဲလှယ်နှုန်းဖြင့် ကျပ်သို့ ပြောင်း၍ ပေါင်းပြပါသည်။',
        'လဲလှယ်နှုန်း ပြောင်းလျှင် ပိုက်ဆံအိတ်ကို ပြင်၍ နှုန်းအသစ် ထည့်ပါ — မှတ်တမ်းဟောင်းများ မပြောင်းပါ။',
      ] : [
        'When creating or editing a wallet you can pick a currency other than MMK (baht, dollars, …) and set its exchange rate.',
        'That wallet shows its balance in its own currency; totals and reports convert it to MMK at the rate you set.',
        'If the rate changes, edit the wallet and update the rate — old records are not rewritten.',
      ],
    },
    {
      categoryId: 'cloud_security',
      title: pick('နေ့စဉ် အသိပေးချက် အချိန် သတ်မှတ်ခြင်း', 'Daily Reminder Time', lang),
      icon: Zap,
      steps: lang === 'my' ? [
        'အကောင့်စာမျက်နှာ (Account) ရှိ အသိပေးချက်များ အပိုင်းတွင် နေ့စဉ် စာရင်းမှတ်ရန် သတိပေးမည့် အချိန်ကို ကိုယ်တိုင် ရွေးထားနိုင်ပါသည်။',
        'ဒီနေ့ စာရင်းသွင်းပြီးပါက အသိပေးချက်ကို ကျော်ရန် (Skip if already logged today) ကိုလည်း ဖွင့်ထားနိုင်ပါသည်။',
      ] : [
        'In Account, under Reminders, choose the time of day for your daily record-keeping reminder.',
        'You can also enable "Skip if already logged today" so it stays quiet once you have recorded.',
      ],
    },
    {
      categoryId: 'getting_started',
      title: pick('ဘာသာစကား ပြောင်းခြင်း', 'Changing the Language', lang),
      icon: BookOpen,
      steps: lang === 'my' ? [
        'Sidebar ရှိ ဘာသာစကား ခလုတ်ကို နှိပ်၍ မြန်မာ၊ English၊ ထိုင်း၊ တရုတ် ဘာသာစကားများထဲမှ ရွေးနိုင်ပါသည်။',
        'ဘာသာစကား ပြောင်းလိုက်ရုံဖြင့် စာရင်းဒေတာများ မပြောင်းပါ — စာသားများသာ ပြောင်းသွားပါသည်။',
      ] : [
        'Tap the language button in the Sidebar and choose Myanmar, English, Thai or Chinese.',
        'Changing language only changes the words on screen — your records do not change.',
      ],
    },
    {
      categoryId: 'cashflow',
      title: pick('မှတ်တမ်းအားလုံး ရှာဖွေခြင်း', 'Searching All Records', lang),
      icon: Search,
      steps: lang === 'my' ? [
        'အပေါ်ဘားရှိ ရှာဖွေရန် (Search) ခလုတ်ကို နှိပ်လျှင် စာရင်းမှတ်တမ်း၊ အကြွေးနှင့် မှတ်ချက်များကို တစ်နေရာတည်းမှ ရှာနိုင်ပါသည်။',
        'ကွန်ပျူတာတွင် Ctrl+K (Mac တွင် ⌘K) နှိပ်၍လည်း ရှာဖွေမှု ဖွင့်နိုင်ပါသည်။',
      ] : [
        'Tap Search in the top bar to search records, debts and notes from one place.',
        'On a computer, Ctrl+K (⌘K on Mac) opens the same search.',
      ],
    },
    {
      categoryId: 'budgets',
      title: textOf({ my: 'လစဉ် ပေးဆောင်ရမည့်ငွေများ', en: 'Monthly bills to pay' }, lang),
      icon: HandCoins,
      steps: lang === 'my' ? [
        'အစီရင်ခံစာ စာမျက်နှာတွင် လတိုင်း ပေးရလေ့ရှိသော ငွေများကို စုပြထားပါတယ် — ပေးရန် အကြွေးနှင့် မှတ်တမ်းဟောင်းများထဲမှ လစဉ် ပုံမှန် ထွက်နေသော ငွေများ ဖြစ်ပါတယ်။',
        'တစ်ခုချင်းစီတွင် ပေးရမည့်ရက် ဘယ်နှရက် လိုသေးလဲ ပြထားပြီး၊ ထပ်နေတာ၊ ဈေးတက်လာတာ၊ ကြာနေပြီ မပေးရသေးတာရှိရင် သတိပေးစာလေး ပြပါမယ်။',
        'ပေးပြီးရင် "ပေးပြီးပါပြီ" ကို နှိပ်လိုက်ပါ — ပုံမှန် ထွက်ငွေမှတ်တမ်းတစ်ခု ဖြစ်သွားပါမယ်။ အကြွေးဖြစ်နေရင် အကြွေးစာမျက်နှာကို ဖွင့်ပေးပါမယ်။',
      ] : [
        'The Reports page gathers the money you pay every month — debts you owe with a due date, and regular monthly payments found in your own records.',
        'Each one shows how many days are left, and a short note appears if something looks duplicated, more expensive than before, or long unpaid.',
        'When you have paid, tap "Mark paid" — it becomes a normal expense record. For a debt, it opens the Debts page instead.',
      ],
    },
    {
      categoryId: 'budgets',
      title: textOf({ my: 'အခုလုပ်သင့်သည်များ', en: 'Things to do now' }, lang),
      icon: Sparkles,
      steps: lang === 'my' ? [
        'အစီရင်ခံစာ စာမျက်နှာ အပေါ်ပိုင်းတွင် အခု လုပ်သင့်တာ အများဆုံး ၃ ခု ပြထားပါတယ် — ရက်ကျော်နေသော ပေးရမည့်ငွေ၊ နီးနေသော ပေးရမည့်ငွေ၊ ဘတ်ဂျက် ကျော်နေတာ စသည်တို့ ဖြစ်ပါတယ်။',
        'တစ်ခုခုကို နှိပ်ရင် သက်ဆိုင်ရာ နေရာကို သွားပေးရုံပါပဲ — အလိုအလျောက် ဘာမှ မလုပ်ပေးပါ။ မလိုချင်ရင် ပိတ်ထားလို့ ရပါတယ်။',
        'လုပ်စရာ မရှိရင် အေးဆေးဖြစ်နေကြောင်း စာလေးပဲ ပြပါမယ် — အလုပ်အတု မဖန်တီးပါ။',
      ] : [
        'At the top of the Reports page you will see at most 3 things worth doing now — an overdue bill, a bill due soon, a budget going too fast, and so on.',
        'Tapping one only takes you to the right place — nothing happens automatically. You can dismiss any of them.',
        'When there is nothing to do, it simply says so — it never invents a task.',
      ],
    },
    {
      categoryId: 'cashflow',
      title: textOf({ my: 'စာရိုက်ပြီး အမြန်မှတ်ခြင်း', en: 'Quick add by typing' }, lang),
      icon: Zap,
      steps: lang === 'my' ? [
        'ပင်မစာမျက်နှာတွင် "ကော်ဖီ ၅၀၀၀" လိုမျိုး ရိုက်ထည့်လိုက်ရင် ပမာဏနှင့် ကဏ္ဍကို ခန့်မှန်းပြီး ပြပေးပါမယ်။ မြန်မာဂဏန်းလည်း ရပါတယ်။',
        'တန်းပြီး မသိမ်းပါ — အရင် စစ်ဆေးရန် စာမျက်နှာ ပြပါမယ်။ ပမာဏ၊ ဝင်ငွေ/ထွက်ငွေ၊ ကဏ္ဍနှင့် မှတ်ချက်ကို ပြင်ပြီး "သိမ်းမည်" နှိပ်မှသာ မှတ်တမ်း ဖြစ်ပါမယ်။',
        'ပမာဏ မသေချာရင် သေချာစစ်ရန် သတိပေးပါမယ်။ ပိုက်ဆံအိတ်က ပုံမှန်အိတ်ကို သုံးပါမယ်။',
      ] : [
        'On the home page, type something like "coffee 5000" and the app proposes the amount and category. Myanmar numerals work too.',
        'It never saves straight away — a check screen comes first. Fix the amount, income/expense, category and note, then tap Save to record it.',
        'If the amount is unclear, it asks you to check. The record goes into your default wallet.',
      ],
    },
  ];

  // [v7.7.4] The list shows every topic heading (grouped by
  // category); search narrows the headings across all categories.
  const filteredTopics = guideTopics
    .map((topic, index) => ({ topic, index }))
    .filter(({ topic }) => {
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return topic.title.toLowerCase().includes(q)
        || topic.steps.some((s) => s.toLowerCase().includes(q));
    });
  const openTopic = selectedTopic !== null ? guideTopics[selectedTopic] : null;

  return (
    <div data-user-guide className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-900/60 backdrop-blur-sm animate-fade-in overscroll-none" {...backdropProps}>
      <div
        role="dialog"
        aria-modal="true"
        className="relative w-full max-w-4xl max-h-[92vh] bg-white rounded-3xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden"
      >
        {/* Modal Top Header */}
        <div className="p-5 sm:p-6 bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-2xl bg-white/10 flex items-center justify-center border border-white/20 shrink-0">
              <FortuneLogo size="sm" style={logoStyle} />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-xl font-extrabold flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-amber-400" />
                <span>
                  {pick('ငွေစာရင်း အသုံးပြုပုံ လမ်းညွှန်နှင့် Features များ', 'User Guide & App Features Walkthrough', lang)}
                </span>
              </h2>
              <p className="text-xs text-slate-300 font-normal mt-0.5">
                {pick('အက်ပလီကေးရှင်း၏ လုပ်ဆောင်ချက်များအား အပြည့်အဝ ထိရောက်စွာ အသုံးပြုနည်း', 'Learn how to manage your finances effectively with NgweSarYin', lang)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-auto">
            {/* Quick Search Input inside Header */}
            <div className="relative w-48 sm:w-60">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => { setSearchQuery(e.target.value); setSelectedTopic(null); }}
                placeholder={pick('လမ်းညွှန် ရှာဖွေရန်...', 'Search guide...', lang)}
                className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-white/10 text-white placeholder-slate-400 text-xs border border-white/20 focus:outline-none focus:ring-2 focus:ring-violet-400"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <button
              onClick={onClose}
              className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-slate-200 hover:text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* [v7.7.4] Headings list first (user order 2026-12-14):
            every topic heading, grouped by category, full width.
            Tapping a heading opens that one topic on its own page
            below; Back returns to this list. */}
        <div data-guide-scroll className="p-5 sm:p-6 overflow-y-auto overflow-x-hidden overscroll-contain space-y-6 flex-1 text-slate-700 w-full min-h-0">
          {openTopic ? (
            <div data-guide-topic-page className="w-full space-y-4">
              <button
                type="button"
                onClick={() => setSelectedTopic(null)}
                className="inline-flex items-center gap-1.5 min-h-11 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-all active:scale-95 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>{textOf({ my: 'ခေါင်းစဉ်များသို့ ပြန်သွားမည်', en: 'Back to topics' }, lang)}</span>
              </button>
              <div className="bg-slate-50/80 rounded-2xl p-5 border border-slate-200/80 space-y-3 w-full">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-emerald-100/80 text-emerald-800 shrink-0">
                    {(() => { const IconComp = openTopic.icon || HelpCircle; return <IconComp className="w-4 h-4" />; })()}
                  </div>
                  <h3 className="font-bold text-slate-900 text-sm sm:text-base">
                    {openTopic.title}
                  </h3>
                </div>
                <ul className="space-y-2 pl-2 sm:pl-3">
                  {openTopic.steps.map((step, stepIdx) => (
                    <li key={stepIdx} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-600 leading-relaxed">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
                {CATEGORY_TAB[openTopic.categoryId] && onNavigateTab && !openTopic.noJump && (
                  <button
                    type="button"
                    onClick={() => onNavigateTab(CATEGORY_TAB[openTopic.categoryId])}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-bold transition-all active:scale-95 cursor-pointer shadow-xs"
                  >
                    <span>{textOf({ my: 'အခု သွားလုပ်မည်', en: 'Go there now' }, lang)}</span>
                    <span aria-hidden>→</span>
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div data-guide-headings-list className="w-full space-y-6">
              {searchQuery && (
                <div className="text-xs text-slate-500 font-semibold flex items-center justify-between gap-2">
                  <span className="min-w-0 truncate">
                    {pickTpl('"{0}" အတွက် ရှာဖွေတွေ့ရှိချက်များ ({1})', 'Search results for "{0}" ({1})', lang, searchQuery, filteredTopics.length)}
                  </span>
                  <button
                    onClick={() => setSearchQuery('')}
                    className="text-emerald-700 hover:underline cursor-pointer shrink-0"
                  >
                    {textOf({ my: 'အားလုံး ပြန်ပြပါ', en: 'Clear search' }, lang)}
                  </button>
                </div>
              )}
              {filteredTopics.length === 0 ? (
                <div className="text-center py-12 space-y-3">
                  <HelpCircle className="w-12 h-12 text-slate-300 mx-auto" />
                  <p className="text-sm font-semibold text-slate-600">
                    {textOf({ my: 'ရှာဖွေမှုနှင့် ကိုက်ညီသော လမ်းညွှန် မတွေ့ရှိပါ။', en: 'No matching user guide topics found.' }, lang)}
                  </p>
                </div>
              ) : (
                categories.map((cat) => {
                  const rows = filteredTopics.filter(({ topic }) => topic.categoryId === cat.id);
                  if (rows.length === 0) return null;
                  const CatIcon = cat.icon;
                  return (
                    <section key={cat.id} className="w-full space-y-2">
                      <div className="flex items-center gap-2">
                        <CatIcon className="w-4 h-4 text-violet-600 shrink-0" />
                        <h3 className="font-bold text-slate-900 text-sm">{cat.title}</h3>
                        <span className="text-[11px] text-slate-500 truncate">{cat.desc}</span>
                      </div>
                      <div className="w-full divide-y divide-slate-100 rounded-2xl border border-slate-200/80 bg-white overflow-hidden">
                        {rows.map(({ topic, index }) => {
                          const IconComp = topic.icon || HelpCircle;
                          return (
                            <button
                              key={index}
                              type="button"
                              onClick={() => setSelectedTopic(index)}
                              className="w-full min-h-11 flex items-center gap-2.5 px-4 py-3 text-left hover:bg-violet-50 transition-colors cursor-pointer"
                            >
                              <IconComp className="w-4 h-4 text-emerald-700 shrink-0" />
                              <span className="flex-1 min-w-0 text-xs sm:text-sm font-semibold text-slate-800">{topic.title}</span>
                              <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                            </button>
                          );
                        })}
                      </div>
                    </section>
                  );
                })
              )}
            </div>
          )}

          {/* Bottom Pro Tip Banner */}
          <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-50 via-teal-50 to-emerald-50 border border-emerald-200 flex items-start gap-3">
            <Zap className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h4 className="font-bold text-emerald-950 text-xs sm:text-sm">
                {pick('💡 အကြံပြုချက်', '💡 Pro Tip', lang)}
              </h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                {pick('အက်ပလီကေးရှင်းအတွင်း မည်သည့် နေရာတွင်မဆို ⌘K / Ctrl+K (သို့မဟုတ် Search ခလုတ်) ကို နှိပ်၍ စာရင်းများအား ရှာဖွေနိုင်ပါသည်။ စက်ပြောင်းသုံးချိန် ဒေတာပြန်ရနိုင်ရန် Google, Email သို့မဟုတ် Passkey ဖြင့် Sign-In ဝင်ထားရန် အကြံပြုပါသည်။', 'Use ⌘K / Ctrl+K or the top Search button anywhere to find records quickly. Sign in with Google, Email, or Passkey so your records can sync to the cloud when online.', lang)}
              </p>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between shrink-0">
          <div className="text-[11px] text-slate-500 font-medium hidden sm:block">
            {pick('ငွေစာရင်း - သင့်လက်ထဲမှ စိတ်ချရသော ဘဏ္ဍာရေး မန်နေဂျာ', 'NgweSarYin - Your Secure Personal Financial Manager', lang)}
          </div>

          <button
            type="button"
            data-guide-got-it
            onClick={() => {
              // [v7.7.11] From a topic page, နားလည်ပါပြီ returns to
              // the headings list only — it must not exit the
              // guide. On the headings list it closes as before.
              if (selectedTopic !== null) setSelectedTopic(null);
              else onClose();
            }}
            className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition-all active:scale-95 cursor-pointer shadow-xs text-center"
          >
            {pick('နားလည်ပါပြီ', 'Got It', lang)}
          </button>
        </div>
      </div>
    </div>
  );
};
