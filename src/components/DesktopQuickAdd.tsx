import React, { useEffect, useRef, useState } from 'react';
import { HandCoins, NotebookPen, PiggyBank, Plus, TrendingDown, TrendingUp } from 'lucide-react';
import type { Lang } from '../utils/i18n';
import { pick } from '../utils/i18nText';

// [v7.7.48] Desktop/tablet quick-add "+". The bottom pill (and its
// centre +) is `md:hidden` in App.tsx, so from 768px up there was
// no + menu at all — only a far-corner header "Add" and a rail
// "New Record", both of which opened one transaction form and
// neither of which offered Journal / Debt / Savings. This button
// is the SAME menu as the phone radial (PlayfulBottomNav): same
// five actions, same order, same labels, same colours, and the
// exact handlers App passes to the phone nav — including the
// Journal opt-in behaviour inside handleOpenJournalFromRadial
// (off = the Dashboard discover card, never a dead end).
// Parity with PlayfulBottomNav is pinned by
// utils/__tests__/desktopPlus7748.test.ts; the phone component is
// deliberately untouched so phone behaviour cannot move.
export interface DesktopQuickAddHandlers {
  journal: () => void;
  income: () => void;
  debt: () => void;
  expense: () => void;
  savings: () => void;
}

export const DesktopQuickAdd: React.FC<{
  lang: Lang;
  handlers: DesktopQuickAddHandlers;
  /** data attribute naming the surface, e.g. data-desktop-hero-add */
  dataAttr: string;
  sizeClassName?: string;
}> = ({ lang, handlers, dataAttr, sizeClassName = 'h-14 w-14' }) => {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const actions = [
    {
      id: 'journal',
      label: pick('မှတ်စု', 'Journal', lang),
      ariaLabel: pick('နေ့စဉ်မှတ်စု', 'Daily Notes journal', lang),
      icon: <NotebookPen className="w-4 h-4 shrink-0" />,
      className: 'bg-violet-600',
      onClick: handlers.journal,
    },
    {
      id: 'income',
      label: pick('ဝင်ငွေ', 'Income', lang),
      ariaLabel: pick('ဝင်ငွေ ထည့်မည်', 'Add income', lang),
      icon: <TrendingUp className="w-4 h-4 shrink-0" />,
      className: 'bg-emerald-600',
      onClick: handlers.income,
    },
    {
      id: 'debt',
      label: pick('အကြွေး', 'Debt', lang),
      ariaLabel: pick('အကြွေး ထည့်မည်', 'Add debt', lang),
      icon: <HandCoins className="w-4 h-4 shrink-0" />,
      className: 'bg-amber-600',
      onClick: handlers.debt,
    },
    {
      id: 'expense',
      label: pick('ထွက်ငွေ', 'Expense', lang),
      ariaLabel: pick('ထွက်ငွေ ထည့်မည်', 'Add expense', lang),
      icon: <TrendingDown className="w-4 h-4 shrink-0" />,
      className: 'bg-rose-600',
      onClick: handlers.expense,
    },
    {
      id: 'savings',
      label: pick('ငွေစု', 'Savings', lang),
      ariaLabel: pick('ငွေစု စုငွေအိုး', 'Savings pots', lang),
      icon: <PiggyBank className="w-4 h-4 shrink-0" />,
      className: 'bg-teal-600',
      onClick: handlers.savings,
    },
  ];

  return (
    // hidden below md: the exact breakpoint where App hides the
    // bottom pill (`bar-pin-bottom md:hidden`), so one + is always
    // on screen and never two.
    <div ref={rootRef} className="relative hidden shrink-0 md:block">
      <button
        type="button"
        {...{ [dataAttr]: 'true' }}
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={pick('မှတ်တမ်းအသစ် ထည့်မည်', 'Add new record', lang)}
        title={pick('မှတ်တမ်းအသစ် ထည့်မည်', 'Add new record', lang)}
        className={`${sizeClassName} flex items-center justify-center rounded-full border border-amber-300 bg-gradient-to-br from-amber-300 via-amber-400 to-amber-500 text-[#3A005D] shadow-lg shadow-black/25 transition-all hover:brightness-110 active:scale-95 cursor-pointer`}
      >
        <Plus className={`h-7 w-7 stroke-[2.75] transition-transform duration-200 ${open ? 'rotate-45' : ''}`} />
      </button>
      {open && (
        <div
          role="menu"
          data-desktop-quick-add-menu="true"
          className="absolute right-0 top-full z-50 mt-2 w-48 max-w-[calc(100vw-2rem)] rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xl"
        >
          {actions.map((action) => (
            <button
              key={action.id}
              type="button"
              role="menuitem"
              data-desktop-quick-add-action={action.id}
              aria-label={action.ariaLabel}
              title={action.ariaLabel}
              onClick={() => {
                setOpen(false);
                action.onClick();
              }}
              className="flex min-h-11 w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-sm font-bold text-slate-800 transition-colors hover:bg-slate-100 cursor-pointer"
            >
              <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-white ${action.className}`}>
                {action.icon}
              </span>
              <span className="min-w-0 truncate">{action.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
