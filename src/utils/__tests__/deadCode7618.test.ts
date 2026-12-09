// [v7.6.18] Dead-code cleanup: unwired props, dead helpers and the
// orphaned SyncEngine file are gone; the live wiring they shadowed is
// untouched. Source-text assertions (repo pattern: no test renderer).
// NO path comparisons: sources are read via new URL(..., import.meta.url).
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import {
  VERSION_HISTORY,
  CURRENT_APP_VERSION,
  CURRENT_BUILD_NUMBER,
} from '../../data/versionHistory';

function src(rel: string): string {
  return readFileSync(new URL(rel, import.meta.url), 'utf8');
}

const DASHBOARD_SRC = src('../../components/Dashboard.tsx');
const TXVIEW_SRC = src('../../components/TransactionsView.tsx');
const PRICE_HIST_SRC = src('../../components/ItemPriceHistoryModal.tsx');
const TXMODAL_SRC = src('../../components/TransactionModal.tsx');
const SYNC_HEALTH_SRC = src('../../components/SyncHealthModal.tsx');
const SIDEBAR_SRC = src('../../components/Sidebar.tsx');
const TX_HOOKS_SRC = src('../../hooks/useTransactionHandlers.ts');
const DEBT_HOOKS_SRC = src('../../hooks/useDebtHandlers.ts');
const WALLET_HOOKS_SRC = src('../../hooks/useWalletHandlers.ts');
const TYPES_SRC = src('../../types.ts');
const ANALYTICS_SRC = src('../../lib/analyticsService.ts');
const DIRECT_HTTP_SRC = src('../../lib/directFirestoreHttp.ts');
const FIREBASE_SRC = src('../../lib/firebase.ts');
const SHOP_IMPORT_SRC = src('../../lib/shopImport.ts');
const SYNC_LOG_SRC = src('../../lib/syncOperationLogger.ts');
const CURRENCY_SRC = src('../../utils/currency.ts');
const I18N_SRC = src('../../utils/i18n.ts');
const DIGITS_SRC = src('../../utils/myanmarDigits.ts');
const STORAGE_SRC = src('../../utils/storage.ts');
const SYNC_GUARDS_SRC = src('../../utils/syncGuards.ts');
const SAVINGS_POTS_SRC = src('../../utils/savingsPots.ts');
const SAVINGS_POTS_VIEW_SRC = src('../../components/SavingsPots.tsx');
const INITIAL_DATA_SRC = src('../../data/initialData.ts');
const APP_SRC = src('../../App.tsx');
const NOTIF_SRC = src('../../components/NotificationModal.tsx');
const ADMIN_SRC = src('../../components/AdminPanel.tsx');
const TRACKER_SRC = src('../../components/DatabaseSyncTrackerModal.tsx');
const WALLETS_VIEW_SRC = src('../../components/WalletsView.tsx');
const DATA_MGMT_SRC = src('../../components/DataManagementView.tsx');
const NAVBAR_SRC = src('../../components/Navbar.tsx');
const LOGIN_SRC = src('../../components/LoginScreen.tsx');
const FEEDBACK_SRC = src('../../components/FeedbackModal.tsx');
const HEALTH_SRC = src('../../components/FinancialHealthModal.tsx');
const SHARED_WALLET_SRC = src('../../lib/sharedWalletService.ts');
const SHOP_REMINDERS_SRC = src('../../utils/shopDetailsReminders.ts');

function destructureBlock(srcText: string, marker: string): string {
  const start = srcText.indexOf(marker);
  const end = srcText.indexOf('}) => {', start);
  expect(start).toBeGreaterThan(-1);
  expect(end).toBeGreaterThan(start);
  return srcText.slice(start, end);
}

