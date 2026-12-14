// [v7.7.5] WiseFlow batch 2 cards — habit layer + emergency-fund
// estimator/what-if. Calm wording only, no notifications, no
// advice claims: assumptions are stated inside each card.
// MY+EN via textOf dicts; TH/ZH render English (fallback).
import React, { useMemo, useState } from 'react';
import type { Transaction } from '../types';
import type { Lang } from '../utils/i18n';
import { textOf, type DictFields } from '../utils/i18nText';
import { formatLakhs, formatMMK } from '../utils/formatters';
import { HeadingInfoButton, useHeadingInfo } from './HeadingInfo';
import {
  EMERGENCY_LOOKBACK_MONTHS,
  emergencyEstimate,
  habitStats,
} from '../utils/wiseflowBatch2';

const T: Record<string, DictFields> = {
  habitTitle: { my: 'မှတ်တမ်းတင်တဲ့ အလေ့အထ', en: 'Recording habit' },
  habitInfo: {
    my: 'မှတ်တမ်း ရေးထားတဲ့ ရက်တွေကိုပဲ ရေတွက်ပါတယ်။ တစ်ရက် လွတ်သွားရင်လည်း အပြစ်တင်စရာ မဟုတ်ပါ — နောက်တစ်ကြိမ် မှတ်လိုက်တာနဲ့ ဆက်သွားပါတယ်။',
    en: 'Only days with a record are counted. Missing a day is not a failure — the next record simply continues it.',
  },
  habitToday: { my: 'ဒီနေ့ မှတ်ထားပြီးပါပြီ — ကောင်းပါတယ်။', en: 'Recorded today — nicely done.' },
  habitNotToday: { my: 'ဒီနေ့ မမှတ်ရသေးပါ — အဆင်ပြေတဲ့ အချိန်မှာ မှတ်လိုက်ပါ။', en: 'Nothing recorded today yet — add one whenever it suits you.' },
  last7: { my: 'လွန်ခဲ့တဲ့ ၇ ရက်', en: 'Last 7 days' },
  last28: { my: 'လွန်ခဲ့တဲ့ ၂၈ ရက်', en: 'Last 28 days' },
  streak: { my: 'ဆက်တိုက် မှတ်ထားတဲ့ ရက်', en: 'Days in a row' },
  daysWord: { my: 'ရက်', en: 'days' },
  fundTitle: { my: 'အရေးပေါ် ရန်ပုံငွေ ခန့်မှန်းချက်', en: 'Emergency fund estimate' },
  fundInfo: {
    my: 'ပြီးခဲ့တဲ့ ပြည့်စုံတဲ့ လတွေရဲ့ ပျမ်းမျှ ထွက်ငွေကိုပဲ သုံးပြီး ခန့်မှန်းတာပါ။ ဒါက ကိုယ့်မှတ်တမ်းပေါ် အခြေခံတဲ့ တွက်ချက်မှုသာ ဖြစ်ပြီး ငွေကြေး အကြံပေးချက် မဟုတ်ပါ။',
    en: 'Estimated only from your average spending in recent complete months. This is arithmetic on your own records, not financial advice.',
  },
  fundNoHistory: {
    my: 'ခန့်မှန်းရန် ပြီးခဲ့တဲ့ လအပြည့် မှတ်တမ်း လိုအပ်ပါတယ် — မှတ်တမ်း စုလာတာနဲ့ ဒီနေရာမှာ ပေါ်လာပါမယ်။',
    en: 'A complete past month of records is needed for an estimate — it will appear here as records build up.',
  },
  avgMonthly: { my: 'တစ်လ ပျမ်းမျှ ထွက်ငွေ', en: 'Average monthly spending' },
  monthsUsedSuffix: { my: 'လ အပေါ် အခြေခံ', en: 'months used' },
  targetMonths: { my: 'ပစ်မှတ် လ အရေအတွက်', en: 'Target months' },
  target: { my: 'ပစ်မှတ် ပမာဏ', en: 'Target amount' },
  savedNow: { my: 'စုငွေအိုးများတွင် ရှိပြီး', en: 'Already in savings pots' },
  gap: { my: 'ကျန်သေးတဲ့ ပမာဏ', en: 'Still to save' },
  met: { my: 'ပစ်မှတ်ကို ရောက်နေပါပြီ — ကောင်းပါတယ်။', en: 'Target already reached — nicely done.' },
  monthlySave: { my: 'တစ်လ စုမယ့် ပမာဏ (စမ်းကြည့်ရန်)', en: 'Save per month (try it)' },
  monthsToTarget: { my: 'ဒီအတိုင်းဆို ရောက်မယ့် ကြာချိန်', en: 'At this pace, time to target' },
  monthsWord: { my: 'လ', en: 'months' },
  assumptions: {
    my: 'ယူဆချက် — ပြီးခဲ့တဲ့ လအပြည့် အများဆုံး ၆ လရဲ့ ပျမ်းမျှ ထွက်ငွေ × ရွေးထားတဲ့ လ။ လွှဲငွေနဲ့ စာရင်းညှိချက် မပါပါ။',
    en: 'Assumption — average spending over up to the last 6 complete months, times the months you choose. Transfers and reconcile lines are excluded.',
  },
};

