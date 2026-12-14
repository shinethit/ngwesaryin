// [v7.6.95] Resilience Score (#4) — five visible pillars, each
// computed transparently from data already held. Tap a pillar to
// see why: the exact inputs and the formula. A pillar with no
// data shows its no-data state and is EXCLUDED from the average,
// with the exclusion visible. Framed as resilience, never
// red-shame. TH/ZH render English (textOf fallback) — recorded
// residual, never machine-translated.
import React, { useState } from 'react';
import type { Lang } from '../utils/i18n';
import { textOf, type DictFields } from '../utils/i18nText';
import { formatMMK } from '../utils/formatters';
import { HeadingInfoButton, useHeadingInfo } from './HeadingInfo';
import type { ResiliencePillar, ResiliencePillarId } from '../utils/resilienceScore';

export interface ResilienceScoreCardProps {
  lang: Lang;
  score: number | null;
  pillars: ResiliencePillar[];
  /** Comma list of the four essentials category names, for the
   *  disclosure in the buffer pillar's "why" panel. */
  essentialsNames: string;
}

const T: Record<string, DictFields> = {
  title: { my: 'ခံနိုင်ရည်အဆင့်', en: 'Resilience Score' },
  explanation: {
    my: 'တိုင်တိုင်းကို ဒေတာအပေါ် တိုက်ရိုက်တွက်ထားပြီး၊ ပျမ်းမျှမှာ ဒေတာရှိတဲ့ တိုင်တွေကိုသာ ပါဝင်ပါတယ်။ ဒေတာမရှိတဲ့ တိုင်ကို ဖယ်ထားပြီး အကြောင်းရင်းကို ပြထားပါတယ်။',
    en: 'Every pillar is computed directly from your data, and the average counts only pillars that have data. A pillar without data is left out, with the reason shown.',
  },
  noScore: {
    my: 'တွက်ချက်ရန် ဒေတာ လုံလောက်မှု မရှိသေးပါ — မှတ်တမ်း ထည့်ပြီးမှ အဆင့် ပေါ်ပါမည်။',
    en: 'Not enough data to compute a score yet — add records and it will appear.',
  },
  of100: { my: '၁၀၀ တွင်', en: 'out of 100' },
  noData: { my: 'ဒေတာ မရှိပါ', en: 'No data' },
  excludedNote: {
    my: 'ပျမ်းမျှတွက်ရာမှာ မပါဝင်ပါ',
    en: 'Excluded from the average',
  },
  bufferName: { my: 'အရေးပေါ် အရန်ငွေ', en: 'Emergency buffer' },
  bufferFormula: {
    my: 'ပုံသေနည်း — စုငွေအိုးထဲက ငွေ ÷ ပြီးခဲ့တဲ့ လက မဖြစ်မနေ စရိတ် × ၁၀၀။ မဖြစ်မနေ စရိတ်ဆိုတာ အောက်ပါ ကဏ္ဍတွေပါ —',
    en: 'Formula — money saved in pots ÷ last month’s essentials × 100. Essentials means these categories —',
  },
  debtName: { my: 'အကြွေး ကျန်းမာမှု', en: 'Debt health' },
  debtFormula: {
    my: 'ပုံသေနည်း — (၁ − ပေးရန်ကျန်ငွေ ÷ ဒီကာလ ဝင်ငွေ) × ၁၀၀။ ပေးရန်အကြွေး မရှိရင် ၁၀၀ ပါ။',
    en: 'Formula — (1 − payable remaining ÷ this period’s income) × 100. No payable debt scores 100.',
  },
  savingsName: { my: 'စုငွေ နှုန်း', en: 'Savings rate' },
  savingsFormula: {
    my: 'ပုံသေနည်း — စုငွေအိုးထဲ ထည့်တဲ့ ငွေ (ပိုက်ဆံအိတ်ကနေ ရွှေ့တဲ့ မှတ်တမ်းတွေသာ) ÷ ဒီကာလ ဝင်ငွေ × ၁၀၀။',
    en: 'Formula — money moved into pots (wallet transfers only) ÷ this period’s income × 100.',
  },
  disciplineName: { my: 'ဘတ်ဂျက် လိုက်နာမှု', en: 'Budget discipline' },
  disciplineFormula: {
    my: 'ပုံသေနည်း — ကန့်သတ်ချက် မကျော်တဲ့ ဘတ်ဂျက်အရေအတွက် ÷ ဘတ်ဂျက် စုစုပေါင်း × ၁၀၀ (ဒီနေ့ ကာလ အတိုင်း)။',
    en: 'Formula — budgets kept within their limit ÷ all budgets × 100 (for today’s cycle).',
  },
  paceName: { my: 'သုံးစွဲမှု အရှိန်', en: 'Spending pace' },
  paceFormula: {
    my: 'ပုံသေနည်း — ၁၅၀ − ၅၀ × (ဒီကာလ ထွက်ငွေ ÷ ယခင်ကာလ ထွက်ငွေ)။ အတူတူသုံးရင် ၁၀၀၊ ၁.၅ ဆ ဆို ၇၅ ပါ။',
    en: 'Formula — 150 − 50 × (this period’s spending ÷ previous period’s spending). Same spending scores 100, 1.5× scores 75.',
  },
  reasonBaseline: {
    my: 'နှိုင်းယှဉ်စရာ အခြေခံ ဒေတာ မရှိပါ',
    en: 'No baseline data to compare with',
  },
  reasonNoIncome: { my: 'ဒီကာလမှာ ဝင်ငွေ မရှိပါ', en: 'No income in this period' },
  reasonNoBudgets: { my: 'ဘတ်ဂျက် သတ်မှတ်ထားခြင်း မရှိပါ', en: 'No budgets set up' },
  reasonNoRecords: { my: 'ဒီကာလမှာ မှတ်တမ်း မရှိပါ', en: 'No records in this period' },
  inputPotSaved: { my: 'စုငွေအိုးထဲက ငွေ', en: 'Saved in pots' },
  inputEssentials: { my: 'ပြီးခဲ့တဲ့ လက မဖြစ်မနေ စရိတ်', en: 'Last month’s essentials' },
  inputPayable: { my: 'ပေးရန်ကျန်ငွေ', en: 'Payable remaining' },
  inputPeriodIncome: { my: 'ဒီကာလ ဝင်ငွေ', en: 'This period’s income' },
  inputPotTransfers: { my: 'အိုးထဲ ထည့်တဲ့ ငွေ', en: 'Moved into pots' },
  inputBudgetsKept: { my: 'မကျော်တဲ့ ဘတ်ဂျက်', en: 'Budgets kept' },
  inputBudgetsTotal: { my: 'ဘတ်ဂျက် စုစုပေါင်း', en: 'Budgets total' },
  inputPeriodExpense: { my: 'ဒီကာလ ထွက်ငွေ', en: 'This period’s spending' },
  inputPrevExpense: { my: 'ယခင်ကာလ ထွက်ငွေ', en: 'Previous period’s spending' },
  // [v7.7.4] Plain-language meaning of each pillar + what helps.
  bufferHelp: {
    my: 'အဓိပ္ပာယ် — အလုပ်ရပ်သွားရင် တစ်လစာ မဖြစ်မနေ စရိတ်ကို စုငွေနဲ့ ကာမိသလား ဆိုတာပါ။ စုငွေအိုးထဲ နည်းနည်းချင်း ထည့်သွားရင် ဒီအမှတ် တက်လာပါမည်။',
    en: 'Meaning — whether savings could cover one month of essentials if income stopped. Adding a little to a pot at a time raises this score.',
  },
  debtHelp: {
    my: 'အဓိပ္ပာယ် — ပေးရန်အကြွေးက ဒီကာလ ဝင်ငွေနဲ့ ယှဉ်ရင် ဘယ်လောက် ကြီးသလဲ ဆိုတာပါ။ အကြွေး လျော့သွားတိုင်း အမှတ် တက်လာပါမည်။',
    en: 'Meaning — how large payable debt is next to this period’s income. Every repayment raises this score.',
  },
  savingsHelp: {
    my: 'အဓိပ္ပာယ် — ဝင်ငွေထဲက ဘယ်လောက် စုငွေအိုးထဲ ရောက်သွားသလဲ ဆိုတာပါ။ ဝင်ငွေရတိုင်း အနည်းငယ် ခွဲစုရင် အမှတ် တက်လာပါမည်။',
    en: 'Meaning — how much of the income reached a savings pot. Setting a little aside each payday raises this score.',
  },
  disciplineHelp: {
    my: 'အဓိပ္ပာယ် — သတ်မှတ်ထားတဲ့ ဘတ်ဂျက်တွေကို ကျော်မသွားဘဲ ထိန်းနိုင်သလား ဆိုတာပါ။ ကန့်သတ်ချက် နီးလာတဲ့ ဘတ်ဂျက်ကို အရင် သတိထားရင် အမှတ် တက်လာပါမည်။',
    en: 'Meaning — whether spending stayed inside the budgets that were set. Watching the budget nearest its limit first raises this score.',
  },
  paceHelp: {
    my: 'အဓိပ္ပာယ် — ဒီကာလ သုံးစွဲမှုက ယခင်ကာလထက် မြန်နေသလား ဆိုတာပါ။ အရှိန် တည်ငြိမ်ရင် အမှတ် ကောင်းပါတယ်။',
    en: 'Meaning — whether spending this period is running faster than last period. A steady pace scores well.',
  },
};

