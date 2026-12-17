// [v7.6.95] Plain-language period summary (#1) — template-based,
// human-written MY/EN strings, no AI. Driven by the ONE Analytics
// period (the caller passes period-filtered figures); the
// "Safe to spend today" line comes from the SAME safeToSpend
// function as the affordability check (#3), never a duplicate
// computation. One rule-based next move at most, never a popup
// or nagging. TH/ZH render the English text (textOf fallback) —
// recorded residual, never machine-translated.
//
// [v7.7.38] Redesigned presentation (user order 2026-12-17: the
// sentence list was unattractive though the feature is good).
// Pattern from period-comparison research (Monarch summary card,
// Copilot glance tiles, Money Lover opening/net rows): a KPI
// strip (income / expense / net, each with a neutral delta pill
// vs the previous period) + paired current-vs-previous micro
// bars + at most two one-line insights. Redrawn in this app's
// identity, nothing copied; no donut/trend/table (those already
// exist below on the Report), no score or verdict, delta colour
// never implies good/bad (arrow + % only, red reserved for a
// negative net / over-budget safe-to-spend).
import React from 'react';
import type { Lang } from '../utils/i18n';
import { textOf, type DictFields } from '../utils/i18nText';
import { formatLakhs, formatMMK } from '../utils/formatters';
import { HeadingInfoButton, useHeadingInfo } from './HeadingInfo';
import type { NextMove } from '../utils/periodInsights';

export interface PeriodSummaryProps {
  lang: Lang;
  periodLabel: string;
  isEmpty: boolean;
  income: number;
  expense: number;
  prevIncome: number | null;
  prevExpense: number | null;
  topCategoryName: string | null;
  topCategoryAmount: number;
  topCategoryChangePct: number | null;
  largestAmount: number | null;
  largestDate: string | null;
  nextMove: NextMove | null;
  balance: number;
  required: number;
  commitments: number;
  safeAmount: number;
  /** [v7.7.38] Overshoot when safeAmount is clamped to 0. */
  safeShortfall?: number;
}

const T: Record<string, DictFields> = {
  title: { my: 'ဒီကာလ အကျဉ်းချုပ်', en: 'Period summary' },
  explanation: {
    my: 'ဒီကိန်းဂဏန်းတွေကို ရွေးထားတဲ့ ကာလရဲ့ မှတ်တမ်းတွေကနေပဲ တွက်ထားတာပါ — ယခင်ကာလဆိုတာ အလျား တူညီတဲ့ ချက်ချင်း ပြီးခဲ့တဲ့ ကာလပါ။ ကာလ မပြီးသေးရင် ယခင်ကာလ အပြည့်နဲ့ နှိုင်းထားတာ ဖြစ်လို့ ရာခိုင်နှုန်းကို သတိထားဖတ်ပါ။ နံပါတ်အသစ် ဖန်တီးထားခြင်း မရှိပါ။',
    en: 'These figures are computed only from the selected period’s records — the previous period is the immediately preceding one of the same length. While this period is still running, the comparison is against the full previous period, so read the percentages with that in mind. No numbers are invented.',
  },
  empty: { my: 'ဒီကာလမှာ မှတ်တမ်း မရှိသေးပါ။', en: 'No records in this period yet.' },
  incomeLabel: { my: 'ဝင်ငွေ', en: 'Income' },
  expenseLabel: { my: 'ထွက်ငွေ', en: 'Expense' },
  netLabel: { my: 'ကျန်ငွေ', en: 'Net' },
  vsPrev: { my: 'ယခင်ကာလနှင့်', en: 'vs previous' },
  sameAsPrev: { my: 'ယခင်အတိုင်း', en: 'same' },
  noPrev: { my: 'ယခင်ကာလ မရှိ', en: 'no previous' },
  thisPeriod: { my: 'ဒီကာလ', en: 'This period' },
  prevPeriod: { my: 'ယခင်', en: 'Previous' },
  topPrefix: { my: 'အများဆုံး သုံးခဲ့တာ', en: 'Most spent on' },
  largestPrefix: { my: 'အကြီးဆုံး တစ်ကြိမ်သုံး', en: 'Largest single expense' },
  nextMoveLabel: { my: 'နောက်တစ်လှမ်း', en: 'One next move' },
  steady: {
    my: 'အခြေအနေ တည်ငြိမ်ပါတယ် — အထူးလုပ်စရာ မရှိပါ။',
    en: 'Things look steady — nothing in particular to do.',
  },
  moveReviewBudget: { my: 'ဘတ်ဂျက်ကို ပြန်ကြည့်ပါ', en: 'Take another look at the budget' },
  moveReviewShop: { my: 'ဒီဆိုင်မှာ သုံးတာ ပြန်ကြည့်ပါ', en: 'Review spending at this shop' },
  moveLateNight: {
    my: 'ညဉ့်နက်ပိုင်း သုံးစွဲမှုကို ပြန်ကြည့်ပါ',
    en: 'Take a look at late-night spending',
  },
  moveCreateBudget: {
    my: 'ဘတ်ဂျက်တစ်ခု စသတ်မှတ်ကြည့်ပါ',
    en: 'Try setting up one budget',
  },
  moveToPot: { my: 'ကျန်ငွေကို စုငွေအိုးထဲ ရွှေ့ပါ', en: 'Move the leftover into a savings pot' },
  safeTitle: { my: 'ဒီနေ့ သုံးလို့ရတာ', en: 'Safe to spend today' },
  safeBreakdown: {
    my: 'လက်ကျန်ငွေ နှုတ် ပေးရန်ရှိတဲ့ အကြွေး နှုတ် ဘတ်ဂျက် ကျန်ကတိကဝတ်များ',
    en: 'Wallet balance minus debts due this cycle minus remaining budget commitments',
  },
  balanceLabel: { my: 'လက်ကျန်', en: 'Balance' },
  requiredLabel: { my: 'ပေးရန်ရှိ', en: 'Due this cycle' },
  commitmentsLabel: { my: 'ဘတ်ဂျက် ကတိကဝတ်', en: 'Budget commitments' },
  overBudget: {
    my: 'ဘတ်ဂျက် ကျော်လွန်နေပါပြီ — ထပ်သုံးလို့ မရပါ',
    en: 'Over budget — nothing left to spend safely',
  },
  shortfallLabel: { my: 'လိုငွေ', en: 'Shortfall' },
};

