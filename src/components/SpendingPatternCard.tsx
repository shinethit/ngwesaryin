// [v7.6.95] Spending patterns (#12) — two groupings inside the
// existing Analytics, no new page: (i) spend by time of day,
// (ii) recurring-amount creep. One-line observations, never
// charts alone; thresholds are stated in the footnote AND in
// code (periodInsights.ts). TH/ZH render English (textOf
// fallback) — recorded residual, never machine-translated.
import React from 'react';
import type { Lang } from '../utils/i18n';
import { textOf, type DictFields } from '../utils/i18nText';
import { formatLakhs, formatMMK } from '../utils/formatters';
import { HeadingInfoButton, useHeadingInfo } from './HeadingInfo';
import {
  CREEP_MIN_INCREASE_MMK,
  CREEP_PCT_THRESHOLD,
  LATE_NIGHT_SHARE_THRESHOLD,
  MIN_TIMED_RECORDS,
  type CreepGroup,
  type HourBucketId,
  type HourBucketResult,
} from '../utils/periodInsights';
import {
  LEAK_MAX_AVG_MMK,
  LEAK_MIN_COUNT,
  LEAK_WINDOW_DAYS,
  type SmallLeak,
} from '../utils/wiseflowBatch2';

export interface SpendingPatternCardProps {
  lang: Lang;
  hours: HourBucketResult;
  creep: CreepGroup[];
  creepCategoryNames: Record<string, string>;
  /** [v7.7.5] Frequent small expenses (optional: absent = hidden). */
  leaks?: SmallLeak[];
  leakCategoryNames?: Record<string, string>;
}

const T: Record<string, DictFields> = {
  title: { my: 'သုံးစွဲမှု ပုံစံများ', en: 'Spending patterns' },
  explanation: {
    my: 'အချိန်အလိုက် ခွဲတာက မှတ်တမ်း ရေးတဲ့ အချိန်ကိုပဲ သုံးပါတယ် — နောက်မှ ဖြည့်တဲ့ မှတ်တမ်းတွေ မပါပါ။ ဆိုင်အလိုက် တိုးလာတာက ဆိုင်အမည်တူ၊ ကဏ္ဍတူမှသာ နှိုင်းယှဉ်တာပါ။',
    en: 'The time-of-day split uses the time a record was written — later backdated records are left out. Creep compares the same shop name in the same category only.',
  },
  timeHeading: { my: 'နေ့အချိန်အလိုက်', en: 'By time of day' },
  lateNightName: { my: 'ညဉ့်နက်ပိုင်း (ည ၁၀ နာရီ – မနက် ၆ နာရီ)', en: 'Late night (10 PM – 6 AM)' },
  morningName: { my: 'မနက်ပိုင်း (၆ – ၁၂ နာရီ)', en: 'Morning (6 AM – 12 PM)' },
  afternoonName: { my: 'နေ့လည်ပိုင်း (၁၂ – ၆ နာရီ)', en: 'Afternoon (12 – 6 PM)' },
  eveningName: { my: 'ညနေပိုင်း (၆ – ၁၀ နာရီ)', en: 'Evening (6 – 10 PM)' },
  lateNightObservation: {
    my: 'ညဉ့်နက်ပိုင်း သုံးစွဲမှု များနေပါတယ် — အချိန်အလိုက် တွက်ထားတဲ့ သုံးစွဲမှုရဲ့ လေးပုံတစ်ပုံကျော်က ညဉ့်နက်ပိုင်းမှာ ဖြစ်နေပါတယ်။',
    en: 'Late-night spending stands out — more than a quarter of timed spending happened late at night.',
  },
  noTimedData: {
    my: 'အချိန်အလိုက် ခွဲရန် ဒေတာ လုံလောက်မှု မရှိသေးပါ — အချိန်အလိုက် မှတ်တမ်း ၃ ခု လိုအပ်ပါတယ်။',
    en: 'Not enough timed records yet to show a time-of-day pattern — 3 same-day records are needed.',
  },
  excludedNote: {
    my: 'နောက်မှ ဖြည့်တဲ့ မှတ်တမ်းတွေ အချိန်ခွဲမှာ မပါဝင်ပါ',
    en: 'Backdated records are left out of the time split',
  },
  recordsWord: { my: 'မှတ်တမ်း', en: 'records' },
  creepHeading: { my: 'တိုးလာတဲ့ သုံးစွဲမှု', en: 'Spending that crept up' },
  creepNone: {
    my: 'လွန်ခဲ့တဲ့ လနဲ့ နှိုင်းယှဉ်ရင် ၂၀% ကျော် တိုးလာတဲ့ ဆိုင် မတွေ့ပါ။',
    en: 'No shop rose more than 20% compared with last month.',
  },
  creepLineSuffix: { my: 'တိုးလာသည်', en: 'up' },
  leakHeading: { my: 'မကြာခဏ သုံးတဲ့ ပမာဏသေး', en: 'Frequent small spending' },
  leakNone: {
    my: 'လွန်ခဲ့တဲ့ ၃၀ ရက်မှာ ၄ ကြိမ်နဲ့အထက် ထပ်သုံးတဲ့ ပမာဏသေး မတွေ့ပါ။',
    en: 'No small expense repeated 4 or more times in the last 30 days.',
  },
  leakTimes: { my: 'ကြိမ်', en: 'times' },
  leakTotal: { my: 'စုစုပေါင်း', en: 'total' },
  thresholdsNote: {
    my: 'စည်းမျဉ်း — ညဉ့်နက်ပိုင်း ရှယ်ယာ ၂၅% ကျော် + မှတ်တမ်း ၃ ခု အနည်းဆုံး ရှိမှ သတိပေးချက် ပြပါတယ်။ ဆိုင်တိုးလာမှုက တစ်လကို ၂၀% + အနည်းဆုံး ၁၀,၀၀၀ ကျပ် တိုးမှ ပြပါတယ်။',
    en: 'Thresholds — the late-night note needs a 25% share and at least 3 timed records. Creep needs +20% in a month and at least 10,000 MMK more.',
  },
};

