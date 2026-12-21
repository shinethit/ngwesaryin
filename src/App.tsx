import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { safeGetItem, safeSetItem, safeRemoveItem, readActiveScope, removeScopedRawItem, STORAGE_SCOPE_CHANGED_EVENT } from './utils/storage';
import { repairTransactionAmount } from './utils/txAmountGuard';
import { usePgCloud } from './lib/postgresSyncBridge';
import { isPostgresEngine } from './lib/dbEngine';
import { apiHeartbeat } from './lib/postgresApiClient';
import { normalizeDebtRecord } from './utils/debtNormalize';
import { buildDemoData, isDemoId, stripDemo } from './utils/demoData';
import { versionText } from './utils/versionText';
import { fmtCount } from './utils/myanmarDigits';
import { GuestMigrationModal } from './components/GuestMigrationModal';
import { JournalView } from './components/JournalView';
import { EMPTY_PLAN_META, buildNextPlanOccurrence, buildPlanText, convertPlanToJournalText, deleteTagInText, duePlanReminders, isPlanEntry, parsePlan, planIsDone, renameTagInText, toggleBookmarkInText, togglePlanDoneText, togglePlanSubtaskText, withPlanAnchor, type JournalSectionId, type PlanMeta, type PlanSubtask } from './utils/journalInsights';
import { loadJournalPin } from './utils/journalPin';
import { isUserDocWritePending } from './lib/userDocSync';
import { JournalEditorModal } from './components/JournalEditorModal';
import { useJournal, type JournalNoticeKind } from './hooks/useJournal';
import {
  formatJournalDateLabel,
  journalBackupNotice,
  decideJournalEnabledSnapshot,
  loadJournalEnabled,
  loadJournalEnabledAt,
  saveJournalEnabled,
  saveJournalEnabledAt,
  shouldProceedAfterIncompleteBackup,
} from './utils/journal';
import { PendingDeletionModal } from './components/PendingDeletionModal';
import { EmailVerificationBanner } from './components/EmailVerificationBanner';
import {
  inspectGuestMigrationData,
  mergeGuestSnapshotIntoAccount,
  clearGuestMigratedData,
  dismissGuestMigrationForUid,
  migrateGuestSavingsToUid,
  type GuestMigrationSummary,
} from './utils/guestMigration';
import {
  INITIAL_BUDGETS,
  INITIAL_CATEGORIES,
  INITIAL_WALLETS,
  DEFAULT_PLAN_LIMITS,
} from './data/initialData';
import {
  BudgetConfig,
  Category,
  Debt,
  Repayment,
  PlanType,
  Transaction,
  TransactionItem,
  TransactionType,
  UNBUDGETED_CATEGORY_ID,
  getBudgetCategoryIds,
  Wallet,
  WalletPermissions,
  ShopContact,
  PublicShop,
  DataScope,
  Vehicle,
  FuelLog,
  VehicleMaintenance,
  TirePressureLog,
  VehicleLinkData,
  type JournalEntry,
} from './types';
import { DEFAULT_WALLET_PERMISSIONS, getCollaboratorPermissions } from './utils/permissions';
import {
  setAmountDisplayMode,
  setSmartNumeralStyle,
  setSmartUnitMode,
  type AmountDisplayMode,
  type SmartNumeralStyle,
  type SmartUnitMode,
} from './utils/formatters';
import { applyAppUpdate, applyUpdateFallback, updateAlreadyAttempted } from './lib/applyAppUpdate';
import { UpdateDialog, WhatsNewDialog, UpdateMascot, UpdateProgressBar, type UpdatePhase, type UpdateFailReason } from './components/UpdateDialog';
import { isReconcileTransaction } from './utils/financialHealth';
import { decideBackAction, shouldRearmSentinel } from './utils/backNavigation';
import { validateImportPayload } from './utils/backupImportValidation';
import { buildFullBackupPayload } from './utils/dataSafety'; // [v7.7.76 AM-04] one full-backup builder for JSON, encrypted and pre-delete backups // [v7.6.73] Reconcile lines are visible but never counted in the budget badge/modal math; S-32 changes identically so badge and modal agree.
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { LayoutSlotsProvider } from './components/layout/LayoutSlots';
import { RightRail } from './components/layout/RightRail';
import { useIsDesktopUp } from './hooks/useMediaQuery';
import { centreCapForTab } from './lib/layoutBand';
import { Dashboard } from './components/Dashboard';
import type { WalletToPotInput } from './components/WalletsView';
import { TransactionDetailModal } from './components/TransactionDetailModal';
import { AdBanner } from './components/AdBanner';
import { HeadingInfoButton, useHeadingInfo } from './components/HeadingInfo';
import { loadShopDetailReminders, shopReminderId, useShopDetailReminders, addShopDetailReminder, dismissShopDetailReminder, loadShopDetailDismissedKeys, dispatchOpenShopsNeedsDetails, isShopNameNeedingDetails } from './utils/shopDetailsReminders';
import { ShopDetailsPromptModal } from './components/ShopDetailsPromptModal';
// [v7.5.82] Shop menu auto-update prompt (shopping-list entries).
import { ShopMenuUpdatePromptModal } from './components/ShopMenuUpdatePromptModal';
// [v7.6.44] ONE combined "refresh all menus" prompt.
import { GlobalMenuUpdatePromptModal } from './components/GlobalMenuUpdatePromptModal';
import { buildVehicleMenuCandidate } from './utils/shopMenuUpdate';
import { useShopMenuPrompts } from './hooks/useShopMenuPrompts';
import { collectSharedUnits, missingSharedUnits, publishSharedUnits } from './utils/sharedUnits';
import { LoginScreen } from './components/LoginScreen';
import { FortuneLogo, LogoStyle } from './components/FortuneLogo';
import { ClayFloatingCoinButton } from './components/ClayIllustrations';
import { JadeNavIcon } from './components/icons/JadeReserveIcons';
import { PlayfulBottomNav } from './components/motion/PlayfulBottomNav';
import { Search, Cloud, KeyRound, Trash2, Download, Upload, Menu, Shield } from 'lucide-react';
import { DesktopNavRail } from './components/DesktopNavRail';
import { GuestSummaryCard } from './components/GuestSummaryCard';
import { usePreferences } from './context/PreferencesContext';
import { evaluateAchievements } from './features/achievements/badges';
import { SubCategory, PinLockSettings } from './types';
import { useAuth, parseExpiryTime } from './context/AuthContext';
import { doc, collection, onSnapshot, writeBatch, query } from 'firebase/firestore';
import { db, cleanForFirestore, handleFirestoreError, OperationType, isQuotaExhausted, pauseNetworkDueToQuota, safeSetDoc, safeDeleteDoc } from './lib/firebase';
import { syncQueue } from './lib/syncQueue';
import { recordSyncOperationStart, finishSyncOperation } from './lib/syncOperationLogger';
import { PinLockScreen } from './components/PinLockScreen';
import { Toast, type ToastType } from './components/Toast';
import { AdminBroadcastBanner } from './components/AdminBroadcastBanner';
import { PWAInstallPrompt } from './components/PWAInstallPrompt';
import { QuotaExceededNotificationBanner } from './components/QuotaExceededNotificationBanner';
import { ConflictBanner } from './components/ConflictBanner';
import { CURRENT_APP_VERSION, CURRENT_BUILD_NUMBER, LATEST_VERSION_ENTRY } from './data/versionMeta';
import { trackVisitorSession } from './lib/analyticsService';
import { syncWalletsWithTransactions, isWalletMatch, repairOrphanedTransactions, isTransferTransaction, buildWalletMap } from './utils/walletBalance';
import { getSingleSelectedWalletId, pruneStaleWalletIds } from './utils/walletSelectionLabel';
import { pickedWalletsOrNull, scopeBudgetsToPick, scopeByWalletId } from './utils/walletScope';
import { convertToMMK } from './utils/currency';
import { getMaintenanceAlerts } from './utils/vehicleAnalytics';
import { getExpiryReminders } from './utils/expiryReminders';
import { getInsuranceReminders } from './utils/vehicleInsurance';
import type { CsvImportRow } from './utils/csvImport';
import { recordExportHistory } from './utils/exportHistory';
// [v7.6.08] Anomaly alerts — same helper and ids as NotificationModal.
import { getAnomalyAlerts } from './utils/anomalyAlerts';
// [v7.6.89] Wallet-side send-to-pot: the shared pot-transfer
// builder + the one stored pots list, so the wallet path writes
// exactly what SavingsPots writes (same key, same cloud field).
import {
  SAVINGS_POTS_CHANGED_EVENT,
  SAVINGS_POTS_CLOUD_FIELD,
  SAVINGS_POTS_STORAGE_KEY,
  buildPotTransferTransaction,
  loadLocalSavingsPots,
  sanitizeSavingsPots,
  newSavingsPotContributionId,
  withPotContribution,
} from './utils/savingsPots';
// [v7.6.101] Queued root-document writes (savings pots sync fix).
import { writeUserDocFields } from './lib/userDocSync';
import { decideGlobalWalletPickSnapshot } from './utils/userDocSync';
// [v7.6.64 repair] The bell badge reads the same in-app-alerts
// preference as NotificationModal's toggle (shared helper).
import { IN_APP_ALERTS_CHANGED_EVENT, readInAppAlertsEnabled } from './utils/inAppAlerts';
import { pruneReadNotificationIds } from './utils/notificationReadState';
import { NOTIF_PREFS_CHANGED_EVENT, isNotificationVisible, readNotificationVisibility } from './utils/notificationPrefs';
import { getPremiumDaysLeft, resolvePremiumExpiryIso } from './utils/premiumExpiry';
import {
  DAILY_REMINDER_CHANGED_EVENT,
  evaluateDailyReminderSchedule,
  readDailyReminderConfig,
  readLastDailyReminderDate,
  writeLastDailyReminderDate,
} from './utils/dailyReminderConfig';
import { getNotificationPermissionSafe, isNotificationApiSupported, showWebNotification } from './utils/webNotifications';
import { syncExistingPushScheduleIfSubscribed } from './lib/pushSubscriptionService';
import { useActiveSystemMessages } from './lib/adminBroadcastService';
// [v7.6.07] Split-aware budget badge math (same as NotificationModal).
import { getSplitAttribution, splitAmountMatching } from './utils/transactionSplits';
// [v7.6.15] Fuel-log join for the Records rows + search-hit detail view.
import { findFuelLogForTransaction, findMaintenanceLogForTransaction } from './utils/fuelRowLine';
import { getLocalDateString } from './utils/dateUtils';
import { applyVehicleCategoryAlias, findVehicleDuplicateCategoryIds, mergeAndCleanCategories, VEHICLE_ALIAS_STORAGE_KEY } from './utils/categoryCleanUp';
import {
  syncSharedWalletToCloud,
  deleteSharedWalletDoc,
  deleteUserWalletFromCloud,
  subscribeIncomingSharedWallets,
  subscribeSharedWalletTransactions,
  subscribeSharedWalletDebts,
  saveSharedWalletTransaction,
  deleteSharedWalletTransaction,
  leaveSharedWallet,
  getSharedWalletDocId,
  // [v7.5.56] Provided by the shared-wallet service worker.
  acceptSharedWalletInvite,
  declineSharedWalletInvite,
  backfillMyRefs,
} from './lib/sharedWalletService';
import { subscribeMyRefs } from './lib/sharedWalletRefs';
import { areArraysEqual } from './utils/syncGuards';
import { mergeById, mergeByKey } from './utils/mergeById';
import { usePersistedState } from './hooks/usePersistedState';
import { hashPin, generateSalt, isHashedPinFormat } from './utils/pinHash';
import { lazyWithRetry } from './utils/lazyWithRetry';
// [v6.8-i18n] Centralized translations
import { t, type Lang, isLang, detectDeviceLocale, writeLangMode } from './utils/i18n';
import { LanguagePickerModal } from './components/LanguagePickerModal';
import { FirstVisitLanguageNotice } from './components/settings/FirstVisitLanguageNotice';
import type { SettingsTabId } from './components/SettingsView';
import { ConfirmDialog } from './components/ConfirmDialog';
import { bootstrapExchangeRates } from './lib/exchangeRates';
import { useVehicleHandlers } from './hooks/useVehicleHandlers';
import { useDataHandlers } from './hooks/useDataHandlers';
import { useWalletHandlers } from './hooks/useWalletHandlers';
import { useDebtHandlers } from './hooks/useDebtHandlers';
import { useTransactionHandlers } from './hooks/useTransactionHandlers';
import { useSyncOperations } from './hooks/useSyncOperations';
import { useCloudListeners } from './hooks/useCloudListeners';
import {
  markTxDeleted,
  unmarkTxDeleted,
  isTxDeleted,
  markWalletDeleted,
  unmarkWalletDeleted,
  isWalletDeleted,
} from './utils/deletedMarkers';
import { pick, pickTpl, ensureLocaleTablesLoaded, subscribeLocaleTablesReady } from './utils/i18nText';
import { alternateHostUrl, shouldShowOfflineBanner } from './utils/hostReachability';
import { parseShortcutAction } from './utils/wiseflowBatch2';
import { setBugReportScreen } from './lib/bugReport';

// Lazy loaded heavy/secondary components
const AdminPanel = lazyWithRetry(() => import('./components/AdminPanel').then(m => ({ default: m.AdminPanel })));
const TransactionsView = lazyWithRetry(() => import('./components/TransactionsView').then(m => ({ default: m.TransactionsView })));
const DebtsView = lazyWithRetry(() => import('./components/DebtsView').then(m => ({ default: m.DebtsView })));
const WalletsView = lazyWithRetry(() => import('./components/WalletsView').then(m => ({ default: m.WalletsView })));
const CategoriesView = lazyWithRetry(() => import('./components/CategoriesView').then(m => ({ default: m.CategoriesView })));
const AnalyticsView = lazyWithRetry(() => import('./components/AnalyticsView').then(m => ({ default: m.AnalyticsView })));
// [v7.6.09] Savings pots render below the guest lock card too (the
// lock branch below) — pots are tracking-only and open to everyone.
const SavingsPots = lazyWithRetry(() => import('./components/SavingsPots').then(m => ({ default: m.SavingsPots })));
const DataManagementView = lazyWithRetry(() => import('./components/DataManagementView').then(m => ({ default: m.DataManagementView })));
const FeedbackView = lazyWithRetry(() => import('./components/FeedbackView').then(m => ({ default: m.FeedbackView })));
const SettingsView = lazyWithRetry(() => import('./components/SettingsView').then(m => ({ default: m.SettingsView })));
const PrivacyModal = lazyWithRetry(() => import('./components/PrivacyModal').then(m => ({ default: m.PrivacyModal })));
const UserGuideModal = lazyWithRetry(() => import('./components/UserGuideModal').then(m => ({ default: m.UserGuideModal })));
const PremiumModal = lazyWithRetry(() => import('./components/PremiumModal').then(m => ({ default: m.PremiumModal })));
const ShareAppModal = lazyWithRetry(() => import('./components/ShareAppModal').then(m => ({ default: m.ShareAppModal })));
const ShopsView = lazyWithRetry(() => import('./components/ShopsView').then(m => ({ default: m.ShopsView })));
const VehiclesView = lazyWithRetry(() => import('./components/vehicles/VehiclesView').then(m => ({ default: m.VehiclesView })));
const VersionHistoryModal = lazyWithRetry(() => import('./components/VersionHistoryModal').then(m => ({ default: m.VersionHistoryModal })));
const TransactionModal = lazyWithRetry(() => import('./components/TransactionModal').then(m => ({ default: m.TransactionModal })));
const DebtModal = lazyWithRetry(() => import('./components/DebtModal').then(m => ({ default: m.DebtModal })));
const RepaymentModal = lazyWithRetry(() => import('./components/RepaymentModal').then(m => ({ default: m.RepaymentModal })));
const GlobalSearchModal = lazyWithRetry(() => import('./components/GlobalSearchModal').then(m => ({ default: m.GlobalSearchModal })));
const AccountModal = lazyWithRetry(() => import('./components/AccountModal').then(m => ({ default: m.AccountModal })));
const NotificationModal = lazyWithRetry(() => import('./components/NotificationModal').then(m => ({ default: m.NotificationModal })));
const ReconcileBalanceModal = lazyWithRetry(() => import('./components/ReconcileBalanceModal').then(m => ({ default: m.ReconcileBalanceModal })));
const PinSetupModal = lazyWithRetry(() => import('./components/PinSetupModal').then(m => ({ default: m.PinSetupModal })));
const DatabaseSyncTrackerModal = lazyWithRetry(() => import('./components/DatabaseSyncTrackerModal').then(m => ({ default: m.DatabaseSyncTrackerModal })));
const SyncHealthModal = lazyWithRetry(() => import('./components/SyncHealthModal').then(m => ({ default: m.SyncHealthModal })));
const SyncStatusDrawer = lazyWithRetry(() => import('./components/SyncStatusDrawer').then(m => ({ default: m.SyncStatusDrawer })));
const EducationView = lazyWithRetry(() => import('./components/EducationView').then(m => ({ default: m.EducationView })));
const BadgesView = lazyWithRetry(() => import('./components/BadgesView').then(m => ({ default: m.BadgesView })));
const ContextualHelpSheet = lazyWithRetry(() => import('./components/ContextualHelpSheet').then(m => ({ default: m.ContextualHelpSheet })));
const SpotlightTutorialModal = lazyWithRetry(() => import('./components/SpotlightTutorialModal').then(m => ({ default: m.SpotlightTutorialModal })));

// [v6.7e] Local date helper (avoids UTC offset bugs)
const getTodayLocalStr = (): string => {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};

// [v7.7.2 E-07] Import validation lives in utils/backupImportValidation
// (pure, unit-tested): empty payloads and bad rows are rejected.

// 🔧 One-time migration: legacy raw string ('my'/'en') → JSON format
if (typeof window !== 'undefined') {
  try {
    const legacy = localStorage.getItem('ngwe_lang');
    if (legacy === 'my' || legacy === 'en' || legacy === 'zh' || legacy === 'th') {
      localStorage.setItem('ngwe_lang', JSON.stringify(legacy));
      console.log('[migration] ngwe_lang converted to JSON');
    }
  } catch {}
}

// [phase1-fix] Shared helpers for reading PIN settings & lock state per scope
function readPinSettingsFromStorage(): PinLockSettings {
  try {
    const saved = safeGetItem('ngwe_pin');
    if (!saved) {
      return { isEnabled: false, pin: '', pinSalt: '', requireOnStart: false };
    }
    const parsed = JSON.parse(saved);
    return {
      isEnabled: Boolean(parsed.isEnabled),
      pin: typeof parsed.pin === 'string' ? parsed.pin : '',
      pinSalt: typeof parsed.pinSalt === 'string' ? parsed.pinSalt : '',
      requireOnStart: Boolean(parsed.requireOnStart),
    };
  } catch {
    return { isEnabled: false, pin: '', pinSalt: '', requireOnStart: false };
  }
}

function shouldLockWithSettings(settings: PinLockSettings): boolean {
  if (!settings.isEnabled || !settings.requireOnStart || !settings.pin) return false;
  const isLegacyPin = settings.pin.length === 4 && /^\d{4}$/.test(settings.pin);
  const isHashedPin = settings.pin.length === 64 && /^[0-9a-fA-F]+$/.test(settings.pin);
  return isLegacyPin || isHashedPin;
}

