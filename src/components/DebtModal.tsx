import React, { useState } from 'react';
import { m, useReducedMotion } from 'motion/react';
import { POP_SPRING, REDUCED_TWEEN } from './motion/motionPresets';
import { useModalDismiss } from '../hooks/useModalDismiss';
import { HandCoins, ArrowDownLeft, ArrowUpRight, Phone, Wallet } from 'lucide-react';
import { Debt, DebtType, Wallet as WalletType } from '../types';
import { formatCurrency } from '../utils/currency';
import { formatLakhs, getAmountDisplayMode } from '../utils/formatters';
import { parseMyanmarNumber } from '../utils/myanmarDigits';
import { getLocalDateString } from '../utils/dateUtils';
import type { Lang } from '../utils/i18n';
import { nameOf, pick, pickTpl } from '../utils/i18nText';
import { debtDirectionFill, debtDirectionText } from '../utils/debtDirectionColor';
import { SegmentedPill } from './motion/SegmentedPill';
import { seedDebtWalletId, debtCurrencyChangeBlocked } from '../utils/dataSafety';
import { SaveMorphButton } from './motion/SaveMorphButton';

interface DebtModalProps {
  isOpen: boolean;
  wallets: WalletType[];
  lang: Lang;
  onClose: () => void;
  onSubmit: (debt: Omit<Debt, 'id' | 'paidAmount' | 'repayments' | 'status' | 'createdAt'>) => void;
  // [v7.5.55 D28] Edit mode. App wiring (coordinator): pass editingDebt +
  // onUpdate={handleUpdateDebt} — DebtModal stays inert for edits until then.
  editingDebt?: Debt | null;
  onUpdate?: (debt: Debt) => void;
  // [v7.6.69] The global wallet pick (App). [v7.7.76 AM-05] It
  // seeds NEW debts only: an edit always opens on the debt's own
  // wallet, so opening the form can never move a debt or
  // reinterpret its amount in the picked wallet's currency.
  initialWalletId?: string;
}

