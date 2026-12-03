import React, { useState, useEffect } from 'react';
import { Bell, X, CheckCheck, AlertTriangle, HandCoins, Car, Clock, Volume2, CheckCircle2, Megaphone, ChevronRight, Sparkles, Store } from 'lucide-react';
import {
  Debt,
  BudgetConfig,
  Transaction,
  Category,
  Vehicle,
  TirePressureLog,
  VehicleMaintenance,
  getBudgetCategoryIds,
} from '../types';
// [v7.5.99 top-up] Generated messages follow the app-wide lakh-display
// rule ([v7.5.60 G-M5]) and their amounts carry unchecked currencies
// (debt/budget/recurring): formatLakhs is aliased to the lakh-only form
// so no foreign-currency amount ever gains a ကျပ် suffix.
import { formatMMK, formatLakhAmount as formatLakhs, getCategoryDisplayName } from '../utils/formatters';
import { convertToMMK } from '../utils/currency';
import { buildWalletMap, isTransferTransaction } from '../utils/walletBalance';
import { isReconcileTransaction } from '../utils/financialHealth'; // [v7.6.73] Reconcile lines are visible but never counted; S-31 changes identically so badge and modal agree.
import { HeadingInfoButton, useHeadingInfo } from './HeadingInfo';
import { getMaintenanceAlerts, SERVICE_TYPE_CONFIG } from '../utils/vehicleAnalytics';
// [v7.6.06] Expiry reminders — overdue + due-within-30-days license /
// insurance expiries and debt due dates, computed at render time.
import { getExpiryReminders, type ExpiryReminder } from '../utils/expiryReminders';
import { getInsuranceReminders } from '../utils/vehicleInsurance';
// [v7.6.08] Anomaly alerts — this week's spend above the usual
// weekly average per category, computed at render time.
import { getAnomalyAlerts, type AnomalyAlert } from '../utils/anomalyAlerts';
// [v7.6.07] Split-aware budget spending: each slice counts under its
// own category (same math as BudgetAnalyticsView / App badge).
import { getSplitAttribution, splitAmountMatching } from '../utils/transactionSplits';
// [v7.5.78 C] Shop-details "fill later" reminders (one per shop name).
// [v7.5.91 D3] dismissShopDetailReminder — the per-reminder "Not now".
import { dispatchOpenShopForm, dismissShopDetailReminder, useShopDetailReminders } from '../utils/shopDetailsReminders';
// [v7.6.64 repair] The in-app-alerts preference: this modal's toggle
// and App's bell badge read the SAME helper, so OFF hides the list
// here AND zeroes the badge.
import { readInAppAlertsEnabled, writeInAppAlertsEnabled } from '../utils/inAppAlerts';

export interface NotificationItem {
  id: string;
  type: 'debt' | 'budget' | 'vehicle' | 'recurring' | 'system' | 'shop' | 'expiry' | 'anomaly';
  title: string;
  message: string;
  // [v7.6.06] The computed expiry reminder behind an 'expiry' item —
  // the grouped section renders from this (band, days, record).
  expiry?: ExpiryReminder;
  // [v7.6.08] The computed anomaly alert behind an 'anomaly' item —
  // the grouped section renders from this (kind, amounts, multiple).
  anomaly?: AnomalyAlert;
  // [v7.5.78 C] Shop name for 'shop' reminders — the action opens the
  // ShopModal pre-filled with this name.
  shopName?: string;
  // [v7.5.60 G-M5] Exact kyat value, shown as a tooltip on the
  // message — DISPLAY is lakh, exact kyat is one tap/hover away.
  exactAmount?: string;
  date?: string;
  severity: 'danger' | 'warning' | 'info';
  actionTab?: string;
  actionText?: string;
  createdAt: number;
}

interface NotificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: 'my' | 'en';
  debts: Debt[];
  budgets: BudgetConfig[];
  transactions: Transaction[];
  categories: Category[];
  // [v7.5.55 E32] Optional — when App passes wallets, budget-alert amounts
  // convert to MMK per wallet currency; without it amounts stay raw.
  wallets?: { id: string; currency?: string; exchangeRate?: number }[];
  vehicles?: Vehicle[];
  tireLogs?: TirePressureLog[];
  maintenanceLogs?: VehicleMaintenance[];
  onNavigateTab: (tab: string) => void;
  readNotificationIds: string[];
  onMarkAsRead: (id: string) => void;
  onMarkAllAsRead: () => void;
  // [v7.5.78 C] Tapping a shop reminder opens the ShopModal pre-filled
  // with the shop name (App switches to the Shops tab and ShopsView
  // opens the form). Optional: without it the action navigates to the
  // Shops tab and fires the `ngwe:open-shop-form` event.
  onOpenShopReminder?: (shopName: string) => void;
}