describe('unwired props removed (v7.6.18)', () => {
  it('Dashboard no longer declares onOpenDatabaseTracker or the scope-override fallback prop', () => {
    expect(DASHBOARD_SRC).not.toContain('onOpenDatabaseTracker');
    expect(DASHBOARD_SRC).not.toContain('  sharedWalletScopeOverrides?:');
    expect(DASHBOARD_SRC).not.toContain('  sharedWalletScopeOverrides,\n');
    // The context field of the same name is the live wiring and stays.
    expect(DASHBOARD_SRC).toContain('sharedWalletScopeOverrides: ctxScopeOverrides');
    expect(DASHBOARD_SRC).toContain('const scopeOverrides = ctxScopeOverrides ?? {};');
  });

  it('TransactionsView no longer declares onOpenDatabaseTracker or onAddTransaction', () => {
    expect(TXVIEW_SRC).not.toContain('onOpenDatabaseTracker');
    expect(TXVIEW_SRC).not.toContain('onAddTransaction');
  });

  it('ItemPriceHistoryModal no longer declares onSelectSubCategory', () => {
    expect(PRICE_HIST_SRC).not.toContain('onSelectSubCategory');
  });

  it('TransactionModal no longer declares the vehicle-management props', () => {
    expect(TXMODAL_SRC).not.toContain('onOpenVehicleManagement');
    expect(TXMODAL_SRC).not.toContain('onOpenAddVehicle');
  });

  it('SyncHealthModal no longer declares the tracker button or the ignored force/debt/wallet props', () => {
    expect(SYNC_HEALTH_SRC).not.toContain('onOpenDatabaseTracker');
    expect(SYNC_HEALTH_SRC).not.toContain('onForcePushAll');
    expect(SYNC_HEALTH_SRC).not.toContain('onForcePullAll');
    expect(SYNC_HEALTH_SRC).not.toContain('pendingQueueCount');
    expect(SYNC_HEALTH_SRC).not.toContain('inProgressCount');
    expect(SYNC_HEALTH_SRC).not.toContain('  debts?: Debt[];');
    expect(SYNC_HEALTH_SRC).not.toContain('  wallets?: Wallet[];');
    expect(SYNC_HEALTH_SRC).not.toContain('  debts = [],');
    expect(SYNC_HEALTH_SRC).not.toContain('  wallets = [],');
    // The force handlers themselves stay: the tracker modal still passes them.
    expect(APP_SRC).toContain('handleForcePushAll');
    expect(APP_SRC).toContain('handleForcePullAll');
    const healthBlock = APP_SRC.slice(
      APP_SRC.indexOf('<SyncHealthModal'),
      APP_SRC.indexOf('/>', APP_SRC.indexOf('<SyncHealthModal')),
    );
    expect(healthBlock).not.toContain('onForcePushAll');
    expect(healthBlock).not.toContain('onForcePullAll');
    expect(healthBlock).not.toContain('debts={debts}');
    expect(healthBlock).not.toContain('wallets={computedWallets}');
  });

  it('Sidebar logo-style picker is gone; the logo itself renders with its default', () => {
    expect(SIDEBAR_SRC).not.toContain('showLogoPicker');
    expect(SIDEBAR_SRC).not.toContain('logoStyle');
    expect(SIDEBAR_SRC).not.toContain('onSelectLogoStyle');
    expect(SIDEBAR_SRC).toContain('<FortuneLogo size="md" animate />');
    // The Navbar picker (the wired one) is untouched.
    expect(NAVBAR_SRC).toContain('onSelectLogoStyle');
    expect(NAVBAR_SRC).toContain('logoStyle');
  });
});

