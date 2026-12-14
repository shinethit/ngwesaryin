import React, { useMemo } from 'react';
import type {
  Category,
  Debt,
  FuelLog,
  PlanType,
  ShopContact,
  Transaction,
  Vehicle,
  VehicleMaintenance,
  Wallet,
} from '../../types';
import type { Lang } from '../../utils/i18n';
import { pick } from '../../utils/i18nText';
import { formatLakhs, formatMMK, formatShortDate } from '../../utils/formatters';
import { convertToMMK } from '../../utils/currency';
import {
  buildWalletMap,
  convertTxToMMK,
  isTransferTransaction,
} from '../../utils/walletBalance';
import { isReconcileTransaction } from '../../utils/financialHealth';
import { SlotTarget } from './LayoutSlots';

// [v7.7.3] Right context rail (desktop 320px, >=1024px).
// Per-view contents follow spec §3: cards marked slot:<name> in
// layoutBand.RIGHT_RAIL_MAP are MOVED here from the centre stack by
// MovableCard (single mount, state preserved); the summary cards
// below are stateless, computed from the same App data the centre
// view already shows — no new data, sync or rules. This component
// only renders at >=1024px (App gates it), so phones/tablets never mount it.

interface RightRailProps {
  activeTab: string;
  lang: Lang;
  plan: PlanType;
  transactions: Transaction[];
  debts: Debt[];
  wallets: Wallet[];
  categories: Category[];
  shops: ShopContact[];
  vehicles: Vehicle[];
  fuelLogs: FuelLog[];
  vehicleMaintenance: VehicleMaintenance[];
  budgetsCount: number;
  onSelectTab: (tab: string) => void;
}

const Card: React.FC<{ title: string; children: React.ReactNode }> = ({
  title,
  children,
}) => (
  <section className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs">
    <h3 className="font-bold text-sm text-slate-900 mb-2">{title}</h3>
    {children}
  </section>
);

const Row: React.FC<{
  label: string;
  value: string;
  valueTitle?: string;
  tone?: string;
}> = ({ label, value, valueTitle, tone = 'text-slate-800' }) => (
  <div className="flex items-center justify-between gap-3 py-1 text-xs">
    <span className="text-slate-500 font-medium min-w-0">{label}</span>
    <span
      className={`font-bold font-mono shrink-0 ${tone}`}
      title={valueTitle}
    >
      {value}
    </span>
  </div>
);

