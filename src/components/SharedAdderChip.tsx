import React from 'react';
import type { Wallet } from '../types';
import type { Lang } from '../utils/i18n';
import { sharedAdderLabel, type AdderStamp } from '../utils/sharedAdder';

/**
 * [v7.7.94] The one "who added it" chip for shared wallets. Same
 * amber pill the Records row has carried since v7.5.56, now shared
 * by every surface that lists a record. It rides an EXISTING row
 * (note/meta line) everywhere — no new row of its own — and renders
 * nothing at all for own wallets or unstamped legacy rows, so those
 * layouts stay byte-identical. A long name wraps inside the chip
 * (break-words, max-w-full) instead of forcing sideways scroll.
 */
export const SharedAdderChip: React.FC<{
  record: AdderStamp;
  wallet: Wallet | undefined | null;
  lang: Lang;
  viewerUid?: string | null;
}> = ({ record, wallet, lang, viewerUid }) => {
  const label = sharedAdderLabel(record, wallet, lang, viewerUid);
  if (!label) return null;
  return (
    <span
      data-shared-adder={label}
      className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-amber-100 text-amber-900 text-[10px] font-bold border border-amber-300 max-w-full"
    >
      <span aria-hidden="true" className="shrink-0">👤</span>
      <span className="min-w-0 break-words">{label}</span>
    </span>
  );
};