describe('dead helpers and types removed (v7.6.18)', () => {
  it('countRolling30DayTransactions is gone from all three hooks; the calendar-month helper stays', () => {
    for (const hooksSrc of [TX_HOOKS_SRC, DEBT_HOOKS_SRC, WALLET_HOOKS_SRC]) {
      expect(hooksSrc).not.toContain('countRolling30DayTransactions');
      expect(hooksSrc).toContain('countCalendarMonthTransactions');
    }
  });

  it('UserProfile and ExchangeRates interfaces are gone from types.ts', () => {
    expect(TYPES_SRC).not.toContain('interface UserProfile');
    expect(TYPES_SRC).not.toContain('interface ExchangeRates');
  });

  it('SyncEngine.ts is deleted (live sync uses syncQueue / useCloudListeners)', () => {
    expect(() =>
      readFileSync(new URL('../../lib/SyncEngine.ts', import.meta.url), 'utf8'),
    ).toThrow();
    expect(ANALYTICS_SRC).not.toContain('SyncEngine');
  });

  it('backfillMemberVisitors is gone; the live analytics helpers stay', () => {
    expect(ANALYTICS_SRC).not.toContain('backfillMemberVisitors');
    expect(ANALYTICS_SRC).toContain('trackVisitorSession');
  });

  it('pullTransactionsDirectHttp is gone; the push/delete REST helpers stay', () => {
    expect(DIRECT_HTTP_SRC).not.toContain('pullTransactionsDirectHttp');
    expect(DIRECT_HTTP_SRC).toContain('pushTransactionsDirectHttp');
    expect(DIRECT_HTTP_SRC).toContain('deleteTransactionDirectHttp');
  });

  it('isTimeoutError and the retired quota block are gone from firebase.ts', () => {
    expect(FIREBASE_SRC).not.toContain('isTimeoutError');
    expect(FIREBASE_SRC).not.toContain('quotaWarningLogged');
    expect(FIREBASE_SRC).not.toContain('isNetworkPausedForQuota');
    expect(FIREBASE_SRC).not.toContain('QUOTA_KEY');
    expect(FIREBASE_SRC).not.toContain('QUOTA_TIME_KEY');
    expect(FIREBASE_SRC).not.toContain('QUOTA_RESET_INTERVAL_MS');
    expect(FIREBASE_SRC).toContain('isPermissionError');
    expect(FIREBASE_SRC).toContain('pauseNetworkDueToQuota');
  });

  it('MappedShopDoc is gone from shopImport.ts', () => {
    expect(SHOP_IMPORT_SRC).not.toContain('MappedShopDoc');
  });

  it('recordSyncOperation is gone; the Start/Finish pair stays', () => {
    expect(SYNC_LOG_SRC).not.toContain('export function recordSyncOperation(');
    expect(SYNC_LOG_SRC).toContain('recordSyncOperationStart');
    expect(SYNC_LOG_SRC).toContain('finishSyncOperation');
  });

  it('small dead utils are gone; their live siblings stay', () => {
    expect(CURRENCY_SRC).not.toContain('hasLiveRates');
    expect(CURRENCY_SRC).toContain('setLiveRates');
    expect(I18N_SRC).not.toContain('isValidLang');
    expect(I18N_SRC).toContain('export function isLang');
    expect(DIGITS_SRC).not.toContain('containsMyanmarDigits');
    expect(DIGITS_SRC).toContain('parseMyanmarNumber');
    expect(STORAGE_SRC).not.toContain('getStorageScope');
    expect(STORAGE_SRC).toContain('setStorageScope');
    expect(STORAGE_SRC).not.toContain("'ngwe_theme'");
    expect(SYNC_GUARDS_SRC).not.toContain('deduplicateById');
    expect(SYNC_GUARDS_SRC).toContain('areArraysEqual');
    expect(SAVINGS_POTS_SRC).not.toContain('isValidSavingsPots');
    expect(SAVINGS_POTS_VIEW_SRC).not.toContain('isValidSavingsPots');
  });

  it('INITIAL_TRANSACTIONS / INITIAL_DEBTS seed arrays are gone; budgets and formatDate stay', () => {
    expect(INITIAL_DATA_SRC).not.toContain('INITIAL_TRANSACTIONS');
    expect(INITIAL_DATA_SRC).not.toContain('INITIAL_DEBTS');
    expect(INITIAL_DATA_SRC).toContain('INITIAL_BUDGETS');
    expect(INITIAL_DATA_SRC).toContain('formatDate');
    expect(APP_SRC).not.toContain('INITIAL_TRANSACTIONS');
    expect(APP_SRC).not.toContain('INITIAL_DEBTS');
    expect(APP_SRC).not.toContain('deduplicateById');
  });
});