const NAME_KEYS: Record<ResiliencePillarId, string> = {
  buffer: 'bufferName',
  debt: 'debtName',
  savings: 'savingsName',
  discipline: 'disciplineName',
  pace: 'paceName',
};
const FORMULA_KEYS: Record<ResiliencePillarId, string> = {
  buffer: 'bufferFormula',
  debt: 'debtFormula',
  savings: 'savingsFormula',
  discipline: 'disciplineFormula',
  pace: 'paceFormula',
};
const HELP_KEYS: Record<ResiliencePillarId, string> = {
  buffer: 'bufferHelp',
  debt: 'debtHelp',
  savings: 'savingsHelp',
  discipline: 'disciplineHelp',
  pace: 'paceHelp',
};
const REASON_KEYS: Record<string, string> = {
  'no-baseline': 'reasonBaseline',
  'no-income': 'reasonNoIncome',
  'no-budgets': 'reasonNoBudgets',
  'no-records': 'reasonNoRecords',
};
const INPUT_LABELS: Record<string, string> = {
  potSaved: 'inputPotSaved',
  essentialsPrevMonth: 'inputEssentials',
  payableRemaining: 'inputPayable',
  periodIncome: 'inputPeriodIncome',
  potTransfers: 'inputPotTransfers',
  budgetsKept: 'inputBudgetsKept',
  budgetsTotal: 'inputBudgetsTotal',
  periodExpense: 'inputPeriodExpense',
  prevExpense: 'inputPrevExpense',
};

