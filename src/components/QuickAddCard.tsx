// [v7.7.4] WiseFlow #5 — TYPED Quick Add (rule-based parser only;
// no voice, no LLM). The parser proposes; the user ALWAYS sees an
// editable confirm step (amount / type / category / note) and
// nothing is saved until Save is tapped. An ambiguous parse is
// flagged in plain words on the confirm step.
// TH/ZH render English (textOf fallback) — recorded residual.
import React, { useMemo, useState } from 'react';
import type { Category, Transaction, Wallet } from '../types';
import type { Lang } from '../utils/i18n';
import { nameOf, textOf, type DictFields } from '../utils/i18nText';
import { HeadingInfoButton, useHeadingInfo } from './HeadingInfo';
import { parseQuickAdd, burmeseToAsciiDigits, type QuickAddProposal } from '../utils/quickAddParse';
import { getLocalDateString } from '../utils/dateUtils';

export interface QuickAddCardProps {
  lang: Lang;
  categories: Category[];
  wallets: Wallet[];
  /** Existing creation path; returns the created id or null. */
  onCreate: (tx: Omit<Transaction, 'id' | 'createdAt'>) => string | null;
}

const T: Record<string, DictFields> = {
  title: { my: 'စာရိုက်ပြီး အမြန်ထည့်မည်', en: 'Quick add by typing' },
  explanation: {
    my: 'ဥပမာ — "ကော်ဖီ ၅၀၀၀"၊ "taxi 5,000"၊ "လစာ ၅ သိန်း"။ ဂဏန်းကို မြန်မာဂဏန်း၊ ကော်မာပါတဲ့ ဂဏန်း၊ k နှင့် သိန်း ပုံစံတို့ ဖတ်နိုင်ပါတယ်။ သိမ်းခါနီးမှာ အမြဲ ပြန်စစ်ပြီး ပြင်နိုင်ပါတယ် — အလိုအလျောက် မသိမ်းပါ။',
    en: 'For example — "coffee 5000", "taxi 5,000", "salary 5 lakh". Amounts can use Burmese numerals, commas, k, or lakh. You always check and can edit before saving — nothing saves automatically.',
  },
  placeholder: { my: 'ဥပမာ — ကော်ဖီ ၅၀၀၀', en: 'e.g. coffee 5000' },
  check: { my: 'စစ်ကြည့်မည်', en: 'Check' },
  currencyNote: {
    my: 'ဒီပမာဏကို အထက်ပါ ပိုက်ဆံအိတ်၏ ငွေကြေးဖြင့်ပဲ သိမ်းပါမည် — ကျပ်သို့ မပြောင်းပါ။',
    en: 'This amount is saved in the wallet currency above — it is not converted to kyat.',
  },
  checkAmount: {
    my: 'ပမာဏ ပုံစံ မမှန်နိုင်ပါ — ကော်မာ သို့မဟုတ် ဂဏန်း အရေအတွက်ကို သေချာ စစ်ပါ။',
    en: 'The amount looks unusual — please check the commas and number of digits carefully.',
  },
  note: { my: 'မှတ်ချက်', en: 'Note' },
  category: { my: 'ကဏ္ဍ', en: 'Category' },
  expense: { my: 'ထွက်ငွေ', en: 'Expense' },
  income: { my: 'ဝင်ငွေ', en: 'Income' },
  save: { my: 'သိမ်းမည်', en: 'Save' },
  cancel: { my: 'မလုပ်တော့ပါ', en: 'Cancel' },
  saved: { my: 'သိမ်းပြီးပါပြီ ✓', en: 'Saved ✓' },
  saveFail: {
    my: 'သိမ်း၍ မရပါ — ပိုက်ဆံအိတ်နှင့် ကန့်သတ်ချက်ကို စစ်ပြီး ပုံမှန်နည်းဖြင့် ထည့်ပါ။',
    en: 'Could not save — check the wallet and limits, then add it the usual way.',
  },
  twoAmounts: {
    my: 'ဂဏန်း နှစ်ခု တွေ့သည် — မှန်တဲ့ ပမာဏကို သေချာ စစ်ပါ။',
    en: 'Two numbers found — please check the amount carefully.',
  },
  noAmount: {
    my: 'ဂဏန်း မတွေ့ပါ — ပမာဏကို ကိုယ်တိုင် ထည့်ပါ။',
    en: 'No number found — please type the amount yourself.',
  },
  pickCategory: { my: 'ကဏ္ဍ ရွေးပါ', en: 'Choose a category' },
  wallet: { my: 'ပိုက်ဆံအိတ်', en: 'Wallet' },
};

/** Amount label follows the DEFAULT WALLET's currency (repair
 *  MED-4): the typed amount is saved unconverted into that
 *  wallet, so labelling it "kyat" for a THB/USD wallet would
 *  silently save the wrong money. */
export function quickAddAmountLabel(currency: string | undefined, lang: Lang): string {
  const cur = (currency || 'MMK').toUpperCase();
  if (lang === 'my') return cur === 'MMK' ? 'ငွေပမာဏ (ကျပ်)' : `ငွေပမာဏ (${cur})`;
  return cur === 'MMK' ? 'Amount (kyat)' : `Amount (${cur})`;
}