const BUCKET_NAMES: Record<HourBucketId, string> = {
  'late-night': 'lateNightName',
  morning: 'morningName',
  afternoon: 'afternoonName',
  evening: 'eveningName',
};

export const SpendingPatternCard: React.FC<SpendingPatternCardProps> = ({
  lang,
  hours,
  creep,
  creepCategoryNames,
  leaks,
  leakCategoryNames,
}) => {
  const info = useHeadingInfo();
  const t = (key: string): string => textOf(T[key], lang);

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-3.5 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-bold text-sm text-slate-900">{t('title')}</h3>
        <HeadingInfoButton info={info} lang={lang} />
      </div>
      {info.open && <p className="text-xs text-slate-500 leading-relaxed">{t('explanation')}</p>}

      <div className="space-y-2">
        <h4 className="text-xs font-bold text-slate-700">{t('timeHeading')}</h4>
        {hours.timedCount < MIN_TIMED_RECORDS ? (
          <p className="text-xs text-slate-500 leading-relaxed">{t('noTimedData')}</p>
        ) : (
          <>
            {hours.buckets.map((bucket) => {
              const share = hours.timedTotal > 0 ? bucket.amount / hours.timedTotal : 0;
              return (
                <div key={bucket.id} className="space-y-0.5">
                  <div className="flex items-center justify-between text-xs text-slate-600">
                    <span>{t(BUCKET_NAMES[bucket.id])}</span>
                    <span className="font-bold text-slate-800" title={formatMMK(bucket.amount)}>
                      {formatLakhs(bucket.amount, lang)} ({Math.round(share * 100)}%)
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-violet-500"
                      style={{ width: `${Math.round(share * 100)}%` }}
                    />
                  </div>
                </div>
              );
            })}
            {hours.lateNightCluster && (
              <p className="text-xs text-slate-700 leading-relaxed pt-1">{t('lateNightObservation')}</p>
            )}
          </>
        )}
        <p className="text-[11px] text-slate-400">
          {hours.timedCount} {t('recordsWord')} · {t('excludedNote')} ({hours.excludedCount})
        </p>
      </div>

      <div className="space-y-1.5 pt-2 border-t border-slate-100">
        <h4 className="text-xs font-bold text-slate-700">{t('creepHeading')}</h4>
        {creep.length === 0 ? (
          <p className="text-xs text-slate-500 leading-relaxed">{t('creepNone')}</p>
        ) : (
          creep.map((group) => (
            <p key={`${group.shopName}\u0000${group.categoryId}`} className="text-xs text-slate-700 leading-relaxed">
              <b className="text-slate-900">{group.shopName}</b>
              <span> ({creepCategoryNames[group.categoryId] ?? group.categoryId}) — </span>
              <b className="text-slate-900" title={formatMMK(group.curAmount)}>
                {formatLakhs(group.curAmount, lang)}
              </b>
              <span> ({t('creepLineSuffix')} {Math.round(group.pct)}%, +</span>
              <span title={formatMMK(group.increase)}>{formatLakhs(group.increase, lang)}</span>
              <span>)</span>
            </p>
          ))
        )}
      </div>

      {leaks !== undefined && (
        <div className="space-y-1.5 pt-2 border-t border-slate-100">
          <h4 className="text-xs font-bold text-slate-700">{t('leakHeading')}</h4>
          {leaks.length === 0 ? (
            <p className="text-xs text-slate-500 leading-relaxed">{t('leakNone')}</p>
          ) : (
            leaks.map((leak) => (
              <p key={`${leak.label}\u0000${leak.categoryId}`} className="text-xs text-slate-700 leading-relaxed">
                <b className="text-slate-900">{leak.label}</b>
                <span> ({leakCategoryNames?.[leak.categoryId] ?? leak.categoryId}) — </span>
                <span>{leak.count} {t('leakTimes')}, {t('leakTotal')} </span>
                <b className="text-slate-900" title={formatMMK(leak.total)}>
                  {formatLakhs(leak.total, lang)}
                </b>
              </p>
            ))
          )}
          <p className="text-[11px] text-slate-400">
            ({LEAK_WINDOW_DAYS} / {LEAK_MIN_COUNT} / {formatMMK(LEAK_MAX_AVG_MMK)})
          </p>
        </div>
      )}

      <p className="text-[11px] text-slate-400 leading-relaxed">
        {t('thresholdsNote')}
        {' '}
        <span>
          ({Math.round(LATE_NIGHT_SHARE_THRESHOLD * 100)}% / {MIN_TIMED_RECORDS} / {CREEP_PCT_THRESHOLD}% / {formatMMK(CREEP_MIN_INCREASE_MMK)})
        </span>
      </p>
    </div>
  );
};
