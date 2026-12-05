import React, { useState, useEffect, useMemo } from 'react';
import { Scale, X, ArrowUpRight, ArrowDownRight, Check, Wallet as WalletIcon, Calculator, Calendar } from 'lucide-react';
import { Wallet, Transaction } from '../types';
import { formatMMK, getAmountDisplayMode } from '../utils/formatters';
import { parseMyanmarNumber } from '../utils/myanmarDigits';
import { lakhMultiplyGuard } from '../utils/lakhMultiply';
import { isWalletMatch } from '../utils/walletBalance';
import { getLocalDateString } from '../utils/dateUtils'; // [v7.6.84] The adjustment date defaults to the LOCAL calendar date (never UTC).
import { isReconcileTransaction } from '../utils/financialHealth'; // [v7.6.73] The "From Records" autofill excludes reconcile lines: the absorb lives in initialBalance, so counting a line would double-count it.

interface ReconcileBalanceModalProps {
  isOpen: boolean;
  onClose: () => void;
  wallets: Wallet[];
  transactions?: Transaction[];
  initialWalletId?: string;
  lang: 'my' | 'en';
  // [v7.6.73] One path only: every reconcile writes one visible
  // cat_reconcile line AND absorbs via initialBalance. The
  // zero-record option is removed.
  // [v7.6.84] The callback takes a fourth, optional argument: the
  // local calendar date the adjustment is posted on (default today;
  // backdating allowed, future dates blocked in the modal).
  onReconcile: (
    walletId: string,
    actualBalance: number,
    note?: string,
    date?: string
  ) => void;
}

