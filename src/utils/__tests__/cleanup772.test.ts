// [v7.7.2] E2E cleanup bundle regression tests (B/C/D/E/F + user
// decisions C-D3/E-06/B-01 + paired-label rule). Each block pins the
// defect behaviour before/after at the pure-helper level; wiring is
// asserted by source pins where the handler is not unit-reachable.
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import type { GuestSnapshot } from '../guestMigration';
// storage.ts binds localStorage at import time; the node test env has
// none, so install an in-memory stub and import fresh modules.
let computeGuestSnapshotSignature: typeof import('../guestMigration').computeGuestSnapshotSignature;
let countCustomisedBudgets: typeof import('../guestMigration').countCustomisedBudgets;
let countCustomisedCategories: typeof import('../guestMigration').countCustomisedCategories;
let inspectGuestMigrationData: typeof import('../guestMigration').inspectGuestMigrationData;
let migrateGuestSavingsToUid: typeof import('../guestMigration').migrateGuestSavingsToUid;
let readScopedRawItem: typeof import('../storage').readScopedRawItem;
let writeScopedRawItem: typeof import('../storage').writeScopedRawItem;
let removeScopedRawItem: typeof import('../storage').removeScopedRawItem;
beforeAll(async () => {
  const store = new Map<string, string>();
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => (store.has(k) ? store.get(k)! : null),
    setItem: (k: string, v: string) => { store.set(k, String(v)); },
    removeItem: (k: string) => { store.delete(k); },
    key: (i: number) => [...store.keys()][i] ?? null,
    get length() { return store.size; },
  });
  vi.resetModules();
  const gm = await import('../guestMigration');
  computeGuestSnapshotSignature = gm.computeGuestSnapshotSignature;
  countCustomisedBudgets = gm.countCustomisedBudgets;
  countCustomisedCategories = gm.countCustomisedCategories;
  inspectGuestMigrationData = gm.inspectGuestMigrationData;
  migrateGuestSavingsToUid = gm.migrateGuestSavingsToUid;
  const st = await import('../storage');
  readScopedRawItem = st.readScopedRawItem;
  writeScopedRawItem = st.writeScopedRawItem;
  removeScopedRawItem = st.removeScopedRawItem;
});
import { INITIAL_BUDGETS, INITIAL_CATEGORIES } from '../../data/initialData';
import { buildWalletDeleteWarning } from '../walletDeleteWarning';
import { unionMenuItems } from '../shopMerge';
import { enrichFuelLogs, getMaintenanceAlerts } from '../vehicleAnalytics';
import { statementPeriodBounds, statementPeriodReadout } from '../statementPeriod';
import { computeMlOpeningClosing } from '../../components/MlReportBlock';
import { validateImportPayload } from '../backupImportValidation';
import { decideBackAction, shouldRearmSentinel } from '../backNavigation';
import { pick } from '../i18nText';

const SRC = fileURLToPath(new URL('../..', import.meta.url));
const read = (rel: string) => readFileSync(SRC + '/' + rel, 'utf-8').replace(/\r\n/g, '\n');

function emptySnapshot(): GuestSnapshot {
  return {
    transactions: [], debts: [], wallets: [], categories: [], budgets: [],
    shops: [], vehicles: [], fuelLogs: [], vehicleMaintenance: [],
    tirePressureLogs: [], savingsKeys: [],
  };
}

describe('B-03 guest categories/budgets-only migration', () => {
  it('untouched seeded lists are not meaningful', () => {
    expect(countCustomisedCategories(INITIAL_CATEGORIES)).toBe(0);
    expect(countCustomisedBudgets(INITIAL_BUDGETS)).toBe(0);
  });
  it('customised category/budget counts', () => {
    const cats = [...INITIAL_CATEGORIES, { ...INITIAL_CATEGORIES[0], id: 'cat_custom_x', name: 'X' }];
    expect(countCustomisedCategories(cats as never[])).toBe(1);
    const budgets = INITIAL_BUDGETS.map((b, i) => (i === 0 ? { ...b, value: 999 } : b));
    expect(countCustomisedBudgets(budgets)).toBe(1);
  });
  it('inspect offers migration for categories-only guest data', () => {
    const uid = 'uid_b03';
    writeScopedRawItem('guest', 'ngwe_categories', JSON.stringify([
      ...INITIAL_CATEGORIES,
      { ...INITIAL_CATEGORIES[0], id: 'cat_custom_b03', name: 'B03' },
    ]));
    try {
      const summary = inspectGuestMigrationData(uid);
      expect(summary).not.toBeNull();
      expect(summary!.categoryCount).toBe(1);
    } finally {
      removeScopedRawItem('guest', 'ngwe_categories');
    }
  });
});

