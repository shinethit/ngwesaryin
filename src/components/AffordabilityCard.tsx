// [v7.6.95] "Can I afford this?" (#3b) — wallet balance minus
// debts due this cycle minus remaining budget commitments, in
// plain words, with the breakdown. The amount and the category
// are both OPTIONAL (never required fields); the check never
// creates a transaction and never blocks — the decision stays
// with the user. The verdict comes from the SAME safeToSpend
// function as the summary card's safe-to-spend line. TH/ZH
// render English (textOf fallback) — recorded residual, never
// machine-translated.
import React, { useMemo, useState } from 'react';
import type { Category } from '../types';
import type { Lang } from '../utils/i18n';
import { nameOf, textOf, type DictFields } from '../utils/i18nText';
import { formatLakhs, formatMMK } from '../utils/formatters';
import { parseMyanmarNumber } from '../utils/myanmarDigits';
import {
  affordabilityVerdict,
  safeToSpend,
} from '../utils/affordability';

export interface AffordabilityBudgetGroup {
  categoryIds: string[];
  name: string;
  remaining: number;
}

export interface AffordabilityCardProps {
  lang: Lang;
  balance: number;
  required: number;
  commitments: number;
  budgetGroups: AffordabilityBudgetGroup[];
  categories: Category[];
}

const T: Record<string, DictFields> = {
  title: { my: 'ဒါကို ဝယ်လို့ ရနိုင်မလား?', en: 'Can I afford this?' },
  amountLabel: { my: 'ပမာဏ (မထည့်လည်းရ)', en: 'Amount (optional)' },
  amountPlaceholder: { my: 'ဥပမာ ၅၀၀၀၀', en: 'e.g. 50000' },
  categoryLabel: { my: 'ကဏ္ဍ (မထည့်လည်းရ)', en: 'Category (optional)' },
  anyCategory: { my: 'ကဏ္ဍ အားလုံး', en: 'Any category' },
  breakdownTitle: { my: 'တွက်ချက်မှု', en: 'Breakdown' },
  balanceLabel: { my: 'လက်ကျန်', en: 'Wallet balance' },
  requiredLabel: { my: 'ဒီကာလ ပေးရန်ရှိ', en: 'Debts due this cycle' },
  commitmentsLabel: { my: 'ဘတ်ဂျက် ကျန်ကတိကဝတ်များ', en: 'Remaining budget commitments' },
  safeLabel: { my: 'သုံးလို့ရတာ', en: 'Safe to spend' },
  overBudget: {
    my: 'ဘတ်ဂျက် ကျော်လွန်နေပါပြီ — ထပ်သုံးလို့ မရပါ',
    en: 'Over budget — nothing left to spend safely',
  },
  shortfallLabel: { my: 'လိုငွေ', en: 'Shortfall' },
  comfortable: {
    my: 'အဆင်ပြေပါတယ် — ဒီပမာဏက သုံးလို့ရတဲ့ ငွေထဲမှာ ဝင်ပါတယ်။',
    en: 'Comfortable — this amount fits inside what is safe to spend.',
  },
  tight: {
    my: 'ကျပ်တည်းပါမယ် — ဘတ်ဂျက် ကတိကဝတ်တွေကို ထိခိုက်နိုင်ပါတယ်။ ဆုံးဖြတ်ချက်က သင့်အပိုင်ပါ။',
    en: 'Tight — this would eat into the budget commitments. The decision is yours.',
  },
  over: {
    my: 'ပေးရန်ရှိတာတွေ နှုတ်ပြီးရင် ဒီပမာဏ မလောက်ပါ။ ဆုံးဖြတ်ချက်က သင့်အပိုင်ပါ။',
    en: 'After what is due this cycle, this amount does not fit. The decision is yours.',
  },
  groupRemainingPrefix: { my: 'ဒီဘတ်ဂျက်မှာ ကျန်ငွေ', en: 'Left in this budget' },
  noGroup: {
    my: 'ဒီကဏ္ဍအတွက် ဘတ်ဂျက် သတ်မှတ်ထားခြင်း မရှိပါ။',
    en: 'No budget is set for this category.',
  },
  afterAmountLabel: { my: 'ဝယ်ပြီးရင် ကျန်မှာ', en: 'Left after buying' },
  noDueDateNote: {
    my: 'ပေးရမည့်ရက် မပါတဲ့ အကြွေးတွေကို ဒီတွက်ချက်မှုမှာ မထည့်ပါ။',
    en: 'Debts with no due date are not counted here.',
  },
};

