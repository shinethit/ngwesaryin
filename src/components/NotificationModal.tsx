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
import { IN_APP_ALERTS_CHANGED_EVENT, readInAppAlertsEnabled, writeInAppAlertsEnabled } from '../utils/inAppAlerts';
import type { Lang } from '../utils/i18n';
import { labelOf, nameOf, pick, pickTpl } from '../utils/i18nText';
import { useActiveSystemMessages } from '../lib/adminBroadcastService';
import { safeGetItem, safeRemoveItem } from '../utils/storage';
import {
  NOTIFICATION_TYPES,
  NOTIF_PREFS_CHANGED_EVENT,
  dismissNotification,
  isNotificationVisible,
  readNotificationVisibility,
  snoozeNotification,
  writeNotificationTypePref,
  type NotificationType,
} from '../utils/notificationPrefs';
import { LATEST_VERSION_ENTRY } from '../data/versionMeta';
import { useAuth } from '../context/AuthContext';
import {
  getNotificationPermissionSafe,
  isIOSNonStandalone,
  isNotificationApiSupported,
  isWebPushSupported,
  showWebNotification,
} from '../utils/webNotifications';
import {
  disableWebPushSubscription,
  enableOrSyncWebPushSubscription,
  fetchVapidConfigStatus,
  getCurrentPushSubscription,
  sendServerTestWebPush,
} from '../lib/pushSubscriptionService';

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
  versionNotif?: boolean;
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
  lang: Lang;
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
  onOpenVersionHistory?: () => void;
  onClearVersionNotif?: () => void;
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
  onOpenVersionHistory,
  onClearVersionNotif,
}) => {
  const { user, isGuest } = useAuth();
  const [filterTab, setFilterTab] = useState<'all' | 'debt' | 'budget' | 'vehicle' | 'system' | 'shop' | 'expiry' | 'anomaly'>('all');
  // [v7.6.64] Heading explanation behind an info icon.
  const notificationsInfo = useHeadingInfo();
  const [browserPermission, setBrowserPermission] = useState<NotificationPermission>('default');
  const [isTestSending, setIsTestSending] = useState(false);
  const activeBroadcasts = useActiveSystemMessages();
  const [pushConfigured, setPushConfigured] = useState(false);
  const [pushSubscribed, setPushSubscribed] = useState(false);
  const [pushBusy, setPushBusy] = useState(false);
  const [notifFeedback, setNotifFeedback] = useState<{ kind: 'ok' | 'err' | 'info'; text: string } | null>(null);
  const iosNonStandalone = isIOSNonStandalone();
  const notifApiSupported = isNotificationApiSupported();
  const webPushSupported = isWebPushSupported();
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
  // Dismiss/snooze/type-pref changes re-render list + badge.
  const [, setPrefsRevision] = useState(0);
  useEffect(() => {
    const bump = () => setPrefsRevision((n) => n + 1);
    window.addEventListener(NOTIF_PREFS_CHANGED_EVENT, bump);
    return () => window.removeEventListener(NOTIF_PREFS_CHANGED_EVENT, bump);
  }, []);

  useEffect(() => {
    const syncPerm = () => {
      const p = getNotificationPermissionSafe();
      if (p !== 'unsupported') setBrowserPermission(p);
    };
    syncPerm();
    setInAppAlertsOn(readInAppAlertsEnabled());
    if (isOpen) {
      setNotifFeedback(null);
      fetchVapidConfigStatus().then((st) => setPushConfigured(st.configured)).catch(() => {});
      getCurrentPushSubscription().then((sub) => setPushSubscribed(Boolean(sub))).catch(() => {});
    }
    const onAlertsChanged = () => setInAppAlertsOn(readInAppAlertsEnabled());
    window.addEventListener(IN_APP_ALERTS_CHANGED_EVENT, onAlertsChanged);
    window.addEventListener('ngwe:storage-scope-changed', onAlertsChanged);
    return () => {
      window.removeEventListener(IN_APP_ALERTS_CHANGED_EVENT, onAlertsChanged);
      window.removeEventListener('ngwe:storage-scope-changed', onAlertsChanged);
    };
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
  // One-time version changelog notification (set on version change,
  // cleared on view/dismiss/mark-all; never auto-opens the modal).
  const pendingVersion = safeGetItem('ngwe_version_notif');
  if (pendingVersion) {
    generatedNotifications.push({
      id: `notif_version_${pendingVersion}`,
      type: 'system',
      versionNotif: true,
      title: `🆕 ${pendingVersion} — ${pick(LATEST_VERSION_ENTRY.titleMy, LATEST_VERSION_ENTRY.titleEn, lang)}`,
      message: pick(LATEST_VERSION_ENTRY.descriptionMy, LATEST_VERSION_ENTRY.descriptionEn, lang),
      severity: 'info',
      actionText: pick('ကြည့်မည်', 'View', lang),
      createdAt: Date.now(),
    });
  }
  const expiryReminders = getExpiryReminders(maintenanceLogs, debts, todayStr);
  const expiryDebtRecordIds = new Set(
    expiryReminders.filter((r) => r.kind === 'debt').map((r) => r.recordId),
  );
  const expiryMaintRecordIds = new Set(
    expiryReminders.filter((r) => r.kind === 'maintenance').map((r) => r.recordId),
  );

  // 1. Debts Due / Overdue Notifications (fallback only when not already in Expiry Reminders)
  debts.forEach((debt) => {
    if (debt.status === 'active' && !expiryDebtRecordIds.has(debt.id)) {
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
              ? pick('ပေးရန်အကြွေး', 'Payable Debt', lang)
              : pick('ရရန်အကြွေး', 'Receivable Debt', lang);

          let severity: 'danger' | 'warning' | 'info' = 'warning';
          let title = '';

          if (isOverdue) {
            severity = 'danger';
            title =
              pickTpl('⚠️ {0} သို့ {1} ရက်လွန်နေပါသည်', '⚠️ {1} for {0} is OVERDUE', lang, debt.personName, typeLabel);
          } else if (isDueToday) {
            severity = 'danger';
            title =
              pickTpl('⏰ {0} သို့ {1} ဒီနေ့ရက်ပြည့်ပါပြီ', '⏰ {1} for {0} is DUE TODAY', lang, debt.personName, typeLabel);
          } else {
            severity = 'warning';
            title =
              pickTpl('📅 {0} သို့ {1} ({2}) ရက်အတွင်း ရက်ပြည့်ပါမည်', '📅 {1} for {0} is due in {2} days', lang, debt.personName, typeLabel, diffDays);
          }

          generatedNotifications.push({
            id: `notif_debt_${debt.id}_${debt.dueDate}`,
            type: 'debt',
            title,
            // [v7.5.60 G-M5] DISPLAY in lakh (app-wide rule); exact
            // kyat kept in exactAmount for the tooltip.
            message: `${pick('ကျန်ရှိငွေ', 'Remaining', lang)}: ${formatLakhs(
              remainingAmount,
              lang
            )} | ${pick('ရက်စွဲ', 'Due', lang)}: ${debt.dueDate}`,
            exactAmount: formatMMK(remainingAmount),
            date: debt.dueDate,
            severity,
            actionTab: 'debts',
            actionText: pick('အကြွေးကြည့်မည်', 'View Debt', lang),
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
        ? pick('အထွေထွေ အသုံးစရိတ်', 'General Budget', lang)
        : category
        ? nameOf(category, lang)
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
            pickTpl('🚨 {0} ဘတ်ဂျက် ၁၀၀% သုံးစွဲမိသွားပါပြီ', '🚨 {0} budget 100% EXCEEDED', lang, categoryName),
          message: `${pick('သုံးပြီး', 'Spent', lang)}: ${formatLakhs(spent, lang)} / ${formatLakhs(
            limit,
            lang
          )} (${Math.round(percentage)}%)`,
          exactAmount: `${formatMMK(spent)} / ${formatMMK(limit)}`,
          severity: 'danger',
          // [v7.5.75] Budget alerts land on the Budget top-level tab
          // now (was 'analytics' → Reports via the alias).
          actionTab: 'budget',
          actionText: pick('ဘတ်ဂျက် စစ်ဆေးမည်', 'Check Budget', lang),
          createdAt: Date.now(),
        });
      } else if (percentage >= 80) {
        generatedNotifications.push({
          id: `notif_budget_warning_${budget.categoryId}_${currentMonthStr}`,
          type: 'budget',
          title:
            pickTpl('⚠️ {0} ဘတ်ဂျက် ၈၀% ကျော်လွန်နေပါပြီ', '⚠️ {0} budget reached 80%', lang, categoryName),
          message: `${pick('သုံးပြီး', 'Spent', lang)}: ${formatLakhs(spent, lang)} / ${formatLakhs(
            limit,
            lang
          )} (${Math.round(percentage)}%)`,
          exactAmount: `${formatMMK(spent)} / ${formatMMK(limit)}`,
          severity: 'warning',
          // [v7.5.75] Budget alerts land on the Budget top-level tab
          // now (was 'analytics' → Reports via the alias).
          actionTab: 'budget',
          actionText: pick('ဘတ်ဂျက် စစ်ဆေးမည်', 'Check Budget', lang),
          createdAt: Date.now(),
        });
      }
    }
  });

  // 3. Vehicle Tire Pressure Check & Maintenance Reminders
  tireLogs.forEach((log) => {
    if (log.nextCheckDate && log.nextCheckDate <= todayStr) {
      const vehicle = vehicles.find((v) => v.id === log.vehicleId);
      const vehicleName = vehicle ? vehicle.name : pick('ယာဉ်', 'Vehicle', lang);

      generatedNotifications.push({
        id: `notif_tire_${log.id}_${log.nextCheckDate}`,
        type: 'vehicle',
        title:
          pickTpl('🚗 {0} လေဖိအား စစ်ဆေးရန် ရက်ရောက်နေပါပြီ', '🚗 {0} Tire Pressure Check Due', lang, vehicleName),
        message: `${pick('သတ်မှတ်ရက်', 'Scheduled', lang)}: ${log.nextCheckDate}`,
        date: log.nextCheckDate,
        severity: 'warning',
        actionTab: 'vehicles',
        actionText: pick('ယာဉ်စာရင်း ကြည့်မည်', 'View Vehicle', lang),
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
      const coveredByExpiry =
        a.milestone !== '90d' &&
        a.id.startsWith('notif_license_') &&
        Array.from(expiryMaintRecordIds).some((rid) => a.id.startsWith(`notif_license_${rid}_`));
      if (coveredByExpiry) return;
      generatedNotifications.push({
        id: a.id,
        type: 'vehicle',
        title: a.title,
        message: a.message,
        severity: a.severity,
        actionTab: 'vehicles',
        actionText: pick('ယာဉ်စာရင်း ကြည့်မည်', 'View Vehicle', lang),
        createdAt: a.createdAt,
      });
    });
  });

  // 5. [phase7] Live Admin Broadcasts & System Announcements
  activeBroadcasts.forEach((m) => {
    generatedNotifications.push({
      id: `notif_system_${m.id}`,
      type: 'system',
      title: `📢 ${m.title}`,
      message: m.content,
      severity: m.type === 'notice' ? 'warning' : 'info',
      createdAt: new Date(m.createdAt).getTime() || Date.now(),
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
        pickTpl('🏬 “{0}” ဆိုင်ရဲ့ အသေးစိတ် မဖြည့်ရသေးပါ', '🏬 “{0}” — shop details not filled yet', lang, r.shopName),
      message:
        pick('ဖုန်း၊ လိပ်စာ အစရှိတဲ့ အသေးစိတ် ဖြည့်ရန် နှိပ်ပါ — ဖြည့်ပြီးမှ ဤသတိပေးချက် ပျောက်ပါမယ်။', 'Tap to fill in the phone, address and other details — this reminder clears once they are filled.', lang),
      severity: 'info',
      actionTab: 'shops',
      actionText: pick('အသေးစိတ် ဖြည့်မည်', 'Fill in details', lang),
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
  expiryReminders.forEach((r) => {
    const isOverdue = r.band === 'overdue';
    const daysOverdue = -r.daysUntilExpiry;
    let title = '';
    let message = '';
    let actionTab = 'vehicles';
    let actionText = pick('ယာဉ်စာရင်း ကြည့်မည်', 'View Vehicle', lang);
    if (r.kind === 'maintenance') {
      const vehicle = vehicles.find((v) => v.id === r.vehicleId);
      const vehicleName =
        vehicle?.name || r.vehicleName || (pick('ယာဉ်', 'Vehicle', lang));
      const label = r.serviceType
        ? (SERVICE_TYPE_CONFIG[r.serviceType] ? labelOf(SERVICE_TYPE_CONFIG[r.serviceType], lang) : undefined)
        : undefined;
      const serviceLabel =
        label || r.title || (pick('ပြုပြင်ထိန်းသိမ်းမှု', 'Maintenance', lang));
      if (isOverdue) {
        title =
          pickTpl('{0} — {1} သက်တမ်းလွန်ပြီး {2} ရက် ရှိပါပြီ', '{0} — {1} expired {2} days ago', lang, vehicleName, serviceLabel, daysOverdue);
      } else if (r.daysUntilExpiry === 0) {
        title =
          pickTpl('{0} — {1} သက်တမ်းကုန်ဆုံးရက် ဒီနေ့ဖြစ်ပါသည်', '{0} — {1} expires today', lang, vehicleName, serviceLabel);
      } else {
        title =
          pickTpl('{0} — {1} သက်တမ်းကုန်ရန် {2} ရက် ကျန်ပါသည်', '{0} — {1} expires in {2} days', lang, vehicleName, serviceLabel, r.daysUntilExpiry);
      }
      message =
        (r.title ? `${r.title} · ` : '') +
        (pickTpl('ကုန်ဆုံးမည့်ရက်: {0}', 'Expiry date: {0}', lang, r.expiryDate));
    } else {
      const typeLabel =
        r.debtType === 'payable'
          ? pick('ပေးရန်အကြွေး', 'Payable Debt', lang)
          : pick('ရရန်အကြွေး', 'Receivable Debt', lang);
      if (isOverdue) {
        title =
          pickTpl('{0} သို့ {1} ရက်လွန်ပြီး {2} ရက် ရှိပါပြီ', '{1} for {0} is {2} days OVERDUE', lang, r.personName, typeLabel, daysOverdue);
      } else if (r.daysUntilExpiry === 0) {
        title =
          pickTpl('{0} သို့ {1} ဒီနေ့ ပေးရမည့်ရက် ဖြစ်ပါသည်', '{1} for {0} is DUE TODAY', lang, r.personName, typeLabel);
      } else {
        title =
          pickTpl('{0} သို့ {1} {2} ရက် အတွင်း ပေးရပါမည်', '{1} for {0} is due in {2} days', lang, r.personName, typeLabel, r.daysUntilExpiry);
      }
      message = `${pick('ကျန်ရှိငွေ', 'Remaining', lang)}: ${formatLakhs(
        r.remainingAmount ?? 0,
        lang
      )} | ${pick('ပေးရမည့်ရက်', 'Due', lang)}: ${r.expiryDate}`;
      actionTab = 'debts';
      actionText = pick('အကြွေးကြည့်မည်', 'View Debt', lang);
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
    const vehicleName = vehicle?.name || (pick('ယာဉ်', 'Vehicle', lang));
    const detail = [r.insuranceCompany, r.insurancePolicyNumber].filter(Boolean).join(' · ');
    const title =
      r.band === 'overdue'
        ? pickTpl('{0} — အာမခံ သက်တမ်း {1} ရက် လွန်ပါပြီ', '{0} — insurance expired {1} days ago', lang, vehicleName, -r.daysUntilExpiry)
        : pickTpl('{0} — အာမခံ သက်တမ်း ကုန်ရန် {1} ရက် ကျန်ပါသည်', '{0} — insurance expires in {1} days', lang, vehicleName, r.daysUntilExpiry);
    generatedNotifications.push({
      id: r.id,
      type: 'vehicle',
      title,
      message:
        (detail ? `${detail} · ` : '') +
        (pickTpl('ကုန်ဆုံးမည့်ရက်: {0}', 'Expiry date: {0}', lang, r.expiryDate)),
      date: r.expiryDate,
      severity: r.band === 'overdue' ? 'danger' : 'warning',
      actionTab: 'vehicles',
      actionText: pick('ယာဉ်စာရင်း ကြည့်မည်', 'View Vehicle', lang),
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
        pickTpl('⚠️ {0} အသုံးများနေသည်', '⚠️ Unusually high spending on {0}', lang, categoryName);
      // Honest wording only: the multiple is rounded to 1 decimal,
      // with no percentage or score attached.
      message =
        pickTpl('ဒီအပတ် {0} {1} — ပုံမှန်အပတ်စဉ် ပျမ်းမျှ {2} ထက် {3} ဆ', 'This week {0} {1} — {3}× the usual weekly average of {2}', lang, categoryName, currentFormatted, baselineFormatted, multipleText);
    } else {
      title =
        pickTpl('⚠️ {0} အသုံးများနေသည်', '⚠️ Unusually high spending on {0}', lang, categoryName);
      // Baseline-zero: honest "new/unusual" wording, NO multiplier
      // (there is no baseline to multiply).
      message =
        pickTpl('ပြီးခဲ့တဲ့ ၄ ပတ်မှာ {0} မသုံးခဲ့ဘဲ ဒီအပတ် {1} သုံးခဲ့သည်', 'No {0} spending in the past 4 weeks, but {1} spent this week', lang, categoryName, currentFormatted);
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
      actionText: pick('အစီရင်ခံစာ ကြည့်မည်', 'View Reports', lang),
      createdAt: Date.now(),
    });
  });

  // [v7.6.64 repair] The toggle gates the whole in-app list:
  // when OFF nothing generated above is shown — every derived
  // list, tab count, badge count inside this modal and the empty
  // state below read shownNotifications, never the raw list.
  // When ON this is exactly the generated list, as before.
  const notifVisibility = readNotificationVisibility();
  const typeOrder = new Map(NOTIFICATION_TYPES.map((t, i) => [t, i]));
  const sortNotifications = (list: NotificationItem[]) =>
    [...list].sort((a, b) => {
      const aRead = readNotificationIds.includes(a.id) ? 1 : 0;
      const bRead = readNotificationIds.includes(b.id) ? 1 : 0;
      if (aRead !== bRead) return aRead - bRead;
      const byType = (typeOrder.get(a.type) ?? 99) - (typeOrder.get(b.type) ?? 99);
      if (byType !== 0) return byType;
      return b.createdAt - a.createdAt;
    });
  const shownNotifications = inAppAlertsOn
    ? sortNotifications(
        generatedNotifications.filter((n) => isNotificationVisible(notifVisibility, n.id, n.type)),
      )
    : [];

  // Filter based on selected tab
  const filteredNotifications = shownNotifications.filter((n) => {
    if (filterTab === 'all') return true;
    if (filterTab === 'system') return n.type === 'system' || n.type === 'recurring';
    return n.type === filterTab;
  });


  // [v7.5.78 C] Same dead-UI rule for the Shops tab: show it only when
  // at least one shop-details reminder exists.
  const hasShopNotifications = shownNotifications.some((n) => n.type === 'shop');
  const hasBroadcastItems = shownNotifications.some((n) => n.type === 'system' || n.type === 'recurring');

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
    if (!notifApiSupported) {
      setNotifFeedback({
        kind: 'info',
        text: iosNonStandalone
          ? lang === 'my'
            ? 'iPhone/iPad Safari တွင် Share → Add to Home Screen ပြုလုပ်ပြီး App မှတစ်ဆင့် Notification ဖွင့်နိုင်ပါသည်။'
            : 'On iPhone/iPad Safari, tap Share → Add to Home Screen first, then enable notifications from the installed app.'
          : lang === 'my'
          ? 'သင့် Browser တွင် Notification API မပါဝင်ပါ သို့မဟုတ် ကန့်သတ်ထားပါသည်။'
          : 'Notification API is not supported in this browser environment.',
      });
      return;
    }

    try {
      const perm = await Notification.requestPermission();
      setBrowserPermission(perm);

      if (perm === 'granted') {
        await showWebNotification(
          lang === 'my' ? 'ငွေစာရင်း' : 'NgweSarYin Notification',
          {
            body:
              lang === 'my'
                ? 'Browser Notification စနစ် အောင်မြင်စွာ ဖွင့်ပြီးပါပြီ။'
                : 'Browser Notification system successfully enabled.',
            icon: '/pwa-192x192.png',
            tag: 'ngwe-perm-enabled',
          },
        );
        if (user && !isGuest && webPushSupported && pushConfigured) {
          const pushRes = await enableOrSyncWebPushSubscription({ lang });
          setPushSubscribed(pushRes.subscribed);
        }
        setNotifFeedback({
          kind: 'ok',
          text: lang === 'my' ? '✅ သတိပေးချက်စနစ် ဖွင့်ပြီးပါပြီ။' : '✅ Notifications enabled successfully.',
        });
      } else if (perm === 'denied') {
        setNotifFeedback({
          kind: 'err',
          text:
            lang === 'my'
              ? '⚠️ Browser Settings တွင် Notification ကို ပိတ်ထားပါသည်။ ပြန်ဖွင့်ပြီး စမ်းသပ်ပါ။'
              : '⚠️ Notifications are blocked in Browser Settings. Re-enable them to continue.',
        });
      }
    } catch (err) {
      console.warn('Error requesting notification permission:', err);
      setNotifFeedback({
        kind: 'err',
        text: lang === 'my' ? '⚠️ Notification ခွင့်ပြုချက် တောင်းခံ၍ မရပါ။' : '⚠️ Could not request notification permission.',
      });
    }
  };

  const handleToggleBackgroundPush = async () => {
    if (!user || isGuest) {
      setNotifFeedback({
        kind: 'info',
        text:
          lang === 'my'
            ? 'Background Push (App ပိတ်ထားချိန်) ကို အကောင့်ဝင်ထားသူများသာ အသုံးပြုနိုင်ပါသည်။'
            : 'Background Push while closed requires a signed-in account.',
      });
      return;
    }
    setPushBusy(true);
    setNotifFeedback(null);
    try {
      if (pushSubscribed) {
        await disableWebPushSubscription();
        setPushSubscribed(false);
        setNotifFeedback({
          kind: 'info',
          text: lang === 'my' ? 'Background Push ကို ပိတ်လိုက်ပါပြီ။' : 'Background Push disabled on this device.',
        });
      } else {
        if (getNotificationPermissionSafe() !== 'granted' && notifApiSupported) {
          const perm = await Notification.requestPermission();
          setBrowserPermission(perm);
          if (perm !== 'granted') {
            setPushBusy(false);
            return;
          }
        }
        const res = await enableOrSyncWebPushSubscription({ lang });
        setPushSubscribed(res.subscribed);
        if (res.ok) {
          setNotifFeedback({
            kind: 'ok',
            text:
              lang === 'my'
                ? '✅ App ပိတ်ထားချိန် Background Push ဖွင့်ပြီးပါပြီ။'
                : '✅ Background Push enabled for this device.',
          });
        } else {
          setNotifFeedback({
            kind: 'err',
            text:
              lang === 'my'
                ? `⚠️ Background Push ဖွင့်၍ မရပါ (${res.error || 'error'})`
                : `⚠️ Could not enable Background Push (${res.error || 'error'})`,
          });
        }
      }
    } finally {
      setPushBusy(false);
    }
  };

  const handleTestBrowserNotification = async () => {
    // [v7.6.64 repair] The in-app-alerts toggle gates the test
    // alert too: with alerts off, no test notification is sent.
    if (!inAppAlertsOn) return;
    if (!notifApiSupported) {
      setNotifFeedback({
        kind: 'err',
        text: iosNonStandalone
          ? lang === 'my'
            ? 'iOS Safari တွင် Share → Add to Home Screen ပြုလုပ်ပြီးမှ စမ်းသပ်နိုင်ပါသည်။'
            : 'Add this app to your iPhone/iPad Home Screen first to test OS notifications.'
          : lang === 'my'
          ? 'Browser Notification API မရရှိနိုင်ပါ။'
          : 'Notification API unavailable.',
      });
      return;
    }

    if (getNotificationPermissionSafe() !== 'granted') {
      await handleRequestPermission();
      return;
    }

    setIsTestSending(true);
    setNotifFeedback(null);
    try {
      const result = await showWebNotification(
        lang === 'my' ? 'ငွေစာရင်း - စမ်းသပ်သတိပေးချက်' : 'NgweSarYin - Test Alert',
        {
          body:
            unreadCount > 0
              ? pickTpl('သင့်ထံတွင် သတိပေးချက် ({0}) ခု ရှိနေပါသည်။', 'You have ({0}) pending alerts in your account.', lang, unreadCount)
              : pick('သင့်ထံတွင် ယခုအချိန်၌ စာရင်း သတိပေးချက် မရှိသေးပါ။', 'You have no pending alerts right now.', lang),
          icon: '/pwa-192x192.png',
          tag: `ngwe-local-test-${Date.now()}`,
        },
      );
      if (pushSubscribed && user && !isGuest) {
        await sendServerTestWebPush(lang).catch(() => {});
      }
      setNotifFeedback(
        result.shown
          ? {
              kind: 'ok',
              text:
                lang === 'my'
                  ? '✅ စမ်းသပ်သတိပေးချက် ပေးပို့ပြီးပါပြီ။'
                  : '✅ Test alert delivered.',
            }
          : {
              kind: 'err',
              text:
                lang === 'my'
                  ? `⚠️ စမ်းသပ်သတိပေးချက် မပို့နိုင်ပါ (${result.reason || 'blocked'})`
                  : `⚠️ Could not deliver test alert (${result.reason || 'blocked'})`,
            },
      );
    } finally {
      setIsTestSending(false);
    }
  };

  // [v7.6.06] One expiry-reminder row — mirrors the generic card
  // below (same severity colours, same View + mark-as-read
  // actions) but grouped under its band heading. Read-only v1:
  // deliberately NO dismiss button here; tapping View
  // navigates to the record via the existing navigation paths.

  // Tap row or action button: mark read + navigate where present.
  const activateNotification = (notif: NotificationItem) => {
    if (notif.versionNotif) {
      onMarkAsRead(notif.id);
      safeRemoveItem('ngwe_version_notif');
      onClearVersionNotif?.();
      if (onOpenVersionHistory) onOpenVersionHistory();
      else onClose();
      return;
    }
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
    if (notif.actionTab) {
      onNavigateTab(notif.actionTab);
      onClose();
    }
  };

  const dismissOne = (notif: NotificationItem) => {
    if (notif.versionNotif) {
      onMarkAsRead(notif.id);
      safeRemoveItem('ngwe_version_notif');
      onClearVersionNotif?.();
      return;
    }
    dismissNotification(notif.id);
  };

  // Dismiss (X) + snooze 1 day / 1 week, on every row.
  const renderDismissSnooze = (notif: NotificationItem) => (
    <>
      <button
        type="button"
        onClick={(e) => { e.stopPropagation(); snoozeNotification(notif.id, 1); }}
        className="px-2 py-1.5 rounded-xl border border-slate-300 bg-white text-slate-500 hover:bg-slate-100 text-[11px] font-bold transition-colors cursor-pointer min-h-[36px]"
        title={pick('၁ ရက် ရွှေ့မည်', 'Snooze 1 day', lang)}
      >
        {pick('၁ရက်', '1d', lang)}
      </button>
      <button
        type="button"
        onClick={(e) => { e.stopPropagation(); snoozeNotification(notif.id, 7); }}
        className="px-2 py-1.5 rounded-xl border border-slate-300 bg-white text-slate-500 hover:bg-slate-100 text-[11px] font-bold transition-colors cursor-pointer min-h-[36px]"
        title={pick('၁ ပတ် ရွှေ့မည်', 'Snooze 1 week', lang)}
      >
        {pick('၁ပတ်', '1w', lang)}
      </button>
      {!(notif.type === 'shop' && notif.shopName) && (
        <button
          type="button"
          onClick={(e) => { e.stopPropagation(); dismissOne(notif); }}
          className="p-2.5 rounded-xl border border-slate-300 bg-white text-slate-500 hover:text-rose-700 hover:bg-rose-50 text-xs font-bold transition-colors cursor-pointer min-w-[36px] min-h-[36px] flex items-center justify-center"
          title={pick('ပိတ်မည် — ထပ်မပြတော့ပါ', 'Dismiss — do not show again', lang)}
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </>
  );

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
        onClick={() => activateNotification(notif)}
        className={`p-3.5 sm:p-4 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer ${bgColor} ${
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
                  ? (pick('အတိအကျ: ', 'Exact: ', lang)) + notif.exactAmount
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
              onClick={(e) => { e.stopPropagation(); activateNotification(notif); }}
              className="px-3 py-1.5 text-xs font-bold text-white bg-violet-600 hover:bg-violet-700 rounded-xl transition-all cursor-pointer flex items-center gap-1 shadow-2xs"
            >
              <span>{notif.actionText || (pick('ကြည့်မည်', 'View', lang))}</span>
              <ChevronRight className="w-3.5 h-3.5 text-white" />
            </button>
          )}
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); onMarkAsRead(notif.id); }}
            className={`p-2.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer min-w-[36px] min-h-[36px] flex items-center justify-center ${
              isRead
                ? 'bg-slate-100 text-slate-400 border-slate-200 hover:bg-slate-200'
                : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-100'
            }`}
            title={isRead ? (pick('ဖတ်ပြီးပါပြီ', 'Read', lang)) : (pick('ဖတ်ပြီးကြောင်း မှတ်မည်', 'Mark as read', lang))}
          >
            <CheckCircle2 className={`w-4 h-4 ${isRead ? 'text-emerald-500' : 'text-slate-400'}`} />
          </button>
          {renderDismissSnooze(notif)}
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
        onClick={() => activateNotification(notif)}
        className={`p-3.5 sm:p-4 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer ${bgColor} ${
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
                  ? (pick('အတိအကျ: ', 'Exact: ', lang)) + notif.exactAmount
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
              onClick={(e) => { e.stopPropagation(); activateNotification(notif); }}
              className="px-3 py-1.5 text-xs font-bold text-white bg-violet-600 hover:bg-violet-700 rounded-xl transition-all cursor-pointer flex items-center gap-1 shadow-2xs"
            >
              <span>{notif.actionText || (pick('ကြည့်မည်', 'View', lang))}</span>
              <ChevronRight className="w-3.5 h-3.5 text-white" />
            </button>
          )}
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); onMarkAsRead(notif.id); }}
            className={`p-2.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer min-w-[36px] min-h-[36px] flex items-center justify-center ${
              isRead
                ? 'bg-slate-100 text-slate-400 border-slate-200 hover:bg-slate-200'
                : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-100'
            }`}
            title={isRead ? (pick('ဖတ်ပြီးပါပြီ', 'Read', lang)) : (pick('ဖတ်ပြီးကြောင်း မှတ်မည်', 'Mark as read', lang))}
          >
            <CheckCircle2 className={`w-4 h-4 ${isRead ? 'text-emerald-500' : 'text-slate-400'}`} />
          </button>
          {renderDismissSnooze(notif)}
        </div>
      </div>
    );
  };

  return (
    <div data-no-swipe role="dialog" aria-modal="true" onTouchStart={(e) => e.stopPropagation()} onTouchEnd={(e) => e.stopPropagation()} className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-slate-900/60 backdrop-blur-xs animate-fadeIn overscroll-none touch-none">
      <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90dvh]">
        {/* Top Header */}
        <div className="px-3 py-3 bg-gradient-to-r from-violet-700 via-violet-800 to-violet-900 text-white flex items-center justify-between shrink-0">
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
                  <span>{pick('အသိပေးချက်များ', 'Notifications & Alerts', lang)}</span>
                  {unreadCount > 0 && (
                    <span className="px-1.5 py-0.5 text-xs font-black bg-rose-700 text-white rounded-full shadow-xs shrink-0">
                      {unreadCount} {pick('ခု မဖတ်ရသေး', 'Unread', lang)}
                    </span>
                  )}
                </h3>
                {/* [v7.6.64] Heading explanation behind an info icon. */}
                <HeadingInfoButton info={notificationsInfo} lang={lang} tone="dark" />
              </div>
              {notificationsInfo.open && (
              <p className="text-xs text-emerald-100/90 font-medium">
                {pick('အကြွေး ရက်လွန်၊ ဘတ်ဂျက် လွန်နှင့် ယာဉ်ထိန်းသိမ်းမှု သတိပေးချက်များ', 'Debts, Budget Limits, and Maintenance Alerts', lang)}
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
                ? pick('Browser Push Notification စနစ် ဖွင့်ထားပါသည်', 'Browser Notifications Enabled', lang)
                : pick('စက်တွင်း Push Notification သတိပေးချက်များ ရယူလိုပါက ဖွင့်ပါ', 'Enable Browser Notifications for timely alerts', lang)}
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {browserPermission !== 'granted' ? (
              <button
                type="button"
                onClick={handleRequestPermission}
                className="px-2.5 py-1 text-xs font-bold text-amber-900 bg-amber-200 hover:bg-amber-300 rounded-lg transition-colors cursor-pointer shadow-2xs"
              >
                {pick('ဖွင့်မည်', 'Enable', lang)}
              </button>
            ) : (
              <button
                type="button"
                onClick={handleTestBrowserNotification}
                disabled={isTestSending || !inAppAlertsOn}
                className="px-2.5 py-1 text-xs font-bold text-emerald-800 bg-emerald-100 hover:bg-emerald-200 rounded-lg transition-colors cursor-pointer flex items-center gap-1 disabled:opacity-50"
              >
                <Sparkles className="w-3 h-3 text-emerald-600" />
                <span>{pick('စမ်းသပ်မည်', 'Test Alert', lang)}</span>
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
              {pick('App အတွင်း သတိပေးချက်များ', 'In-app alerts', lang)}
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={inAppAlertsOn}
              onClick={() => toggleInAppAlerts(!inAppAlertsOn)}
              className={`relative w-11 h-6 rounded-full transition-colors cursor-pointer shrink-0 ${inAppAlertsOn ? 'bg-violet-600' : 'bg-slate-300'}`}
            >
              <span className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-all ${inAppAlertsOn ? 'left-[22px]' : 'left-0.5'}`} />
            </button>
          </div>
          {/* Per-type on/off: disabled types hidden here + badge. */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-bold text-slate-500">
              {pick('အမျိုးအစား', 'Types', lang)}:
            </span>
            {([
              ['debt', 'အကြွေး', 'Debts'],
              ['budget', 'ဘတ်ဂျက်', 'Budgets'],
              ['vehicle', 'ယာဉ်', 'Vehicles'],
              ['recurring', 'ပုံမှန်', 'Recurring'],
              ['system', 'ကြေညာချက်', 'Announcements'],
              ['shop', 'ဆိုင်', 'Shops'],
              ['expiry', 'သက်တမ်းကုန်', 'Expiring'],
              ['anomaly', 'အသုံးများ', 'High Spending'],
            ] as [NotificationType, string, string][]).map(([type, my, en]) => {
              const on = notifVisibility.typePrefs[type] !== false;
              return (
                <button
                  key={type}
                  type="button"
                  role="switch"
                  aria-checked={on}
                  onClick={() => writeNotificationTypePref(type, !on)}
                  className={`px-2 py-1 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer ${
                    on
                      ? 'bg-violet-600 text-white border-violet-600'
                      : 'bg-white text-slate-400 border-slate-200 line-through'
                  }`}
                >
                  {pick(my, en, lang)}
                </button>
              );
            })}
          </div>
          {webPushSupported && pushConfigured && user && !isGuest ? (
            <div className="flex items-center justify-between gap-2 bg-emerald-50/70 border border-emerald-200 rounded-xl px-3 py-2">
              <div className="min-w-0">
                <p className="text-xs font-bold text-emerald-950">
                  {pushSubscribed
                    ? (lang === 'my' ? '🟢 App ပိတ်ထားချိန် Push ဖွင့်ထားသည်' : '🟢 Background Push Active')
                    : (lang === 'my' ? '📲 App ပိတ်ထားချိန် Push ဖွင့်မည်' : '📲 Enable Closed-App Push Alerts')}
                </p>
                <p className="text-[11px] text-emerald-800/80 leading-snug">
                  {lang === 'my'
                    ? 'ညစဉ် Reminder နှင့် အရေးကြီးအကြွေး/သက်တမ်းကုန် Alert များကို App ပိတ်ထားချိန်တွင်ပါ ပို့ပေးပါမည်။'
                    : 'Receive daily reminders & urgent expiry alerts even when the app is closed.'}
                </p>
              </div>
              <button
                type="button"
                disabled={pushBusy || !inAppAlertsOn}
                onClick={handleToggleBackgroundPush}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 cursor-pointer disabled:opacity-50 ${
                  pushSubscribed
                    ? 'bg-white border border-violet-300 text-violet-800 hover:bg-violet-100'
                    : 'bg-violet-600 text-white hover:bg-violet-700'
                }`}
              >
                {pushBusy
                  ? '...'
                  : pushSubscribed
                  ? (lang === 'my' ? 'ပိတ်မည်' : 'Turn off')
                  : (lang === 'my' ? 'ဖွင့်မည်' : 'Enable Push')}
              </button>
            </div>
          ) : (
            <p className="text-[11px] text-slate-500 leading-relaxed">
              {iosNonStandalone
                ? lang === 'my'
                  ? '📱 iPhone/iPad တွင် App ပိတ်ထားချိန် Push ရရှိရန် Safari → Share → "Add to Home Screen" ပြုလုပ်ပြီး App မှ ဖွင့်ပါ။'
                  : '📱 On iPhone/iPad, tap Share → "Add to Home Screen" in Safari and open the installed app to enable closed-app push.'
                : pick('App ပိတ်ထားချိန်မှာ push သတိပေးချက် မရသေးပါ — အဲဒါက server နဲ့ VAPID key လိုအပ်လို့ ဖြစ်ပြီး၊ ဒီ version မှာ မပါသေးပါ။ App ဖွင့်ထားချိန်မှာပဲ သတိပေးချက် ရပါမယ်။', 'Push alerts while the app is closed are not in this version — they need a server and a VAPID key. Alerts work only while the app is open.', lang)}
            </p>
          )}
          {notifFeedback && (
            <p
              className={`text-[11px] font-medium px-2.5 py-1.5 rounded-lg border ${
                notifFeedback.kind === 'ok'
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                  : notifFeedback.kind === 'err'
                  ? 'bg-rose-50 text-rose-800 border-rose-200'
                  : 'bg-sky-50 text-sky-800 border-sky-200'
              }`}
            >
              {notifFeedback.text}
            </p>
          )}
          <button
            type="button"
            onClick={handleTestBrowserNotification}
            disabled={isTestSending || !inAppAlertsOn}
            className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-slate-700 font-bold text-xs cursor-pointer disabled:opacity-50"
          >
            {pick('စမ်းသပ်မည်', 'Send a test alert (browser notification)', lang)}
          </button>
          {!inAppAlertsOn && (
            <p className="text-[11px] text-slate-500 leading-relaxed">
              {pick('App အတွင်း သတိပေးချက်များ ပိတ်ထားပါသည် — ဖွင့်မှ စမ်းသပ်သတိပေးချက် ပေးပို့နိုင်ပါသည်။', 'In-app alerts are off — turn them on to send a test alert.', lang)}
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
                  ? 'bg-violet-600 text-white shadow-xs'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              {pick('အားလုံး', 'All', lang)} ({shownNotifications.length})
            </button>

            <button
              type="button"
              onClick={() => setFilterTab('debt')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                filterTab === 'debt'
                  ? 'bg-rose-700 text-white shadow-xs'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              💸 {pick('အကြွေးများ', 'Debts', lang)}
            </button>

            <button
              type="button"
              onClick={() => setFilterTab('budget')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                filterTab === 'budget'
                  ? 'bg-amber-700 text-white shadow-xs'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              📊 {pick('ဘတ်ဂျက်', 'Budgets', lang)}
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
              🚗 {pick('ယာဉ်စနစ်', 'Vehicles', lang)}
            </button>


            {hasBroadcastItems && (
              <button
                type="button"
                onClick={() => setFilterTab('system')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                  filterTab === 'system'
                    ? 'bg-violet-600 text-white shadow-xs'
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                }`}
              >
                📢 {lang === 'my' ? 'ကြေညာချက်' : 'Announcements'}
              </button>
            )}

            {hasShopNotifications && (
              <button
                type="button"
                onClick={() => setFilterTab('shop')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                  filterTab === 'shop'
                    ? 'bg-violet-600 text-white shadow-xs'
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                }`}
              >
                🏬 {pick('ဆိုင်များ', 'Shops', lang)}
              </button>
            )}

            {hasExpiryNotifications && (
              <button
                type="button"
                onClick={() => setFilterTab('expiry')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                  filterTab === 'expiry'
                    ? 'bg-rose-700 text-white shadow-xs'
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                }`}
              >
                ⏰ {pick('သက်တမ်းကုန်', 'Expiring', lang)} ({expiryTotalCount})
              </button>
            )}

            {hasAnomalyNotifications && (
              <button
                type="button"
                onClick={() => setFilterTab('anomaly')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                  filterTab === 'anomaly'
                    ? 'bg-amber-700 text-white shadow-xs'
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                }`}
              >
                ⚠️ {pick('အသုံးများခြင်း', 'High Spending', lang)} ({anomalyTotalCount})
              </button>
            )}
          </div>

          {unreadCount > 0 && (
            <button
              type="button"
              onClick={onMarkAllAsRead}
              className="px-2.5 py-1 text-xs font-bold text-slate-600 hover:text-emerald-700 hover:bg-emerald-50 rounded-lg transition-colors cursor-pointer flex items-center gap-1 shrink-0"
              title={pick('အားလုံး ဖတ်ပြီးကြောင်း မှတ်သားမည်', 'Mark all as read', lang)}
            >
              <CheckCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span className="hidden sm:inline">{pick('အားလုံးဖတ်ပြီး', 'Mark All Read', lang)}</span>
            </button>
          )}
        </div>

        {/* Notification List Container */}
        <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden p-3.5 space-y-2.5 overscroll-contain touch-pan-y [-webkit-overflow-scrolling:touch]">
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
                    {pick('သက်တမ်းကုန်ရက် / အကြွေးပေးရမည့်ရက် အသိပေးချက်များ', 'Expiry & Due-Date Reminders', lang)}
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
                      {pick('သက်တမ်းလွန်ပြီး', 'Overdue', lang)} ({expiryOverdueItems.length})
                    </p>
                    <div className="space-y-3 mt-2">{expiryOverdueItems.map(renderExpiryRow)}</div>
                  </div>
                )}
                {expirySoonItems.length > 0 && (
                  <div>
                    <p className="text-xs font-black text-amber-800 flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-amber-500 inline-block" />
                      {pick('မကြာမီ ကုန်ဆုံးမည်', 'Expiring soon', lang)} ({expirySoonItems.length})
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
                    {pick('ပုံမှန်ထက် အသုံးများခြင်း သတိပေးချက်များ', 'Unusually High Spending Alerts', lang)}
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
                {pick('၂ ဆ တိတိကနေ စပြီး သတိပေးသည် — ပုံမှန်အပတ်စဉ် ပျမ်းမျှထက် ၂ ဆ၊ ၃ ဆ၊ ၄ ဆ ဖြစ်လျှင်လည်း သတိပေးသည်။', 'Alerts start at exactly twice the usual weekly average and continue above it — 2×, 3×, 4× all alert.', lang)}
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
                {pick('သတိပေးချက် မရှိသေးပါ', 'No notifications right now', lang)}
              </p>
              <p className="text-xs text-slate-500 max-w-xs mt-1">
                {pick('အကြွေး ရက်လွန်ခြင်း၊ ဘတ်ဂျက် ကန့်သတ်ချက် ပြည့်ခြင်းများ ရှိပါက ဤနေရာတွင် ပေါ်လာမည်ဖြစ်ပါသည်။', 'Overdue debts, budget threshold warnings, and vehicle maintenance alerts will appear here.', lang)}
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
                  onClick={() => activateNotification(notif)}
                  className={`p-3.5 sm:p-4 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer ${bgColor} ${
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
                        <div className="w-9 h-9 rounded-xl bg-violet-100 text-violet-700 flex items-center justify-center font-bold">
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
                            ? (pick('အတိအကျ: ', 'Exact: ', lang)) + notif.exactAmount
                            : undefined
                        }
                      >
                        {notif.message}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-2 shrink-0 border-t sm:border-t-0 pt-2 sm:pt-0 border-slate-200/60">
                    {(notif.actionTab || notif.versionNotif) && (
                      <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); activateNotification(notif); }}
                        className="px-3 py-1.5 text-xs font-bold text-white bg-violet-600 hover:bg-violet-700 rounded-xl transition-all cursor-pointer flex items-center gap-1 shadow-2xs"
                      >
                        <span>{notif.actionText || (pick('ကြည့်မည်', 'View', lang))}</span>
                        <ChevronRight className="w-3.5 h-3.5 text-white" />
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); onMarkAsRead(notif.id); }}
                      className={`p-2.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer min-w-[36px] min-h-[36px] flex items-center justify-center ${
                        isRead
                          ? 'bg-slate-100 text-slate-400 border-slate-200 hover:bg-slate-200'
                          : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-100'
                      }`}
                      title={isRead ? (pick('ဖတ်ပြီးပါပြီ', 'Read', lang)) : (pick('ဖတ်ပြီးကြောင်း မှတ်မည်', 'Mark as read', lang))}
                    >
                      <CheckCircle2 className={`w-4 h-4 ${isRead ? 'text-emerald-500' : 'text-slate-400'}`} />
                    </button>

                    {/* [v7.5.91 D3] Dismiss a shop reminder — "Not now":
                        the reminder is removed AND the name is recorded
                        so future saves do NOT re-prompt. Unlike mark-as-
                        read (which only dims), this really clears it.
                        The shop stays findable via the needs-details
                        filter in the Shops tab. */}
                    {renderDismissSnooze(notif)}
                    {notif.type === 'shop' && notif.shopName && (
                      <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); dismissShopDetailReminder(notif.shopName!); }}
                        className="p-2.5 rounded-xl border border-slate-300 bg-white text-slate-500 hover:text-rose-700 hover:bg-rose-50 text-xs font-bold transition-colors cursor-pointer min-w-[36px] min-h-[36px] flex items-center justify-center gap-1"
                        title={pick('လောလောဆယ် မဖြည့်သေးပါ — ထပ်မမေးတော့ပါ', 'Not now — do not ask again', lang)}
                      >
                        <X className="w-4 h-4" />
                        <span className="hidden sm:inline">{pick('မဖြည့်သေးပါ', 'Not now', lang)}</span>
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
            {pick('စုစုပေါင်း သတိပေးချက်:', 'Total Notifications:', lang)}{' '}
            <strong className="text-slate-800">{shownNotifications.length}</strong>
          </span>

          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-xl transition-colors cursor-pointer"
          >
            {pick('ပိတ်မည်', 'Close', lang)}
          </button>
        </div>
      </div>
    </div>
  );
};

export default NotificationModal;