export const ResilienceScoreCard: React.FC<ResilienceScoreCardProps> = ({
  lang,
  score,
  pillars,
  essentialsNames,
}) => {
  const info = useHeadingInfo();
  const [expandedId, setExpandedId] = useState<ResiliencePillarId | null>(null);
  const t = (key: string): string => textOf(T[key], lang);

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-3.5 space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-bold text-sm text-slate-900">{t('title')}</h3>
        <HeadingInfoButton info={info} lang={lang} />
      </div>
      {info.open && <p className="text-xs text-slate-500 leading-relaxed">{t('explanation')}</p>}

      {score === null ? (
        <p className="text-xs text-slate-500 leading-relaxed">{t('noScore')}</p>
      ) : (
        <div className="flex items-baseline gap-2">
          <span className="text-3xl font-black text-slate-900">{score}</span>
          <span className="text-xs font-bold text-slate-500">{t('of100')}</span>
        </div>
      )}

      <div className="space-y-2">
        {pillars.map((pillar) => {
          const expanded = expandedId === pillar.id;
          return (
            <div key={pillar.id} className="border border-slate-100 rounded-xl overflow-hidden">
              <button
                type="button"
                onClick={() => setExpandedId(expanded ? null : pillar.id)}
                aria-expanded={expanded}
                className="w-full flex items-center justify-between gap-2 px-3 py-2.5 text-left cursor-pointer hover:bg-slate-50"
              >
                <span className="text-xs font-bold text-slate-800">
                  {t(NAME_KEYS[pillar.id])}
                </span>
                <span className="flex items-center gap-2 shrink-0">
                  {pillar.included ? (
                    <span className="text-xs font-black text-slate-900">{pillar.score}</span>
                  ) : (
                    <span className="text-[11px] font-bold text-slate-400">{t('noData')}</span>
                  )}
                  <span className="text-slate-400 text-xs" aria-hidden="true">
                    {expanded ? '▴' : '▾'}
                  </span>
                </span>
              </button>
              <div className="mx-3 mb-2.5 h-1.5 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full rounded-full bg-emerald-500"
                  style={{ width: `${pillar.included && pillar.score !== null ? pillar.score : 0}%` }}
                />
              </div>
              {expanded && (
                <div className="px-3 pb-3 space-y-1.5">
                  <p className="text-[11px] text-slate-600 leading-relaxed">
                    {t(HELP_KEYS[pillar.id])}
                  </p>
                  <p className="text-[11px] text-slate-500 leading-relaxed">
                    {t(FORMULA_KEYS[pillar.id])}
                    {pillar.id === 'buffer' && (
                      <span> {essentialsNames}</span>
                    )}
                  </p>
                  <div className="space-y-0.5">
                    {pillar.inputs.map((input) => (
                      <div key={input.labelKey} className="flex items-center justify-between text-[11px] text-slate-600">
                        <span>{t(INPUT_LABELS[input.labelKey] ?? input.labelKey)}</span>
                        <span className="font-bold text-slate-800">
                          {input.kind === 'amount'
                            ? formatMMK(input.value)
                            : input.kind === 'percent'
                              ? `${Math.round(input.value)}%`
                              : String(input.value)}
                        </span>
                      </div>
                    ))}
                  </div>
                  {!pillar.included && pillar.noDataReason && (
                    <p className="text-[11px] text-slate-400">
                      {t(REASON_KEYS[pillar.noDataReason])} — {t('excludedNote')}
                    </p>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
