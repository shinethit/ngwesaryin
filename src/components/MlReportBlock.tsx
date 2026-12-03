// [v7.6.64] Money Lover report — the Reports tab's top section,
// following ml-designs/report.html + net-details.html exactly in
// order and wording: period chips → balance / opening / ending →
// Net Income + bar → category-report donuts → category rows.
// The sections below it in AnalyticsView (statement print,
// Financial Health, summary table, charts) are unchanged and
// keep their all-time totals; this block is the period report.
// Data: the caller passes the included-wallet scoped transactions
// and its MMK converter — no new data source is invented here.
// Amounts use the app's formatLakhs/formatMMK helpers throughout.

import React, { useMemo, useState } from 'react';
import { Category, Transaction, Wallet as WalletType } from '../types';
import { formatLakhs, formatMMK, getCategoryDisplayName } from '../utils/formatters';
import { isTransferTransaction } from '../utils/walletBalance';
import { isReconcileTransaction } from '../utils/financialHealth'; // [v7.6.73] Reconcile lines are visible but never counted in category totals, period totals, or detail buckets.
// [v7.6.64 repair] Split-aware category totals use the same helper
// as CurrentMonthExpenseDonutChart — never a new split model.
import { getSplitAttribution } from '../utils/transactionSplits';
import { statementPeriodBounds, type StatementPeriodId } from '../utils/statementPeriod';
import { getLocalDateString } from '../utils/dateUtils';
import { CategoryTile } from './CategoryIcon';

type ReportPeriod = 'today' | 'week' | 'month' | 'quarter' | 'year' | 'all' | 'custom';

const PERIOD_TO_STATEMENT: Record<ReportPeriod, StatementPeriodId> = {
  today: 'day',
  week: 'week',
  month: 'thisMonth',
  quarter: 'quarter',
  year: 'year',
  all: 'all',
  custom: 'custom',
};

interface MlReportBlockProps {
  /** Included-wallet scoped transactions (all time); this block filters by period. */
  transactions: Transaction[];
  categories: Category[];
  wallets: WalletType[];
  lang: 'my' | 'en';
  /** Closing balance across included wallets (the caller's totalWalletBalance). */
  totalWalletBalance: number;
  /** MMK value of a record, or of one slice amount of it (per-slice
   *  conversion, so foreign-currency splits convert correctly). */
  convertTxToMMK: (t: Transaction, amount?: number) => number;
}

/**
 * [v7.6.64 repair] Category totals for the donuts/rows, split-aware:
 * each slice of a split record counts under its OWN category (the
 * getSplitAttribution contract, exactly as
 * CurrentMonthExpenseDonutChart does it). An unsplit record counts
 * whole under its primary category, as before. Period
 * income/expense/net totals are NOT computed here and stay exactly
 * as now (full amount counted once per record).
 */
export function computeMlCategoryTotals(
  txs: Transaction[],
  catMap: Map<string, Category>,
  convertTxToMMK: (t: Transaction, amount?: number) => number,
): { income: [string, number][]; expense: [string, number][] } {
  // [v7.6.75 4-F2] Debt pseudo-categories (cat_debt_*) are absent from
  // INITIAL_CATEGORIES, so catMap has no entry — and therefore no
  // type — for them. The old `type !== 'income'` test sent EVERY
  // debt slice to the expense bucket, including income-type debt
  // flows (cat_debt_received / cat_debt_repayment), so the income
  // segments footed short of the period income total and the
  // expense segments exceeded it (113%). A category with a known
  // type still buckets by that type (unchanged behaviour); a
  // category with no entry buckets by its record's own type, which
  // is exactly how the period totals above are built, so the two
  // segment lists now foot to their denominators.
  const incomeSums = new Map<string, number>();
  const expenseSums = new Map<string, number>();
  for (const t of txs) {
    if (isTransferTransaction(t)) continue;
    if (isReconcileTransaction(t)) continue; // [v7.6.73] Reconcile lines are visible but never counted. A NON-reconcile record carrying a cat_reconcile split slice stays countable, including its reconcile slice (tx-level exclusion only).
    for (const slice of getSplitAttribution(t)) {
      const knownType = catMap.get(slice.categoryId)?.type;
      const isIncome = knownType ? knownType === 'income' : t.type === 'income';
      const sums = isIncome ? incomeSums : expenseSums;
      sums.set(slice.categoryId, (sums.get(slice.categoryId) || 0) + convertTxToMMK(t, slice.amount));
    }
  }
  const income = [...incomeSums.entries()].sort((a, b) => b[1] - a[1]);
  const expense = [...expenseSums.entries()].sort((a, b) => b[1] - a[1]);
  return { income, expense };
}