export const NotificationModal: React.FC<NotificationModalProps> = ({
  isOpen,
  onClose,
  lang,
  debts = [],
  budgets = [],
  transactions = [],
  categories = [],
  wallets = [],
  vehicles = [],
  tireLogs = [],
  maintenanceLogs = [],
  onNavigateTab,
  readNotificationIds = [],
  onMarkAsRead,
  onMarkAllAsRead,
  onOpenShopReminder,
}) => {
  const [filterTab, setFilterTab] = useState<'all' | 'debt' | 'budget' | 'vehicle' | 'system' | 'shop' | 'expiry' | 'anomaly'>('all');
  // [v7.6.64] Heading explanation behind an info icon.
  const notificationsInfo = useHeadingInfo();
  const [browserPermission, setBrowserPermission] = useState<NotificationPermission>('default');
  const [isTestSending, setIsTestSending] = useState(false);
  // [v7.6.64] In-app alerts only (design3): this toggle gates
  // the in-app reminder list's sound/banner surface; closed-app
  // push is NOT in this version (needs a server + VAPID key) —
  // the honesty note below the banner says so plainly.
  // [v7.6.64 repair] The toggle now GATES the list: when OFF the
  // generated list below is replaced by an empty list (see
  // shownNotifications) and the test buttons are disabled. The
  // stored value is read/written through the shared helper so
  // App's bell badge sees the same value.
  const [inAppAlertsOn, setInAppAlertsOn] = useState(() => readInAppAlertsEnabled());
  const toggleInAppAlerts = (on: boolean) => {
    setInAppAlertsOn(on);
    writeInAppAlertsEnabled(on);
  };
  // [v7.5.78 C] Live "fill in shop details later" reminders (one per
  // shop name, from localStorage) — derived like every other entry in
  // this modal; there is no stored notification table to write to.
  const shopReminders = useShopDetailReminders();

  useEffect(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      try {
        setBrowserPermission(Notification.permission);
      } catch {
        // Fallback for restricted iframes
      }
    }
  }, [isOpen]);

  if (!isOpen) return null;

  // [v7.5.55] Local date/month — toISOString() is UTC and was still the
  // previous day/month before 06:30 local time.
  const todayStr = (() => {
    const n = new Date();
    return `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, '0')}-${String(n.getDate()).padStart(2, '0')}`;
  })();
  const currentMonthStr = todayStr.substring(0, 7);
  const currentDayNum = new Date().getDate();

  const generatedNotifications: NotificationItem[] = [];

  // 1. Debts Due / Overdue Notifications
  debts.forEach((debt) => {
    if (debt.status === 'active') {
      const remainingAmount = debt.totalAmount - debt.paidAmount;
      if (remainingAmount > 0 && debt.dueDate) {
        const isOverdue = debt.dueDate < todayStr;
        const isDueToday = debt.dueDate === todayStr;

        // Check if due within next 3 days
        const dueTimestamp = new Date(debt.dueDate).getTime();
        const todayTimestamp = new Date(todayStr).getTime();
        const diffDays = Math.ceil((dueTimestamp - todayTimestamp) / (1000 * 3600 * 24));

        if (isOverdue || isDueToday || (diffDays >= 0 && diffDays <= 3)) {
          const typeLabel =
            debt.type === 'payable'
              ? lang === 'my'
                ? 'ပေးရန်အကြွေး'
                : 'Payable Debt'
              : lang === 'my'
              ? 'ရရန်အကြွေး'
              : 'Receivable Debt';

          let severity: 'danger' | 'warning' | 'info' = 'warning';
          let title = '';

          if (isOverdue) {
            severity = 'danger';
            title =
              lang === 'my'
                ? `⚠️ ${debt.personName} သို့ ${typeLabel} ရက်လွန်နေပါသည်`
                : `⚠️ ${typeLabel} for ${debt.personName} is OVERDUE`;
          } else if (isDueToday) {
            severity = 'danger';
            title =
              lang === 'my'
                ? `⏰ ${debt.personName} သို့ ${typeLabel} ဒီနေ့ရက်ပြည့်ပါပြီ`
                : `⏰ ${typeLabel} for ${debt.personName} is DUE TODAY`;
          } else {
            severity = 'warning';
            title =
              lang === 'my'
                ? `📅 ${debt.personName} သို့ ${typeLabel} (${diffDays}) ရက်အတွင်း ရက်ပြည့်ပါမည်`
                : `📅 ${typeLabel} for ${debt.personName} is due in ${diffDays} days`;
          }

          generatedNotifications.push({
            id: `notif_debt_${debt.id}_${debt.dueDate}`,
            type: 'debt',
            title,
            // [v7.5.60 G-M5] DISPLAY in lakh (app-wide rule); exact
            // kyat kept in exactAmount for the tooltip.
            message: `${lang === 'my' ? 'ကျန်ရှိငွေ' : 'Remaining'}: ${formatLakhs(
              remainingAmount,
              lang
            )} | ${lang === 'my' ? 'ရက်စွဲ' : 'Due'}: ${debt.dueDate}`,
            exactAmount: formatMMK(remainingAmount),
            date: debt.dueDate,
            severity,
            actionTab: 'debts',
            actionText: lang === 'my' ? 'အကြွေးကြည့်မည်' : 'View Debt',
            createdAt: new Date(debt.dueDate).getTime() || Date.now(),
          });
        }
      }
    }
  });

  // 2. Budget Threshold Alerts
  // [v7.5.55 E32] Reuse the Budget view's math: convert to MMK, exclude
  // transfers, % budgets via this month's income, and the General pool =
  // spending in categories with NO explicit budget (the old code used raw
  // amounts, counted transfers, treated a 20% budget as a 20 MMK limit,
  // and could never trigger the General budget).
  // NOTE: App passes `wallets` (computedWallets) to this modal, so
  // amounts convert to MMK per wallet currency.
  const notifWalletMap = buildWalletMap((wallets as any) || []);
  const notifConvertTx = (t: Transaction, amount: number = t.amount) => {
    const w = notifWalletMap.get(t.walletId);
    return convertToMMK(amount, (w as any)?.currency, (w as any)?.exchangeRate);
  };
  // [v7.6.73] Reconcile lines are corrections: visible in lists, never counted in totals (Design A — absorb via initialBalance, line excluded here like transfers).
  // [v7.6.73] A NON-reconcile record carrying a cat_reconcile split slice stays countable, including its reconcile slice (tx-level exclusion only).
  const currentMonthTx = transactions.filter(
    (t) => t.type === 'expense' && !isTransferTransaction(t) && !isReconcileTransaction(t) && t.date && t.date.startsWith(currentMonthStr)
  );
  const monthlyIncomeForBudgets = transactions
    .filter((t) => t.type === 'income' && !isTransferTransaction(t) && !isReconcileTransaction(t) && t.date && t.date.startsWith(currentMonthStr))
    .reduce((sum, t) => sum + notifConvertTx(t), 0);
  // [v7.5.74] Multi-category budgets: every category a budget covers
  // counts as explicitly budgeted, so the General pool excludes them.
  const explicitBudgetedCatIds = new Set(
    budgets.flatMap((b) => getBudgetCategoryIds(b)).filter((id) => id !== 'cat_general_unbudgeted')
  );
  const spendingByCategory: Record<string, number> = {};
  currentMonthTx.forEach((t) => {
    getSplitAttribution(t).forEach((slice) => {
      spendingByCategory[slice.categoryId] = (spendingByCategory[slice.categoryId] || 0) + notifConvertTx(t, slice.amount);
    });
  });
  const generalPoolSpent = currentMonthTx
    .reduce((sum, t) => sum + notifConvertTx(t, splitAmountMatching(t, (a) => !explicitBudgetedCatIds.has(a.categoryId))), 0);

  budgets.forEach((budget) => {
    const category = categories.find((c) => c.id === budget.categoryId);
    const categoryName =
      budget.categoryId === 'cat_general_unbudgeted'
        ? lang === 'my'
          ? 'အထွေထွေ အသုံးစရိတ်'
          : 'General Budget'
        : category
        ? lang === 'my'
          ? category.name
          : category.nameEn
        : 'Budget';

    const isGeneralBudget = budget.categoryId === 'cat_general_unbudgeted';
    // [v7.5.74] Multi-category budgets: sum spending across ALL included
    // categories, not just the primary categoryId. Single-category
    // budgets resolve to [categoryId], so behaviour is unchanged for them.
    const spent = isGeneralBudget
      ? generalPoolSpent
      : getBudgetCategoryIds(budget).reduce((sum, id) => sum + (spendingByCategory[id] || 0), 0);
    const limit =
      budget.calcType === 'percentage'
        ? Math.round((monthlyIncomeForBudgets * budget.value) / 100)
        : budget.value;

    if (limit > 0) {
      const percentage = (spent / limit) * 100;

      if (percentage >= 100) {
        generatedNotifications.push({
          id: `notif_budget_exceeded_${budget.categoryId}_${currentMonthStr}`,
          type: 'budget',
          title:
            lang === 'my'
              ? `🚨 ${categoryName} ဘတ်ဂျက် ၁၀၀% သုံးစွဲမိသွားပါပြီ`
              : `🚨 ${categoryName} budget 100% EXCEEDED`,
          message: `${lang === 'my' ? 'သုံးပြီး' : 'Spent'}: ${formatLakhs(spent, lang)} / ${formatLakhs(
            limit,
            lang
          )} (${Math.round(percentage)}%)`,
          exactAmount: `${formatMMK(spent)} / ${formatMMK(limit)}`,
          severity: 'danger',
          // [v7.5.75] Budget alerts land on the Budget top-level tab
          // now (was 'analytics' → Reports via the alias).
          actionTab: 'budget',
          actionText: lang === 'my' ? 'ဘတ်ဂျက် စစ်ဆေးမည်' : 'Check Budget',
          createdAt: Date.now(),
        });
      } else if (percentage >= 80) {
        generatedNotifications.push({
          id: `notif_budget_warning_${budget.categoryId}_${currentMonthStr}`,
          type: 'budget',
          title:
            lang === 'my'
              ? `⚠️ ${categoryName} ဘတ်ဂျက် ၈၀% ကျော်လွန်နေပါပြီ`
              : `⚠️ ${categoryName} budget reached 80%`,
          message: `${lang === 'my' ? 'သုံးပြီး' : 'Spent'}: ${formatLakhs(spent, lang)} / ${formatLakhs(
            limit,
            lang
          )} (${Math.round(percentage)}%)`,
          exactAmount: `${formatMMK(spent)} / ${formatMMK(limit)}`,
          severity: 'warning',
          // [v7.5.75] Budget alerts land on the Budget top-level tab
          // now (was 'analytics' → Reports via the alias).
          actionTab: 'budget',
          actionText: lang === 'my' ? 'ဘတ်ဂျက် စစ်ဆေးမည်' : 'Check Budget',
          createdAt: Date.now(),
        });
      }
    }
  });

  // 3. Vehicle Tire Pressure Check & Maintenance Reminders
  tireLogs.forEach((log) => {
    if (log.nextCheckDate && log.nextCheckDate <= todayStr) {
      const vehicle = vehicles.find((v) => v.id === log.vehicleId);
      const vehicleName = vehicle ? vehicle.name : lang === 'my' ? 'ယာဉ်' : 'Vehicle';

      generatedNotifications.push({
        id: `notif_tire_${log.id}_${log.nextCheckDate}`,
        type: 'vehicle',
        title:
          lang === 'my'
            ? `🚗 ${vehicleName} လေဖိအား စစ်ဆေးရန် ရက်ရောက်နေပါပြီ`
            : `🚗 ${vehicleName} Tire Pressure Check Due`,
        message: `${lang === 'my' ? 'သတ်မှတ်ရက်' : 'Scheduled'}: ${log.nextCheckDate}`,
        date: log.nextCheckDate,
        severity: 'warning',
        actionTab: 'vehicles',
        actionText: lang === 'my' ? 'ယာဉ်စာရင်း ကြည့်မည်' : 'View Vehicle',
        createdAt: new Date(log.nextCheckDate).getTime() || Date.now(),
      });
    }
  });

  // 3b. [v7.5.7] Maintenance / License alerts
  vehicles.forEach((vehicle) => {
    const vLogs = maintenanceLogs.filter((m) => m.vehicleId === vehicle.id);
    if (vLogs.length === 0) return;
    const alerts = getMaintenanceAlerts(vehicle, vLogs, lang);
    alerts.forEach((a) => {
      generatedNotifications.push({
        id: a.id,
        type: 'vehicle',
        title: a.title,
        message: a.message,
        severity: a.severity,
        actionTab: 'vehicles',
        actionText: lang === 'my' ? 'ယာဉ်စာရင်း ကြည့်မည်' : 'View Vehicle',
        createdAt: a.createdAt,
      });
    });
  });

  // 6. [v7.5.78 C] Shop-details "fill later" reminders — one per shop
  // name, created when the user saves a transaction with a new shop
  // name and chooses "Later". They stay here (and on the Sidebar Shops
  // badge) until the shop's details are filled, which resolves the
  // reminder; marking one read only dims it, it does not delete it.
  // Never shown for a shop that already has details — such names never
  // get a reminder in the first place.
  shopReminders.forEach((r) => {
    generatedNotifications.push({
      id: r.id,
      type: 'shop',
      shopName: r.shopName,
      title:
        lang === 'my'
          ? `🏬 “${r.shopName}” ဆိုင်ရဲ့ အသေးစိတ် မဖြည့်ရသေးပါ`
          : `🏬 “${r.shopName}” — shop details not filled yet`,
      message:
        lang === 'my'
          ? 'ဖုန်း၊ လိပ်စာ အစရှိတဲ့ အသေးစိတ် ဖြည့်ရန် နှိပ်ပါ — ဖြည့်ပြီးမှ ဤသတိပေးချက် ပျောက်ပါမယ်။'
          : 'Tap to fill in the phone, address and other details — this reminder clears once they are filled.',
      severity: 'info',
      actionTab: 'shops',
      actionText: lang === 'my' ? 'အသေးစိတ် ဖြည့်မည်' : 'Fill in details',
      createdAt: r.createdAt,
    });
  });

  // 7. [v7.6.06] Expiry reminders — overdue + due-within-30-days
  // maintenance expiries (derived date + lifespan, local time) and
  // debt due dates. Computed at render time from current data, so
  // guests see them too; read-only v1: no defer/dismiss controls,
  // no mark-done. They join generatedNotifications (same ids the bell
  // badge counts in App) and render as their own grouped section
  // below; the existing sections above are untouched. A record
  // already warned about by the older vehicle alerts keeps those
  // alerts too — this section ADDS, never replaces.
  const expiryReminders = getExpiryReminders(maintenanceLogs, debts, todayStr);
  expiryReminders.forEach((r) => {
    const isOverdue = r.band === 'overdue';
    const daysOverdue = -r.daysUntilExpiry;
    let title = '';
    let message = '';
    let actionTab = 'vehicles';
    let actionText = lang === 'my' ? 'ယာဉ်စာရင်း ကြည့်မည်' : 'View Vehicle';
    if (r.kind === 'maintenance') {
      const vehicle = vehicles.find((v) => v.id === r.vehicleId);
      const vehicleName =
        vehicle?.name || r.vehicleName || (lang === 'my' ? 'ယာဉ်' : 'Vehicle');
      const label = r.serviceType
        ? lang === 'my'
          ? SERVICE_TYPE_CONFIG[r.serviceType]?.labelMy
          : SERVICE_TYPE_CONFIG[r.serviceType]?.labelEn
        : undefined;
      const serviceLabel =
        label || r.title || (lang === 'my' ? 'ပြုပြင်ထိန်းသိမ်းမှု' : 'Maintenance');
      if (isOverdue) {
        title =
          lang === 'my'
            ? `${vehicleName} — ${serviceLabel} သက်တမ်းလွန်ပြီး ${daysOverdue} ရက် ရှိပါပြီ`
            : `${vehicleName} — ${serviceLabel} expired ${daysOverdue} days ago`;
      } else if (r.daysUntilExpiry === 0) {
        title =
          lang === 'my'
            ? `${vehicleName} — ${serviceLabel} သက်တမ်းကုန်ဆုံးရက် ဒီနေ့ဖြစ်ပါသည်`
            : `${vehicleName} — ${serviceLabel} expires today`;
      } else {
        title =
          lang === 'my'
            ? `${vehicleName} — ${serviceLabel} သက်တမ်းကုန်ရန် ${r.daysUntilExpiry} ရက် ကျန်ပါသည်`
            : `${vehicleName} — ${serviceLabel} expires in ${r.daysUntilExpiry} days`;
      }
      message =
        (r.title ? `${r.title} · ` : '') +
        (lang === 'my' ? `ကုန်ဆုံးမည့်ရက်: ${r.expiryDate}` : `Expiry date: ${r.expiryDate}`);
    } else {
      const typeLabel =
        r.debtType === 'payable'
          ? lang === 'my'
            ? 'ပေးရန်အကြွေး'
            : 'Payable Debt'
          : lang === 'my'
          ? 'ရရန်အကြွေး'
          : 'Receivable Debt';
      if (isOverdue) {
        title =
          lang === 'my'
            ? `${r.personName} သို့ ${typeLabel} ရက်လွန်ပြီး ${daysOverdue} ရက် ရှိပါပြီ`
            : `${typeLabel} for ${r.personName} is ${daysOverdue} days OVERDUE`;
      } else if (r.daysUntilExpiry === 0) {
        title =
          lang === 'my'
            ? `${r.personName} သို့ ${typeLabel} ဒီနေ့ ပေးရမည့်ရက် ဖြစ်ပါသည်`
            : `${typeLabel} for ${r.personName} is DUE TODAY`;
      } else {
        title =
          lang === 'my'
            ? `${r.personName} သို့ ${typeLabel} ${r.daysUntilExpiry} ရက် အတွင်း ပေးရပါမည်`
            : `${typeLabel} for ${r.personName} is due in ${r.daysUntilExpiry} days`;
      }
      message = `${lang === 'my' ? 'ကျန်ရှိငွေ' : 'Remaining'}: ${formatLakhs(
        r.remainingAmount ?? 0,
        lang
      )} | ${lang === 'my' ? 'ပေးရမည့်ရက်' : 'Due'}: ${r.expiryDate}`;
      actionTab = 'debts';
      actionText = lang === 'my' ? 'အကြွေးကြည့်မည်' : 'View Debt';
    }
    generatedNotifications.push({
      id: r.id,
      type: 'expiry',
      expiry: r,
      title,
      message,
      exactAmount: r.kind === 'debt' ? formatMMK(r.remainingAmount ?? 0) : undefined,
      date: r.expiryDate,
      severity: isOverdue ? 'danger' : 'warning',
      actionTab,
      actionText,
      createdAt: new Date(r.expiryDate).getTime() || Date.now(),
    });
  });

  // [v7.6.64] Vehicle insurance reminders (30-day rule) — a
  // SEPARATE function from getExpiryReminders (whose signature and
  // call sites must not change). They join as 'vehicle' items, so
  // they show in the All + Vehicle tabs with the other vehicle
  // alerts; the expiry grouped section is untouched.
  getInsuranceReminders(vehicles, todayStr).forEach((r) => {
    const vehicle = vehicles.find((v) => v.id === r.vehicleId);
    const vehicleName = vehicle?.name || (lang === 'my' ? 'ယာဉ်' : 'Vehicle');
    const detail = [r.insuranceCompany, r.insurancePolicyNumber].filter(Boolean).join(' · ');
    const title =
      r.band === 'overdue'
        ? lang === 'my'
          ? `${vehicleName} — အာမခံ သက်တမ်း ${-r.daysUntilExpiry} ရက် လွန်ပါပြီ`
          : `${vehicleName} — insurance expired ${-r.daysUntilExpiry} days ago`
        : lang === 'my'
          ? `${vehicleName} — အာမခံ သက်တမ်း ကုန်ရန် ${r.daysUntilExpiry} ရက် ကျန်ပါသည်`
          : `${vehicleName} — insurance expires in ${r.daysUntilExpiry} days`;
    generatedNotifications.push({
      id: r.id,
      type: 'vehicle',
      title,
      message:
        (detail ? `${detail} · ` : '') +
        (lang === 'my' ? `ကုန်ဆုံးမည့်ရက်: ${r.expiryDate}` : `Expiry date: ${r.expiryDate}`),
      date: r.expiryDate,
      severity: r.band === 'overdue' ? 'danger' : 'warning',
      actionTab: 'vehicles',
      actionText: lang === 'my' ? 'ယာဉ်စာရင်း ကြည့်မည်' : 'View Vehicle',
      createdAt: new Date(r.expiryDate).getTime() || Date.now(),
    });
  });


  // 8. [v7.6.08] Anomaly alerts — this week's spend at least
  // twice the 4-week weekly average per category (or new spending
  // after 4 spend-free weeks), computed at render time from local
  // data, so guests see them too; read-only v1: no defer/dismiss
  // controls, no mark-done. Amounts convert to MMK per wallet
  // (notifConvertTx, same as the budget section) and render with
  // formatLakhs, so the v7.5.99 lakh/kyat display option applies;
  // the helper returns raw numbers and never formats. They join
  // generatedNotifications (same ids the bell badge counts in App)
  // and render as their own grouped section below; the existing
  // sections above are untouched. NAVIGATION: tapping a row lands
  // on the Analytics/Reports tab ('analytics'). The Transactions
  // list has NO plumbing to preset its category filter — its
  // selectedCategory is internal state with no prop — so a
  // category-filtered Transactions landing would need new
  // App + TransactionsView state; Reports is the existing
  // destination that already shows per-category spending.
  const anomalyAlerts = getAnomalyAlerts(transactions, todayStr, notifConvertTx);
  anomalyAlerts.forEach((a) => {
    const categoryName = getCategoryDisplayName(a.categoryId, categories, lang);
    const currentFormatted = formatLakhs(a.currentWeekSpend, lang);
    let title = '';
    let message = '';
    if (a.kind === 'multiple') {
      const multipleText = (a.multiple ?? 0).toFixed(1);
      const baselineFormatted = formatLakhs(a.baselineWeeklyAverage, lang);
      title =
        lang === 'my'
          ? `⚠️ ${categoryName} အသုံးများနေသည်`
          : `⚠️ Unusually high spending on ${categoryName}`;
      // Honest wording only: the multiple is rounded to 1 decimal,
      // with no percentage or score attached.
      message =
        lang === 'my'
          ? `ဒီအပတ် ${categoryName} ${currentFormatted} — ပုံမှန်အပတ်စဉ် ပျမ်းမျှ ${baselineFormatted} ထက် ${multipleText} ဆ`
          : `This week ${categoryName} ${currentFormatted} — ${multipleText}× the usual weekly average of ${baselineFormatted}`;
    } else {
      title =
        lang === 'my'
          ? `⚠️ ${categoryName} အသုံးများနေသည်`
          : `⚠️ Unusually high spending on ${categoryName}`;
      // Baseline-zero: honest "new/unusual" wording, NO multiplier
      // (there is no baseline to multiply).
      message =
        lang === 'my'
          ? `ပြီးခဲ့တဲ့ ၄ ပတ်မှာ ${categoryName} မသုံးခဲ့ဘဲ ဒီအပတ် ${currentFormatted} သုံးခဲ့သည်`
          : `No ${categoryName} spending in the past 4 weeks, but ${currentFormatted} spent this week`;
    }
    generatedNotifications.push({
      id: a.id,
      type: 'anomaly',
      anomaly: a,
      title,
      message,
      exactAmount: formatMMK(a.currentWeekSpend),
      severity: 'warning',
      actionTab: 'analytics',
      actionText: lang === 'my' ? 'အစီရင်ခံစာ ကြည့်မည်' : 'View Reports',
      createdAt: Date.now(),
    });
  });

  // [v7.6.64 repair] The toggle gates the whole in-app list:
  // when OFF nothing generated above is shown — every derived
  // list, tab count, badge count inside this modal and the empty
  // state below read shownNotifications, never the raw list.
  // When ON this is exactly the generated list, as before.
  const shownNotifications = inAppAlertsOn ? generatedNotifications : [];

  // Filter based on selected tab
  const filteredNotifications = shownNotifications.filter((n) => {
    if (filterTab === 'all') return true;
    if (filterTab === 'system') return n.type === 'system' || n.type === 'recurring';
    return n.type === filterTab;
  });


  // [v7.5.78 C] Same dead-UI rule for the Shops tab: show it only when
  // at least one shop-details reminder exists.
  const hasShopNotifications = shownNotifications.some((n) => n.type === 'shop');

  // [v7.6.06] Same dead-UI rule as the Shops tab: the Expiry tab
  // shows only when at least one expiry reminder exists. The
  // section itself renders from the 'expiry' items in the filtered
  // list, grouped by band in helper order.
  const hasExpiryNotifications = shownNotifications.some((n) => n.type === 'expiry');
  // Total (unfiltered) count for the tab label — the filtered
  // expiryItems list is empty under the other tabs.
  const expiryTotalCount = shownNotifications.filter((n) => n.type === 'expiry').length;
  const expiryItems = filteredNotifications.filter((n) => n.type === 'expiry');
  const nonExpiryNotifications = filteredNotifications.filter((n) => n.type !== 'expiry' && n.type !== 'anomaly');
  const expiryOverdueItems = expiryItems.filter((n) => n.expiry?.band === 'overdue');
  const expirySoonItems = expiryItems.filter((n) => n.expiry?.band === 'expiring_soon');

  // [v7.6.08] Same dead-UI rule as the Expiry tab: the Anomaly tab
  // shows only when at least one anomaly alert exists. The section
  // itself renders from the 'anomaly' items in the filtered list,
  // in helper order (highest multiple first, baseline-zero last).
  const hasAnomalyNotifications = shownNotifications.some((n) => n.type === 'anomaly');
  const anomalyTotalCount = shownNotifications.filter((n) => n.type === 'anomaly').length;
  const anomalyItems = filteredNotifications.filter((n) => n.type === 'anomaly');

  // Count unread
  const unreadCount = shownNotifications.filter((n) => !readNotificationIds.includes(n.id)).length;

  const handleRequestPermission = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      alert(
        lang === 'my'
          ? 'သင့် Browser တွင် Notification API မပါဝင်ပါ သို့မဟုတ် ကန့်သတ်ထားပါသည်။'
          : 'Notification API is not supported in this browser environment.'
      );
      return;
    }

    try {
      const perm = await Notification.requestPermission();
      setBrowserPermission(perm);

      if (perm === 'granted') {
        new Notification(lang === 'my' ? 'ငွေစာရင်း (NgweSarYin)' : 'NgweSarYin Notification', {
          body:
            lang === 'my'
              ? 'Browser Notification စနစ် အောင်မြင်စွာ ဖွင့်ပြီးပါပြီ။'
              : 'Browser Notification system successfully enabled.',
          icon: '/pwa-192x192.png',
        });
      }
    } catch (err) {
      console.warn('Error requesting notification permission:', err);
    }
  };

  const handleTestBrowserNotification = () => {
    // [v7.6.64 repair] The in-app-alerts toggle gates the test
    // alert too: with alerts off, no test notification is sent.
    if (!inAppAlertsOn) return;
    if (typeof window === 'undefined' || !('Notification' in window)) {
      alert(lang === 'my' ? 'Browser Notification API မရရှိနိုင်ပါ။' : 'Notification API unavailable.');
      return;
    }

    if (Notification.permission !== 'granted') {
      handleRequestPermission();
      return;
    }

    setIsTestSending(true);
    setTimeout(() => {
      try {
        new Notification(lang === 'my' ? 'ငွေစာရင်း - စမ်းသပ်သတိပေးချက်' : 'NgweSarYin - Test Alert', {
          body:
            unreadCount > 0
              ? lang === 'my'
                ? `သင့်ထံတွင် သတိပေးချက် (${unreadCount}) ခု ရှိနေပါသည်။`
                : `You have (${unreadCount}) pending alerts in your account.`
              : lang === 'my'
              ? 'သင့်ထံတွင် ယခုအချိန်၌ စာရင်း သတိပေးချက် မရှိသေးပါ။'
              : 'You have no pending alerts right now.',
          icon: '/pwa-192x192.png',
        });
      } catch (e) {
        console.warn('Browser notification send error:', e);
      }
      setIsTestSending(false);
    }, 400);
  };

  // [v7.6.06] One expiry-reminder row — mirrors the generic card
  // below (same severity colours, same View + mark-as-read
  // actions) but grouped under its band heading. Read-only v1:
  // deliberately NO dismiss button here; tapping View
  // navigates to the record via the existing navigation paths.
  const renderExpiryRow = (notif: NotificationItem) => {
    const isRead = readNotificationIds.includes(notif.id);
    const isOverdue = notif.expiry?.band === 'overdue';
    const bgColor = isOverdue
      ? isRead
        ? 'bg-rose-50/40 border-rose-200'
        : 'bg-rose-50 border-rose-300 shadow-2xs'
      : isRead
      ? 'bg-amber-50/40 border-amber-200'
      : 'bg-amber-50 border-amber-300 shadow-2xs';
    return (
      <div
        key={notif.id}
        className={`p-3.5 sm:p-4 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${bgColor} ${
          isRead ? 'opacity-70' : 'opacity-100 font-medium'
        }`}
      >
        <div className="flex items-start gap-3 min-w-0">
          <div className="mt-0.5 shrink-0">
            {notif.expiry?.kind === 'debt' ? (
              <div className="w-9 h-9 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center font-bold">
                <HandCoins className="w-5 h-5" />
              </div>
            ) : (
              <div className="w-9 h-9 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center font-bold">
                <Car className="w-5 h-5" />
              </div>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h4 className="text-sm font-bold text-slate-900 leading-snug break-words">
                {notif.title}
              </h4>
              {!isRead && (
                <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping inline-block" />
              )}
            </div>
            <p
              className="text-xs text-slate-600 mt-0.5 leading-relaxed break-words"
              title={
                notif.exactAmount
                  ? (lang === 'my' ? 'အတိအကျ: ' : 'Exact: ') + notif.exactAmount
                  : undefined
              }
            >
              {notif.message}
            </p>
          </div>
        </div>
        <div className="flex items-center justify-end gap-2 shrink-0 border-t sm:border-t-0 pt-2 sm:pt-0 border-slate-200/60">
          {notif.actionTab && (
            <button
              type="button"
              onClick={() => {
                onMarkAsRead(notif.id);
                onNavigateTab(notif.actionTab!);
                onClose();
              }}
              className="px-3 py-1.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl transition-all cursor-pointer flex items-center gap-1 shadow-2xs"
            >
              <span>{notif.actionText || (lang === 'my' ? 'ကြည့်မည်' : 'View')}</span>
              <ChevronRight className="w-3.5 h-3.5 text-white" />
            </button>
          )}
          <button
            type="button"
            onClick={() => onMarkAsRead(notif.id)}
            className={`p-2.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer min-w-[36px] min-h-[36px] flex items-center justify-center ${
              isRead
                ? 'bg-slate-100 text-slate-400 border-slate-200 hover:bg-slate-200'
                : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-100'
            }`}
            title={isRead ? (lang === 'my' ? 'ဖတ်ပြီးပါပြီ' : 'Read') : (lang === 'my' ? 'ဖတ်ပြီးကြောင်း မှတ်မည်' : 'Mark as read')}
          >
            <CheckCircle2 className={`w-4 h-4 ${isRead ? 'text-emerald-500' : 'text-slate-400'}`} />
          </button>
        </div>
      </div>
    );
  };

  // [v7.6.08] One anomaly-alert row — mirrors the expiry row
  // above (same severity colours, same View + mark-as-read
  // actions) but grouped under its own section heading. Read-only
  // v1: deliberately NO dismiss button here; tapping View
  // navigates to the Analytics/Reports tab via the existing
  // navigation paths (see section 8 for why not the Transactions
  // list). Amounts render with formatLakhs already in the message;
  // the exact kyat value rides in the tooltip via exactAmount.
  const renderAnomalyRow = (notif: NotificationItem) => {
    const isRead = readNotificationIds.includes(notif.id);
    const bgColor = isRead
      ? 'bg-amber-50/40 border-amber-200'
      : 'bg-amber-50 border-amber-300 shadow-2xs';
    return (
      <div
        key={notif.id}
        className={`p-3.5 sm:p-4 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${bgColor} ${
          isRead ? 'opacity-70' : 'opacity-100 font-medium'
        }`}
      >
        <div className="flex items-start gap-3 min-w-0">
          <div className="mt-0.5 shrink-0">
            <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center font-bold">
              <AlertTriangle className="w-5 h-5" />
            </div>
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h4 className="text-sm font-bold text-slate-900 leading-snug break-words">
                {notif.title}
              </h4>
              {!isRead && (
                <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping inline-block" />
              )}
            </div>
            <p
              className="text-xs text-slate-600 mt-0.5 leading-relaxed break-words"
              title={
                notif.exactAmount
                  ? (lang === 'my' ? 'အတိအကျ: ' : 'Exact: ') + notif.exactAmount
                  : undefined
              }
            >
              {notif.message}
            </p>
          </div>
        </div>
        <div className="flex items-center justify-end gap-2 shrink-0 border-t sm:border-t-0 pt-2 sm:pt-0 border-slate-200/60">
          {notif.actionTab && (
            <button
              type="button"
              onClick={() => {
                onMarkAsRead(notif.id);
                onNavigateTab(notif.actionTab!);
                onClose();
              }}
              className="px-3 py-1.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl transition-all cursor-pointer flex items-center gap-1 shadow-2xs"
            >
              <span>{notif.actionText || (lang === 'my' ? 'ကြည့်မည်' : 'View')}</span>
              <ChevronRight className="w-3.5 h-3.5 text-white" />
            </button>
          )}
          <button
            type="button"
            onClick={() => onMarkAsRead(notif.id)}
            className={`p-2.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer min-w-[36px] min-h-[36px] flex items-center justify-center ${
              isRead
                ? 'bg-slate-100 text-slate-400 border-slate-200 hover:bg-slate-200'
                : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-100'
            }`}
            title={isRead ? (lang === 'my' ? 'ဖတ်ပြီးပါပြီ' : 'Read') : (lang === 'my' ? 'ဖတ်ပြီးကြောင်း မှတ်မည်' : 'Mark as read')}
          >
            <CheckCircle2 className={`w-4 h-4 ${isRead ? 'text-emerald-500' : 'text-slate-400'}`} />
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-slate-900/60 backdrop-blur-xs animate-fadeIn">
      <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Top Header */}
        <div className="px-3 py-3 bg-gradient-to-r from-emerald-700 via-teal-700 to-emerald-800 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-9 h-9 rounded-2xl bg-white/15 backdrop-blur-md border border-white/20 flex items-center justify-center text-white shrink-0 shadow-inner">
              <Bell className="w-5 h-5 text-amber-300 animate-bounce" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1">
                {/* [v7.6.75 1-F4] Header re-balanced so the full MY
                    title fits at 390px AND 361px: the 44px info
                    button + the unread pill left ~1px of slack, so
                    the title's truncate cut it to "အသိပေးချက်…".
                    Spacing/sizing only (px-3, smaller icon, tighter
                    gaps, slimmer pill, smaller close hit-area, 15px
                    title below sm) — no text changed, the pill
                    still conveys the unread count. */}
                <h3 className="text-[15px] sm:text-lg font-bold flex items-center gap-1 min-w-0">
                  <span>{lang === 'my' ? 'အသိပေးချက်များ' : 'Notifications & Alerts'}</span>
                  {unreadCount > 0 && (
                    <span className="px-1.5 py-0.5 text-xs font-black bg-rose-500 text-white rounded-full shadow-xs shrink-0">
                      {unreadCount} {lang === 'my' ? 'ခု မဖတ်ရသေး' : 'Unread'}
                    </span>
                  )}
                </h3>
                {/* [v7.6.64] Heading explanation behind an info icon. */}
                <HeadingInfoButton info={notificationsInfo} lang={lang} tone="dark" />
              </div>
              {notificationsInfo.open && (
              <p className="text-xs text-emerald-100/90 font-medium">
                {lang === 'my'
                  ? 'အကြွေး ရက်လွန်၊ ဘတ်ဂျက် လွန်နှင့် ယာဉ်ထိန်းသိမ်းမှု သတိပေးချက်များ'
                  : 'Debts, Budget Limits, and Maintenance Alerts'}
              </p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-emerald-100 hover:text-white hover:bg-white/15 rounded-xl transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Browser Push Notification Permission Banner */}
        <div className="bg-amber-50/90 border-b border-amber-200 px-4 py-2.5 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2 text-xs text-amber-950 font-medium min-w-0">
            <Volume2 className="w-4 h-4 text-amber-600 shrink-0" />
            <span className="truncate">
              {browserPermission === 'granted'
                ? lang === 'my'
                  ? 'Browser Push Notification စနစ် ဖွင့်ထားပါသည်'
                  : 'Browser Notifications Enabled'
                : lang === 'my'
                ? 'စက်တွင်း Push Notification သတိပေးချက်များ ရယူလိုပါက ဖွင့်ပါ'
                : 'Enable Browser Notifications for timely alerts'}
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {browserPermission !== 'granted' ? (
              <button
                type="button"
                onClick={handleRequestPermission}
                className="px-2.5 py-1 text-xs font-bold text-amber-900 bg-amber-200 hover:bg-amber-300 rounded-lg transition-colors cursor-pointer shadow-2xs"
              >
                {lang === 'my' ? 'ဖွင့်မည်' : 'Enable'}
              </button>
            ) : (
              <button
                type="button"
                onClick={handleTestBrowserNotification}
                disabled={isTestSending || !inAppAlertsOn}
                className="px-2.5 py-1 text-xs font-bold text-emerald-800 bg-emerald-100 hover:bg-emerald-200 rounded-lg transition-colors cursor-pointer flex items-center gap-1 disabled:opacity-50"
              >
                <Sparkles className="w-3 h-3 text-emerald-600" />
                <span>{lang === 'my' ? 'စမ်းသပ်မည်' : 'Test Alert'}</span>
              </button>
            )}
          </div>
        </div>

        {/* [v7.6.64] In-app alerts toggle + push honesty note
            (design3): closed-app push is NOT in this version — it
            needs a server + VAPID key. No push subscription is
            registered anywhere in this app. */}
        <div className="px-4 py-3 bg-white border-b border-slate-200 space-y-2 shrink-0">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-slate-900">
              {lang === 'my' ? 'App အတွင်း သတိပေးချက်များ' : 'In-app alerts'}
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={inAppAlertsOn}
              onClick={() => toggleInAppAlerts(!inAppAlertsOn)}
              className={`relative w-11 h-6 rounded-full transition-colors cursor-pointer shrink-0 ${inAppAlertsOn ? 'bg-emerald-600' : 'bg-slate-300'}`}
            >
              <span className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-all ${inAppAlertsOn ? 'left-[22px]' : 'left-0.5'}`} />
            </button>
          </div>
          <p className="text-[11px] text-slate-500 leading-relaxed">
            {lang === 'my'
              ? 'App ပိတ်ထားချိန်မှာ push သတိပေးချက် မရသေးပါ — အဲဒါက server နဲ့ VAPID key လိုအပ်လို့ ဖြစ်ပြီး၊ ဒီ version မှာ မပါသေးပါ။ App ဖွင့်ထားချိန်မှာပဲ သတိပေးချက် ရပါမယ်။'
              : 'Push alerts while the app is closed are not in this version — they need a server and a VAPID key. Alerts work only while the app is open.'}
          </p>
          <button
            type="button"
            onClick={handleTestBrowserNotification}
            disabled={isTestSending || !inAppAlertsOn}
            className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-slate-700 font-bold text-xs cursor-pointer disabled:opacity-50"
          >
            {lang === 'my' ? 'စမ်းသပ်မည် (Browser Notification)' : 'Send a test alert (browser notification)'}
          </button>
          {!inAppAlertsOn && (
            <p className="text-[11px] text-slate-500 leading-relaxed">
              {lang === 'my'
                ? 'App အတွင်း သတိပေးချက်များ ပိတ်ထားပါသည် — ဖွင့်မှ စမ်းသပ်သတိပေးချက် ပေးပို့နိုင်ပါသည်။'
                : 'In-app alerts are off — turn them on to send a test alert.'}
            </p>
          )}
        </div>


        {/* Category Tabs & Filter — [v7.6.38] wrap so every chip is visible; never horizontal-scroll */}
        <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setFilterTab('all')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                filterTab === 'all'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              {lang === 'my' ? 'အားလုံး' : 'All'} ({shownNotifications.length})
            </button>

            <button
              type="button"
              onClick={() => setFilterTab('debt')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                filterTab === 'debt'
                  ? 'bg-rose-600 text-white shadow-xs'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              💸 {lang === 'my' ? 'အကြွေးများ' : 'Debts'}
            </button>

            <button
              type="button"
              onClick={() => setFilterTab('budget')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                filterTab === 'budget'
                  ? 'bg-amber-600 text-white shadow-xs'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              📊 {lang === 'my' ? 'ဘတ်ဂျက်' : 'Budgets'}
            </button>

            <button
              type="button"
              onClick={() => setFilterTab('vehicle')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                filterTab === 'vehicle'
                  ? 'bg-sky-600 text-white shadow-xs'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              🚗 {lang === 'my' ? 'ယာဉ်စနစ်' : 'Vehicles'}
            </button>


            {hasShopNotifications && (
              <button
                type="button"
                onClick={() => setFilterTab('shop')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                  filterTab === 'shop'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                }`}
              >
                🏬 {lang === 'my' ? 'ဆိုင်များ' : 'Shops'}
              </button>
            )}

            {hasExpiryNotifications && (
              <button
                type="button"
                onClick={() => setFilterTab('expiry')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                  filterTab === 'expiry'
                    ? 'bg-rose-600 text-white shadow-xs'
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                }`}
              >
                ⏰ {lang === 'my' ? 'သက်တမ်းကုန်' : 'Expiring'} ({expiryTotalCount})
              </button>
            )}

            {hasAnomalyNotifications && (
              <button
                type="button"
                onClick={() => setFilterTab('anomaly')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                  filterTab === 'anomaly'
                    ? 'bg-amber-600 text-white shadow-xs'
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                }`}
              >
                ⚠️ {lang === 'my' ? 'အသုံးများခြင်း' : 'High Spending'} ({anomalyTotalCount})
              </button>
            )}
          </div>

          {unreadCount > 0 && (
            <button
              type="button"
              onClick={onMarkAllAsRead}
              className="px-2.5 py-1 text-xs font-bold text-slate-600 hover:text-emerald-700 hover:bg-emerald-50 rounded-lg transition-colors cursor-pointer flex items-center gap-1 shrink-0"
              title={lang === 'my' ? 'အားလုံး ဖတ်ပြီးကြောင်း မှတ်သားမည်' : 'Mark all as read'}
            >
              <CheckCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span className="hidden sm:inline">{lang === 'my' ? 'အားလုံးဖတ်ပြီး' : 'Mark All Read'}</span>
            </button>
          )}
        </div>

        {/* Notification List Container */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden p-3.5 space-y-2.5 min-h-[250px]">
          {/* [v7.6.06] Expiry-reminder section — overdue first (red),
              then expiring soon (amber), in helper order. Shown on
              the All tab and the Expiry tab; hidden under the other
              tabs, like every other section. Absent entirely when
              no reminder exists. */}
          {expiryItems.length > 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
              <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-2">
                <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2 min-w-0">
                  <span className="shrink-0">⏰</span>
                  <span className="truncate">
                    {lang === 'my'
                      ? 'သက်တမ်းကုန်ရက် / အကြွေးပေးရမည့်ရက် အသိပေးချက်များ'
                      : 'Expiry & Due-Date Reminders'}
                  </span>
                </h4>
                <span className="px-2 py-0.5 text-xs font-black bg-rose-500 text-white rounded-full shadow-xs shrink-0">
                  {expiryItems.length}
                </span>
              </div>
              <div className="p-3 space-y-3">
                {expiryOverdueItems.length > 0 && (
                  <div>
                    <p className="text-xs font-black text-rose-700 flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-rose-500 inline-block" />
                      {lang === 'my' ? 'သက်တမ်းလွန်ပြီး' : 'Overdue'} ({expiryOverdueItems.length})
                    </p>
                    <div className="space-y-3 mt-2">{expiryOverdueItems.map(renderExpiryRow)}</div>
                  </div>
                )}
                {expirySoonItems.length > 0 && (
                  <div>
                    <p className="text-xs font-black text-amber-800 flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-amber-500 inline-block" />
                      {lang === 'my' ? 'မကြာမီ ကုန်ဆုံးမည်' : 'Expiring soon'} ({expirySoonItems.length})
                    </p>
                    <div className="space-y-3 mt-2">{expirySoonItems.map(renderExpiryRow)}</div>
                  </div>
                )}
              </div>
            </div>
          )}
          {/* [v7.6.08] Anomaly-alert section — one row per
              category, highest multiple first (helper order),
              baseline-zero alerts last. Shown on the All tab and
              the Anomaly tab; hidden under the other tabs, like
              every other section. Absent entirely when no alert
              exists. */}
          {anomalyItems.length > 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
              <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-2">
                <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2 min-w-0">
                  <span className="shrink-0">⚠️</span>
                  <span className="truncate">
                    {lang === 'my'
                      ? 'ပုံမှန်ထက် အသုံးများခြင်း သတိပေးချက်များ'
                      : 'Unusually High Spending Alerts'}
                  </span>
                </h4>
                <span className="px-2 py-0.5 text-xs font-black bg-amber-500 text-white rounded-full shadow-xs shrink-0">
                  {anomalyItems.length}
                </span>
              </div>
              {/* [v7.6.12] Trigger wording, clarified: alerts start at
                  exactly twice the usual weekly average and continue
                  above it — the heading alone read as if only 2x
                  alerts. The threshold itself is unchanged. */}
              <p className="px-4 pt-3 pb-1 text-xs text-slate-500 leading-relaxed">
                {lang === 'my'
                  ? '၂ ဆ တိတိကနေ စပြီး သတိပေးသည် — ပုံမှန်အပတ်စဉ် ပျမ်းမျှထက် ၂ ဆ၊ ၃ ဆ၊ ၄ ဆ ဖြစ်လျှင်လည်း သတိပေးသည်။'
                  : 'Alerts start at exactly twice the usual weekly average and continue above it — 2×, 3×, 4× all alert.'}
              </p>
              <div className="p-3 space-y-3">{anomalyItems.map(renderAnomalyRow)}</div>
            </div>
          )}
          {nonExpiryNotifications.length === 0 && expiryItems.length === 0 && anomalyItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center text-slate-400">
              <div className="w-16 h-16 rounded-3xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400 mb-3">
                <CheckCircle2 className="w-8 h-8 text-emerald-500" />
              </div>
              <p className="text-sm font-bold text-slate-700">
                {lang === 'my' ? 'သတိပေးချက် မရှိသေးပါ' : 'No notifications right now'}
              </p>
              <p className="text-xs text-slate-500 max-w-xs mt-1">
                {lang === 'my'
                  ? 'အကြွေး ရက်လွန်ခြင်း၊ ဘတ်ဂျက် ကန့်သတ်ချက် ပြည့်ခြင်းများ ရှိပါက ဤနေရာတွင် ပေါ်လာမည်ဖြစ်ပါသည်။'
                  : 'Overdue debts, budget threshold warnings, and vehicle maintenance alerts will appear here.'}
              </p>
            </div>
          ) : (
            nonExpiryNotifications.map((notif) => {
              const isRead = readNotificationIds.includes(notif.id);

              let bgColor = 'bg-slate-50 border-slate-200';
              let badgeColor = 'bg-slate-200 text-slate-800';

              if (notif.severity === 'danger') {
                bgColor = isRead ? 'bg-rose-50/40 border-rose-200' : 'bg-rose-50 border-rose-300 shadow-2xs';
                badgeColor = 'bg-rose-100 text-rose-800 border-rose-300';
              } else if (notif.severity === 'warning') {
                bgColor = isRead ? 'bg-amber-50/40 border-amber-200' : 'bg-amber-50 border-amber-300 shadow-2xs';
                badgeColor = 'bg-amber-100 text-amber-900 border-amber-300';
              } else if (notif.severity === 'info') {
                bgColor = isRead ? 'bg-sky-50/40 border-sky-200' : 'bg-sky-50 border-sky-300 shadow-2xs';
                badgeColor = 'bg-sky-100 text-sky-800 border-sky-300';
              }

              return (
                <div
                  key={notif.id}
                  className={`p-3.5 sm:p-4 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${bgColor} ${
                    isRead ? 'opacity-70' : 'opacity-100 font-medium'
                  }`}
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="mt-0.5 shrink-0">
                      {notif.type === 'debt' && (
                        <div className="w-9 h-9 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center font-bold">
                          <HandCoins className="w-5 h-5" />
                        </div>
                      )}
                      {notif.type === 'budget' && (
                        <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center font-bold">
                          <AlertTriangle className="w-5 h-5" />
                        </div>
                      )}
                      {notif.type === 'vehicle' && (
                        <div className="w-9 h-9 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center font-bold">
                          <Car className="w-5 h-5" />
                        </div>
                      )}
                      {notif.type === 'recurring' && (
                        <div className="w-9 h-9 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center font-bold">
                          <Clock className="w-5 h-5" />
                        </div>
                      )}
                      {notif.type === 'system' && (
                        <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
                          <Megaphone className="w-5 h-5" />
                        </div>
                      )}
                      {notif.type === 'shop' && (
                        <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
                          <Store className="w-5 h-5" />
                        </div>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="text-sm font-bold text-slate-900 leading-snug break-words">
                          {notif.title}
                        </h4>
                        {!isRead && (
                          <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping inline-block" />
                        )}
                      </div>
                      <p
                        className="text-xs text-slate-600 mt-0.5 leading-relaxed break-words"
                        title={
                          notif.exactAmount
                            ? (lang === 'my' ? 'အတိအကျ: ' : 'Exact: ') + notif.exactAmount
                            : undefined
                        }
                      >
                        {notif.message}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-2 shrink-0 border-t sm:border-t-0 pt-2 sm:pt-0 border-slate-200/60">
                    {notif.actionTab && (
                      <button
                        type="button"
                        onClick={() => {
                          // [v7.5.78 C] A shop reminder opens the shop
                          // form pre-filled with that shop's name — not
                          // just the Shops list. Marking it read only
                          // dims it; the reminder itself clears when the
                          // details are filled.
                          if (notif.type === 'shop' && notif.shopName) {
                            onMarkAsRead(notif.id);
                            if (onOpenShopReminder) onOpenShopReminder(notif.shopName);
                            else {
                              onNavigateTab('shops');
                              dispatchOpenShopForm(notif.shopName);
                            }
                            onClose();
                            return;
                          }
                          onMarkAsRead(notif.id);
                          onNavigateTab(notif.actionTab!);
                          onClose();
                        }}
                        className="px-3 py-1.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl transition-all cursor-pointer flex items-center gap-1 shadow-2xs"
                      >
                        <span>{notif.actionText || (lang === 'my' ? 'ကြည့်မည်' : 'View')}</span>
                        <ChevronRight className="w-3.5 h-3.5 text-white" />
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => onMarkAsRead(notif.id)}
                      className={`p-2.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer min-w-[36px] min-h-[36px] flex items-center justify-center ${
                        isRead
                          ? 'bg-slate-100 text-slate-400 border-slate-200 hover:bg-slate-200'
                          : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-100'
                      }`}
                      title={isRead ? (lang === 'my' ? 'ဖတ်ပြီးပါပြီ' : 'Read') : (lang === 'my' ? 'ဖတ်ပြီးကြောင်း မှတ်မည်' : 'Mark as read')}
                    >
                      <CheckCircle2 className={`w-4 h-4 ${isRead ? 'text-emerald-500' : 'text-slate-400'}`} />
                    </button>

                    {/* [v7.5.91 D3] Dismiss a shop reminder — "Not now":
                        the reminder is removed AND the name is recorded
                        so future saves do NOT re-prompt. Unlike mark-as-
                        read (which only dims), this really clears it.
                        The shop stays findable via the needs-details
                        filter in the Shops tab. */}
                    {notif.type === 'shop' && notif.shopName && (
                      <button
                        type="button"
                        onClick={() => dismissShopDetailReminder(notif.shopName!)}
                        className="p-2.5 rounded-xl border border-slate-300 bg-white text-slate-500 hover:text-rose-600 hover:bg-rose-50 text-xs font-bold transition-colors cursor-pointer min-w-[36px] min-h-[36px] flex items-center justify-center gap-1"
                        title={lang === 'my' ? 'လောလောဆယ် မဖြည့်သေးပါ — ထပ်မမေးတော့ပါ' : 'Not now — do not ask again'}
                      >
                        <X className="w-4 h-4" />
                        <span className="hidden sm:inline">{lang === 'my' ? 'မဖြည့်သေးပါ' : 'Not now'}</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-5 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500 shrink-0">
          <span>
            {lang === 'my' ? 'စုစုပေါင်း သတိပေးချက်:' : 'Total Notifications:'}{' '}
            <strong className="text-slate-800">{shownNotifications.length}</strong>
          </span>

          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-xl transition-colors cursor-pointer"
          >
            {lang === 'my' ? 'ပိတ်မည်' : 'Close'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default NotificationModal;
