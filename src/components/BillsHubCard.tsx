// [v7.7.4] WiseFlow #2 — Bills & subscriptions hub card.
// Derived from the user's own records + payable debts (see
// utils/billsHub). In-app reminders only: countdowns on this card
// and in the Action Center; nothing is pushed or sent. One-tap
// paid (repeating bills) creates a normal expense through the
// existing creation path after the user taps — never automatic.
// Debt bills open the Debts tab, where repayment already lives.
// TH/ZH render English (textOf fallback) — recorded residual.
import React, { useState } from 'react';
import type { Lang } from '../utils/i18n';
import { textOf, type DictFields } from '../utils/i18nText';
import { formatMMK } from '../utils/formatters';
import { HeadingInfoButton, useHeadingInfo } from './HeadingInfo';
import type { BillItem, LeakKind } from '../utils/billsHub';

export interface BillsHubCardProps {
  lang: Lang;
  bills: BillItem[];
  /** Create the expense for a repeating bill; returns success. */
  onMarkPaid?: (bill: BillItem) => boolean;
  /** Open the Debts tab for a debt bill. */
  onOpenDebts?: () => void;
}

const T: Record<string, DictFields> = {
  title: { my: 'ဘေလ်နှင့် လစဉ်ကြေးများ', en: 'Bills & subscriptions' },
  explanation: {
    my: 'ပေးရန်အကြွေးများနှင့် သင့်မှတ်တမ်းထဲမှာ လတိုင်း ထပ်ထပ်ပေါ်နေတဲ့ စရိတ်တွေကို ဒီမှာ စုပြထားပါတယ်။ ရက်အရေအတွက်က နောက်တစ်ကြိမ် ပေးရမယ့်ရက်အထိပါ။ အသိပေးချက်က အက်ပ်ထဲမှာသာ ပြပါတယ် — ဘာမှ အလိုအလျောက် မဖြတ်ပါ။',
    en: 'Payable debts and expenses that repeat every month in your own records, gathered here. The day count runs to the next payment date. Reminders stay inside the app — nothing is ever charged automatically.',
  },
  empty: {
    my: 'ဘေလ် မတွေ့သေးပါ — လစဉ် ထပ်ပေးရတဲ့ စရိတ်ကို မှတ်တမ်းတင်ထားရင် ဒီမှာ အလိုအလျောက် ပေါ်လာပါမည်။',
    en: 'No bills found yet — record a monthly repeating expense and it will appear here.',
  },
  overdue: { my: 'ရက်လွန်နေပြီ', en: 'Overdue' },
  today: { my: 'ဒီနေ့ ပေးရမည်', en: 'Due today' },
  tomorrow: { my: 'မနက်ဖြန် ပေးရမည်', en: 'Due tomorrow' },
  inDays: { my: 'ရက် ကျန်သေးသည်', en: 'days to go' },
  daysAgo: { my: 'ရက် လွန်နေပြီ', en: 'days overdue' },
  debtLabel: { my: 'ပေးရန်အကြွေး', en: 'Payable debt' },
  repeatingLabel: { my: 'လစဉ် ထပ်ပေးရသည်', en: 'Repeats monthly' },
  timesSeen: { my: 'ကြိမ် တွေ့ထားသည်', en: 'times in your records' },
  markPaid: { my: 'ပေးပြီးဟု မှတ်မည်', en: 'Mark paid' },
  paidDone: { my: 'မှတ်တမ်း ထည့်ပြီးပါပြီ ✓', en: 'Record added ✓' },
  paidFail: {
    my: 'ထည့်၍ မရပါ — ပိုက်ဆံအိတ်နှင့် ကန့်သတ်ချက်ကို စစ်ပြီး ပုံမှန်နည်းဖြင့် ထည့်ပါ။',
    en: 'Could not add — check the wallet and limits, then add it the usual way.',
  },
  openDebts: { my: 'အကြွေးစာရင်း ဖွင့်မည်', en: 'Open debts' },
  leakDuplicate: {
    my: 'အမည်တူ နှစ်ခု တွေ့သည် — တစ်ခုတည်းကို နှစ်ခါ ပေးနေမိသလား စစ်ပါ။',
    en: 'Two bills share this name — check you are not paying the same thing twice.',
  },
  leakPriceUp: {
    my: 'နောက်ဆုံးအကြိမ်က အရင်ထက် 20% ကျော် ပိုများနေသည် — ဈေးတက်သွားသလား စစ်ပါ။',
    en: 'The latest payment is over 20% higher than before — check whether the price went up.',
  },
  leakStale: {
    my: 'ပေးရမယ့်ရက် ကျော်ပြီး နှစ်ပတ်ကျော် မပေးရသေးပါ — ဆက်လိုအပ်သေးသလား စစ်ပါ။',
    en: 'More than two weeks past the expected date with no payment — check whether you still need it.',
  },
  showAll: { my: 'အားလုံး ပြမည်', en: 'Show all' },
  showLess: { my: 'နည်းနည်းပဲ ပြမည်', en: 'Show less' },
};