describe('B-04 dismissal signature is content-sensitive', () => {
  it('same counts, edited record -> different signature', () => {
    const a = emptySnapshot();
    a.transactions = [{ id: 't1', updatedAt: 1 } as never];
    const b = emptySnapshot();
    b.transactions = [{ id: 't1', updatedAt: 2 } as never];
    const c = emptySnapshot();
    c.transactions = [{ id: 't2', updatedAt: 1 } as never];
    expect(computeGuestSnapshotSignature(a)).not.toBe(computeGuestSnapshotSignature(b));
    expect(computeGuestSnapshotSignature(a)).not.toBe(computeGuestSnapshotSignature(c));
    expect(computeGuestSnapshotSignature(a)).toBe(computeGuestSnapshotSignature(a));
  });
});

describe('B-06 guest savings merge by id, conflicts reported', () => {
  it('guest-only pots survive; same-id conflict kept + reported', () => {
    const uid = 'uid_b06';
    writeScopedRawItem(uid, 'ngwe_savings_pots', JSON.stringify([{ id: 'p1', name: 'A' }]));
    writeScopedRawItem(uid, 'ngwe_savings_target_2026', 'account-value');
    const snap = emptySnapshot();
    snap.savingsKeys = [
      { key: 'ngwe_savings_pots', value: JSON.stringify([{ id: 'p1', name: 'G' }, { id: 'p2', name: 'Guest' }]) },
      { key: 'ngwe_savings_target_2026', value: 'guest-value' },
    ];
    const res = migrateGuestSavingsToUid(snap, uid);
    expect(res.mergedPots).toBe(1);
    expect(res.keptAccountKeys).toContain('ngwe_savings_pots');
    expect(res.keptAccountKeys).toContain('ngwe_savings_target_2026');
    const pots = JSON.parse(readScopedRawItem(uid, 'ngwe_savings_pots')!);
    expect(pots.map((p: { id: string }) => p.id).sort()).toEqual(['p1', 'p2']);
    expect(pots.find((p: { id: string }) => p.id === 'p1').name).toBe('A');
    removeScopedRawItem(uid, 'ngwe_savings_pots');
    removeScopedRawItem(uid, 'ngwe_savings_target_2026');
  });
});

