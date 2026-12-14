import React, { useState } from 'react';
import { CreditCard } from 'lucide-react';
import { Debt, Wallet as WalletType } from '../types';
import { formatMMK, formatLakhs, getAmountDisplayMode } from '../utils/formatters';
import { formatCurrency } from '../utils/currency';
import { parseMyanmarNumber } from '../utils/myanmarDigits';
import { getLocalDateString } from '../utils/dateUtils';
import { lakhMultiplyGuard } from '../utils/lakhMultiply';
import type { Lang } from '../utils/i18n';
import { nameOf, pick, pickTpl } from '../utils/i18nText';
import { debtDirectionChip, debtDirectionText } from '../utils/debtDirectionColor';
import { useModalDismiss } from '../hooks/useModalDismiss';
import { SaveMorphButton } from './motion/SaveMorphButton';

interface RepaymentModalProps {
  isOpen: boolean;
  debt: Debt | null;
  editingRepayment?: { id: string; amount: number; date: string; walletId: string; note?: string } | null;
  wallets: WalletType[];
  lang: Lang;
  onClose: () => void;
  onSubmit: (debtId: string, amount: number, date: string, walletId: string, note?: string, repaymentId?: string) => void;
  // [v7.6.69] The global wallet pick (App): when set, the form
  // opens on the PICKED wallet (new repayment and edit alike).
  // Without it the form keeps today's debt's-own-wallet default.
  initialWalletId?: string;
}