export const DebtModal: React.FC<DebtModalProps> = ({
  isOpen,
  wallets,
  lang,
  onClose,
  onSubmit,
  editingDebt,
  onUpdate,
  initialWalletId,
}) => {
  const { backdropProps } = useModalDismiss(onClose); // [v7.7.2 F-03]
  const prefersReduced = useReducedMotion();
  const [type, setType] = useState<DebtType>('receivable');
  const [personName, setPersonName] = useState('');
  const [phone, setPhone] = useState('');
  const [totalAmount, setTotalAmount] = useState('');
  const [startDate, setStartDate] = useState(() => getLocalDateString());
  const [dueDate, setDueDate] = useState('');
  const [walletId, setWalletId] = useState(wallets[0]?.id || 'cash');
  const [note, setNote] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  // [v7.5.55 D8] Reset ALL fields on every open (the modal stays mounted, so
  // the old code re-opened pre-filled with the previous debt). The wallet is
  // re-derived on open too, so a deleted first wallet cannot leave a dead id.
  React.useEffect(() => {
    if (!isOpen) return;
    setIsSubmitting(false);
    setError('');
    // [v7.6.69] A valid global pick opens a NEW debt on the picked
    // wallet. [v7.7.76 AM-05] An edit ignores the pick and seeds
    // the debt's own wallet (see seedDebtWalletId).
    const pickedWalletId =
      initialWalletId && wallets.some((w) => w.id === initialWalletId)
        ? initialWalletId
        : null;
    if (editingDebt) {
      setType(editingDebt.type);
      setPersonName(editingDebt.personName);
      setPhone(editingDebt.phone || '');
      setTotalAmount(String(editingDebt.totalAmount));
      setStartDate(editingDebt.startDate || getLocalDateString());
      setDueDate(editingDebt.dueDate || '');
      setWalletId(seedDebtWalletId({
        editingWalletId: editingDebt.walletId,
        initialWalletId,
        walletIds: wallets.map((w) => w.id),
      }));
      setNote(editingDebt.note || '');
    } else {
      setType('receivable');
      setPersonName('');
      setPhone('');
      setTotalAmount('');
      setStartDate(getLocalDateString());
      setDueDate('');
      setWalletId(pickedWalletId || wallets[0]?.id || 'cash');
      setNote('');
    }
  }, [isOpen, editingDebt, initialWalletId]);
  // NOTE: `wallets` is intentionally not a dep — the reset must run only
  // when the modal opens (or the edited debt changes), never mid-edit.

  if (!isOpen) return null;

  const isEditing = !!editingDebt;
  // [v7.5.55 D12] The debt's currency is its wallet's currency, shown in the
  // label and stored on the debt (Debt.currency). Falls back to the stored
  // currency when the wallet was deleted.
  const selectedWallet = wallets.find((w) => w.id === walletId);
  // [v7.5.56 B] The debt form must say so when the chosen wallet is shared.
  const isSharedSelectedWallet =
    !!selectedWallet &&
    (!!selectedWallet.isSharedFromOther || (selectedWallet.sharedWith?.length || 0) > 0);
  const currencyCode = selectedWallet?.currency || editingDebt?.currency || 'MMK';

  const handleAmountChange = (v: string) => {
    setTotalAmount(v);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    // [v7.5.55 D29] Validation failures show a Burmese message, never a
    // silent return. Myanmar digits (၀-၉) accepted.
    const amount = parseMyanmarNumber(totalAmount);
    if (!amount || amount <= 0) {
      setError(pick('စုစုပေါင်း အကြွေးပမာဏ မှန်ကန်စွာ ထည့်ပါ (0 ထက် ကြီးရမည်)', 'Please enter a valid total amount greater than 0', lang));
      return;
    }
    if (!personName.trim()) {
      setError(pick('လူအမည် / ဆိုင်အမည် ထည့်သွင်းပါ', 'Please enter the person / business name', lang));
      return;
    }
    if (!startDate) {
      setError(pick('စတင်သည့်ရက်စွဲ ရွေးချယ်ပါ', 'Please choose a start date', lang));
      return;
    }
    // [v7.7.76 AM-05] An explicit move to a different-currency
    // wallet would silently reinterpret the amount, paid amount
    // and repayments — no existing flow converts a whole debt
    // history, so block the save plainly instead.
    if (debtCurrencyChangeBlocked({
      isEditing: !!editingDebt,
      originalCurrency: editingDebt?.currency
        || wallets.find((w) => w.id === editingDebt?.walletId)?.currency,
      selectedCurrency: selectedWallet?.currency || editingDebt?.currency,
    })) {
      setError(pick('ငွေကြေးအမျိုးအစား မတူသော ပိုက်ဆံအိတ်သို့ အကြွေးကို ရွှေ့၍ မရပါ — ပမာဏနှင့် ပြန်ဆပ်ထားသည်များ အဓိပ္ပာယ် ပြောင်းသွားပါမည်။ ငွေကြေးတူ ပိုက်ဆံအိတ် ရွေးပါ သို့မဟုတ် မူလပိုက်ဆံအိတ်တွင်ပဲ ထားပါ။', 'A debt cannot be moved to a wallet in a different currency — the amount and repayments would change meaning. Choose a same-currency wallet, or keep the original wallet.', lang));
      return;
    }
    setError('');

    setIsSubmitting(true);
    try {
      if (isEditing && editingDebt && onUpdate) {
        onUpdate({
          ...editingDebt,
          type,
          personName: personName.trim(),
          phone: phone.trim() || undefined,
          totalAmount: amount,
          startDate,
          dueDate: dueDate || undefined,
          walletId,
          currency: currencyCode,
          note: note.trim() || undefined,
        });
      } else {
        onSubmit({
          type,
          personName: personName.trim(),
          phone: phone.trim() || undefined,
          totalAmount: amount,
          startDate,
          dueDate: dueDate || undefined,
          walletId,
          currency: currencyCode,
          note: note.trim() || undefined,
        });
      }
    } finally {
      onClose();
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 touch-none overscroll-none animate-fadeIn" {...backdropProps}>
      <div className="bg-white w-full max-w-lg rounded-2xl sm:rounded-3xl shadow-2xl border border-slate-200 overflow-hidden my-auto max-h-[90vh] sm:max-h-[88vh] flex flex-col pointer-events-auto animate-scaleUp">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between shrink-0 bg-white z-10">
          <div className="flex items-center gap-2 min-w-0">
            <HandCoins className="w-5 h-5 text-violet-600 shrink-0" />
            <h2 className="font-bold text-lg text-slate-900 min-w-0">
              {isEditing
                ? (pick('အကြွေး ပြင်ဆင်ခြင်း', 'Edit Debt / Loan', lang))
                : (pick('အကြွေး စာရင်းသစ် မှတ်တမ်းတင်ခြင်း', 'Record New Debt / Loan', lang))}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full text-slate-400 hover:bg-slate-100 flex items-center justify-center font-bold shrink-0"
          >
            ✕
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-4 sm:p-6 overflow-y-auto overflow-x-hidden space-y-4 flex-1 min-h-0 text-base sm:text-sm overscroll-contain touch-pan-y scroll-smooth [webkit-overflow-scrolling:touch]">
          {/* Debt Type Toggle: ရရန်ရှိ vs ပေးရန်ရှိ */}
          <SegmentedPill<'receivable' | 'payable'>
            ariaLabel={pick('အကြွေးအမျိုးအစား', 'Debt type', lang)}
            containerClassName="grid grid-cols-2 gap-2 bg-slate-100 p-1 rounded-xl"
            pillRadiusClassName="rounded-lg"
            value={type}
            onChange={(next) => setType(next)}
            options={[
              {
                id: 'receivable',
                activePillClassName: debtDirectionFill('receivable') + ' shadow-xs',
                activeTextClassName: 'text-white',
                inactiveTextClassName: 'text-slate-600 hover:text-slate-900',
                buttonClassName: 'py-2 px-3 font-bold flex items-center justify-center gap-1.5',
                label: (
                  <>
                    <ArrowDownLeft className="w-4 h-4 shrink-0" />
                    <span>{pick('သူများဆီက ရရန်ရှိ', 'Receivable (Lent)', lang)}</span>
                  </>
                ),
              },
              {
                id: 'payable',
                activePillClassName: 'bg-rose-700 shadow-xs',
                activeTextClassName: 'text-white',
                inactiveTextClassName: 'text-slate-600 hover:text-slate-900',
                buttonClassName: 'py-2 px-3 font-bold flex items-center justify-center gap-1.5',
                label: (
                  <>
                    <ArrowUpRight className="w-4 h-4 shrink-0" />
                    <span>{pick('သူများကို ပေးရန်ရှိ', 'Payable (Borrowed)', lang)}</span>
                  </>
                ),
              },
            ]}
          />

          {/* Amount Input */}
          <div>
            <label className="block text-slate-700 font-semibold mb-1">
              {pickTpl('စုစုပေါင်း အကြွေးပမာဏ ({0}):', 'Total Amount ({0}):', lang, currencyCode)}
            </label>
            <input
              type="text"
              inputMode="decimal"
              required
              autoFocus
              placeholder="0"
              value={totalAmount}
              onChange={(e) => handleAmountChange(e.target.value)}
              className="w-full text-xl sm:text-2xl font-bold py-2.5 px-4 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500"
            />
            <p className="text-[11px] text-slate-500 mt-1">
              {pickTpl('ဤပမာဏကို {0} ဖြင့် မှတ်တမ်းတင်ပါမည်{1}', 'This amount is recorded in {0}{2}', lang, currencyCode, selectedWallet ? ` (${nameOf(selectedWallet, lang)} ၏ ငွေကြေး)` : '', selectedWallet ? ` (currency of ${selectedWallet.nameEn})` : '')}
            </p>
            {/* [v7.5.60 S-41] Live lakh preview — what the typed kyat
                amount is in lakhs (display-only; input stays full kyat).
                Shown for MMK only; foreign currencies have no lakh unit. */}
            {currencyCode === 'MMK' && getAmountDisplayMode() === 'lakh' && (() => {
              const v = parseMyanmarNumber(totalAmount);
              return v > 0 ? (
                <p className={`text-[11px] font-bold mt-1 ${debtDirectionText('receivable')}`}>
                  ≈ {formatLakhs(v, lang)}
                </p>
              ) : null;
            })()}

          </div>

          {/* Person Name & Phone */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="min-w-0">
              <label className="block text-slate-700 font-semibold mb-1">
                {pick('လူအမည် / ဆိုင်အမည်:', 'Person / Business Name:', lang)}
              </label>
              <input
                type="text"
                required
                placeholder="ဥပမာ - ဦးမင်းသူ"
                value={personName}
                onChange={(e) => setPersonName(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>

            <div className="min-w-0">
              <label className="block text-slate-700 font-semibold mb-1">
                {pick('ဖုန်းနံပါတ် (မထည့်လည်းရ):', 'Phone Number (Optional):', lang)}
              </label>
              <input
                type="tel"
                placeholder="09..."
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>
          </div>

          {/* Dates: Start date & Due Date */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="min-w-0">
              <label className="block text-slate-700 font-semibold mb-1">
                {pick('စတင်သည့်ရက်စွဲ:', 'Start Date:', lang)}
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>

            <div className="min-w-0">
              <label className="block text-slate-700 font-semibold mb-1">
                {pick('ပြန်ဆပ်ရက် (မထည့်လည်းရ):', 'Due Date (Optional):', lang)}
              </label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>
          </div>

          {/* Wallet / Source */}
          <div>
            <label className="block text-slate-700 font-semibold mb-1">
              {pick('သက်ဆိုင်ရာ ပိုက်ဆံအိတ် / အကောင့်:', 'Wallet Account:', lang)}
            </label>
            <select
              value={walletId}
              onChange={(e) => setWalletId(e.target.value)}
              className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-800"
            >
              {/* [v7.7.76 AM-05] The debt's own wallet was deleted:
                  keep it visible and selected instead of silently
                  jumping to another wallet. */}
              {isEditing && !selectedWallet && walletId && (
                <option value={walletId}>
                  {pick('မူလပိုက်ဆံအိတ် (ဖျက်ပြီး)', 'Original wallet (deleted)', lang)} ({currencyCode})
                </option>
              )}
              {wallets.map((w) => (
                <option key={w.id} value={w.id}>
                  {nameOf(w, lang)} ({formatCurrency(w.balance, w.currency || 'MMK')})
                </option>
              ))}
            </select>
            {/* [v7.5.56 B] Shared wallet: the other member sees this debt read-only. */}
            {isSharedSelectedWallet && (
              <p className="text-[11px] font-semibold text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 mt-2">
                {pick('⚠️ ဤပိုက်ဆံအိတ်ကို မျှဝေထားပါသည် — အခြားအဖွဲ့ဝင်က ဤအကြွေးကို မြင်ရပါမည် (ဖတ်ရန်သာ၊ ပြင်/ဖျက်၍ မရပါ)', '⚠️ This wallet is shared — the other member will see this debt (read-only)', lang)}
              </p>
            )}
          </div>

          {/* Note Input */}
          <div>
            <label className="block text-slate-700 font-semibold mb-1">
              {pick('အကြောင်းအရာ / မှတ်ချက်:', 'Reason / Note:', lang)}
            </label>
            <input
              type="text"
              placeholder={pick('ဥပမာ - ဆိုင်ဖွင့်ရန် အရေးပေါ် ချေးထားငွေ', 'e.g. Emergency loan for business', lang)}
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

          {/* Footer Submit */}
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
              id="debt-submit-btn"
              type="submit"
              disabled={isSubmitting}
              isSaving={isSubmitting}
              idleLabel={
                isEditing
                  ? pick('ပြင်ဆင်ချက် သိမ်းမည်', 'Save Changes', lang)
                  : pick('အကြွေးမှတ်မည်', 'Save Debt Record', lang)
              }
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