/** Delta % vs previous; null when no honest % exists (prev 0/absent). */
function deltaPct(current: number, prev: number | null): number | null {
  if (prev === null || prev === 0) return null;
  return ((current - prev) / Math.abs(prev)) * 100;
}

export const PeriodSummaryCard: React.FC<PeriodSummaryProps> = (props) => {
  const { lang } = props;
  const info = useHeadingInfo();
  const t = (key: string): string => textOf(T[key], lang);
  const safeShortfall = props.safeShortfall ?? 0;
  const overBudget = safeShortfall > 0;
  const net = props.income - props.expense;
  const prevNet =
    props.prevIncome !== null && props.prevExpense !== null
      ? props.prevIncome - props.prevExpense
      : null;

  const moveText =
    props.nextMove === null
      ? null
      : props.nextMove.kind === 'review-budget'
        ? `${t('moveReviewBudget')}${props.nextMove.name ? ` — ${props.nextMove.name}` : ''}`
        : props.nextMove.kind === 'review-shop'
          ? `${t('moveReviewShop')}${props.nextMove.name ? ` — ${props.nextMove.name}` : ''}`
          : props.nextMove.kind === 'late-night'
            ? t('moveLateNight')
            : props.nextMove.kind === 'create-budget'
              ? t('moveCreateBudget')
              : `${t('moveToPot')}${props.nextMove.name ? ` — ${props.nextMove.name}` : ''}`;

  const tiles = [
    { key: 'income', label: t('incomeLabel'), value: props.income, prev: props.prevIncome, amountClass: 'text-emerald-700' },
    { key: 'expense', label: t('expenseLabel'), value: props.expense, prev: props.prevExpense, amountClass: 'text-rose-700' },
    {
      key: 'net',
      label: t('netLabel'),
      value: net,
      prev: prevNet,
      amountClass: net < 0 ? 'text-rose-700' : 'text-slate-900',
    },
  ];

  const barRows = [
    { key: 'income', label: t('incomeLabel'), current: props.income, prev: props.prevIncome, barClass: 'bg-emerald-500' },
    { key: 'expense', label: t('expenseLabel'), current: props.expense, prev: props.prevExpense, barClass: 'bg-rose-500' },
  ];

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-3.5 space-y-2.5" data-period-summary="true">
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-bold text-sm text-slate-900 truncate">{t('title')}</h3>
        <div className="flex items-center gap-1 shrink-0">
          <span className="text-xs font-bold text-slate-500 truncate">{props.periodLabel}</span>
          <HeadingInfoButton info={info} lang={lang} />
        </div>
      </div>
      {info.open && <p className="text-xs text-slate-500 leading-relaxed">{t('explanation')}</p>}

      {props.isEmpty ? (
        <p className="text-xs text-slate-500">{t('empty')}</p>
      ) : (
        <>
          {/* KPI strip: income / expense / net + neutral delta pill */}
          <div className="grid grid-cols-3 divide-x divide-slate-100" data-period-kpi="true">
            {tiles.map((tile) => {
              const pct = deltaPct(tile.value, tile.prev);
              return (
                <div key={tile.key} className="px-2 first:pl-0 last:pr-0 min-w-0">
                  <div className="text-[11px] font-bold text-slate-500 truncate">{tile.label}</div>
                  <div
                    className={`text-[15px] font-black tabular-nums truncate ${tile.amountClass}`}
                    title={formatMMK(tile.value)}
                  >
                    {formatLakhs(tile.value, lang)}
                  </div>
                  <div className="text-[10px] font-bold text-slate-400 truncate" title={tile.prev !== null ? formatMMK(tile.prev) : undefined}>
                    {tile.prev === null
                      ? t('noPrev')
                      : pct === null
                        ? `${t('prevPeriod')} ${formatLakhs(tile.prev, lang)}`
                        : Math.round(pct) === 0
                          ? `— ${t('sameAsPrev')}`
                          : `${pct > 0 ? '▲' : '▼'} ${Math.abs(Math.round(pct))}% ${t('vsPrev')}`}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Paired micro-bars: current (solid) vs previous (pale),
              shared scale within each row. */}
          {(props.prevIncome !== null || props.prevExpense !== null) && (
            <div className="space-y-1.5" data-period-bars="true">
              {barRows.map((row) => {
                const scale = Math.max(row.current, row.prev ?? 0, 1);
                return (
                  <div key={row.key} className="flex items-center gap-2">
                    <span className="w-12 shrink-0 text-[10px] font-bold text-slate-500 truncate">{row.label}</span>
                    <div className="flex-1 min-w-0 space-y-0.5">
                      <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                        <div className={`h-full rounded-full ${row.barClass}`} style={{ width: `${Math.min(100, (row.current / scale) * 100)}%` }} />
                      </div>
                      <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                        <div className="h-full rounded-full bg-slate-300" style={{ width: `${Math.min(100, ((row.prev ?? 0) / scale) * 100)}%` }} />
                      </div>
                    </div>
                  </div>
                );
              })}
              <div className="flex items-center gap-3 pl-14 text-[10px] font-semibold text-slate-400">
                <span className="inline-flex items-center gap-1">
                  <span className="inline-block w-2.5 h-1.5 rounded-full bg-slate-500" /> {t('thisPeriod')}
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="inline-block w-2.5 h-1.5 rounded-full bg-slate-300" /> {t('prevPeriod')}
                </span>
              </div>
            </div>
          )}

          <div className="space-y-1 text-xs text-slate-700">
            {props.topCategoryName && (
              <p className="truncate">
                <span>{t('topPrefix')} </span>
                <b className="text-slate-900">{props.topCategoryName}</b>
                <span> — </span>
                <b className="text-slate-900" title={formatMMK(props.topCategoryAmount)}>
                  {formatLakhs(props.topCategoryAmount, lang)}
                </b>
                {props.topCategoryChangePct !== null && Math.round(props.topCategoryChangePct) !== 0 && (
                  <span>
                    {' '}
                    ({props.topCategoryChangePct > 0 ? '▲' : '▼'}{' '}
                    {Math.abs(Math.round(props.topCategoryChangePct))}% {t('vsPrev')})
                  </span>
                )}
              </p>
            )}
            {props.largestAmount !== null && (
              <p className="truncate">
                <span>{t('largestPrefix')} </span>
                <b className="text-slate-900" title={formatMMK(props.largestAmount)}>
                  {formatLakhs(props.largestAmount, lang)}
                </b>
                {props.largestDate && <span> ({props.largestDate})</span>}
              </p>
            )}
            <p className="pt-1 border-t border-slate-100 truncate">
              <span className="font-bold text-slate-900">{t('nextMoveLabel')}: </span>
              {moveText ?? <span>{t('steady')}</span>}
            </p>
          </div>
        </>
      )}

      <div
        className={`border rounded-xl px-3 py-2.5 space-y-1 ${overBudget ? 'bg-rose-50 border-rose-200' : 'bg-emerald-50 border-emerald-200'}`}
        data-safe-to-spend-box={overBudget ? 'over-budget' : 'ok'}
      >
        <div className="flex items-center justify-between gap-2">
          <span className={`text-xs font-bold truncate ${overBudget ? 'text-rose-900' : 'text-emerald-900'}`}>{t('safeTitle')}</span>
          <span
            className={`text-sm font-black shrink-0 ${overBudget ? 'text-rose-700' : 'text-emerald-900'}`}
            title={formatMMK(props.safeAmount)}
            data-safe-to-spend-amount="true"
          >
            {formatLakhs(Math.max(0, props.safeAmount), lang)}
          </span>
        </div>
        {overBudget && (
          <p className="text-[11px] font-bold text-rose-700" data-safe-over-budget="true">
            {t('overBudget')} · {t('shortfallLabel')}{' '}
            <span title={formatMMK(safeShortfall)}>{formatLakhs(safeShortfall, lang)}</span>
          </p>
        )}
        <p className={`text-[11px] leading-relaxed ${overBudget ? 'text-rose-800' : 'text-emerald-800'}`}>{t('safeBreakdown')}</p>
        <p className={`text-[11px] ${overBudget ? 'text-rose-800' : 'text-emerald-800'}`}>
          {t('balanceLabel')} {formatLakhs(props.balance, lang)} − {t('requiredLabel')}{' '}
          {formatLakhs(props.required, lang)} − {t('commitmentsLabel')}{' '}
          {formatLakhs(props.commitments, lang)}
        </p>
      </div>
    </div>
  );
};
