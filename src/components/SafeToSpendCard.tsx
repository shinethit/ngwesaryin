import React, { useMemo } from 'react';
import { PictorialImg } from './PictorialImg';
// [v7.7.78] Our own ပစ်တိုင်းထောင် doll (/mascots/doll.png,
// already shipped) beside "ဒီနေ့ သုံးလို့ရသည်" (user order:
// the plain line cat in the green box was ugly). The Hero
// lucky cat above it (Dashboard, /mascots/cat.png) stays.
import type { Transaction } from '../types';
import { formatMMK } from '../utils/formatters';
import { safeGetItem } from '../utils/storage';
import { isTransferTransaction } from '../utils/walletBalance';
import { isReconcileTransaction } from '../utils/financialHealth';
import { getLocalDateString } from '../utils/dateUtils';
import type { Lang } from '../utils/i18n';
import { pick } from '../utils/i18nText';

interface SafeToSpendCardProps {
  transactions: Transaction[];
  lang: Lang;
  hideBalances?: boolean;
  // [v7.7.31] 'hero' renders the same figure as a compact row
  // INSIDE the Dashboard Hero (user order: merge the card into
  // the Hero, no separate card, no duplicate figure). The
  // calculation above is shared and unchanged.
  variant?: 'card' | 'hero';
}

// Safe to spend today: this month's (income - expense) spread over
// the days left in the month (today included). With no income this
// month there is no month plan to spread, so fall back to the daily
// spending limit minus what was already spent today. Amounts are
// taken as-is (MMK), mirroring the Dashboard totals' filtering:
// transfers and reconcile lines never count.
export const SafeToSpendCard: React.FC<SafeToSpendCardProps> = ({
  transactions,
  lang,
  hideBalances = false,
  variant = 'card',
}) => {
  const { safe, remainingDays, isDailyLimit } = useMemo(() => {
    const now = new Date();
    const todayStr = getLocalDateString(now);
    const monthPrefix = todayStr.slice(0, 7);
    const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    const remaining = daysInMonth - now.getDate() + 1;

    let monthIncome = 0;
    let monthExpense = 0;
    let todayExpense = 0;
    for (const t of transactions) {
      if (!t.date || isTransferTransaction(t) || isReconcileTransaction(t)) continue;
      const amount = Number(t.amount) || 0;
      if (t.date.startsWith(monthPrefix)) {
        if (t.type === 'income') monthIncome += amount;
        else if (t.type === 'expense') monthExpense += amount;
      }
      if (t.type === 'expense' && t.date === todayStr) todayExpense += amount;
    }

    if (monthIncome === 0) {
      const saved = safeGetItem('ngwe_daily_spending_limit');
      const parsed = saved ? Number(saved) : NaN;
      const dailyLimit = Number.isFinite(parsed) && parsed >= 0 ? parsed : 20000;
      return {
        safe: Math.max(0, Math.floor(dailyLimit - todayExpense)),
        remainingDays: remaining,
        isDailyLimit: true,
      };
    }
    return {
      safe: Math.floor(Math.max(0, monthIncome - monthExpense) / remaining),
      remainingDays: remaining,
      isDailyLimit: false,
    };
  }, [transactions]);

  if (variant === 'hero') {
    return (
      <div
        data-testid="safe-to-spend-card"
        data-safe-to-spend-hero="true"
        className="mt-2.5 flex items-center gap-2.5 rounded-2xl border border-white/15 bg-violet-950/50 px-2.5 py-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
      >
        <PictorialImg src="/mascots/doll.png" alt="" aria-hidden="true" data-safe-to-spend-icon="pyit-taing-htaung" draggable={false} className="h-10 w-10 shrink-0 -my-1 object-contain pointer-events-none" style={{ filter: 'drop-shadow(0 2px 3px rgba(0,0,0,0.35))' }} />
        <div className="min-w-0 flex-1">
          <div className="text-[11px] font-bold text-emerald-200">
            {pick('ဒီနေ့ သုံးလို့ရသည်', 'Safe to spend today', lang)}
          </div>
          <div className="text-[11px] font-semibold text-violet-100">
            {isDailyLimit
              ? `${remainingDays} ${pick('ရက် ကျန် · နေ့စဉ် ကန့်သတ်ချက်အရ', 'days left · based on daily limit', lang)}`
              : `${remainingDays} ${pick('ရက် ကျန် · ယခုလ အစီအစဉ်အရ', 'days left · based on this month', lang)}`}
          </div>
        </div>
        <div
          className="shrink-0 text-xl font-black font-mono leading-tight text-emerald-300"
          title={hideBalances ? undefined : formatMMK(safe)}
        >
          {hideBalances ? '••••' : formatMMK(safe)}
        </div>
      </div>
    );
  }

  return (
    <div
      data-testid="safe-to-spend-card"
      className="rounded-2xl border border-emerald-300 bg-gradient-to-br from-emerald-50/70 via-white to-emerald-50/30 p-3.5 shadow-xs"
    >
      <div className="flex items-center gap-2.5">
        <PictorialImg src="/mascots/doll.png" alt="" aria-hidden="true" data-safe-to-spend-icon="pyit-taing-htaung" draggable={false} className="w-10 h-10 shrink-0 -my-1 object-contain pointer-events-none" style={{ filter: 'drop-shadow(0 2px 3px rgba(0,0,0,0.20))' }} />
        <div className="min-w-0">
          <div className="text-[11px] font-bold text-slate-500">
            {pick('ဒီနေ့ သုံးလို့ရသည်', 'Safe to spend today', lang)}
          </div>
          <div
            className="text-xl font-black font-mono text-slate-900 leading-tight"
            title={hideBalances ? undefined : formatMMK(safe)}
          >
            {hideBalances ? '••••' : formatMMK(safe)}
          </div>
          <div className="text-[11px] font-semibold text-slate-500">
            {isDailyLimit
              ? `${remainingDays} ${pick('ရက် ကျန် · နေ့စဉ် ကန့်သတ်ချက်အရ', 'days left · based on daily limit', lang)}`
              : `${remainingDays} ${pick('ရက် ကျန် · ယခုလ အစီအစဉ်အရ', 'days left · based on this month', lang)}`}
          </div>
        </div>
      </div>
    </div>
  );
};