export const ReconcileBalanceModal: React.FC<ReconcileBalanceModalProps> = ({
  isOpen,
  onClose,
  wallets,
  transactions = [],
  initialWalletId,
  lang,
  onReconcile,
}) => {
  const [selectedWalletId, setSelectedWalletId] = useState<string>(
    initialWalletId || wallets[0]?.id || ''
  );
  const [actualBalanceInput, setActualBalanceInput] = useState<string>('');
  const [note, setNote] = useState<string>('');
  // [v7.5.60 M-11] One-shot lakh guard (same pattern as DebtModal):
  // the "သိန်း (x100,000)" button multiplies once per edit, never twice.
  const [lakhConverted, setLakhConverted] = useState(false);
  const [error, setError] = useState('');
  // [v7.6.84] Adjustment date: the date the visible reconcile line
  // carries. Defaults to today (LOCAL calendar date, never UTC);
  // reset to today-local on every open, never sticky across opens.
  const [adjustmentDate, setAdjustmentDate] = useState<string>(getLocalDateString());

  useEffect(() => {
    if (initialWalletId && wallets.some((w) => w.id === initialWalletId)) {
      setSelectedWalletId(initialWalletId);
    } else if (wallets[0]) {
      setSelectedWalletId(wallets[0].id);
    }
  }, [initialWalletId, wallets, isOpen]);

  const currentWallet = wallets.find((w) => w.id === selectedWalletId) || wallets[0];

  // Calculate sum of transactions for this wallet
  // [v7.5.68] "မှတ်တမ်းများအရ" must include the opening balance: live
  // balance = initialBalance + transactions (walletBalance.ts
  // calculateWalletLiveBalance). The old tx-only sum understated the
  // balance by exactly the opening balance.
  const calculatedBalanceFromTxs = useMemo(() => {
    if (!currentWallet || !transactions) return 0;
    const openingBalance = Number(currentWallet.initialBalance) || 0;
    const walletTxs = transactions.filter((t) => isWalletMatch(currentWallet, t.walletId));
    return walletTxs.reduce((sum, t) => {
      if (isReconcileTransaction(t)) return sum; // [v7.6.73] S-12: reconcile lines are excluded — their absorb already lives in the opening balance above.
      if (t.type === 'income') return sum + (Number(t.amount) || 0);
      if (t.type === 'expense') return sum - (Number(t.amount) || 0);
      return sum;
    }, openingBalance);
  }, [currentWallet, transactions]);

  useEffect(() => {
    if (currentWallet && isOpen) {
      setActualBalanceInput(currentWallet.balance.toString());
      setLakhConverted(false);
      setError('');
      setAdjustmentDate(getLocalDateString());
      setNote(lang === 'my' ? 'လက်ကျန်ငွေ စာရင်းညှိခြင်း' : 'Balance reconciliation');
    }
  }, [currentWallet?.id, isOpen, lang]);

  if (!isOpen || !currentWallet) return null;

  const currentBalance = currentWallet.balance || 0;
  // [v7.5.60 M-11] parseMyanmarNumber accepts Myanmar digits (၅၀၀၀၀) —
  // the old parseFloat turned them into NaN → 0.
  const actualBalance = parseMyanmarNumber(actualBalanceInput) || 0;
  const difference = actualBalance - currentBalance;
  const isSurplus = difference > 0;
  const isDeficit = difference < 0;
  const isExact = difference === 0;

  const handleAmountChange = (v: string) => {
    setActualBalanceInput(v);
    setLakhConverted(false);
    setError('');
  };

  // [v7.5.60 M-11] Idempotent lakh multiply (DebtModal pattern): a second
  // tap does nothing, and a value already at kyat scale (>= 100,000) is
  // refused with a message instead of exploding to billions.
  const handleMultiplyLakh = () => {
    const res = lakhMultiplyGuard(actualBalanceInput, lakhConverted, lang);
    if (res.kind === 'refused') {
      setError(res.message);
      return;
    }
    if (res.kind !== 'ok') return;
    setActualBalanceInput(res.value);
    setLakhConverted(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isNaN(actualBalance)) return;

    // [v7.6.84] A correction asserts a present/past fact: a future
    // date is incoherent (the balance changes the instant the user
    // saves). Block it with an inline form error, beside the Confirm
    // button, and write nothing. Empty/invalid input normalizes to
    // today through getLocalDateString's own fallback.
    const pickedDate = getLocalDateString(adjustmentDate);
    if (pickedDate > getLocalDateString()) {
      setError(
        lang === 'my'
          ? 'အနာဂတ် ရက်စွဲနဲ့ စာရင်းညှိလို့ မရပါ — ဒီနေ့ ဒါမှမဟုတ် အတိတ်ရက်စွဲ ရွေးပါ'
          : 'A future date cannot be used for a balance adjustment — pick today or a past date.'
      );
      return;
    }

    onReconcile(selectedWalletId, actualBalance, note.trim() || undefined, pickedDate);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fadeIn">
      <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-5 sm:p-6 bg-gradient-to-r from-indigo-900 via-indigo-950 to-slate-900 text-white flex items-center justify-between relative">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center shadow-inner shrink-0">
              <Scale className="w-5 h-5 text-indigo-300" />
            </div>
            <div className="min-w-0">
              <h2 className="text-lg sm:text-xl font-bold tracking-tight">
                {lang === 'my' ? 'လက်ကျန်ငွေ စာရင်းညှိခြင်း (Reconcile)' : 'Balance Reconciliation'}
              </h2>
              <p className="text-xs text-indigo-200 mt-0.5">
                {lang === 'my'
                  ? 'လက်ထဲရှိ အမှန်တကယ်ငွေနှင့် စာရင်းရှိငွေ ကွာဟချက်ကို ညှိယူပါ'
                  : 'Align your actual real-world money with recorded balances'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Body */}
        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-5 overflow-y-auto overflow-x-hidden flex-1">
          {/* Step 1: Select Wallet */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
              <WalletIcon className="w-3.5 h-3.5 text-indigo-600" />
              <span>{lang === 'my' ? 'ညှိယူမည့် ပိုက်ဆံအိတ် / အကောင့်:' : 'Select Target Wallet:'}</span>
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {wallets.map((w) => {
                const isSelected = selectedWalletId === w.id;
                return (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() => {
                      setSelectedWalletId(w.id);
                      setActualBalanceInput(w.balance.toString());
                      setLakhConverted(false);
                      setError('');
                    }}
                    className={`p-2.5 rounded-xl text-left border transition-all flex flex-col justify-between min-w-0 cursor-pointer active:scale-95 ${
                      isSelected
                        ? 'bg-indigo-50/80 border-indigo-600 ring-2 ring-indigo-500/20'
                        : 'bg-white border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-1.5">
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: w.color || '#6366F1' }}
                      />
                      <span className="text-xs font-bold text-slate-900 truncate min-w-0">
                        {lang === 'my' ? w.name : w.nameEn}
                      </span>
                    </div>
                    <div className="text-[11px] font-semibold text-slate-500 mt-1 font-mono break-words">
                      {formatMMK(w.balance)}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Current vs Actual Balance Card */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/90 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200/80 pb-3">
              <span className="text-xs text-slate-500 font-medium min-w-0">
                {lang === 'my' ? 'စာရင်းတွင် မှတ်ထားသော လက်ကျန်ငွေ:' : 'Currently Recorded Balance:'}
              </span>
              <span className="text-sm font-bold text-slate-800 font-mono shrink-0">
                {formatMMK(currentBalance)}
              </span>
            </div>

            {/* Input Real Amount */}
            <div>
              <div className="flex items-center justify-between flex-wrap gap-x-2 gap-y-1 mb-1">
                <label className="block text-xs font-bold text-slate-800 min-w-0">
                  {lang === 'my'
                    ? 'လက်ထဲရှိ အမှန်တကယ် လက်ကျန်ငွေ (Actual Amount):'
                    : 'Actual Real-World Cash / Bank Amount:'}
                </label>
                <button
                  type="button"
                  onClick={() => { setActualBalanceInput(calculatedBalanceFromTxs.toString()); setLakhConverted(false); setError(''); }}
                  className="text-[11px] font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 cursor-pointer bg-indigo-50 hover:bg-indigo-100 px-2 py-0.5 rounded-md transition-colors min-w-0"
                  title={lang === 'my' ? 'မှတ်တမ်းများအရ တွက်ချက်ထားသော လက်ကျန်ငွေဖြင့် အစားထိုးထည့်မည်' : 'Autofill calculated sum of transactions'}
                >
                  <Calculator className="w-3 h-3 shrink-0" />
                  <span>
                    {lang === 'my' ? 'မှတ်တမ်းများအရ:' : 'From Records:'} {formatMMK(calculatedBalanceFromTxs)}
                  </span>
                </button>
              </div>
              <div className="relative">
                <input
                  type="text"
                  inputMode="decimal"
                  required
                  value={actualBalanceInput}
                  onChange={(e) => handleAmountChange(e.target.value)}
                  placeholder="0"
                  className="w-full pl-4 pr-16 py-3 text-lg font-bold font-mono text-slate-900 bg-white border-2 border-indigo-300 focus:border-indigo-600 focus:ring-3 focus:ring-indigo-100 rounded-xl outline-none transition-all"
                />
                <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                  MMK
                </span>
              </div>

              {/* Quick Presets & Lakhs Converter Helper */}
              <div className="flex items-center gap-1.5 flex-wrap pt-2">
                <button
                  type="button"
                  onClick={handleMultiplyLakh}
                  disabled={lakhConverted}
                  className={`px-2.5 py-1 text-xs font-bold border rounded-lg transition-all active:scale-95 shadow-2xs ${lakhConverted ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed' : 'bg-amber-50 hover:bg-amber-100 text-amber-900 border-amber-300 cursor-pointer'}`}
                  title={lang === 'my' ? 'ရိုက်ထည့်ထားသော ဂဏန်းအား ၁ သိန်း (x 100,000) ဖြင့် မြှောက်မည် — တစ်ကြိမ်သာ အလုပ်လုပ်ပါသည်' : 'Multiply by 1 Lakh (x100,000) — works once per edit'}
                >
                  ✨ {lang === 'my' ? 'သိန်း (x100,000)' : 'Lakhs (x100k)'}
                </button>
                <button
                  type="button"
                  onClick={() => setActualBalanceInput('0')}
                  className="px-2 py-1 text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-all cursor-pointer"
                >
                  {lang === 'my' ? '၀ ကျပ်' : '0 MMK'}
                </button>
                <button
                  type="button"
                  onClick={() => setActualBalanceInput('100000')}
                  className="px-2 py-1 text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-all cursor-pointer"
                >
                  {lang === 'my' ? '၁ သိန်း' : '1 Lakh'}
                </button>
                <button
                  type="button"
                  onClick={() => setActualBalanceInput('500000')}
                  className="px-2 py-1 text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-all cursor-pointer"
                >
                  {lang === 'my' ? '၅ သိန်း' : '5 Lakhs'}
                </button>
                <button
                  type="button"
                  onClick={() => setActualBalanceInput('1000000')}
                  className="px-2 py-1 text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-all cursor-pointer"
                >
                  {lang === 'my' ? '၁၀ သိန်း' : '10 Lakhs'}
                </button>
                {actualBalance > 0 && getAmountDisplayMode() === 'lakh' && (
                  <span className="text-[11px] font-bold text-emerald-700 font-mono ml-auto">
                    ≈ {(actualBalance / 100000).toLocaleString(undefined, { maximumFractionDigits: 4 })} {lang === 'my' ? 'သိန်း' : 'Lakhs'}
                  </span>
                )}
              </div>
            </div>

            {/* Difference / Discrepancy Indicator */}
            <div
              className={`p-3 rounded-xl border flex items-center justify-between text-xs transition-all ${
                isExact
                  ? 'bg-slate-100 border-slate-200 text-slate-600'
                  : isSurplus
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                  : 'bg-rose-50 border-rose-300 text-rose-900'
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                {isExact ? (
                  <Check className="w-4 h-4 text-slate-500 shrink-0" />
                ) : isSurplus ? (
                  <ArrowUpRight className="w-4 h-4 text-emerald-600 shrink-0" />
                ) : (
                  <ArrowDownRight className="w-4 h-4 text-rose-600 shrink-0" />
                )}
                <div className="min-w-0">
                  <div className="font-bold">
                    {isExact
                      ? lang === 'my'
                        ? 'ကွာဟချက် မရှိပါ (အတိအကျ ကိုက်ညီသည်)'
                        : 'No difference (Exact match)'
                      : isSurplus
                      ? lang === 'my'
                        ? 'စာရင်းထဲ ပိုနေသောငွေ (Surplus / +ဝင်ငွေညှိမည်)'
                        : 'Positive difference (Surplus / +Income)'
                      : lang === 'my'
                      ? 'စာရင်းထဲ လိုနေသောငွေ (Deficit / -ထွက်ငွေညှိမည်)'
                      : 'Negative difference (Deficit / -Expense)'}
                  </div>
                  <div className="text-[11px] opacity-80 mt-0.5">
                    {isExact
                      ? lang === 'my'
                        ? 'လက်ကျန်ငွေ ပြောင်းလဲရန် မလိုပါ'
                        : 'Balances are already equal'
                      : isSurplus
                      ? lang === 'my'
                        ? `စာရင်းထက် ${formatMMK(difference)} ပိုများနေပါသည်`
                        : `Actual is higher by ${formatMMK(difference)}`
                      : lang === 'my'
                      ? `စာရင်းထက် ${formatMMK(Math.abs(difference))} လျော့နည်းနေပါသည်`
                      : `Actual is lower by ${formatMMK(Math.abs(difference))}`}
                  </div>
                </div>
              </div>

              {!isExact && (
                <div className="text-sm font-bold font-mono shrink-0">
                  {isSurplus ? `+${formatMMK(difference)}` : `-${formatMMK(Math.abs(difference))}`}
                </div>
              )}
            </div>
          </div>

          {/* [v7.6.84] Adjustment date — the date the visible
              reconcile line carries. Default today (local); earlier
              dates allowed; future dates blocked on submit. Same
              icon + label + date-input shape as the entry form. */}
          <div className="flex items-center gap-3 p-3 rounded-2xl bg-slate-50 border border-slate-200/90">
            <div className="w-9 h-9 rounded-xl bg-blue-50 flex items-center justify-center shrink-0">
              <Calendar className="w-4 h-4 text-blue-600" />
            </div>
            <div className="flex-1 min-w-0">
              <label className="block text-xs font-bold text-slate-700">
                {lang === 'my' ? 'ညှိတဲ့ရက်စွဲ' : 'Adjustment date'}
              </label>
              <input
                type="date"
                value={adjustmentDate}
                onChange={(e) => {
                  setAdjustmentDate(e.target.value);
                  setError('');
                }}
                className="w-full text-sm font-bold bg-transparent border-0 focus:outline-none mt-0.5"
              />
            </div>
          </div>

          {/* [v7.6.73] One path only: every reconcile leaves a visible
              cat_reconcile line AND absorbs via initialBalance, so the
              note is always offered — never gated on a mode, and shown
              even when the balance is already exact. Same markup,
              classes, label and placeholder as before. */}
          <div className="p-3 bg-indigo-50/70 border border-indigo-200 rounded-xl space-y-2 animate-fadeIn">
            <label className="block text-[11px] font-semibold text-slate-700">
              {lang === 'my' ? 'မှတ်ချက် (Adjustment Note):' : 'Adjustment Note:'}
            </label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={lang === 'my' ? 'ဥပမာ - မေ့ကျန်ခဲ့သော ကော်ဖီဖိုး ညှိခြင်း' : 'e.g. Cash count reconcile'}
              className="w-full px-3 py-2 text-base rounded-xl bg-white border border-indigo-200 focus:border-indigo-500 focus:outline-none shadow-2xs"
            />
          </div>

          {/* [v7.5.60 M-11] Lakh-button refusal message (already-kyat value). */}
          {error && (
            <p className="text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
              ⚠️ {error}
            </p>
          )}

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {lang === 'my' ? 'မလုပ်တော့ပါ' : 'Cancel'}
            </button>
            <button
              type="submit"
              disabled={isNaN(actualBalance)}
              className="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 shadow-md shadow-indigo-600/20 active:scale-95 transition-all cursor-pointer disabled:opacity-50 flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <Check className="w-4 h-4 stroke-[2.5] shrink-0" />
              <span>{lang === 'my' ? 'အတည်ပြုမည်' : 'Confirm Reconciliation'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
