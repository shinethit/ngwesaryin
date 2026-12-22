import React, { useState, useRef, useCallback } from 'react';
import { Wallet as WalletIcon, ChevronDown, Check, X, Search, Filter } from 'lucide-react';
import { Wallet } from '../types';
import { formatCurrency } from '../utils/currency';
import { effectiveIncludeInTotals, isSharedWallet } from '../utils/walletBalance';
import { useAuth } from '../context/AuthContext';
import type { Lang } from '../utils/i18n';
import { nameOf, pick, pickTpl } from '../utils/i18nText';
import { getSingleWalletLabel } from '../utils/walletHeaderLabel';
import { AnchoredPopover } from './AnchoredPopover';


interface MultiWalletSelectorProps {
  wallets: Wallet[];
  selectedWalletIds: string[]; // empty array or all wallet ids = all selected
  onChangeSelectedWalletIds: (ids: string[]) => void;
  // [v7.5.56] Called on any explicit user pick (Select All, preset,
  // toggle) so the parent can mark the selection explicit — distinct
  // from the untouched default (empty = included-only on Dashboard).
  onExplicitSelection?: () => void;
  lang: Lang;
  compact?: boolean;
  // [v7.6.72] Controlled mode for the Records card dropdown: the
  // parent owns the open state and renders its own trigger button
  // (the card wallet button); the component renders the popover
  // only (hideTrigger) and reports open changes. When `open` is
  // undefined the component is uncontrolled, exactly as before.
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  hideTrigger?: boolean;
}