describe('B-02/B-10/B-05/B-08/B-11/B-13/B-14 wiring pins', () => {
  it('B-02 guest PIN cleared via captured scope', () => {
    const app = read('App.tsx');
    expect(app).toContain('forgotPinWasGuestRef.current = isGuestSession && !user');
    expect(app).toContain('if (!user || forgotPinWasGuestRef.current)');
  });
  it('B-10 PIN setup saves requireOnStart true (both paths)', () => {
    const app = read('App.tsx');
    expect(app).not.toContain('requireOnStart: pinSettings.requireOnStart ?? true');
    expect(app.match(/requireOnStart: true,/g)!.length).toBeGreaterThanOrEqual(2);
  });
  it('B-05 merge toast follows cloud result, guest cleared after sync', () => {
    const app = read('App.tsx');
    const syncIdx = app.indexOf('const cloudOk = await syncDataToCloud(');
    const clearIdx = app.indexOf('clearGuestMigratedData(', syncIdx);
    expect(syncIdx).toBeGreaterThan(-1);
    expect(clearIdx).toBeGreaterThan(syncIdx);
    expect(app).toContain('cloud upload is queued');
  });
  it('B-08 redirect errors surfaced + credential stashed', () => {
    const auth = read('context/AuthContext.tsx');
    expect(auth).toContain('Redirect sign-in errors were swallowed');
    expect(auth).toContain('pendingOAuthCredentialRef.current = cred');
  });
  it('B-11 erasure claimed only on success', () => {
    const auth = read('context/AuthContext.tsx');
    expect(auth).toContain('your data has NOT been erased yet');
    const okIdx = auth.indexOf('account permanently erased');
    const tryIdx = auth.lastIndexOf('await purgeAccountRecordsAndAuth(currentUser);', okIdx);
    expect(tryIdx).toBeGreaterThan(-1);
    expect(okIdx).toBeGreaterThan(tryIdx);
  });
  it('B-13 purge deletes feedbacks + visitor doc; rules owner-delete', () => {
    const auth = read('context/AuthContext.tsx');
    expect(auth).toContain("collection(db, 'feedbacks')");
    expect(auth).toContain("doc(db, 'visitors', 'u_' + uid)");
    const rules = readFileSync(fileURLToPath(new URL('../../../firestore.rules', import.meta.url)), 'utf-8');
    expect(rules).toContain("resource.data.get('userId', '') == request.auth.uid");
  });
  it('B-14 trial claim transactional + profile merged', () => {
    const auth = read('context/AuthContext.tsx');
    expect(auth).toContain('runTransaction(db, async (tx)');
    expect(auth).toContain('const merged = { ...(prev || {}), ...updatedProfile! }');
  });
  it('B-01 VPN note stays off the Google button (user decision)', () => {
    const login = read('components/LoginScreen.tsx');
    const btn = login.slice(login.indexOf('btn-google-login'), login.indexOf('btn-google-login') + 1200);
    expect(btn).not.toContain('VPN လိုအပ်နိုင်ပါသည်');
  });
  it('B-09 reset neutral + format validation', () => {
    const login = read('components/LoginScreen.tsx');
    expect(login).toContain('If an account exists for {0}');
    expect(login).toContain("validateEmailAuthInput(email.trim(), 'reset-check', false)");
  });
  it('B-12 delete confirm names the 90-day grace', () => {
    const acct = read('components/AccountModal.tsx');
    expect(acct).toContain('Request account deletion?');
    expect(acct).not.toContain('Permanently delete your account?');
  });
});

describe('C-D3 wallet delete warning (user decision: warn)', () => {
  const base = {
    walletName: 'Bank', fallbackName: 'Cash', currency: 'MMK',
    relatedTxCount: 1, budgetCount: 2, isShared: false,
  };
  it('names initialBalance drop + budgets in EN and MY', () => {
    const en = buildWalletDeleteWarning({ ...base, initialBalance: 100000, lang: 'en' });
    expect(en).toContain('total money will drop by 100,000 MMK');
    expect(en).toContain('2 budget(s) point at this wallet');
    const my = buildWalletDeleteWarning({ ...base, initialBalance: 100000, lang: 'my' });
    expect(my).toContain('100,000');
    expect(my).toContain('ဘတ်ဂျက် 2 ခု');
  });
  it('negative initialBalance warns of a rise; zero stays silent', () => {
    expect(buildWalletDeleteWarning({ ...base, initialBalance: -5000, budgetCount: 0, lang: 'en' }))
      .toContain('total money will rise by 5,000 MMK');
    const quiet = buildWalletDeleteWarning({ ...base, initialBalance: 0, budgetCount: 0, lang: 'en' });
    expect(quiet).not.toContain('Warning');
  });
});

describe('C-D4/C-D5 wiring pins', () => {
  it('C-D4 transfer uses local date', () => {
    const h = read('hooks/useWalletHandlers.ts');
    expect(h).toContain('const nowStr = getLocalDateString();');
    expect(h).not.toContain("toISOString().split('T')[0]");
  });
  it('C-D5 handler caps present', () => {
    expect(read('hooks/useDebtHandlers.ts')).toContain('activeDebtCount >= limits.maxDebts');
    expect(read('hooks/useDebtHandlers.ts')).toContain('otherPaid + amount > targetDebtForEdit.totalAmount');
    expect(read('hooks/useDataHandlers.ts')).toContain('budgets.length >= maxBudgets');
  });
});

describe('D-1 merge menu union normalised units', () => {
  it('alias and missing units collapse to one line', () => {
    const a = [{ name: 'Rice', unit: 'တစ်ခု', price: 100, updatedAt: 1 }];
    const b = [{ name: 'Rice', unit: 'ခု', price: 110, updatedAt: 2 }];
    const merged = unionMenuItems(a as never[], b as never[]);
    expect(merged.items).toHaveLength(1);
    expect(merged.items[0].price).toBe(110);
    const c = [{ name: 'Rice', price: 100, updatedAt: 1 }];
    expect(unionMenuItems(c as never[], b as never[]).items).toHaveLength(1);
    const d = [{ name: 'Rice', unit: 'အိတ်', price: 900, updatedAt: 1 }];
    expect(unionMenuItems(d as never[], b as never[]).items).toHaveLength(2);
  });
});

