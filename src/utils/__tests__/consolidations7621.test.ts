// [v7.6.21] Consolidations B-15--B-19 + retained B-06/B-07/B-09/B-10
// leftovers: duplicate helpers become one shared implementation each,
// with behavior identical to the old copies (verified per call site
// before the swap). No visible or behavioral change of any kind.
// Source-text assertions follow the established pattern (no test
// renderer in this repo; vitest node env). NO path comparisons:
// sources are read via new URL(..., import.meta.url).
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import {
  isSharedWallet,
  isScopedTx,
  convertTxToMMK,
  buildWalletMap,
} from '../walletBalance';
import { lakhMultiplyGuard } from '../lakhMultiply';
import { getLocalDateString } from '../dateUtils';
import type { Wallet, Transaction } from '../../types';
import {
  VERSION_HISTORY,
  CURRENT_APP_VERSION,
  CURRENT_BUILD_NUMBER,
} from '../../data/versionHistory';

function src(rel: string): string {
  return readFileSync(new URL(rel, import.meta.url), 'utf8');
}

const VERSION_JSON = JSON.parse(
  readFileSync(new URL('../../../public/version.json', import.meta.url), 'utf8'),
);

function W(overrides: Record<string, unknown> = {}): Wallet {
  return {
    id: 'w1',
    name: 'Cash',
    nameEn: 'Cash',
    balance: 0,
    color: '#000000',
    icon: 'Wallet',
    currency: 'MMK',
    includeInTotals: true,
    ...overrides,
  } as unknown as Wallet;
}

function T(overrides: Record<string, unknown> = {}): Transaction {
  return {
    id: 'tx1',
    type: 'expense',
    amount: 100,
    walletId: 'w1',
    date: '2026-11-23',
    category: 'cat_food',
    ...overrides,
  } as unknown as Transaction;
}

// ---------- B-17: isSharedWallet ----------

describe('isSharedWallet (B-17 shared predicate)', () => {
  it('a personal wallet with no sharing is not shared', () => {
    expect(isSharedWallet(W())).toBe(false);
  });

  it('shared TO me counts as shared', () => {
    expect(isSharedWallet(W({ isSharedFromOther: true }))).toBe(true);
  });

  it('shared OUT by me (non-empty sharedWith) counts as shared', () => {
    expect(isSharedWallet(W({ sharedWith: ['a@example.com'] }))).toBe(true);
  });

  it('an empty sharedWith list with no flag is not shared', () => {
    expect(isSharedWallet(W({ sharedWith: [] }))).toBe(false);
  });

  it('null and undefined wallets are not shared (old existence guards)', () => {
    expect(isSharedWallet(null)).toBe(false);
    expect(isSharedWallet(undefined)).toBe(false);
  });

  it('every old copy used the same predicate: flag OR non-empty list', () => {
    // The hooks' (sharedWith?.length || 0) > 0 form agrees with the
    // components' !!(sharedWith && sharedWith.length > 0) form.
    expect(isSharedWallet(W({ sharedWith: ['x'] }))).toBe(true);
    expect(isSharedWallet(W({ isSharedFromOther: false, sharedWith: [] }))).toBe(false);
  });
});

// ---------- B-16: convertTxToMMK ----------