const LEAK_KEYS: Record<LeakKind, string> = {
  duplicate: 'leakDuplicate',
  'price-up': 'leakPriceUp',
  stale: 'leakStale',
};

export const BillsHubCard: React.FC<BillsHubCardProps> = ({
  lang,
  bills,
  onMarkPaid,
  onOpenDebts,
}) => {
  const info = useHeadingInfo();
  const [showAll, setShowAll] = useState(false);
  const [paidIds, setPaidIds] = useState<Set<string>>(new Set());
  const [failedId, setFailedId] = useState<string | null>(null);
  const t = (key: string): string => textOf(T[key], lang);
  const visible = showAll ? bills : bills.slice(0, 5);

  const countdown = (b: BillItem): string => {
    if (b.daysUntil === 0) return t('today');
    if (b.daysUntil === 1) return t('tomorrow');
    if (b.daysUntil > 1) return `${b.daysUntil} ${t('inDays')}`;
    return `${Math.abs(b.daysUntil)} ${t('daysAgo')}`;
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-3.5 space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-bold text-sm text-slate-900">{t('title')}</h3>
        <HeadingInfoButton info={info} lang={lang} />
      </div>
      {info.open && (
        <p className="text-xs text-slate-500 leading-relaxed">{t('explanation')}</p>
      )}
      {bills.length === 0 ? (
        <p className="text-xs text-slate-500 leading-relaxed">{t('empty')}</p>
      ) : (
        <div className="space-y-2">
          {visible.map((b) => (
            <div key={b.id} className="border border-slate-100 rounded-xl px-3 py-2.5 space-y-1.5">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-800 truncate">{b.name}</p>
                  <p className="text-[11px] text-slate-500">
                    {b.kind === 'debt'
                      ? t('debtLabel')
                      : `${t('repeatingLabel')} · ${b.occurrences} ${t('timesSeen')}`}
                    {' · '}
                    {b.dueDate}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-xs font-black text-slate-900 tabular-nums">{formatMMK(b.amountMMK)}</p>
                  <p
                    className={
                      'text-[11px] font-bold ' +
                      (b.daysUntil < 0
                        ? 'text-rose-700'
                        : b.daysUntil <= 7
                          ? 'text-amber-700'
                          : 'text-slate-500')
                    }
                  >
                    {countdown(b)}
                  </p>
                </div>
              </div>
              {b.leaks.map((leak) => (
                <p key={leak} className="text-[11px] text-amber-800 bg-amber-50 rounded-lg px-2 py-1.5 leading-relaxed">
                  {t(LEAK_KEYS[leak])}
                </p>
              ))}
              {b.kind === 'repeating' && onMarkPaid ? (
                paidIds.has(b.id) ? (
                  <p className="text-[11px] font-bold text-emerald-700">{t('paidDone')}</p>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        const ok = onMarkPaid(b);
                        if (ok) {
                          setPaidIds((prev) => new Set(prev).add(b.id));
                          setFailedId(null);
                        } else {
                          setFailedId(b.id);
                        }
                      }}
                      className="min-h-[44px] px-3 rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-bold text-xs cursor-pointer"
                    >
                      {t('markPaid')}
                    </button>
                    {failedId === b.id && (
                      <p className="text-[11px] text-rose-700 leading-relaxed">{t('paidFail')}</p>
                    )}
                  </>
                )
              ) : null}
              {b.kind === 'debt' && onOpenDebts ? (
                <button
                  type="button"
                  onClick={onOpenDebts}
                  className="min-h-[44px] px-3 rounded-xl border border-violet-200 text-violet-700 font-bold text-xs cursor-pointer hover:bg-violet-50"
                >
                  {t('openDebts')}
                </button>
              ) : null}
            </div>
          ))}
          {bills.length > 5 && (
            <button
              type="button"
              onClick={() => setShowAll((v) => !v)}
              className="text-xs font-bold text-violet-700 cursor-pointer"
            >
              {showAll ? t('showLess') : `${t('showAll')} (${bills.length})`}
            </button>
          )}
        </div>
      )}
    </div>
  );
};