export const HabitCard: React.FC<{
  lang: Lang;
  transactions: Transaction[];
  today: string;
}> = ({ lang, transactions, today }) => {
  const info = useHeadingInfo();
  const t = (key: string): string => textOf(T[key], lang);
  const stats = useMemo(() => habitStats(transactions, today), [transactions, today]);
  const cells: Array<[string, number, number]> = [
    [t('last7'), stats.loggedDays7, 7],
    [t('last28'), stats.loggedDays28, 28],
    [t('streak'), stats.currentStreak, 0],
  ];
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-3.5 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-bold text-sm text-slate-900">{t('habitTitle')}</h3>
        <HeadingInfoButton info={info} lang={lang} />
      </div>
      {info.open && <p className="text-xs text-slate-500 leading-relaxed">{t('habitInfo')}</p>}
      <div className="grid grid-cols-3 gap-2">
        {cells.map(([label, value, denom]) => (
          <div key={label} className="rounded-xl bg-slate-50 border border-slate-100 px-2 py-2 text-center min-w-0">
            <div className="font-black text-base text-slate-900">
              {value}
              {denom > 0 && <span className="text-xs font-bold text-slate-400">/{denom}</span>}
            </div>
            <div className="text-[11px] text-slate-500 leading-snug">{label}</div>
          </div>
        ))}
      </div>
      <p className="text-xs text-slate-700 leading-relaxed">
        {stats.loggedToday ? t('habitToday') : t('habitNotToday')}
      </p>
    </div>
  );
};

export const EmergencyFundCard: React.FC<{
  lang: Lang;
  transactions: Transaction[];
  convertTxToMMK: (t: Transaction, amount?: number) => number;
  today: string;
  currentSaved: number;
}> = ({ lang, transactions, convertTxToMMK, today, currentSaved }) => {
  const info = useHeadingInfo();
  const t = (key: string): string => textOf(T[key], lang);
  const [months, setMonths] = useState(3);
  const [monthlySave, setMonthlySave] = useState(50000);
  const est = useMemo(
    () =>
      emergencyEstimate({
        transactions,
        convertTxToMMK,
        today,
        months,
        monthlySave,
        currentSaved,
      }),
    [transactions, convertTxToMMK, today, months, monthlySave, currentSaved],
  );
  const money = (v: number) => (
    <span title={formatMMK(v)}>{formatLakhs(v, lang)}</span>
  );
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-3.5 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-bold text-sm text-slate-900">{t('fundTitle')}</h3>
        <HeadingInfoButton info={info} lang={lang} />
      </div>
      {info.open && <p className="text-xs text-slate-500 leading-relaxed">{t('fundInfo')}</p>}
      {est.monthsUsed === 0 ? (
        <p className="text-xs text-slate-500 leading-relaxed">{t('fundNoHistory')}</p>
      ) : (
        <>
          <p className="text-xs text-slate-600 leading-relaxed">
            {t('avgMonthly')}: <b className="text-slate-900">{money(est.avgMonthlyExpense)}</b>
            {' '}({est.monthsUsed} {t('monthsUsedSuffix')})
          </p>
          <label className="block text-xs font-bold text-slate-700">
            {t('targetMonths')}: {months} {t('monthsWord')}
            <input
              type="range"
              min={1}
              max={6}
              step={1}
              value={months}
              onChange={(e) => setMonths(Number(e.target.value))}
              className="w-full min-h-[44px] accent-violet-600"
              aria-label={t('targetMonths')}
            />
          </label>
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl bg-slate-50 border border-slate-100 px-2 py-2 min-w-0">
              <div className="font-black text-sm text-slate-900 truncate">{money(est.target)}</div>
              <div className="text-[11px] text-slate-500 leading-snug">{t('target')}</div>
            </div>
            <div className="rounded-xl bg-slate-50 border border-slate-100 px-2 py-2 min-w-0">
              <div className="font-black text-sm text-slate-900 truncate">{money(est.currentSaved)}</div>
              <div className="text-[11px] text-slate-500 leading-snug">{t('savedNow')}</div>
            </div>
            <div className="rounded-xl bg-slate-50 border border-slate-100 px-2 py-2 min-w-0">
              <div className="font-black text-sm text-slate-900 truncate">{money(est.gap)}</div>
              <div className="text-[11px] text-slate-500 leading-snug">{t('gap')}</div>
            </div>
          </div>
          {est.gap === 0 ? (
            <p className="text-xs text-slate-700 leading-relaxed">{t('met')}</p>
          ) : (
            <>
              <label className="block text-xs font-bold text-slate-700">
                {t('monthlySave')}: {formatMMK(monthlySave)}
                <input
                  type="range"
                  min={10000}
                  max={500000}
                  step={10000}
                  value={monthlySave}
                  onChange={(e) => setMonthlySave(Number(e.target.value))}
                  className="w-full min-h-[44px] accent-violet-600"
                  aria-label={t('monthlySave')}
                />
              </label>
              {est.monthsToTarget !== null && (
                <p className="text-xs text-slate-700 leading-relaxed">
                  {t('monthsToTarget')}: <b className="text-slate-900">{est.monthsToTarget} {t('monthsWord')}</b>
                </p>
              )}
            </>
          )}
          <p className="text-[11px] text-slate-400 leading-relaxed">
            {t('assumptions')} ({EMERGENCY_LOOKBACK_MONTHS})
          </p>
        </>
      )}
    </div>
  );
};