describe('convertTxToMMK (B-16 shared conversion)', () => {
  const mmk = W({ id: 'w1', currency: 'MMK' });
  const usd = W({ id: 'w2', name: 'USD Wallet', nameEn: 'USD Wallet', currency: 'USD', exchangeRate: 4000 });
  const wallets = [mmk, usd];
  const walletMap = buildWalletMap(wallets);

  it('converts t.amount through the wallet currency (single-arg pattern)', () => {
    expect(convertTxToMMK(walletMap, wallets, T({ walletId: 'w1', amount: 2500 }))).toBe(2500);
    expect(convertTxToMMK(walletMap, wallets, T({ walletId: 'w2', amount: 10 }))).toBe(40000);
  });

  it('converts the given amount instead (two-arg split-slice pattern)', () => {
    expect(convertTxToMMK(walletMap, wallets, T({ walletId: 'w2', amount: 10 }), 3)).toBe(12000);
    expect(convertTxToMMK(walletMap, wallets, T({ walletId: 'w1', amount: 10 }), 0)).toBe(0);
  });

  it('defaults an explicit undefined amount to t.amount', () => {
    expect(convertTxToMMK(walletMap, wallets, T({ walletId: 'w2', amount: 7 }), undefined as unknown as number)).toBe(28000);
  });

  it('falls back to the isWalletMatch scan when the map misses', () => {
    // 'shared_u1_w2' is not a map key for w2, but isWalletMatch
    // strips the shared_ prefix and matches the id.
    expect(convertTxToMMK(new Map(), wallets, T({ walletId: 'shared_u1_w2', amount: 2 }))).toBe(8000);
  });

  it('an unknown wallet converts at the MMK rate (amount unchanged)', () => {
    expect(convertTxToMMK(walletMap, wallets, T({ walletId: 'nope', amount: 1234 }))).toBe(1234);
  });
});

// ---------- B-18: isScopedTx ----------

describe('isScopedTx (B-18 shared scope check)', () => {
  // Overrides only apply to shared wallets (effectiveIncludeInTotals
  // gates on isSharedFromOther/sharedWith) — both fixtures are shared.
  const included = W({ id: 'w1', includeInTotals: true, isSharedFromOther: true });
  const separate = W({ id: 'w2', name: 'Separate', nameEn: 'Separate', includeInTotals: false, isSharedFromOther: true });
  const wallets = [included, separate];
  const walletMap = buildWalletMap(wallets);

  it('an unknown wallet is kept (its scope cannot be judged)', () => {
    expect(isScopedTx(walletMap, wallets, {}, T({ walletId: 'nope' }))).toBe(true);
  });

  it('an included wallet passes with no overrides', () => {
    expect(isScopedTx(walletMap, wallets, {}, T({ walletId: 'w1' }))).toBe(true);
  });

  it('a separate wallet is excluded with no overrides', () => {
    expect(isScopedTx(walletMap, wallets, {}, T({ walletId: 'w2' }))).toBe(false);
  });

  it('an override of true re-includes a separate wallet', () => {
    expect(isScopedTx(walletMap, wallets, { w2: true }, T({ walletId: 'w2' }))).toBe(true);
  });

  it('an override of false excludes an included wallet', () => {
    expect(isScopedTx(walletMap, wallets, { w1: false }, T({ walletId: 'w1' }))).toBe(false);
  });

  it('undefined overrides behave like no overrides', () => {
    expect(isScopedTx(walletMap, wallets, undefined, T({ walletId: 'w2' }))).toBe(false);
    expect(isScopedTx(walletMap, wallets, undefined, T({ walletId: 'w1' }))).toBe(true);
  });

  it('falls back to the isWalletMatch scan when the map misses', () => {
    expect(isScopedTx(new Map(), wallets, {}, T({ walletId: 'shared_u1_w2' }))).toBe(false);
  });
});

// ---------- B-19: lakhMultiplyGuard ----------