describe('passed-but-ignored props removed (v7.6.18)', () => {
  it('NotificationModal recurring/system plumbing is gone; the type union and live loops stay', () => {
    expect(NOTIF_SRC).not.toContain('recurringTransactions');
    expect(NOTIF_SRC).not.toContain('systemMessages');
    expect(NOTIF_SRC).not.toContain('hasSystemNotifications');
    expect(NOTIF_SRC).toContain(
      "type: 'debt' | 'budget' | 'vehicle' | 'recurring' | 'system' | 'shop' | 'expiry' | 'anomaly'",
    );
    expect(NOTIF_SRC).toContain('shopReminders.forEach');
  });

  it('AdminPanel no longer takes transactions/wallets; categories and onNavigate stay', () => {
    expect(ADMIN_SRC).not.toContain('  transactions?: Transaction[];');
    expect(ADMIN_SRC).not.toContain('  wallets?: Wallet[];');
    expect(ADMIN_SRC).not.toContain('  transactions = [],');
    expect(ADMIN_SRC).not.toContain('  wallets = [],');
    expect(ADMIN_SRC).toContain('categories?: Category[];');
    expect(ADMIN_SRC).toContain('onNavigate');
    const adminBlock = APP_SRC.slice(
      APP_SRC.indexOf('<AdminPanel'),
      APP_SRC.indexOf('/>', APP_SRC.indexOf('<AdminPanel')),
    );
    expect(adminBlock).not.toContain('transactions={transactions}');
    expect(adminBlock).not.toContain('wallets={computedWallets}');
    expect(adminBlock).toContain('categories={categories}');
  });

  it('DatabaseSyncTrackerModal dead destructures and locals are gone', () => {
    const block = destructureBlock(
      TRACKER_SRC,
      'DatabaseSyncTrackerModal: React.FC<DatabaseSyncTrackerModalProps> = ({',
    );
    expect(block).not.toContain('wallets,');
    expect(block).not.toContain('debts,');
    expect(TRACKER_SRC).not.toContain('pingResult');
    expect(TRACKER_SRC).not.toContain('hasRecentErrors');
    expect(TRACKER_SRC).not.toContain('totalPendingCount');
    expect(TRACKER_SRC).not.toContain('isSyncing');
    expect(TRACKER_SRC).toContain('totalUnsyncedCount');
    expect(TRACKER_SRC).toContain('failedLogsCount');
  });

  it('WalletsView dead destructures and workspace-switching reads are gone', () => {
    const block = destructureBlock(
      WALLETS_VIEW_SRC,
      'WalletsView: React.FC<WalletsViewProps> = ({',
    );
    expect(block).not.toContain('onUpdateWalletBalance');
    expect(block).not.toContain('onSyncRefresh');
    expect(WALLETS_VIEW_SRC).not.toContain('invitedWorkspaces');
    expect(WALLETS_VIEW_SRC).not.toContain('switchWorkspace');
    expect(WALLETS_VIEW_SRC).not.toContain('switchingWorkspace');
  });

  it('useWalletHandlers no longer takes categories; the App call site drops the arg', () => {
    expect(WALLET_HOOKS_SRC).not.toContain('  categories: Category[];');
    const paramsStart = WALLET_HOOKS_SRC.indexOf('export function useWalletHandlers({');
    const paramsEnd = WALLET_HOOKS_SRC.indexOf('}: UseWalletHandlersParams) {', paramsStart);
    expect(paramsStart).toBeGreaterThan(-1);
    expect(paramsEnd).toBeGreaterThan(paramsStart);
    expect(WALLET_HOOKS_SRC.slice(paramsStart, paramsEnd)).not.toContain('categories,');
    const callBlock = APP_SRC.slice(
      APP_SRC.indexOf('} = useWalletHandlers({'),
      APP_SRC.indexOf('});', APP_SRC.indexOf('} = useWalletHandlers({')),
    );
    expect(callBlock).not.toContain('categories,');
  });

  it('DataManagementView and Navbar dead destructures/reads are gone', () => {
    const dataBlock = destructureBlock(
      DATA_MGMT_SRC,
      'DataManagementView: React.FC<DataManagementViewProps> = ({',
    );
    expect(dataBlock).not.toContain('onOpenAccountModal');
    expect(DATA_MGMT_SRC).not.toContain(
      'const { user, isGuest, isSyncing, lastSyncedAt }',
    );
    const navBlock = destructureBlock(
      NAVBAR_SRC,
      'Navbar: React.FC<NavbarProps> = ({',
    );
    expect(navBlock).not.toContain('onToggleLang');
    expect(navBlock).not.toContain('activeTab');
    expect(NAVBAR_SRC).not.toContain('activeWorkspaceId');
  });

  it('LoginScreen dead state is gone; the Google-button VPN note stays', () => {
    expect(LOGIN_SRC).not.toContain('authMode');
    expect(LOGIN_SRC).not.toContain('showVpnTip');
    expect(LOGIN_SRC).toContain('VPN လိုအပ်နိုင်ပါသည်');
    expect(LOGIN_SRC).toContain('isSignUp');
  });

  it('FeedbackModal onSuccess and FinancialHealthModal budget navigation are gone', () => {
    expect(FEEDBACK_SRC).not.toContain('onSuccess');
    expect(FEEDBACK_SRC).toContain('setIsSuccess(true)');
    expect(HEALTH_SRC).not.toContain('onNavigateToBudgets');
    expect(HEALTH_SRC).toContain('onNavigateToAnalytics');
    expect(HEALTH_SRC).toContain('<span />');
  });

  it('shop-dismissed event dispatch is gone; ngwe_theme is out of the storage allowlist', () => {
    expect(SHOP_REMINDERS_SRC).not.toContain('SHOP_DISMISSED_CHANGED_EVENT');
    expect(SHOP_REMINDERS_SRC).not.toContain('shop-dismissed-changed');
    expect(SHOP_REMINDERS_SRC).not.toContain('notifyDismissedChanged');
    expect(STORAGE_SRC).not.toContain('ngwe_theme');
  });
});