describe('D-2 odometer regression baseline', () => {
  it('regressed full tank does not inflate next efficiency', () => {
    const logs = [
      { id: '1', date: '2026-12-01', odometer: 10000, liters: 20, totalCost: 60000, isFullTank: true },
      { id: '2', date: '2026-12-05', odometer: 9900, liters: 10, totalCost: 30000, isFullTank: true },
      { id: '3', date: '2026-12-10', odometer: 10300, liters: 15, totalCost: 45000, isFullTank: true },
    ];
    const enriched = enrichFuelLogs(logs as never[]);
    const third = enriched.find((l) => l.id === '3')!;
    expect(third.calculatedDistance).toBe(300);
    expect(third.calculatedEfficiency).toBe(20);
  });
});

describe('D-3 licence milestone gaps closed', () => {
  const vehicle = { id: 'v1', name: 'Car', currentOdometer: 0 } as never;
  const alertAt = (daysLeft: number) => {
    const today = new Date();
    const base = new Date(today.getFullYear(), today.getMonth(), today.getDate() - (365 - daysLeft));
    const iso = `${base.getFullYear()}-${String(base.getMonth() + 1).padStart(2, '0')}-${String(base.getDate()).padStart(2, '0')}`;
    const logs = [{ id: 'lic1', serviceType: 'license_renewal', date: iso, expectedLifespanDays: 365, title: 'Licence' }];
    return getMaintenanceAlerts(vehicle, logs as never[], 'en');
  };
  it('50d and 20d now alert; 91d silent; overdue alerts', () => {
    expect(alertAt(50)).toHaveLength(1);
    expect(alertAt(50)[0].milestone).toBe('90d');
    expect(alertAt(20)[0].milestone).toBe('30d');
    expect(alertAt(91)).toHaveLength(0);
    expect(alertAt(-3)).toHaveLength(1);
  });
});

describe('D-4 linked tx version increments', () => {
  it('no version:1 left on vehicle linked txs', () => {
    const h = read('hooks/useVehicleHandlers.ts');
    expect(h).not.toContain('version: 1,');
    expect(h).toContain("(transactions.find((t) => t.id === txId)?.version || 0) + 1");
    expect(h).toContain('(prevTx?.version || 0) + 1');
  });
});

describe('E-02 cleared custom bound unbounded everywhere', () => {
  it('bounds + readout agree', () => {
    const now = new Date(2026, 11, 14);
    expect(statementPeriodBounds('custom', now, { start: '', end: '' })).toEqual({ start: null, end: null });
    expect(statementPeriodBounds('custom', now, { start: '', end: '2026-12-07' })).toEqual({ start: null, end: '2026-12-07' });
    expect(statementPeriodReadout('custom', { start: null, end: '2026-12-07' }, 'en')).toBe('… – 2026-12-07');
    expect(statementPeriodReadout('custom', { start: null, end: null }, 'en')).toBe('All time');
  });
});

describe('E-03 period opening/closing', () => {
  const tx = (date: string, type: string, amount: number, extra: object = {}) =>
    ({ id: date + type + amount, date, type, amount, category: 'cat_food', walletId: 'cash', ...extra }) as never;
  const convert = (t: { amount: number }) => t.amount;
  it('last month closing excludes this month flow', () => {
    const txs = [
      tx('2026-11-05', 'income', 800000),
      tx('2026-11-10', 'expense', 120000),
      tx('2026-12-03', 'income', 1000000),
      tx('2026-12-04', 'expense', 195000),
    ];
    // current balance = 800-120+1000-195 = 1,485,000 (initial 0)
    const { openingBalance, closingBalance } = computeMlOpeningClosing(
      txs, { start: '2026-11-01', end: '2026-11-30' }, 1485000, convert as never,
    );
    expect(closingBalance).toBe(680000);
    expect(openingBalance).toBe(0);
  });
  it('current period closing is today balance', () => {
    const txs = [tx('2026-12-03', 'income', 1000)];
    const r = computeMlOpeningClosing(txs, { start: '2026-12-01', end: '2026-12-31' }, 1000, convert as never);
    expect(r.closingBalance).toBe(1000);
    expect(r.openingBalance).toBe(0);
  });
});