export default function App() {
  const {
    user,
    userProfile,
    loading,
    isGuestSession,
    syncDataToCloud,
    clearAllCloudData,
    pullDataFromCloud,
    showLoginModal,
    setShowLoginModal,
    isAdmin,
    addCollaborator,
    removeCollaborator,
    activeWorkspaceId,
    pendingDeletionInfo,
    logout,
  } = useAuth();

  const {
    powerModules,
    syncPowerModulesFromExistingData,
    setActiveTopicHint,
    helpOpen,
    tutorialOpen,
    hasSeenTutorial,
    openTutorial,
    markTutorialSeen,
    defaultStartTab,
    defaultQuickEntryType,
    navLabelMode,
  } = usePreferences();
  const [isPrivacyCurtainActive, setIsPrivacyCurtainActive] = useState(false);
  const backgroundHiddenAtRef = useRef<number | null>(null);

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  // [v7.6.64] Heading explanation behind an info icon (plans page).
  const plansInfo = useHeadingInfo();
  // Presence heartbeat (Phase 4): ping every 60s while the tab is
  // visible, ping on return to visible, stop on sign-out. Fire-and-forget.
  useEffect(() => {
    if (!user?.uid || isGuestSession || !isPostgresEngine()) return;
    const ping = () => {
      if (document.visibilityState === 'visible') void apiHeartbeat().catch(() => {});
    };
    ping();
    const timer = window.setInterval(ping, 60_000);
    const onVisible = () => ping();
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [user?.uid, isGuestSession]);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  useEffect(() => {
    if (user && isAuthModalOpen) {
      setIsAuthModalOpen(false);
    }
  }, [user, isAuthModalOpen]);
  const [isAdminPanelOpen, setIsAdminPanelOpen] = useState(false);
  // Admin console host (dash.ngwesaryin.cc.cd): full-page AdminPanel
  // instead of the consumer app. Normal hosts are unchanged and the
  // ?admin=true modal path keeps working there.
  const isDashHost =
    typeof window !== 'undefined' && window.location.hostname.startsWith('dash.');
  const [isSyncStatusDrawerOpen, setIsSyncStatusDrawerOpen] = useState(false);

  const handleOpenAdminPanel = () => {
    if (isAdmin) {
      setIsAdminPanelOpen(true);
    }
  };

  // URL query trigger for ?admin=true (only opens if verified admin)
  useEffect(() => {
    if (typeof window !== 'undefined' && isAdmin) {
      const params = new URLSearchParams(window.location.search);
      if (params.get('admin') === 'true' || params.get('admin') === '1') {
        setIsAdminPanelOpen(true);
      }
    }
  }, [isAdmin]);

  // Local storage initializers
  const [logoStyle, setLogoStyle] = usePersistedState<LogoStyle>('ngwe_logo_style', 'pixiu');

  const handleSelectLogoStyle = (style: LogoStyle) => {
    setLogoStyle(style);
  };

  // Rely on Account (Not device): Plan is strictly bound to account
  const plan: PlanType = useMemo(() => {
    if (!user) return 'guest';
    if (!userProfile) return 'free';
    if (userProfile.plan === 'premium') {
      if (userProfile.premiumExpiresAt) {
        const expTime = parseExpiryTime(userProfile.premiumExpiresAt);
        if (expTime !== null && expTime < Date.now()) return 'free';
      }
      return 'premium';
    }
    return 'free';
  }, [user, userProfile]);


  // [v7.4.0] lang state stores Lang ('my'|'en'|'th'|'zh').
  // [v7.6.85] G-M7 unwind: zh/th render real translations now — a
  // stored legacy value is validated by isLang below; anything else
  // falls through to 'my' (the default), never to English by accident.
  const initialLocaleDetection = useMemo(() => {
    const res = detectDeviceLocale();
    if ((res.source === 'url' || res.mode === 'auto') && typeof window !== 'undefined' && window.localStorage) {
      try {
        window.localStorage.setItem('ngwe_lang', JSON.stringify(res.lang));
      } catch {
        // ignore quota/private mode errors
      }
      if (res.source === 'url') {
        writeLangMode('manual');
      }
    }
    return res;
  }, []);
  const [langMode, setLangMode] = useState<'auto' | 'manual'>(() => initialLocaleDetection.mode);
  const [langRaw, setLangRaw] = usePersistedState<Lang>('ngwe_lang', initialLocaleDetection.lang);
  const lang: Lang = isLang(langRaw) ? langRaw : 'my';
  const [, setLocaleRevision] = useState(0);

  // Lazy-load the 789KB th/zh translation maps only when a user selects th or zh.
  useEffect(() => {
    const unsub = subscribeLocaleTablesReady(() => setLocaleRevision((n) => n + 1));
    if (lang === 'th' || lang === 'zh') {
      void ensureLocaleTablesLoaded(lang);
    }
    return unsub;
  }, [lang]);

  // [v7.6.85] documentElement.lang for rendering + screen readers:
  // zh maps to zh-CN (Simplified Han variant selection); my/en/th map
  // to themselves.
  useEffect(() => {
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : lang;
  }, [lang]);

  // [v7.5.99] Amount-display preference — the same mechanism as lang:
  // usePersistedState over localStorage (device-global key, see
  // storage.ts), default 'lakh' so the display is unchanged until
  // the user chooses otherwise in Settings (AccountModal).
  const [amountDisplayModeRaw, setAmountDisplayModeRaw] =
    usePersistedState<AmountDisplayMode>('ngwe_amount_display', 'lakh',
      (v): v is AmountDisplayMode => v === 'lakh' || v === 'kyat');
  const amountDisplayMode: AmountDisplayMode =
    amountDisplayModeRaw === 'kyat' ? 'kyat' : 'lakh';

  const handleSetAmountDisplayMode = (next: AmountDisplayMode) => {
    // Formatter first, synchronously: formatLakhs reads the module
    // variable during render, so it must already hold the new mode
    // when the state update below re-renders the tree — no reload.
    setAmountDisplayMode(next);
    setAmountDisplayModeRaw(next);
  };

  // Align the formatter module variable with the persisted value on
  // first mount (e.g. written by another tab before load).
  useEffect(() => {
    setAmountDisplayMode(amountDisplayMode);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [smartUnitModeRaw, setSmartUnitModeRaw] =
    usePersistedState<SmartUnitMode>('ngwe_smart_units', 'off',
      (v): v is SmartUnitMode => v === 'off' || v === 'decimal' || v === 'split');
  const smartUnitMode: SmartUnitMode =
    smartUnitModeRaw === 'decimal' || smartUnitModeRaw === 'split' ? smartUnitModeRaw : 'off';

  const [smartNumeralStyleRaw, setSmartNumeralStyleRaw] =
    usePersistedState<SmartNumeralStyle>('ngwe_smart_numerals', 'latin',
      (v): v is SmartNumeralStyle => v === 'latin' || v === 'myanmar');
  const smartNumeralStyle: SmartNumeralStyle =
    smartNumeralStyleRaw === 'myanmar' ? 'myanmar' : 'latin';

  const handleSetSmartUnitMode = (next: SmartUnitMode) => {
    setSmartUnitMode(next);
    setSmartUnitModeRaw(next);
  };

  const handleSetSmartNumeralStyle = (next: SmartNumeralStyle) => {
    setSmartNumeralStyle(next);
    setSmartNumeralStyleRaw(next);
  };

  useEffect(() => {
    setSmartUnitMode(smartUnitMode);
    setSmartNumeralStyle(smartNumeralStyle);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // [v7.4.1 -> phase9] Non-blocking first-visit language notice + on-demand 4-lang picker.
  const [firstVisitLangNotice, setFirstVisitLangNotice] = useState<boolean>(() => {
    try { return !safeGetItem('ngwe_lang_picker_seen'); }
    catch { return false; }
  });
  const [overlayPickerOpen, setOverlayPickerOpen] = useState(false);

  const [activeTab, setActiveTab] = useState<string>(() => defaultStartTab || 'dashboard');
  const [settingsSubTab, setSettingsSubTab] = useState<SettingsTabId>('general');
  const handleOpenSettings = (subTab: SettingsTabId = 'general') => {
    setSettingsSubTab(subTab);
    setActiveTab('settings');
  };
  // [v7.7.3] >=1024px: right rail exists (desktop band; see shell).
  const isDesktopUp = useIsDesktopUp();
  // [phase3] Track visited tabs so heavy lazy chunks (AnalyticsView + charts,
  // ShopsView, VehiclesView, FeedbackView) mount on first visit instead of on
  // boot, while remaining mounted afterwards to preserve scroll/filters.
  const [visitedTabs, setVisitedTabs] = useState<Record<string, boolean>>(() => ({
    dashboard: true,
    [defaultStartTab || 'dashboard']: true,
  }));
  const tabScrollRef = useRef<Record<string, number>>({});
  const visitedTabsRef = useRef<Set<string>>(new Set(['dashboard', defaultStartTab || 'dashboard']));
  const prevTabRef = useRef<string>(defaultStartTab || 'dashboard');
  const activeTabRef = useRef<string>(defaultStartTab || 'dashboard');
  activeTabRef.current = activeTab;
  setBugReportScreen(activeTab);
  // [v7.7.2 F-01] Save the scroll position CONTINUOUSLY for the
  // current tab. The old effect saved window.scrollY for the
  // previous tab AFTER the new (shorter) tab rendered, when the
  // browser had already clamped scrollY to 0 — every return to a
  // tab landed at the top.
  useEffect(() => {
    const onScroll = () => {
      tabScrollRef.current[activeTabRef.current] = window.scrollY;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  useEffect(() => {
    setActiveTopicHint(activeTab);
    setVisitedTabs((prev) => (prev[activeTab] ? prev : { ...prev, [activeTab]: true }));
    const prev = prevTabRef.current;
    if (prev === activeTab) return;
    const savedY = tabScrollRef.current[activeTab];
    if (visitedTabsRef.current.has(activeTab) && typeof savedY === 'number') {
      requestAnimationFrame(() => window.scrollTo(0, savedY));
    } else {
      visitedTabsRef.current.add(activeTab);
      window.scrollTo(0, 0);
    }
    prevTabRef.current = activeTab;
  }, [activeTab]);

  const [dataScope, setDataScope] = usePersistedState<DataScope>('ngwe_data_scope', 'all');

  const handleSetDataScope = (scope: DataScope) => {
    setDataScope(scope);
  };

  const [transactions, setTransactions] = usePersistedState<Transaction[]>('ngwe_transactions', []);

  const [debts, setDebts] = usePersistedState<Debt[]>('ngwe_debts', []);

  // Heal any cached legacy debts ('lent'/'borrowed' or 'pending') in localStorage on boot.
  useEffect(() => {
    const needsHeal = debts.some(
      (d) =>
        !d ||
        (d.type !== 'receivable' && d.type !== 'payable') ||
        (d.status !== 'active' && d.status !== 'settled') ||
        !Array.isArray(d.repayments),
    );
    if (!needsHeal) return;
    setDebts((prev) => {
      const next = prev.filter((d) => d && d.id).map((d) => normalizeDebtRecord(d as any));
      safeSetItem('ngwe_debts', JSON.stringify(next));
      return next;
    });
  }, [debts, setDebts]);
  const [wallets, setWallets] = usePersistedState<Wallet[]>('ngwe_wallets', INITIAL_WALLETS);
  const [shops, setShops] = usePersistedState<ShopContact[]>('ngwe_shops', []);
  // Loaded on demand (when Shops, Analytics/Compare, or TransactionModal opens)
  // rather than opening two 1,178-doc public_shops listeners on every cold boot.
  const [publicShopsFull, setPublicShopsFull] = useState<PublicShop[]>([]);
  const [publicShopsLoaded, setPublicShopsLoaded] = useState(false);
  const publicShops = useMemo(
    () =>
      publicShopsFull
        .filter((s) => s.name)
        .map((s) => ({ id: s.id, name: s.name })),
    [publicShopsFull]
  );
  // [v7.6.24] Shared custom units (public_units): a unit typed once
  // by anyone appears as a select option for everyone. Same
  // bare-collection subscription as the public shops above, so the
  // SDK shares the stream; the listener runs un-gated (guests read
  // too — the rules allow get/list for everyone).
  const [sharedUnits, setSharedUnits] = useState<string[]>([]);
  // [v7.6.71] Whether the shared-units snapshot has fired at least
  // once, and whether it errored: the retry below runs only on a
  // LOADED list — on error the list is empty-by-failure and a
  // publish attempt would be pointless.
  const [sharedUnitsLoaded, setSharedUnitsLoaded] = useState(false);
  const [sharedUnitsLoadFailed, setSharedUnitsLoadFailed] = useState(false);
  const [vehicles, setVehicles] = usePersistedState<Vehicle[]>('ngwe_vehicles', []);
  const [fuelLogs, setFuelLogs] = usePersistedState<FuelLog[]>('ngwe_fuel_logs', []);
  const [vehicleMaintenance, setVehicleMaintenance] = usePersistedState<VehicleMaintenance[]>('ngwe_vehicle_maintenance', []);
  const [tirePressureLogs, setTirePressureLogs] = usePersistedState<TirePressureLog[]>('ngwe_tire_logs', []);
  
  const [categories, setCategories] = usePersistedState<Category[]>('ngwe_categories', INITIAL_CATEGORIES);
  const [budgets, setBudgets] = usePersistedState<BudgetConfig[]>('ngwe_budgets', INITIAL_BUDGETS);

  // [Flow-inspired] Demo data: only for empty accounts; every demo id
  // is `demo_`-prefixed so clearing never touches real records.
  const demoActive = transactions.some((t) => isDemoId(t.id));
  const handleLoadDemoData = () => {
    if (transactions.length > 0) return;
    if (!window.confirm('နမူနာ data ထည့်မလား? အချိန်မရွေး ပြန်ဖျက်နိုင်သည်။ / Load demo data? You can clear it anytime.')) return;
    const demo = buildDemoData();
    setWallets((prev) => [...prev, ...demo.wallets]);
    setTransactions(demo.transactions);
    setBudgets((prev) => [...prev, ...demo.budgets]);
    setDebts((prev) => [...prev, ...demo.debts]);
  };
  const handleClearDemoData = () => {
    setTransactions((prev) => stripDemo(prev));
    setWallets((prev) => stripDemo(prev));
    setBudgets((prev) => stripDemo(prev));
    setDebts((prev) => stripDemo(prev));
  };

  useEffect(() => {
    syncPowerModulesFromExistingData({
      vehicles: vehicles.length,
      fuelLogs: fuelLogs.length,
      shops: shops.length,
    });
  }, [vehicles.length, fuelLogs.length, shops.length, syncPowerModulesFromExistingData]);

  // Modals state
  const [isTxModalOpen, setIsTxModalOpen] = useState(false);
  const [txModalInitialType, setTxModalInitialType] = useState<TransactionType>('expense');
  const [txModalInitialWalletId, setTxModalInitialWalletId] = useState<string | undefined>(undefined);
  // [v7.7.5] PWA manifest shortcut (?action=add-expense|add-income):
  // open the entry form once on load, then strip the parameter so a
  // reload never reopens it. Unknown actions are ignored.
  useEffect(() => {
    const action = parseShortcutAction(window.location.search);
    if (!action) return;
    setTxModalInitialType(action === 'add-income' ? 'income' : 'expense');
    setIsTxModalOpen(true);
    const url = new URL(window.location.href);
    url.searchParams.delete('action');
    window.history.replaceState(null, '', url.toString());
    // Run once on mount only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // [v7.6.69] ONE global wallet pick (reverses the 2026-11-23
  // independence decision + the v7.6.67 separate scopes, by the
  // user's explicit order): the (ids, single, explicit) triple is
  // the single source of truth. Dashboard, Records, Debts and
  // Analytics all read it and write it — a pick in ANY view is
  // the pick everywhere. The triple keeps the exact shape the
  // views held locally: the multi-select id list, the legacy
  // single id (only ever 'all' — no UI sets it), and the
  // explicit-selection flag that tells the untouched default
  // (included-only) apart from an explicit Select All. The
  // entry form opens on the single pick derived below; the edit
  // form opens on it too (see useTransactionHandlers).
  // [v7.6.72] The id list + explicit flag are PERSISTED: the pick
  // used to be plain useState, so every reload / background kill /
  // PWA update reset it to All wallets. The legacy single id
  // stays plain useState('all') — no UI ever sets it to an id.
  const [globalWalletId, setGlobalWalletId] = useState<string>('all');
  const [guestPromptMessage, setGuestPromptMessage] = useState<string | null>(null);
  const [globalWalletIds, setGlobalWalletIds] = usePersistedState<string[]>(
    'ngwe_global_wallet_ids',
    [],
    (data): data is string[] => Array.isArray(data) && data.every((v) => typeof v === 'string'),
  );
  const [hasExplicitGlobalWalletSelection, setHasExplicitGlobalWalletSelection] =
    usePersistedState<boolean>(
      'ngwe_global_wallet_explicit',
      false,
      (data): data is boolean => typeof data === 'boolean',
    );
  // [v7.7.38] The pick cloud-syncs like journalEnabled: ids +
  // explicit + a persisted local updatedAt. Every handler below
  // commits the WHOLE triple through commitGlobalWalletPick —
  // the picker calls onExplicitSelection BEFORE onChangeSelected-
  // WalletIds, so the ref (advanced synchronously by each commit)
  // is what lets each half-write carry the other half's latest
  // value. Signed-in writes queue via writeUserDocFields (offline-
  // safe, retries); guest stays local-only.
  const [globalWalletUpdatedAt, setGlobalWalletUpdatedAt] =
    usePersistedState<number>(
      'ngwe_global_wallet_updated_at',
      0,
      (data): data is number =>
        typeof data === 'number' && Number.isFinite(data) && data >= 0,
    );
  const globalWalletPickRef = useRef({
    ids: globalWalletIds,
    explicit: hasExplicitGlobalWalletSelection,
    at: globalWalletUpdatedAt,
  });
  useEffect(() => {
    globalWalletPickRef.current = {
      ids: globalWalletIds,
      explicit: hasExplicitGlobalWalletSelection,
      at: globalWalletUpdatedAt,
    };
  }, [globalWalletIds, hasExplicitGlobalWalletSelection, globalWalletUpdatedAt]);
  const commitGlobalWalletPick = useCallback(
    (ids: string[], explicit: boolean) => {
      const at = Date.now();
      globalWalletPickRef.current = { ids, explicit, at };
      setGlobalWalletIds(ids);
      setHasExplicitGlobalWalletSelection(explicit);
      setGlobalWalletUpdatedAt(at);
      setGlobalWalletId('all');
      if (user?.uid && !isGuestSession) {
        writeUserDocFields(user.uid, 'globalWalletPick', {
          globalWalletIds: ids,
          globalWalletExplicit: explicit,
          globalWalletUpdatedAt: at,
        });
      }
    },
    // setGlobalWalletIds / setHasExplicitGlobalWalletSelection /
    // setGlobalWalletUpdatedAt are usePersistedState setters (stable
    // by construction, like the handlers they replace).
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [user?.uid, isGuestSession],
  );
  const handleGlobalWalletIdsChange = useCallback((ids: string[]) => {
    commitGlobalWalletPick(ids, globalWalletPickRef.current.explicit);
  }, [commitGlobalWalletPick]);
  const handleGlobalWalletExplicit = useCallback(() => {
    commitGlobalWalletPick(globalWalletPickRef.current.ids, true);
  }, [commitGlobalWalletPick]);
  const handleGlobalWalletReset = useCallback(() => {
    commitGlobalWalletPick([], false);
  }, [commitGlobalWalletPick]);
  const handleGlobalWalletSingleChange = useCallback((walletId: string | null) => {
    if (walletId == null) {
      commitGlobalWalletPick([], false);
      return;
    }
    commitGlobalWalletPick([walletId], true);
  }, [commitGlobalWalletPick]);
  // [v7.7.38] Adopt the cloud pick live (no reload): onSnapshot on
  // users/{uid}, LWW by timestamp (decideGlobalWalletPickSnapshot).
  // Adopting writes ONLY local state + the persisted timestamp —
  // never a cloud write — so there is no adopt loop; the echo of
  // our own write is ignored by the decision. Guest: no listener.
  useEffect(() => {
    // [v7.7.90] PG sessions adopt the pick from accountPrefs hydrate
    // (below); the Firestore root doc is stale there and its
    // upload-local leg re-queued the pick forever.
    if (!user?.uid || isGuestSession || isPostgresEngine()) return;
    const uid = user.uid;
    const unsub = onSnapshot(doc(db, 'users', uid), (snap) => {
      const data = snap.exists() ? (snap.data() as Record<string, unknown>) : {};
      const local = globalWalletPickRef.current;
      const decision = decideGlobalWalletPickSnapshot({
        cloudIds: data.globalWalletIds,
        cloudExplicit: data.globalWalletExplicit,
        cloudAt: data.globalWalletUpdatedAt,
        localIds: local.ids,
        localExplicit: local.explicit,
        localAt: local.at,
        ownWritePending: isUserDocWritePending(uid, 'globalWalletPick'),
      });
      if (decision.action === 'adopt') {
        globalWalletPickRef.current = {
          ids: decision.ids,
          explicit: decision.explicit,
          at: decision.at,
        };
        setGlobalWalletIds(decision.ids);
        setHasExplicitGlobalWalletSelection(decision.explicit);
        setGlobalWalletUpdatedAt(decision.at);
        setGlobalWalletId('all');
      } else if (decision.action === 'upload-local') {
        globalWalletPickRef.current = {
          ids: decision.ids,
          explicit: decision.explicit,
          at: decision.at,
        };
        setGlobalWalletUpdatedAt(decision.at);
        writeUserDocFields(uid, 'globalWalletPick', {
          globalWalletIds: decision.ids,
          globalWalletExplicit: decision.explicit,
          globalWalletUpdatedAt: decision.at,
        });
      }
    }, () => { /* offline: local pick stands, queue retries writes */ });
    return unsub;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.uid, isGuestSession]);
  // Exactly-one pick for the entry/edit forms (null = no single
  // pick: the forms keep today's last-used / first-wallet and
  // record's-own-wallet fallbacks).
  const globalSingleWalletId = getSingleSelectedWalletId(globalWalletIds, globalWalletId) ?? undefined;
  // [v7.7.64] App-wide wallet pick (user order 2026-12-19): an
  // explicit subset/single pick narrows every wallet-related
  // surface fed from here (search, vehicles' money logs, badges,
  // right rail, notifications, guest summary). Default/Select All
  // return the full lists unchanged. Journal & Planner are the
  // account owner's only and never pass through these; backup,
  // sync status and the wallet list itself stay complete.
  const pickScopedTransactions = useMemo(() => scopeByWalletId(transactions, wallets, globalWalletIds, globalWalletId), [transactions, wallets, globalWalletIds, globalWalletId]);
  const pickScopedDebts = useMemo(() => scopeByWalletId(debts, wallets, globalWalletIds, globalWalletId, { keepUnlinked: true }), [debts, wallets, globalWalletIds, globalWalletId]);
  const pickScopedBudgets = useMemo(() => scopeBudgetsToPick(budgets, wallets, globalWalletIds, globalWalletId), [budgets, wallets, globalWalletIds, globalWalletId]);
  const pickScopedFuelLogs = useMemo(() => scopeByWalletId(fuelLogs, wallets, globalWalletIds, globalWalletId), [fuelLogs, wallets, globalWalletIds, globalWalletId]);
  const pickScopedMaintenance = useMemo(() => scopeByWalletId(vehicleMaintenance, wallets, globalWalletIds, globalWalletId), [vehicleMaintenance, wallets, globalWalletIds, globalWalletId]);
  const pickWallets = pickedWalletsOrNull(wallets, globalWalletIds, globalWalletId);
  const [txModalInitialModel, setTxModalInitialModel] = useState<'general' | 'fuel' | 'vehicle_service'>('general');
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const [duplicatingTransaction, setDuplicatingTransaction] = useState<Transaction | null>(null);
  // [v7.6.11] View-first: the read-only record view opened from a
  // search hit (the list opens its own instance in TransactionsView).
  const [viewingTransaction, setViewingTransaction] = useState<Transaction | null>(null);
  const [isDebtModalOpen, setIsDebtModalOpen] = useState(false);
  // [v7.5.55 D28] Debt being edited in DebtModal (null = adding new).
  const [editingDebt, setEditingDebt] = useState<Debt | null>(null);
  const [isRepaymentModalOpen, setIsRepaymentModalOpen] = useState(false);
  const [selectedDebtForRepayment, setSelectedDebtForRepayment] = useState<Debt | null>(null);
  const [editingRepayment, setEditingRepayment] = useState<{ id: string; amount: number; date: string; walletId: string; note?: string } | null>(null);
  const [isPremiumModalOpen, setIsPremiumModalOpen] = useState(false);
  // [v7.5.68] Why-the-Premium-modal-opened notice — set ONLY when it
  // opens because the Free transaction limit was reached; cleared on close.
  const [showPremiumTxLimitNotice, setShowPremiumTxLimitNotice] = useState(false);
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);
  const [isAccountModalOpen, setIsAccountModalOpen] = useState(false);
  const [isReconcileModalOpen, setIsReconcileModalOpen] = useState(false);
  const [selectedWalletForReconcile, setSelectedWalletForReconcile] = useState<string | undefined>(undefined);
  const [isPinSetupModalOpen, setIsPinSetupModalOpen] = useState(false);
  // [v7.5.55 E1] Forgot-PIN recovery: stays locked until a FRESH
  // sign-in succeeds (the login modal is shown non-dismissible).
  const [isForgotPinRecovery, setIsForgotPinRecovery] = useState(false);
  const forgotPinWasGuestRef = useRef(false); // [v7.7.2 B-02]
  const [guestMigrationSummary, setGuestMigrationSummary] = useState<GuestMigrationSummary | null>(null);
  const [isMigratingGuestData, setIsMigratingGuestData] = useState(false);
  const [isPrivacyModalOpen, setIsPrivacyModalOpen] = useState(false);
  const [isUserGuideModalOpen, setIsUserGuideModalOpen] = useState(false);
  const [isShareAppModalOpen, setIsShareAppModalOpen] = useState(false);
  const [isVersionHistoryModalOpen, setIsVersionHistoryModalOpen] = useState(false);
  const [isDatabaseTrackerOpen, setIsDatabaseTrackerOpen] = useState(false);
  const [isSyncHealthModalOpen, setIsSyncHealthModalOpen] = useState(false);
  // [v7.2.6] Cloud version update popup state
  // [v7.5.76] Carries the new version's change log from version.json so the
  // modal can show the FULL list (the old app has no such entry itself).
  const [updateAvailable, setUpdateAvailable] = useState<{ version: string; buildNumber: number; changesMy?: string[]; changesEn?: string[]; changesTh?: string[]; changesZh?: string[] } | null>(null);
  // [v7.5.76] Post-update "What's New" modal — shown once after tapping
  // Update Now (triggered by the ?_updated= param, see boot effect below).
  const [showWhatsNew, setShowWhatsNew] = useState(false);
  // [v7.6.64] Update-modal progress phase — the visual states shown
  // in the design (updating / ready-after-typing-deferral / failed).
  // Colours and the full change log are untouched; only this
  // short status line and the button state change.
  // [v7.6.73] 'deferred': a new version is available but the
  // automatic apply is held because a form is being edited. The
  // modal shows (unless snoozed) with the Update label routing to
  // handleUpdateNow — no worker has taken over yet, so a plain
  // reload would re-serve the old shell.
  const [updatePhase, setUpdatePhase] = useState<UpdatePhase>('idle');
  // Upgrade-dialog state detail: why an attempt did not finish
  // (offline / watchdog timeout / slow-or-SW), whether the bounded
  // fallback is running, and whether the connection has returned
  // after an offline failure (retry hint).
  const [updateFailReason, setUpdateFailReason] = useState<UpdateFailReason>('slow');
  const [updateFallbackProgress, setUpdateFallbackProgress] = useState(false);
  const [updateOnlineHint, setUpdateOnlineHint] = useState(false);
  const [cloudTxIds, setCloudTxIds] = useState<Set<string>>(() => {
    try {
      const saved = safeGetItem('ngwe_cloud_tx_ids');
      return saved ? new Set<string>(JSON.parse(saved)) : new Set<string>();
    } catch {
      return new Set<string>();
    }
  });

  // FIX: [4]a Keep fresh refs for transactions, cloudTxIds, wallets and sync throttle
  const transactionsRef = useRef(transactions);
  transactionsRef.current = transactions;

  const cloudTxIdsRef = useRef(cloudTxIds);
  cloudTxIdsRef.current = cloudTxIds;

  const walletsLatestRef = useRef(wallets);
  walletsLatestRef.current = wallets;

  // [v7.5.56 D1] Shared-tx reconcile: per shared-wallet-doc ids ever
  // confirmed in a shared snapshot. A tx absent from the current
  // snapshot that was previously confirmed was deleted elsewhere
  // (finding 11a) — pruned in the shared-tx listener below, like the
  // vehicle-log reconcile in useCloudListeners.
  const confirmedSharedTxIdsRef = useRef<Map<string, Set<string>>>(new Map());
  // [v7.5.56 D3] Ghost pruning: shared-wallet keys seen on the last run.
  const prevSharedWalletKeysRef = useRef<Set<string>>(new Set());

  const isRemoteUpdateRef = useRef(false);
  const lastResumeSyncAtRef = useRef<number>(0);
  const migratedRepaymentsRef = useRef(false); // [v6.1.11] one-shot legacy migration
  // [v6.3.3] Cloud lag protection: skip cloud snapshot for recently locally-written debt IDs
  const debtLocalWriteRef = useRef<Map<string, number>>(new Map());
  const markDebtLocalWrite = (id: string) => {
    debtLocalWriteRef.current.set(id, Date.now());
  };
  const isDebtRecentlyWritten = (id: string): boolean => {
    const ts = debtLocalWriteRef.current.get(id);
    if (!ts) return false;
    return Date.now() - ts < 20000; // 20s protection window
  };

  const handleUpdateConfirmedCloudTxIds = useCallback((newlyConfirmedIds: string[]) => {
    if (!newlyConfirmedIds || newlyConfirmedIds.length === 0) return;
    setCloudTxIds((prev) => {
      const next = new Set(prev);
      newlyConfirmedIds.forEach((id) => next.add(id));
      safeSetItem('ngwe_cloud_tx_ids', JSON.stringify(Array.from(next)));
      return next;
    });
  }, []);

  // Listen for background direct HTTPS recoveries
  useEffect(() => {
    const onConfirmed = (e: any) => {
      const ids = e.detail;
      if (Array.isArray(ids) && ids.length > 0) {
        handleUpdateConfirmedCloudTxIds(ids);
      }
    };
    if (typeof window !== 'undefined') {
      window.addEventListener('ngwe_cloud_tx_confirmed', onConfirmed);
      return () => window.removeEventListener('ngwe_cloud_tx_confirmed', onConfirmed);
    }
  }, [handleUpdateConfirmedCloudTxIds]);

  const [isNotificationModalOpen, setIsNotificationModalOpen] = useState(false);
  const activeBroadcasts = useActiveSystemMessages();
  const [alertsRevision, setAlertsRevision] = useState(0);
  const [localTodayKey, setLocalTodayKey] = useState(() => getTodayLocalStr());

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const bumpAlerts = () => setAlertsRevision((n) => n + 1);
    const checkDay = () => {
      const today = getTodayLocalStr();
      setLocalTodayKey((prev) => (prev === today ? prev : today));
    };
    const onVisibility = () => {
      if (document.visibilityState === 'visible') checkDay();
    };
    window.addEventListener(IN_APP_ALERTS_CHANGED_EVENT, bumpAlerts);
    window.addEventListener(NOTIF_PREFS_CHANGED_EVENT, bumpAlerts);
    window.addEventListener(STORAGE_SCOPE_CHANGED_EVENT, bumpAlerts);
    document.addEventListener('visibilitychange', onVisibility);
    const dayTimer = window.setInterval(checkDay, 60_000);
    return () => {
      window.removeEventListener(IN_APP_ALERTS_CHANGED_EVENT, bumpAlerts);
      window.removeEventListener(NOTIF_PREFS_CHANGED_EVENT, bumpAlerts);
      window.removeEventListener(STORAGE_SCOPE_CHANGED_EVENT, bumpAlerts);
      document.removeEventListener('visibilitychange', onVisibility);
      window.clearInterval(dayTimer);
    };
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const params = new URLSearchParams(window.location.search);
      const openTarget = params.get('open');
      const tabTarget = params.get('tab');
      let cleaned = false;
      if (openTarget === 'notifications') {
        setIsNotificationModalOpen(true);
        params.delete('open');
        cleaned = true;
      }
      if (tabTarget && (['dashboard', 'transactions', 'debts', 'budget', 'analytics', 'wallets', 'categories', 'shops', 'vehicles', 'data_management'].includes(tabTarget) || (tabTarget === 'journal' && loadJournalEnabled()))) {
        setActiveTab(tabTarget);
        params.delete('tab');
        cleaned = true;
      }
      if (cleaned) {
        const nextSearch = params.toString();
        window.history.replaceState(null, '', window.location.pathname + (nextSearch ? '?' + nextSearch : '') + window.location.hash);
      }
    } catch { /* ignore */ }

    if ('serviceWorker' in navigator) {
      const onSwMessage = (event: MessageEvent) => {
        const data = event.data;
        if (!data || typeof data !== 'object') return;
        if (data.type === 'NGWE_PUSH_RECEIVED') {
          // Push arrived while open: refresh badge counts; reading
          // in the modal clears via readNotificationIds as usual.
          setAlertsRevision((n) => n + 1);
        } else if (data.type === 'NGWE_PUSH_OPEN') {
          if (data.openNotifications) setIsNotificationModalOpen(true);
          if (typeof data.actionTab === 'string' && data.actionTab) {
            setActiveTab(data.actionTab);
          }
        } else if (data.type === 'NGWE_PUSH_SUBSCRIPTION_CHANGED') {
          syncExistingPushScheduleIfSubscribed(langRef.current).catch(() => {});
        }
      };
      navigator.serviceWorker.addEventListener('message', onSwMessage);
      return () => navigator.serviceWorker.removeEventListener('message', onSwMessage);
    }
  }, []);
  // [v7.5.78 C] Shop-details reminders (TransactionModal "Later" choice).
  const shopDetailReminders = useShopDetailReminders();
  const [pendingShopFormName, setPendingShopFormName] = useState<string | null>(null);
  const openShopFormForName = (name: string): void => {
    setPendingShopFormName(name);
    setActiveTab('shops');
  };
  // Pending one-time version changelog notification (never auto-open).
  const [pendingVersionNotif, setPendingVersionNotif] = useState<string | null>(() => safeGetItem('ngwe_version_notif'));
  const [readNotificationIds, setReadNotificationIds] = useState<string[]>(() => {
    try {
      const saved = safeGetItem('ngwe_read_notifications');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  // [v7.5.60 G-N3] Toast type travels with the message so errors
  // don't render with a green success check.
  const [toastType, setToastType] = useState<ToastType>('success');
  const [undoToasts, setUndoToasts] = useState<Array<{ id: string; message: string; onUndo: () => void; duration: number }>>([]);
  const undoToastScope = `${user?.uid || 'guest'}:${activeWorkspaceId || ''}`;
  const undoToastScopeRef = useRef(undoToastScope);
  useEffect(() => {
    if (undoToastScopeRef.current === undoToastScope) return;
    undoToastScopeRef.current = undoToastScope;
    setUndoToasts([]);
  }, [undoToastScope]);

  // [v7.5.68] Offline indicator — no navigator.onLine handling existed
  // anywhere before this.
  const [isOnline, setIsOnline] = useState<boolean>(() => (typeof navigator !== 'undefined' ? navigator.onLine : true));
  // [v7.7.14] Online-but-host-unreachable (blocked/blackholed host,
  // shell served from cache): navigator.onLine stays true, so the
  // version.json probe in checkForUpdate sets this instead.
  const [hostUnreachable, setHostUnreachable] = useState<boolean>(false);
  useEffect(() => {
    const goOnline = () => setIsOnline(true);
    const goOffline = () => setIsOnline(false);
    window.addEventListener('online', goOnline);
    window.addEventListener('offline', goOffline);
    return () => {
      window.removeEventListener('online', goOnline);
      window.removeEventListener('offline', goOffline);
    };
  }, []);

  // [v7.2.5] Log version on EVERY app boot so it's visible in console.
  useEffect(() => {
    const ts = new Date().toLocaleString('en-GB', { hour12: false });
    console.log(
      '%c[NgweSarYin] ' + CURRENT_APP_VERSION + ' (build ' + CURRENT_BUILD_NUMBER + ') — booted at ' + ts,
      'background:#10B981;color:#fff;padding:2px 6px;border-radius:3px;font-weight:bold'
    );

    // [v7.5.76] Post-update trigger: handleUpdateNow sets the
    // sessionStorage flag before the takeover reload (and older
    // builds also reloaded with ?_updated=<timestamp>, still
    // honoured here). Strip the param right away so a refresh
    // does NOT re-show the What's New modal — it shows only once
    // per update.
    // The URL param alone is NOT enough: the page can legitimately
    // reload right after this first boot (service-worker takeover
    // reload in main.tsx, StrictMode double-effect in dev) — and by then the param
    // is already stripped and the in-memory decision is gone. So the
    // signal also lives in sessionStorage ('ngwe_just_updated'), which
    // survives same-tab reloads and is NOT touched by the scoped
    // localStorage wrapper in utils/storage.ts. It is cleared when the
    // user closes the What's New modal.
    const bootParams = new URLSearchParams(window.location.search);
    const hasUpdatedParam = bootParams.has('_updated');
    if (hasUpdatedParam) {
      bootParams.delete('_updated');
      const nextSearch = bootParams.toString();
      window.history.replaceState(null, '', window.location.pathname + (nextSearch ? '?' + nextSearch : '') + window.location.hash);
      // Persist the signal past any reload that follows this boot.
      try { window.sessionStorage.setItem('ngwe_just_updated', '1'); } catch { /* ignore */ }
    }

    const savedVersion = safeGetItem('ngwe_app_version');
    // [v7.6.64] A flag left over from an update that did not change
    // the bundle (stale reload) must not linger: it would make a
    // later, unrelated version change show "What's New" without
    // an update tap.
    // removing it here cannot lose this boot's modal.
    if (savedVersion === CURRENT_APP_VERSION) {
      try { window.sessionStorage.removeItem('ngwe_just_updated'); } catch { /* ignore */ }
    }
    if (savedVersion !== CURRENT_APP_VERSION) {
      console.log('[NgweSarYin] Version changed: ' + (savedVersion || 'none') + ' → ' + CURRENT_APP_VERSION);
      // [v7.5.76] After an Update-Now reload, show the one-time "What's New"
      // modal instead of the full Version History auto-open, so the user
      // never sees two stacked modals. A plain version change (no update
      // tap) still auto-opens Version History exactly as before.
      // Changelog never auto-opens: record a one-time notification
      // instead. First-ever install (no savedVersion) gets none.
      try { window.sessionStorage.removeItem('ngwe_just_updated'); } catch { /* ignore */ }
      if (savedVersion) {
        safeSetItem('ngwe_version_notif', CURRENT_APP_VERSION);
        setPendingVersionNotif(CURRENT_APP_VERSION);
      }
      safeSetItem('ngwe_app_version', CURRENT_APP_VERSION);
    }
  }, []);

  // [v7.5.0] Bootstrap live exchange rates (non-blocking).
  // Reads disk cache synchronously for instant display, then refreshes
  // from open.er-api.com in the background.
  useEffect(() => {
    bootstrapExchangeRates();
  }, []);

  // [v7.6.73] Background Cloud version check + AUTOMATIC apply.
  // The check itself is unchanged (same fetch, parse, version/build
  // guards, changelog validation, 5s timeout, silent catch), but it
  // now runs on mount AND on foreground return / online, and a newer
  // version is applied in the background instead of only prompting.
  // Prompt vs background are SPLIT: "Later" snoozes the prompt for
  // 24h but never blocks the background path; an already-attempted
  // version is skipped unless a deferred pending version waits.
  const updatePhaseRef = useRef(updatePhase);
  useEffect(() => { updatePhaseRef.current = updatePhase; }, [updatePhase]);
  const autoUpdateInFlightRef = useRef(false);
  // Watchdog context: which version is applying and whether its
  // prompt was snoozed, so a stuck 'updating' can surface the
  // dialog (unless snoozed) instead of spinning forever.
  const updateWatchdogInfoRef = useRef<{ version: string; buildNumber: number; changesMy?: string[]; changesEn?: string[]; changesTh?: string[]; changesZh?: string[]; snoozed: boolean } | null>(null);
  const pendingAutoVersionRef = useRef<{ version: string; buildNumber: number; changesMy?: string[]; changesEn?: string[]; changesTh?: string[]; changesZh?: string[] } | null>(null);

  // True while the user is typing in a field or a data-entry modal
  // is open. The editable test mirrors main.tsx's typing guard
  // (same four-part test, same shape) so both sides agree on what
  // "editing" means. Search/account/premium/version-history modals
  // are not editing surfaces and do not defer.
  const isEditingNow = useCallback(() => {
    const el = document.activeElement as HTMLElement | null;
    const typing =
      !!el &&
      (el.tagName === 'INPUT' ||
        el.tagName === 'TEXTAREA' ||
        el.tagName === 'SELECT' ||
        el.isContentEditable);
    return typing || isTxModalOpen || isDebtModalOpen || isRepaymentModalOpen || isReconcileModalOpen;
  }, [isTxModalOpen, isDebtModalOpen, isRepaymentModalOpen, isReconcileModalOpen]);

  const attemptAutoUpdate = useCallback(async (
    version: string,
    buildNumber: number,
    changesMy: string[] | undefined,
    changesEn: string[] | undefined,
    changesTh: string[] | undefined,
    changesZh: string[] | undefined,
    snoozed: boolean,
  ) => {
    if (autoUpdateInFlightRef.current) return;
    if (isEditingNow()) {
      pendingAutoVersionRef.current = { version, buildNumber, changesMy, changesEn, changesTh, changesZh };
      if (!snoozed) {
        setUpdateAvailable({ version, buildNumber, changesMy, changesEn, changesTh, changesZh });
        setUpdatePhase('deferred');
      }
      return;
    }
    autoUpdateInFlightRef.current = true;
    updateWatchdogInfoRef.current = { version, buildNumber, changesMy, changesEn, changesTh, changesZh, snoozed };
    // Same one-shot flag as handleUpdateNow, so the What's New
    // modal survives the reload that follows this one.
    try { window.sessionStorage.setItem('ngwe_just_updated', '1'); } catch { /* ignore */ }
    setUpdateFallbackProgress(false);
    setUpdatePhase('updating');
    const result = await applyAppUpdate({ version, timeoutMs: 15000, deferFallbackWhileEditing: () => isEditingNow(), onFallback: () => setUpdateFallbackProgress(true) });
    autoUpdateInFlightRef.current = false;
    if (result === 'reloading') {
      pendingAutoVersionRef.current = null;
      return;
    }
    // 'failed': keep the pending version so the next trigger
    // retries (through the helper's already-attempted retry branch,
    // which consults the editing callback again before any
    // fallback). Show the modal unless snoozed; when editing at
    // failure time, show the deferred state instead.
    pendingAutoVersionRef.current = { version, buildNumber, changesMy, changesEn, changesTh, changesZh };
    if (isEditingNow()) {
      if (!snoozed) {
        setUpdateAvailable({ version, buildNumber, changesMy, changesEn, changesTh, changesZh });
        setUpdatePhase('deferred');
      }
      return;
    }
    if (!snoozed) {
      setUpdateAvailable({ version, buildNumber, changesMy, changesEn, changesTh, changesZh });
      setUpdateFailReason(typeof navigator !== 'undefined' && !navigator.onLine ? 'offline' : 'slow');
      setUpdateOnlineHint(false);
      setUpdatePhase('failed');
    }
  }, [isEditingNow]);

  const checkForUpdate = useCallback(async () => {
    if (updatePhaseRef.current === 'updating') return;
    try {
      // [iosupd-fix] Cache-bust query + 5s timeout — iOS SW can
      // intercept no-store and serve stale; unique URL bypasses it.
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 5000);
      let res: Response;
      try {
        res = await fetch('/version.json?t=' + Date.now(), {
          cache: 'no-store',
          signal: controller.signal,
        });
      } finally {
        clearTimeout(timer);
      }
      if (!res.ok) {
        if (typeof navigator === 'undefined' || navigator.onLine) setHostUnreachable(true);
        return;
      }
      setHostUnreachable(false);
      const data = (await res.json()) as { version?: string; buildNumber?: number; changesMy?: unknown; changesEn?: unknown; changesTh?: unknown; changesZh?: unknown };
      const cloudVersion = (data.version || '').trim();
      const cloudBuild = Number(data.buildNumber) || 0;
      if (!cloudVersion) return;
      if (cloudVersion === CURRENT_APP_VERSION) { pendingAutoVersionRef.current = null; return; }
      if (cloudBuild && cloudBuild <= CURRENT_BUILD_NUMBER) { pendingAutoVersionRef.current = null; return; }
      // [v7.5.76] Read the new version's change log from version.json.
      // Validate strictly: only a real array of strings counts — a
      // missing, malformed or older version.json yields undefined and the
      // modal falls back to the generic one-liner, never an empty list.
      const asStringArray = (v: unknown): string[] | undefined =>
        Array.isArray(v) && v.every((x) => typeof x === 'string') ? (v as string[]) : undefined;
      const changesMy = asStringArray(data.changesMy);
      const changesEn = asStringArray(data.changesEn);
      const changesTh = asStringArray(data.changesTh);
      const changesZh = asStringArray(data.changesZh);
      const laterFor = safeGetItem('ngwe_version_later') || '';
      const [laterVersion, laterAt] = laterFor.split('|');
      // [v7.6.64] One attempt per version per tab session: if this
      // version's update was already attempted and the bundle is
      // still old, do not loop the prompt in this session — UNLESS
      // a deferred pending version waits for its retry. The user
      // can still check from Version History.
      const attempted = updateAlreadyAttempted(cloudVersion);
      // "Later" snoozes this version for 24h instead of hiding it
      // forever — a user who taps Later by accident still gets asked.
      // Snooze silences the PROMPT only; the background apply below
      // still runs.
      const snoozed = Boolean(laterVersion === cloudVersion && laterAt && Date.now() - Number(laterAt) < 24 * 60 * 60 * 1000);
      const pending = pendingAutoVersionRef.current;
      if (attempted && !(pending && pending.version === cloudVersion)) return;
      if (!snoozed && !attempted) {
        console.log('[NgweSarYin] Update available: ' + cloudVersion + ' (local: ' + CURRENT_APP_VERSION + ')');
        setUpdateAvailable({ version: cloudVersion, buildNumber: cloudBuild, changesMy, changesEn, changesTh, changesZh });
        setUpdatePhase('idle');
      }
      await attemptAutoUpdate(cloudVersion, cloudBuild, changesMy, changesEn, changesTh, changesZh, snoozed);
    } catch (e) {
      // [v7.7.14] Host unreachable while the device is online: show
      // the calm offline notice (with the alternate host link)
      // instead of failing silently. Truly offline is covered by
      // the isOnline banner, so only flag it when onLine.
      if (typeof navigator === 'undefined' || navigator.onLine) setHostUnreachable(true);
    }
  }, [attemptAutoUpdate]);

  useEffect(() => { void checkForUpdate(); }, [checkForUpdate]);

  // Re-check on foreground return / online, in its own effect (App
  // already has other visibilitychange/online listeners for sync —
  // do not merge into them, do not disturb them).
  useEffect(() => {
    const onVisible = () => { if (document.visibilityState === 'visible') void checkForUpdate(); };
    const onOnline = () => { void checkForUpdate(); };
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('online', onOnline);
    // [v7.7.70] Foreground periodic check: a desktop PWA / screen-on
    // phone left open never fired load/visible/online again, so a
    // new release (or a failed SW install) was never retried and
    // the device stayed on the old bundle indefinitely.
    const periodic = setInterval(() => {
      if (document.visibilityState === 'visible' && navigator.onLine) {
        void checkForUpdate();
      }
    }, 5 * 60_000);
    return () => {
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('online', onOnline);
      clearInterval(periodic);
      pendingAutoVersionRef.current = null;
    };
  }, [checkForUpdate]);

  // Retry a deferred pending version when focus leaves a field
  // (mirrors main.tsx's 300ms deferral).
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const onFocusOut = () => {
      if (!pendingAutoVersionRef.current) return;
      timer = setTimeout(() => { void checkForUpdate(); }, 300);
    };
    window.addEventListener('focusout', onFocusOut);
    return () => {
      window.removeEventListener('focusout', onFocusOut);
      if (timer) clearTimeout(timer);
    };
  }, [checkForUpdate]);

  // Retry a deferred pending version when any data-entry modal
  // closes. Fires on mount too, but the pending ref is null then.
  useEffect(() => {
    if (pendingAutoVersionRef.current) { void checkForUpdate(); }
  }, [isTxModalOpen, isDebtModalOpen, isRepaymentModalOpen, isReconcileModalOpen, checkForUpdate]);

  // Watchdog: the dialog must never sit in 'updating' forever.
  // applyAppUpdate is bounded (15s activation wait + 3s fallback
  // cleanup + reload), so 30s still updating means it is stuck
  // (stale worker, hung cache clear). Surface the failed state
  // with a retry; a late resolution/reload still wins if it lands.
  useEffect(() => {
    if (updatePhase !== 'updating') return;
    const timer = setTimeout(() => {
      if (updatePhaseRef.current !== 'updating') return;
      const info = updateWatchdogInfoRef.current;
      if (info && !info.snoozed) {
        setUpdateAvailable({ version: info.version, buildNumber: info.buildNumber, changesMy: info.changesMy, changesEn: info.changesEn, changesTh: info.changesTh, changesZh: info.changesZh });
      }
      setUpdateFailReason(typeof navigator !== 'undefined' && !navigator.onLine ? 'offline' : 'timeout');
      setUpdateOnlineHint(false);
      setUpdatePhase('failed');
    }, 30000);
    return () => clearTimeout(timer);
  }, [updatePhase]);

  // Connection returned after an offline failure: show the retry
  // hint in the dialog (the retry itself stays a tap).
  useEffect(() => {
    const onOnlineHint = () => {
      if (updatePhaseRef.current === 'failed') setUpdateOnlineHint(true);
    };
    window.addEventListener('online', onOnlineHint);
    return () => window.removeEventListener('online', onOnlineHint);
  }, []);

  // [v7.6.64] When the new worker has taken over but the reload
  // was deferred because the user is typing (main.tsx), show the
  // update modal in its "ready" state so the user can reload by
  // tapping once they have finished typing — never silently.
  useEffect(() => {
    const onPending = () => setUpdatePhase('ready');
    window.addEventListener('ngwe:update-pending', onPending);
    return () => window.removeEventListener('ngwe:update-pending', onPending);
  }, []);

  const handleUpdateNow = async () => {
    if (updatePhase === 'updating') return;
    // Offline at tap: an update fetch cannot succeed, so go
    // straight to the calm offline state with a retry instead of
    // starting a doomed attempt.
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setUpdateFailReason('offline');
      setUpdateOnlineHint(false);
      setUpdatePhase('failed');
      return;
    }
    // [v7.5.76] One-shot flag so the What's New modal survives the
    // reload that follows this one. sessionStorage is per-tab and
    // is NOT touched by the scoped localStorage wrapper in
    // utils/storage.ts. Cleared when the user closes the What's
    // New modal (or on a boot where the version did not change).
    try { window.sessionStorage.setItem('ngwe_just_updated', '1'); } catch { /* ignore */ }
    if (updateAvailable) {
      updateWatchdogInfoRef.current = { ...updateAvailable, snoozed: false };
    }
    setUpdateFallbackProgress(false);
    setUpdateOnlineHint(false);
    setUpdatePhase('updating');
    // [v7.6.64] No cache wipe, no unregister, no replace: wait for
    // the new worker to activate; the controllerchange reload in
    // main.tsx then does the single reload. On failure the modal
    // stays open in its "failed" state with a Reload button that
    // runs the shared bounded fallback (see
    // handleUpdateFallbackReload).
    const result = await applyAppUpdate({
      version: updateAvailable?.version ?? CURRENT_APP_VERSION,
      onFallback: () => setUpdateFallbackProgress(true),
    });
    if (result !== 'reloading') {
      setUpdateFailReason(typeof navigator !== 'undefined' && !navigator.onLine ? 'offline' : 'slow');
      setUpdatePhase('failed');
    }
  };

  // [v7.6.64] Plain reload the user chose after the update was
  // ready (typing deferral). The new worker is already
  // controlling, so this serves the new bundle.
  const handleUpdateReload = () => {
    window.location.reload();
  };

  // [v7.6.66] Reload the user chose after activation FAILED: the
  // shared bounded fallback (unregister + clear caches + reload
  // from the network) — never a plain reload, which re-serves
  // the cached old shell (the v7.6.64 trap). The version check
  // will not re-prompt this version in this tab session
  // (see applyAppUpdate).
  const handleUpdateFallbackReload = async () => {
    if (updatePhase === 'updating') return;
    // The fallback clears caches and reloads from the network —
    // offline that could strand the shell, so it waits for a
    // connection like the update itself.
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setUpdateFailReason('offline');
      setUpdateOnlineHint(false);
      setUpdatePhase('failed');
      return;
    }
    setUpdateFallbackProgress(true);
    setUpdatePhase('updating');
    await applyUpdateFallback();
  };

  const handleUpdateLater = () => {
    if (updateAvailable) {
      safeSetItem('ngwe_version_later', `${updateAvailable.version}|${Date.now()}`);
    }
    // [v7.6.73] Later snoozes the PROMPT only: clear the pending
    // ref so the deferred state does not stick, but the background
    // retry on the next trigger still auto-applies (snooze never
    // blocks the background path).
    pendingAutoVersionRef.current = null;
    setUpdateAvailable(null);
    setUpdateOnlineHint(false);
    setUpdateFallbackProgress(false);
    setUpdatePhase('idle');
  };

  const handleMarkNotificationAsRead = (id: string) => {
    setReadNotificationIds((prev) => {
      if (prev.includes(id)) return prev;
      const updated = pruneReadNotificationIds([...prev, id]);
      safeSetItem('ngwe_read_notifications', JSON.stringify(updated));
      return updated;
    });
  };

  const handleMarkAllNotificationsAsRead = () => {
    const todayStr = getTodayLocalStr();
    const currentMonthStr = todayStr.substring(0, 7);
    const ids: string[] = [];

    // [v7.6.06] Expiry reminders too — same ids the modal renders,
    // so "mark all read" clears the bell badge for them as well.
    const expiryReminders = getExpiryReminders(vehicleMaintenance, debts, todayStr);
    const expiryDebtIds = new Set(expiryReminders.filter((r) => r.kind === 'debt').map((r) => r.recordId));
    const expiryMaintIds = new Set(expiryReminders.filter((r) => r.kind === 'maintenance').map((r) => r.recordId));
    expiryReminders.forEach((r) => ids.push(r.id));

    debts.forEach((d) => {
      if (d.status === 'active' && d.dueDate && !expiryDebtIds.has(d.id)) {
        ids.push(`notif_debt_${d.id}_${d.dueDate}`);
      }
    });

    // Only mark currently triggered budget alerts (never pre-mark future 100% exceeded when only at 80%)
    const markWalletMap = buildWalletMap(computedWallets as any);
    const markConvertTx = (t: (typeof transactions)[number], amount: number = t.amount) => {
      const w = markWalletMap.get(t.walletId);
      return convertToMMK(amount, (w as any)?.currency, (w as any)?.exchangeRate);
    };
    const markMonthTx = transactions.filter(
      (t) => t.type === 'expense' && !isTransferTransaction(t) && !isReconcileTransaction(t) && t.date && t.date.startsWith(currentMonthStr)
    );
    const markExplicitBudgetedCatIds = new Set(
      budgets.flatMap((b) => getBudgetCategoryIds(b)).filter((id) => id !== 'cat_general_unbudgeted')
    );
    const markSpendingByCategory: Record<string, number> = {};
    markMonthTx.forEach((t) => {
      getSplitAttribution(t).forEach((slice) => {
        markSpendingByCategory[slice.categoryId] = (markSpendingByCategory[slice.categoryId] || 0) + markConvertTx(t, slice.amount);
      });
    });
    const markGeneralPoolSpent = markMonthTx
      .reduce((sum, t) => sum + markConvertTx(t, splitAmountMatching(t, (a) => !markExplicitBudgetedCatIds.has(a.categoryId))), 0);
    const markMonthlyIncome = transactions
      .filter((t) => t.type === 'income' && t.date && t.date.startsWith(currentMonthStr) && !isTransferTransaction(t) && !isReconcileTransaction(t))
      .reduce((sum, t) => sum + markConvertTx(t), 0);
    budgets.forEach((budget) => {
      const isGeneralBudget = budget.categoryId === 'cat_general_unbudgeted';
      const spent = isGeneralBudget
        ? markGeneralPoolSpent
        : getBudgetCategoryIds(budget).reduce((sum, id) => sum + (markSpendingByCategory[id] || 0), 0);
      const limit = budget.calcType === 'percentage'
        ? Math.round((markMonthlyIncome * budget.value) / 100)
        : budget.value;
      if (limit > 0) {
        const percentage = (spent / limit) * 100;
        if (percentage >= 100) ids.push(`notif_budget_exceeded_${budget.categoryId}_${currentMonthStr}`);
        else if (percentage >= 80) ids.push(`notif_budget_warning_${budget.categoryId}_${currentMonthStr}`);
      }
    });

    tirePressureLogs.forEach((l) => {
      if (l.nextCheckDate) ids.push(`notif_tire_${l.id}_${l.nextCheckDate}`);
    });

    // [v7.5.78 C] Shop-details reminders count as unread notifications
    // too, or the bell badge never reaches zero after "mark all read".
    loadShopDetailReminders().forEach((r) => ids.push(r.id));

    // [v7.5.60 G-S5] Maintenance / license alerts too — the modal
    // counts them as unread, so "mark all read" must clear them or
    // the badge never reaches zero.
    vehicles.forEach((vehicle) => {
      const vLogs = vehicleMaintenance.filter((m) => m.vehicleId === vehicle.id);
      getMaintenanceAlerts(vehicle, vLogs, lang).forEach((a) => {
        const coveredByExpiry =
          a.milestone !== '90d' &&
          a.id.startsWith('notif_license_') &&
          Array.from(expiryMaintIds).some((rid) => a.id.startsWith(`notif_license_${rid}_`));
        if (!coveredByExpiry) ids.push(a.id);
      });
    });

    // [v7.6.64] Insurance reminders too — same helper and ids the
    // modal renders, so "mark all read" clears them as well.
    getInsuranceReminders(vehicles, todayStr).forEach((r) => ids.push(r.id));

    // [v7.6.08] Anomaly alerts too — same helper, same ids AND the
    // same per-wallet MMK converter the badge count uses, so "mark
    // all read" clears exactly the alerts the badge counted.
    const markAllWalletMap = buildWalletMap(wallets as any);
    const markAllConvertTx = (t: (typeof transactions)[number], amount: number = t.amount) => {
      const w = markAllWalletMap.get(t.walletId);
      return convertToMMK(amount, (w as any)?.currency, (w as any)?.exchangeRate);
    };
    getAnomalyAlerts(transactions, todayStr, markAllConvertTx).forEach((a) => ids.push(a.id));

    // [phase7] Broadcasts
    activeBroadcasts.forEach((m) => ids.push(`notif_system_${m.id}`));

    if (pendingVersionNotif) {
      ids.push(`notif_version_${pendingVersionNotif}`);
      safeRemoveItem('ngwe_version_notif');
      setPendingVersionNotif(null);
    }

    const cleanedIds = pruneReadNotificationIds(ids);
    setReadNotificationIds(cleanedIds);
    safeSetItem('ngwe_read_notifications', JSON.stringify(cleanedIds));
  };

  const unreadNotificationCount = useMemo(() => {
    // [v7.6.64 repair] In-app alerts OFF zeroes the bell badge: the
    // modal list is gated by the same stored value, so the badge
    // must not count what the modal will not show. The memo also
    // depends on isNotificationModalOpen: the toggle lives inside
    // the modal, and opening/closing it is what re-reads the
    // stored value after a flip (localStorage alone does not
    // re-render App).
    if (!readInAppAlertsEnabled()) return 0;
    // [v7.7.64] Wallet-related alerts follow the pick, exactly
    // like the modal props below; vehicle/shop/system stay.
    const debts = pickScopedDebts;
    const budgets = pickScopedBudgets;
    const transactions = pickScopedTransactions;
    const notifVis = readNotificationVisibility();
    const visible = (id: string, type: Parameters<typeof isNotificationVisible>[2]) =>
      isNotificationVisible(notifVis, id, type);
    const todayStr = localTodayKey || getTodayLocalStr();
    const currentMonthStr = todayStr.substring(0, 7);
    let count = 0;

    // [v7.6.06] Expiry reminders — the same helper and ids the
    // NotificationModal renders, so the bell badge and the modal
    // agree (existing counting mechanism, extended — no second
    // badge system). Computed from local data: guests included.
    const expiryReminders = getExpiryReminders(vehicleMaintenance, debts, todayStr);
    const expiryDebtIds = new Set(expiryReminders.filter((r) => r.kind === 'debt').map((r) => r.recordId));
    const expiryMaintIds = new Set(expiryReminders.filter((r) => r.kind === 'maintenance').map((r) => r.recordId));
    expiryReminders.forEach((r) => {
      if (!readNotificationIds.includes(r.id) && visible(r.id, 'expiry')) count++;
    });

    // Active debts due/overdue (fallback only when not already covered by Expiry Reminders)
    debts.forEach((debt) => {
      if (debt.status === 'active' && !expiryDebtIds.has(debt.id) && debt.dueDate && debt.totalAmount - debt.paidAmount > 0) {
        const isOverdue = debt.dueDate < todayStr;
        const isDueToday = debt.dueDate === todayStr;
        const dueTimestamp = new Date(debt.dueDate).getTime();
        const todayTimestamp = new Date(todayStr).getTime();
        const diffDays = Math.ceil((dueTimestamp - todayTimestamp) / (1000 * 3600 * 24));

        if (isOverdue || isDueToday || (diffDays >= 0 && diffDays <= 3)) {
          const id = `notif_debt_${debt.id}_${debt.dueDate}`;
          if (!readNotificationIds.includes(id) && visible(id, 'debt')) count++;
        }
      }
    });

    // Budget warnings
    // [v7.5.60 C-S49/G-S5] Same math as BudgetAnalyticsView and the
    // NotificationModal: convert foreign currency to MMK, exclude
    // transfers, and the General budget sums the unbudgeted pool
    // (the old code used raw amounts, counted transfers, and could
    // never trigger the General budget — so the badge and the modal
    // disagreed).
    const badgeWalletMap = buildWalletMap(wallets as any);
    const badgeConvertTx = (t: (typeof transactions)[number], amount: number = t.amount) => {
      const w = badgeWalletMap.get(t.walletId);
      return convertToMMK(amount, (w as any)?.currency, (w as any)?.exchangeRate);
    };
    const currentMonthTx = transactions.filter(
      // [v7.6.73] Reconcile lines are corrections: visible in lists, never counted in totals (Design A — absorb via initialBalance, line excluded here like transfers).
      // [v7.6.73] A NON-reconcile record carrying a cat_reconcile split slice stays countable, including its reconcile slice (tx-level exclusion only).
      (t) => t.type === 'expense' && !isTransferTransaction(t) && !isReconcileTransaction(t) && t.date && t.date.startsWith(currentMonthStr)
    );
    // [v7.6.75 4-F1] Multi-category budgets: every category a
    // budget covers counts as explicitly budgeted (same as
    // NotificationModal), so the General pool excludes secondary
    // categories too. The old b.categoryId-only set let secondary
    // spending leak into the General pool.
    const explicitBudgetedCatIds = new Set(
      budgets.flatMap((b) => getBudgetCategoryIds(b)).filter((id) => id !== 'cat_general_unbudgeted')
    );
    const spendingByCategory: Record<string, number> = {};
    currentMonthTx.forEach((t) => {
      getSplitAttribution(t).forEach((slice) => {
        spendingByCategory[slice.categoryId] = (spendingByCategory[slice.categoryId] || 0) + badgeConvertTx(t, slice.amount);
      });
    });
    const generalPoolSpent = currentMonthTx
      .reduce((sum, t) => sum + badgeConvertTx(t, splitAmountMatching(t, (a) => !explicitBudgetedCatIds.has(a.categoryId))), 0);

    const monthlyIncome = transactions
      // [v7.6.73] Reconcile lines are corrections: visible in lists, never counted in totals (Design A — absorb via initialBalance, line excluded here like transfers).
      // [v7.6.73] A NON-reconcile record carrying a cat_reconcile split slice stays countable, including its reconcile slice (tx-level exclusion only).
      .filter((t) => t.type === 'income' && t.date && t.date.startsWith(currentMonthStr) && !isTransferTransaction(t) && !isReconcileTransaction(t))
      .reduce((sum, t) => sum + badgeConvertTx(t), 0);

    budgets.forEach((budget) => {
      const isGeneralBudget = budget.categoryId === 'cat_general_unbudgeted';
      // [v7.6.75 4-F1] Sum spending across ALL categories the budget
      // covers (same as NotificationModal), not just the primary
      // categoryId. Single-category budgets resolve to [categoryId],
      // so their behaviour is unchanged.
      const spent = isGeneralBudget ? generalPoolSpent : getBudgetCategoryIds(budget).reduce((sum, id) => sum + (spendingByCategory[id] || 0), 0);
      // [v6.7e] Percentage budget: value is % of monthly income
      const limit = budget.calcType === 'percentage'
        ? Math.round((monthlyIncome * budget.value) / 100)
        : budget.value;
      if (limit > 0) {
        const percentage = (spent / limit) * 100;
        if (percentage >= 100) {
          const id = `notif_budget_exceeded_${budget.categoryId}_${currentMonthStr}`;
          if (!readNotificationIds.includes(id) && visible(id, 'budget')) count++;
        } else if (percentage >= 80) {
          const id = `notif_budget_warning_${budget.categoryId}_${currentMonthStr}`;
          if (!readNotificationIds.includes(id) && visible(id, 'budget')) count++;
        }
      }
    });

    // Vehicle tire pressure checks
    tirePressureLogs.forEach((log) => {
      if (log.nextCheckDate && log.nextCheckDate <= todayStr) {
        const id = `notif_tire_${log.id}_${log.nextCheckDate}`;
        if (!readNotificationIds.includes(id) && visible(id, 'vehicle')) count++;
      }
    });

    // [v7.5.60 G-S5] Maintenance / license alerts — deduplicate <=30d licenses covered by expiryReminders
    vehicles.forEach((vehicle) => {
      const vLogs = vehicleMaintenance.filter((m) => m.vehicleId === vehicle.id);
      getMaintenanceAlerts(vehicle, vLogs, lang).forEach((a) => {
        const coveredByExpiry =
          a.milestone !== '90d' &&
          a.id.startsWith('notif_license_') &&
          Array.from(expiryMaintIds).some((rid) => a.id.startsWith(`notif_license_${rid}_`));
        if (!coveredByExpiry && !readNotificationIds.includes(a.id) && visible(a.id, 'vehicle')) count++;
      });
    });

    // [v7.5.78 C] Shop-details reminders — one unread count per shop
    // that still needs its details filled.
    shopDetailReminders.forEach((r) => {
      if (!readNotificationIds.includes(shopReminderId(r.key)) && visible(shopReminderId(r.key), 'shop')) count++;
    });

    // [v7.6.64] Insurance reminders — same helper and ids the
    // NotificationModal renders, so the bell badge and the modal
    // agree (vehicles must be in the memo deps, as they already are).
    getInsuranceReminders(vehicles, todayStr).forEach((r) => {
      if (!readNotificationIds.includes(r.id) && visible(r.id, 'vehicle')) count++;
    });

    // [v7.6.08] Anomaly alerts — the same helper, ids and MMK
    // converter the NotificationModal renders, so the bell badge
    // and the modal agree. Computed from local data: guests
    // included. (badgeConvertTx is in scope above, built the same
    // way as the modal's converter.)
    getAnomalyAlerts(transactions, todayStr, badgeConvertTx).forEach((a) => {
      if (!readNotificationIds.includes(a.id) && visible(a.id, 'anomaly')) count++;
    });

    // [phase7] Live broadcasts
    activeBroadcasts.forEach((m) => {
      const id = `notif_system_${m.id}`;
      if (!readNotificationIds.includes(id) && visible(id, 'system')) count++;
    });

    if (pendingVersionNotif && !readNotificationIds.includes(`notif_version_${pendingVersionNotif}`) && visible(`notif_version_${pendingVersionNotif}`, 'system')) count++;

    return count;
  }, [debts, budgets, transactions, tirePressureLogs, readNotificationIds, wallets, vehicles, vehicleMaintenance, activeBroadcasts, alertsRevision, localTodayKey, shopDetailReminders, isNotificationModalOpen, pendingVersionNotif, pickScopedDebts, pickScopedBudgets, pickScopedTransactions]);

    const [pinSettings, setPinSettings] = useState<PinLockSettings>(readPinSettingsFromStorage);
    const pinScopeRef = useRef<string | null>(readActiveScope());
    const [isLocked, setIsLocked] = useState(() => shouldLockWithSettings(readPinSettingsFromStorage()));

    useEffect(() => {
      if (!pinSettings.isEnabled || !pinSettings.pin) {
        setIsPrivacyCurtainActive(false);
        return;
      }
      const handleVisibility = () => {
        if (document.visibilityState === 'hidden') {
          backgroundHiddenAtRef.current = Date.now();
          setIsPrivacyCurtainActive(true);
        } else {
          const hiddenForMs = backgroundHiddenAtRef.current ? Date.now() - backgroundHiddenAtRef.current : 0;
          backgroundHiddenAtRef.current = null;
          if (hiddenForMs > 120_000) {
            setIsLocked(true);
          }
          setIsPrivacyCurtainActive(false);
        }
      };
      document.addEventListener('visibilitychange', handleVisibility);
      return () => document.removeEventListener('visibilitychange', handleVisibility);
    }, [pinSettings.isEnabled, pinSettings.pin]);

    useEffect(() => {
      if (typeof window === 'undefined') return;
      const onScopeChanged = (e: Event) => {
        const detail = (e as CustomEvent<{ nextScope?: string | null }>).detail;
        pinScopeRef.current = detail?.nextScope ?? readActiveScope();

        const nextPin = readPinSettingsFromStorage();
        setPinSettings(nextPin);
        setIsLocked(shouldLockWithSettings(nextPin));
        setIsForgotPinRecovery(false);
        confirmedSharedTxIdsRef.current = new Map();
        prevSharedWalletKeysRef.current = new Set();

        try {
          const savedCloud = safeGetItem('ngwe_cloud_tx_ids');
          setCloudTxIds(savedCloud ? new Set<string>(JSON.parse(savedCloud)) : new Set<string>());
        } catch {
          setCloudTxIds(new Set<string>());
        }
        try {
          const savedRead = safeGetItem('ngwe_read_notifications');
          setReadNotificationIds(savedRead ? JSON.parse(savedRead) : []);
        } catch {
          setReadNotificationIds([]);
        }
      };
      window.addEventListener(STORAGE_SCOPE_CHANGED_EVENT, onScopeChanged);
      return () => window.removeEventListener(STORAGE_SCOPE_CHANGED_EVENT, onScopeChanged);
    }, []);

  // Dynamically synchronize each wallet's balance with all income, expense, and debt records
  const computedWallets = useMemo(() => {
    return syncWalletsWithTransactions(wallets, transactions, debts);
  }, [wallets, transactions, debts]);

  // [v7.6.72] Prune the persisted wallet pick to wallets that still
  // exist (a deleted wallet, or another account's ids left on this
  // device). NEVER while the list is empty: before the cloud list
  // arrives an empty list must not wipe the restored pick. The
  // length check keeps the effect from rewriting storage in a loop
  // — it only writes when an id actually dropped. When pruning
  // empties the pick, the explicit flag resets too (untouched
  // default), so the views fall back to All exactly as a reset.
  useEffect(() => {
    if (computedWallets.length === 0) return;
    const kept = pruneStaleWalletIds(
      globalWalletIds,
      computedWallets.map((w) => w.id),
    );
    if (kept.length !== globalWalletIds.length) {
      setGlobalWalletIds(kept);
      if (kept.length === 0) setHasExplicitGlobalWalletSelection(false);
    }
  }, [computedWallets, globalWalletIds, setGlobalWalletIds, setHasExplicitGlobalWalletSelection]);

  // [v7.7.48] Vehicle duplicate alias (read-side, see
  // utils/categoryCleanUp): whenever state holds a
  // "ကား ပြင်/ထိန်းစရိတ်" category — local, guest, or a cloud
  // snapshot arriving after startup — or a record/budget naming
  // a remembered duplicate id, display it under cat_vehicle.
  // No cloud write or delete happens here; the effect is a no-op
  // once state is clean, so it cannot loop.
  useEffect(() => {
    let remembered: string[] = [];
    try {
      const raw = safeGetItem(VEHICLE_ALIAS_STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      if (Array.isArray(parsed)) remembered = parsed.filter((x) => typeof x === 'string');
    } catch { /* a bad local value never blocks the alias */ }
    const seen = findVehicleDuplicateCategoryIds(categories);
    const union = Array.from(new Set([...remembered, ...seen]));
    if (union.length !== remembered.length) {
      safeSetItem(VEHICLE_ALIAS_STORAGE_KEY, JSON.stringify(union));
    }
    const result = applyVehicleCategoryAlias(categories, transactions, budgets, union);
    if (!result.changed) return;
    if (result.categories !== categories) {
      setCategories(result.categories);
      safeSetItem('ngwe_categories', JSON.stringify(result.categories));
    }
    if (result.transactions.some((t, i) => t !== transactions[i])) {
      setTransactions(result.transactions);
      safeSetItem('ngwe_transactions', JSON.stringify(result.transactions));
    }
    if (result.budgets !== budgets) {
      setBudgets(result.budgets);
      safeSetItem('ngwe_budgets', JSON.stringify(result.budgets));
    }
  }, [categories, transactions, budgets]);

  // Auto-migrate & consolidate redundant legacy categories on app startup
  // [v7.5.74] Fires only for cat_phone or a missing cat_vehicle: the
  // cat_groceries merge was removed, so a stray cat_groceries alone no
  // longer triggers a cleanup run.
  useEffect(() => {
    const hasRedundant = categories.some(
      (c) => c.id === 'cat_phone'
    );
    const hasMissingVehicle = !categories.some(
      (c) => c.id === 'cat_vehicle'
    );

    if (hasRedundant || hasMissingVehicle) {
      const result = mergeAndCleanCategories(
        categories,
        transactions,
        budgets
      );
      if (result.cleanedCategories.length > 0) {
        setCategories(result.cleanedCategories);
        setTransactions(result.updatedTransactions);
        setBudgets(result.updatedBudgets);
        safeSetItem('ngwe_categories', JSON.stringify(result.cleanedCategories));
        safeSetItem('ngwe_transactions', JSON.stringify(result.updatedTransactions));
        safeSetItem('ngwe_budgets', JSON.stringify(result.updatedBudgets));
      }
    }
  }, []);

  // [v7.5.74] Seed the v7.5.74 Vehicle default budget for EXISTING users
  // (new installs get it from INITIAL_* via usePersistedState, and
  // signed-in users also get it from the cloud sync merge — but guests
  // never sync, and a user with no budgets in Firestore gets
  // cloudData.budgets === undefined, so the merge never runs for them).
  // Also renames the grocery category by NAME (see below): the user's
  // live list already split Food ("အစားအသောက်") from groceries, so the
  // grocery record is found by its name, never by id — the repo default
  // cat_food is left untouched and NO new category is created.
  // Condition-based, not a one-time flag, so if a cloud pull restores
  // the old grocery name it is corrected again on the next start.
  // Local-only writes, same as the legacy-category migration above;
  // the next sync-up upserts the renamed category and the new budget
  // to Firestore. Deliberately seeds ONLY the new cat_vehicle budget —
  // never re-adds other defaults the user may have deleted on purpose.
  // Functional setState (not the mount closure) so this composes with
  // the legacy migration effect above instead of clobbering it.
  useEffect(() => {
    setCategories((prev) => {
      // [v7.5.74] Rename the GROCERY category to "အိမ်စျေးသုံးစာရင်း" by
      // name. The live list already has a separate "အစားအသောက်" (Food)
      // category for meals and a separate grocery record named
      // "ကုန်စုံနှင့် စားသောက်ကုန်" (or the old combined
      // "အစားအသောက်နှင့် ကုန်စုံ"); the sync merge overlays the stored
      // name over INITIAL, so only a name-based rename reaches it.
      // Guards — ALL must hold:
      // (i) a separate category named "အစားအသောက်" must exist (this
      //     proves the split already happened and the grocery-named
      //     record really is the grocery side; a new user with only
      //     the combined repo cat_food must NOT be renamed);
      // (ii) no category may already be named "အိမ်စျေးသုံးစာရင်း"
      //      (never create two);
      // (iii) a category named "အစားအသောက်" is NEVER renamed.
      // If BOTH grocery-ish names exist, rename only the one whose
      // subs are grocery subs (market/supermarket/kitchen/store) and
      // leave the other for manual review — never auto-merge.
      const hasFood = prev.some((c) => c.name.trim() === 'အစားအသောက်');
      const alreadyRenamed = prev.some((c) => c.name.trim() === 'အိမ်စျေးသုံးစာရင်း');
      if (!hasFood || alreadyRenamed) return prev;
      const groceryNames = ['ကုန်စုံနှင့် စားသောက်ကုန်', 'အစားအသောက်နှင့် ကုန်စုံ'];
      const candidates = prev.filter((c) => groceryNames.includes(c.name.trim()));
      if (candidates.length === 0) return prev;
      let target = candidates[0];
      if (candidates.length > 1) {
        const groceryScore = (c: { subCategories?: { id: string; name: string }[] }) =>
          (c.subCategories || []).filter(
            (s) =>
              s.id.startsWith('sub_groc_') ||
              s.name.includes('ကုန်စုံ') ||
              s.name.includes('စူပါမားကတ်') ||
              s.name.includes('မီးဖိုချောင်') ||
              s.name.includes('စည်ပင်') ||
              s.name.includes('ဈေး')
          ).length;
        const scored = candidates
          .map((c) => ({ c, score: groceryScore(c) }))
          .sort((a, b) => b.score - a.score);
        // Only rename when one candidate clearly is the grocery side.
        if (scored.length < 2 || scored[0].score === 0 || scored[0].score === scored[1].score) return prev;
        target = scored[0].c;
      }
      const next = prev.map((c) =>
        c.id === target.id
          ? { ...c, name: 'အိမ်စျေးသုံးစာရင်း', nameEn: 'Household Shopping', icon: 'ShoppingBag' }
          : c
      );
      safeSetItem('ngwe_categories', JSON.stringify(next));
      return next;
    });
    setBudgets((prev) => {
      // Add the new Vehicle (fuel) default budget.
      if (prev.some((b) => b.categoryId === 'cat_vehicle')) return prev;
      const vehicleBudget = INITIAL_BUDGETS.find((b) => b.categoryId === 'cat_vehicle');
      if (!vehicleBudget) return prev;
      const next = [...prev, vehicleBudget];
      safeSetItem('ngwe_budgets', JSON.stringify(next));
      return next;
    });
  }, []);

  const showToast = (msg: string, type: ToastType = 'success') => {
    setToastType(type);
    setToastMessage(msg);
  };

  useEffect(() => {
    const onSessionRevoked = () => {
      showToast(
        pick('အခြား device ကနေ ထုတ်လိုက်ပါတယ်', 'Signed out from another device', lang),
        'warning',
      );
    };
    window.addEventListener('ngwe:session-revoked', onSessionRevoked);
    return () => window.removeEventListener('ngwe:session-revoked', onSessionRevoked);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);

  // [v7.7.0] Daily Notes (နေ့စဉ်မှတ်စု) — OPT-IN, default OFF for
  // everyone. The flag is per-device (ngwe_journal_enabled); while
  // off there is no Sidebar item, no calendar marker/panel, no
  // listener and no journal write — only the Settings toggle.
  // Turning it off preserves every entry. Entries are always the
  // signed-in user's own (auth uid), never wallet/workspace scoped.
  // [v7.7.12] iOS keyboard: the visual viewport shrinks and the
  // fixed bottom bar floats up/moves with it. Track keyboard-open
  // via visualViewport and hide the bottom bar only while typing;
  // settled state (keyboard closed) is byte-identical pinning.
  const [keyboardOpen, setKeyboardOpen] = useState(false);
  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;
    const onResize = () => setKeyboardOpen(vv.height < window.innerHeight * 0.75);
    vv.addEventListener('resize', onResize);
    onResize();
    return () => vv.removeEventListener('resize', onResize);
  }, []);
  const [journalEnabled, setJournalEnabled] = useState<boolean>(() => loadJournalEnabled());
  const [journalEditor, setJournalEditor] = useState<{ date: string; entryId?: string; initialText?: string; section?: JournalSectionId } | null>(null);
  // [v7.7.12] Journal app-PIN lock: locked each session while an
  // app PIN is enabled; unlocking once opens list + day panel.
  const [journalUnlocked, setJournalUnlocked] = useState(false);
  // [v7.7.13] Journal-only PIN takes precedence when set; else the
  // app PIN gates as before. Lock again on leaving the journal tab
  // and after 5 minutes unlocked (timeout), and when tab hidden.
  const [journalPinRecord, setJournalPinRecord] = useState(() => loadJournalPin());
  const journalPinHash = journalPinRecord?.hash || pinSettings.pin;
  const journalPinSalt = journalPinRecord?.salt || pinSettings.pinSalt || '';
  const journalHasPin = Boolean(journalPinRecord) || Boolean(pinSettings.isEnabled && pinSettings.pin);
  const journalLocked = journalHasPin && !journalUnlocked;
  useEffect(() => {
    if (!journalUnlocked) return;
    const timer = window.setTimeout(() => setJournalUnlocked(false), 5 * 60 * 1000);
    const onVis = () => { if (document.hidden) setJournalUnlocked(false); };
    document.addEventListener('visibilitychange', onVis);
    return () => { window.clearTimeout(timer); document.removeEventListener('visibilitychange', onVis); };
  }, [journalUnlocked]);
  useEffect(() => {
    if (activeTab !== 'journal') setJournalUnlocked(false);
  }, [activeTab]);
  const handleJournalNotice = useCallback((kind: JournalNoticeKind, count?: number) => {
    if (kind === 'conflict-kept-both') {
      showToast(
        pick('မှတ်စု နှစ်နေရာမှာ ပြင်ထားသောကြောင့် နှစ်ခုလုံး သိမ်းထားပါသည်', 'This note was edited in two places — both copies were kept', lang),
        'warning',
      );
    } else if (kind === 'sync-failed') {
      showToast(
        pick('မှတ်စု Cloud သို့ မပို့နိုင်သေးပါ — စက်ထဲမှာ သိမ်းထားပါသည်', 'Note not synced yet — saved on this device', lang),
        'warning',
      );
    } else if (kind === 'import-skipped-deleted') {
      showToast(
        pickTpl('ဖျက်ပြီးသား မှတ်စု {0} ခုကို ပြန်မထည့်ဘဲ ကျော်သွားပါသည်', 'Skipped {0} previously deleted note(s) — they were not restored', lang, count || 0),
        'warning',
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);
  const journal = useJournal({
    enabled: journalEnabled,
    uid: user?.uid || null,
    isGuest: isGuestSession || !user,
    onNotice: handleJournalNotice,
  });
  const handleSetJournalEnabled = (next: boolean) => {
    const at = Date.now();
    saveJournalEnabled(next);
    saveJournalEnabledAt(at);
    setJournalEnabled(next);
    // [v7.7.13] Sync the on/off flag itself: queued root-doc write
    // (offline-safe, retries) for signed-in users; guest local-only.
    if (user?.uid && !isGuestSession) {
      writeUserDocFields(user.uid, 'journalEnabled', {
        journalEnabled: next,
        journalEnabledUpdatedAt: at,
      });
    }
    if (!next) {
      setJournalEditor(null);
      if (activeTab === 'journal') setActiveTab('dashboard');
    }
  };
  // [v7.7.13] Adopt the cloud journal on/off flag live (no reload):
  // onSnapshot on users/{uid}, LWW by timestamp, cloud truth.
  useEffect(() => {
    if (!user?.uid || isGuestSession || isPostgresEngine()) return;
    const uid = user.uid;
    const unsub = onSnapshot(doc(db, 'users', uid), (snap) => {
      const data = snap.exists() ? (snap.data() as Record<string, unknown>) : {};
      const decision = decideJournalEnabledSnapshot({
        cloudValue: data.journalEnabled,
        cloudAt: data.journalEnabledUpdatedAt,
        localEnabled: loadJournalEnabled(),
        localAt: loadJournalEnabledAt(),
        ownWritePending: isUserDocWritePending(uid, 'journalEnabled'),
      });
      if (decision.action === 'adopt') {
        saveJournalEnabled(decision.enabled);
        saveJournalEnabledAt(decision.at);
        setJournalEnabled(decision.enabled);
        if (!decision.enabled) setJournalEditor(null);
      } else if (decision.action === 'upload-local') {
        saveJournalEnabledAt(decision.at);
        writeUserDocFields(uid, 'journalEnabled', {
          journalEnabled: decision.enabled,
          journalEnabledUpdatedAt: decision.at,
        });
      }
    }, () => { /* offline: local flag stands, queue retries writes */ });
    return unsub;
  }, [user?.uid, isGuestSession]);
  // Journal tab exists only while enabled.
  useEffect(() => {
    if (!journalEnabled && activeTab === 'journal') setActiveTab('dashboard');
  }, [journalEnabled, activeTab]);
  useEffect(() => {
    if (journalEnabled && activeTab === 'journal' && user) {
      void journal.loadListPage();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [journalEnabled, activeTab, user?.uid]);
  const journalEditorEntry: JournalEntry | null = journalEditor?.entryId
    ? journal.entries.find((entry) => entry.id === journalEditor.entryId) || null
    : null;
  // [v7.7.12] Bookmark toggle edits the reserved #fav tag in the
  // entry text through the normal update path (revision-checked,
  // conflict keep-both unchanged).
  const handleToggleJournalBookmark = (entry: JournalEntry) => {
    journal.updateEntry(
      entry.id,
      { date: entry.date, text: toggleBookmarkInText(entry.text) },
      entry.revision,
    );
  };
  // [v7.7.13] Tag rename/delete rewrite the tag token in every
  // affected entry through the normal revision-checked update path.
  const handleRenameJournalTag = (from: string, to: string) => {
    for (const entry of journal.entries) {
      const next = renameTagInText(entry.text, from, to);
      if (next !== entry.text) journal.updateEntry(entry.id, { date: entry.date, text: next }, entry.revision);
    }
  };
  const handleDeleteJournalTag = (tag: string) => {
    for (const entry of journal.entries) {
      const next = deleteTagInText(entry.text, tag);
      if (next !== entry.text && next.trim()) journal.updateEntry(entry.id, { date: entry.date, text: next }, entry.revision);
    }
  };
  // [v7.7.23] Planner: plan items ride the journal entry path
  // (#plan marker), so sync/tombstone/conflict/PIN/off are inherited.
  // [v7.7.57] Repeat / reminder / priority ride the plan's own
  // text token (journalInsights): same entry shape, same sync,
  // tombstone, PIN and off contracts, nothing stored anywhere new.
  const handleCreatePlan = (date: string, title: string, note: string, meta?: PlanMeta, subtasks?: PlanSubtask[]) => {
    journal.createEntry(date, buildPlanText(title, note, false, withPlanAnchor(meta || EMPTY_PLAN_META, date, false), subtasks));
  };
  const handleUpdatePlan = (entry: JournalEntry, date: string, title: string, note: string, meta?: PlanMeta, subtasks?: PlanSubtask[]) => {
    journal.updateEntry(entry.id, { date, text: buildPlanText(title, note, planIsDone(entry), withPlanAnchor(meta || EMPTY_PLAN_META, date, date === entry.date), subtasks) }, entry.revision);
  };
  // [v7.7.74] Sub To Do tick: one checklist line flipped inside
  // the same plan entry, through the normal revision-checked
  // update path — sync/conflict/PIN inherited, nothing new stored.
  const handleTogglePlanSubtask = (entry: JournalEntry, index: number) => {
    const text = togglePlanSubtaskText(entry.text, index);
    if (text !== entry.text) journal.updateEntry(entry.id, { date: entry.date, text }, entry.revision);
  };
  const handleTogglePlanDone = (entry: JournalEntry) => {
    const wasDone = planIsDone(entry);
    const result = journal.updateEntry(entry.id, { date: entry.date, text: togglePlanDoneText(entry.text) }, entry.revision);
    // Ticking a repeating plan done spawns its next occurrence
    // exactly once: the id is deterministic (source + next date),
    // so untick/re-tick, a sync replay or a second device can
    // never duplicate it, and a deleted occurrence stays deleted.
    if (!wasDone && result.status === 'saved') {
      const next = buildNextPlanOccurrence(entry);
      if (next) journal.createEntry(next.date, next.text, { id: next.id, createdAt: next.createdAt });
    }
  };
  // [v7.7.57] In-app plan reminders only: checked on open and
  // every minute while open. A browser notification is shown
  // ONLY when permission was already granted (showWebNotification
  // never prompts; no push subscription, no VAPID, no server) —
  // a closed app sends nothing, and the (i) note says so. PIN
  // locked, app locked or Daily Notes off = no check, no title
  // anywhere. One reminder per plan per day (local dedup list).
  useEffect(() => {
    if (!journalEnabled || journalLocked || isLocked) return;
    const check = () => {
      if (getNotificationPermissionSafe() !== 'granted') return;
      const now = new Date();
      const today = getLocalDateString(now);
      const nowTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      const due = duePlanReminders(journal.entries, today, nowTime);
      if (due.length === 0) return;
      let shown: string[] = [];
      try { shown = JSON.parse(safeGetItem('ngwe_plan_reminders_shown') || '[]'); } catch { shown = []; }
      shown = (Array.isArray(shown) ? shown : []).filter((k) => typeof k === 'string' && k.startsWith(`${today}:`));
      const fresh = due.filter((e) => !shown.includes(`${today}:${e.id}`));
      if (fresh.length === 0) return;
      for (const entry of fresh) {
        shown.push(`${today}:${entry.id}`);
        void showWebNotification(lang === 'my' ? 'အစီအစဉ် သတိပေးချက်' : 'Plan reminder', {
          body: parsePlan(entry).title,
          tag: `plan-${entry.id}`,
        });
      }
      safeSetItem('ngwe_plan_reminders_shown', JSON.stringify(shown));
    };
    check();
    const timer = window.setInterval(check, 60 * 1000);
    return () => window.clearInterval(timer);
  }, [journalEnabled, journalLocked, isLocked, journal.entries, lang]);
  const handleConvertPlan = (entry: JournalEntry) => {
    journal.updateEntry(entry.id, { date: entry.date, text: convertPlanToJournalText(entry.text) }, entry.revision);
    showToast(lang === 'my' ? 'မှတ်စုအဖြစ် ပြောင်းပြီးပါပြီ' : 'Moved to journal');
  };
  const handleDeleteJournalEntry = (entry: JournalEntry) => {
    const dateLabel = formatJournalDateLabel(entry.date, lang);
    const message = isPlanEntry(entry)
      ? pickTpl('{0} နေ့က အစီအစဉ်ကို ဖျက်မလား? ပြန်ယူ၍ မရပါ။', 'Delete the plan for {0}? This cannot be undone.', lang, dateLabel)
      : pickTpl('{0} နေ့က မှတ်စုကို ဖျက်မလား? ပြန်ယူ၍ မရပါ။', 'Delete the note from {0}? This cannot be undone.', lang, dateLabel);
    if (!window.confirm(message)) return;
    journal.deleteEntry(entry.id);
    if (journalEditor?.entryId === entry.id) setJournalEditor(null);
    showToast(pick('မှတ်စု ဖျက်ပြီးပါပြီ', 'Note deleted', lang));
  };
  // [v7.7.2 F-02] Browser/Android back: close the top modal, else
  // return to the dashboard tab, else leave the app. One sentinel
  // history entry is kept armed (see utils/backNavigation). The
  // latest state rides in a ref so the listener subscribes once.
  const backStateRef = useRef<{ openModals: string[]; activeTab: string; blocking: boolean }>({
    openModals: [],
    activeTab: 'dashboard',
    blocking: false,
  });
  backStateRef.current = {
    // TOPMOST first.
    openModals: [
      journalEditor && 'journalEditor',
      isSearchModalOpen && 'search',
      isTxModalOpen && 'tx',
      isRepaymentModalOpen && 'repayment',
      isDebtModalOpen && 'debt',
      isReconcileModalOpen && 'reconcile',
      isPinSetupModalOpen && 'pinSetup',
      isAccountModalOpen && 'account',
      isPremiumModalOpen && 'premium',
      isNotificationModalOpen && 'notification',
      isUserGuideModalOpen && 'guide',
      isPrivacyModalOpen && 'privacy',
      isShareAppModalOpen && 'share',
      isVersionHistoryModalOpen && 'versionHistory',
      isAuthModalOpen && 'auth',
      isAdminPanelOpen && 'admin',
      isDatabaseTrackerOpen && 'databaseTracker',
      isSyncHealthModalOpen && 'syncHealth',
      isSyncStatusDrawerOpen && 'syncStatusDrawer',
      isSidebarOpen && 'sidebar',
    ].filter(Boolean) as string[],
    activeTab,
    // Back must never clear a PIN (forgot-PIN recovery) or dismiss
    // the guest-migration choice / version-update notice.
    blocking: isLocked || isForgotPinRecovery || !!guestMigrationSummary || showWhatsNew,
  };
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const closers: Record<string, () => void> = {
      journalEditor: () => setJournalEditor(null),
      search: () => setIsSearchModalOpen(false),
      tx: () => setIsTxModalOpen(false),
      repayment: () => setIsRepaymentModalOpen(false),
      debt: () => setIsDebtModalOpen(false),
      reconcile: () => setIsReconcileModalOpen(false),
      pinSetup: () => setIsPinSetupModalOpen(false),
      account: () => setIsAccountModalOpen(false),
      premium: () => setIsPremiumModalOpen(false),
      notification: () => setIsNotificationModalOpen(false),
      guide: () => setIsUserGuideModalOpen(false),
      privacy: () => setIsPrivacyModalOpen(false),
      share: () => setIsShareAppModalOpen(false),
      versionHistory: () => setIsVersionHistoryModalOpen(false),
      auth: () => setIsAuthModalOpen(false),
      admin: () => setIsAdminPanelOpen(false),
      databaseTracker: () => setIsDatabaseTrackerOpen(false),
      syncHealth: () => setIsSyncHealthModalOpen(false),
      syncStatusDrawer: () => setIsSyncStatusDrawerOpen(false),
      sidebar: () => setIsSidebarOpen(false),
    };
    const arm = () => {
      try { window.history.pushState({ ngweBackSentinel: true }, ''); } catch { /* non-browser */ }
    };
    arm();
    const onPopState = () => {
      const action = decideBackAction(backStateRef.current);
      if (shouldRearmSentinel(action)) arm();
      if (action.type === 'close-modal') closers[action.id]?.();
      else if (action.type === 'tab') setActiveTab(action.tab);
      else if (action.type === 'exit') {
        // The sentinel was consumed; one more back actually leaves.
        try { window.history.back(); } catch { /* already leaving */ }
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const showUndoToast = (msg: string, onUndo: () => void, duration = 6000) => {
    const id = `undo_toast_${Date.now()}_${Math.random().toString(36).slice(2)}`;
    setUndoToasts((previous) => [...previous, { id, message: msg, onUndo, duration }]);
  };

  // [v7.5.60 G-M6] One Toast element rendered above EVERY return
  // (language picker / loading / login / lock included) so PIN-set
  // and login toasts are actually visible instead of unmounting
  // with the main shell.
  const toastElement = (
    <>
      {toastMessage && <Toast message={toastMessage} type={toastType} dismissLabel={pick('ပိတ်မည်', 'Dismiss', lang)} onClose={() => setToastMessage(null)} />}
      {undoToasts.map((entry, index) => (
        <Toast
          key={entry.id}
          message={entry.message}
          type="warning"
          duration={entry.duration}
          dismissLabel={pick('ပိတ်မည်', 'Dismiss', lang)}
          actionLabel={pick('ပြန်ယူမည်', 'Undo', lang)}
          onAction={() => {
            setUndoToasts((previous) => previous.filter((item) => item.id !== entry.id));
            entry.onUndo();
          }}
          dismissible={false}
          offsetBottom={96 + (index + (toastMessage ? 1 : 0)) * 76}
          onClose={() => setUndoToasts((previous) => previous.filter((item) => item.id !== entry.id))}
        />
      ))}
    </>
  );

  const sharedInfoModalsElement = (
    <React.Suspense fallback={null}>
      {isPrivacyModalOpen && (
        <PrivacyModal
          isOpen={isPrivacyModalOpen}
          onClose={() => setIsPrivacyModalOpen(false)}
          lang={lang}
          logoStyle={logoStyle}
        />
      )}
      {isUserGuideModalOpen && (
        <UserGuideModal
          isOpen={isUserGuideModalOpen}
          onClose={() => setIsUserGuideModalOpen(false)}
          lang={lang}
          logoStyle={logoStyle}
          onNavigateTab={(tab) => {
            setIsUserGuideModalOpen(false);
            setActiveTab(tab);
          }}
        />
      )}
    </React.Suspense>
  );

  // [v7.5.60 G-S7/S-105] First-launch PWA install modal waits ~30s
  // so the user sees the Dashboard first instead of a modal 1.5s
  // after entry. The prompt component itself still owns "first
  // launch ever" + snooze/dismiss rules; this only delays its first
  // mount. Launches where it was already dismissed once mount
  // immediately, so the bottom banner timing is unchanged.
  const [pwaPromptReady, setPwaPromptReady] = useState<boolean>(() => {
    try {
      return !!(
        safeGetItem('pwa_install_dismissed_time') ||
        safeGetItem('ngwe_pwa_install_dismissed_time')
      );
    } catch {
      return false;
    }
  });
  useEffect(() => {
    if (pwaPromptReady || (!user && !isGuestSession)) return;
    const t = setTimeout(() => setPwaPromptReady(true), 30000);
    return () => clearTimeout(t);
  }, [pwaPromptReady, user, isGuestSession]);

  const {
    handleManualSyncUp,
    handleFullManualSync,
    handleForcePushAll,
    handleForcePullAll,
    handleManualSyncDown,
  } = useSyncOperations({
    user,
    activeWorkspaceId,
    plan,
    lang,
    showToast,
    setIsAuthModalOpen,
    setIsAccountModalOpen,
    transactions,
    debts,
    computedWallets,
    categories,
    budgets,
    shops,
    vehicles,
    fuelLogs,
    vehicleMaintenance,
    tirePressureLogs,
    setTransactions,
    setDebts,
    setWallets,
    setCategories,
    setBudgets,
    setShops,
    setVehicles,
    setFuelLogs,
    setVehicleMaintenance,
    setTirePressureLogs,
    cloudTxIds,
    setCloudTxIds,
    syncDataToCloud,
    pullDataFromCloud,
    handleUpdateConfirmedCloudTxIds,
  });


  // Cloud listeners (Phase 8) — 10 onSnapshot subscriptions
  useCloudListeners({
    user,
    activeWorkspaceId,
    activeTab,
    plan,
    transactions,
    debts,
    computedWallets,
    categories,
    budgets,
    shops,
    vehicles,
    fuelLogs,
    vehicleMaintenance,
    tirePressureLogs,
    setTransactions,
    setWallets,
    setDebts,
    setCategories,
    setBudgets,
    setShops,
    setVehicles,
    setFuelLogs,
    setVehicleMaintenance,
    setTirePressureLogs,
    setCloudTxIds,
    syncDataToCloud,
    debtLocalWriteRef,
    walletsLatestRef,
  });

  // ⚠️ REMOVED (v5.3.32): Auto-tick that re-enqueued any local tx missing
  // from cloudTxIds caused a deletion resurrection loop across devices.
  // syncQueue is now the sole source of pending writes.

  // Centralized Debounced Cloud Synchronization Layer
  // Note: Direct user mutations (add/update/delete) write to Firestore instantly per-document.
  // Full-collection batch sync is reserved for initial load or manual user sync button.

    // =============================================================
  // iOS PWA: Flush pending writes before app goes to background
  // =============================================================
  // iOS PWA suspends the app almost immediately when it goes to
  // background. If Firestore has pending writes, they may be lost.
  // We listen to visibilitychange and pagehide to force flush.
  // =============================================================
  useEffect(() => {
    if (typeof document === 'undefined') return;

    const flushPendingWrites = async () => {
      try {
        const { waitForPendingWrites } = await import('firebase/firestore');
        await Promise.race([
          waitForPendingWrites(db),
          new Promise((resolve) => setTimeout(resolve, 3000)), // 3s max
        ]);
        console.log('[iOS PWA] Pending writes flushed');
      } catch (err) {
        console.warn('[iOS PWA] Flush pending writes notice:', err);
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        // Fire and forget — don't await, iOS may kill us
        flushPendingWrites();
      }
    };

    const handlePageHide = () => {
      flushPendingWrites();
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('pagehide', handlePageHide);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('pagehide', handlePageHide);
    };
  }, []);
  
  // Track Visitor & Guest Session
  useEffect(() => {
    // Only track once initial auth resolution has completed
    if (loading) return;
    trackVisitorSession(user);
  }, [user, loading]);

  // [v7.5.56] REMOVED: the old self-healing effect that called
  // addCollaborator() to backfill the root collaborators array.
  // addCollaborator no longer writes that array (AuthContext worker),
  // so the effect was a harmless no-op — removed rather than left as
  // dead code implying a backfill still happens. Wallet sharing now
  // relies on per-wallet sharedWith + sharedWalletRefs, not the root
  // collaborators array.

  // Global search shortcut (⌘K / Ctrl+K)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchModalOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

    useEffect(() => {
    safeSetItem('ngwe_transactions', JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    safeSetItem('ngwe_debts', JSON.stringify(debts));
  }, [debts]);

  useEffect(() => {
    safeSetItem('ngwe_wallets', JSON.stringify(wallets));
  }, [wallets]);

  useEffect(() => {
    safeSetItem('ngwe_shops', JSON.stringify(shops));
  }, [shops]);

  useEffect(() => {
    safeSetItem('ngwe_budgets', JSON.stringify(budgets));
  }, [budgets]);

  // [phase1-fix] Detect un-migrated local Guest data when a user signs in
  useEffect(() => {
    if (loading || !user?.uid) {
      setGuestMigrationSummary(null);
      return;
    }
    const summary = inspectGuestMigrationData(user.uid);
    setGuestMigrationSummary(summary);
  }, [loading, user?.uid]);

  const handleMergeGuestData = async () => {
    if (!user?.uid || !guestMigrationSummary) return;
    setIsMigratingGuestData(true);
    try {
      const uid = user.uid;
      const { merged, addedEntities } = mergeGuestSnapshotIntoAccount(
        guestMigrationSummary.snapshot,
        {
          transactions,
          debts,
          wallets: computedWallets,
          categories,
          budgets,
          shops,
          vehicles,
          fuelLogs,
          vehicleMaintenance,
          tirePressureLogs,
          journalEntries: journalEnabled ? journal.entries : [],
        },
        uid
      );

      setTransactions(merged.transactions);
      safeSetItem('ngwe_transactions', JSON.stringify(merged.transactions));
      setDebts(merged.debts);
      safeSetItem('ngwe_debts', JSON.stringify(merged.debts));
      setWallets(merged.wallets);
      safeSetItem('ngwe_wallets', JSON.stringify(merged.wallets));
      setCategories(merged.categories);
      safeSetItem('ngwe_categories', JSON.stringify(merged.categories));
      setBudgets(merged.budgets);
      safeSetItem('ngwe_budgets', JSON.stringify(merged.budgets));
      setShops(merged.shops);
      safeSetItem('ngwe_shops', JSON.stringify(merged.shops));
      setVehicles(merged.vehicles);
      safeSetItem('ngwe_vehicles', JSON.stringify(merged.vehicles));
      setFuelLogs(merged.fuelLogs);
      safeSetItem('ngwe_fuel_logs', JSON.stringify(merged.fuelLogs));
      setVehicleMaintenance(merged.vehicleMaintenance);
      safeSetItem('ngwe_vehicle_maintenance', JSON.stringify(merged.vehicleMaintenance));
      setTirePressureLogs(merged.tirePressureLogs);
      safeSetItem('ngwe_tire_logs', JSON.stringify(merged.tirePressureLogs));
      const savingsResult = migrateGuestSavingsToUid(guestMigrationSummary.snapshot, uid);

      const batchOps: Array<{
        entityType: any;
        entityId: string;
        operation: 'upsert';
        targetUid: string;
        data: any;
      }> = [];
      addedEntities.transactions.forEach((tx) =>
        batchOps.push({ entityType: 'transactions', entityId: tx.id, operation: 'upsert', targetUid: uid, data: { ...tx, userId: uid } })
      );
      addedEntities.debts.forEach((d) =>
        batchOps.push({ entityType: 'debts', entityId: d.id, operation: 'upsert', targetUid: uid, data: { ...d, userId: uid } })
      );
      addedEntities.wallets
        .filter((w) => !w.isSharedFromOther && !w.id.startsWith('shared_'))
        .forEach((w) =>
          batchOps.push({ entityType: 'wallets', entityId: w.id, operation: 'upsert', targetUid: uid, data: { ...w, userId: uid } })
        );
      addedEntities.categories.forEach((c) =>
        batchOps.push({ entityType: 'categories', entityId: c.id, operation: 'upsert', targetUid: uid, data: { ...c, userId: uid } })
      );
      addedEntities.budgets.forEach((b) =>
        batchOps.push({ entityType: 'budgets', entityId: b.categoryId, operation: 'upsert', targetUid: uid, data: { ...b, userId: uid } })
      );
      addedEntities.shops.forEach((s) =>
        batchOps.push({ entityType: 'shops', entityId: s.id, operation: 'upsert', targetUid: uid, data: { ...s, userId: uid } })
      );
      addedEntities.vehicles.forEach((v) =>
        batchOps.push({ entityType: 'vehicles', entityId: v.id, operation: 'upsert', targetUid: uid, data: { ...v, userId: uid } })
      );
      addedEntities.fuelLogs.forEach((f) =>
        batchOps.push({ entityType: 'fuelLogs', entityId: f.id, operation: 'upsert', targetUid: uid, data: { ...f, userId: uid } })
      );
      addedEntities.vehicleMaintenance.forEach((m) =>
        batchOps.push({ entityType: 'vehicleMaintenance', entityId: m.id, operation: 'upsert', targetUid: uid, data: { ...m, userId: uid } })
      );
      addedEntities.tirePressureLogs.forEach((t) =>
        batchOps.push({ entityType: 'tirePressureLogs', entityId: t.id, operation: 'upsert', targetUid: uid, data: { ...t, userId: uid } })
      );
      // [v7.7.0] Guest Daily Notes merge ONLY on this explicit
      // choice and ONLY while Daily Notes is enabled on this
      // device. While off: no journal upload, guest notes stay in
      // guest scope untouched (clearGuestMigratedData keepJournal).
      if (journalEnabled && addedEntities.journalEntries.length > 0) {
        await journal.importEntries(addedEntities.journalEntries);
      }

      if (batchOps.length > 0) {
        syncQueue.enqueueBatch(batchOps);
      }

      // [v7.7.2 B-05] The guest copy is cleared only after the cloud
      // sync attempt, and the toast tells the truth about its result:
      // merged-and-uploaded vs merged-locally-and-queued.
      const cloudOk = await syncDataToCloud(
        merged.transactions,
        merged.debts,
        merged.wallets.filter((w) => !w.isSharedFromOther && !w.id.startsWith('shared_')),
        merged.categories,
        merged.budgets,
        plan,
        uid,
        merged.shops,
        merged.vehicles,
        merged.fuelLogs,
        merged.vehicleMaintenance,
        merged.tirePressureLogs,
        true,
        cloudTxIds
      );

      clearGuestMigratedData({ keepJournal: !journalEnabled }); // [v7.7.0] journal off: guest notes stay
      setGuestMigrationSummary(null);
      const savingsNote = savingsResult.keptAccountKeys.length > 0
        ? (pick('\n⚠️ ဧည့်သည်စုငွေအချို့ အကောင့်ထဲရှိ စုငွေနှင့် မတူသဖြင့် အကောင့်ထဲကဟာကိုသာ ထားခဲ့ပါသည်', '\n⚠️ Some guest savings differed from your account savings — the account version was kept', lang))
        : '';
      showToast(
        (cloudOk
          ? (pick('✓ ဧည့်သည်ဒေတာများကို အကောင့်ထဲသို့ အောင်မြင်စွာ ပေါင်းထည့်ပြီးပါပြီ', '✓ Guest records merged into your account', lang))
          : (pick('ဧည့်သည်ဒေတာများကို စက်ထဲတွင် ပေါင်းထည့်ပြီးပါပြီ — Cloud သို့ တင်ရန် စောင့်ဆိုင်းနေပါသည် (အင်တာနက် ရလျှင် အလိုအလျောက် တင်ပါမည်)', 'Guest records merged on this device — cloud upload is queued and will finish when you are back online', lang))) + savingsNote,
        cloudOk && !savingsNote ? undefined : 'warning'
      );
    } catch (err) {
      console.error('Guest migration failed:', err);
      showToast(
        pick('⚠️ ဒေတာပေါင်းထည့်ရာတွင် အမှားရှိပါသည် — စက်ထဲတွင် မပျောက်ဘဲ ကျန်နေသေးပါသည်', '⚠️ Could not complete merge — your guest records are still safe on this device', lang),
        'error'
      );
    } finally {
      setIsMigratingGuestData(false);
    }
  };

  const handleKeepGuestSeparate = () => {
    if (user?.uid && guestMigrationSummary) {
      dismissGuestMigrationForUid(user.uid, guestMigrationSummary.signature);
    }
    setGuestMigrationSummary(null);
  };

  useEffect(() => {
    if (pinScopeRef.current !== readActiveScope()) return;
    safeSetItem('ngwe_pin', JSON.stringify(pinSettings));
  }, [pinSettings]);

  // Auto-repair missing wallet IDs and ensure legacy transfers are marked with isTransfer: true
  useEffect(() => {
    if (wallets.length === 0 || transactions.length === 0) return;
    // [v7.7.23 DATA LOSS] Recovery on load: a zeroed record
    // whose items/splits/unitPrice still carry the money gets
    // its amount recomputed locally (cloud copy heals via the
    // listener repair push). No source -> stays 0, never invented.
    const amountRepaired = transactions.map((tx) => repairTransactionAmount(tx));
    const { repaired, hasChanges } = repairOrphanedTransactions(amountRepaired, wallets);
    if ((hasChanges || !areArraysEqual(transactions, amountRepaired)) && !areArraysEqual(transactions, repaired)) {
      setTransactions(repaired);
      safeSetItem('ngwe_transactions', JSON.stringify(repaired));
    }
  }, [wallets, transactions]);

  // [v7.0.6 SAFE] Strip deprecated custom category from local React state (read-only, no Firestore writes)
  const customCatCleanupRef = useRef(false);
  useEffect(() => {
    if (customCatCleanupRef.current) return;
    if (!user?.uid) return;
    customCatCleanupRef.current = true;
    const CUSTOM_ID = 'cat_custom_1789797767607';
    const TARGET_ID = 'cat_vehicle';

    setCategories((prev) => {
      if (!prev.some((c) => c.id === CUSTOM_ID)) return prev;
      const next = prev.filter((c) => c.id !== CUSTOM_ID);
      safeSetItem('ngwe_categories', JSON.stringify(next));
      return next;
    });
    setTransactions((prev) => {
      let changed = false;
      const next = prev.map((t) => {
        if (t.category === CUSTOM_ID) { changed = true; return { ...t, category: TARGET_ID }; }
        return t;
      });
      if (!changed) return prev;
      safeSetItem('ngwe_transactions', JSON.stringify(next));
      return next;
    });
    setBudgets((prev) => {
      let changed = false;
      const next = prev.map((b) => {
        if (b.categoryId === CUSTOM_ID) { changed = true; return { ...b, id: TARGET_ID, categoryId: TARGET_ID }; }
        return b;
      });
      if (!changed) return prev;
      safeSetItem('ngwe_budgets', JSON.stringify(next));
      return next;
    });
  }, [user?.uid]);

  // [v6.1.11] One-shot auto-migration: link legacy debt repayments → transactionId
  useEffect(() => {
    if (migratedRepaymentsRef.current) return;
    if (debts.length === 0 || transactions.length === 0) return;

    let changed = false;
    const updatedDebts = debts.map((d) => {
      if (!d.repayments || d.repayments.length === 0) return d;
      const isReceivable = d.type === 'receivable';
      const expectedType = isReceivable ? 'income' : 'expense';
      const expectedCat = isReceivable ? 'cat_debt_repayment' : 'cat_debt_payment';
      let debtChanged = false;

      const updatedRepayments = d.repayments.map((r) => {
        if (r.transactionId) return r;
        const matched = transactions.find(
          (t) =>
            t.type === expectedType &&
            t.category === expectedCat &&
            t.amount === r.amount &&
            t.date === r.date &&
            t.walletId === r.walletId &&
            (t.note || '').includes(d.personName)
        );
        if (matched) {
          debtChanged = true;
          return { ...r, transactionId: matched.id };
        }
        return r;
      });

      if (debtChanged) {
        changed = true;
        return { ...d, repayments: updatedRepayments };
      }
      return d;
    });

    migratedRepaymentsRef.current = true;

    if (changed) {
      setDebts(updatedDebts);
      safeSetItem('ngwe_debts', JSON.stringify(updatedDebts));
      console.log('[v6.1.11] Migrated legacy debt repayments → transactionId links');
      if (user?.uid) {
        const targetUid = activeWorkspaceId || user.uid;
        updatedDebts.forEach((d) => {
          // [v7.5.55 E5] Background migration write — local state is
          // already updated; log a warning instead of fake success.
          safeSetDoc(doc(db, 'users', targetUid, 'debts', d.id), {
            ...d,
            userId: targetUid,
          }, { merge: true }).then((ok) => {
            if (!ok) console.warn('[v6.1.11] Debt migration cloud write rejected for', d.id);
          });
        });
      }
    }
  }, [debts.length, transactions.length]);

  // Lazy-subscribed public_shops stream: only activated once the user opens
  // Shops, Analytics/Compare, or the Transaction entry modal (saves 1,178+ cold-boot doc reads).
  const shouldLoadPublicShops = Boolean(
    visitedTabs.shops ||
      visitedTabs.analytics ||
      visitedTabs.reports ||
      visitedTabs.compare ||
      isTxModalOpen
  );

  useEffect(() => {
    if (!shouldLoadPublicShops) return;
    const q = query(collection(db, 'public_shops'));
    const unsub = onSnapshot(
      q,
      (snap) => {
        const list = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<PublicShop, 'id'>),
        })) as PublicShop[];
        setPublicShopsFull(list);
        setPublicShopsLoaded(true);
      },
      () => {
        setPublicShopsFull([]);
        setPublicShopsLoaded(true);
      }
    );
    return () => unsub();
  }, [shouldLoadPublicShops]);

  // [v7.6.24] Shared custom units for the unit selects (see the
  // publicShopsFull listener above for the pattern). On error the
  // list stays empty and the selects fall back to the device-local
  // list — no new error UI, no loading state.
  useEffect(() => {
    const q = query(collection(db, 'public_units'));
    const unsub = onSnapshot(
      q,
      (snap) => {
        setSharedUnits(collectSharedUnits(snap.docs.map((d) => (d.data() as any).value)));
        setSharedUnitsLoaded(true);
      },
      () => {
        setSharedUnits([]);
        setSharedUnitsLoaded(true);
        setSharedUnitsLoadFailed(true);
      }
    );
    return () => unsub();
  }, []);

  // [v7.6.71] Retry sharing local custom units that never reached
  // `public_units`. Save-time publish (TransactionModal /
  // ShopsView / VehiclesView) fires ONCE per new-vs-local unit
  // and never retries: a unit whose single attempt failed
  // (offline, denied, too long) sat in localStorage forever and
  // never appeared anywhere else. This effect re-publishes every
  // local custom missing from the loaded shared list — once per
  // missing set, and again when connectivity returns or the tab
  // becomes visible (the attempted signature is cleared then).
  // It never shows UI and never gates anything; the save-time
  // calls stay as the fast path.
  const sharedUnitsRetryAttemptedRef = useRef<string | null>(null);
  const [sharedUnitsRetryTick, setSharedUnitsRetryTick] = useState(0);
  useEffect(() => {
    const kick = () => {
      sharedUnitsRetryAttemptedRef.current = null;
      setSharedUnitsRetryTick((t) => t + 1);
    };
    const onVisible = () => {
      if (document.visibilityState === 'visible') kick();
    };
    window.addEventListener('online', kick);
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.removeEventListener('online', kick);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, []);
  useEffect(() => {
    // The retry tick is a dep only: the online/visible listeners
    // bump it to re-run this effect after clearing the signature.
    void sharedUnitsRetryTick;
    if (!user?.uid || !sharedUnitsLoaded || sharedUnitsLoadFailed) return;
    let local: unknown = null;
    try {
      // App does not own this list (each unit surface persists
      // it) — read the raw localStorage value defensively.
      const raw = window.localStorage.getItem('ngwe_custom_units');
      local = raw ? JSON.parse(raw) : null;
    } catch {
      return;
    }
    if (!Array.isArray(local)) return;
    const missing = missingSharedUnits(local, sharedUnits);
    if (missing.length === 0) return;
    const signature = user.uid + '|' + missing.join('\n');
    if (sharedUnitsRetryAttemptedRef.current === signature) return;
    sharedUnitsRetryAttemptedRef.current = signature;
    void publishSharedUnits(
      missing,
      user.uid,
      user.email || user.displayName || 'အသုံးပြုသူ',
    );
  }, [user?.uid, sharedUnitsLoaded, sharedUnitsLoadFailed, sharedUnits, sharedUnitsRetryTick]);

  // Real-time listener for incoming shared wallets from collaborators
  useEffect(() => {
    if (!user || !user.email) {
      setWallets((prev) => prev.filter((w) => !w.isSharedFromOther));
      return;
    }
    if (usePgCloud()) return;

    const unsubscribe = subscribeIncomingSharedWallets(
      user.email,
      user.uid,
      (incoming) => {
        isRemoteUpdateRef.current = true;
        setWallets((prev) => {
          const ownWallets = prev.filter((w) => !w.isSharedFromOther && !w.id.startsWith('shared_'));
          const incomingMap = new Map<string, Wallet>();
          incoming.forEach((w) => {
            const key = w.sharedDocId || w.id;
            if (!incomingMap.has(key)) {
              incomingMap.set(key, w);
            }
          });
          const next = [...ownWallets, ...Array.from(incomingMap.values())];
          if (areArraysEqual(prev, next)) {
            return prev;
          }
          safeSetItem('ngwe_wallets', JSON.stringify(next));
          return next;
        });
      },
      () => {
        // [v7.0.8] Legacy sharedWallets list query removed; no error callback needed.
      }
    );

    return () => unsubscribe();
  }, [user?.uid, user?.email]);

  // [v7.7.90] Hydrate failure must be visible, throttled to one
  // toast per minute so a down network does not spam.
  const lastHydrateErrorToastRef = useRef(0);
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onHydrateError = () => {
      const now = Date.now();
      if (now - lastHydrateErrorToastRef.current < 60_000) return;
      lastHydrateErrorToastRef.current = now;
      showToast(pick('Cloud မှ အချက်အလက် မဆွဲနိုင်သေးပါ — အလိုအလျောက် ပြန်ကြိုးစားပါမည်', 'Could not pull from Cloud yet — will retry automatically', lang), 'warning');
    };
    window.addEventListener('ngwe:pg-hydrate-error', onHydrateError);
    return () => window.removeEventListener('ngwe:pg-hydrate-error', onHydrateError);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);

  useEffect(() => {
    if (!user?.uid || !usePgCloud() || typeof window === 'undefined') return;
    const onPrefsHydrated = (e: Event) => {
      const detail = (e as CustomEvent<Record<string, unknown>>).detail;
      if (!detail) return;
      if (Array.isArray(detail.customUnits)) {
        safeSetItem('ngwe_custom_units', JSON.stringify(detail.customUnits));
        window.dispatchEvent(
          new CustomEvent('ngwe:persisted-state', {
            detail: { key: 'ngwe_custom_units', value: detail.customUnits },
          }),
        );
      }
      // [v7.7.90] journalEnabled + globalWalletPick PG truth, same
      // LWW decisions as the Firestore snapshot path. Local newer
      // (incl. first migration, cloud timestamp 0) uploads through
      // the queue; the server confirms stale replays without
      // overwriting a newer value, so old failed tasks clear.
      const uid = user.uid;
      const pickDecision = decideGlobalWalletPickSnapshot({
        cloudIds: detail.globalWalletIds,
        cloudExplicit: detail.globalWalletExplicit,
        cloudAt: detail.globalWalletUpdatedAt,
        localIds: globalWalletPickRef.current.ids,
        localExplicit: globalWalletPickRef.current.explicit,
        localAt: globalWalletPickRef.current.at,
        ownWritePending: isUserDocWritePending(uid, 'globalWalletPick'),
      });
      if (pickDecision.action === 'adopt') {
        globalWalletPickRef.current = { ids: pickDecision.ids, explicit: pickDecision.explicit, at: pickDecision.at };
        setGlobalWalletIds(pickDecision.ids);
        setHasExplicitGlobalWalletSelection(pickDecision.explicit);
        setGlobalWalletUpdatedAt(pickDecision.at);
        setGlobalWalletId('all');
      } else if (pickDecision.action === 'upload-local') {
        writeUserDocFields(uid, 'globalWalletPick', {
          globalWalletIds: pickDecision.ids,
          globalWalletExplicit: pickDecision.explicit,
          globalWalletUpdatedAt: pickDecision.at,
        });
      }
      const journalDecision = decideJournalEnabledSnapshot({
        cloudValue: detail.journalEnabled,
        cloudAt: detail.journalEnabledUpdatedAt,
        localEnabled: loadJournalEnabled(),
        localAt: loadJournalEnabledAt(),
        ownWritePending: isUserDocWritePending(uid, 'journalEnabled'),
      });
      if (journalDecision.action === 'adopt') {
        saveJournalEnabled(journalDecision.enabled);
        saveJournalEnabledAt(journalDecision.at);
        setJournalEnabled(journalDecision.enabled);
        if (!journalDecision.enabled) setJournalEditor(null);
      } else if (journalDecision.action === 'upload-local') {
        writeUserDocFields(uid, 'journalEnabled', {
          journalEnabled: journalDecision.enabled,
          journalEnabledUpdatedAt: journalDecision.at,
        });
      }
    };
    window.addEventListener('ngwe:pg-account-prefs-hydrated', onPrefsHydrated);
    return () => window.removeEventListener('ngwe:pg-account-prefs-hydrated', onPrefsHydrated);
  }, [user?.uid]);

  // [v7.5.56 D2] Share-invite banner: when a shared wallet first
  // appears via my ref with status 'pending', offer Accept / Decline.
  // NOTE: `status` on SharedWalletRef is owned by the refs worker —
  // until it lands, no ref carries 'pending' and the banner stays
  // hidden. The owner label is the ownerEmail prefix, never the
  // literal 'Partner' (D5).
  const [pendingInvites, setPendingInvites] = useState<Array<{ docId: string; ownerEmail: string; walletName: string }>>([]);
  const [inviteBusyDocId, setInviteBusyDocId] = useState<string | null>(null);
  useEffect(() => {
    if (!user?.email) {
      setPendingInvites([]);
      return;
    }
    const unsub = subscribeMyRefs(
      user.email,
      (refs) => {
        const pending = refs
          .filter((r) => (r as unknown as { status?: string }).status === 'pending')
          .map((r) => ({ docId: r.docId, ownerEmail: r.ownerEmail || '', walletName: r.walletName || '' }));
        setPendingInvites(pending);
      },
      () => {}
    );
    return () => unsub();
  }, [user?.email]);

  const handleAcceptInvite = async (docId: string) => {
    setInviteBusyDocId(docId);
    try {
      const ok = await acceptSharedWalletInvite(docId);
      showToast(ok
        ? (pick('မျှဝေထားသော ပိုက်ဆံအိတ်ကို လက်ခံပြီးပါပြီ ✓', 'Shared wallet accepted ✓', lang))
        : (pick('⚠️ လက်ခံ၍ မရပါ — အင်တာနက်စစ်ပြီး ထပ်ကြိုးစားပါ', '⚠️ Could not accept the invite — check your connection and retry', lang)));
    } catch {
      showToast(pick('⚠️ လက်ခံ၍ မရပါ — အင်တာနက်စစ်ပြီး ထပ်ကြိုးစားပါ', '⚠️ Could not accept the invite — check your connection and retry', lang), 'warning');
    } finally {
      setInviteBusyDocId(null);
    }
  };
  const handleDeclineInvite = async (docId: string) => {
    setInviteBusyDocId(docId);
    try {
      const ok = await declineSharedWalletInvite(docId);
      showToast(ok
        ? (pick('မျှဝေမှုကို ငြင်းပယ်ပြီးပါပြီ', 'Share invite declined', lang))
        : (pick('⚠️ ငြင်းပယ်၍ မရပါ — အင်တာနက်စစ်ပြီး ထပ်ကြိုးစားပါ', '⚠️ Could not decline the invite — check your connection and retry', lang)));
    } catch {
      showToast(pick('⚠️ ငြင်းပယ်၍ မရပါ — အင်တာနက်စစ်ပြီး ထပ်ကြိုးစားပါ', '⚠️ Could not decline the invite — check your connection and retry', lang), 'warning');
    } finally {
      setInviteBusyDocId(null);
    }
  };

  // Real-time listener for transactions of shared wallets
  useEffect(() => {
    if (!user) return;

    const activeSharedWallets = wallets.filter(
      (w) => w.isSharedFromOther || (w.sharedWith && w.sharedWith.length > 0)
    );

    if (activeSharedWallets.length === 0) return;

    const unsubs = activeSharedWallets.map((sw) => {
      const docIdToUse = getSharedWalletDocId(sw, user.uid);
      return subscribeSharedWalletTransactions(
        sw.id,
        (sharedTxs, deletedTxIds) => {
          if (!sharedTxs) return;
          isRemoteUpdateRef.current = true;

          // [v7.5.56 D1] Confirmed-ids prune (finding 11a): a tx that
          // was confirmed in an earlier snapshot of THIS wallet and is
          // now absent was deleted elsewhere — treat it like an
          // explicit removal. Only on a non-empty snapshot: an empty
          // first snapshot (cache) must never wipe confirmed txs; true
          // deletions of the last tx arrive via deletedTxIds.
          const prevConfirmed = confirmedSharedTxIdsRef.current.get(docIdToUse) ?? new Set<string>();
          const nowIds = new Set(sharedTxs.filter((t) => t && t.id).map((t) => t.id));
          const vanishedIds = sharedTxs.length > 0
            ? Array.from(prevConfirmed).filter((id) => !nowIds.has(id))
            : [];
          confirmedSharedTxIdsRef.current.set(docIdToUse, nowIds);
          const allRemovedIds = Array.from(new Set([...(deletedTxIds || []), ...vanishedIds]));

          // Prune any explicitly removed doc IDs from this snapshot
          if (allRemovedIds.length > 0) {
            allRemovedIds.forEach((id) => {
              markTxDeleted(id);
              if (user?.uid) {
                safeDeleteDoc(doc(db, 'users', user.uid, 'transactions', id))
                  .then((ok) => { if (!ok) console.warn('[sync] Prune cloud delete rejected for', id); })
                  .catch(() => null);
              }
            });
          }

          setTransactions((prev) => {
            const map = new Map<string, Transaction>();

            prev.forEach((t) => {
              if (!t || !t.id) return;
              if (isTxDeleted(t.id)) return;
              if (allRemovedIds.includes(t.id)) return;
              map.set(t.id, t);
            });

            // Upsert / update transactions from shared wallet
            // FIX (v5.3.33): Do NOT re-add txs marked as deleted.
            // unmarkTxDeleted() here was resurrecting txs iOS deleted
            // but whose shared-wallet copy hadn't propagated yet.
            sharedTxs.forEach((t) => {
              if (t && t.id) {
                if (isTxDeleted(t.id)) return;
                if (allRemovedIds.includes(t.id)) return;
                const existing = map.get(t.id);
                map.set(t.id, { ...(existing as any), ...(t as any) } as Transaction);
              }
            });

            const merged = Array.from(map.values()).sort(
              (a, b) => new Date(b.date || b.createdAt).getTime() - new Date(a.date || a.createdAt).getTime()
            );
            if (areArraysEqual(prev, merged)) {
              return prev;
            }
            safeSetItem('ngwe_transactions', JSON.stringify(merged));
            return merged;
          });
        },
        undefined,
        docIdToUse,
        user.uid
      );
    });

    return () => {
      unsubs.forEach((unsub) => unsub());
    };
  }, [wallets.map((w) => `${w.id}:${w.sharedWith?.length || 0}:${w.isSharedFromOther}:${w.sharedDocId || ''}`).join(','), user?.uid]);

  // [v7.5.56] Real-time listener for debts of shared wallets (finding 21,
  // decision 17): the member-visible mirror lives in
  // sharedWallets/{docId}/debts. Merge it into local debts, deduped by
  // id; when both copies exist the newer updatedAt wins. A mirror
  // deletion removes the local copy unless it is my own canonical copy
  // on a wallet I own (the owner deletes those via handleDeleteDebt).
  useEffect(() => {
    if (!user) return;

    const activeSharedWallets = wallets.filter(
      (w) => w.isSharedFromOther || (w.sharedWith && w.sharedWith.length > 0)
    );

    if (activeSharedWallets.length === 0) return;

    const unsubs = activeSharedWallets.map((sw) => {
      const docIdToUse = getSharedWalletDocId(sw, user.uid);
      return subscribeSharedWalletDebts(
        sw.id,
        (mirrorDebts, deletedDebtIds) => {
          if (!mirrorDebts) return;
          setDebts((prev) => {
            const map = new Map<string, Debt>();
            prev.forEach((d) => {
              if (d && d.id) map.set(d.id, d);
            });
            (deletedDebtIds || []).forEach((id) => {
              const local = map.get(id);
              if (!local) return;
              const w = wallets.find((x) => isWalletMatch(x, local.walletId));
              const myCanonical = local.createdBy === user.uid && w && !w.isSharedFromOther;
              if (!myCanonical) map.delete(id);
            });
            mirrorDebts.forEach((md) => {
              if (!md || !md.id) return;
              const existing = map.get(md.id);
              if (!existing) {
                map.set(md.id, md);
                return;
              }
              const exAt = existing.updatedAt || existing.createdAt || 0;
              const mdAt = md.updatedAt || md.createdAt || 0;
              if (mdAt > exAt) map.set(md.id, { ...existing, ...md });
            });
            const merged = Array.from(map.values());
            if (areArraysEqual(prev, merged)) {
              return prev;
            }
            safeSetItem('ngwe_debts', JSON.stringify(merged));
            return merged;
          });
        },
        undefined,
        docIdToUse,
        user.uid
      );
    });

    return () => {
      unsubs.forEach((unsub) => unsub());
    };
  }, [wallets.map((w) => `${w.id}:${w.sharedWith?.length || 0}:${w.isSharedFromOther}:${w.sharedDocId || ''}`).join(','), user?.uid]);

  // [v7.5.56 D3] Ghost pruning (findings 27/31): when a shared wallet
  // disappears from the user's list (unshared / left / declined), drop
  // its transactions from local state + localStorage on next sync.
  // The first run only records the current set — nothing is pruned
  // until a wallet actually disappears. The wallets.length guard avoids
  // pruning during a transient empty-list state.
  // NOTE: txs the user themself added to that wallet were also
  // persisted to their own users/{uid}/transactions, so the personal
  // listener may re-merge those copies — clearing those personal
  // copies is a follow-up, not done here.
  useEffect(() => {
    const sharedKeys = new Set<string>();
    wallets.forEach((w) => {
      if (!w.isSharedFromOther && !(w.sharedWith && w.sharedWith.length > 0)) return;
      sharedKeys.add(w.sharedDocId || w.id);
    });
    const removedKeys = Array.from(prevSharedWalletKeysRef.current).filter((k) => !sharedKeys.has(k));
    prevSharedWalletKeysRef.current = sharedKeys;
    if (removedKeys.length === 0 || wallets.length === 0) return;
    // Local tx walletIds for a shared wallet use the shared doc id, the
    // local `shared_<docId>` id, or the plain doc id — match all forms.
    const removedWalletIds = new Set<string>();
    removedKeys.forEach((k) => {
      removedWalletIds.add(k);
      removedWalletIds.add(`shared_${k}`);
      removedWalletIds.add(k.replace(/^shared_/, ''));
    });
    setTransactions((prev) => {
      const next = prev.filter((t) => t && t.id && !removedWalletIds.has(t.walletId));
      if (next.length === prev.length) return prev;
      safeSetItem('ngwe_transactions', JSON.stringify(next));
      return next;
    });
  }, [wallets]);

  const limits = DEFAULT_PLAN_LIMITS[plan];
  const guestLimits = DEFAULT_PLAN_LIMITS.guest;
  const freeLimits = DEFAULT_PLAN_LIMITS.free;

  // [v7.5.60 C-N1] Compact one-line plan/usage chip for the Navbar —
  // "Free · မှတ်တမ်း 82/100 · အကြွေး 3/5". The big PlanBanner stays
  // removed (user's choice); this chip is the one-place summary. The
  // count uses the SAME rule as the limit enforcement
  // (useWalletHandlers countsTowardMyLimit): Guest and Free count the
  // calendar month (v7.5.68) — txs dated within the window, excluding
  // transactions created by someone else / on a foreign shared wallet.
  const usageChip = useMemo(() => {
    const start = (() => {
      const now = new Date();
      if (plan === 'free' || plan === 'guest') return getLocalDateString(new Date(now.getFullYear(), now.getMonth(), 1));
      const d = new Date(now);
      d.setDate(d.getDate() - 29);
      return getLocalDateString(d);
    })();
    const usedTx = transactions.filter((t) => {
      if (!t.date || t.date < start) return false;
      if (user?.uid && t.createdBy && t.createdBy !== user.uid) return false;
      const w =
        wallets.find((x) => isWalletMatch(x, t.walletId)) ||
        computedWallets.find((x) => isWalletMatch(x, t.walletId));
      if (!w) return true;
      if (w.isSharedFromOther && w.ownerUid && user?.uid && w.ownerUid !== user.uid) return false;
      return true;
    }).length;
    const activeDebtCount = debts.filter((x) => x.status === 'active').length;
    const planLabel = plan === 'guest' ? (pick('ဧည့်သည်', 'Guest', lang)) : plan === 'premium' ? 'Premium' : 'Free';
    const txPart =
      plan === 'premium'
        ? (pickTpl('မှတ်တမ်း {0}', 'Records {0}', lang, fmtCount(usedTx, lang)))
        : (pickTpl('မှတ်တမ်း {0}/{1}', 'Records {0}/{1}', lang, fmtCount(usedTx, lang), fmtCount(limits.maxTransactions, lang)));
    const debtPart =
      limits.maxDebts <= 0
        ? ''
        : plan === 'premium'
          ? (pickTpl('အကြွေး {0}', 'Debts {0}', lang, fmtCount(activeDebtCount, lang)))
          : (pickTpl('အကြွေး {0}/{1}', 'Debts {0}/{1}', lang, fmtCount(activeDebtCount, lang), fmtCount(limits.maxDebts, lang)));
    return [planLabel, txPart, debtPart].filter(Boolean).join(' · ');
  }, [transactions, debts, wallets, computedWallets, user?.uid, plan, limits, lang]);

  // [v7.0.5] Force-pull vehicles when local empty. Retries on failure (no ref lock).
  useEffect(() => {
    if (!user?.uid) return;
    if (vehicles.length > 0) return;
    let cancelled = false;
    (async () => {
      try {
        const { collection, getDocsFromServer } = await import('firebase/firestore');
        const targetUid = activeWorkspaceId || user.uid;
        const snap = await getDocsFromServer(collection(db, 'users', targetUid, 'vehicles'));
        if (cancelled) return;
        if (snap.size > 0) {
          const list = snap.docs.map((d) => ({ id: d.id, ...d.data() } as Vehicle));
          setVehicles(list);
          safeSetItem('ngwe_vehicles', JSON.stringify(list));
          console.log('[v7.0.5] Force-pulled', list.length, 'vehicles from Firestore');
        }
      } catch (e) {
        console.warn('[v7.0.5] Vehicle pull failed (will retry on next render):', e);
      }
    })();
    return () => { cancelled = true; };
  }, [user?.uid, activeWorkspaceId, vehicles.length]);

  // [v6.23.6] One-shot ref backfill: writes a sharedWalletRefs pointer
  // for every existing share so recipients can discover shared wallets
  // without a collection-wide list() query. Idempotent.
  const refBackfillDoneRef = useRef(false);
  useEffect(() => {
    if (refBackfillDoneRef.current) return;
    if (!user?.uid || !user?.email) return;
    if (wallets.length === 0) return;
    refBackfillDoneRef.current = true;
    backfillMyRefs(wallets, user.uid, user.email || '')
      .then((count) => {
        if (count > 0) console.log('[v6.23.6] backfilled ' + count + ' shared wallet refs');
      })
      .catch((err) => {
        console.warn('[v6.23.6] ref backfill notice:', err);
        refBackfillDoneRef.current = false; // allow retry on next render
      });
  }, [user?.uid, user?.email, wallets.length]);

  // Handlers
  // [v7.6.56] Monthly savings targets + deletion markers, scanned
  // from storage the same way for BOTH the manual export and the
  // pre-delete auto-backup: the auto-backup used to omit them, so a
  // restore after Clear All lost savings targets and resurrection
  // guards. NEVER include the PIN.
  const collectBackupExtras = () => {
    const savingsTargets: Record<string, string> = {};
    const deletedMarkers: Record<string, string[]> = {};
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (!k) continue;
        if (k.startsWith('ngwe_savings_target_') || k === 'ngwe_savings_target_enabled' || k === 'ngwe_savings_target_default') {
          const v = safeGetItem(k);
          if (v !== null) savingsTargets[k] = v;
        } else if (k.startsWith('ngwe_deleted_') && k.endsWith('_ids')) {
          const v = safeGetItem(k);
          if (v) { try { deletedMarkers[k] = JSON.parse(v); } catch { /* ignore */ } }
        }
      }
    } catch { /* ignore */ }
    // [v7.6.101 E-01] Pots + custom units/gas stations + daily limit.
    const readList = (k:string) => { try { const v=safeGetItem(k); const p=v?JSON.parse(v):[]; return Array.isArray(p)?p.filter((x:any)=>typeof x==='string'&&x.trim()):[]; } catch { return []; } };
    const dailyRaw = safeGetItem('ngwe_daily_spending_limit');
    const dailySpendingLimit = dailyRaw!==null && Number.isFinite(Number(dailyRaw)) ? Number(dailyRaw) : undefined;
    return { savingsTargets, deletedMarkers, savingsPots: loadLocalSavingsPots(), customUnits: readList('ngwe_custom_units'), customGasStations: readList('ngwe_custom_gas_stations'), ...(dailySpendingLimit!==undefined?{dailySpendingLimit}:{}) };
  };

  // [v7.7.76 AM-04] ONE full-backup builder: the plain JSON
  // export, the encrypted (E2EE) export and the pre-delete
  // auto-backup all serialise exactly this payload. The encrypted
  // backup used to carry only seven collections while the copy
  // promised the full dataset — fuel, maintenance, tire logs,
  // Daily Notes and the extras were silently missing on restore.
  const buildAppFullBackup = (journalEntries: unknown) => {
    const extras = collectBackupExtras();
    return buildFullBackupPayload({
      transactions, debts, wallets: computedWallets, categories, budgets,
      shops, vehicles, fuelLogs, vehicleMaintenance, tirePressureLogs,
      savingsTargets: extras.savingsTargets,
      deletedMarkers: extras.deletedMarkers,
      journalEntries,
      savingsPots: extras.savingsPots,
      customUnits: extras.customUnits,
      customGasStations: extras.customGasStations,
      dailySpendingLimit: extras.dailySpendingLimit,
      plan, lang,
    });
  };
  const collectFullBackupForExport = async () => {
    const journalBackup = await journal.collectForBackup();
    return {
      data: buildAppFullBackup(journalBackup.entries),
      journalComplete: journalBackup.complete,
      journalCount: journalBackup.entries.length,
    };
  };

  const handleClearAllData = async (force = false) => {
    // [v7.6.75 5-F1] NEVER treat a non-boolean argument as `force`:
    // a bare handler reference wired to onClick receives the click
    // SyntheticEvent (truthy), which used to skip the typed
    // confirmation entirely. Only an explicit boolean true forces.
    if (typeof force !== 'boolean') force = false;
    // [v6.7f] Require typing confirmation + auto-backup
    if (!force) {
      const expected = pick('ဖျက်မည်', 'DELETE', lang);
      const promptMsg = pickTpl('ဒေတာအားလုံး အပြီးတိုင် ဖျက်ရန် "{0}" လို့ ရိုက်ထည့်ပါ:', 'Type "{0}" to permanently delete ALL data:', lang, expected);
      const input = window.prompt(promptMsg);
      if (input !== expected) {
        showToast(t('toast.deleteCancelled', lang));
        return;
      }
    }
    // [v6.7f] Auto-backup before clearing
    // [v7.7.0 repair-2] Toast state holds ONE message, so a
    // keep-private toast shown here would be overwritten by the
    // all-data-cleared toast below; remember it and merge it into
    // that final toast instead.
    let clearAllBackupHasNotes = false;
    try {
      // [v7.7.0] The pre-delete auto-backup includes Daily Notes
      // (explicit user action; one owner fetch, not a listener) —
      // clear-all must never silently destroy the diary.
      const journalBackup = await journal.collectForBackup();
      // [v7.7.0 repair] An incomplete pre-delete backup (cloud
      // notes could not be fetched) must never silently proceed to
      // deletion: ask explicitly, safe default is abort. Same
      // window.confirm pattern as import (below).
      if (!journalBackup.complete) {
        const confirmed = window.confirm(
          pick('Cloud ရှိ နေ့စဉ်မှတ်စုများကို မယူနိုင်ခဲ့သောကြောင့် အလိုအလျောက် Backup ဖိုင်ထဲတွင် မှတ်စုအချို့ မပါနိုင်ပါ။ ဆက်လုပ်လျှင် ဒီစက်ရှိ ဒေတာအားလုံး ဖျက်ပါမည်။ အင်တာနက်ချိတ်ဆက်မှု ကောင်းမှ ပြန်လုပ်တာ ပိုစိတ်ချရပါတယ်။ ဆက်ဖျက်မှာ သေချာပါသလား?', 'Your Daily Notes in the cloud could not be fetched, so some notes may be missing from the automatic backup file. Continuing will delete all data on this device. It is safer to try again when your connection is working. Delete anyway?', lang),
        );
        if (!shouldProceedAfterIncompleteBackup(journalBackup.complete, confirmed)) {
          showToast(t('toast.deleteCancelled', lang));
          return;
        }
      }
      clearAllBackupHasNotes = journalBackup.entries.length > 0;
      // [v7.7.76 AM-04] The same one builder as every other backup.
      const backupData = buildAppFullBackup(journalBackup.entries);
      const jsonStr = JSON.stringify(backupData, null, 2);
      const blob = new Blob([jsonStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `ngwesaryin_predelete_${getTodayLocalStr()}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (backupErr) {
      console.warn('[clearAll] auto-backup failed:', backupErr);
    }

    if (true) {
      const defaultCashWallet: Wallet = {
        id: 'cash',
        name: 'ငွေသား (လက်ဝယ်)',
        nameEn: 'Cash',
        balance: 0,
        initialBalance: 0,
        color: '#10B981',
        icon: 'Banknote',
        isDefault: true,
      };

      setTransactions([]);
      setDebts([]);
      setWallets([defaultCashWallet]);
      setCategories(INITIAL_CATEGORIES);
      setBudgets([]);
      setShops([]);
      setVehicles([]);
      setFuelLogs([]);
      setVehicleMaintenance([]);
      setTirePressureLogs([]);

      safeSetItem('ngwe_transactions', JSON.stringify([]));
      safeSetItem('ngwe_debts', JSON.stringify([]));
      safeSetItem('ngwe_wallets', JSON.stringify([defaultCashWallet]));
      safeSetItem('ngwe_categories', JSON.stringify(INITIAL_CATEGORIES));
      safeSetItem('ngwe_budgets', JSON.stringify([]));
      safeSetItem('ngwe_shops', JSON.stringify([]));
      safeSetItem('ngwe_vehicles', JSON.stringify([]));
      safeSetItem('ngwe_fuel_logs', JSON.stringify([]));
      safeSetItem('ngwe_vehicle_maintenance', JSON.stringify([]));
      safeSetItem('ngwe_tire_logs', JSON.stringify([]));
      // [v7.6.101 E-01] Clear pots/lists/limit locally too (cloud via clearAllCloudData queue).
      safeSetItem(SAVINGS_POTS_STORAGE_KEY, JSON.stringify([]));
      safeSetItem('ngwe_custom_units', JSON.stringify([]));
      safeSetItem('ngwe_custom_gas_stations', JSON.stringify([]));
      safeRemoveItem('ngwe_daily_spending_limit');
      try { window.dispatchEvent(new CustomEvent(SAVINGS_POTS_CHANGED_EVENT)); } catch {}

      // [v7.7.0] Local journal cache/markers/queue payloads go
      // too (cloud leg is in clearAllCloudData, uid-only).
      journal.clearLocalJournal();
      if (user) {
        await clearAllCloudData();
      }

      if (clearAllBackupHasNotes) {
        showToast(
          t('toast.allDataCleared', lang) +
            ' ' +
            (pick('Backup ဖိုင်ထဲမှာ နေ့စဉ်မှတ်စုများလည်း ပါဝင်ပါသည်။ ဖိုင်ကို သူများ မမြင်အောင် သိမ်းပါ။', 'The backup file also contains your Daily Notes. Keep the file private.', lang)),
          'warning',
        );
      } else {
        showToast(t('toast.allDataCleared', lang));
      }
      setIsAccountModalOpen(false);
    }
  };

  // [v6.7f + phase7] Refs for notification timers (zero-leak cleanup & catch-up)
  const reminderTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const langRef = useRef(lang);
  langRef.current = lang;
  const showToastRef = useRef(showToast);
  showToastRef.current = showToast;

  // [v6.7h] Version check moved to hasCheckedVersion useEffect (was duplicated)
  // Initialize app: configurable daily reminder with Android SW fallback + visibility catch-up
  useEffect(() => {
    const clearReminderTimers = () => {
      if (reminderTimeoutRef.current) {
        clearTimeout(reminderTimeoutRef.current);
        reminderTimeoutRef.current = null;
      }
    };

    const runCheckAndSchedule = async (triggerIfDue: boolean) => {
      clearReminderTimers();
      const cfg = readDailyReminderConfig();
      const perm = getNotificationPermissionSafe();
      if (!cfg.enabled || perm !== 'granted') return;

      const todayStr = getTodayLocalStr();
      const txTodayCount = transactionsRef.current.filter((t) => String(t.date || '').startsWith(todayStr)).length;
      const evalRes = evaluateDailyReminderSchedule({
        config: cfg,
        now: new Date(),
        lastSentDateStr: readLastDailyReminderDate(),
        transactionsTodayCount: txTodayCount,
        permission: perm,
      });

      if (triggerIfDue && evalRes.due) {
        writeLastDailyReminderDate(evalRes.todayStr);
        const l = langRef.current;
        await showWebNotification(
          l === 'my' ? 'ငွေစာရင်းသွင်းရန် အချိန်ကျပါပြီ' : 'Time to record transactions!',
          {
            body: l === 'my' ? 'ဒီနေ့ရဲ့ ဝင်ငွေ/ထွက်ငွေတွေကို မှတ်တမ်းတင်လိုက်ပါ။' : 'Record your income/expense for today.',
            tag: `ngwe-daily-${evalRes.todayStr}`,
            data: { url: '/?tab=dashboard', actionTab: 'dashboard' },
          },
        );
      }

      reminderTimeoutRef.current = setTimeout(() => {
        runCheckAndSchedule(true).catch(() => {});
      }, evalRes.delayMsToNext);
    };

    runCheckAndSchedule(false).catch(() => {});

    const onWakeCheck = () => {
      if (document.visibilityState === 'visible') {
        runCheckAndSchedule(true).catch(() => {});
      }
    };
    const onConfigOrScopeChanged = () => {
      runCheckAndSchedule(false).catch(() => {});
    };

    // [v6.23.6 + phase7] Manual permission request handler (Toast feedback, never blocking alert())
    const handleRequestNotification = async () => {
      if (!isNotificationApiSupported()) {
        showToastRef.current(
          langRef.current === 'my'
            ? 'ဤ Browser တွင် အသိပေးချက် မထောက်ပံ့ပါ — iOS Safari ဖြစ်ပါက Share → Add to Home Screen ပြုလုပ်ပါ။'
            : 'Notifications unsupported here — on iOS Safari, Share → Add to Home Screen first.',
          'warning',
        );
        return;
      }
      const perm = getNotificationPermissionSafe();
      if (perm === 'granted') {
        runCheckAndSchedule(false).catch(() => {});
        syncExistingPushScheduleIfSubscribed(langRef.current).catch(() => {});
        showToastRef.current(
          langRef.current === 'my' ? '✅ အသိပေးချက်များ ဖွင့်ပြီးဖြစ်ပါသည်။' : '✅ Reminders are enabled.',
          'success',
        );
        return;
      }
      if (perm === 'denied') {
        showToastRef.current(
          langRef.current === 'my'
            ? '⚠️ အသိပေးချက်ကို Browser မှာ ပိတ်ထားပါသည်။ Browser Settings မှာ ပြန်ဖွင့်ပါ။'
            : '⚠️ Notifications are blocked. Please re-enable in your browser settings.',
          'warning',
        );
        return;
      }
      try {
        const nextPerm = await Notification.requestPermission();
        if (nextPerm === 'granted') {
          runCheckAndSchedule(false).catch(() => {});
          syncExistingPushScheduleIfSubscribed(langRef.current).catch(() => {});
          showToastRef.current(
            langRef.current === 'my' ? '✅ အသိပေးချက်များ ဖွင့်ပြီးပါပြီ။' : '✅ Reminders enabled successfully.',
            'success',
          );
        }
      } catch {
        // ignore
      }
    };

    window.addEventListener('ngwe:request-notification', handleRequestNotification);
    window.addEventListener(DAILY_REMINDER_CHANGED_EVENT, onConfigOrScopeChanged);
    window.addEventListener(STORAGE_SCOPE_CHANGED_EVENT, onConfigOrScopeChanged);
    document.addEventListener('visibilitychange', onWakeCheck);

    return () => {
      clearReminderTimers();
      window.removeEventListener('ngwe:request-notification', handleRequestNotification);
      window.removeEventListener(DAILY_REMINDER_CHANGED_EVENT, onConfigOrScopeChanged);
      window.removeEventListener(STORAGE_SCOPE_CHANGED_EVENT, onConfigOrScopeChanged);
      document.removeEventListener('visibilitychange', onWakeCheck);
    };
  }, []);

  const handleExportJson = async () => {
    // [v7.5.55 E4] Include monthly savings targets + deletion markers
    // (previously lost on export); NEVER include the PIN.
    // Full JSON backup is available to every user for data safety.
    // [v7.7.0] JSON export includes Daily Notes (Premium export
    // only; no free journal-only export). CSV/XLSX/statement/PDF
    // never include journal text.
    const journalBackup = await journal.collectForBackup();
    // [v7.7.0 repair] Never export silently incomplete: when the
    // cloud notes could not be fetched, warn clearly (the export
    // still completes with the local entries). One toast only, so
    // the keep-private line rides along when notes are included.
    // [v7.7.0 repair-2] The notice toast is shown AFTER the
    // download below: toast state holds ONE message, so showing it
    // here let the backup-saved toast overwrite the warning in the
    // same tick and the user never saw it.
    const backupNotice = journalBackupNotice(
      journalBackup.complete,
      journalBackup.entries.length,
    );

    // [v7.7.76 AM-04] The same one builder the encrypted export uses.
    const data = buildAppFullBackup(journalBackup.entries);
    const jsonStr = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    // [v7.5.55 E29] Time in the filename so two same-day exports
    // do not overwrite each other.
    const now = new Date();
    const hhmm = String(now.getHours()).padStart(2, '0') + String(now.getMinutes()).padStart(2, '0');
    a.download = `ngwesaryin_backup_${getTodayLocalStr()}_${hhmm}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    recordExportHistory('json');
    if (backupNotice === 'incomplete') {
      showToast(
        pick('Cloud ရှိ နေ့စဉ်မှတ်စုများကို မယူနိုင်ခဲ့ပါ — ဒီ Backup ဖိုင်ထဲတွင် မှတ်စုအချို့ မပါနိုင်ပါ။ အင်တာနက်ချိတ်ဆက်မှု စစ်ပြီး Backup ကို ထပ်ထုတ်ပါ။', 'Your Daily Notes in the cloud could not be fetched — some notes may be missing from this backup file. Check your connection and export the backup again.', lang) +
          (journalBackup.entries.length > 0
            ? pick(' ဖိုင်ကို သူများ မမြင်အောင် သိမ်းပါ။', ' Keep the file private.', lang)
            : ''),
        'warning',
      );
    } else if (backupNotice === 'contains-notes') {
      showToast(
        pick('Backup ဖိုင်ထဲမှာ နေ့စဉ်မှတ်စုများလည်း ပါဝင်ပါသည်။ ဖိုင်ကို သူများ မမြင်အောင် သိမ်းပါ။', 'The backup file also contains your Daily Notes. Keep the file private.', lang),
        'warning',
      );
    } else {
      showToast(t('toast.backupSaved', lang));
    }
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        // [v7.5.55 E4/E29] Validate FIRST, confirm only a valid file.
        const validation = validateImportPayload(parsed);
        if (!validation.valid) {
          alert(pickTpl('Backup ဖိုင် မမှန်ပါ: {0}', 'Invalid backup file: {0}', lang, validation.error));
          return;
        }
        // Import is a PER-COLLECTION PATCH, not a full replace:
        // collections missing from the file are left as-is.
        // [v7.6.56] The confirm counts EVERY collection the import
        // actually restores — fuel/maintenance/tire logs and the
        // savings-targets/deletion-marker maps used to be restored
        // silently without being counted.
        const countParts: string[] = [];
        const countArray = (f: string) => {
          const v = (parsed as any)[f];
          if (Array.isArray(v)) countParts.push(`${f}: ${v.length}`);
        };
        ['transactions', 'debts', 'wallets', 'categories', 'budgets', 'shops', 'vehicles', 'fuelLogs', 'vehicleMaintenance', 'tirePressureLogs', 'journalEntries', 'savingsPots', 'customUnits', 'customGasStations'].forEach(countArray);
        const countObj = (f: string) => {
          const v = (parsed as any)[f];
          if (v && typeof v === 'object' && !Array.isArray(v)) countParts.push(`${f}: ${Object.keys(v).length}`);
        };
        ['savingsTargets', 'deletedMarkers'].forEach(countObj);
        const counts = countParts.join(', ');
        if (!window.confirm(pickTpl('Backup ဖိုင်မှ ဒေတာများကို ထည့်သွင်းမည် — ⚠️ ဖိုင်တွင် ပါသော စာရင်းများ၏ လက်ရှိ ဒေတာ အစားထိုးခံရပါမည် (ဖိုင်တွင် မပါသော စာရင်းများ ပြောင်းလဲမည် မဟုတ်ပါ) — {0} — သေချာပါသလား?', 'Import data from this backup? ⚠️ Existing data in the included collections will be replaced (collections not in the file are left unchanged) — {0} — Continue?', lang, counts))) {
          return;
        }
        // [v7.5.55 Decision 1] Guest may not restore debts/budgets/
        // savings (the table forbids them for guest).
        const allowDebts = limits.hasDebts;
        const allowBudgets = limits.hasBudgets;
        const allowSavings = limits.hasSavings;
        const importedTxs: Transaction[] = Array.isArray(parsed.transactions) ? parsed.transactions : [];
        if (parsed.transactions) setTransactions(parsed.transactions);
        if (parsed.debts && allowDebts) setDebts(parsed.debts);
        if (parsed.wallets) setWallets(parsed.wallets);
        if (parsed.categories) setCategories(parsed.categories);
        if (parsed.budgets && allowBudgets) setBudgets(parsed.budgets);
        if (parsed.shops) setShops(parsed.shops);
        if (parsed.vehicles) setVehicles(parsed.vehicles);
        if (parsed.fuelLogs) setFuelLogs(parsed.fuelLogs);
        if (parsed.vehicleMaintenance) setVehicleMaintenance(parsed.vehicleMaintenance);
        if (parsed.tirePressureLogs) setTirePressureLogs(parsed.tirePressureLogs);
        if (parsed.savingsTargets && allowSavings) {
          try {
            Object.entries(parsed.savingsTargets as Record<string, string>).forEach(([k, v]) => {
              if (typeof k === 'string' && k.startsWith('ngwe_savings_target_') && typeof v === 'string') safeSetItem(k, v);
            });
          } catch { /* ignore */ }
        }
        if (parsed.deletedMarkers) {
          try {
            Object.entries(parsed.deletedMarkers as Record<string, string[]>).forEach(([k, v]) => {
              if (typeof k === 'string' && k.startsWith('ngwe_deleted_') && Array.isArray(v)) safeSetItem(k, JSON.stringify(v));
            });
          } catch { /* ignore */ }
        }
        // [v7.6.101 E-01] Restore pots/lists/limit (sanitized; guest-gated pots like savings).
        if (Array.isArray(parsed.savingsPots) && allowSavings) {
          const pots = sanitizeSavingsPots(parsed.savingsPots);
          safeSetItem(SAVINGS_POTS_STORAGE_KEY, JSON.stringify(pots));
          if (user) writeUserDocFields(user.uid, 'savingsPots', { [SAVINGS_POTS_CLOUD_FIELD]: pots });
          try { window.dispatchEvent(new CustomEvent(SAVINGS_POTS_CHANGED_EVENT)); } catch {}
        }
        const restoreList = (v:any, key:string, group:any, field:string) => { if(!Array.isArray(v)) return; const list=v.filter((x:any)=>typeof x==='string'&&x.trim()); safeSetItem(key, JSON.stringify(list)); if(user&&group) writeUserDocFields(user.uid, group, { [field]: list }); };
        restoreList(parsed.customUnits, 'ngwe_custom_units', null, '');
        restoreList(parsed.customGasStations, 'ngwe_custom_gas_stations', 'customGasStations', 'customGasStations');
        if (typeof parsed.dailySpendingLimit === 'number' && Number.isFinite(parsed.dailySpendingLimit) && parsed.dailySpendingLimit >= 0) {
          safeSetItem('ngwe_daily_spending_limit', String(parsed.dailySpendingLimit));
          if (user) writeUserDocFields(user.uid, 'dailySpendingLimit', { dailySpendingLimit: parsed.dailySpendingLimit });
        }
        if (parsed.lang) setLangRaw(isLang(parsed.lang) ? parsed.lang : 'my');
        // [v7.7.0] Journal restore: validated, tombstoned ids
        // skipped (named in a toast), userId rewritten to the
        // current account (or guest). While Daily Notes is OFF
        // nothing is written — the notes are named as skipped and
        // the user can enable + re-import. Old backups without
        // journalEntries import exactly as before.
        if (Array.isArray(parsed.journalEntries) && parsed.journalEntries.length > 0) {
          if (journalEnabled) {
            void journal.importEntries(parsed.journalEntries);
          } else {
            showToast(
              pick('နေ့စဉ်မှတ်စု ပိတ်ထားသောကြောင့် မှတ်စုများကို မထည့်ပါ။ ဆက်တင်တွင် ဖွင့်ပြီး ဖိုင်ကို ထပ်ထည့်ပါ။', 'Daily Notes is off, so notes in this file were not imported. Enable it in Settings and import the file again.', lang),
              'warning',
            );
          }
        }
        // [v7.5.55 E4] Imported transactions used to vanish for
        // signed-in users: the cloud listener is cloud-authoritative
        // and drops local txs that are neither confirmed nor pending.
        // Enqueue them and push them to the cloud so they survive.
        if (user && importedTxs.length > 0) {
          const targetUid = activeWorkspaceId || user.uid;
          importedTxs.forEach((tx) => { if (tx && tx.id) unmarkTxDeleted(tx.id); });
          syncQueue.enqueueBatch(importedTxs.filter((tx) => tx && tx.id).map((tx) => ({
            entityType: 'transactions' as const,
            entityId: tx.id,
            operation: 'upsert' as const,
            targetUid,
            data: { ...tx, userId: targetUid },
          })));
          const importedDebts: Debt[] = allowDebts && Array.isArray(parsed.debts) ? parsed.debts : [];
          const importedWallets: Wallet[] = Array.isArray(parsed.wallets) ? parsed.wallets : [];
          const importedCategories: Category[] = Array.isArray(parsed.categories) ? parsed.categories : [];
          const importedBudgets: BudgetConfig[] = allowBudgets && Array.isArray(parsed.budgets) ? parsed.budgets : [];
          const importedShops: ShopContact[] = Array.isArray(parsed.shops) ? parsed.shops : [];
          const importedVehicles: Vehicle[] = Array.isArray(parsed.vehicles) ? parsed.vehicles : [];
          const importedFuel: FuelLog[] = Array.isArray(parsed.fuelLogs) ? parsed.fuelLogs : [];
          const importedMaint: VehicleMaintenance[] = Array.isArray(parsed.vehicleMaintenance) ? parsed.vehicleMaintenance : [];
          const importedTires: TirePressureLog[] = Array.isArray(parsed.tirePressureLogs) ? parsed.tirePressureLogs : [];
          syncDataToCloud(
            importedTxs.length ? importedTxs : transactions,
            importedDebts.length ? importedDebts : debts,
            importedWallets.length ? importedWallets : computedWallets,
            importedCategories.length ? importedCategories : categories,
            importedBudgets.length ? importedBudgets : budgets,
            plan,
            targetUid,
            importedShops.length ? importedShops : shops,
            importedVehicles.length ? importedVehicles : vehicles,
            importedFuel.length ? importedFuel : fuelLogs,
            importedMaint.length ? importedMaint : vehicleMaintenance,
            importedTires.length ? importedTires : tirePressureLogs,
            false,
            cloudTxIds
          ).then((ok) => {
            if (!ok) {
              showToast(pick('⚠️ ဒေတာ ထည့်သွင်းပြီး Cloud သို့ ပို့ဆောင်၍ မရသေးပါ — Sync ထပ်ကြိုးစားပါ', '⚠️ Imported locally, but cloud upload did not finish — please sync again', lang), 'warning');
            }
          }).catch(() => {
            showToast(pick('⚠️ Cloud သို့ ပို့ဆောင်၍ မရပါ — Sync ထပ်ကြိုးစားပါ', '⚠️ Could not upload to cloud — please sync again', lang), 'warning');
          });
        }
        if (!allowDebts && parsed.debts) {
          showToast(pick('ဧည့်သည်စနစ်တွင် အကြွေးစာရင်း ပြန်ထည့်၍ မရပါ', 'Debts were not imported in Guest Mode', lang), 'warning');
        } else {
          showToast(t('toast.backupRestored', lang));
        }
        // [v7.6.56] Guest drops of budgets/savings were silent — the
        // old toast named debts only. Name every kind that was
        // present in the file but skipped for the guest plan.
        const droppedGuest: string[] = [];
        if (!allowBudgets && parsed.budgets) droppedGuest.push(pick('ဘတ်ဂျက်', 'budgets', lang));
        if (!allowSavings && (parsed.savingsTargets || parsed.savingsPots)) droppedGuest.push(pick('စုငွေပစ်မှတ်', 'savings targets', lang));
        if (droppedGuest.length > 0) {
          showToast(
            pickTpl('ဧည့်သည်စနစ်တွင် {0} ပြန်ထည့်၍ မရပါ — ကျော်သွားပါမည်', '{1} were not imported in Guest Mode — skipped', lang, droppedGuest.join('၊ '), droppedGuest.join(' and ')),
            'warning'
          );
        }
      } catch (err) {
        alert(t('errors.fileRead', lang));
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  // [v7.6.64] CSV import (confirmed rows only — the parser in
  // utils/csvImport already skipped bad rows, duplicates and
  // limit excess, and the user confirmed the preview). The rows
  // land through the SAME store + sync path as a JSON backup
  // restore: local state + localStorage, unmarked-deleted,
  // enqueued, then pushed to the cloud — never a bypass.
  const handleImportCsvTransactions = (rows: CsvImportRow[]) => {
    if (rows.length === 0) return;
    const now = Date.now();
    const targetUid = user ? activeWorkspaceId || user.uid : null;
    const importedTxs: Transaction[] = rows.map((r, i) => ({
      id: `tx_csv_${now}_${i}`,
      type: r.type,
      amount: r.amount,
      category: r.category,
      ...(r.subCategoryId ? { subCategoryId: r.subCategoryId } : {}),
      walletId: r.walletId,
      date: r.date,
      ...(r.note ? { note: r.note } : {}),
      createdAt: now,
      version: 1,
      lastEditedBy: user?.uid || 'guest',
      ...(user?.uid ? { createdBy: user.uid, createdByName: user.displayName || user.email || '', userId: targetUid } : {}),
    }));
    const nextTransactions = [...importedTxs, ...transactions];
    setTransactions(nextTransactions);
    safeSetItem('ngwe_transactions', JSON.stringify(nextTransactions));
    if (user && targetUid) {
      importedTxs.forEach((tx) => { if (tx && tx.id) unmarkTxDeleted(tx.id); });
      syncQueue.enqueueBatch(importedTxs.filter((tx) => tx && tx.id).map((tx) => ({
        entityType: 'transactions' as const,
        entityId: tx.id,
        operation: 'upsert' as const,
        targetUid,
        data: { ...tx, userId: targetUid },
      })));
      syncDataToCloud(
        nextTransactions,
        debts,
        computedWallets,
        categories,
        budgets,
        plan,
        targetUid,
        shops,
        vehicles,
        fuelLogs,
        vehicleMaintenance,
        tirePressureLogs,
        false,
        cloudTxIds
      ).then((ok) => {
        if (!ok) {
          showToast(pick('⚠️ ဒေတာ ထည့်သွင်းပြီး Cloud သို့ ပို့ဆောင်၍ မရသေးပါ — Sync ထပ်ကြိုးစားပါ', '⚠️ Imported locally, but cloud upload did not finish — please sync again', lang), 'warning');
        }
      }).catch(() => {
        showToast(pick('⚠️ Cloud သို့ ပို့ဆောင်၍ မရပါ — Sync ထပ်ကြိုးစားပါ', '⚠️ Could not upload to cloud — please sync again', lang), 'warning');
      });
    }
    showToast(pickTpl('CSV မှ မှတ်တမ်း {0} ခု ထည့်သွင်းပြီးပါပြီ', 'Imported {0} records from CSV', lang, importedTxs.length));
  };


  const handleSelectLang = (next: Lang) => {
    setLangRaw(next);
    writeLangMode('manual');
    setLangMode('manual');
    safeSetItem('ngwe_lang_picker_seen', 'true');
    setFirstVisitLangNotice(false);
    setOverlayPickerOpen(false);
  };

  const handleResetLangToAuto = () => {
    writeLangMode('auto');
    setLangMode('auto');
    const detected = detectDeviceLocale({ ignoreStored: true });
    setLangRaw(detected.lang);
    setOverlayPickerOpen(false);
  };

  const handleDismissFirstVisitLangNotice = () => {
    safeSetItem('ngwe_lang_picker_seen', 'true');
    setFirstVisitLangNotice(false);
  };

  const handleToggleLang = () => {
    // [v7.4.1] Now opens the 4-language picker (previously a my<->en toggle).
    setOverlayPickerOpen(true);
  };

  const {
    handleSaveVehicle,
    handleDeleteVehicle,
    handleSaveFuelLog,
    handleDeleteFuelLog,
    handleSaveMaintenance,
    handleDeleteMaintenance,
    handleSaveTirePressure,
    handleDeleteTirePressure,
  } = useVehicleHandlers({
    user,
    activeWorkspaceId,
    lang,
    showToast,
    computedWallets,
    categories,
    vehicles,
    setVehicles,
    fuelLogs,
    setFuelLogs,
    vehicleMaintenance,
    setVehicleMaintenance,
    tirePressureLogs,
    setTirePressureLogs,
    transactions,
    setTransactions,
  });

  const {
    handleOpenAddTx,
    handleOpenEditTx,
    handleOpenAddDebt,
    handleAddTransaction,
    handleDeleteTransaction,
    handleBulkDeleteTransactions,
  } = useTransactionHandlers({
    user,
    activeWorkspaceId,
    plan,
    limits,
    lang,
    showToast,
    showUndoToast,
    setIsTxModalOpen,
    setIsAuthModalOpen,
    setIsPremiumModalOpen,
    setShowPremiumTxLimitNotice,
    setIsDebtModalOpen,
    setTxModalInitialType,
    setTxModalInitialWalletId,
    setTxModalInitialModel,
    editingTransaction,
    setEditingTransaction,
    setDuplicatingTransaction,
    transactions,
    setTransactions,
    debts,
    wallets,
    computedWallets,
    categories,
    vehicles,
    fuelLogs,
    setFuelLogs,
    vehicleMaintenance,
    setVehicleMaintenance,
    tirePressureLogs,
    setTirePressureLogs,
    setCloudTxIds,
    handleSaveVehicle,
    onPromptGuestSignIn: setGuestPromptMessage,
    globalSingleWalletId,
  });

  // [v7.6.13] Savings-pot wallet transfers: one callback for BOTH
  // pots render paths (the guest branch below the lock card, and
  // AnalyticsView's Budget sub-tab). It runs the payload through
  // the EXISTING transaction creation path — plan limits,
  // validation, sync and shared-wallet rules all apply — and
  // returns the created transaction's id, or null when the
  // creation was blocked (the pot entry is then not saved, so the
  // pot and the wallet can never diverge). Refused outright while
  // an edit is open: the creation path would otherwise edit that
  // record instead of creating one.
  const handleCreatePotTransfer = (
    tx: Omit<Transaction, 'id' | 'createdAt'>,
  ): string | null => {
    if (editingTransaction) return null;
    let createdId: string | null = null;
    const ok = handleAddTransaction(tx, undefined, (created) => {
      createdId = created.id;
    });
    return ok ? createdId : null;
  };

  // [v7.6.89] Wallet-side send-to-pot (WalletsView): NO second
  // transfer implementation. The real transaction goes through
  // handleCreatePotTransfer (the SavingsPots machinery: plan
  // limits, validation, sync and shared-wallet rules all apply);
  // only when it is created is the pot contribution appended to
  // the one stored pots list (local key + cloud field, exactly as
  // SavingsPots.persist writes it), and SavingsPots is told to
  // re-read. A blocked creation returns false and appends nothing,
  // so the pot can never claim money that never moved.
  const handleSendWalletToPot = (input: WalletToPotInput): boolean => {
    if (editingTransaction) return false;
    const pots = loadLocalSavingsPots();
    const pot = pots.find((p) => p.id === input.potId);
    if (!pot || pot.archived === true) return false;
    const createdId = handleCreatePotTransfer(
      buildPotTransferTransaction({
        potId: pot.id,
        potName: pot.name,
        entryType: 'in',
        amount: input.amount,
        walletId: input.walletId,
        date: input.date,
        note: input.note,
        categories: categories ?? [],
      }),
    );
    if (!createdId) return false;
    const next = withPotContribution(pots, pot.id, {
      id: newSavingsPotContributionId(),
      amount: input.amount,
      type: 'in',
      ...(input.note && input.note.trim() !== '' ? { note: input.note.trim() } : {}),
      date: input.date,
      walletId: input.walletId,
      transactionId: createdId,
    });
    safeSetItem(SAVINGS_POTS_STORAGE_KEY, JSON.stringify(next));
    if (user) {
      // [v7.6.101] Same queued path as SavingsPots.persist — durable,
      // retried, failure surfaced; never an unqueued swallowed write.
      writeUserDocFields(user.uid, 'savingsPots', { [SAVINGS_POTS_CLOUD_FIELD]: next });
    }
    try {
      window.dispatchEvent(new CustomEvent(SAVINGS_POTS_CHANGED_EVENT));
    } catch {
      /* ignore */
    }
    return true;
  };

  // [v7.6.96] Entry-form send-to-pot (TransactionModal): NO second
  // transfer implementation — the entry form's pot switch calls
  // exactly this wrapper, which is handleSendWalletToPot: the
  // record goes through handleCreatePotTransfer and the
  // contribution is appended only on success. A blocked creation
  // returns false and appends nothing, so the entry form stays
  // open with the error.
  const handleEntryPotTransfer = (input: WalletToPotInput): boolean =>
    handleSendWalletToPot(input);

  const {
    handleAddDebt,
    handleUpdateDebt,
    handleDeleteDebt,
    handleToggleDebtStatus,
    handleRecordRepaymentSubmit,
    handleEditRepayment,
    handleDeleteRepayment,
  } = useDebtHandlers({
    user,
    activeWorkspaceId,
    plan,
    limits,
    lang,
    showToast,
    setIsAuthModalOpen,
    setIsPremiumModalOpen,
    setShowPremiumTxLimitNotice,
    debts,
    setDebts,
    wallets,
    transactions,
    setTransactions,
    setCloudTxIds,
    markDebtLocalWrite,
  });

  const {
    handleAddWallet,
    handleUpdateWallet,
    handleDeleteWallet,
    handleTransferFunds,
    handleShareWallet,
    handleUnshareWallet,
    handleUpdateWalletPermissions,
    handleReconcileBalance,
    // [v7.5.56] Wired to WalletsView as onTransferOwnership below.
    handleTransferOwnership,
  } = useWalletHandlers({
    user,
    activeWorkspaceId,
    plan,
    limits,
    lang,
    showToast,
    setIsAuthModalOpen,
    setIsPremiumModalOpen,
    setShowPremiumTxLimitNotice,
    wallets,
    setWallets,
    computedWallets,
    transactions,
    setTransactions,
    addCollaborator,
    removeCollaborator,
  });


  const {
    handleAddShop,
    handleCreateNameOnlyShop,
    handleUpdateShop,
    handleDeleteShop,
    handleAddBudget,
    handleUpdateBudget,
    handleDeleteBudget,
    handleAddCategory,
    handleUpdateCategory,
    handleDeleteCategory,
    handleAddSubCategory,
    handleUpdateSubCategory,
    handleDeleteSubCategory,
    handleMergeAndCleanCategories,
  } = useDataHandlers({
    user,
    activeWorkspaceId,
    plan,
    lang,
    showToast,
    setIsPremiumModalOpen,
    categories,
    setCategories,
    transactions,
    setTransactions,
    budgets,
    setBudgets,
    shops,
    setShops,
  });

  const {
    shopDetailsPromptName,
    setShopDetailsPromptName,
    menuPrompt,
    menuPromptError,
    isApplyingMenuUpdate,
    detailsPromptOpenRef,
    stashedMenuCandidatesRef,
    flushPendingShopDetails,
    handleShopNeedsDetails,
    handleShopMenuUpdateCandidates,
    handleMenuPromptApply,
    handleMenuPromptSkip,
    handleReapplyShopMenu,
    globalMenuPendingState,
    handleReapplyAllShopMenus,
    handleGlobalMenuPromptApply,
    handleGlobalMenuPromptSkip,
  } = useShopMenuPrompts({
    shops,
    publicShops,
    publicShopsFull,
    transactions,
    categories,
    vehicleMaintenance,
    fuelLogs,
    user,
    lang,
    activeTab,
    handleCreateNameOnlyShop,
    handleUpdateShop,
    showToast,
  });

  const handleSaveFuelLogWithMenu = (log: Partial<FuelLog>) => {
    handleSaveFuelLog(log as FuelLog);
    const candidate = buildVehicleMenuCandidate({
      entryModel: 'fuel',
      shopName: log.gasStation || '',
      fuelType: log.fuelType,
      fuelLiters: log.liters,
      fuelPricePerLiter: log.pricePerLiter,
    });
    if (candidate) {
      handleShopMenuUpdateCandidates([candidate]);
      const shopName = candidate.shopName;
      if (isShopNameNeedingDetails(shopName, shops, publicShopsFull, loadShopDetailDismissedKeys())) {
        handleShopNeedsDetails(shopName);
      }
    }
  };

  const handleSaveMaintenanceWithMenu = (maint: Partial<VehicleMaintenance> & { items?: TransactionItem[] }) => {
    handleSaveMaintenance(maint as VehicleMaintenance);
    const candidate = buildVehicleMenuCandidate({
      entryModel: 'vehicle_service',
      shopName: maint.workshopName || '',
      maintServiceType: maint.serviceType,
      maintTitle: maint.title,
      extraNote: maint.note,
      finalAmount: maint.cost,
      laborCost: maint.laborCost,
      rows: maint.items,
    });
    if (candidate) {
      handleShopMenuUpdateCandidates([candidate]);
      const shopName = candidate.shopName;
      if (isShopNameNeedingDetails(shopName, shops, publicShopsFull, loadShopDetailDismissedKeys())) {
        handleShopNeedsDetails(shopName);
      }
    }
  };

  const achievementsSummary = useMemo(
    () =>
      evaluateAchievements({
        transactions,
        debts,
        wallets: computedWallets,
        budgets,
        isPinEnabled: Boolean(pinSettings.isEnabled && pinSettings.pin),
        isCloudSignedIn: Boolean(user && plan !== 'guest'),
      }),
    [transactions, debts, computedWallets, budgets, pinSettings.isEnabled, pinSettings.pin, user, plan]
  );

  const badgeBootReadyRef = useRef(false);
  useEffect(() => {
    if (loading) return;
    const report = evaluateAchievements(
      {
        transactions,
        debts,
        wallets: computedWallets,
        budgets,
        isPinEnabled: Boolean(pinSettings.isEnabled && pinSettings.pin),
        isCloudSignedIn: Boolean(user && plan !== 'guest'),
      },
      { persistNewUnlocks: true }
    );
    if (!badgeBootReadyRef.current) {
      badgeBootReadyRef.current = true;
      return;
    }
    if (report.newlyUnlocked.length > 0) {
      const first = report.newlyUnlocked[0];
      const badgeTitle = pick(first.def.titleMy, first.def.titleEn, lang);
      showToastRef.current(
        `${first.def.emoji} ${pick('ဆုတံဆိပ်သစ် ရရှိပြီ:', 'New Badge Unlocked:', lang)} ${badgeTitle}`,
        'success'
      );
      import('canvas-confetti')
        .then((mod) => mod.default({ particleCount: 45, spread: 60, origin: { y: 0.72 } }))
        .catch(() => {});
    }
  }, [loading, transactions, debts, computedWallets, budgets, pinSettings.isEnabled, pinSettings.pin, user, plan, lang]);

  const tutorialAutoShownRef = useRef(false);
  useEffect(() => {
    // Wait until the user actually enters the app (signed-in or Guest) so we
    // never interrupt LoginScreen. Returning users who already have existing
    // records/debts/budgets are silently graduated and never lectured again.
    if (loading || (!user && !isGuestSession)) return;
    const hasExistingHistory =
      transactions.length > 0 || debts.length > 0 || budgets.length > 0;
    if (hasExistingHistory) {
      if (!hasSeenTutorial) {
        markTutorialSeen();
      }
      return;
    }
    if (
      !tutorialAutoShownRef.current &&
      !overlayPickerOpen &&
      !isLocked &&
      !hasSeenTutorial &&
      !isAuthModalOpen &&
      !isTxModalOpen
    ) {
      tutorialAutoShownRef.current = true;
      openTutorial();
    }
  }, [
    loading,
    user,
    isGuestSession,
    transactions.length,
    debts.length,
    budgets.length,
    overlayPickerOpen,
    isLocked,
    hasSeenTutorial,
    isAuthModalOpen,
    isTxModalOpen,
    openTutorial,
    markTutorialSeen,
  ]);



  // [v6.7g] Migrate a legacy plaintext PIN to hashed (PBKDF2+salt) on
  //         successful unlock. Runs at most once per legacy user.
  const handleLegacyPinMigration = useCallback(async (plainPin: string) => {
    try {
      if (!plainPin || plainPin.length !== 4) return;
      const salt = generateSalt();
      const pinHash = await hashPin(plainPin, salt);
      const migrated: PinLockSettings = {
        isEnabled: true,
        pin: pinHash,
        pinSalt: salt,
        // [v7.7.2 B-10] A legacy PIN only ever existed to lock the
        // app; the initial settings carry requireOnStart:false (not
        // nullish), so `?? true` never fired and the migrated PIN
        // never locked on relaunch.
        requireOnStart: true,
      };
      setPinSettings(migrated);
      safeSetItem('ngwe_pin', JSON.stringify(migrated));
      console.log('[v6.7g] Legacy PIN migrated to PBKDF2-hashed format');
    } catch (err) {
      console.warn('[v6.7g] Legacy PIN migration failed:', err);
    }
  }, [pinSettings.requireOnStart]);

  const handleLockApp = () => {
    // [v6.7e] Support both legacy (4-char) and hashed (64-char) PINs
    if (pinSettings.isEnabled && pinSettings.pin) {
      setIsLocked(true);
    } else {
      setIsPinSetupModalOpen(true);
    }
  };

    const handleSavePinAndLock = (pinHash: string, pinSalt: string) => {
    const updatedSettings: PinLockSettings = {
      isEnabled: true,
      pin: pinHash,
      pinSalt: pinSalt,
      // [v7.7.2 B-10] Setting a PIN from the Lock button must lock on
      // relaunch too (AccountModal already saves true). The initial
      // requireOnStart:false is not nullish, so `?? true` saved false.
      requireOnStart: true,
    };
    setPinSettings(updatedSettings);
    safeSetItem('ngwe_pin', JSON.stringify(updatedSettings));
    setIsLocked(true);
    showToast(t('toast.pinSet', lang));
  };

  // [v7.5.60 A-N04] Tapping the already-selected bottom tab scrolls
  // back to the top instead of doing nothing.
  const handleBottomTabSelect = (tab: string) => {
    if (activeTab === tab) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setActiveTab(tab);
  };

  // Swipe between main bottom-nav destinations (touch only).
  // Left = next, right = previous; last stop opens the Menu drawer.
  const swipeStartRef = useRef<{ x: number; y: number; ignore: boolean } | null>(null);
  const handleMainTouchStart = (e: React.TouchEvent) => {
    const t0 = e.touches[0];
    const el = e.target as HTMLElement;
    const ignore = Boolean(
      el.closest('input, textarea, select, [contenteditable], [data-no-swipe], [role="dialog"], .overflow-x-auto, .overflow-x-scroll, canvas, svg'),
    ) || isSidebarOpen || tutorialOpen || isTxModalOpen || isNotificationModalOpen || isVersionHistoryModalOpen;
    swipeStartRef.current = { x: t0.clientX, y: t0.clientY, ignore };
  };
  const handleMainTouchEnd = (e: React.TouchEvent) => {
    const start = swipeStartRef.current;
    swipeStartRef.current = null;
    if (!start || start.ignore) return;
    const t0 = e.changedTouches[0];
    const dx = t0.clientX - start.x;
    const dy = t0.clientY - start.y;
    if (Math.abs(dx) < 70 || Math.abs(dx) < Math.abs(dy) * 2) return;
    const order = ['dashboard', 'transactions', (powerModules.shops || shopDetailReminders.length > 0) ? 'shops' : 'budget', 'menu'];
    const current = activeTab === 'budgets' ? 'budget' : activeTab;
    const idx = order.indexOf(current);
    if (idx === -1) return;
    const next = dx < 0 ? idx + 1 : idx - 1;
    if (next < 0 || next >= order.length) return;
    if (order[next] === 'menu') setIsSidebarOpen(true);
    else setActiveTab(order[next]);
  };

  // [v7.7.23] Bottom + menu Journal entry: enabled -> the journal
  // screen; OFF -> Dashboard scrolled to the discover/enable card
  // (never a dead end, and nothing journal-related mounts, listens
  // or writes while off).
  // [v7.7.55] The Dashboard card's အစီအစဉ် tab no longer navigates
  // here — it opens the Planner popup sheet on the card itself
  // (PlannerSheetModal, same plan handlers). The full Planner is
  // still the Journal screen's own tab below.

  const handleOpenJournalFromRadial = () => {
    if (journalEnabled) {
      setActiveTab('journal');
      window.scrollTo({ top: 0 });
      return;
    }
    setActiveTab('dashboard');
    window.setTimeout(() => {
      document.querySelector('[data-journal-discover]')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 350);
  };

  // [v7.7.23] Bottom + menu Savings entry: Budget tab (guests see
  // the pots below the lock card there too), scrolled to the pots.
  const handleOpenSavingsFromRadial = () => {
    setActiveTab('budget');
    let tries = 0;
    const scroll = () => {
      const el = document.getElementById('savings-pots-section');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
      if (tries++ < 10) window.setTimeout(scroll, 200);
    };
    window.setTimeout(scroll, 350);
  };

  // [v7.7.48] Desktop/tablet Hero + Records "+": the EXACT phone
  // radial handlers below in PlayfulBottomNav (same functions,
  // same global wallet pick, same Journal opt-in path). The old
  // header "Add" (expense) and rail "New Record"
  // (defaultQuickEntryType: expense|income) are both covered by
  // the menu's Expense/Income items, so no action was lost.
  const desktopQuickAdd = {
    journal: handleOpenJournalFromRadial,
    income: () => handleOpenAddTx('income', globalSingleWalletId),
    debt: handleOpenAddDebt,
    expense: () => handleOpenAddTx('expense', globalSingleWalletId),
    savings: handleOpenSavingsFromRadial,
  };

  // [v7.7.14] Shared offline/host-unreachable notice: main shell
  // and the landing/login screen both show it.
  const offlineBanner = shouldShowOfflineBanner({ isOnline, hostUnreachable }) ? (
      <div className="bg-amber-50 border-b border-amber-200 px-4 py-2 text-center text-xs font-semibold text-amber-900">
        {!isOnline
          ? pick('📶 အင်တာနက် မရှိပါ — စက်ထဲက ဒေတာဖြင့် သုံးနေပါသည်။ အင်တာနက် ပြန်ရလျှင် အလိုအလျောက် Sync လုပ်ပါမည်။', '📶 You are offline — using data stored on this device. It will sync automatically when you are back online.', lang)
          : pick('📶 ဆာဗာနဲ့ ချိတ်လို့ မရသေးပါ — စက်ထဲက ဒေတာဖြင့် ဆက်သုံးနိုင်ပါတယ်။ ချိတ်မိလျှင် အလိုအလျောက် Sync လုပ်ပါမည်။', '📶 Cannot reach the server yet — you can keep using the data on this device. It will sync automatically once connected.', lang)}
        {isOnline && hostUnreachable && alternateHostUrl() && (
          <>
            {' '}
            <a
              href={alternateHostUrl() as string}
              className="underline underline-offset-2 font-bold"
            >
              {pick('အခြားလိပ်စာဖြင့် ဖွင့်ရန်', 'Open the other address', lang)}
            </a>
          </>
        )}
      </div>
  ) : null;

  // Loading screen
  if (loading) {
    return (
      <>
        <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-4">
          <div className="flex flex-col items-center gap-3">
            <FortuneLogo size="lg" style={logoStyle} animate />
            <p className="text-xs text-slate-500 font-medium">
              {t('loading.appStarting', lang)}
            </p>
          </div>
        </div>
        {toastElement}
      </>
    );
  }

  // Landing / Login Screen for unauthenticated or non-guest visitors
  if (!user && !isGuestSession) {
    return (
      <>
        {firstVisitLangNotice && (
          <div className="bg-[#F8FAFC] border-b border-slate-200/70 pb-2">
            <FirstVisitLanguageNotice
              visible={firstVisitLangNotice}
              lang={lang}
              langMode={langMode}
              onOpenPicker={() => setOverlayPickerOpen(true)}
              onDismiss={handleDismissFirstVisitLangNotice}
            />
          </div>
        )}
        {offlineBanner}
        <LoginScreen
          lang={lang}
          onToggleLang={handleToggleLang}
          logoStyle={logoStyle}
          onOpenPrivacy={() => setIsPrivacyModalOpen(true)}
          onOpenUserGuide={() => setIsUserGuideModalOpen(true)}
        />
        {sharedInfoModalsElement}
        {toastElement}
      </>
    );
  }

  // App Main Content
  if (isLocked && pinSettings?.isEnabled && pinSettings?.pin) {
    return (
      <>
        <PinLockScreen
          pinHash={pinSettings.pin}
          pinSalt={pinSettings.pinSalt || ''}
          lang={lang}
          onUnlock={() => setIsLocked(false)}
          onLegacyPinVerified={handleLegacyPinMigration}
          onForgotPin={() => {
            // [v7.5.55 E1] PIN recovery requires a FRESH sign-in. The
            // app stays LOCKED until that sign-in succeeds — unlocking
            // first (the old code did setIsLocked(false) here) let
            // anyone past the PIN with no re-auth at all.
            // [v7.5.60 G-M2] Guests have no account, so say so plainly:
            // the PIN cannot be reset by email. Signing in moves to a
            // new account; the guest data stays on the device and
            // comes back by signing out and continuing as guest.
            const msg = isGuestSession
              ? (pick('ဧည့်သည်အဖြစ် သုံးနေပါသည် — အကောင့် မရှိသဖြင့် PIN ကို Email ဖြင့် ပြန်ယူ၍ မရပါ။\n\nGoogle/Email အကောင့်ဖြင့် ဝင်လိုက်လျှင် အကောင့်အသစ်သို့ ပြောင်းသွားပြီး ယခု ဧည့်သည်ဒေတာကို ဒီအကောင့်မှာ မမြင်ရပါ (ဒေတာက စက်ထဲမှာ ကျန်နေသေးပြီး အကောင့်ထွက်ပြီး ဧည့်သည်အဖြစ် ပြန်ဝင်လျှင် ပြန်မြင်ရပါမည်)။ PIN အဟောင်းကို ဖျက်ပြီး အက်ပ်ကို ဖွင့်ပေးပါမည်။\n\nဆက်လုပ်မလား?', 'You are using Guest Mode — there is no account, so the PIN cannot be reset by email.\n\nSigning in with Google/Email moves you to a new account and this guest data will not show there (it stays on the device — sign out and continue as guest to see it again). The forgotten PIN will be cleared and the app unlocked.\n\nContinue?', lang))
              : (pick('PIN ပြန်လည်သတ်မှတ်ရန် ယခုအကောင့်ဖြင့် ပြန်လည်အတည်ပြုဝင်ရောက်ရန် လိုအပ်ပါသည်။ အက်ပ်ကို လော့ခ်ဖွင့်ရန် အကောင့် ပြန်ဝင်ရပါမည်။ ဝင်ပြီးလျှင် PIN အဟောင်းကို ဖျက်ပေးပါမည် — အကောင့်ထဲမှာ PIN အသစ် ပြန်သတ်မှတ်နိုင်ပါသည်။\n\nဆက်လုပ်မလား?', 'PIN recovery requires re-authenticating your current account. The app stays locked until verification succeeds. After verifying, the forgotten PIN is cleared — you can set a new PIN in Account.\n\nContinue?', lang));
            if (!window.confirm(msg)) return;
            // [v7.7.2 B-02] Capture the guest scope BEFORE sign-in
            // changes it: recovery succeeds by signing in, so by the
            // time onClose runs `user` is non-null and the forgotten
            // GUEST pin was never cleared (sign out -> guest -> still
            // locked with the same forgotten PIN).
            forgotPinWasGuestRef.current = isGuestSession && !user;
            setIsForgotPinRecovery(true);
          }}
        />
        {toastElement}
        {sharedInfoModalsElement}
        {isForgotPinRecovery && (
          <div className="fixed inset-0 z-[110] overflow-y-auto overflow-x-hidden bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-0 sm:p-4">
            <div className="w-full min-h-screen sm:min-h-0 sm:max-w-lg">
              <LoginScreen
                lang={lang}
                onToggleLang={handleToggleLang}
                allowClose={false}
                hideGuestOption={true}
                isForgotPinMode={true}
                lockedEmail={user?.email || null}
                logoStyle={logoStyle}
                onOpenPrivacy={() => setIsPrivacyModalOpen(true)}
                onOpenUserGuide={() => setIsUserGuideModalOpen(true)}
                onClose={() => {
                  const clearedSettings: PinLockSettings = { isEnabled: false, pin: '', pinSalt: '', requireOnStart: false };
                  setPinSettings(clearedSettings);
                  safeSetItem('ngwe_pin', JSON.stringify(clearedSettings));
                  safeRemoveItem('ngwe_pin_lockout');
                  if (!user || forgotPinWasGuestRef.current) {
                    removeScopedRawItem('guest', 'ngwe_pin');
                    removeScopedRawItem('guest', 'ngwe_pin_lockout');
                  }
                  forgotPinWasGuestRef.current = false;
                  setIsForgotPinRecovery(false);
                  setIsLocked(false);
                  setShowLoginModal(false);
                }}
              />
            </div>
          </div>
        )}
      </>
    );
  }

  // [v7.5.76] Post-update "What's New" change list: the current version's
  // own entry is VERSION_HISTORY[0]. Guard the version match so a stale or
  // missing entry never shows another version's changes — and an empty list
  // never renders (the modal is only shown when this is non-empty).
  const whatsNewEntry = LATEST_VERSION_ENTRY;
  const whatsNewChanges: string[] =
    whatsNewEntry && whatsNewEntry.version === CURRENT_APP_VERSION
      ? versionText(whatsNewEntry, 'changes', lang)
      : [];

  // [v7.5.76] Update-modal change list in the user's language. Empty when
  // version.json carried no usable changes — the modal then falls back to
  // the generic one-liner instead of showing an empty list.
  const updateChanges: string[] = updateAvailable
    ? versionText(updateAvailable, 'changes', lang)
    : [];

  if (isDashHost) {
    if (loading) {
      return (
        <div className="min-h-screen min-h-dvh bg-[#F8FAFC] flex items-center justify-center">
          <div className="text-sm font-black text-slate-500">{pick('ဖတ်နေသည်…', 'Loading…', lang)}</div>
        </div>
      );
    }
    if (!user || isGuestSession) {
      return (
        <div className="min-h-screen min-h-dvh bg-[#F8FAFC] flex justify-center p-0 sm:p-4">
          <div className="w-full sm:max-w-lg m-auto">
            <LoginScreen
              lang={lang}
              onToggleLang={handleToggleLang}
              allowClose={false}
              hideGuestOption
              logoStyle={logoStyle}
              onOpenPrivacy={() => setIsPrivacyModalOpen(true)}
              onOpenUserGuide={() => setIsUserGuideModalOpen(true)}
            />
          </div>
        </div>
      );
    }
    if (!isAdmin) {
      return (
        <div className="min-h-screen min-h-dvh bg-[#F8FAFC] flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-3xl shadow-sm p-6 max-w-sm w-full text-center space-y-3">
            <div className="text-lg font-black text-slate-900">{pick('ခွင့်မရှိပါ', 'No access', lang)}</div>
            <p className="text-sm font-bold text-slate-500">
              {pick('ဤအကောင့်တွင် Admin ခွင့်ပြုချက် မရှိပါ။', 'This account does not have admin access.', lang)}
            </p>
            <button
              type="button"
              onClick={() => void logout()}
              className="px-4 py-2 rounded-xl bg-violet-600 text-white text-sm font-bold hover:bg-violet-700 cursor-pointer"
            >
              {pick('အကောင့်ထွက်မည်', 'Sign out', lang)}
            </button>
          </div>
        </div>
      );
    }
    return (
      <div className="min-h-screen min-h-dvh bg-[#F8FAFC]">
        <React.Suspense
          fallback={
            <div className="min-h-dvh flex items-center justify-center text-sm font-black text-slate-500">
              {pick('ဖတ်နေသည်…', 'Loading…', lang)}
            </div>
          }
        >
          <AdminPanel isOpen onClose={() => undefined} lang={lang} categories={categories} fullPage />
        </React.Suspense>
      </div>
    );
  }

  return (
    <div data-app-shell className="min-h-screen min-h-dvh bg-[#F8FAFC] flex flex-col selection:bg-violet-600 selection:text-white pb-[calc(10rem+env(safe-area-inset-bottom))] md:pb-[calc(40px+1.5rem+env(safe-area-inset-bottom))] relative">
      {/* [v7.6.97] Header spacer: the Navbar is `fixed` (out of flow),
          so this spacer — first in the shell, BEFORE the banners, which
          sit above the Navbar in flow and would otherwise be covered by
          the fixed header at scroll top (harness: offline banner at
          0–49px on the base tree) — reserves exactly the measured header
          height: 57px below sm, 73px at sm+ (h-14/sm:h-18 inner row +
          1px border; identical in MY/EN/TH/ZH at 360/390/768/1280).
          Explicit px, not h-14 + border: Tailwind's border-box sizing
          would make h-14 + border-b total 56px, 1px short. If the
          header's height classes ever change, this spacer must change
          with them. */}
      <div aria-hidden="true" className="h-[calc(57px+env(safe-area-inset-top))] sm:h-[calc(73px+env(safe-area-inset-top))] shrink-0" />
      {isPrivacyCurtainActive && (
        <div
          className="fixed inset-0 z-[9999] bg-[#120B1C]/95 backdrop-blur-xl flex flex-col items-center justify-center text-white p-6"
          aria-hidden="true"
        >
          <Shield className="w-12 h-12 text-amber-300 mb-3" />
          <div className="text-base font-bold">{pick('ငွေစာရင်း — လုံခြုံရေးကာကွယ်ထားသည်', 'NgweSarYin — Privacy Shield Active', lang)}</div>
        </div>
      )}
      <QuotaExceededNotificationBanner lang={lang} onOpenSyncStatus={() => setIsSyncStatusDrawerOpen(true)} />
      <ConflictBanner lang={lang} />
      {offlineBanner}
      {pwaPromptReady &&
        !overlayPickerOpen &&
        !isAccountModalOpen &&
        !isVersionHistoryModalOpen &&
        !guestMigrationSummary &&
        !isTxModalOpen &&
        !isDebtModalOpen &&
        !isRepaymentModalOpen &&
        !isReconcileModalOpen && <PWAInstallPrompt lang={lang} />}

      <Navbar
        onOpenShareApp={() => setIsShareAppModalOpen(true)}
        currentPlan={plan}
        premiumExpiresAt={userProfile?.premiumExpiresAt}
        usageChip={usageChip}
        onOpenSearch={() => setIsSearchModalOpen(true)}
        onOpenAccountModal={() => setIsAccountModalOpen(true)}
        onLockApp={handleLockApp}
        lang={lang}
        setActiveTab={setActiveTab}
        logoStyle={logoStyle}
        onSelectLogoStyle={handleSelectLogoStyle}
        onOpenNotificationModal={() => setIsNotificationModalOpen(true)}
        unreadNotificationCount={unreadNotificationCount}
        onOpenAdminPanel={handleOpenAdminPanel}
      />

      <AdminBroadcastBanner lang={lang} />
      <EmailVerificationBanner lang={lang} variant="banner" />
      <FirstVisitLanguageNotice
        visible={firstVisitLangNotice}
        lang={lang}
        langMode={langMode}
        onOpenPicker={() => setOverlayPickerOpen(true)}
        onDismiss={handleDismissFirstVisitLangNotice}
      />
      {/* [v7.5.56 D2] Pending share invites — owner label is the
          ownerEmail prefix, never the literal 'Partner' (D5). */}
      {pendingInvites.map((inv) => {
        const ownerLabel = inv.ownerEmail ? inv.ownerEmail.split('@')[0] : '';
        const busy = inviteBusyDocId === inv.docId;
        return (
          <div key={inv.docId} className="max-w-7xl lg:max-w-none w-full mx-auto px-4 sm:px-6 lg:px-8 pt-3">
            <div className="bg-violet-50 border border-violet-300 rounded-2xl px-4 py-2.5 text-xs font-bold text-violet-900 flex items-center justify-between gap-3">
              <span className="min-w-0 break-words">
                {pickTpl('{0} မှ {1}မျှဝေထားသည် — လက်ခံမည် / ငြင်းပယ်မည်', '{0} shared {1}with you — Accept / Decline', lang, ownerLabel, inv.walletName ? `“${inv.walletName}” ` : '')}
              </span>
              <span className="flex gap-2 shrink-0">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleAcceptInvite(inv.docId)}
                  className="px-3 py-1 rounded-lg bg-violet-600 text-white text-[11px] font-bold cursor-pointer disabled:opacity-50"
                >
                  {pick('လက်ခံမည်', 'Accept', lang)}
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleDeclineInvite(inv.docId)}
                  className="px-3 py-1 rounded-lg bg-white border border-violet-300 text-violet-800 text-[11px] font-bold cursor-pointer disabled:opacity-50"
                >
                  {pick('ငြင်းပယ်မည်', 'Decline', lang)}
                </button>
              </span>
            </div>
          </div>
        );
      })}
      {plan === 'premium' && userProfile?.premiumExpiresAt && (() => {
        const daysLeft = getPremiumDaysLeft(resolvePremiumExpiryIso(userProfile.premiumExpiresAt, null));
        if (daysLeft === null || daysLeft > 3 || daysLeft < 0) return null;
        return (
          <div className="max-w-7xl lg:max-w-none w-full mx-auto px-4 sm:px-6 lg:px-8 pt-3">
            <div className="bg-amber-50 border border-amber-300 rounded-2xl px-4 py-2.5 text-xs font-bold text-amber-900 flex items-center justify-between gap-3">
              <span className="min-w-0">{pickTpl('⚠️ Premium သက်တမ်း {0} ရက်သာ ကျန်ပါသည် — သက်တမ်းတိုးရန် Code အသစ် ထည့်ပါ', '⚠️ Premium expires in {0} day(s) — redeem a new code to renew', lang, daysLeft)}</span>
              <button type="button" onClick={() => setIsPremiumModalOpen(true)} className="px-3 py-1 rounded-lg bg-amber-700 text-white text-[11px] font-bold cursor-pointer shrink-0">
                {pick('သက်တမ်းတိုးမည်', 'Renew', lang)}
              </button>
            </div>
          </div>
        );
      })()}


      {/* <PlanBanner /> Removed to save space as per user request */}

      <Sidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        currentPlan={plan}
        transactionsCount={transactions.length}
        debtsCount={debts.length}
        walletsCount={computedWallets.length}
        vehiclesCount={vehicles.length}
        lang={lang}
        onToggleLang={handleToggleLang}
        onOpenAccountModal={() => setIsAccountModalOpen(true)}
        onOpenSearch={() => setIsSearchModalOpen(true)}
        onOpenLogin={() => setIsAuthModalOpen(true)}
        onOpenAdminPanel={handleOpenAdminPanel}
        onLockApp={handleLockApp}
        onOpenPrivacy={() => setIsPrivacyModalOpen(true)}
        onOpenUserGuide={() => setIsUserGuideModalOpen(true)}
        onOpenShareApp={() => setIsShareAppModalOpen(true)}
        onOpenVersionHistory={() => setIsVersionHistoryModalOpen(true)}
        onManualSync={handleFullManualSync}
        journalEnabled={journalEnabled}
      />

      {/* [v7.7.3 + PR#17 combined shell] Phone (<768px): single
          column, drawer + bottom pill, exactly as PR#17. Tablet
          (768-1023px): PR DesktopNavRail (240px) + centre, pill
          hidden (PR), cards inline — a 300px right rail here would
          crush the centre to ~160px. Desktop (>=1024px): PR left
          rail + centre + 320px right rail (layout), container
          full width, gap 20px, header Add. Page scrolls; rails
          sticky under the fixed header. No root overflow added. */}
      <div className="flex-1 w-full flex items-start">
        <DesktopNavRail
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          onToggleLang={handleToggleLang}
          lang={lang}
          counts={{
            transactions: transactions.length,
            wallets: computedWallets.length,
            debts: debts.length,
            vehicles: vehicles.length,
            badgesUnlocked: achievementsSummary.unlockedCount,
            badgesTotal: achievementsSummary.totalCount,
          }}
          shopReminderCount={shopDetailReminders.length}
          journalEnabled={journalEnabled}
        />

        <div className="flex-1 min-w-0">
      <main className="flex-1 w-full mx-auto px-4 sm:px-6 lg:px-8 py-4" onTouchStart={handleMainTouchStart} onTouchEnd={handleMainTouchEnd}>
        <LayoutSlotsProvider>
          {/* [v7.7.12] Right rail grows with the screen: 320/380/420/
              460/480px. One min-[...] variant family for every tier —
              named lg:/xl: variants sort after arbitrary min-[] in
              Tailwind's cascade and kept 380px winning at 1920px
              (probe-proven). Centre stays minmax(0,1fr). */}
          <div className="min-[1024px]:grid min-[1024px]:grid-cols-[minmax(0,1fr)_320px] min-[1280px]:grid-cols-[minmax(0,1fr)_380px] min-[1440px]:grid-cols-[minmax(0,1fr)_420px] min-[1600px]:grid-cols-[minmax(0,1fr)_460px] min-[1920px]:grid-cols-[minmax(0,1fr)_480px] lg:gap-5 lg:items-start">
            <div
              className={
                'lg:col-start-1 lg:row-start-1 lg:min-w-0' +
                (centreCapForTab(activeTab)
                  ? ' lg:w-full lg:max-w-[720px] lg:justify-self-center'
                  : '')
              }
            >
        <React.Suspense fallback={
          <div className="flex flex-col items-center justify-center p-12 text-slate-400 gap-2">
            <div className="w-6 h-6 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" />
            <span className="text-xs font-medium">{t('loading.component', lang)}</span>
          </div>
        }>
        <div className={activeTab === 'dashboard' ? '' : 'hidden'}>
          <div className="space-y-4">
            <Dashboard
              transactions={transactions}
              debts={debts}
              wallets={computedWallets}
              categories={categories}
              budgets={budgets}
              fuelLogs={fuelLogs}
              maintenanceLogs={vehicleMaintenance}
              plan={plan}
              lang={lang}
              demoActive={demoActive}
              onLoadDemoData={handleLoadDemoData}
              onClearDemoData={handleClearDemoData}
              onSelectTab={setActiveTab}
              onOpenTransaction={setViewingTransaction}
              onDuplicateTransaction={(tx) => handleOpenAddTx(tx.type, globalSingleWalletId || tx.walletId, 'general', tx)}
              onOpenUpgrade={() => setIsPremiumModalOpen(true)}
              selectedWalletId={globalWalletId}
              selectedWalletIds={globalWalletIds}
              hasExplicitWalletSelection={hasExplicitGlobalWalletSelection}
              onChangeSelectedWalletIds={handleGlobalWalletIdsChange}
              onExplicitSelection={handleGlobalWalletExplicit}
              onOpenAccountModal={() => setIsAccountModalOpen(true)}
              onClearAllData={() => handleClearAllData()}
              onExportJson={handleExportJson}
              onImportJson={handleImportJson}
              onManualSync={handleFullManualSync}
                    cloudTxIds={cloudTxIds}
              journalEnabled={journalEnabled}
              journalEntries={journal.entries}
              journalSyncStateById={journal.syncStateById}
              journalIsGuest={isGuestSession || !user}
              onJournalMonthChange={journal.setMonthKey}
              onAddJournal={(date) => setJournalEditor({ date })}
              onEditJournal={(entry) => setJournalEditor({ date: entry.date, entryId: entry.id })}
              onDeleteJournal={handleDeleteJournalEntry}
              onTogglePlanDone={handleTogglePlanDone}
              onTogglePlanSubtask={handleTogglePlanSubtask}
              journalLocked={journalLocked}
              journalPinHash={journalPinHash}
              journalPinSalt={journalPinSalt}
              onUnlockJournal={() => setJournalUnlocked(true)}
              onOpenJournalSettings={() => handleOpenSettings('general')}
              onCreatePlan={handleCreatePlan}
              onUpdatePlan={handleUpdatePlan}
              onConvertPlan={handleConvertPlan}
              onQuickAddTransaction={handleCreatePotTransfer}
              desktopQuickAdd={desktopQuickAdd}
            />
            <AdBanner
              plan={plan}
              lang={lang}
              slot="dashboard-bottom"
              onOpenUpgradeModal={() => setIsPremiumModalOpen(true)}
                  />
          </div>
        </div>

        {journalEnabled && (
          <div className={activeTab === 'journal' ? '' : 'hidden'}>
            <JournalView
              lang={lang}
              isGuest={isGuestSession || !user}
              entries={journal.entries}
              syncStateById={journal.syncStateById}
              hasMore={journal.hasMore}
              loadingMore={journal.loadingMore}
              searchedAll={journal.searchedAll}
              searchingAll={journal.searchingAll}
              onAddToday={(section) => setJournalEditor({ date: getTodayLocalStr(), section })}
              onEdit={(entry) => setJournalEditor({ date: entry.date, entryId: entry.id })}
              onDeleteRequest={handleDeleteJournalEntry}
              onLoadMore={() => void journal.loadListPage()}
              onSearchAll={() => void journal.searchAllNotes()}
              onAddWithPrompt={(promptText, section) =>
                setJournalEditor({ date: getTodayLocalStr(), initialText: promptText + '\n\n', section })
              }
              onToggleBookmark={handleToggleJournalBookmark}
              onRenameTag={handleRenameJournalTag}
              onDeleteTag={handleDeleteJournalTag}
              onAddWithTemplate={(body, section) =>
                setJournalEditor({ date: getTodayLocalStr(), initialText: body, section })
              }
              onJournalPinChanged={() => setJournalPinRecord(loadJournalPin())}
              onCreatePlan={handleCreatePlan}
              onUpdatePlan={handleUpdatePlan}
              onTogglePlanDone={handleTogglePlanDone}
              onTogglePlanSubtask={handleTogglePlanSubtask}
              onConvertPlan={handleConvertPlan}
              onJournalMonthChange={journal.setMonthKey}
              locked={journalLocked}
              pinHash={journalPinHash}
              pinSalt={journalPinSalt}
              onUnlock={() => setJournalUnlocked(true)}
              onLock={journalHasPin ? () => setJournalUnlocked(false) : undefined}
            />
          </div>
        )}

        <div className={activeTab === 'transactions' ? '' : 'hidden'}>
          {visitedTabs.transactions && (
          <div className="space-y-4">
            <TransactionsView
              transactions={transactions}
              categories={categories}
              wallets={computedWallets}
              plan={plan}
              maxFreeTransactions={limits.maxTransactions}
                    lang={lang}
              dataScope={dataScope}
              onSetDataScope={handleSetDataScope}
              onDeleteTransaction={handleDeleteTransaction}
              onBulkDeleteTransactions={handleBulkDeleteTransactions}
              onEditTransaction={handleOpenEditTx}
              onOpenUpgradeModal={() => setIsPremiumModalOpen(true)}
                    cloudTxIds={cloudTxIds}
                    fuelLogs={fuelLogs}
                    maintenanceLogs={vehicleMaintenance}
                    onRefreshSync={handleFullManualSync}
                    // [v7.6.45] Balance card's Reports button.
                    onSelectTab={setActiveTab}
                    selectedWallet={globalWalletId}
                    selectedWalletIds={globalWalletIds}
                    onChangeSelectedWalletIds={handleGlobalWalletIdsChange}
                    onExplicitSelection={handleGlobalWalletExplicit}
                    onResetWalletSelection={handleGlobalWalletReset}
                    desktopQuickAdd={desktopQuickAdd}
            />
            <AdBanner
              plan={plan}
              lang={lang}
              slot="inline-compact"
              onOpenUpgradeModal={() => setIsPremiumModalOpen(true)}
                  />
          </div>
          )}
        </div>

        <div className={activeTab === 'categories' ? '' : 'hidden'}>
          {visitedTabs.categories && (
          <div className="space-y-4">
            <CategoriesView
              categories={categories}
              plan={plan}
              lang={lang}
                    onOpenUpgradeModal={() => setIsPremiumModalOpen(true)}
              onAddCategory={handleAddCategory}
              onUpdateCategory={handleUpdateCategory}
              onDeleteCategory={handleDeleteCategory}
              onAddSubCategory={handleAddSubCategory}
              onDeleteSubCategory={handleDeleteSubCategory}
              onUpdateSubCategory={handleUpdateSubCategory}
              onMergeCategories={handleMergeAndCleanCategories}
            />
            <AdBanner
              plan={plan}
              lang={lang}
              slot="inline-compact"
              onOpenUpgradeModal={() => setIsPremiumModalOpen(true)}
                  />
          </div>
          )}
        </div>
        <div className={activeTab === 'education' ? '' : 'hidden'}>
          {visitedTabs.education && (
            <React.Suspense fallback={null}>
              <EducationView lang={lang} />
            </React.Suspense>
          )}
        </div>
        <div className={activeTab === 'debts' ? '' : 'hidden'}>
          <div className="space-y-4">
            {plan === 'guest' || !limits.hasDebts ? (
              <div className="bg-white p-8 sm:p-12 rounded-3xl border border-slate-200 text-center space-y-4 shadow-xs max-w-lg mx-auto my-6">
                <div className="w-16 h-16 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center mx-auto text-2xl border border-amber-200 shadow-inner">
                  🔒
                </div>
                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    {pick('အကြွေး စာရင်း', 'Debt Tracking', lang)}
                  </h2>
                  <p className="text-xs font-semibold text-amber-700 mt-1">
                    {pick('ဧည့်သည်စနစ်တွင် မရရှိနိုင်ပါ', 'Locked in Guest Mode', lang)}
                  </p>
                  <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1.5 leading-relaxed">
                    {pick('အကြွေးနှင့် အရစ်ကျ မှတ်တမ်းများ ထည့်သွင်းရန် Google Account ဖြင့် အခမဲ့ Sign in ပြုလုပ်ပါ — Free အစီအစဉ်နဲ့ပင် ရပါသည် (Premium မလိုပါ)', 'To track debts and repayments, please Sign in with Google for free — even on the Free plan, no Premium needed.', lang)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsAuthModalOpen(true)}
                  className="px-6 py-2.5 bg-violet-600 hover:bg-violet-700 text-white font-bold text-xs rounded-xl shadow-xs transition-all active:scale-95 cursor-pointer"
                >
                  {pick('Google Account ဖြင့် ဝင်ရောက်မည်', 'Sign In with Google', lang)}
                </button>
              </div>
            ) : visitedTabs.debts ? (
              <DebtsView
                debts={debts}
                wallets={computedWallets}
                plan={plan}
                maxFreeDebts={limits.maxDebts}
                lang={lang}
                selectedWalletIds={globalWalletIds}
                selectedWallet={globalWalletId}
                onPickSingleWallet={handleGlobalWalletSingleChange}
                onAddDebt={handleOpenAddDebt}
                onEditDebt={(debt) => { setEditingDebt(debt); setIsDebtModalOpen(true); }}
                onRecordRepayment={(debt) => {
                  setSelectedDebtForRepayment(debt);
                  setEditingRepayment(null);
                  setIsRepaymentModalOpen(true);
                }}
                onEditRepayment={(debt, rep) => {
                  setSelectedDebtForRepayment(debt);
                  setEditingRepayment(rep);
                  setIsRepaymentModalOpen(true);
                }}
                onDeleteDebt={handleDeleteDebt}
                onDeleteRepayment={handleDeleteRepayment}
                onToggleStatus={handleToggleDebtStatus}
                onOpenUpgradeModal={() => setIsPremiumModalOpen(true)}
                      />
            ) : null}
            <AdBanner
              plan={plan}
              lang={lang}
              slot="inline-compact"
              onOpenUpgradeModal={() => setIsPremiumModalOpen(true)}
                  />
          </div>
        </div>

        <div className={activeTab === 'wallets' ? '' : 'hidden'}>
          {visitedTabs.wallets && (
          <div className="space-y-4">
            <WalletsView
              wallets={computedWallets}
              transactions={transactions}
              categories={categories}
              plan={plan}
              maxFreeWallets={limits.maxWallets}
              lang={lang}
              onAddWallet={handleAddWallet}
              onUpdateWallet={handleUpdateWallet}
              onDeleteWallet={handleDeleteWallet}
              onTransferFunds={handleTransferFunds}
              defaultTransferFromWalletId={globalSingleWalletId}
              onOpenUpgradeModal={() => setIsPremiumModalOpen(true)}
                    onOpenReconcileModal={(walletId) => {
                setSelectedWalletForReconcile(walletId);
                setIsReconcileModalOpen(true);
              }}
              onAddTransaction={handleOpenAddTx}
              onShareWallet={handleShareWallet}
              onUnshareWallet={handleUnshareWallet}
              onUpdatePermissions={handleUpdateWalletPermissions}
              onTransferOwnership={handleTransferOwnership}
              maxCollaborators={limits.maxCollaborators}
              onOpenSignIn={() => setIsAuthModalOpen(true)}
              onSendToPot={handleSendWalletToPot}
            />
            <AdBanner
              plan={plan}
              lang={lang}
              slot="inline-compact"
              onOpenUpgradeModal={() => setIsPremiumModalOpen(true)}
                  />
          </div>
          )}
        </div>

        {/* [v7.5.75] Split: the old Analytics tab is now three
            top-level tabs — 'reports' (အစီရင်ခံစာ), 'budget'
            (ဘတ်ဂျက်), 'compare' (ဈေးနှုန်း နှိုင်းယှဉ်). One mounted
            AnalyticsView serves all three; App picks the section via
            initialSubTab. 'analytics' stays as an alias for Reports
            (legacy navigation only — the Dashboard health modal now
            goes to 'budget', matching the AnalyticsView instance)
            and legacy 'budgets' too, so no existing navigation
            breaks. */}
        <div className={(activeTab === 'analytics' || activeTab === 'budgets' || activeTab === 'reports' || activeTab === 'budget' || activeTab === 'compare') ? '' : 'hidden'}>
          <div className="space-y-4">
            {plan === 'guest' || !limits.hasBudgets ? (
              <>
              <GuestSummaryCard
                transactions={pickScopedTransactions}
                wallets={computedWallets}
                categories={categories}
                lang={lang}
                onOpenSignIn={() => setIsAuthModalOpen(true)}
              />
              {/* [v7.6.09] The lock covers Analysis / Compare Price /
                  Budgets, but local summary & savings pots sit OUTSIDE it. */}
              <div className="bg-white p-6 sm:p-10 rounded-3xl border border-slate-200 text-center space-y-4 shadow-xs max-w-lg mx-auto my-4">
                <div className="w-16 h-16 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center mx-auto text-2xl border border-amber-200 shadow-inner">
                  🔒
                </div>
                <div>
                  {/* [v7.5.60 S-69] The lock screen covers the WHOLE
                      analytics tab — Analysis + Compare Price + Budget —
                      so the title must say so and list what is locked,
                      not just "ဘတ်ဂျက်". [v7.5.75] The same single gate
                      now guards all three split top-level tabs
                      ('reports' / 'budget' / 'compare') plus the legacy
                      'analytics' alias — a guest sees this identical
                      lock on every one of them. */}
                  <h2 className="text-lg font-bold text-slate-900">
                    {pick('Analysis၊ ဈေးနှုန်း နှိုင်းယှဉ် နှင့် ဘတ်ဂျက် (ဧည့်သည်စနစ်တွင် မရရှိနိုင်ပါ)', 'Analysis, Compare Price & Budgets Locked in Guest Mode', lang)}
                  </h2>
                  <ul className="text-xs text-slate-500 max-w-sm mx-auto mt-2 space-y-1 text-left list-none">
                    <li>🔒 {pick('Analysis — ဝင်ငွေ/ထွက်ငွေ အစီရင်ခံစာနှင့် ဇယားများ', 'Analysis — income/expense reports and charts', lang)}</li>
                    <li>🔒 {pick('ဈေးနှုန်း နှိုင်းယှဉ် — ပစ္စည်းဈေးနှုန်း နှိုင်းယှဉ်ခြင်း', 'Compare Price — comparing item prices', lang)}</li>
                    <li>🔒 {pick('ဘတ်ဂျက် — လစဉ် ဘတ်ဂျက် စီမံခန့်ခွဲခြင်း', 'Budgets — managing monthly budgets', lang)}</li>
                  </ul>
                  <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1.5 leading-relaxed">
                    {pick('Google Account ဖြင့် အခမဲ့ Sign in ပြုလုပ်ရုံနဲ့ အထက်ပါ feature တွေ သုံးနိုင်ပါပြီ — Free အစီအစဉ်နဲ့ပင် ရပါသည် (Premium မလိုပါ)', 'Just sign in with Google for free to use the features above — even on the Free plan, no Premium needed.', lang)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsAuthModalOpen(true)}
                  className="px-6 py-2.5 bg-violet-600 hover:bg-violet-700 text-white font-bold text-xs rounded-xl shadow-xs transition-all active:scale-95 cursor-pointer"
                >
                  {pick('Google Account ဖြင့် ဝင်ရောက်မည်', 'Sign In with Google', lang)}
                </button>
              </div>
              <SavingsPots lang={lang} wallets={computedWallets} categories={categories} onCreatePotTransfer={handleCreatePotTransfer} />
              </>
            ) : ['analytics', 'budgets', 'reports', 'budget', 'compare'].some((t) => visitedTabs[t]) ? (
              <AnalyticsView
                transactions={transactions}
                categories={categories}
                wallets={computedWallets}
                debts={debts}
                budgets={budgets}
                plan={plan}
                lang={lang}
                maxBudgetCategories={limits.maxBudgetCategories}
                onAddBudget={handleAddBudget}
                onUpdateBudget={handleUpdateBudget}
                onDeleteBudget={handleDeleteBudget}
                onOpenUpgradeModal={() => setIsPremiumModalOpen(true)}
                        onSelectTab={setActiveTab}
                        selectedWalletIds={globalWalletIds}
                        selectedWallet={globalWalletId}
                        hasExplicitWalletSelection={hasExplicitGlobalWalletSelection}
                        onChangeSelectedWalletIds={handleGlobalWalletIdsChange}
                        onExplicitSelection={handleGlobalWalletExplicit}
                        menuPublicShops={publicShopsFull}
                        menuPrivateShops={shops}
                        onCreatePotTransfer={handleCreatePotTransfer}
                        // [v7.6.32] Donut drill-down: a record tapped
                        // in the donut's expanded panel opens the
                        // same read-only view as a search hit.
                        onSelectTransaction={(t) => setViewingTransaction(t)}
                        // [v7.6.45] Statement detail fallback: the
                        // Reports statement resolves note-less
                        // fuel/maintenance rows from these logs.
                        fuelLogs={fuelLogs}
                        maintenanceLogs={vehicleMaintenance}
                        // [v7.5.75] Deep-link: which of the three split
                        // sections to show. 'budget' → Budget,
                        // 'compare' → Compare Price, everything else
                        // ('reports', legacy 'analytics' / 'budgets')
                        // → Reports (the default).
                        initialSubTab={activeTab === 'budget' ? 'budget' : activeTab === 'compare' ? 'compare' : 'reports'}
              />
            ) : null}
            <AdBanner
              plan={plan}
              lang={lang}
              slot="inline-compact"
              onOpenUpgradeModal={() => setIsPremiumModalOpen(true)}
                  />
          </div>
        </div>

        <div className={activeTab === 'data_management' ? '' : 'hidden'}>
          {visitedTabs.data_management && (
          <DataManagementView
            transactions={transactions}
            debts={debts}
            wallets={computedWallets}
            categories={categories}
            budgets={budgets}
            vehicles={vehicles}
            shops={shops}
            plan={plan}
            lang={lang}
            cloudTxIds={cloudTxIds}
            onClearAllData={() => handleClearAllData()}
            onExportJson={handleExportJson}
            onBuildFullBackup={collectFullBackupForExport}
            onImportJson={handleImportJson}
            onOpenPremiumModal={() => setIsPremiumModalOpen(true)}
            onOpenSyncStatus={() => setIsSyncStatusDrawerOpen(true)}
            onImportCsvTransactions={handleImportCsvTransactions}
            maxTransactions={limits.maxTransactions}
          />
          )}
        </div>

        <div className={activeTab === 'plans' ? '' : 'hidden'}>
          <div className="max-w-5xl mx-auto py-6">
            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8">
              <div className="text-center max-w-xl mx-auto mb-8">
                <div className="flex items-center justify-center gap-1">
                  <h1 className="text-2xl sm:text-3xl font-black text-slate-900 min-w-0">
                    {pick('ဧည့်သည် / Free / Premium ဝန်ဆောင်မှု အဆင့်များ', 'Guest vs Free vs Premium Membership Plans', lang)}
                  </h1>
                  {/* [v7.6.64] Heading explanation behind an info icon. */}
                  <HeadingInfoButton info={plansInfo} lang={lang} />
                </div>
                {plansInfo.open && (
                <p className="text-xs sm:text-sm text-slate-500 mt-2">
                  {pick('လူကြီးမင်း၏ လိုအပ်ချက်နှင့်ကိုက်ညီသော အစီအစဉ်ကို ရွေးချယ်အသုံးပြုနိုင်ပါသည်', 'Choose the plan that best fits your financial management needs', lang)}
                </p>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div
                  className={`p-5 rounded-2xl border-2 flex flex-col justify-between ${
                    plan === 'guest' ? 'border-slate-700 bg-slate-50/80 shadow-xs' : 'border-slate-200 bg-white'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <h3 className="font-bold text-base text-slate-900">{pick('ဧည့်သည်စနစ်', 'Guest Mode', lang)}</h3>
                      {plan === 'guest' && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-800 text-white">
                          {pick('လက်ရှိသုံးနေသည်', 'Current', lang)}
                        </span>
                      )}
                    </div>
                    <div className="text-xl font-black text-slate-900 mt-2">
                      0 MMK <span className="text-xs font-normal text-slate-500">/ {pick('Account မလို', 'No account needed', lang)}</span>
                    </div>

                    <ul className="mt-4 space-y-2 text-xs text-slate-600">
                      <li className="flex items-center gap-1.5 font-medium">✓ {pickTpl('တစ်လ အတွင်း မှတ်တမ်း {0} ခု', '{0} tx / calendar month', lang, fmtCount(guestLimits.maxTransactions, lang))}</li>
                      <li className="flex items-center gap-1.5 font-medium">✓ {pickTpl('ပိုက်ဆံအိတ် {0} ခုသာ (Cash)', '{0} Wallet only', lang, fmtCount(guestLimits.maxWallets, lang))}</li>
                      <li className="flex items-center gap-1.5 text-rose-700 font-medium">✕ {pick('အကြွေး စာရင်း (မရပါ)', 'No Debt Tracking', lang)}</li>
                      <li className="flex items-center gap-1.5 text-rose-700 font-medium">✕ {pick('စုငွေ ပန်းတိုင် (မရပါ)', 'No Savings Target', lang)}</li>
                      <li className="flex items-center gap-1.5 text-rose-700 font-medium">✕ {pick('ဘတ်ဂျက် စီမံခြင်း (မရပါ)', 'No Budgeting', lang)}</li>
                      <li className="flex items-center gap-1.5 text-slate-400">✕ {pick('ပိုက်ဆံအိတ် မျှဝေခြင်း (မရပါ)', 'No Wallet Sharing', lang)}</li>
                      <li className="flex items-center gap-1.5 text-slate-400">✕ {pick('Cloud Auto-Sync (မပါ)', 'No Cloud Sync', lang)}</li>
                    </ul>
                  </div>

                  <button
                    disabled={plan === 'guest'}
                    onClick={() => {
                      showToast(t('toast.guestMode', lang));
                    }}
                    className={`mt-6 w-full py-2 rounded-xl font-bold text-xs transition-colors ${
                      plan === 'guest'
                        ? 'bg-slate-200 text-slate-700 cursor-default'
                        : 'border border-slate-300 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {plan === 'guest' ? (pick('လက်ရှိသုံးနေသည်', 'Active Plan', lang)) : (pick('ဧည့်သည်အဆင့်', 'Guest Tier', lang))}
                  </button>
                </div>

                <div
                  className={`p-5 rounded-2xl border-2 flex flex-col justify-between ${
                    plan === 'free' ? 'border-violet-600 bg-violet-50/20 shadow-xs ring-2 ring-violet-500/20' : 'border-slate-200 bg-white'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <h3 className="font-bold text-base text-slate-900">{pick('အခြေခံအဆင့်', 'Free Plan', lang)}</h3>
                      {plan === 'free' && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                          {pick('လက်ရှိသုံးနေသည်', 'Current', lang)}
                        </span>
                      )}
                    </div>
                    <div className="text-xl font-black text-slate-900 mt-2">
                      0 MMK <span className="text-xs font-normal text-slate-500">/ Google Sign-In</span>
                    </div>

                    <ul className="mt-4 space-y-2 text-xs text-slate-600">
                      <li className="flex items-center gap-1.5 font-semibold text-emerald-800">✓ {pickTpl('တစ်လ အတွင်း မှတ်တမ်း {0} ခု', '{0} tx / calendar month', lang, fmtCount(freeLimits.maxTransactions, lang))}</li>
                      <li className="flex items-center gap-1.5 font-semibold text-emerald-800">✓ {pickTpl('အကြွေးစာရင်း {0} ခု', 'Up to {0} Debts', lang, fmtCount(freeLimits.maxDebts, lang))}</li>
                      <li className="flex items-center gap-1.5 font-semibold text-emerald-800">✓ {pickTpl('ပိုက်ဆံအိတ် {0} ခု', '{0} Wallets', lang, fmtCount(freeLimits.maxWallets, lang))}</li>
                      <li className="flex items-center gap-1.5 font-semibold text-violet-700">✓ {pickTpl('ပိုက်ဆံအိတ် မျှဝေခြင်း ({0} ယောက်)', 'Share Wallet ({0} members)', lang, fmtCount(freeLimits.maxCollaborators, lang))}</li>
                      <li className="flex items-center gap-1.5 font-semibold text-emerald-800">✓ {pick('စုငွေ ပန်းတိုင် ရရှိမည်', 'Savings Target', lang)}</li>
                      <li className="flex items-center gap-1.5 font-semibold text-emerald-800">✓ {pickTpl('ဘတ်ဂျက် ကဏ္ဍ {0} ခု', '{0} Budget Categories', lang, fmtCount(freeLimits.maxBudgetCategories, lang))}</li>
                      <li className="flex items-center gap-1.5 font-semibold text-emerald-800">✓ {pickTpl('ယာဉ်စီမံခန့်ခွဲမှု (ယာဉ် {0} စီး)', 'Vehicle Tracking ({0} Vehicle)', lang, fmtCount(freeLimits.maxVehicles, lang))}</li>
                      <li className="flex items-center gap-1.5 text-slate-500">✕ {pick('စိတ်ကြိုက် ကဏ္ဍများ (မပါ)', 'No Custom Categories', lang)}</li>
                      <li className="flex items-center gap-1.5 text-slate-400">✕ {pick('Excel Export (မပါ)', 'No Excel Export', lang)}</li>
                    </ul>
                  </div>

                  <button
                    disabled={plan === 'free'}
                    onClick={() => {
                      if (plan === 'guest') {
                        setIsAuthModalOpen(true);
                      } else {
                        showToast(t('toast.freePlanActive', lang));
                      }
                    }}
                    className={`mt-6 w-full py-2 rounded-xl font-bold text-xs transition-colors cursor-pointer ${
                      plan === 'free'
                        ? 'bg-slate-200 text-slate-700 cursor-default'
                        : 'bg-violet-600 hover:bg-violet-700 text-white shadow-xs'
                    }`}
                  >
                    {plan === 'free' ? (pick('လက်ရှိသုံးနေသည်', 'Active Plan', lang)) : (pick('Sign In ဖြင့် Free သုံးမည်', 'Sign In for Free', lang))}
                  </button>
                </div>

                <div
                  className={`p-5 rounded-2xl border-2 flex flex-col justify-between relative overflow-hidden ${
                    plan === 'premium'
                      ? 'border-amber-500 bg-amber-50/20 shadow-md ring-2 ring-amber-400/20'
                      : 'border-amber-400 bg-gradient-to-b from-amber-50/30 to-white'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1 font-bold text-base text-amber-950">
                        <span>✨ Premium VIP</span>
                      </div>
                      {plan === 'premium' ? (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-700 text-white">
                          {pick('လက်ရှိသုံးနေသည်', 'Active', lang)}
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-amber-200 text-amber-900 uppercase">
                          PRO
                        </span>
                      )}
                    </div>
                    <div className="text-xl font-black text-slate-900 mt-2">
                      2,000 MMK{' '}
                      <span className="text-[11px] font-normal text-slate-500">
                        / လ {pick('(၂၀,၀၀၀/နှစ်)', '(20k/yr)', lang)}
                      </span>
                    </div>

                    <ul className="mt-4 space-y-2 text-xs text-slate-700 font-medium">
                      <li className="flex items-center gap-1.5 text-emerald-700 font-black">
                        ✓ {pick('100% Ad-Free (ကြော်ငြာမပါ)', '100% Ad-Free', lang)}
                      </li>
                      <li className="flex items-center gap-1.5 text-emerald-700 font-bold">✓ {pick('မှတ်တမ်း အကန့်အသတ်မဲ့', 'Unlimited Transactions', lang)}</li>
                      <li className="flex items-center gap-1.5 text-emerald-700 font-bold">✓ {pick('အကြွေး + အရစ်ကျ အကန့်အသတ်မဲ့', 'Unlimited Debts', lang)}</li>
                      <li className="flex items-center gap-1.5 text-emerald-700 font-bold">✓ {pick('ပိုက်ဆံအိတ် အကန့်အသတ်မဲ့ + မျှဝေခြင်း', 'Unlimited Wallets & Sharing', lang)}</li>
                      <li className="flex items-center gap-1.5 text-emerald-700 font-bold">✓ {pick('စုငွေ ပန်းတိုင် အပြည့်အဝ', 'Full Savings Target', lang)}</li>
                      <li className="flex items-center gap-1.5 text-emerald-700 font-bold">✓ {pick('ဘတ်ဂျက် အကန့်အသတ်မဲ့', 'Unlimited Budgets', lang)}</li>
                      <li className="flex items-center gap-1.5 text-emerald-700 font-bold">✓ {pick('ယာဉ်စီမံခန့်ခွဲမှု အကန့်အသတ်မဲ့', 'Unlimited Vehicles & Fleet', lang)}</li>
                      <li className="flex items-center gap-1.5 text-emerald-700 font-bold">✓ {pick('စိတ်ကြိုက် ကဏ္ဍများ', 'Custom Categories', lang)}</li>
                      <li className="flex items-center gap-1.5 text-emerald-700 font-bold">✓ {pick('Excel / CSV ဒေတာ ထုတ်ယူခြင်း', 'Excel / CSV Export', lang)}</li>
                    </ul>
                  </div>

                  <button
                    onClick={() => {
                      setIsPremiumModalOpen(true);
                    }}
                    className="mt-6 w-full py-2 rounded-xl font-bold text-xs bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white shadow-xs active:scale-95 transition-all cursor-pointer"
                  >
                    {plan === 'premium' ? (pick('Premium အဆင့် ရရှိပြီး', 'Premium Active', lang)) : (pick('✨ Premium ရယူရန် နှိပ်ပါ', '✨ Upgrade to Premium', lang))}
                  </button>
                </div>
              </div>

              <div className="mt-8 p-6 rounded-2xl bg-amber-50/60 border border-amber-200">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div>
                    <h3 className="font-bold text-sm text-amber-950 flex items-center gap-1.5">
                      <KeyRound className="w-4 h-4 text-amber-600" />
                      <span>{pick('Activation Code ထည့်သွင်းရန် / ရယူရန်', 'Activation Code & Payment', lang)}</span>
                    </h3>
                    <p className="text-xs text-amber-800 mt-1 leading-relaxed">
                      {pick('Admin ထံမှ ရရှိသော Activation Code ဖြင့် Premium ဖွင့်ရန် (သို့မဟုတ်) KBZPay/WavePay ဖြင့် ဝယ်ယူရန်', 'Redeem your activation code or view payment instructions to purchase Premium', lang)}
                    </p>
                  </div>
                  <button
                    onClick={() => setIsPremiumModalOpen(true)}
                    className="px-5 py-2.5 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs rounded-xl shadow-xs transition-all active:scale-95 shrink-0 flex items-center gap-1.5 cursor-pointer"
                  >
                    <KeyRound className="w-4 h-4" />
                    <span>{pick('Code ထည့်မည် / အသေးစိတ်', 'Enter Code / Details', lang)}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className={activeTab === 'feedback' ? '' : 'hidden'}>
          {visitedTabs.feedback && (
            <FeedbackView
              lang={lang}
              currentPlan={plan}
              onOpenUpgradeModal={() => setIsPremiumModalOpen(true)}
            />
          )}
        </div>

        <div className={activeTab === 'shops' ? '' : 'hidden'}>
          {visitedTabs.shops && (
            <ShopsView
              shops={shops}
              externalPublicShops={publicShopsFull}
              externalPublicShopsLoaded={publicShopsLoaded}
              lang={lang}
              plan={plan}
              sharedUnits={sharedUnits}
              onOpenUpgradeModal={() => setIsPremiumModalOpen(true)}
              onOpenSignIn={() => setIsAuthModalOpen(true)}
                  onAddShop={handleAddShop}
              onUpdateShop={handleUpdateShop}
              onDeleteShop={handleDeleteShop}
              onShowToast={showToast}
              onReapplyShopMenu={handleReapplyShopMenu}
              onReapplyAllShopMenus={handleReapplyAllShopMenus}
              globalMenuPending={globalMenuPendingState}
              pendingShopFormName={pendingShopFormName}
              onConsumePendingShopFormName={() => setPendingShopFormName(null)}
              transactions={transactions}
            />
          )}
        </div>

        <div className={activeTab === 'vehicles' ? '' : 'hidden'}>
          {visitedTabs.vehicles && (
            <VehiclesView
              vehicles={vehicles}
              fuelLogs={pickScopedFuelLogs}
              allFuelLogs={fuelLogs}
              vehicleMaintenance={pickScopedMaintenance}
              tirePressureLogs={tirePressureLogs}
              wallets={computedWallets}
              transactions={pickScopedTransactions}
              plan={plan}
              sharedUnits={sharedUnits}
              initialWalletId={globalSingleWalletId}
              onOpenUpgradeModal={() => setIsPremiumModalOpen(true)}
                  onSaveVehicle={(v) => handleSaveVehicle(v as Vehicle)}
              onDeleteVehicle={handleDeleteVehicle}
              onSaveFuelLog={handleSaveFuelLogWithMenu}
              onDeleteFuelLog={handleDeleteFuelLog}
              onSaveMaintenance={handleSaveMaintenanceWithMenu}
              onDeleteMaintenance={handleDeleteMaintenance}
              onSaveTirePressure={(t) => handleSaveTirePressure(t as TirePressureLog)}
              onDeleteTirePressure={handleDeleteTirePressure}
              lang={lang}
            />
          )}
        </div>

        <div className={activeTab === 'badges' ? '' : 'hidden'}>
          {visitedTabs.badges && (
            <BadgesView
              transactions={pickScopedTransactions}
              debts={pickScopedDebts}
              wallets={pickWallets ? computedWallets.filter((w) => pickWallets.some((x) => x.id === w.id)) : computedWallets}
              budgets={pickScopedBudgets}
              isPinEnabled={Boolean(pinSettings.isEnabled && pinSettings.pin)}
              isCloudSignedIn={Boolean(user && plan !== 'guest')}
              lang={lang}
              onQuickAdd={() => handleOpenAddTx(defaultQuickEntryType, globalSingleWalletId)}
              onSelectTab={setActiveTab}
              onOpenSecurity={handleLockApp}
            />
          )}
        </div>

        <div className={activeTab === 'settings' ? '' : 'hidden'}>
          {visitedTabs.settings && (
            <SettingsView
              lang={lang}
              langMode={langMode}
              activeSubTab={settingsSubTab}
              onChangeSubTab={setSettingsSubTab}
              onToggleLang={handleToggleLang}
              onResetLangToAuto={handleResetLangToAuto}
              logoStyle={logoStyle}
              onSelectLogoStyle={handleSelectLogoStyle}
              amountDisplayMode={amountDisplayMode}
              onSetAmountDisplayMode={handleSetAmountDisplayMode}
              smartUnitMode={smartUnitMode}
              onSetSmartUnitMode={handleSetSmartUnitMode}
              smartNumeralStyle={smartNumeralStyle}
              onSetSmartNumeralStyle={handleSetSmartNumeralStyle}
              pinSettings={pinSettings}
              onNavigateTab={setActiveTab}
              onOpenAccountModal={() => setIsAccountModalOpen(true)}
              onOpenSyncHealth={() => setIsSyncHealthModalOpen(true)}
              onOpenSyncTracker={() => setIsSyncStatusDrawerOpen(true)}
              onOpenQuotaDashboard={isAdmin ? handleOpenAdminPanel : undefined}
              onOpenUserGuide={() => setIsUserGuideModalOpen(true)}
              onOpenPrivacy={() => setIsPrivacyModalOpen(true)}
              onOpenVersionHistory={() => setIsVersionHistoryModalOpen(true)}
              onOpenAdminPanel={isAdmin ? handleOpenAdminPanel : undefined}
              onClearAllData={() => handleClearAllData()}
              journalEnabled={journalEnabled}
              onSetJournalEnabled={handleSetJournalEnabled}
            />
          )}
        </div>
        </React.Suspense>
            </div>
            {/* [v7.7.3] Right context rail: hidden below 1024px (and its
                content is not even mounted there), sticky at >=1024px.
                Internal scroll only when rail content is taller than
                the viewport, so no card is ever unreachable. */}
            <aside
              aria-label={pick('အကျဉ်းချုပ်', 'Summary', lang)}
              className="hidden lg:flex lg:flex-col lg:gap-5 lg:col-start-2 lg:row-start-1 lg:sticky lg:top-[93px] lg:max-h-[calc(100dvh-153px-env(safe-area-inset-bottom))] lg:overflow-y-auto lg:pb-2"
              style={{ scrollbarWidth: 'thin' }}
            >
              {isDesktopUp && (
                <RightRail
                  activeTab={activeTab}
                  lang={lang}
                  plan={plan}
                  transactions={pickScopedTransactions}
                  debts={pickScopedDebts}
                  wallets={computedWallets}
                  categories={categories}
                  shops={shops}
                  vehicles={vehicles}
                  fuelLogs={pickScopedFuelLogs}
                  vehicleMaintenance={pickScopedMaintenance}
                  budgetsCount={pickScopedBudgets.length}
                  onSelectTab={setActiveTab}
                />
              )}
            </aside>
          </div>
        </LayoutSlotsProvider>
      </main>
        </div>
      </div>

      {/* Bottom bar: phone keeps the in-flow footer (the fixed pill
          below is the phone bottom bar); md+ this SAME footer pins
          fixed as one compact 40px row (DESKTOP_BOTTOM_BAR_PX) so
          Privacy/version are always visible, never only at the page
          bottom, and never duplicated. Shell bottom padding and
          both rail heights subtract the bar + safe-area. Tagline /
          secure note drop out only in the narrow tablet band so the
          row can never wrap or scroll sideways; links + version
          always stay. Print: hidden (index.css also hides the app). */}
      <footer data-bottom-bar className="border-t border-slate-200 bg-white py-4 mt-auto print:hidden md:fixed md:bottom-0 md:left-0 md:right-0 md:z-40 md:mt-0 md:py-0 md:h-[calc(40px+env(safe-area-inset-bottom))] md:pb-[env(safe-area-inset-bottom)]">
        <div className="max-w-7xl lg:max-w-none mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2 sm:gap-3 text-xs text-slate-500 text-center sm:text-left md:h-10 md:flex-nowrap">
          <div className="leading-[1.8] md:min-w-0 md:truncate md:whitespace-nowrap">
            <span className="font-semibold text-slate-700">{pick('ငွေစာရင်း', 'NgweSarYin', lang)}</span>
            <span className="md:hidden xl:inline"> —{' '}
            {pick('ဝင်ငွေ၊ ထွက်ငွေနှင့် အကြွေးစာရင်း စီမံခန့်ခွဲမှု', 'Income, Expense & Debt Manager', lang)}</span>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2 text-[11px] text-slate-400 md:flex-nowrap md:shrink-0 md:whitespace-nowrap">
            <span className="md:hidden lg:inline">{pick('လုံခြုံစိတ်ချစွာ သိမ်းဆည်းထားပါသည်', 'Secure & Cloud-synced', lang)}</span>
            <span className="md:hidden lg:inline">•</span>
            <button
              type="button"
              onClick={() => setIsPrivacyModalOpen(true)}
              className="text-slate-600 hover:text-violet-700 font-semibold hover:underline cursor-pointer"
            >
              {pick('ကိုယ်ရေးအချက်အလက် မူဝါဒ', 'Privacy Policy', lang)}
            </button>
            <a
              href="/privacy"
              target="_blank"
              rel="noopener noreferrer"
              className="text-slate-400 hover:text-violet-700 font-medium hover:underline"
              title={pick('ကိုယ်ရေးအချက်အလက် မူဝါဒ စာမျက်နှာသီးသန့် ဖွင့်ရန်', 'Open standalone Privacy Policy page', lang)}
            >
              {pick('အပြည့်အစုံ ↗', 'Full page ↗', lang)}
            </a>
            <span>•</span>
            <button
              type="button"
              onClick={() => setIsVersionHistoryModalOpen(true)}
              className="text-violet-600 hover:text-violet-700 font-bold hover:underline cursor-pointer flex items-center gap-1"
              title={t('common.version', lang)}
            >
              <span>{CURRENT_APP_VERSION}</span>
              <span>({pick('ဗားရှင်းမှတ်တမ်း', 'Changelog', lang)})</span>
            </button>
          </div>
        </div>
      </footer>

      {/* [v7.5.68 R5] Bottom bar (Mobile only — Desktop/Tablet uses persistent DesktopNavRail): solid surface for fixed pinning */}
      <div className={`fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2 z-40 w-[94%] max-w-md bar-pin-bottom md:hidden print:hidden ${keyboardOpen ? 'invisible pointer-events-none' : ''}`}>
        {/* [Motion Phase B] Playful pill nav: active item expands into
            a violet lit label, inactive icon-only, centre FAB opens
            radial Income/Expense/Debt. Same tabs/handlers as before;
            Shops-vs-Budget slot and the reminders badge unchanged. */}
        <PlayfulBottomNav
          lang={lang}
          showLabels={navLabelMode === 'icon-text'}
          leftItems={[
            {
              id: 'dashboard',
              label: pick('ပင်မ', 'Home', lang),
              title: 'Dashboard',
              active: activeTab === 'dashboard',
              icon: <JadeNavIcon name="dashboard" active={activeTab === 'dashboard'} className="w-6 h-6" />,
              onClick: () => handleBottomTabSelect('dashboard'),
            },
            {
              id: 'transactions',
              label: pick('စာရင်း', 'Records', lang),
              title: 'Transactions',
              active: activeTab === 'transactions',
              icon: <JadeNavIcon name="transactions" active={activeTab === 'transactions'} className="w-6 h-6" />,
              onClick: () => handleBottomTabSelect('transactions'),
            },
          ]}
          fab={
            <ClayFloatingCoinButton
              onClick={() => handleOpenAddTx(defaultQuickEntryType, globalSingleWalletId)}
              lang={lang}
            />
          }
          onAddIncome={() => handleOpenAddTx('income', globalSingleWalletId)}
          onAddExpense={() => handleOpenAddTx('expense', globalSingleWalletId)}
          onAddDebt={handleOpenAddDebt}
          onOpenJournal={handleOpenJournalFromRadial}
          onOpenSavings={handleOpenSavingsFromRadial}
          rightItems={[
            (powerModules.shops || shopDetailReminders.length > 0)
              ? {
                  id: 'shops',
                  label: pick('ဆိုင်လိပ်စာ', 'Shops', lang),
                  title: 'Shops',
                  active: activeTab === 'shops',
                  icon: <JadeNavIcon name="shops" active={activeTab === 'shops'} className="w-6 h-6" />,
                  onClick: () => handleBottomTabSelect('shops'),
                  badge: {
                    count: shopDetailReminders.length,
                    title: pickTpl('အသေးစိတ် မဖြည့်ရသေးသော ဆိုင် {0} ဆိုင်', '{0} shop(s) still need details', lang, shopDetailReminders.length),
                    ariaLabel: pick('အသေးစိတ် မဖြည့်ရသေးသော ဆိုင်များသာ ပြမည်', 'Show only shops missing details', lang),
                    onClick: () => {
                      handleBottomTabSelect('shops');
                      dispatchOpenShopsNeedsDetails();
                    },
                  },
                }
              : {
                  id: 'budget',
                  label: pick('ဘတ်ဂျက်', 'Budget', lang),
                  title: 'Budget',
                  active: activeTab === 'budget' || activeTab === 'budgets',
                  icon: <JadeNavIcon name="budget" active={activeTab === 'budget' || activeTab === 'budgets'} className="w-6 h-6" />,
                  onClick: () => handleBottomTabSelect('budget'),
                },
            {
              id: 'menu',
              label: pick('မီနူး', 'Menu', lang),
              title: pick('မီနူး', 'Menu', lang),
              active: false,
              icon: <Menu className="w-6 h-6" />,
              onClick: () => setIsSidebarOpen(true),
            },
          ]}
        />
      </div>

      {/* [v7.5.89 A1] publicShops below is the FULL public docs, not
          the id+name list — TransactionModal's capture-time details
          check needs the details fields to suppress the prompt for a
          filled public shop. Autocomplete / isNewShopName only read
          id+name, so the full docs are compatible there. */}
      {isTxModalOpen && (
        <React.Suspense fallback={null}>
          <TransactionModal
            isOpen={isTxModalOpen}
            initialType={txModalInitialType}
            initialWalletId={txModalInitialWalletId}
            initialModel={txModalInitialModel}
            editTransaction={editingTransaction || undefined}
            duplicateTransaction={duplicatingTransaction || undefined}
            categories={categories}
            wallets={computedWallets}
            vehicles={vehicles}
            allTransactions={transactions}
            publicShops={publicShopsFull}
            shops={shops}
            sharedUnits={sharedUnits}
            onShopNeedsDetails={handleShopNeedsDetails}
            onShopMenuUpdateCandidates={handleShopMenuUpdateCandidates}
            plan={plan}
            lang={lang}
            fuelLogs={fuelLogs}
            vehicleMaintenance={vehicleMaintenance}
            tirePressureLogs={tirePressureLogs}
            onClose={() => {
              setIsTxModalOpen(false);
              setEditingTransaction(null);
              setDuplicatingTransaction(null);
              setTxModalInitialWalletId(undefined);
              setTxModalInitialModel('general');
            }}
            onSubmit={handleAddTransaction}
            onEntryPotTransfer={handleEntryPotTransfer}
            onOpenUpgrade={() => {
              setIsTxModalOpen(false);
              setIsPremiumModalOpen(true);
            }}
            onAddSubCategory={handleAddSubCategory}
            onManageCategories={() => {
              setIsTxModalOpen(false);
              setActiveTab('categories');
            }}
          />
        </React.Suspense>
      )}
      {/* [v7.6.11] Read-only record view for search hits. */}
      <TransactionDetailModal
        transaction={viewingTransaction}
        categories={categories}
        wallets={computedWallets}
        lang={lang}
        fuelLog={viewingTransaction ? findFuelLogForTransaction(fuelLogs, viewingTransaction.id) : undefined}
        maintenanceLog={viewingTransaction ? findMaintenanceLogForTransaction(vehicleMaintenance, viewingTransaction.id) : undefined}
        onClose={() => setViewingTransaction(null)}
        onEdit={(tx) => handleOpenEditTx(tx)}
        onDuplicate={(tx) => handleOpenAddTx(tx.type, globalSingleWalletId || tx.walletId, 'general', tx)}
      />

      <ShopDetailsPromptModal
        isOpen={!!shopDetailsPromptName}
        shopName={shopDetailsPromptName || ''}
        lang={lang}
        onFillNow={(name) => {
          detailsPromptOpenRef.current = false;
          setShopDetailsPromptName(null);
          // [v7.6.89] Carried in state, not dispatched: see
          // pendingShopFormName — the event raced ShopsView's
          // first mount and Fill-now landed on the list.
          openShopFormForName(name);
          // [v7.6.41] No flush here: the shop form opens on top, so a
          // queued name waits until the form save re-runs the stash
          // retry effect (which flushes) or the next trigger — a
          // second details prompt must never stack on the form.
        }}
        onLater={(name) => {
          addShopDetailReminder(name);
          detailsPromptOpenRef.current = false;
          setShopDetailsPromptName(null);
          // [v7.6.86] The v7.6.70 wait toast is removed: the menu
          // prompt now opens on the name alone, so dismissing the
          // details prompt waits for nothing. Reminder + flush
          // behaviour is unchanged.
          flushPendingShopDetails();
        }}
        onNotNow={(name) => {
          dismissShopDetailReminder(name);
          detailsPromptOpenRef.current = false;
          setShopDetailsPromptName(null);
          // [v7.6.86] Same as Later: wait toast removed, dismissal
          // + flush behaviour unchanged.
          flushPendingShopDetails();
        }}
      />

      {/* [v7.5.82] Menu prompt renders AFTER the details prompt; the two
          never open together — see flushPendingShopDetails. */}
      <ShopMenuUpdatePromptModal
        isOpen={!!menuPrompt && !('global' in menuPrompt)}
        shopName={menuPrompt && !('global' in menuPrompt) ? menuPrompt.shopName : ''}
        rows={menuPrompt && !('global' in menuPrompt) ? menuPrompt.rows : []}
        lang={lang}
        error={menuPromptError}
        isApplying={isApplyingMenuUpdate}
        onApply={handleMenuPromptApply}
        onSkip={handleMenuPromptSkip}
      />

      {/* [v7.6.44] ONE combined "refresh all menus" prompt — same
          z-stack and close/drain rules as the single-shop prompt. */}
      <GlobalMenuUpdatePromptModal
        isOpen={!!menuPrompt && 'global' in menuPrompt}
        sections={menuPrompt && 'global' in menuPrompt ? menuPrompt.sections : []}
        checkedCount={menuPrompt && 'global' in menuPrompt ? menuPrompt.checkedCount : 0}
        upToDateCount={menuPrompt && 'global' in menuPrompt ? menuPrompt.upToDateCount : 0}
        skippedPublicCount={menuPrompt && 'global' in menuPrompt ? menuPrompt.skippedPublicCount : 0}
        lang={lang}
        error={menuPromptError}
        isApplying={isApplyingMenuUpdate}
        onApply={handleGlobalMenuPromptApply}
        onSkip={handleGlobalMenuPromptSkip}
      />

      {isDebtModalOpen && (
        <React.Suspense fallback={null}>
          <DebtModal
            isOpen={isDebtModalOpen}
            wallets={computedWallets}
            lang={lang}
            editingDebt={editingDebt}
            initialWalletId={globalSingleWalletId}
            onUpdate={handleUpdateDebt}
            onClose={() => { setIsDebtModalOpen(false); setEditingDebt(null); }}
            onSubmit={handleAddDebt}
          />
        </React.Suspense>
      )}

      {isRepaymentModalOpen && (
        <React.Suspense fallback={null}>
          <RepaymentModal
            isOpen={isRepaymentModalOpen}
            debt={selectedDebtForRepayment}
            editingRepayment={editingRepayment}
            wallets={computedWallets}
            lang={lang}
            initialWalletId={globalSingleWalletId}
            onClose={() => {
              setIsRepaymentModalOpen(false);
              setSelectedDebtForRepayment(null);
              setEditingRepayment(null);
            }}
            onSubmit={(debtId, amount, date, walletId, note, repaymentId) => {
              if (repaymentId) {
                handleEditRepayment(debtId, repaymentId, amount, date, walletId, note);
              } else {
                handleRecordRepaymentSubmit(debtId, amount, date, walletId, note);
              }
            }}
          />
        </React.Suspense>
      )}

      <React.Suspense fallback={null}>
        {isPremiumModalOpen && (
          <PremiumModal
            currentPlan={plan}
            isOpen={isPremiumModalOpen}
            showTxLimitNotice={showPremiumTxLimitNotice}
            onClose={() => { setShowPremiumTxLimitNotice(false); setIsPremiumModalOpen(false); }}
            onSelectPlan={(_newPlan) => {
              showToast(
                pick('✨ Premium အဆင့်သို့ အောင်မြင်စွာ ပြောင်းလဲပြီးပါပြီ', '✨ Upgraded to Premium Plan', lang)
              );
            }}
            lang={lang}
            onOpenLogin={() => {
              setShowPremiumTxLimitNotice(false);
              setIsPremiumModalOpen(false);
              setIsAuthModalOpen(true);
            }}
          />
        )}

        {isShareAppModalOpen && (
          <ShareAppModal
            isOpen={isShareAppModalOpen}
            onClose={() => setIsShareAppModalOpen(false)}
            lang={lang}
          />
        )}

        {isVersionHistoryModalOpen && (
          <React.Suspense fallback={null}>
            <VersionHistoryModal
              isOpen={isVersionHistoryModalOpen}
              onClose={() => setIsVersionHistoryModalOpen(false)}
              lang={lang}
            />
          </React.Suspense>
        )}

        {isNotificationModalOpen && (
          <NotificationModal
            isOpen={isNotificationModalOpen}
            onClose={() => setIsNotificationModalOpen(false)}
            lang={lang}
            debts={pickScopedDebts}
            budgets={pickScopedBudgets}
            transactions={pickScopedTransactions}
            categories={categories}
            vehicles={vehicles}
            tireLogs={tirePressureLogs}
            maintenanceLogs={vehicleMaintenance}
            onNavigateTab={(tab) => setActiveTab(tab)}
            readNotificationIds={readNotificationIds}
            onMarkAsRead={handleMarkNotificationAsRead}
            onMarkAllAsRead={handleMarkAllNotificationsAsRead}
            onOpenShopReminder={(shopName) => {
              setIsNotificationModalOpen(false);
              // [v7.6.89] Same state-carried deep-link as the
              // details prompt's Fill-now (see pendingShopFormName).
              openShopFormForName(shopName);
            }}
            wallets={computedWallets}
            onOpenVersionHistory={() => {
              setIsNotificationModalOpen(false);
              setIsVersionHistoryModalOpen(true);
            }}
            onClearVersionNotif={() => setPendingVersionNotif(null)}
          />
        )}

        {isAdmin && isAdminPanelOpen && (
          <AdminPanel
            isOpen={isAdminPanelOpen}
            onClose={() => setIsAdminPanelOpen(false)}
            onNavigate={setActiveTab}
            lang={lang}
            categories={categories}
          />
        )}
      </React.Suspense>

      {sharedInfoModalsElement}
      {toastElement}
      <ConfirmDialog
        isOpen={!!guestPromptMessage}
        variant="primary"
        title={pick('Google Account ဖြင့် ဝင်ရောက်ပါ', 'Sign In with Google', lang)}
        message={guestPromptMessage || ''}
        confirmLabel={pick('Sign in လုပ်မည်', 'Sign In', lang)}
        cancelLabel={pick('နောက်မှ', 'Later', lang)}
        onConfirm={() => {
          setGuestPromptMessage(null);
          setIsAuthModalOpen(true);
        }}
        onCancel={() => setGuestPromptMessage(null)}
      />
      <GuestMigrationModal
        summary={guestMigrationSummary}
        lang={lang}
        isMigrating={isMigratingGuestData}
        onMergeAndUpload={() => void handleMergeGuestData()}
        onKeepSeparate={handleKeepGuestSeparate}
        journalEnabled={journalEnabled}
      />
      {journalEnabled && journalEditor && (
        <JournalEditorModal
          isOpen
          lang={lang}
          isGuest={isGuestSession || !user}
          initialDate={journalEditor.date}
          entry={journalEditorEntry}
          initialText={journalEditor.initialText}
          initialSection={journalEditor.section}
          syncState={journalEditorEntry ? journal.syncStateById.get(journalEditorEntry.id) : undefined}
          onClose={() => setJournalEditor(null)}
          onCreate={journal.createEntry}
          onUpdate={journal.updateEntry}
          onSaveAsSeparate={journal.saveDraftAsSeparate}
          onDeleteRequest={handleDeleteJournalEntry}
          allEntries={journal.entries}
        />
      )}
      {user && pendingDeletionInfo && (
        <PendingDeletionModal lang={lang} />
      )}

      <React.Suspense fallback={null}>
        {isSearchModalOpen && (
          <GlobalSearchModal
            isOpen={isSearchModalOpen}
            onClose={() => setIsSearchModalOpen(false)}
            transactions={pickScopedTransactions}
            debts={pickScopedDebts}
            wallets={pickWallets ? computedWallets.filter((w) => pickWallets.some((x) => x.id === w.id)) : computedWallets}
            categories={categories}
            shops={shops}
            vehicles={vehicles}
            lang={lang}
            onNavigateToTab={(tab) => {
              setIsSearchModalOpen(false);
              setActiveTab(tab);
            }}
            onSelectDebtForRepayment={(debt) => {
              setSelectedDebtForRepayment(debt);
              setEditingRepayment(null);
              setIsRepaymentModalOpen(true);
            }}
            onSelectTransaction={(t) => {
              // [v7.6.11] View-first: a search hit opens the read-only
              // record view, never the edit form directly. The view's
              // Edit button opens the edit form.
              setIsSearchModalOpen(false);
              setViewingTransaction(t);
            }}
            onSelectWallet={(w) => {
              setIsSearchModalOpen(false);
              setActiveTab('wallets');
            }}
            onSelectCategory={(c) => {
              setIsSearchModalOpen(false);
              setActiveTab('categories');
            }}
            onSelectShop={(shop) => {
              setIsSearchModalOpen(false);
              setActiveTab('shops');
            }}
            onSelectVehicle={(v) => {
              setIsSearchModalOpen(false);
              setActiveTab('vehicles');
            }}
          />
        )}

        {isAccountModalOpen && (
          <AccountModal
            isOpen={isAccountModalOpen}
            onClose={() => setIsAccountModalOpen(false)}
            lang={lang}
            onToggleLang={handleToggleLang}
            onOpenSettings={handleOpenSettings}
            onManualSyncUp={handleManualSyncUp}
            onManualSyncDown={handleManualSyncDown}
            onOpenLoginScreen={() => setIsAuthModalOpen(true)}
            onExportJson={handleExportJson}
            pinSettings={pinSettings}
            onUpdatePinSettings={setPinSettings}
            onClearAllData={() => handleClearAllData()}
            onOpenAdminPanel={handleOpenAdminPanel}
            plan={plan}
            onOpenPremium={() => setIsPremiumModalOpen(true)}
            onOpenPrivacy={() => setIsPrivacyModalOpen(true)}
            onOpenVersionHistory={() => setIsVersionHistoryModalOpen(true)}
            onNavigateToWallets={() => {
              setIsAccountModalOpen(false);
              setActiveTab('wallets');
            }}
          />
        )}

        {isReconcileModalOpen && (
          <ReconcileBalanceModal
            isOpen={isReconcileModalOpen}
            onClose={() => {
              setIsReconcileModalOpen(false);
              setSelectedWalletForReconcile(undefined);
            }}
            wallets={computedWallets}
            transactions={transactions}
            initialWalletId={selectedWalletForReconcile ?? globalSingleWalletId}
            lang={lang}
            onReconcile={handleReconcileBalance}
          />
        )}

        {isPinSetupModalOpen && (
          <PinSetupModal
            isOpen={isPinSetupModalOpen}
            onClose={() => setIsPinSetupModalOpen(false)}
            lang={lang}
            isGuest={isGuestSession || !user}
            onLinkAccount={() => {
              setIsPinSetupModalOpen(false);
              setIsAuthModalOpen(true);
            }}
            onSavePin={handleSavePinAndLock}
          />
        )}

        {isDatabaseTrackerOpen && (
          <DatabaseSyncTrackerModal
            isOpen={isDatabaseTrackerOpen}
            onClose={() => setIsDatabaseTrackerOpen(false)}
            lang={lang}
            transactions={transactions}
            cloudTxIds={cloudTxIds}
            onForcePushAll={handleForcePushAll}
            onForcePullAll={handleForcePullAll}
            onOpenLogin={() => setIsAuthModalOpen(true)}
            onOpenSyncHealth={() => setIsSyncHealthModalOpen(true)}
            onUpdateCloudTxIds={handleUpdateConfirmedCloudTxIds}
          />
        )}

        {isSyncHealthModalOpen && (
          <SyncHealthModal
            isOpen={isSyncHealthModalOpen}
            onClose={() => setIsSyncHealthModalOpen(false)}
            lang={lang}
            transactions={transactions}
            cloudTxIds={cloudTxIds}
            activeWorkspaceId={activeWorkspaceId || undefined}
            onUpdateCloudTxIds={handleUpdateConfirmedCloudTxIds}
          />
        )}

        {isSyncStatusDrawerOpen && (
          <SyncStatusDrawer
            isOpen={isSyncStatusDrawerOpen}
            onClose={() => setIsSyncStatusDrawerOpen(false)}
            lang={lang}
            transactions={transactions}
            cloudTxIds={cloudTxIds}
            categories={categories}
            onDeleteTransaction={handleDeleteTransaction}
            // [v7.6.60 F7] The drawer's footer button is the single
            // opener for the database sync tracker.
            onOpenDatabaseTracker={() => setIsDatabaseTrackerOpen(true)}
          />
        )}
      </React.Suspense>

      {updateAvailable && (
        <UpdateDialog
          lang={lang}
          version={updateAvailable.version}
          currentVersion={CURRENT_APP_VERSION}
          changes={updateChanges}
          phase={updatePhase}
          failReason={updateFailReason}
          fallbackProgress={updateFallbackProgress}
          onlineHint={updateOnlineHint}
          onLater={handleUpdateLater}
          onPrimary={updatePhase === 'deferred' ? handleUpdateNow : updatePhase === 'ready' ? handleUpdateReload : updatePhase === 'failed' && updateFailReason === 'offline' ? handleUpdateNow : updatePhase === 'failed' ? handleUpdateFallbackReload : handleUpdateNow}
        />
      )}

      {/* [v7.6.73] Auto-apply flight banner: shown while the new
          version is being fetched in the background, only when the
          update modal is NOT open. No buttons, no dismissal, no
          focus steal — the page reloads when the new worker takes
          over (main.tsx), or the modal appears if it fails. */}
      {updatePhase === 'updating' && !updateAvailable && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-4 inset-x-4 z-[150] bg-sky-50 border border-sky-200 text-sky-900 rounded-xl px-3 py-2.5 text-sm flex items-center gap-3 shadow-lg"
        >
          <UpdateMascot mood="working" className="w-9 h-9" />
          <div className="flex-1 min-w-0 space-y-1.5">
            <div>{pick('ပိုကောင်းလာနေပါပြီ…', 'Getting better…', lang)}</div>
            <UpdateProgressBar state="updating" lang={lang} />
          </div>
        </div>
      )}

      {/* [v7.5.76] Post-update "What's New" modal — shown once after tapping
          Update Now (triggered by ?_updated=, stripped on mount so a refresh
          never re-shows it). Full change log of the CURRENT version from
          VERSION_HISTORY[0]; renders only when the list is non-empty. */}
      {showWhatsNew && whatsNewChanges.length > 0 && (
        <WhatsNewDialog
          lang={lang}
          version={CURRENT_APP_VERSION}
          changes={whatsNewChanges}
          onClose={() => { try { window.sessionStorage.removeItem('ngwe_just_updated'); } catch { /* ignore */ } setShowWhatsNew(false); }}
        />
      )}

      {/* [v7.5.95 E2] The modal child carries m-auto (not wrapper
          items-center): flex centering of taller-than-viewport
          content bleeds the top above the scroll origin, putting the
          language + close bar out of reach. m-auto centers short
          content and pins tall content to scrollTop 0 instead. */}
            {(isAuthModalOpen || showLoginModal) && (
        <div className="fixed inset-0 z-50 overflow-y-auto overflow-x-hidden bg-slate-900/50 backdrop-blur-xs flex justify-center p-0 sm:p-4">
          <div className="w-full min-h-screen sm:min-h-0 sm:max-w-lg m-auto">
            <LoginScreen
              lang={lang}
              onToggleLang={handleToggleLang}
              allowClose={true}
              logoStyle={logoStyle}
              onOpenPrivacy={() => setIsPrivacyModalOpen(true)}
              onOpenUserGuide={() => setIsUserGuideModalOpen(true)}
              onClose={() => {
                setIsAuthModalOpen(false);
                setShowLoginModal(false);
              }}
            />
          </div>
        </div>
      )}

      <LanguagePickerModal
        isOpen={overlayPickerOpen}
        current={langRaw}
        onSelect={handleSelectLang}
        onResetAuto={handleResetLangToAuto}
        langMode={langMode}
        onClose={() => setOverlayPickerOpen(false)}
      />

      <React.Suspense fallback={null}>
        {helpOpen && (
          <ContextualHelpSheet
            lang={lang}
            onOpenFullGuide={() => setIsUserGuideModalOpen(true)}
          />
        )}
        {tutorialOpen && (
          <SpotlightTutorialModal
            lang={lang}
            onStartQuickRecord={() => handleOpenAddTx('expense', globalSingleWalletId)}
            onOpenWallets={() => setActiveTab('wallets')}
            onExplore={() => setIsSidebarOpen(true)}
          />
        )}
      </React.Suspense>
    </div>
  );
}