export const QuickAddCard: React.FC<QuickAddCardProps> = ({
  lang,
  categories,
  wallets,
  onCreate,
}) => {
  const info = useHeadingInfo();
  const [text, setText] = useState('');
  const [proposal, setProposal] = useState<QuickAddProposal | null>(null);
  const [amountText, setAmountText] = useState('');
  const [noteText, setNoteText] = useState('');
  const [type, setType] = useState<'income' | 'expense'>('expense');
  const [categoryId, setCategoryId] = useState('');
  const [result, setResult] = useState<'saved' | 'fail' | null>(null);
  const t = (key: string): string => textOf(T[key], lang);

  const wallet = useMemo(
    () => wallets.find((w) => w.isDefault) ?? wallets[0],
    [wallets],
  );
  const typedCategories = categories.filter((c) => c.type === type);

  const runParse = () => {
    const p = parseQuickAdd(text, categories);
    setProposal(p);
    setAmountText(p.amount !== null ? String(p.amount) : '');
    setNoteText(p.note);
    setType(p.type);
    setCategoryId(p.categoryId ?? '');
    setResult(null);
  };

  const amount = Number(burmeseToAsciiDigits(amountText).replace(/,/g, ''));
  const canSave =
    proposal !== null &&
    Number.isFinite(amount) &&
    amount > 0 &&
    categoryId !== '' &&
    // The chosen category must belong to the chosen type — after
    // flipping Expense/Income a stale category must not save.
    typedCategories.some((c) => c.id === categoryId) &&
    !!wallet;

  const save = () => {
    if (!canSave || !wallet) return;
    const id = onCreate({
      type,
      amount,
      category: categoryId,
      walletId: wallet.id,
      date: getLocalDateString(new Date()),
      note: noteText.trim() || undefined,
    });
    if (id) {
      setResult('saved');
      setProposal(null);
      setText('');
    } else {
      setResult('fail');
    }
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
      <div className="flex gap-2">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && text.trim()) runParse();
          }}
          placeholder={t('placeholder')}
          className="min-w-0 flex-1 min-h-[44px] border border-slate-200 rounded-xl px-3 text-sm focus:outline-none focus:border-violet-400 bg-white"
        />
        <button
          type="button"
          disabled={!text.trim()}
          onClick={runParse}
          className="min-h-[44px] px-4 rounded-xl bg-violet-600 hover:bg-violet-700 disabled:opacity-40 text-white font-bold text-sm cursor-pointer shrink-0"
        >
          {t('check')}
        </button>
      </div>

      {proposal && (
        <div className="border border-violet-100 bg-violet-50/50 rounded-xl p-3 space-y-2.5">
          {proposal.ambiguous && (
            <p className="text-[11px] font-bold text-amber-800 bg-amber-50 rounded-lg px-2 py-1.5 leading-relaxed">
              {proposal.reason === 'two-amounts'
                ? t('twoAmounts')
                : proposal.reason === 'check-amount'
                  ? t('checkAmount')
                  : t('noAmount')}
            </p>
          )}
          <div className="flex gap-2">
            {(['expense', 'income'] as const).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => {
                  setType(k);
                  // Clear a category that belongs to the other type.
                  if (!categories.some((c) => c.id === categoryId && c.type === k)) {
                    setCategoryId('');
                  }
                }}
                className={
                  'flex-1 min-h-[44px] rounded-xl font-bold text-sm cursor-pointer ' +
                  (type === k
                    ? k === 'income'
                      ? 'bg-emerald-600 text-white'
                      : 'bg-violet-600 text-white'
                    : 'bg-white border border-slate-200 text-slate-600')
                }
              >
                {t(k)}
              </button>
            ))}
          </div>
          {wallet && (
            <p className="text-[11px] text-slate-500">
              {t('wallet')}: <span className="font-bold text-slate-700">{nameOf(wallet, lang)}</span>
              {` (${(wallet.currency || 'MMK').toUpperCase()})`}
            </p>
          )}
          {wallet && (wallet.currency || 'MMK').toUpperCase() !== 'MMK' && (
            <p className="text-[11px] font-bold text-amber-800 bg-amber-50 rounded-lg px-2 py-1.5 leading-relaxed">
              {t('currencyNote')}
            </p>
          )}
          <label className="block space-y-1">
            <span className="text-[11px] font-bold text-slate-600">{quickAddAmountLabel(wallet?.currency, lang)}</span>
            <input
              type="text"
              value={amountText}
              onChange={(e) => setAmountText(e.target.value)}
              inputMode="decimal"
              autoComplete="off"
              className="w-full min-h-[44px] border border-slate-200 rounded-xl px-3 text-sm focus:outline-none focus:border-violet-400 bg-white"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-[11px] font-bold text-slate-600">{t('category')}</span>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="w-full min-h-[44px] border border-slate-200 rounded-xl px-3 text-sm focus:outline-none focus:border-violet-400 bg-white"
            >
              <option value="">{t('pickCategory')}</option>
              {typedCategories.map((c) => (
                <option key={c.id} value={c.id}>
                  {nameOf(c, lang)}
                </option>
              ))}
            </select>
          </label>
          <label className="block space-y-1">
            <span className="text-[11px] font-bold text-slate-600">{t('note')}</span>
            <input
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              className="w-full min-h-[44px] border border-slate-200 rounded-xl px-3 text-sm focus:outline-none focus:border-violet-400 bg-white"
            />
          </label>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={!canSave}
              onClick={save}
              className="flex-1 min-h-[44px] rounded-xl bg-amber-500 hover:bg-amber-600 disabled:opacity-40 text-white font-bold text-sm cursor-pointer"
            >
              {t('save')}
            </button>
            <button
              type="button"
              onClick={() => setProposal(null)}
              className="min-h-[44px] px-4 rounded-xl border border-slate-200 bg-white text-slate-600 font-bold text-sm cursor-pointer"
            >
              {t('cancel')}
            </button>
          </div>
        </div>
      )}
      {result === 'saved' && (
        <p className="text-xs font-bold text-emerald-700">{t('saved')}</p>
      )}
      {result === 'fail' && (
        <p className="text-xs text-rose-700 leading-relaxed">{t('saveFail')}</p>
      )}
    </div>
  );
};
