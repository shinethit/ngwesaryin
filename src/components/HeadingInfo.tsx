// [v7.6.64] Heading explanations behind an info icon — ONE
// consistent implementation for every converted heading (30 pairs).
// The explanation text itself is NOT deleted and NOT reworded: each
// call site keeps its existing <p> (same className, same my+en
// ternary) and only gates it on `open`. The button is a 44px tap
// target with the lucide Info icon: outline ⓘ while closed, filled
// ⓘ while open. Open state is per-heading (each useHeadingInfo()
// call owns its own boolean), so opening one heading never opens
// another. Warnings, error text, field hints and empty-state text
// are NOT converted — they stay visible as before.
import { useState } from 'react';
import { Info } from 'lucide-react';
import type { Lang } from '../utils/i18n';
import { pick } from '../utils/i18nText';

/** Per-heading open state, owned by the component that renders the
 *  heading. Call once per heading, unconditionally at the top of
 *  that component. */
export interface HeadingInfoState {
  open: boolean;
  toggle: () => void;
}

export function useHeadingInfo(): HeadingInfoState {
  const [open, setOpen] = useState(false);
  return { open, toggle: () => setOpen((v) => !v) };
}

/**
 * The 44px info button beside a heading. `tone` follows the header
 * surface: 'light' (default) for light headers, 'dark' for dark /
 * coloured headers whose heading text is white or pale.
 */
export function HeadingInfoButton({
  info,
  lang,
  tone = 'light',
  className = '',
}: {
  info: HeadingInfoState;
  lang: Lang;
  tone?: 'light' | 'dark';
  className?: string;
}): React.ReactElement {
  const dark = tone === 'dark';
  return (
    <button
      type="button"
      onClick={info.toggle}
      aria-expanded={info.open}
      aria-label={
        pick('ရှင်းလင်းချက် ပြရန် / ပိတ်ရန်', 'Show or hide the explanation', lang)
      }
      title={pick('ရှင်းလင်းချက်', 'Explanation', lang)}
      className={
        'shrink-0 w-11 h-11 rounded-full flex items-center justify-center transition-colors cursor-pointer ' +
        (info.open
          ? dark
            ? 'bg-white text-slate-900'
            : 'bg-slate-900 text-white'
          : dark
            ? 'text-white hover:bg-white/10'
            : 'text-slate-900 hover:bg-slate-100') +
        (className ? ' ' + className : '')
      }
    >
      <Info className="w-7 h-7" strokeWidth={2} />
    </button>
  );
}