export const MultiWalletSelector: React.FC<MultiWalletSelectorProps> = ({
  wallets,
  selectedWalletIds,
  onChangeSelectedWalletIds,
  onExplicitSelection,
  lang,
  compact = false,
  open,
  onOpenChange,
  hideTrigger = false,
}) => {
  const [internalOpen, setInternalOpen] = useState(false);
  const isControlled = open !== undefined;
  const isOpen = isControlled ? open : internalOpen;
  const setOpenState = useCallback(
    (next: boolean) => {
      if (open === undefined) setInternalOpen(next);
      onOpenChange?.(next);
    },
    [open, onOpenChange],
  );
  const [searchQuery, setSearchQuery] = useState('');
  // [v7.5.55] Inline notice when a preset has no matching wallets (A3).
  const [presetNotice, setPresetNotice] = useState<string | null>(null);
  // [v7.5.68] Per-viewer shared-wallet scope overrides — the "included"
  // counts and presets below must follow the viewer's effective scope.
  const { sharedWalletScopeOverrides } = useAuth();
  const popoverRef = useRef<HTMLDivElement>(null);

  // [v7.7.99] Outside-pointer/Escape close lives in
  // AnchoredPopover (portal to document.body; a
  // popoverRef.contains check would close it on its own rows).

  const allWalletIds = wallets.map((w) => w.id);
  const isAllSelected =
    selectedWalletIds.length === 0 || selectedWalletIds.length === wallets.length;
  // [v7.5.56] Empty ids = untouched default (Dashboard: included-only);
  // a full id list = the user explicitly chose Select All (all wallets).
  const isExplicitAllSelected =
    wallets.length > 0 && selectedWalletIds.length === wallets.length;

  // [v7.5.56] Shared-wallet display helpers (finding 25).
  const getOwnerName = (w: Wallet): string => w.ownerName || w.ownerEmail || '';
  const getWalletDisplayName = (w: Wallet): string =>
    nameOf(w, lang);
  // "🤝 Name (Owner)" for shared wallets, plain name otherwise.
  const getWalletLabelWithOwner = (w: Wallet): string => {
    const name = getWalletDisplayName(w);
    if (!isSharedWallet(w)) return name;
    const owner = getOwnerName(w);
    return `🤝 ${name}${owner ? ` (${owner})` : ''}`;
  };

  // [v7.5.55] "Separate" wallets (includeInTotals === false) are excluded
  // from the Dashboard balance when all wallets are shown (A14).
  // [v7.7.92] The picked wallets that still exist (a deleted id
  // drops out) — the popover footer names a single pick instead
  // of counting it (user order 2026-12-21).
  const pickedWallets = wallets.filter((w) => selectedWalletIds.includes(w.id));
  const includedCount = wallets.filter((w) => effectiveIncludeInTotals(w, sharedWalletScopeOverrides)).length;
  const separateCount = wallets.length - includedCount;

  const isSelected = (id: string) => {
    if (isAllSelected) return true;
    return selectedWalletIds.includes(id);
  };

  const handleToggleWallet = (id: string) => {
    setPresetNotice(null);
    onExplicitSelection?.();
    if (isAllSelected) {
      // [v7.5.55] All selected: tapping a checked wallet unchecks JUST that
      // one (was: selecting only the tapped wallet).
      onChangeSelectedWalletIds(allWalletIds.filter((wId) => wId !== id));
      return;
    }

    if (selectedWalletIds.includes(id)) {
      const next = selectedWalletIds.filter((wId) => wId !== id);
      // If none selected, default to all
      onChangeSelectedWalletIds(next.length === 0 ? allWalletIds : next);
    } else {
      const next = [...selectedWalletIds, id];
      onChangeSelectedWalletIds(next.length === wallets.length ? allWalletIds : next);
    }
  };

  const handleSelectAll = () => {
    setPresetNotice(null);
    // [v7.5.56] Select All selects ALL wallets (finding 15) — every id,
    // Separate included — and reports the explicit choice so Dashboard
    // stops applying the included-only default.
    onExplicitSelection?.();
    onChangeSelectedWalletIds(allWalletIds);
  };

  const handleSelectPersonalOnly = () => {
    const personalIds = wallets
      .filter((w) => !w.isSharedFromOther && (!w.sharedWith || w.sharedWith.length === 0))
      .map((w) => w.id);
    // [v7.5.55] Empty set: leave the selection unchanged and say so
    // (was: silently selecting ALL wallets).
    if (personalIds.length === 0) {
      setPresetNotice(pick('ကိုယ်ပိုင် ပိုက်ဆံအိတ် မရှိပါ', 'No personal wallets', lang));
      return;
    }
    setPresetNotice(null);
    onExplicitSelection?.();
    onChangeSelectedWalletIds(personalIds);
  };

  const handleSelectSharedOnly = () => {
    const sharedIds = wallets
      .filter((w) => w.isSharedFromOther || (w.sharedWith && w.sharedWith.length > 0))
      .map((w) => w.id);
    // [v7.5.55] Empty set: leave the selection unchanged and say so
    // (was: silently selecting ALL wallets).
    if (sharedIds.length === 0) {
      setPresetNotice(pick('မျှဝေထားသော ပိုက်ဆံအိတ် မရှိပါ', 'No shared wallets', lang));
      return;
    }
    setPresetNotice(null);
    onExplicitSelection?.();
    onChangeSelectedWalletIds(sharedIds);
  };

  const handleSelectIncludedOnly = () => {
    const includedIds = wallets.filter((w) => effectiveIncludeInTotals(w, sharedWalletScopeOverrides)).map((w) => w.id);
    // [v7.5.55] Empty set: leave the selection unchanged and say so
    // (was: silently selecting ALL wallets).
    if (includedIds.length === 0) {
      setPresetNotice(pick('ပါဝင်သည့် ပိုက်ဆံအိတ် မရှိပါ', 'No included wallets', lang));
      return;
    }
    setPresetNotice(null);
    onExplicitSelection?.();
    onChangeSelectedWalletIds(includedIds);
  };

  // Label for trigger button
  const getTriggerLabel = () => {
    // [v7.5.60 M2] Untouched default ([]) is included-only, NOT "all":
    // say how many are included and how many Separate wallets are left
    // out. Only an explicit Select All (full id list) may say "all".
    if (selectedWalletIds.length === 0) {
      if (separateCount > 0) {
        return pickTpl('🌟 ပါဝင်သည့် အိတ် {0} ခု (ခွဲထား {1} ခု မပါ)', '🌟 {0} included wallets ({1} separate excluded)', lang, includedCount, separateCount);
      }
      return pickTpl('🌟 ပိုက်ဆံအိတ် အားလုံးပေါင်း ({0} ခု)', '🌟 All Wallets ({0})', lang, wallets.length);
    }
    if (isExplicitAllSelected) {
      return pickTpl('🌟 ပိုက်ဆံအိတ် အားလုံးပေါင်း ({0} ခု)', '🌟 All Wallets ({0})', lang, wallets.length);
    }

    const selectedWallets = wallets.filter((w) => selectedWalletIds.includes(w.id));
    if (selectedWallets.length === 1) {
      const w = selectedWallets[0];
      // [v7.5.56] Shared badge + owner name in the trigger (finding 25).
      return isSharedWallet(w) ? getWalletLabelWithOwner(w) : `💳 ${getWalletDisplayName(w)}`;
    }

    if (selectedWallets.length > 1) {
      const names = selectedWallets
        .slice(0, 2)
        .map((w) => getWalletLabelWithOwner(w))
        .join(', ');
      const remaining = selectedWallets.length - 2;
      const sharedMark = selectedWallets.some((w) => isSharedWallet(w)) ? '🤝 ' : '💳 ';
      return lang === 'my'
        ? `${sharedMark}${names}${remaining > 0 ? ` +${remaining}` : ''} (${selectedWallets.length} ခု ရွေးထားသည်)`
        : `${sharedMark}${names}${remaining > 0 ? ` +${remaining}` : ''} (${selectedWallets.length} selected)`;
    }

    return pick('ပိုက်ဆံအိတ် ရွေးချယ်ရန်', 'Select Wallets', lang);
  };

  const filteredWallets = wallets.filter((w) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    const name = (w.name || '').toLowerCase();
    const nameEn = (w.nameEn || '').toLowerCase();
    // [v7.5.56] Search matches the owner name/email too (finding 25).
    const owner = getOwnerName(w).toLowerCase();
    return name.includes(q) || nameEn.includes(q) || owner.includes(q);
  });

  // [v7.6.72] Controlled + triggerless mode: the parent renders
  // its own trigger and owns the open state — render nothing at
  // all while closed (no in-flow box, no layout shift).
  if (hideTrigger && !isOpen) return null;

  return (
    <div className={hideTrigger ? 'relative inline-block shrink-0 text-left' : 'relative inline-block text-left w-full sm:w-auto'} ref={popoverRef}>
      {/* Trigger Button */}
      {!hideTrigger && (
      <button
        type="button"
        onClick={() => setOpenState(!isOpen)}
        className={`w-full flex items-center justify-between ${compact ? 'gap-1 px-1.5 py-1.5' : 'gap-2 px-3.5 py-2.5'} bg-slate-100 hover:bg-slate-200/90 text-slate-900 font-bold text-xs rounded-xl border border-slate-200 transition-all active:scale-[0.99] cursor-pointer shadow-2xs ${!isAllSelected ? 'ring-2 ring-violet-500/30 border-violet-500 bg-violet-50/50' : ''}`}
      >
        <div className={`flex items-center ${compact ? 'gap-1' : 'gap-1.5'} min-w-0 ${compact ? '' : 'truncate'}`}>
          <Filter className="w-3.5 h-3.5 text-violet-600 shrink-0" />
          {/* [v7.6.50] Compact (Dashboard one-row header): the label
              wraps to two lines so the wallet count stays visible in
              the narrow pill instead of truncating to "ပါဝင်သ…".
              [v7.6.75 1-F3] Measured: the MY all-wallets label breaks
              into two lines ("🌟 Wallet" / "အားလုံးပေါင်း (2 ခု)")
              only when the label span is ~79px+; at max-w-[40%] it
              was 73px/62px (390/361px) and the count wrapped to a
              third line that line-clamp-2 cut away (scrollHeight
              50px vs clientHeight 33px, MY and EN-361 alike).
              Widening alone would steal the date's room — the
              worst-case date ("ကြာသပတေး၊ အောက်တိုဘာ 28 ရက်")
              measures 191px, so the pill stays at max-w-[42%]
              (Dashboard.tsx) and the span is won from the compact
              trigger itself: 11px label type + 8px less chrome
              (px-1.5, tighter gaps, smaller chevron) give an 88px
              span at 361px with the label text UNCHANGED. The
              count stays on line 2 at both widths, in both
              languages. Non-compact keeps the single-line
              truncate at 12px. */}
          <span className={compact ? 'line-clamp-2 leading-snug text-left break-words text-[11px]' : 'truncate'}>{getTriggerLabel()}</span>
        </div>
        <ChevronDown className={`${compact ? 'w-3.5 h-3.5' : 'w-4 h-4'} text-slate-500 shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>
      )}

      {/* Popover / Dropdown Modal */}
      {/* [v7.6.50] Popover width is independent of the trigger width:
          right-aligned, capped at the viewport — the one-row
          Dashboard header narrows the trigger, and a w-full popover
          used to shrink to ~186px and cramp every row. */}
      <AnchoredPopover
        open={isOpen}
        anchorRef={popoverRef}
        align="right"
        onClose={() => setOpenState(false)}
        className="w-[min(20rem,calc(100vw-2rem))] bg-white rounded-2xl border border-slate-200 shadow-2xl p-3.5 space-y-3 animate-in fade-in slide-in-from-top-2 duration-150"
      >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
            <div className="flex items-center gap-1.5 font-bold text-xs text-slate-900 min-w-0">
              <WalletIcon className="w-4 h-4 text-emerald-600 shrink-0" />
              <span className="truncate">{pick('ပိုက်ဆံအိတ်များ စိတ်ကြိုက် တွဲဖက် ရွေးရန်', 'Multi-Wallet Selector', lang)}</span>
            </div>
            <button
              type="button"
              onClick={() => { setOpenState(false); setPresetNotice(null); }}
              className="p-1 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-600 transition-colors shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Preset Quick Actions */}
          <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
            <button
              type="button"
              onClick={handleSelectAll}
              className={`min-h-11 px-2.5 py-2 rounded-lg font-bold border transition-all cursor-pointer ${
                isExplicitAllSelected
                  ? 'bg-violet-600 text-white border-violet-600 shadow-2xs'
                  : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
              }`}
            >
              🌟 {pick('အားလုံးပေါင်း', 'Select All', lang)}
            </button>
            {/* [v7.5.60 M3] The "included only" preset existed as dead code
                (handleSelectIncludedOnly was never wired to a button) — now
                it is the way back to the default scope after Select All. */}
            <button
              type="button"
              onClick={handleSelectIncludedOnly}
              className={`min-h-11 px-2.5 py-2 rounded-lg font-bold border transition-all cursor-pointer ${
                selectedWalletIds.length === includedCount &&
                selectedWalletIds.length > 0 &&
                selectedWalletIds.every((id) => wallets.some((w) => w.id === id && effectiveIncludeInTotals(w, sharedWalletScopeOverrides)))
                  ? 'bg-violet-600 text-white border-violet-600 shadow-2xs'
                  : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
              }`}
            >
              ✅ {pick('ပါဝင်သည့် အိတ် သာ', 'Included only', lang)}
            </button>
            <button
              type="button"
              onClick={handleSelectPersonalOnly}
              className="min-h-11 px-2.5 py-2 rounded-lg font-semibold bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 transition-all cursor-pointer"
            >
              👤 {pick('ကိုယ်ပိုင်သာ', 'Personal', lang)}
            </button>
            <button
              type="button"
              onClick={handleSelectSharedOnly}
              className="min-h-11 px-2.5 py-2 rounded-lg font-semibold bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 transition-all cursor-pointer"
            >
              🤝 {pick('Shared သာ', 'Shared', lang)}
            </button>
          </div>

          {/* [v7.5.55] Notice when a preset has no matching wallets (A3) */}
          {presetNotice && (
            <div className="text-[11px] font-semibold text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1.5">
              {presetNotice}
            </div>
          )}

          {/* Search box if > 3 wallets */}
          {wallets.length > 3 && (
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder={pick('ပိုက်ဆံအိတ် အမည်ဖြင့် ရှာဖွေရန်...', 'Search wallet...', lang)}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-8 pr-2.5 py-2 text-base bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-violet-500"
              />
            </div>
          )}

          {/* Wallet List with Checkboxes */}
          {/* [v7.8.0] anchored-popover-scroll hides the bar when
              the wallet list genuinely scrolls (the old class
              was undefined, so Windows drew a raw bar). */}
          <div className="max-h-60 overflow-y-auto overflow-x-hidden space-y-1 pr-1 anchored-popover-scroll">
            {filteredWallets.map((w) => {
              const checked = isSelected(w.id);
              const isShared = isSharedWallet(w);
              const owner = getOwnerName(w);
              const formattedBal = formatCurrency(w.balance, w.currency);

              return (
                <div
                  key={w.id}
                  onClick={() => handleToggleWallet(w.id)}
                  className={`flex items-center justify-between p-2 min-h-11 rounded-xl text-xs cursor-pointer transition-all border ${
                    checked
                      ? 'bg-emerald-50/80 border-emerald-200 text-slate-900 font-bold'
                      : 'bg-white border-transparent hover:bg-slate-50 text-slate-600'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <div
                      className={`w-4 h-4 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                        checked
                          ? 'bg-violet-600 border-violet-600 text-white'
                          : 'border-slate-300 bg-white'
                      }`}
                    >
                      {checked && <Check className="w-3 h-3 stroke-[3]" />}
                    </div>
                    {/* [v7.5.56] Shared badge + owner name (finding 25). */}
                    <div className="min-w-0">
                      <span className="truncate block">
                        {isShared ? '🤝 ' : '💳 '}
                        {nameOf(w, lang)}
                      </span>
                      {isShared && owner && (
                        <span className="block truncate text-[10px] font-semibold text-amber-700">
                          {pickTpl('ပိုင်ရှင်: {0}', 'Owner: {0}', lang, owner)}
                        </span>
                      )}
                      {isShared && !owner && (
                        <span className="block truncate text-[10px] font-semibold text-amber-700">
                          {pick('မျှဝေထားသော အိတ်', 'Shared wallet', lang)}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="text-[11px] font-mono text-slate-500 shrink-0 ml-2">
                    {formattedBal}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Footer Done Button */}
          <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
            <span className="text-[11px] font-medium text-slate-500 min-w-0">
              {/* [v7.5.56] Distinguish the untouched default ([]) from an
                  explicit Select All (full list): the default combines
                  included wallets only, Select All combines ALL wallets
                  including Separate ones (finding 15). */}
              {isExplicitAllSelected
                ? pick('အကောင့်အားလုံး စုပေါင်းပြထားသည် (ခွဲထားသည့် အကောင့်များပါ ပါဝင်သည်)', 'All wallets combined (separate wallets included)', lang)
                : isAllSelected
                ? lang === 'my'
                  ? (separateCount > 0
                      ? `ပါဝင်သည့် အကောင့် ${includedCount} ခု စုပေါင်းပြထားသည် (ခွဲထားသည့် ${separateCount} ခု မပါဝင်ပါ)`
                      : 'အကောင့်အားလုံး စုပေါင်းပြထားသည်')
                  : (separateCount > 0
                      ? `${includedCount} included wallets combined (${separateCount} separate not included)`
                      : 'All wallets selected')
                : pickedWallets.length === 1 && getSingleWalletLabel(pickedWallets[0], lang)
                ? pickTpl('“{0}” ရွေးချယ်ထားပါသည်', '“{0}” selected', lang, getSingleWalletLabel(pickedWallets[0], lang))
                : pickTpl('{0} ခု ရွေးချယ်ထားပါသည်', '{0} wallets selected', lang, pickedWallets.length)}
            </span>
            <button
              type="button"
              onClick={() => { setOpenState(false); setPresetNotice(null); }}
              className="min-h-11 px-3.5 py-2 bg-violet-600 hover:bg-violet-700 text-white text-xs font-bold rounded-xl shadow-xs transition-all cursor-pointer shrink-0"
            >
              {/* [v7.5.55] Selection applies live on toggle; this button only
                  closes the popover, so it is labelled Close, not Apply. */}
              {pick('ပိတ်မည်', 'Close', lang)}
            </button>
          </div>
      </AnchoredPopover>
    </div>
  );
};
