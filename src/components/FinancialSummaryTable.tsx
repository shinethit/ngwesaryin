import React from 'react';
import { Transaction, Wallet } from '../types';
import { formatMMK, formatLakhs } from '../utils/formatters';
import { convertToMMK } from '../utils/currency';

import { buildWalletMap, isWalletMatch, isTransferTransaction } from '../utils/walletBalance';
import { isReconcileTransaction } from '../utils/financialHealth'; // [v7.6.73] Reconcile lines are visible but never counted; the opening-from-balance identity holds only because S-02 agrees.
import type { Lang } from '../utils/i18n';
import { pick } from '../utils/i18nText';
import { fmtCount } from '../utils/myanmarDigits';

interface FinancialSummaryTableProps {
  income: number;
  expense: number;
  incomeCount: number;
  expenseCount: number;
  selectedWallets: Wallet[];
  transactions: Transaction[];
  lang: Lang;
  financialSystem?: 'inflow_outflow' | 'opening_closing';
  onChangeFinancialSystem?: (s: 'inflow_outflow' | 'opening_closing') => void;
  // [v7.5.73] slim: ONE no-wrap scrollable line (3 amounts + record
  // count) instead of the 3-box cards. Default false — AnalyticsView
  // is completely unaffected.
  slim?: boolean;
}