export const MlReportBlock: React.FC<MlReportBlockProps> = ({
  transactions,
  categories,
  lang,
  totalWalletBalance,
  convertTxToMMK,
}) => {
  const [reportPeriod, setReportPeriod] = useState<ReportPeriod>('month');
  const [reportStart, setReportStart] = useState(() =>
    getLocalDateString(new Date(new Date().getFullYear(), new Date().getMonth(), 1)),
  );
  const [reportEnd, setReportEnd] = useState(() => getLocalDateString(new Date()));
  const [showNetDetails, setShowNetDetails] = useState(false);
  const [netDetailMonth, setNetDetailMonth] = useState(() => {
    const n = new Date();
    return `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, '0')}`;
  });

  const bounds = useMemo(() => {
    const now = new Date();
    return statementPeriodBounds(PERIOD_TO_STATEMENT[reportPeriod], now, {
      start: reportStart,
      end: reportEnd,
    });
  }, [reportPeriod, reportStart, reportEnd]);

  const periodTransactions = useMemo(() => {
    if (!bounds.start && !bounds.end) return transactions;
    return transactions.filter(
      (t) => t.date && (!bounds.start || t.date >= bounds.start) && (!bounds.end || t.date <= bounds.end),
    );
  }, [transactions, bounds]);

  const catMap = useMemo(
    () => new Map<string, Category>(categories.map((c) => [c.id, c])),
    [categories],
  );

  const periodIncome = periodTransactions
    .filter((t) => t.type === 'income' && !isTransferTransaction(t) && !isReconcileTransaction(t)) // [v7.6.73] Reconcile lines are visible but never counted.
    .reduce((s, t) => s + convertTxToMMK(t), 0);
  const periodExpense = periodTransactions
    .filter((t) => t.type === 'expense' && !isTransferTransaction(t) && !isReconcileTransaction(t)) // [v7.6.73] Reconcile lines are visible but never counted.
    .reduce((s, t) => s + convertTxToMMK(t), 0);
  const periodNet = periodIncome - periodExpense;
  // Opening = closing − net: the balance before this period's flow.
  const openingBalance = totalWalletBalance - periodNet;

  const periodLabel =
    reportPeriod === 'month'
      ? lang === 'my'
        ? `${['ဇန်နဝါရီ', 'ဖေဖော်ဝါရီ', 'မတ်', 'ဧပြီ', 'မေ', 'ဇွန်', 'ဇူလိုင်', 'သြဂုတ်', 'စက်တင်ဘာ', 'အောက်တိုဘာ', 'နိုဝင်ဘာ', 'ဒီဇင်ဘာ'][new Date().getMonth()]} ${new Date().getFullYear()}`
        : `${['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][new Date().getMonth()]} ${new Date().getFullYear()}`
      : bounds.start && bounds.end
        ? `${bounds.start} – ${bounds.end}`
        : lang === 'my'
          ? 'အချိန်အားလုံး'
          : 'All time';

  // Category aggregates (split-aware per record, MMK).
  const categoryTotals = useMemo(() => {
    return computeMlCategoryTotals(periodTransactions, catMap, convertTxToMMK);
    // convertTxToMMK is the caller's stable converter; excluding it
    // from deps matches the other Analytics memos' pattern.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [periodTransactions, catMap]);

  const donutStyle = (entries: [string, number][], total: number): React.CSSProperties => {
    if (total <= 0 || entries.length === 0) return { background: '#e2e8f0' };
    let acc = 0;
    const stops: string[] = [];
    const shown = entries.slice(0, 4);
    for (const [id, amt] of shown) {
      const color = catMap.get(id)?.color || '#2563eb';
      const from = (acc / total) * 100;
      acc += amt;
      const to = (acc / total) * 100;
      stops.push(`${color} ${from}% ${to}%`);
    }
    if (acc < total) stops.push(`#e2e8f0 ${(acc / total) * 100}% 100%`);
    return { background: `conic-gradient(${stops.join(', ')})` };
  };

  const topLabel = (entries: [string, number][], total: number, count: number): string => {
    if (total <= 0) return '—';
    return entries
      .slice(0, count)
      .map(([id, amt]) => {
        // [v7.6.75 4-F2] Debt pseudo-categories have no entry in
        // `categories`, so the old catMap lookup fell back to the
        // raw id. getCategoryDisplayName carries their labels.
        const name = getCategoryDisplayName(id, categories, lang);
        return `${name} ${Math.round((amt / total) * 100)}%`;
      })
      .join(' · ');
  };

  // Net-details weekly buckets for the detail month (design:
  // 1-5 / 6-12 / 13-19 / 20-26 / 27-end).
  const detailBuckets = useMemo(() => {
    const [y, m] = netDetailMonth.split('-').map(Number);
    const daysInMonth = new Date(y, m, 0).getDate();
    const ranges: [number, number][] = [
      [1, 5],
      [6, 12],
      [13, 19],
      [20, 26],
      [27, daysInMonth],
    ];
    return ranges.map(([from, to]) => {
      const start = `${netDetailMonth}-${String(from).padStart(2, '0')}`;
      const end = `${netDetailMonth}-${String(to).padStart(2, '0')}`;
      let inc = 0;
      let exp = 0;
      for (const t of transactions) {
        if (!t.date || t.date < start || t.date > end || isTransferTransaction(t) || isReconcileTransaction(t)) continue; // [v7.6.73] Reconcile lines are visible but never counted.
        if (t.type === 'income') inc += convertTxToMMK(t);
        else if (t.type === 'expense') exp += convertTxToMMK(t);
      }
      // [v7.6.64 repair] Normalise -0 to 0: a bucket with no in/out
      // must show 0, not -0. (-0 === 0, so this only rewrites the
      // negative-zero representation.)
      const net = inc - exp;
      return { from, to, label: `${from} – ${to}`, inc, exp, net: net === 0 ? 0 : net };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [netDetailMonth, transactions]);

  const maxBucketAbs = Math.max(1, ...detailBuckets.map((b) => Math.abs(b.net)));
  const detailTotalNet = detailBuckets.reduce((s, b) => s + b.net, 0);
  const monthsMy = ['ဇန်နဝါရီ', 'ဖေဖော်ဝါရီ', 'မတ်', 'ဧပြီ', 'မေ', 'ဇွန်', 'ဇူလိုင်', 'သြဂုတ်', 'စက်တင်ဘာ', 'အောက်တိုဘာ', 'နိုဝင်ဘာ', 'ဒီဇင်ဘာ'];
  const monthsEn = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const detailMonthLabel = (() => {
    const [y, m] = netDetailMonth.split('-').map(Number);
    return lang === 'my' ? `${monthsMy[m - 1]} ${y}` : `${monthsEn[m - 1]} ${y}`;
  })();
  const shiftDetailMonth = (delta: number) => {
    const [y, m] = netDetailMonth.split('-').map(Number);
    const d = new Date(y, m - 1 + delta, 1);
    setNetDetailMonth(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
  };
  const currentMonthKey = (() => {
    const n = new Date();
    return `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, '0')}`;
  })();
  const prevMonthKey = (() => {
    const d = new Date(new Date().getFullYear(), new Date().getMonth() - 1, 1);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  })();
  const monthChipLabel = (key: string) => {
    const [y, m] = key.split('-').map(Number);
    return `${String(m).padStart(2, '0')}/${y}`;
  };

  const incomeShare =
    periodIncome + periodExpense > 0 ? (periodIncome / (periodIncome + periodExpense)) * 100 : 0;

  return (
    <div className="space-y-3">
      {/* Period chips */}
      <div className="flex flex-wrap gap-1.5">
        {(
          [
            ['today', lang === 'my' ? 'ဒီနေ့' : 'Today'],
            ['week', lang === 'my' ? 'ဒီအပတ်' : 'This week'],
            ['month', lang === 'my' ? 'ဒီလ' : 'This month'],
            ['quarter', lang === 'my' ? 'သုံးလပတ်' : 'Quarter'],
            ['year', lang === 'my' ? 'ဒီနှစ်' : 'This year'],
            ['all', lang === 'my' ? 'အားလုံး' : 'All'],
            ['custom', lang === 'my' ? 'စိတ်ကြိုက်' : 'Custom'],
          ] as const
        ).map(([value, label]) => (
          <button
            key={value}
            type="button"
            onClick={() => setReportPeriod(value)}
            className={`px-3 py-1.5 rounded-full border text-xs font-bold transition-colors cursor-pointer ${
              reportPeriod === value
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-white text-slate-500 border-slate-200 hover:text-slate-800'
            }`}
          >
            {label}
          </button>
        ))}
      </div>
      {reportPeriod === 'custom' && (
        <div className="flex items-center gap-2 text-xs font-bold text-slate-600">
          <input
            type="date"
            value={reportStart}
            onChange={(e) => {
              const v = e.target.value;
              setReportStart(v);
              if (v && reportEnd && v > reportEnd) setReportEnd(v);
            }}
            className="min-w-0 flex-1 min-h-[44px] border border-slate-200 rounded-lg px-2 focus:outline-none bg-white"
          />
          <span aria-hidden="true">→</span>
          <input
            type="date"
            value={reportEnd}
            onChange={(e) => {
              const v = e.target.value;
              setReportEnd(v);
              if (v && reportStart && v < reportStart) setReportStart(v);
            }}
            className="min-w-0 flex-1 min-h-[44px] border border-slate-200 rounded-lg px-2 focus:outline-none bg-white"
          />
        </div>
      )}

      {/* Balance / opening / ending */}
      <div className="bg-white rounded-2xl border border-slate-200 p-3.5">
        <div className="flex items-center justify-between">
          <span className="text-xs text-slate-500">{lang === 'my' ? 'လက်ကျန်' : 'Balance'}</span>
          <span className="text-xs text-slate-500">{periodLabel}</span>
        </div>
        <div className="text-xl font-extrabold text-slate-900" title={formatMMK(totalWalletBalance)}>
          {formatLakhs(totalWalletBalance, lang)}
        </div>
        <div className="flex items-center justify-between text-[13px] pt-1">
          <span className="text-slate-500">
            {reportPeriod === 'month'
              ? lang === 'my'
                ? 'လအစလက်ကျန်'
                : 'Opening balance'
              : lang === 'my'
                ? 'ကာလအစလက်ကျန်'
                : 'Opening balance'}
          </span>
          <span className="font-bold" title={formatMMK(openingBalance)}>{formatLakhs(openingBalance, lang)}</span>
        </div>
        <div className="flex items-center justify-between text-[13px]">
          <span className="text-slate-500">
            {reportPeriod === 'month'
              ? lang === 'my'
                ? 'လအဆုံးလက်ကျန်'
                : 'Closing balance'
              : lang === 'my'
                ? 'ကာလအဆုံးလက်ကျန်'
                : 'Closing balance'}
          </span>
          <span className="font-bold" title={formatMMK(totalWalletBalance)}>{formatLakhs(totalWalletBalance, lang)}</span>
        </div>
      </div>

      {/* Net income + bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-3.5">
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-sm text-slate-900">
            {lang === 'my' ? 'အသားတင် ဝင်ငွေ' : 'Net Income'}
          </h2>
          <button
            type="button"
            onClick={() => setShowNetDetails((v) => !v)}
            className="text-emerald-600 font-bold text-[13px] cursor-pointer"
          >
            {lang === 'my' ? 'အသေးစိတ် ကြည့်မည် ›' : 'View details ›'}
          </button>
        </div>
        <div
          className={`text-lg font-extrabold ${periodNet >= 0 ? 'text-emerald-700' : 'text-rose-600'}`}
          title={formatMMK(periodNet)}
        >
          {formatLakhs(periodNet, lang)}
        </div>
        <div className="flex items-center justify-between text-[13px] pt-1">
          <span className="text-slate-500">{lang === 'my' ? 'ဝင်ငွေ' : 'Income'}</span>
          <span className="font-bold text-blue-700" title={formatMMK(periodIncome)}>{formatLakhs(periodIncome, lang)}</span>
        </div>
        <div className="h-2 rounded-full overflow-hidden bg-rose-100 my-2">
          <div className="h-full bg-blue-600" style={{ width: `${incomeShare}%` }} />
        </div>
        <div className="flex items-center justify-between text-[13px]">
          <span className="text-slate-500">{lang === 'my' ? 'ထွက်ငွေ' : 'Expense'}</span>
          <span className="font-bold text-rose-600" title={formatMMK(periodExpense)}>{formatLakhs(periodExpense, lang)}</span>
        </div>
      </div>

      {/* Net details (weekly buckets) */}
      {showNetDetails && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setShowNetDetails(false)}
              className="text-base font-extrabold text-slate-900 cursor-pointer"
            >
              ‹ {lang === 'my' ? 'အသားတင် အသေးစိတ်' : 'Net Details'}
            </button>
            <span className="text-xs text-slate-500">{detailMonthLabel}</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                [prevMonthKey, monthChipLabel(prevMonthKey)],
                [currentMonthKey, monthChipLabel(currentMonthKey)],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setNetDetailMonth(key)}
                className={`px-3 py-1.5 rounded-full border text-xs font-bold cursor-pointer ${
                  netDetailMonth === key
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-500 border-slate-200'
                }`}
              >
                {label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => shiftDetailMonth(-1)}
              className="px-3 py-1.5 rounded-full border border-slate-200 bg-white text-xs font-bold text-slate-500 cursor-pointer"
            >
              {lang === 'my' ? 'ပြီးခဲ့တဲ့လ' : 'Last month'}
            </button>
            <button
              type="button"
              onClick={() => setNetDetailMonth(currentMonthKey)}
              className="px-3 py-1.5 rounded-full border border-slate-200 bg-white text-xs font-bold text-slate-500 cursor-pointer"
            >
              {lang === 'my' ? 'ဒီလ' : 'This month'}
            </button>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-3.5">
            <div className="text-xs text-slate-500">{lang === 'my' ? 'စုစုပေါင်း' : 'Total'}</div>
            <div
              className={`text-lg font-extrabold ${detailTotalNet >= 0 ? 'text-emerald-700' : 'text-rose-600'}`}
              title={formatMMK(detailTotalNet)}
            >
              {formatLakhs(detailTotalNet, lang)}
            </div>
            <div className="flex items-end gap-2.5 h-[110px] pt-2.5 border-b border-slate-200">
              {detailBuckets.map((b) => (
                <div key={b.label} className="flex-1 flex flex-col items-center gap-1">
                  <div
                    className="w-full rounded-t-md bg-rose-300"
                    style={{ height: `${Math.max(4, (Math.abs(b.net) / maxBucketAbs) * 80)}px` }}
                    title={formatMMK(b.net)}
                  />
                  <span className="text-[10px] text-slate-500">{b.label}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-3.5 divide-y divide-slate-100">
            {detailBuckets.map((b) => (
              <div key={b.label} className="flex items-center justify-between py-2.5 first:pt-0 last:pb-0">
                <span className="text-[13px] font-bold text-slate-900">{b.label}</span>
                <span className="text-right text-xs leading-relaxed">
                  <span className="text-blue-700 font-bold" title={formatMMK(b.inc)}>
                    +{formatLakhs(b.inc, lang)}
                  </span>
                  <br />
                  <span className="text-rose-600 font-bold" title={formatMMK(b.exp)}>
                    -{formatLakhs(b.exp, lang)}
                  </span>
                  <br />
                  <span className="font-extrabold text-slate-900" title={formatMMK(b.net)}>
                    {formatLakhs(b.net, lang)}
                  </span>
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Category report donuts */}
      <div className="bg-white rounded-2xl border border-slate-200 p-3.5">
        <h2 className="font-bold text-sm text-slate-900">
          {lang === 'my' ? 'အမျိုးအစား အစီရင်ခံစာ' : 'Category Report'}
        </h2>
        <div className="grid grid-cols-2 gap-2.5 mt-2.5">
          <div className="rounded-2xl border border-slate-200 p-3 text-left">
            <div className="text-[11px] text-slate-500">{lang === 'my' ? 'ဝင်ငွေ' : 'Income'}</div>
            <div className="font-extrabold text-slate-900" title={formatMMK(periodIncome)}>
              {formatLakhs(periodIncome, lang)}
            </div>
            <div className="w-[84px] h-[84px] rounded-full mx-auto my-2.5 relative" style={donutStyle(categoryTotals.income, periodIncome)}>
              <div className="absolute inset-[22px] bg-white rounded-full" />
            </div>
            <div className="text-xs font-bold text-center text-slate-700">
              {topLabel(categoryTotals.income, periodIncome, 1)}
            </div>
          </div>
          <div className="rounded-2xl border border-slate-200 p-3 text-left">
            <div className="text-[11px] text-slate-500">{lang === 'my' ? 'ထွက်ငွေ' : 'Expense'}</div>
            <div className="font-extrabold text-rose-600" title={formatMMK(periodExpense)}>
              {formatLakhs(periodExpense, lang)}
            </div>
            <div className="w-[84px] h-[84px] rounded-full mx-auto my-2.5 relative" style={donutStyle(categoryTotals.expense, periodExpense)}>
              <div className="absolute inset-[22px] bg-white rounded-full" />
            </div>
            <div className="text-xs font-bold text-center text-slate-700">
              {topLabel(categoryTotals.expense, periodExpense, 2)}
            </div>
          </div>
        </div>
      </div>

      {/* Most-used categories */}
      <div className="bg-white rounded-2xl border border-slate-200 p-3.5">
        <h2 className="font-bold text-sm text-slate-900">
          {lang === 'my' ? 'အသုံးအများဆုံး အမျိုးအစားများ' : 'Most-Used Categories'}
        </h2>
        {categoryTotals.expense.length === 0 ? (
          <p className="text-xs text-slate-400 py-3 text-center">
            {lang === 'my' ? 'မှတ်တမ်းမရှိသေး' : 'No records yet'}
          </p>
        ) : (
          <div className="divide-y divide-slate-100">
            {categoryTotals.expense.slice(0, 3).map(([id, amt]) => {
              const cat = catMap.get(id);
              return (
                <div key={id} className="flex items-center justify-between gap-2 py-2.5">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <CategoryTile
                      categoryId={cat?.id}
                      icon={cat?.icon}
                      color={cat?.color || '#6366F1'}
                      sizeClassName="w-9 h-9"
                      roundedClassName="rounded-full"
                      iconClassName="w-4 h-4"
                      extraClassName="text-white"
                    />
                    <span className="text-[13px] font-bold text-slate-900 truncate">
                      {/* [v7.6.75 4-F2] Debt pseudo-categories have no
                          entry in `categories` — getCategoryDisplayName
                          carries their labels instead of the raw id. */}
                      {getCategoryDisplayName(id, categories, lang)}
                    </span>
                  </div>
                  <span className="font-bold text-[13px] text-slate-900 shrink-0" title={formatMMK(amt)}>
                    {formatLakhs(amt, lang)}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