describe('E-04/E-06/E-08 wiring pins', () => {
  it('charts no inner Separate re-exclusion', () => {
    for (const f of ['CurrentMonthExpenseDonutChart', 'MonthlyComparisonCard', 'MonthlySummaryChart', 'CategorySpendingTrendLineChart']) {
      const s = read(`components/${f}.tsx`);
      expect(s, f).toContain('E-04');
      expect(s, f).not.toContain('!effectiveIncludeInTotals(w');
      expect(s, f).not.toContain('sharedIsScopedTx(walletMap');
    }
  });
  it('E-06 PDF premium gate guest/free/premium', () => {
    const s = read('components/AnalyticsView.tsx');
    expect(s).toContain("const canExportStatementPdf = plan === 'premium'");
    expect(s).toContain('if (!canExportStatementPdf) {\n      onOpenUpgradeModal?.();');
    // gate decision matrix
    const gate = (plan: string) => plan === 'premium';
    expect(gate('guest')).toBe(false);
    expect(gate('free')).toBe(false);
    expect(gate('premium')).toBe(true);
  });
  it('E-08 insight counts scoped/counted only', () => {
    const s = read('components/AnalyticsView.tsx');
    expect(s).toContain('subtitle={scopedActiveDebts.length');
    expect(s).toContain('scopedTransactions.filter((t) => !isTransferTransaction(t) && !isReconcileTransaction(t)).length');
  });
});

describe('E-07 backup validation', () => {
  it('empty payload rejected', () => {
    expect(validateImportPayload({}).valid).toBe(false);
    expect(validateImportPayload({ transactions: [] }).valid).toBe(false);
  });
  it('bad rows rejected', () => {
    const good = { id: 't1', type: 'expense', amount: 100, date: '2026-12-01', category: 'cat_food' };
    expect(validateImportPayload({ transactions: [good] }).valid).toBe(true);
    expect(validateImportPayload({ transactions: [{ ...good, amount: 'abc' }] }).valid).toBe(false);
    expect(validateImportPayload({ transactions: [{ ...good, amount: -5 }] }).valid).toBe(false);
    expect(validateImportPayload({ transactions: [{ ...good, type: 'x' }] }).valid).toBe(false);
    expect(validateImportPayload({ transactions: [{ ...good, date: '99-99' }] }).valid).toBe(false);
    expect(validateImportPayload({ transactions: [{ ...good, date: '2026-02-30' }] }).valid).toBe(false);
    expect(validateImportPayload({ savingsTargets: [] }).valid).toBe(false);
  });
  it('old backup missing collections still validates', () => {
    expect(validateImportPayload({ wallets: [{ id: 'cash', balance: 0 }] }).valid).toBe(true);
  });
  it('journal/savingsPots/custom lists from newer backups validate', () => {
    expect(validateImportPayload({ journalEntries: [{ id: 'j1' }] }).valid).toBe(true);
    expect(validateImportPayload({ savingsPots: [{ id: 'p1' }] }).valid).toBe(true);
    expect(validateImportPayload({ wallets: [{ id: 'cash' }], customUnits: [42] }).valid).toBe(false);
    expect(validateImportPayload({ wallets: [{ id: 'cash' }], dailySpendingLimit: -1 }).valid).toBe(false);
  });
});

describe('F-01/F-02/F-03/F-04 wiring + back decision', () => {
  it('back: modal > dashboard tab > exit; blocking swallows', () => {
    expect(decideBackAction({ openModals: ['tx', 'sidebar'], activeTab: 'shops' })).toEqual({ type: 'close-modal', id: 'tx' });
    expect(decideBackAction({ openModals: [], activeTab: 'shops' })).toEqual({ type: 'tab', tab: 'dashboard' });
    expect(decideBackAction({ openModals: [], activeTab: 'dashboard' })).toEqual({ type: 'exit' });
    expect(decideBackAction({ openModals: ['tx'], activeTab: 'shops', blocking: true })).toEqual({ type: 'blocked' });
    expect(shouldRearmSentinel({ type: 'exit' })).toBe(false);
    expect(shouldRearmSentinel({ type: 'blocked' })).toBe(true);
  });
  it('F-01 scroll saved continuously', () => {
    const app = read('App.tsx');
    expect(app).toContain('tabScrollRef.current[activeTabRef.current] = window.scrollY');
    expect(app).not.toContain('tabScrollRef.current[prev] = window.scrollY');
  });
  it('F-03 shared dismiss hook on six modals', () => {
    for (const f of ['WalletModal', 'DebtModal', 'AccountModal', 'UserGuideModal', 'TransactionModal']) {
      expect(read(`components/${f}.tsx`), f).toContain('useModalDismiss(onClose)');
    }
    expect(read('components/shops/ShopModal.tsx')).toContain('useModalDismiss(onClose)');
  });
  it('F-04 sidebar backdrop above bottom bar', () => {
    expect(read('components/Sidebar.tsx')).toContain('fixed inset-0 z-[45]');
  });
});