export const FinancialSummaryTable: React.FC<FinancialSummaryTableProps> = ({
  income,
  expense,
  incomeCount,
  expenseCount,
  selectedWallets,
  transactions,
  lang,
  financialSystem: financialSystemProp,
  slim = false,
}) => {
  const financialSystem = financialSystemProp ?? 'opening_closing';
  const net = income - expense;
  // [v7.5.60 A-S19] Phone has no hover — tapping a lakh amount toggles
  // it to the exact kyat value and back.
  const [showExact, setShowExact] = React.useState(false);
  const displayAmount = (v: number, signed = false) =>
    showExact ? formatMMK(v) : (signed && v >= 0 ? '+' : '') + formatLakhs(v, lang);
  const displayTip = (v: number) =>
    showExact ? formatLakhs(v, lang) : formatMMK(v);

  // Per-wallet breakdown → total Opening / Inflow / Outflow / Closing
  // [v7.5.55 D18] All amounts converted to MMK (transaction amounts via
  // their wallet, balances via the wallet's own currency) — raw sums mixed
  // foreign-currency amounts with MMK before.
  const totals = React.useMemo(() => {
    let opening = 0, inflow = 0, outflow = 0;
    const walletMap = buildWalletMap(selectedWallets);
    for (const w of selectedWallets) {
      const wTxs = transactions.filter((t) => isWalletMatch(w, t.walletId) && !isTransferTransaction(t) && !isReconcileTransaction(t)); // [v7.6.73] Reconcile lines are visible but never counted.
      let wIn = 0, wOut = 0;
      wTxs.forEach((t) => {
        let tw = walletMap.get(t.walletId);
        if (!tw) tw = selectedWallets.find((wall) => isWalletMatch(wall, t.walletId));
        const amt = convertToMMK(t.amount, tw?.currency, tw?.exchangeRate);
        if (t.type === 'income') wIn += amt;
        else if (t.type === 'expense') wOut += amt;
      });
      const wNet = wIn - wOut;
      opening += convertToMMK(Number(w.balance) || 0, w.currency, w.exchangeRate) - wNet;
      inflow += wIn;
      outflow += wOut;
    }
    return { opening, inflow, outflow, net: inflow - outflow, closing: opening + inflow - outflow };
  }, [selectedWallets, transactions]);

  // [v7.1.0] Compact single-row cards. Icons + badges removed.
  // Short English labels prevent wrapping. Amounts use text-[11px] + truncate
  // with full-value tooltip on hover.
  const Card: React.FC<{ label: string; value: string; tip: string; tone: 'neutral' | 'up' | 'down' | 'pos' | 'neg' }> = ({ label, value, tip, tone }) => {
    const toneCls =
      tone === 'up'   ? 'text-emerald-700 border-emerald-200 bg-emerald-50/40' :
      tone === 'down' ? 'text-rose-700 border-rose-200 bg-rose-50/40' :
      tone === 'pos'  ? 'text-emerald-800 border-emerald-300 bg-emerald-50/60' :
      tone === 'neg'  ? 'text-rose-800 border-rose-300 bg-rose-50/60' :
                        'text-slate-800 border-slate-200 bg-slate-50/40';
    return (
      <button
        type="button"
        onClick={() => setShowExact((v) => !v)}
        className={`rounded-lg px-2 py-2 border ${toneCls} min-w-0 text-left w-full cursor-pointer`}
        title={tip}
      >
        {/* [v7.5.68 R6] Relaxed leading: label + value are truncate/overflow-hidden, so tight leading cut Burmese descenders. */}
        <div className="text-[9px] font-bold opacity-70 leading-[1.5] mb-1 truncate">
          {label}
        </div>
        <div className="text-[11px] font-black font-mono tabular-nums truncate leading-[1.5]" title={tip}>
          {value}
        </div>
      </button>
    );
  };

  return (
    <div className="w-full">
      {/* [v7.5.73] Slim strip — same totals, same formatLakhs/sign rules
          and tap-to-toggle-exact-kyat as the cards, plus the record
          count (moved here from the removed title card). No-wrap strip,
          scrolls horizontally if it ever overflows — never truncates
          an amount. */}
      {slim && (
        <div className="w-full overflow-x-auto">
          {/* [v7.5.73] Wraps to at most 2 lines at phone width so every
              amount + the count stay visible without scrolling; the
              overflow-x-auto is only a safety net for very large amounts.
              [v7.6.63] leading 1.7: Burmese tall stacks collided across
              the two wrapped rows at the default text-xs leading. */}
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 whitespace-nowrap text-xs leading-[1.7] py-1">
            {(financialSystem === 'opening_closing'
              ? [
                  { label: pick('အစလက်ကျန်', 'Opening', lang), value: displayAmount(totals.opening), tip: displayTip(totals.opening), toneCls: 'text-slate-800' },
                  { label: pick('လှုပ်ရှားမှု', 'Movement', lang), value: displayAmount(totals.net, true), tip: displayTip(totals.net), toneCls: totals.net >= 0 ? 'text-emerald-800' : 'text-rose-800' },
                  { label: pick('အဆုံးလက်ကျန်', 'Closing', lang), value: displayAmount(totals.closing), tip: displayTip(totals.closing), toneCls: totals.closing >= 0 ? 'text-slate-800' : 'text-rose-800' },
                ]
              : [
                  { label: pick('ဝင်ငွေ', 'Inflow', lang), value: displayAmount(totals.inflow, true), tip: displayTip(totals.inflow), toneCls: 'text-emerald-700' },
                  { label: pick('ထွက်ငွေ', 'Outflow', lang), value: showExact ? formatMMK(-totals.outflow) : '-' + formatLakhs(totals.outflow, lang), tip: displayTip(totals.outflow), toneCls: 'text-rose-700' },
                  { label: pick('အသားတင်', 'Net', lang), value: displayAmount(totals.net, true), tip: displayTip(totals.net), toneCls: totals.net >= 0 ? 'text-emerald-800' : 'text-rose-800' },
                ]
            ).map((it, i) => (
              <span key={it.label} className="flex items-center gap-2 shrink-0">
                {i > 0 && <span className="text-slate-300">•</span>}
                <button
                  type="button"
                  onClick={() => setShowExact((v) => !v)}
                  className={`flex items-center gap-1 font-bold ${it.toneCls} cursor-pointer shrink-0`}
                  title={it.tip}
                >
                  <span className="text-[10px] font-medium text-slate-500">{it.label}:</span>
                  <span className="font-mono tabular-nums">{it.value}</span>
                </button>
              </span>
            ))}
            <span className="flex items-center gap-2 shrink-0">
              <span className="text-slate-300">•</span>
              <span className="text-[10px] font-semibold text-slate-500">
                {fmtCount(transactions.length, lang)} {pick('ခု', 'records', lang)}
              </span>
            </span>
          </div>
        </div>
      )}
      {!slim && financialSystem === 'opening_closing' && (
        <div className="grid grid-cols-3 gap-1.5">
          <Card
            label={pick('အစလက်ကျန်', 'Opening', lang)}
            value={displayAmount(totals.opening)}
            tip={displayTip(totals.opening)}
            tone="neutral"
          />
          <Card
            label={pick('လှုပ်ရှားမှု', 'Movement', lang)}
            value={displayAmount(totals.net, true)}
            tip={displayTip(totals.net)}
            tone={totals.net >= 0 ? 'pos' : 'neg'}
          />
          <Card
            label={pick('အဆုံးလက်ကျန်', 'Closing', lang)}
            value={displayAmount(totals.closing)}
            tip={displayTip(totals.closing)}
            tone={totals.closing >= 0 ? 'neutral' : 'down'}
          />
        </div>
      )}

      {!slim && financialSystem === 'inflow_outflow' && (
        <div className="grid grid-cols-3 gap-1.5">
          <Card
            label={`${pick('ဝင်ငွေ', 'Inflow', lang)} · ${incomeCount}`}
            value={displayAmount(totals.inflow, true)}
            tip={displayTip(totals.inflow)}
            tone="up"
          />
          <Card
            label={`${pick('ထွက်ငွေ', 'Outflow', lang)} · ${expenseCount}`}
            value={showExact ? formatMMK(-totals.outflow) : '-' + formatLakhs(totals.outflow, lang)}
            tip={displayTip(totals.outflow)}
            tone="down"
          />
          <Card
            label={pick('အသားတင်', 'Net', lang)}
            value={displayAmount(totals.net, true)}
            tip={displayTip(totals.net)}
            tone={totals.net >= 0 ? 'pos' : 'neg'}
          />
        </div>
      )}
    </div>
  );
};