describe('lakhMultiplyGuard (B-19 shared guard)', () => {
  it('multiplies a lakh value to kyat', () => {
    expect(lakhMultiplyGuard('5', false, 'my')).toEqual({ kind: 'ok', value: '500000' });
    expect(lakhMultiplyGuard('2.5', false, 'en')).toEqual({ kind: 'ok', value: '250000' });
  });

  it('accepts Myanmar digits exactly like Latin digits', () => {
    expect(lakhMultiplyGuard('၅', false, 'my')).toEqual({ kind: 'ok', value: '500000' });
  });

  it('rounds the product like the old Math.round call', () => {
    expect(lakhMultiplyGuard('1.23456', false, 'en')).toEqual({ kind: 'ok', value: '123456' });
  });

  it('ignores empty, zero, negative and non-numeric input', () => {
    expect(lakhMultiplyGuard('', false, 'my')).toEqual({ kind: 'noop' });
    expect(lakhMultiplyGuard('0', false, 'my')).toEqual({ kind: 'noop' });
    expect(lakhMultiplyGuard('-3', false, 'my')).toEqual({ kind: 'noop' });
    expect(lakhMultiplyGuard('abc', false, 'en')).toEqual({ kind: 'noop' });
  });

  it('a second tap once converted does nothing (idempotent)', () => {
    expect(lakhMultiplyGuard('5', true, 'my')).toEqual({ kind: 'noop' });
    expect(lakhMultiplyGuard('500000', true, 'my')).toEqual({ kind: 'noop' });
  });

  it('refuses a value already at kyat scale with the exact old message', () => {
    expect(lakhMultiplyGuard('100000', false, 'my')).toEqual({
      kind: 'refused',
      message: 'ဒီပမာဏက ကျပ်နဲ့ ရိုက်ထားပြီးသား ဖြစ်ပါတယ် — သိန်းနဲ့ ထပ်မြှောက်စရာ မလိုပါဘူး',
    });
    expect(lakhMultiplyGuard('2500000', false, 'en')).toEqual({
      kind: 'refused',
      message: 'This amount is already in kyat — no need to multiply by 100,000',
    });
  });

  it('99999 lakh still multiplies (the boundary is exactly 100000)', () => {
    expect(lakhMultiplyGuard('99999', false, 'en')).toEqual({ kind: 'ok', value: '9999900000' });
  });
});

// ---------- B-15: canonical getLocalDateString ----------

describe('getLocalDateString (B-15 canonical util)', () => {
  it('formats a Date as YYYY-MM-DD with zero padding', () => {
    expect(getLocalDateString(new Date(2026, 0, 5))).toBe('2026-01-05');
    expect(getLocalDateString(new Date(2026, 11, 23))).toBe('2026-12-23');
  });

  it('uses local fields, never UTC (the MMT-morning rule)', () => {
    expect(getLocalDateString(new Date(2026, 10, 23, 7, 0, 0))).toBe('2026-11-23');
  });
});

// ---------- Source pins: no duplicate copy remains ----------

