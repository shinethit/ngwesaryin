import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, m, useReducedMotion } from 'motion/react';
import { HandCoins, NotebookPen, PiggyBank, TrendingDown, TrendingUp } from 'lucide-react';
import type { Lang } from '../../utils/i18n';
import { pick } from '../../utils/i18nText';
import { DOCK_SPRING, POP_SPRING, REDUCED_TWEEN } from './motionPresets';
import { SlidingPillBackdrop, useSegmentedPillRect } from './SegmentedPill';

// [Motion Phase B] Playful bottom nav (Inspora reference): black pill
// bar, the active item expands into a violet lit label (icon + text)
// that springs between sections, inactive items are icon-only. The
// centre FAB keeps the existing ClayFloatingCoinButton look and now
// opens radial Income / Expense / Debt actions instead of jumping
// straight into the default quick-entry type.

export interface PlayfulNavItem {
  id: string;
  label: string;
  title: string;
  active: boolean;
  icon: React.ReactNode;
  onClick: () => void;
  badge?: {
    count: number;
    title: string;
    ariaLabel: string;
    onClick: () => void;
  };
}

interface PlayfulBottomNavProps {
  lang: Lang;
  /** Items left of the FAB. */
  leftItems: PlayfulNavItem[];
  /** Items right of the FAB (last one is usually Menu). */
  rightItems: PlayfulNavItem[];
  fab: React.ReactNode;
  onAddIncome: () => void;
  onAddExpense: () => void;
  onAddDebt: () => void;
  // [v7.7.23] Journal + Savings entries beside Income/Expense/Debt.
  onOpenJournal?: () => void;
  onOpenSavings?: () => void;
  /** Settings > Customize: 'icon-text' expands active label, 'icon-only' never shows labels. */
  showLabels?: boolean;
}

const NavItemButton: React.FC<{
  item: PlayfulNavItem;
  showLabel: boolean;
  buttonRef: (el: HTMLButtonElement | null) => void;
}> = ({ item, showLabel, buttonRef }) => {
  const prefersReduced = useReducedMotion();
  return (
    <div className="relative">
      <m.button
        ref={buttonRef}
        type="button"
        onClick={item.onClick}
        whileTap={prefersReduced ? undefined : { scale: 0.92 }}
        transition={POP_SPRING}
        aria-label={item.label}
        aria-current={item.active ? 'page' : undefined}
        title={item.title}
        className={`relative z-10 flex min-h-11 items-center gap-1.5 rounded-full px-3 py-2 cursor-pointer ${
          item.active ? 'text-white font-semibold' : 'text-slate-400 hover:text-slate-200'
        }`}
      >
        <span className="shrink-0 [&>svg]:w-6 [&>svg]:h-6">{item.icon}</span>
        <m.span
          initial={false}
          animate={{
            width: item.active && showLabel ? 'auto' : 0,
            opacity: item.active && showLabel ? 1 : 0,
          }}
          transition={prefersReduced ? REDUCED_TWEEN : DOCK_SPRING}
          className="overflow-hidden whitespace-nowrap text-[11px] leading-[1.6]"
          aria-hidden={!item.active}
        >
          {item.label}
        </m.span>
      </m.button>
      {item.badge && item.badge.count > 0 && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            item.badge?.onClick();
          }}
          className="absolute -top-1 right-0 z-20 min-w-[28px] min-h-[28px] px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-300 flex items-center justify-center cursor-pointer"
          title={item.badge.title}
          aria-label={item.badge.ariaLabel}
        >
          {item.badge.count}
        </button>
      )}
    </div>
  );
};