export const RepaymentModal: React.FC<RepaymentModalProps> = ({
  isOpen,
  debt,
  editingRepayment,
  wallets,
  lang,
  onClose,
  onSubmit,
  initialWalletId,
}) => {
  const remaining = debt ? Math.max(0, debt.totalAmount - debt.paidAmount) : 0;
  const maxAllowedAmount = editingRepayment ? remaining + editingRepayment.amount : remaining;
  const [amount, setAmount] = useState(remaining.toString());
  const [date, setDate] = useState(() => getLocalDateString());
  const [walletId, setWalletId] = useState(wallets[0]?.id || 'cash');
  const [note, setNote] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  // [v7.5.60 S-41] Same idempotent lakh guard as DebtModal: true once
  // the field holds kyat (converted, or an edited repayment's stored
  // total). A manual edit clears it.
  const [lakhConverted, setLakhConverted] = useState(false);
  const { backdropProps } = useModalDismiss(onClose, isOpen && !!debt);

  React.useEffect(() => {
    if (isOpen && debt) {
      // [v7.6.69] A valid global pick opens the form on the PICKED
      // wallet; without one the branches below keep today's
      // repayment's-own / debt's-own wallet defaults.
      const pickedWalletId =
        initialWalletId && wallets.some((w) => w.id === initialWalletId)
          ? initialWalletId
          : null;
      if (editingRepayment) {
        setAmount(editingRepayment.amount.toString());
        setLakhConverted(true);
        setDate(editingRepayment.date ? getLocalDateString(editingRepayment.date) : getLocalDateString());
        setWalletId(pickedWalletId || editingRepayment.walletId || wallets[0]?.id || 'cash');
        setNote(editingRepayment.note || '');
      } else {
        const rem = Math.max(0, debt.totalAmount - debt.paidAmount);
        setAmount(rem.toString());
        setLakhConverted(true);
        setDate(getLocalDateString());
        // [v7.5.55 D12] Default to the debt's own wallet so the repayment
        // uses the same currency as the debt.
        setWalletId(pickedWalletId || debt.walletId || wallets[0]?.id || 'cash');
        setNote('');
      }
      setError('');
      setIsSubmitting(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, debt?.id, editingRepayment?.id, initialWalletId]);

  if (!isOpen || !debt) return null;

  const isEditing = !!editingRepayment;
  const isReceivable = debt.type === 'receivable';
  // [v7.5.55 D12] The debt's currency: explicit field, else its wallet's
  // currency. All amounts in this modal are in this currency.
  const debtWallet = wallets.find((w) => w.id === debt.walletId);
  const debtCurrency = debt.currency || debtWallet?.currency || 'MMK';
  const selectedWallet = wallets.find((w) => w.id === walletId);
  const walletCurrencyMismatch =
    !!selectedWallet?.currency && selectedWallet.currency !== debtCurrency;
  const parsedAmount = parseMyanmarNumber(amount);

  // [v7.5.60 S-41] Lakh helpers — same contract as DebtModal: the
  // multiply button works once per manual edit and refuses kyat-scale
  // values (>= 100,000); "+1 သိန်း" adds 1 lakh while the field holds
  // lakhs, 100,000 kyat once it holds kyat.
  const handleAmountChange = (v: string) => {
    setAmount(v);
    setLakhConverted(false);
  };
  const handleMultiplyLakh = () => {
    const res = lakhMultiplyGuard(amount, lakhConverted, lang);
    if (res.kind === 'refused') {
      setError(res.message);
      return;
    }
    if (res.kind !== 'ok') return;
    setError('');
    setAmount(res.value);
    setLakhConverted(true);
  };
  const handleAddOneLakh = () => {
    const val = parseMyanmarNumber(amount) || 0;
    setAmount(String(lakhConverted ? val + 100000 : val + 1));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    // [v7.5.55 D29] Validation failures show a Burmese message, never a
    // silent return. Myanmar digits (၀-၉) accepted.
    const num = parseMyanmarNumber(amount);
    if (!num || num <= 0) {
      setError(pick('ဆပ်မည့် ပမာဏ မှန်ကန်စွာ ထည့်ပါ (0 ထက် ကြီးရမည်)', 'Please enter a valid amount greater than 0', lang));
      return;
    }
    if (num > maxAllowedAmount) {
      setError(
        pickTpl('ဤအကြွေးအတွက် အများဆုံး {0} အထိသာ ဆပ်နိုင်ပါသည် (ကျန်ငွေ ကန့်သတ်ချက်)', 'You can pay at most {0} for this debt (remaining balance cap)', lang, formatMMK(maxAllowedAmount))
      );
      return;
    }
    setError('');

    setIsSubmitting(true);
    try {
      onSubmit(debt.id, num, date, walletId, note.trim() || undefined, editingRepayment?.id);
    } finally {
      onClose();
      setIsSubmitting(false);
    }
  };

  return (
    <div
      {...backdropProps}
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto overflow-x-hidden"
    >
      <div className="bg-white w-full max-w-md rounded-2xl sm:rounded-3xl shadow-2xl border border-slate-200 overflow-hidden my-auto max-h-[95vh] flex flex-col">
        <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2 min-w-0">
            <CreditCard className={`w-5 h-5 shrink-0 ${debtDirectionText(isReceivable ? 'receivable' : 'payable')}`} />
            <h2 className="font-bold text-lg text-slate-900 min-w-0">
              {/* [v7.5.60 N-18] Editing says so — it used to read like a
                  new entry ("ငွေဆပ်မှတ်တမ်း သွင်းခြင်း"). */}
              {isEditing
                ? (pick('ငွေဆပ်မှတ်တမ်း ပြင်ဆင်ခြင်း', 'Edit Repayment Record', lang))
                : (pick('ငွေဆပ်မှတ်တမ်း သွင်းခြင်း', 'Record Debt Payment', lang))}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full text-slate-400 hover:bg-slate-100 flex items-center justify-center font-bold shrink-0"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 sm:p-6 overflow-y-auto overflow-x-hidden space-y-4 text-base sm:text-sm">
          {/* Target Debt Snapshot */}
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="font-bold text-sm text-slate-900 min-w-0 truncate">{debt.personName}</span>
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                  isReceivable ? debtDirectionChip('receivable') : debtDirectionChip('payable')
                }`}
              >
                {isReceivable
                  ? (pick('ရရန်ရှိသူ', 'Borrower', lang))
                  : (pick('ပေးရန်ရှိသူ', 'Lender', lang))}
              </span>
            </div>

            <div className="flex items-center justify-between text-xs text-slate-600 pt-1">
              <span className="min-w-0">{pick('မူလပမာဏ:', 'Total Debt:', lang)} {formatCurrency(debt.totalAmount, debtCurrency)}</span>
              <span className="min-w-0 text-right">{pick('ဆပ်ပြီးငွေ:', 'Paid:', lang)} {formatCurrency(debt.paidAmount, debtCurrency)}</span>
            </div>

            <div className="flex items-center justify-between text-xs font-bold text-slate-900 border-t border-slate-200/80 pt-1">
              <span className="min-w-0">{pick('လက်ကျန်ငွေ:', 'Current Remaining:', lang)}</span>
              <span className={debtDirectionText(isReceivable ? 'receivable' : 'payable') + ' shrink-0'}>
                {formatCurrency(remaining, debtCurrency)}
              </span>
            </div>
          </div>

          {/* Amount Input */}
          <div>
            <label className="block text-slate-700 font-semibold mb-1">
              {pickTpl('ယခုဆပ်သည့် ပမာဏ ({0}):', 'Payment Amount ({0}):', lang, debtCurrency)}
            </label>
            <input
              type="text"
              inputMode="decimal"
              required
              autoFocus
              max={maxAllowedAmount}
              value={amount}
              onChange={(e) => handleAmountChange(e.target.value)}
              className="w-full text-xl font-bold py-2.5 px-4 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500"
            />
            {/* [v7.5.60 S-41] Live lakh preview + lakh buttons (DebtModal
                parity). Preview is MMK-only; the buttons work in the
                debt's currency units like DebtModal's. */}
            {debtCurrency === 'MMK' && getAmountDisplayMode() === 'lakh' && !isNaN(parsedAmount) && parsedAmount > 0 && (
              <p className={`text-[11px] font-bold mt-1 ${debtDirectionText(isReceivable ? 'receivable' : 'payable')}`}>
                ≈ {formatLakhs(parsedAmount, lang)}
              </p>
            )}
            <div className="flex flex-wrap items-center gap-1.5 pt-1.5">
              <span className="text-[11px] font-semibold text-slate-500">{pick('မြန်ဆန် သက်သာ:', 'Quick:', lang)}</span>
              <button
                type="button"
                onClick={handleMultiplyLakh}
                disabled={lakhConverted}
                className={`px-2.5 py-1 border rounded-lg text-xs font-bold transition-all active:scale-95 shadow-2xs ${
                  lakhConverted
                    ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
                    : 'bg-amber-50 hover:bg-amber-100 text-amber-900 border-amber-300 cursor-pointer'
                }`}
                title={pick('ရိုက်ထည့်ထားသော ဂဏန်း (သိန်း) အား ၁ သိန်း (x 100,000) ဖြင့် မြှောက်မည် — တစ်ကြိမ်သာ အလုပ်လုပ်ပါသည်', 'Multiply the typed number (in lakhs) by 100,000 — works once per edit', lang)}
              >
                ✨ သိန်း (x100,000)
              </button>
              <button
                type="button"
                onClick={handleAddOneLakh}
                className="px-2 py-0.5 bg-yellow-50 hover:bg-yellow-100 text-yellow-700 border border-yellow-200 rounded-lg text-xs font-bold cursor-pointer active:scale-95"
              >
                +1 သိန်း
              </button>
            </div>
            {!isNaN(parsedAmount) && parsedAmount > maxAllowedAmount && (
              <p className="text-[11px] font-semibold text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-2 py-1 mt-1">
                {pickTpl('ကျန်ငွေ {0} ထက် ပိုမဆပ်နိုင်ပါ — အများဆုံးပမာဏအထိသာ မှတ်တမ်းတင်ပါမည်', 'You cannot pay more than the remaining {0}', lang, formatCurrency(maxAllowedAmount, debtCurrency))}
              </p>
            )}
            {walletCurrencyMismatch && (
              <p className="text-[11px] font-semibold text-slate-600 bg-slate-50 border border-slate-200 rounded-lg px-2 py-1 mt-1">
                {/* [v7.6.75 4-F7] The repayment record stays in the
                    debt's currency, but the wallet entry is
                    converted to the wallet's currency. */}
                {pickTpl('မှတ်ချက် — ဆပ်ငွေမှတ်တမ်းကို အကြွေး၏ ငွေကြေး ({0}) ဖြင့် သိမ်းပြီး၊ ပိုက်ဆံအိတ်ထဲဝင်ငွေကိုမူ ထို ပိုက်ဆံအိတ်၏ ငွေကြေးဖြင့် ပြောင်းလဲ သိမ်းပါမည်', 'Note — the repayment record stays in the debt\'s currency ({0}); the wallet entry is converted to the wallet\'s currency', lang, debtCurrency)}
              </p>
            )}
            <div className="flex items-center justify-between text-[11px] text-slate-500 mt-1">
              <button
                type="button"
                onClick={() => { setAmount(remaining.toString()); setLakhConverted(true); }}
                className={`${debtDirectionText(isReceivable ? 'receivable' : 'payable')} hover:underline font-semibold`}
              >
                {pick('အကြွေးအားလုံးဆပ်မည်', 'Pay full balance', lang)}
              </button>
              {/* [v7.5.55 D32] "Pay 50%" is always shown now — it used to be
                  hidden for small debts (remaining <= 50000) with no reason given. */}
              <button
                type="button"
                onClick={() => { setAmount((Math.round(remaining / 2)).toString()); setLakhConverted(true); }}
                className="text-slate-600 hover:underline"
              >
                {pick('တစ်ဝက်ဆပ်မည် (50%)', 'Pay 50%', lang)}
              </button>
            </div>
          </div>

          {/* Payment Account and Date */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="min-w-0">
              <label className="block text-slate-700 font-semibold mb-1">
                {pick('ငွေလွှဲပြောင်း/လက်ခံသည့် အကောင့်:', 'Wallet / Account:', lang)}
              </label>
              <select
                value={walletId}
                onChange={(e) => setWalletId(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-800"
              >
                {wallets.map((w) => (
                  <option key={w.id} value={w.id}>
                    {nameOf(w, lang)} ({formatCurrency(w.balance, w.currency || 'MMK')})
                  </option>
                ))}
              </select>
            </div>

            <div className="min-w-0">
              <label className="block text-slate-700 font-semibold mb-1">
                {pick('ရက်စွဲ:', 'Date:', lang)}
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-800"
              />
            </div>
          </div>

          {/* Note Input */}
          <div>
            <label className="block text-slate-700 font-semibold mb-1">
              {pick('မှတ်ချက်:', 'Note:', lang)}
            </label>
            <input
              type="text"
              placeholder={pick('ဥပမာ - KPay မှတစ်ဆင့် လွှဲပေးသည်', 'e.g. Paid via KPay transaction', lang)}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
            />
          </div>

          {error && (
            <p className="text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
              ⚠️ {error}
            </p>
          )}

          {/* Submit */}
          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 text-sm">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-medium shrink-0 whitespace-nowrap"
            >
              {pick('မလုပ်တော့ပါ', 'Cancel', lang)}
            </button>
            <SaveMorphButton
              id="repayment-submit-btn"
              type="submit"
              disabled={isSubmitting}
              isSaving={isSubmitting}
              idleLabel={isEditing ? pick('ပြင်ဆင်ချက် သိမ်းမည်', 'Save Changes', lang) : pick('ငွေဆပ်မှတ်မည်', 'Save Repayment', lang)}
              savingLabel={pick('သိမ်းဆည်းနေပါသည်...', 'Saving...', lang)}
              className={`px-6 py-2.5 rounded-xl text-white font-bold shadow-xs transition-all flex items-center justify-center gap-2 shrink-0 whitespace-nowrap ${
                isSubmitting
                  ? 'bg-violet-400 cursor-not-allowed'
                  : 'bg-violet-600 hover:bg-violet-700 cursor-pointer'
              }`}
            />
          </div>
        </form>
      </div>
    </div>
  );
};