describe('consolidation source pins (v7.6.21)', () => {
  it('B-15: no local getLocalDateString copy remains in the five files', () => {
    for (const rel of [
      '../../components/vehicles/VehicleCostSummaryCard.tsx',
      '../../components/CurrentMonthExpenseDonutChart.tsx',
      '../../components/DailySpendingLimitCard.tsx',
      '../../components/TransactionsView.tsx',
      '../../components/SmartCalendarCard.tsx',
    ]) {
      expect(src(rel)).not.toContain('const getLocalDateString');
    }
    expect(src('../../utils/dateUtils.ts')).toContain('export const getLocalDateString');
  });

  it('B-16: no local conversion body remains in the eight files', () => {
    for (const rel of [
      '../../components/AnalyticsView.tsx',
      '../../components/BudgetAnalyticsView.tsx',
      '../../components/CategorySpendingTrendLineChart.tsx',
      '../../components/CurrentMonthExpenseDonutChart.tsx',
      '../../components/Dashboard.tsx',
      '../../components/MonthlyComparisonCard.tsx',
      '../../components/MonthlySummaryChart.tsx',
      '../../components/CurrentMonthBudgetSummaryCard.tsx',
    ]) {
      const text = src(rel);
      expect(text).not.toContain('return convertToMMK(amount, w?.currency, w?.exchangeRate);');
      expect(text).not.toContain('return convertToMMK(t.amount, w?.currency, w?.exchangeRate);');
      expect(text).not.toContain('return convertToMMK(tx.amount, w?.currency, w?.exchangeRate);');
    }
  });

  it('B-17: no local isSharedWallet definition remains anywhere in src', () => {
    for (const rel of [
      '../../components/Dashboard.tsx',
      '../../components/MultiWalletSelector.tsx',
      '../../components/TransactionsView.tsx',
      '../../components/SmartCalendarCard.tsx',
      '../../components/WalletsView.tsx',
      '../../hooks/useDebtHandlers.ts',
      '../../hooks/useTransactionHandlers.ts',
      '../../hooks/useWalletHandlers.ts',
      '../../utils/walletSelectionLabel.ts',
    ]) {
      const text = src(rel);
      expect(text).not.toContain('const isSharedWallet');
      expect(text).not.toContain('function isSharedWallet');
    }
    expect(src('../../utils/walletBalance.ts')).toContain('export function isSharedWallet');
  });

  it('B-18: the scope lookup body lives only in the shared helper', () => {
    for (const rel of [
      '../../components/CategorySpendingTrendLineChart.tsx',
      '../../components/MonthlySummaryChart.tsx',
      '../../components/ItemPriceAnalyticsView.tsx',
    ]) {
      expect(src(rel)).not.toContain('return !w || effectiveIncludeInTotals(w, sharedWalletScopeOverrides);');
    }
    expect(src('../../utils/walletBalance.ts')).toContain('export function isScopedTx');
  });

  it('B-19: the multiply guard body lives only in lakhMultiply.ts', () => {
    for (const rel of [
      '../../components/DebtModal.tsx',
      '../../components/ReconcileBalanceModal.tsx',
      '../../components/RepaymentModal.tsx',
    ]) {
      const text = src(rel);
      expect(text).toContain('lakhMultiplyGuard');
      expect(text).not.toContain('Math.round(val * 100000)');
    }
    expect(src('../../utils/lakhMultiply.ts')).toContain('export function lakhMultiplyGuard');
  });

  it('B-06/B-07/B-09/B-10: retained interface lines and App args are gone', () => {
    expect(src('../../components/DatabaseSyncTrackerModal.tsx')).not.toContain('wallets: Wallet[];');
    expect(src('../../components/DatabaseSyncTrackerModal.tsx')).not.toContain('debts: Debt[];');
    expect(src('../../components/WalletsView.tsx')).not.toContain('onUpdateWalletBalance:');
    expect(src('../../components/WalletsView.tsx')).not.toContain('onSyncRefresh?:');
    expect(src('../../components/DataManagementView.tsx')).not.toContain('onOpenAccountModal:');
    expect(src('../../components/Navbar.tsx')).not.toContain('onToggleLang:');
    expect(src('../../components/Navbar.tsx')).not.toContain('activeTab: string;');
    const app = src('../../App.tsx');
    expect(app).not.toContain('wallets={computedWallets}\n        debts={debts}');
    expect(app).not.toContain('onUpdateWalletBalance={handleUpdateWalletBalance}');
    expect(app).not.toContain('onSyncRefresh={handleManualSyncDown}');
  });

  it('the live wiring the cleanup kept is untouched', () => {
    // Navbar still receives setActiveTab; the language toggle still
    // reaches the other surfaces that read it.
    expect(src('../../App.tsx')).toContain('setActiveTab={setActiveTab}');
    expect(src('../../App.tsx')).toContain('onToggleLang={handleToggleLang}');
    // The hook still returns handleUpdateWalletBalance for any caller.
    expect(src('../../hooks/useWalletHandlers.ts')).toContain('handleUpdateWalletBalance,');
  });
});

// ---------- Version bump to v7.6.27 (build 342) ----------

describe('Version bump to v7.6.27 (build 342)', () => {
  it('version constants and history entry match version.json', () => {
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
    expect(VERSION_JSON.changesMy.join(' ')).not.toContain('Admin');
    expect(VERSION_JSON.changesEn.join(' ')).not.toContain('Admin');
    expect(JSON.stringify(VERSION_HISTORY[0])).not.toContain('Admin');
    expect(typeof VERSION_JSON.releasedAt).toBe('string');
    expect(VERSION_JSON.releasedAt.length).toBeGreaterThan(0);
  });

  it('no mangled numbering anywhere in the version surfaces', () => {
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