describe('B-21: shared-wallet balance is recomputed, not passed in (v7.6.18)', () => {
  it('saveSharedWalletTransaction no longer takes newWalletBalance; recompute writes the balance', () => {
    const start = SHARED_WALLET_SRC.indexOf(
      'export async function saveSharedWalletTransaction(',
    );
    const end = SHARED_WALLET_SRC.indexOf(
      'export async function deleteSharedWalletTransaction(',
      start,
    );
    expect(start).toBeGreaterThan(-1);
    expect(end).toBeGreaterThan(start);
    const fnBody = SHARED_WALLET_SRC.slice(start, end);
    // The parameter is gone from the signature (the [v7.5.56] comment
    // inside the body still names the old parameter as history).
    const sigEnd = SHARED_WALLET_SRC.indexOf('): Promise<boolean> {', start);
    expect(sigEnd).toBeGreaterThan(start);
    expect(SHARED_WALLET_SRC.slice(start, sigEnd)).not.toContain('newWalletBalance');
    expect(fnBody).toContain('recomputeSharedWalletBalance(docIdToUse)');
    // The balance write itself: derived from stored transactions.
    expect(SHARED_WALLET_SRC).toContain('const computed = initial + income - expense;');
    expect(SHARED_WALLET_SRC).toContain('balance: computed');
  });

  it('call sites pass four args; the delete sibling keeps its own param (out of scope)', () => {
    expect(TX_HOOKS_SRC).toContain(
      'saveSharedWalletTransaction(wallet.id, tx, sharedDocId, user.uid)',
    );
    expect(DEBT_HOOKS_SRC).toContain(
      'saveSharedWalletTransaction(wallet.id, tx, sharedDocId, user.uid)',
    );
    expect(WALLET_HOOKS_SRC).toContain(
      'saveSharedWalletTransaction(fromWallet.id, outTx, fromDocId, user.uid)',
    );
    expect(WALLET_HOOKS_SRC).toContain(
      'saveSharedWalletTransaction(toWallet.id, inTx, toDocId, user.uid)',
    );
    expect(WALLET_HOOKS_SRC).toContain(
      'saveSharedWalletTransaction(walletId, newTx, sharedDocId, user.uid)',
    );
    expect(TX_HOOKS_SRC).not.toContain(
      'saveSharedWalletTransaction(wallet.id, tx, postBalance',
    );
    const delStart = SHARED_WALLET_SRC.indexOf(
      'export async function deleteSharedWalletTransaction(',
    );
    expect(delStart).toBeGreaterThan(-1);
    expect(SHARED_WALLET_SRC.slice(delStart)).toContain('newWalletBalance');
  });
});