export const AffordabilityCard: React.FC<AffordabilityCardProps> = ({
  lang,
  balance,
  required,
  commitments,
  budgetGroups,
  categories,
}) => {
  const [amountText, setAmountText] = useState('');
  const [categoryId, setCategoryId] = useState('any');
  const t = (key: string): string => textOf(T[key], lang);

  const safe = useMemo(
    () => safeToSpend(balance, required, commitments),
    [balance, required, commitments],
  );
  const amount = parseMyanmarNumber(amountText);
  const verdict = affordabilityVerdict(amount, safe, balance, required);
  const afterAmount = Number.isFinite(amount) && amount > 0 ? safe.safe - safe.shortfall - amount : null;

  const expenseCategories = categories.filter((c) => c.type === 'expense');
  const selectedGroup =
    categoryId === 'any'
      ? null
      : budgetGroups.find((g) => g.categoryIds.includes(categoryId)) ?? null;

  const verdictClass =
    verdict === 'comfortable'
      ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
      : verdict === 'tight'
        ? 'bg-amber-50 border-amber-200 text-amber-900'
        : verdict === 'over'
          ? 'bg-rose-50 border-rose-200 text-rose-900'
          : 'bg-slate-50 border-slate-200 text-slate-600';

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-3.5 space-y-3">
      <h3 className="font-bold text-sm text-slate-900">{t('title')}</h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <label className="space-y-1 block">
          <span className="text-xs font-bold text-slate-600">{t('amountLabel')}</span>
          <input
            type="text"
            inputMode="decimal"
            value={amountText}
            onChange={(e) => setAmountText(e.target.value)}
            placeholder={t('amountPlaceholder')}
            className="w-full min-h-[44px] border border-slate-200 rounded-xl px-3 text-sm font-bold text-slate-900 focus:outline-none bg-white"
          />
        </label>
        <label className="space-y-1 block">
          <span className="text-xs font-bold text-slate-600">{t('categoryLabel')}</span>
          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className="w-full min-h-[44px] border border-slate-200 rounded-xl px-2 text-sm font-bold text-slate-900 focus:outline-none bg-white"
          >
            <option value="any">{t('anyCategory')}</option>
            {expenseCategories.map((c) => (
              <option key={c.id} value={c.id}>
                {nameOf(c, lang)}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="space-y-1 text-xs text-slate-600">
        <p className="font-bold text-slate-700">{t('breakdownTitle')}</p>
        <div className="flex items-center justify-between">
          <span>{t('balanceLabel')}</span>
          <span className="font-bold text-slate-900" title={formatMMK(balance)}>
            {formatLakhs(balance, lang)}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span>{t('requiredLabel')}</span>
          <span className="font-bold text-slate-900" title={formatMMK(required)}>
            −{formatLakhs(required, lang)}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span>{t('commitmentsLabel')}</span>
          <span className="font-bold text-slate-900" title={formatMMK(commitments)}>
            −{formatLakhs(commitments, lang)}
          </span>
        </div>
        <div className="flex items-center justify-between border-t border-slate-100 pt-1">
          <span className="font-bold text-slate-800">{t('safeLabel')}</span>
          <span
            className={`font-black ${safe.shortfall > 0 ? 'text-rose-700' : 'text-slate-900'}`}
            title={formatMMK(safe.safe)}
            data-safe-to-spend-amount="true"
          >
            {formatLakhs(safe.safe, lang)}
          </span>
        </div>
        {safe.shortfall > 0 && (
          <p className="text-[11px] font-bold text-rose-700" data-safe-over-budget="true">
            {t('overBudget')} · {t('shortfallLabel')}{' '}
            <span title={formatMMK(safe.shortfall)}>{formatLakhs(safe.shortfall, lang)}</span>
          </p>
        )}
        <p className="text-[11px] text-slate-400">{t('noDueDateNote')}</p>
      </div>

      {verdict !== 'no-amount' && (
        <div className={`rounded-xl border px-3 py-2.5 space-y-1 ${verdictClass}`}>
          <p className="text-xs font-bold leading-relaxed">{t(verdict)}</p>
          {afterAmount !== null && (
            <p className="text-[11px]">
              {t('afterAmountLabel')}{' '}
              <b title={formatMMK(afterAmount)}>{formatLakhs(afterAmount, lang)}</b>
            </p>
          )}
        </div>
      )}

      {categoryId !== 'any' && (
        <p className="text-xs text-slate-600">
          {selectedGroup ? (
            <span>
              {t('groupRemainingPrefix')} — <b>{selectedGroup.name}</b>:{' '}
              <b title={formatMMK(selectedGroup.remaining)}>
                {formatLakhs(selectedGroup.remaining, lang)}
              </b>
            </span>
          ) : (
            <span>{t('noGroup')}</span>
          )}
        </p>
      )}
    </div>
  );
};
