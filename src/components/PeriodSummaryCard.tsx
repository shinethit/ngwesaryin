// [v7.6.95] Plain-language period summary (#1) — template-based,
// human-written MY/EN strings, no AI. Driven by the ONE Analytics
// period (the caller passes period-filtered figures); the
// "Safe to spend today" line comes from the SAME safeToSpend
// function as the affordability check (#3), never a duplicate
// computation. One rule-based next move at most, never a popup
// or nagging. TH/ZH render the English text (textOf fallback) —
// recorded residual, never machine-translated.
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
}

const T: Record<string, DictFields> = {
  title: { my: 'ဒီကာလ အကျဉ်းချုပ်', en: 'Period summary' },
  explanation: {
    my: 'ဒီစာသားတွေကို ရွေးထားတဲ့ ကာလရဲ့ မှတ်တမ်းတွေကနေပဲ တွက်ထားတာပါ — ယခင်ကာလနဲ့ နှိုင်းယှဉ်တာက အလျား တူညီတဲ့ ချက်ချင်း ပြီးခဲ့တဲ့ ကာလပါ။ နံပါတ်အသစ် ဖန်တီးထားခြင်း မရှိပါ။',
    en: 'These lines are computed only from the selected period’s records — the comparison is with the immediately previous period of the same length. No numbers are invented.',
  },
  empty: { my: 'ဒီကာလမှာ မှတ်တမ်း မရှိသေးပါ။', en: 'No records in this period yet.' },
  topPrefix: { my: 'အများဆုံး သုံးခဲ့တာ', en: 'Most spent on' },
  vsPrevMore: { my: 'ပြီးခဲ့တဲ့ ကာလထက်', en: 'more than the previous period' },
  vsPrevLess: { my: 'ပြီးခဲ့တဲ့ ကာလထက်', en: 'less than the previous period' },
  vsPrevSame: { my: 'ပြီးခဲ့တဲ့ ကာလအတိုင်း', en: 'same as the previous period' },
  noPrev: { my: 'ယခင်ကာလ နှိုင်းယှဉ်ချက် မရှိပါ။', en: 'No previous-period comparison.' },
  comparisonPrefix: { my: 'ထွက်ငွေ', en: 'Spending' },
  incomePrefix: { my: 'ဝင်ငွေ', en: 'Income' },
  prevWas: { my: 'ပြီးခဲ့တဲ့ ကာလမှာ', en: 'was' },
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
};

function pctText(pct: number): string {
  const rounded = Math.round(Math.abs(pct));
  return `${rounded}%`;
}

export const PeriodSummaryCard: React.FC<PeriodSummaryProps> = (props) => {
  const { lang } = props;
  const info = useHeadingInfo();
  const t = (key: string): string => textOf(T[key], lang);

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

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-3.5 space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-bold text-sm text-slate-900">{t('title')}</h3>
        <div className="flex items-center gap-1">
          <span className="text-xs font-bold text-slate-500">{props.periodLabel}</span>
          <HeadingInfoButton info={info} lang={lang} />
        </div>
      </div>
      {info.open && <p className="text-xs text-slate-500 leading-relaxed">{t('explanation')}</p>}

      {props.isEmpty ? (
        <p className="text-xs text-slate-500">{t('empty')}</p>
      ) : (
        <div className="space-y-1.5 text-xs text-slate-700 leading-relaxed">
          {props.topCategoryName && (
            <p>
              <span>{t('topPrefix')} </span>
              <b className="text-slate-900">{props.topCategoryName}</b>
              <span> — </span>
              <b className="text-slate-900" title={formatMMK(props.topCategoryAmount)}>
                {formatLakhs(props.topCategoryAmount, lang)}
              </b>
              {props.topCategoryChangePct !== null && props.topCategoryChangePct !== 0 && (
                <span>
                  {' '}
                  ({t(props.topCategoryChangePct > 0 ? 'vsPrevMore' : 'vsPrevLess')}{' '}
                  {pctText(props.topCategoryChangePct)})
                </span>
              )}
              {props.topCategoryChangePct === 0 && <span> ({t('vsPrevSame')})</span>}
            </p>
          )}
          <p>
            <span>{t('comparisonPrefix')} </span>
            <b className="text-slate-900" title={formatMMK(props.expense)}>
              {formatLakhs(props.expense, lang)}
            </b>
            {props.prevExpense !== null ? (
              <span>
                {' '}
                — {t('prevWas')} <b className="text-slate-900" title={formatMMK(props.prevExpense)}>{formatLakhs(props.prevExpense, lang)}</b>
              </span>
            ) : (
              <span> — {t('noPrev')}</span>
            )}
          </p>
          <p>
            <span>{t('incomePrefix')} </span>
            <b className="text-slate-900" title={formatMMK(props.income)}>
              {formatLakhs(props.income, lang)}
            </b>
            {props.prevIncome !== null && (
              <span>
                {' '}
                — {t('prevWas')} <b className="text-slate-900" title={formatMMK(props.prevIncome)}>{formatLakhs(props.prevIncome, lang)}</b>
              </span>
            )}
          </p>
          {props.largestAmount !== null && (
            <p>
              <span>{t('largestPrefix')} </span>
              <b className="text-slate-900" title={formatMMK(props.largestAmount)}>
                {formatLakhs(props.largestAmount, lang)}
              </b>
              {props.largestDate && <span> ({props.largestDate})</span>}
            </p>
          )}
          <p className="pt-1 border-t border-slate-100">
            <span className="font-bold text-slate-900">{t('nextMoveLabel')}: </span>
            {moveText ?? <span>{t('steady')}</span>}
          </p>
        </div>
      )}

      <div className="bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2.5 space-y-1">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-bold text-emerald-900">{t('safeTitle')}</span>
          <span className="text-sm font-black text-emerald-900" title={formatMMK(props.safeAmount)}>
            {formatLakhs(props.safeAmount, lang)}
          </span>
        </div>
        <p className="text-[11px] text-emerald-800 leading-relaxed">{t('safeBreakdown')}</p>
        <p className="text-[11px] text-emerald-800">
          {t('balanceLabel')} {formatLakhs(props.balance, lang)} − {t('requiredLabel')}{' '}
          {formatLakhs(props.required, lang)} − {t('commitmentsLabel')}{' '}
          {formatLakhs(props.commitments, lang)}
        </p>
      </div>
    </div>
  );
};