export const RightRail: React.FC<RightRailProps> = ({
  activeTab,
  lang,
  plan,
  transactions,
  debts,
  wallets,
  categories,
  shops,
  vehicles,
  fuelLogs,
  vehicleMaintenance,
  budgetsCount,
  onSelectTab,
}) => {
  const walletMap = useMemo(() => buildWalletMap(wallets), [wallets]);

  const month = useMemo(() => {
    const now = new Date();
    const prefix = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    let income = 0;
    let expense = 0;
    let count = 0;
    for (const t of transactions) {
      if (!t.date || !t.date.startsWith(prefix)) continue;
      // Reconcile lines are visible but never counted (v7.6.73);
      // transfers move money between own wallets, not in/out.
      if (isReconcileTransaction(t) || isTransferTransaction(t)) continue;
      count += 1;
      if (t.type === 'income') income += convertTxToMMK(walletMap, wallets, t);
      else if (t.type === 'expense')
        expense += convertTxToMMK(walletMap, wallets, t);
    }
    return { income, expense, net: income - expense, count };
  }, [transactions, walletMap, wallets]);

  const debtSummary = useMemo(() => {
    const active = debts.filter((d) => d.status === 'active');
    const remaining = (d: Debt) => Math.max(0, d.totalAmount - d.paidAmount);
    const receivable = active
      .filter((d) => d.type === 'receivable')
      .reduce((s, d) => s + remaining(d), 0);
    const payable = active
      .filter((d) => d.type === 'payable')
      .reduce((s, d) => s + remaining(d), 0);
    // [v7.7.3 repair D5] "Next due" is the earliest FUTURE due
    // date; the old code took the earliest date overall (usually
    // an overdue one) under a "last/next due" label. An overdue
    // debt is shown separately, labelled overdue.
    const today = new Date();
    const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    const dated = active
      .filter((d) => d.dueDate)
      .sort((a, b) => (a.dueDate || '').localeCompare(b.dueDate || ''));
    const nextDue = dated.find((d) => (d.dueDate || '') >= todayStr);
    const overdueDue = dated.find((d) => (d.dueDate || '') < todayStr);
    return { activeCount: active.length, receivable, payable, nextDue, overdueDue };
  }, [debts]);

  const totalBalance = useMemo(
    () =>
      wallets.reduce(
        (s, w) => s + convertToMMK(w.balance, w.currency, w.exchangeRate),
        0,
      ),
    [wallets],
  );

  const accountSummary = (
    <Card title={pick('အကောင့် အခြေအနေ', 'Account', lang)}>
      <Row
        label={pick('အစီအစဉ်', 'Plan', lang)}
        value={
          plan === 'premium'
            ? 'Premium VIP'
            : plan === 'guest'
              ? pick('ဧည့်သည်', 'Guest', lang)
              : 'Free'
        }
      />
      <Row
        label={pick('ပိုက်ဆံအိတ်', 'Wallets', lang)}
        value={String(wallets.length)}
      />
      <Row
        label={pick('မှတ်တမ်း စုစုပေါင်း', 'Records', lang)}
        value={String(transactions.length)}
      />
      <Row
        label={pick('ဘတ်ဂျက်', 'Budgets', lang)}
        value={String(budgetsCount)}
      />
    </Card>
  );

  const monthSummary = (
    <Card title={pick('ယခုလ အကျဉ်းချုပ်', 'This month', lang)}>
      <Row
        label={pick('ဝင်ငွေ', 'Income', lang)}
        value={`+${formatLakhs(month.income, lang)}`}
        valueTitle={formatMMK(month.income)}
        tone="text-emerald-700"
      />
      <Row
        label={pick('ထွက်ငွေ', 'Expense', lang)}
        value={`-${formatLakhs(month.expense, lang)}`}
        valueTitle={formatMMK(month.expense)}
        tone="text-rose-700"
      />
      <Row
        label={pick('အသားတင်', 'Net', lang)}
        value={`${month.net >= 0 ? '+' : ''}${formatLakhs(month.net, lang)}`}
        valueTitle={formatMMK(month.net)}
        tone={month.net >= 0 ? 'text-emerald-700' : 'text-rose-700'}
      />
      <Row
        label={pick('မှတ်တမ်း', 'Records', lang)}
        value={String(month.count)}
      />
    </Card>
  );

  // [v7.7.3 repair D5] Guest consistency: where the centre column
  // is guest-locked (debts; analytics/reports/budget/compare), the
  // rail must not show the locked aggregates either — it shows the
  // account summary instead. Unlocked views keep their summaries.
  const isGuest = plan === 'guest';

  switch (activeTab) {
    case 'dashboard':
      return (
        <>
          {/* [v7.7.4] Calendar summary keeps its OWN single column
              (user order 2026-12-14) — never mixed with other cards.
              Budget moved below the Hero; health into the centre. */}
          <SlotTarget name="rail-calendar" />
        </>
      );
    case 'transactions':
      return (
        <>
          {/* [v7.7.4] Calendar alone in its column here too. */}
          <SlotTarget name="rail-calendar" />
        </>
      );
    case 'analytics':
    case 'budgets':
    case 'reports':
      // [v7.7.3 repair D9] No analytics-budget slot here: the
      // budget card mounts only in the budget subtab, so that slot
      // sat permanently empty on reports. Month summary fills the
      // third rail position (RIGHT_RAIL_MAP says the same).
      if (isGuest) return <>{accountSummary}</>;
      return (
        <>
          <SlotTarget name="analytics-period" />
          <SlotTarget name="analytics-health" />
          {monthSummary}
        </>
      );
    case 'budget':
      if (isGuest) return <>{accountSummary}</>;
      return (
        <>
          <SlotTarget name="analytics-budget" />
          {monthSummary}
        </>
      );
    case 'compare':
      if (isGuest) return <>{accountSummary}</>;
      return (
        <Card title={pick('ဈေးနှုန်း နှိုင်းယှဉ်', 'Price compare', lang)}>
          <p className="text-xs text-slate-500 leading-relaxed">
            {pick(
              'ပစ္စည်းအမည်ကို တစ်သမတ်တည်း ရေးထားလျှင် ဆိုင်အလိုက် ဈေးနှုန်းများ နှိုင်းယှဉ်ပြပေးပါသည်။',
              'Items typed with a consistent name are compared across shops.',
              lang,
            )}
          </p>
          <Row
            label={pick('မှတ်တမ်း စုစုပေါင်း', 'Records', lang)}
            value={String(transactions.length)}
          />
        </Card>
      );
    case 'debts':
      if (isGuest) return <>{accountSummary}</>;
      return (
        <Card title={pick('အကြွေး အကျဉ်းချုပ်', 'Debts summary', lang)}>
          <Row
            label={pick('ရရန်ရှိ', 'Owed to you', lang)}
            value={formatLakhs(debtSummary.receivable, lang)}
            valueTitle={formatMMK(debtSummary.receivable)}
            tone="text-yellow-700"
          />
          <Row
            label={pick('ပေးရန်ရှိ', 'You owe', lang)}
            value={formatLakhs(debtSummary.payable, lang)}
            valueTitle={formatMMK(debtSummary.payable)}
            tone="text-rose-700"
          />
          <Row
            label={pick('လက်ရှိ အကြွေး', 'Active debts', lang)}
            value={String(debtSummary.activeCount)}
          />
          {/* [v7.7.3 chaining] Next-due and overdue are independent
              rows: both show when both exist (the repair round's
              else-if hid the overdue row behind a future due date). */}
          {debtSummary.nextDue?.dueDate ? (
            <Row
              label={pick('နောက်ထပ် သတ်မှတ်ရက်', 'Next due', lang)}
              value={`${debtSummary.nextDue.personName} · ${formatShortDate(debtSummary.nextDue.dueDate)}`}
            />
          ) : null}
          {debtSummary.overdueDue?.dueDate ? (
            <Row
              label={pick('ရက်ကျော် သတ်မှတ်ရက်', 'Overdue since', lang)}
              value={`${debtSummary.overdueDue.personName} · ${formatShortDate(debtSummary.overdueDue.dueDate)}`}
              tone="text-rose-700"
            />
          ) : null}
        </Card>
      );
    case 'wallets':
      return (
        <Card title={pick('ပိုက်ဆံအိတ် အကျဉ်းချုပ်', 'Wallets summary', lang)}>
          <Row
            label={pick('စုစုပေါင်း လက်ကျန်', 'Total balance', lang)}
            value={formatLakhs(totalBalance, lang)}
            valueTitle={formatMMK(totalBalance)}
          />
          <Row
            label={pick('ပိုက်ဆံအိတ်', 'Wallets', lang)}
            value={String(wallets.length)}
          />
          {monthSummary}
        </Card>
      );
    case 'categories':
      return (
        <Card title={pick('ကဏ္ဍ အကျဉ်းချုပ်', 'Categories summary', lang)}>
          <Row
            label={pick('ကဏ္ဍ စုစုပေါင်း', 'Categories', lang)}
            value={String(categories.length)}
          />
          <Row
            label={pick('ဘတ်ဂျက်', 'Budgets', lang)}
            value={String(budgetsCount)}
          />
          {monthSummary}
        </Card>
      );
    case 'shops':
      return (
        <Card title={pick('ဆိုင် အကျဉ်းချုပ်', 'Shops summary', lang)}>
          <Row
            label={pick('ဆိုင် စုစုပေါင်း', 'Shops', lang)}
            value={String(shops.length)}
          />
          <button
            type="button"
            onClick={() => onSelectTab('compare')}
            className="mt-2 w-full min-h-11 px-3 py-2 rounded-xl bg-violet-50 hover:bg-violet-100 border border-violet-200 text-violet-900 text-xs font-bold cursor-pointer"
          >
            {pick('ဈေးနှုန်း နှိုင်းယှဉ်ကြည့်မည်', 'Compare prices', lang)}
          </button>
        </Card>
      );
    case 'vehicles':
      return (
        <Card title={pick('ယာဉ် အကျဉ်းချုပ်', 'Vehicles summary', lang)}>
          <Row
            label={pick('ယာဉ်', 'Vehicles', lang)}
            value={String(vehicles.length)}
          />
          <Row
            label={pick('ဆီဖြည့် မှတ်တမ်း', 'Fuel logs', lang)}
            value={String(fuelLogs.length)}
          />
          <Row
            label={pick('ပြုပြင်ထိန်းသိမ်း မှတ်တမ်း', 'Maintenance logs', lang)}
            value={String(vehicleMaintenance.length)}
          />
        </Card>
      );
    default:
      // education / data_management / plans / feedback + any future tab
      return <>{accountSummary}</>;
  }
};
