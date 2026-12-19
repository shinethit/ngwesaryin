// [v7.7.4] WiseFlow #6 — Action Center card: at most three calm
// suggested next steps (utils/actionCenter). The user chooses —
// each step only navigates when tapped, and any step can be
// dismissed for this session. Nothing runs automatically.
// TH/ZH render English (textOf fallback) — recorded residual.
import React, { useState } from 'react';
import type { Lang } from '../utils/i18n';
import { textOf, type DictFields } from '../utils/i18nText';
import { HeadingInfoButton, useHeadingInfo } from './HeadingInfo';
import type { ActionKind, SuggestedAction } from '../utils/actionCenter';

export interface ActionCenterCardProps {
  lang: Lang;
  actions: SuggestedAction[];
  /** Navigate for a chosen step. The card never acts on its own. */
  onChoose?: (kind: ActionKind) => void;
}

const T: Record<string, DictFields> = {
  title: { my: 'နောက်တစ်လှမ်းများ', en: 'Suggested next steps' },
  explanation: {
    my: 'သင့်ဒေတာအပေါ် အခြေခံပြီး အများဆုံး သုံးခုသာ အကြံပြုထားပါတယ်။ လုပ်ချင်တာကိုသာ ရွေးပါ — ဘာမှ အလိုအလျောက် မလုပ်ပါ။',
    en: 'At most three suggestions, based on your own data. Choose only what you want to do — nothing happens automatically.',
  },
  billOverdue: { my: 'ရက်လွန်နေတဲ့ ဘေလ်ကို အရင် ကြည့်ပါ', en: 'Look at the overdue bill first' },
  billDueSoon: { my: 'မကြာခင် ပေးရမယ့် ဘေလ်အတွက် ပြင်ဆင်ထားပါ', en: 'Get ready for the bill coming due' },
  billLeak: { my: 'ထပ်နေနိုင် / ဈေးတက်နေနိုင်တဲ့ လစဉ်ကြေးကို စစ်ပါ', en: 'Check a subscription that may be duplicated or pricier' },
  budgetOverPace: {
    my: 'ဒီနေ့ကာလမှာ အရှိန်ကျော်နေတဲ့ ဘတ်ဂျက်ကို ကြည့်ပါ',
    en: 'Look at the budget running ahead of pace for today’s cycle',
  },
  safeNegative: {
    my: 'ဒီလထဲ ပေးရမယ့်ငွေက လက်ကျန်ထက် များနေသည် — ဘေလ်စာရင်းကို စစ်ပါ',
    en: 'Money due this cycle is more than the balance — check the bills list',
  },
  noBudget: { my: 'ဘတ်ဂျက် တစ်ခု သတ်မှတ်ကြည့်ပါ', en: 'Try setting up one budget' },
  bufferLow: {
    my: 'အရေးပေါ် အရန်ငွေ နည်းနေသေးသည် — စုငွေအိုးထဲ နည်းနည်း ထည့်ကြည့်ပါ',
    en: 'The emergency buffer is still small — try adding a little to a savings pot',
  },
  allCalm: {
    my: 'အခုအချိန်မှာ အထူးလုပ်စရာ မရှိပါ — အခြေအနေ အေးဆေးပါတယ်။',
    en: 'Nothing needs attention right now — things look calm.',
  },
  daysOverdue: { my: 'ရက် လွန်နေပြီ', en: 'days overdue' },
  daysLeft: { my: 'ရက် ကျန်သေးသည်', en: 'days to go' },
  dueToday: { my: 'ဒီနေ့ ပေးရမည်', en: 'due today' },
  go: { my: 'ကြည့်မည်', en: 'Look' },
  dismiss: { my: 'ပိတ်မည်', en: 'Dismiss' },
};

const KIND_KEYS: Record<ActionKind, string> = {
  'bill-overdue': 'billOverdue',
  'bill-due-soon': 'billDueSoon',
  'bill-leak': 'billLeak',
  'budget-over-pace': 'budgetOverPace',
  'safe-negative': 'safeNegative',
  'no-budget': 'noBudget',
  'buffer-low': 'bufferLow',
  'all-calm': 'allCalm',
};

export const ActionCenterCard: React.FC<ActionCenterCardProps> = ({
  lang,
  actions,
  onChoose,
}) => {
  const info = useHeadingInfo();
  const [dismissed, setDismissed] = useState<Set<string>>(new Set());
  const t = (key: string): string => textOf(T[key], lang);
  const visible = actions.filter((a) => !dismissed.has(a.kind + (a.name ?? '')));
  if (visible.length === 0) return null;

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-3 space-y-2">
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-bold text-sm text-slate-900">{t('title')}</h3>
        <HeadingInfoButton info={info} lang={lang} />
      </div>
      {info.open && (
        <p className="text-xs text-slate-500 leading-relaxed">{t('explanation')}</p>
      )}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
        {visible.map((a) => (
          <div
            key={a.kind + (a.name ?? '')}
            className="border border-slate-100 rounded-xl px-3 py-2.5 flex items-center justify-between gap-2"
          >
            <p className="text-xs text-slate-700 leading-relaxed min-w-0">
              <span className="font-bold text-slate-800">{t(KIND_KEYS[a.kind])}</span>
              {a.name ? <span> — {a.name}</span> : null}
              {a.kind === 'bill-overdue' ? (
                <span className="text-rose-700 font-bold"> ({a.days} {t('daysOverdue')})</span>
              ) : null}
              {a.kind === 'bill-due-soon' ? (
                <span className="text-amber-700 font-bold">
                  {' '}({a.days === 0 ? t('dueToday') : `${a.days} ${t('daysLeft')}`})
                </span>
              ) : null}
            </p>
            <div className="flex items-center gap-1 shrink-0">
              {a.kind !== 'all-calm' && onChoose ? (
                <button
                  type="button"
                  onClick={() => onChoose(a.kind)}
                  className="min-h-[44px] px-3 rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-bold text-xs cursor-pointer"
                >
                  {t('go')}
                </button>
              ) : null}
              <button
                type="button"
                aria-label={t('dismiss')}
                onClick={() =>
                  setDismissed((prev) => new Set(prev).add(a.kind + (a.name ?? '')))
                }
                className="min-h-[44px] min-w-[44px] rounded-xl text-slate-400 font-bold text-sm cursor-pointer hover:bg-slate-50"
              >
                ✕
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