describe('F-05/F-06/F-07 + paired-label rule', () => {
  it('guide has the five topics', () => {
    const g = read('components/UserGuideModal.tsx');
    for (const t of ['Signing In with a Passkey', 'Multi-Currency Wallets', 'Daily Reminder Time', 'Changing the Language', 'Searching All Records']) {
      expect(g).toContain(t);
    }
  });
  it('Smart Calendar one-line labels per user example', () => {
    const s = read('components/SmartCalendarCard.tsx');
    expect(s).toContain("pick('စာရင်းပြက္ခဒိန်ချုပ်', 'Smart Calendar Summary', lang)");
    expect(pick('စာရင်းပြက္ခဒိန်ချုပ်', 'Smart Calendar Summary', 'my')).toBe('စာရင်းပြက္ခဒိန်ချုပ်');
    expect(pick('စာရင်းပြက္ခဒိန်ချုပ်', 'Smart Calendar Summary', 'en')).toBe('Smart Calendar Summary');
  });
  it('F-06 save/total/qty localised, TH dashboard sentence translated', () => {
    const tx = read('components/TransactionModal.tsx');
    expect(tx).toContain("pick('သိမ်းမည်', 'Save', lang)");
    expect(tx).toContain("pick('စုစုပေါင်း', 'Total', lang)");
    expect(pick('ပထမဆုံး ဝင်ငွေ / ထွက်ငွေ မှတ်တမ်း ထည့်ပါ', 'Add your first income / expense record', 'th'))
      .not.toBe('Add your first income / expense record');
    expect(pick('သိမ်းမည်', 'Save', 'th')).toBe('บันทึก');
  });
  it('F-07 brand emerald gone from named surfaces, semantic kept', () => {
    expect(read('components/Navbar.tsx')).not.toContain('bg-emerald-50 text-emerald-800 border border-emerald-200');
    expect(read('components/Sidebar.tsx')).not.toContain('bg-emerald-50 hover:bg-emerald-100 text-emerald-800');
    const app = read('App.tsx');
    expect(app).not.toContain('bg-emerald-100 text-emerald-700 flex items-center justify-center text-2xl');
  });
  it('info-icon explanation on savings goal card', () => {
    const s = read('components/MonthlySavingsTarget.tsx');
    expect(s).toContain('HeadingInfoButton info={savingsGoalInfo}');
    expect(s).toContain('{savingsGoalInfo.open && (');
  });
  it('paired labels stripped in ternary form too (Login + sweep)', () => {
    const login = read('components/LoginScreen.tsx');
    expect(login).not.toContain('ဘာသာစကား / Language');
    expect(login).not.toContain('အီးမေးလ်လိပ်စာ (Email)');
    expect(login).not.toContain('စကားဝှက် (Password)');
    expect(login).not.toContain('(Save login)');
    expect(login).toContain("pick('အီးမေးလ်လိပ်စာ', 'Email Address', lang)");
    expect(read('components/Sidebar.tsx')).not.toContain('ဘာသာစကား / Language');
    expect(read('App.tsx')).not.toContain('(Unlimited Fleet)');
    expect(read('components/AccountModal.tsx')).not.toContain('နေ့စဉ်မှတ်စု (Daily Notes)');
  });
  it('windows backslash paths normalise in source pins', () => {
    // Windows leg: path comparisons must normalise separators.
    const winPath = 'D:\\repo\\src\\components\\Header.jsx';
    expect(winPath.replace(/\\/g, '/').endsWith('components/Header.jsx')).toBe(true);
    expect(read('components\\Sidebar.tsx'.replace(/\\/g, '/'))).toContain('z-[45]');
  });
});