export const PlayfulBottomNav: React.FC<PlayfulBottomNavProps> = ({
  lang,
  leftItems,
  rightItems,
  fab,
  onAddIncome,
  onAddExpense,
  onAddDebt,
  onOpenJournal,
  onOpenSavings,
  showLabels = true,
}) => {
  const prefersReduced = useReducedMotion();
  const [radialOpen, setRadialOpen] = useState(false);
  const allItems = [...leftItems, ...rightItems];
  const activeId = allItems.find((i) => i.active)?.id ?? '';
  const { containerRef, buttonRefs, rect } = useSegmentedPillRect(activeId, lang);

  // [v7.7.23] Five actions in a gentle arc: Journal + Savings join
  // Income/Debt/Expense. Short visible labels, full aria-labels.
  const radialActions = [
    {
      id: 'journal',
      label: pick('မှတ်စု', 'Journal', lang),
      ariaLabel: pick('နေ့စဉ်မှတ်စု', 'Daily Notes journal', lang),
      icon: <NotebookPen className="w-4 h-4 shrink-0" />,
      className: 'bg-violet-600 hover:bg-violet-700',
      onClick: onOpenJournal,
      lift: 0,
    },
    {
      id: 'income',
      label: pick('ဝင်ငွေ', 'Income', lang),
      ariaLabel: pick('ဝင်ငွေ ထည့်မည်', 'Add income', lang),
      icon: <TrendingUp className="w-4 h-4 shrink-0" />,
      className: 'bg-emerald-600 hover:bg-emerald-700',
      onClick: onAddIncome,
      lift: -10,
    },
    {
      id: 'debt',
      label: pick('အကြွေး', 'Debt', lang),
      ariaLabel: pick('အကြွေး ထည့်မည်', 'Add debt', lang),
      icon: <HandCoins className="w-4 h-4 shrink-0" />,
      className: 'bg-amber-600 hover:bg-amber-700',
      onClick: onAddDebt,
      lift: -16,
    },
    {
      id: 'expense',
      label: pick('ထွက်ငွေ', 'Expense', lang),
      ariaLabel: pick('ထွက်ငွေ ထည့်မည်', 'Add expense', lang),
      icon: <TrendingDown className="w-4 h-4 shrink-0" />,
      className: 'bg-rose-600 hover:bg-rose-700',
      onClick: onAddExpense,
      lift: -10,
    },
    {
      id: 'savings',
      label: pick('ငွေစု', 'Savings', lang),
      ariaLabel: pick('ငွေစု စုငွေအိုး', 'Savings pots', lang),
      icon: <PiggyBank className="w-4 h-4 shrink-0" />,
      className: 'bg-teal-600 hover:bg-teal-700',
      onClick: onOpenSavings,
      lift: 0,
    },
  ].filter((a) => a.onClick);

  // Scrim + radial actions portal to body: the nav wrapper in App
  // is fixed with -translate-x-1/2, and a transformed ancestor makes
  // fixed descendants position against the wrapper instead of the
  // viewport (scrim covered only the nav, actions overlapped).
  const radialLayer =
    typeof document !== 'undefined'
      ? createPortal(
          <>
            <AnimatePresence>
              {radialOpen && (
                <m.button
                  type="button"
                  aria-label={pick('ပိတ်မည်', 'Close quick add', lang)}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={prefersReduced ? REDUCED_TWEEN : { duration: 0.15 }}
                  onClick={() => setRadialOpen(false)}
                  className="fixed inset-0 z-30 bg-slate-950/40 cursor-pointer"
                />
              )}
            </AnimatePresence>
            <AnimatePresence>
              {radialOpen && (
                <div data-radial-menu className="fixed left-1/2 z-40 flex w-max max-w-[96vw] -translate-x-1/2 flex-wrap items-end justify-center gap-1.5 bottom-[calc(max(1rem,env(safe-area-inset-bottom))+5.75rem)]">
                  {radialActions.map((action, idx) => (
                    <m.button
                      key={action.id}
                      type="button"
                      data-radial-action={action.id}
                      aria-label={action.ariaLabel}
                      title={action.ariaLabel}
                      initial={{ opacity: 0, y: 16, scale: 0.6 }}
                      animate={{ opacity: 1, y: action.lift, scale: 1 }}
                      exit={{ opacity: 0, y: 16, scale: 0.6 }}
                      transition={
                        prefersReduced
                          ? REDUCED_TWEEN
                          : { ...POP_SPRING, delay: idx * 0.04 }
                      }
                      whileTap={prefersReduced ? undefined : { scale: 0.92 }}
                      onClick={() => {
                        setRadialOpen(false);
                        action.onClick?.();
                      }}
                      className={`flex min-h-11 items-center gap-1 whitespace-nowrap rounded-full px-3 py-2 text-xs font-bold text-white shadow-lg cursor-pointer ${action.className}`}
                    >
                      {action.icon}
                      <span>{action.label}</span>
                    </m.button>
                  ))}
                </div>
              )}
            </AnimatePresence>
          </>,
          document.body,
        )
      : null;

  return (
    <>
      {radialLayer}
      <div className="relative z-40">

        <div
          ref={containerRef}
          className="relative flex items-center justify-between rounded-full border border-slate-800 bg-slate-950 px-2 py-1.5 shadow-lg shadow-slate-950/30"
        >
          <SlidingPillBackdrop rect={rect} className="rounded-full bg-violet-600 shadow-[0_0_18px_rgba(124,58,237,0.65)]" />
          {leftItems.map((item) => (
            <NavItemButton
              key={item.id}
              item={item}
              showLabel={showLabels}
              buttonRef={(el) => {
                buttonRefs.current[item.id] = el;
              }}
            />
          ))}

          <m.div
            className="-mt-7 shrink-0"
            animate={{ rotate: radialOpen ? 45 : 0 }}
            transition={prefersReduced ? REDUCED_TWEEN : POP_SPRING}
            onClickCapture={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setRadialOpen((v) => !v);
            }}
          >
            {fab}
          </m.div>

          {rightItems.map((item) => (
            <NavItemButton
              key={item.id}
              item={item}
              showLabel={showLabels}
              buttonRef={(el) => {
                buttonRefs.current[item.id] = el;
              }}
            />
          ))}
        </div>
      </div>
    </>
  );
};