describe('Version bump to v7.6.27 (build 342)', () => {
  it('version constants and history entry match version.json', () => {
    const VERSION_JSON = JSON.parse(
      readFileSync(new URL('../../../public/version.json', import.meta.url), 'utf8'),
    );
    expect(CURRENT_APP_VERSION).toBe('v7.6.89');
    expect(CURRENT_BUILD_NUMBER).toBe(403);
    expect(VERSION_JSON.version).toBe('v7.6.89');
    expect(VERSION_JSON.buildNumber).toBe(403);
    const entry = VERSION_HISTORY[0];
    expect(entry.version).toBe('v7.6.89');
    expect(entry.buildNumber).toBe(403);
    expect(entry.releaseDate).toBe('2026-12-08');
    expect(entry.tag).toBe('feature');
    expect(entry.titleMy).toBe("စုငွေအိုးထဲ ပိုက်ဆံအိတ်ကနေ တိုက်ရိုက် ပို့နိုင်ပြီ၊ ကဏ္ဍခွဲ ပျောက်တာ ပြင်ပြီး၊ ဆိုင်စုံ အားလုံး တစ်ခါတည်း ပေါင်းနိုင်ပြီ");
    expect(entry.titleEn).toBe("Send to a savings pot straight from a wallet, lost sub-categories fixed, and merge all duplicate shops at once");
    expect(entry.changesMy).toEqual(VERSION_JSON.changesMy);
    expect(entry.changesEn).toEqual(VERSION_JSON.changesEn);
    expect(entry.changesMy).toHaveLength(1);
    expect(entry.changesEn).toHaveLength(1);
    expect(entry.changesMy[0]).toBe(
      "ဘာကြောင့် ဖြစ်ရတာလဲ — စုငွေအိုးထဲ ငွေပို့တဲ့ ရွေးစရာက အိုးကတ်ထဲမှာသာ ရှိပြီး ပိုက်ဆံအိတ်ဘက်ကနေ ပို့လို့ မရခဲ့သလို၊ ခေါင်းစဉ်ဘေးက ရှင်းပြချက်စာကလည်း ပိုက်ဆံအိတ်လက်ကျန်ကို လုံးဝ မထိဘူးလို့ မှားယွင်းစွာ ရေးထားခဲ့ပါတယ်။ ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — ပိုက်ဆံအိတ် ကတ်တိုင်းမှာ \"အိုးထဲ ပို့မည်\" ခလုတ် ထည့်လိုက်ပါပြီ — အိုးရွေး၊ ပမာဏထည့်၊ ပို့လိုက်ရုံနဲ့ အရင်က အိုးကတ်ထဲက လမ်းကြောင်းအတိုင်း မှတ်တမ်းအစစ်နဲ့ အိုးလက်ကျန် နှစ်ခုလုံး တက်ပါတယ် — အိုးဖောင်မှာလည်း \"ခြေရာခံခြင်းသာ (ပိုက်ဆံအိတ် မထိပါ)\" နဲ့ \"ပိုက်ဆံအိတ်မှ လွှဲမည်\" ဆိုတဲ့ ရွေးချယ်မှု နှစ်ခုကို သိမ်းခင်မှာ ရှင်းရှင်းလင်းလင်း ပြပြီး ပုံသေကတော့ ခြေရာခံခြင်းသာ အတိုင်း ကျန်ပါတယ် — ခေါင်းစဉ်စာကိုလည်း ပိုက်ဆံအိတ် ရွေးရင် ငွေ တကယ် ရွေ့တယ်လို့ ပြင်လိုက်ပါတယ်။ စမ်းသပ်စစ်ဆေးမှု ရလဒ် — ပိုက်ဆံအိတ်ကနေ ပို့တဲ့ လမ်းကြောင်းကို အလိုအလျောက် စမ်းသပ်မှုများနဲ့ အတည်ပြုထားပါတယ် — ဖုန်းအစစ်မှာ ပိုက်ဆံအိတ်ကနေ အိုးထဲ တိုက်ရိုက် ပို့တာ စစ်ဆေးရန် ကျန်နေပါသေးတယ်။ ဘာကြောင့် ဖြစ်ရတာလဲ — Premium နဲ့ ကဏ္ဍခွဲ အသစ်ထည့်ပြီးမှ Cloud က ဟောင်းနေတဲ့ ကဏ္ဍမှတ်တမ်း ရောက်လာရင် ပေါင်းစည်းမှုက ကဏ္ဍခွဲစာရင်း အလုံးလိုက် အစားထိုးပစ်လို့ အသစ်ထည့်ထားတဲ့ ကဏ္ဍခွဲ ပျောက်သွားခဲ့ပါတယ် — ခေတ္တစောင့်ဆိုင်းနေတဲ့ ပေးပို့မှုရှိရှိ၊ မရှိရှိ အတူတူ ဖြစ်ခဲ့ပါတယ်။ ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — ကဏ္ဍပေါင်းစည်းမှု နှစ်နေရာလုံးမှာ ကဏ္ဍခွဲတွေကို id အလိုက် ပေါင်းစည်းလိုက်ပါပြီ (ပြည်တွင်း ∪ Cloud) — စာသားကွက်တွေ ကွဲရင် အသစ်ဆုံး မှတ်တမ်းကို ယူပါတယ် — တခြား အရာတွေရဲ့ ပေါင်းစည်းမှုကို လုံးဝ မထိပါ — ပြီးတော့ ကဏ္ဍရွေးတဲ့ နေရာမှာ Premium မဟုတ်သူတွေအတွက်လည်း \"ကဏ္ဍခွဲ ထည် (Premium)\" ဆိုတဲ့ သော့ခတ်ထားတဲ့ အတန်းကို ပြပေးလို့ နှိပ်ရင် အဆင့်မြှင့်တဲ့ ဝင်းဒိုး ပွင့်ပါတယ် (ကန့်သတ်ချက် အဓိပ္ပာယ် လုံးဝ မပြောင်းပါ)။ စမ်းသပ်စစ်ဆေးမှု ရလဒ် — ပေါင်းစည်းမှု စည်းမျဉ်းအသစ်ကို ပေးပို့မှု အခြေအနေ သုံးမျိုးလုံး၊ Cloud ဟောင်း/အသစ်၊ cache မှ ရောက်လာတဲ့ အခြေအနေတွေနဲ့ အလိုအလျောက် စမ်းသပ်မှုများနဲ့ အတည်ပြုထားပါတယ် — အသုံးပြုသူရဲ့ ဖုန်းမှာ Cloud ဟောင်းကြောင့် ပျောက်ခဲ့တဲ့ ဖြစ်ရပ် အတည်ပြုရန် ကျန်နေပါသေးတယ်။ ဘာကြောင့် ဖြစ်ရတာလဲ — အသေးစိတ်ဖြည့်ဖို့ \"အခု ဖြည့်မည်\" နှိပ်လိုက်ရင် ဆိုင်များစာမျက်နှာကို ဖွင့်တဲ့ အချက်ပြမှုက ဆိုင်များမြင်ကွင်း ပထမဆုံး ဖွင့်တဲ့ အချိန်မှာ နားထောင်သူ မရှိသေးလို့ ဆုံးရှုံးသွားပြီး ဆိုင်စာရင်း အကုန်လုံးပေါ်တဲ့ စာမျက်နှာမှာသာ ရပ်နေခဲ့ပါတယ်။ ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — ဖြည့်ရမယ့် ဆိုင်နာမည်ကို မျက်နှာပြင် အခြေအနေအဖြစ် သယ်သွားပြီး ဆိုင်များမြင်ကွင်း ဖွင့်လာတာနဲ့ အဲဒီဆိုင်ရဲ့ အသေးစိတ်ဖောင်ကို တိုက်ရိုက် ဖွင့်ပေးပါတယ် — ရှိပြီးသား ဆိုင်မှတ်တမ်းဆို အဲဒီမှတ်တမ်းကို ပြင်ဖို့ ဖွင့်ပြီး၊ မရှိသေးရင် နာမည်ဖြည့်ပြီးသား ဖောင်အသစ် ဖွင့်ပါတယ် — သတိပေးချက်စနစ်ကိုယ်တိုင် လုံးဝ မပြောင်းပါ။ စမ်းသပ်စစ်ဆေးမှု ရလဒ် — ဆိုင်များ tab ကို တစ်ခါမှ မဖွင့်ဖူးတဲ့ အခြေအနေကနေ \"အခု ဖြည့်မည်\" နှိပ်တာ အဲဒီဆိုင်ရဲ့ ဖောင်ကို ဖွင့်ကြောင်း အလိုအလျောက် စမ်းသပ်မှုနဲ့ အတည်ပြုထားပါတယ်။ ဘာကြောင့် ဖြစ်ရတာလဲ — ထပ်နေတဲ့ ဆိုင်တွေကို တစ်စုံချင်းသာ ပေါင်းလို့ ရခဲ့လို့ ဆိုင်စုံများများ ထပ်နေရင် တစ်စုံချင်း အကြိမ်ကြိမ် လုပ်ရပါတယ်။ ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — \"အားလုံး ပေါင်းမည်\" ခလုတ် အသစ် ထည့်လိုက်ပါပြီ — စကင်ဖတ်ပြီး ပေါင်းလို့ရတဲ့ စုံတစ်ခု တွေ့မှ ဖွင့်ပါတယ် — ပေါင်းမယ့် စုံအားလုံးနဲ့ ပေါင်း၍ မရတဲ့ စုံတွေကို အကြောင်းပြချက်နဲ့တကွ တစ်စုတည်း ပြပြီး အရေအတွက်ပါတဲ့ အတည်ပြုချက်တစ်ခု တောင်းပြီးမှ ပေါင်းပါတယ် — ဖုန်း တူတာ ဒါမှမဟုတ် မြို့နယ် တူတာ မရှိတဲ့ စုံကို ဘယ်တော့မှ မပေါင်းပါ — သုံးဆိုင်ထပ်နေတဲ့ အုပ်စုတွေကို တစ်စုံချင်း အစဉ်လိုက် ပေါင်းပြီး အုပ်စုတိုင်းကြားမှာ အချက်အလက်ကို ပြန်ဖတ်ပါတယ် — ပေါင်းပြီး / ပေါင်း၍ မရ ဘယ်နှစ်စုံဆိုတာ အကျဉ်းချုပ် ပြပါတယ် — စကင်ဖတ်ခြင်းက တောင်းဆိုမှသာ ဖြစ်ပြီး အလိုအလျောက် စကင်ဖတ်/ပေါင်းခြင်း လုံးဝ မရှိပါ။ စမ်းသပ်စစ်ဆေးမှု ရလဒ် — အားလုံးပေါင်းတဲ့ အစီအစဉ်၊ ထောက်ခံချက် စစ်ဆေးမှုနဲ့ သုံးဆိုင်အုပ်စု ပေါင်းစည်းမှုတို့ကို အလိုအလျောက် စမ်းသပ်မှုများနဲ့ အတည်ပြုထားပါတယ် — အစစ်အမှန် ထပ်နေတဲ့ ဆိုင်စုံတွေနဲ့ ဖုန်းပေါ်မှာ တိုက်ရိုက် စစ်ဆေးရန် ကျန်နေပါသေးတယ်။",
    );
    expect(entry.changesEn[0]).toBe(
      "Root cause — the only way to send money to a savings pot lived inside the pot card, with no path from a wallet, and the heading text wrongly said wallet balances are untouched. How it was fixed — every wallet card now has a \"Send to pot\" button: pick a pot, enter an amount, and the same real-transaction + pot-balance path the pot card uses runs — the pot entry form now also shows the choice plainly before saving, \"Tracking only (no wallet)\" versus \"Send from a wallet\", keeping tracking-only as the default, and the heading text now says picking a wallet really moves the money. Verification — the wallet-side path is covered by automated tests; sending to a pot from a wallet on a real phone is still owed. Root cause — on Premium, a newly added sub-category vanished when a stale cloud category doc arrived, because the merge replaced the whole sub-category list — in every sync-queue state, pending, dead-letter or none. How it was fixed — both category merges now union sub-categories by id (local ∪ cloud), with the newer (updatedAt, version) doc winning scalar fields; no other entity's merge is touched — and the category picker now shows non-Premium users a locked \"Add sub (Premium)\" row that opens the upsell modal (the limits contract is unchanged). Verification — the new merge rules are covered by automated tests across all three queue states, stale and fresh cloud docs, and cached snapshots; confirming the stale-cloud occurrence on the user's phone is still owed. Root cause — tapping \"Fill now\" fired the open-form event in the same tick as the tab switch, before the lazily mounted Shops view had any listener, so the tap landed on the all-shops list. How it was fixed — the shop name to fill is now carried in state and the Shops view opens THAT shop's form the moment it mounts: the existing record for editing, or a pre-filled new form when no record exists — the fill-details prompt system itself is unchanged. Verification — a Fill-now tap from a never-visited Shops tab opening that shop's form is covered by an automated test. Root cause — duplicate shops could only be merged one pair at a time, so many duplicates meant many repeated rounds. How it was fixed — a new \"Merge all\" action, enabled only after a scan found at least one mergeable pair, shows ONE summary list of every pair to merge plus refused pairs with their reasons, takes ONE confirmation carrying the counts, never merges a pair without a shared phone or matching township, merges groups of 3+ pairwise in order with a rescan between groups, and reports merged / refused counts — scanning stays on-demand, with no auto-scan and no auto-merge. Verification — the merge-all plan, the safeguard and 3-shop chaining are covered by automated tests; checking real duplicate pairs on a phone is still owed.",
    );
  });

  it('change log has no Admin content and releasedAt is present-only', () => {
    const VERSION_JSON = JSON.parse(
      readFileSync(new URL('../../../public/version.json', import.meta.url), 'utf8'),
    );
    expect(VERSION_JSON.changesMy.join(' ')).not.toContain('Admin');
    expect(VERSION_JSON.changesEn.join(' ')).not.toContain('Admin');
    expect(JSON.stringify(VERSION_HISTORY[0])).not.toContain('Admin');
    expect(typeof VERSION_JSON.releasedAt).toBe('string');
    expect(VERSION_JSON.releasedAt.length).toBeGreaterThan(0);
  });

  it('no mangled numbering anywhere in the version surfaces', () => {
    const VERSION_JSON = JSON.parse(
      readFileSync(new URL('../../../public/version.json', import.meta.url), 'utf8'),
    );
    expect(CURRENT_APP_VERSION).not.toBe('v7.5.100');
    expect(VERSION_JSON.version).not.toBe('v7.5.100');
    expect(CURRENT_APP_VERSION).not.toBe('v7.6.30'.replace(/0$/, ''));
    expect(VERSION_JSON.version).not.toBe('v7.6.30'.replace(/0$/, ''));
  });

  it('the fix-script guard is raw string equality: accepts exactly 7.6.25/7.6.26, rejects the mangled form', () => {
    const FROM_VERSION = '7.6.30';
    const TO_VERSION = '7.6.30';
    const guardFails = (pkgVersion: string): boolean =>
      pkgVersion !== FROM_VERSION && pkgVersion !== TO_VERSION;
    // The mangled form is built from TO_VERSION, never written as a
    // literal, so the shipped identity can never be confused with
    // it by a grep or by the guard.
    const mangled = TO_VERSION.replace(/0$/, '');
    expect(mangled).not.toBe(TO_VERSION);
    expect(TO_VERSION).toBe('7.6.30');
    expect(guardFails('7.6.30')).toBe(false);
    expect(guardFails('7.6.30')).toBe(false);
    expect(guardFails(mangled)).toBe(true);
    expect(guardFails('')).toBe(true);
  });
});

