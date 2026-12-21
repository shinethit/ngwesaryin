import React, { useEffect, useRef } from 'react';
import { PictorialImg } from './PictorialImg';
import { m, useReducedMotion, type Transition } from 'motion/react';
import type { Lang } from '../utils/i18n';
import { pick, pickTpl } from '../utils/i18nText';

// Version upgrade dialog — calm, positive, never commanding.
// While an update is applying, tapping is made impossible
// (disabled + pointer-events-none + non-dismissible backdrop),
// never forbidden in copy. Motion: soft spring panel entrance,
// pop spring sparkle/mascot, 65ms changelog stagger; reduced
// motion renders everything static.

export type UpdatePhase = 'idle' | 'updating' | 'ready' | 'failed' | 'deferred';
export type UpdateFailReason = 'offline' | 'timeout' | 'slow';
export type MascotMood = 'idle' | 'working' | 'celebrate' | 'calm';

const SOFT_SPRING: Transition = { type: 'spring', stiffness: 260, damping: 24 };
const SETTLE_SPRING: Transition = { type: 'spring', stiffness: 280, damping: 22 };
const POP_SPRING: Transition = { type: 'spring', stiffness: 520, damping: 16 };
const STAGGER_MS = 65;

/** Lucky-cat welcome mascot (existing asset, 21.6 KB) reacting to state. */
export const UpdateMascot: React.FC<{ mood: MascotMood; className?: string }> = ({
  mood,
  className = 'w-14 h-14',
}) => {
  const prefersReduced = useReducedMotion();
  const loop: Record<MascotMood, { animate: Record<string, number>; transition: Transition }> = {
    // Gentle bounce/wave while an update is on offer.
    idle: {
      animate: { y: -5, rotate: -4 },
      transition: { type: 'spring', stiffness: 180, damping: 10, repeat: Infinity, repeatType: 'mirror' },
    },
    // Busy rocking while the new version installs.
    working: {
      animate: { y: -2, rotate: 6 },
      transition: { type: 'spring', stiffness: 320, damping: 13, repeat: Infinity, repeatType: 'mirror' },
    },
    // Happy hop once the new version is in.
    celebrate: {
      animate: { y: -8, rotate: 5, scale: 1.08 },
      transition: { type: 'spring', stiffness: 380, damping: 9, repeat: Infinity, repeatType: 'mirror' },
    },
    // Slow, gentle sway when something did not finish.
    calm: {
      animate: { y: -2, rotate: -2 },
      transition: { type: 'spring', stiffness: 110, damping: 20, repeat: Infinity, repeatType: 'mirror' },
    },
  };
  const { animate, transition } = loop[mood];
  return (
    <m.div
      className={`relative shrink-0 ${className}`}
      initial={prefersReduced ? false : { scale: 0.6, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={prefersReduced ? { duration: 0 } : POP_SPRING}
      aria-hidden="true"
    >
      <m.div
        className="w-full h-full"
        animate={prefersReduced ? { y: 0, rotate: 0, scale: 1 } : animate}
        transition={prefersReduced ? { duration: 0 } : transition}
      >
        <PictorialImg src="/mascots/cat.png" alt="" className="w-full h-full object-contain" draggable={false} />
      </m.div>
      <m.span
        className="absolute -top-1 -right-1 text-sm leading-none"
        initial={prefersReduced ? false : { scale: 0, rotate: -30 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={prefersReduced ? { duration: 0 } : { ...POP_SPRING, delay: 0.12 }}
      >
        ✨
      </m.span>
    </m.div>
  );
};

/**
 * Progress while updating: width springs slowly toward ~90% over
 * the expected install time (overdamped creep, never quite there),
 * completes to 100% on ready, with an indeterminate shimmer sweep.
 * Reduced motion: static bar, the status text carries the meaning.
 */
export const UpdateProgressBar: React.FC<{
  state: 'updating' | 'ready' | 'failed';
  lang: Lang;
  className?: string;
}> = ({ state, lang, className = '' }) => {
  const prefersReduced = useReducedMotion();
  const target = state === 'ready' ? '100%' : '90%';
  return (
    <div
      role="progressbar"
      aria-label={pick('အသစ်ယူနေပါသည်…', 'Updating…', lang)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={state === 'ready' ? 100 : undefined}
      className={`h-2 rounded-full bg-slate-200/80 overflow-hidden ${className}`}
    >
      <m.div
        className={`relative h-full rounded-full overflow-hidden ${
          state === 'failed' ? 'bg-rose-400' : 'bg-violet-600'
        }`}
        initial={{ width: '4%' }}
        animate={{ width: prefersReduced && state === 'updating' ? '50%' : target }}
        transition={
          prefersReduced
            ? { duration: 0 }
            : state === 'ready'
              ? SETTLE_SPRING
              : { type: 'spring', stiffness: 16, damping: 22, mass: 1 }
        }
      >
        {state === 'updating' && !prefersReduced && (
          <m.div
            className="absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/50 to-transparent"
            animate={{ x: ['-120%', '320%'] }}
            transition={{ duration: 1.4, repeat: Infinity, ease: 'linear' }}
          />
        )}
      </m.div>
    </div>
  );
};

/** Changelog list with a 65ms fade/slide stagger (static if reduced). */
export const StaggeredChangelog: React.FC<{ changes: string[]; className?: string }> = ({
  changes,
  className = 'max-h-56',
}) => {
  const prefersReduced = useReducedMotion();
  return (
    <div className={`${className} overflow-y-auto space-y-1.5 bg-slate-50/80 rounded-xl p-3 border border-slate-100`}>
      {changes.map((change, cIdx) => (
        <m.div
          key={cIdx}
          className="flex items-start gap-2 text-xs text-slate-700"
          initial={prefersReduced ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={
            prefersReduced
              ? { duration: 0 }
              : { ...SETTLE_SPRING, delay: Math.min(cIdx, 10) * (STAGGER_MS / 1000) }
          }
        >
          <span className="text-violet-600 mt-0.5 shrink-0">•</span>
          <span className="leading-snug min-w-0 break-words">{change}</span>
        </m.div>
      ))}
    </div>
  );
};

interface UpdateDialogProps {
  lang: Lang;
  version: string;
  currentVersion: string;
  changes: string[];
  phase: UpdatePhase;
  failReason: UpdateFailReason;
  /** True once applyAppUpdate enters its bounded fallback. */
  fallbackProgress: boolean;
  /** Connection returned after an offline failure. */
  onlineHint: boolean;
  onLater: () => void;
  onPrimary: () => void;
}

export const UpdateDialog: React.FC<UpdateDialogProps> = ({
  lang,
  version,
  currentVersion,
  changes,
  phase,
  failReason,
  fallbackProgress,
  onlineHint,
  onLater,
  onPrimary,
}) => {
  const prefersReduced = useReducedMotion();
  const panelRef = useRef<HTMLDivElement>(null);
  const locked = phase === 'updating';

  useEffect(() => {
    panelRef.current?.focus();
  }, []);

  // Buttons disable as installing starts; keep focus on the panel
  // so the Tab trap and Escape swallow keep working.
  useEffect(() => {
    if (locked) panelRef.current?.focus();
  }, [locked]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      // While updating the dialog simply stays; otherwise Escape
      // is the same gentle Later.
      e.preventDefault();
      if (!locked) onLater();
      return;
    }
    if (e.key !== 'Tab' || !panelRef.current) return;
    const focusable = Array.from(
      panelRef.current.querySelectorAll<HTMLElement>('button:not([disabled])'),
    );
    if (focusable.length === 0) {
      e.preventDefault();
      panelRef.current.focus();
      return;
    }
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  const mood: MascotMood =
    phase === 'updating' ? 'working' : phase === 'failed' ? 'calm' : phase === 'ready' ? 'celebrate' : 'idle';

  const statusText =
    phase === 'updating'
      ? fallbackProgress
        ? pick('အသစ်ယူတာ ကြာနေလို့ အဟောင်းဖိုင်တွေ ရှင်းပြီး ပြန်ဖွင့်နေပါသည်…', 'The update is taking a while — clearing the old files and reloading…', lang)
        : pick('ပိုကောင်းလာနေပါပြီ…', 'Getting better…', lang)
      : phase === 'ready'
        ? pick('ဗားရှင်းအသစ် အသင့်ဖြစ်ပါပြီ။ ရိုက်ထားတာ မပျောက်အောင် စောင့်ထားပါတယ်။', 'The new version is ready. Reloading is waiting so nothing typed is lost.', lang)
        : phase === 'deferred'
          ? pick('ဗားရှင်းအသစ် ရောက်နေပါပြီ။ ရိုက်ထားတာ လုံခြုံအောင် အခုအချိန်မှာ စောင့်ထားပါတယ်။', 'A new version has arrived. Applying it is waiting so nothing typed is lost.', lang)
          : failReason === 'offline'
            ? pick('အင်တာနက် ပြတ်နေလို့ အသစ်မယူရသေးပါ။ စာရင်းတွေ လုံခြုံပါတယ်။ လိုင်းပြန်ရရင် ထပ်စမ်းနိုင်ပါတယ်။', 'The connection dropped, so the new version is not in yet. Your records are safe, and retrying is ready when the connection returns.', lang)
            : failReason === 'timeout'
              ? pick('အချိန်ကြာနေလို့ ဒီတစ်ခါ မပြီးသေးပါ။ စာရင်းတွေ လုံခြုံပါတယ်။', 'This is taking longer than usual, so it has not finished yet. Your records are safe.', lang)
              : pick('အင်တာနက် နှေးနေလို့ အသစ်ယူတာ မပြီးသေးပါ။ စာရင်းတွေ မပျောက်ပါ။', 'The connection is slow, so the new version could not be fetched yet. Your records are safe.', lang);

  // Failed always shows a visible Retry (re-running the flow from
  // the step that did not finish) beside Later — buttons disable
  // only while installing, they never hide when action is needed.
  const primaryLabel = locked
    ? pick('ပိုကောင်းလာနေပါပြီ…', 'Getting better…', lang)
    : phase === 'failed'
      ? pick('ထပ်စမ်းမည်', 'Retry', lang)
      : phase === 'ready'
        ? pick('ပြန်ဖွင့်မည်', 'Reload', lang)
        : pick('✨ Update လုပ်မည်', '✨ Update Now', lang);

  return (
    <div className="fixed inset-0 z-[200] bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4">
      <m.div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={pick('ဗားရှင်းအသစ် ရရှိပါပြီ', 'New Version Available', lang)}
        tabIndex={-1}
        onKeyDown={onKeyDown}
        className="bg-white rounded-3xl max-w-md w-full max-h-[85vh] overflow-y-auto shadow-2xl border border-slate-200 p-6 space-y-4 outline-none"
        initial={prefersReduced ? false : { opacity: 0, y: 24, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={prefersReduced ? { duration: 0 } : SOFT_SPRING}
      >
        <div className="flex items-center gap-3">
          <UpdateMascot mood={mood} />
          <div className="min-w-0">
            <h2 className="font-bold text-lg text-slate-900 leading-tight">
              {pick('ဗားရှင်းအသစ် ရရှိပါပြီ', 'New Version Available', lang)}
            </h2>
            <p className="text-[11px] text-slate-500 mt-0.5">
              {pick('အသစ်', 'New', lang)}: <span className="font-mono font-bold text-violet-700">{version}</span>
              <span className="text-slate-300"> • </span>
              <span className="font-mono">{pick('လက်ရှိ', 'Current', lang)}: {currentVersion}</span>
            </p>
          </div>
        </div>

        {changes.length > 0 ? (
          <div>
            <p className="text-sm font-bold text-slate-900 mb-2">
              {pick('ဤ Version မှာ ပြောင်းလဲထားသည်များကတော့', 'What\'s new in this version', lang)}
            </p>
            <StaggeredChangelog changes={changes} />
          </div>
        ) : (
          <p className="text-sm text-slate-700 leading-relaxed">
            {pick('ပိုမိုကောင်းမွန်သော ဗားရှင်းအသစ် ထွက်ရှိပါပြီ။', 'A newer, better version is here.', lang)}
          </p>
        )}

        {phase !== 'idle' && (
          <div className="space-y-2">
            <p
              role="status"
              aria-live="polite"
              className={`rounded-xl border px-3 py-2.5 text-sm leading-relaxed ${
                phase === 'updating'
                  ? 'bg-sky-50 border-sky-200 text-sky-900'
                  : phase === 'ready' || phase === 'deferred'
                    ? 'bg-amber-50 border-amber-200 text-amber-900'
                    : 'bg-rose-50 border-rose-200 text-rose-900'
              }`}
            >
              {statusText}
            </p>
            {(phase === 'updating' || phase === 'ready') && (
              <UpdateProgressBar state={phase} lang={lang} />
            )}
            {phase === 'failed' && onlineHint && (
              <p role="status" aria-live="polite" className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-sm text-emerald-900">
                {pick('လိုင်း ပြန်ရပါပြီ။ အသစ်ယူဖို့ အဆင်သင့်ဖြစ်ပါပြီ။', 'Connection is back. The update is ready to retry.', lang)}
              </p>
            )}
          </div>
        )}

        <div className="flex gap-2 pt-1">
          <button
            type="button"
            onClick={onLater}
            disabled={locked}
            aria-disabled={locked}
            className={`flex-1 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm transition-colors cursor-pointer ${locked ? 'opacity-55 pointer-events-none' : ''}`}
          >
            {pick('နောက်မှ', 'Later', lang)}
          </button>
          <button
            type="button"
            onClick={onPrimary}
            disabled={locked}
            aria-disabled={locked}
            className={`flex-1 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-bold text-sm shadow-xs active:scale-95 transition-all cursor-pointer ${locked ? 'opacity-70 pointer-events-none' : ''}`}
          >
            {primaryLabel}
          </button>
        </div>
      </m.div>
    </div>
  );
};

/** Post-update success: same entrance, stagger, celebrating mascot. */
export const WhatsNewDialog: React.FC<{
  lang: Lang;
  version: string;
  changes: string[];
  onClose: () => void;
}> = ({ lang, version, changes, onClose }) => {
  const prefersReduced = useReducedMotion();
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    panelRef.current?.focus();
  }, []);

  return (
    <div className="fixed inset-0 z-[200] bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4">
      <m.div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={pickTpl('{0} မှာ ဘာတွေ အသစ်ပါလဲ', 'What\'s new in {0}', lang, version)}
        tabIndex={-1}
        onKeyDown={(e) => {
          if (e.key === 'Escape') {
            e.preventDefault();
            onClose();
          }
        }}
        className="bg-white rounded-3xl max-w-md w-full max-h-[85vh] overflow-y-auto shadow-2xl border border-slate-200 p-6 space-y-4 outline-none"
        initial={prefersReduced ? false : { opacity: 0, y: 24, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={prefersReduced ? { duration: 0 } : SOFT_SPRING}
      >
        <div className="flex items-center gap-3">
          <UpdateMascot mood="celebrate" />
          <div className="min-w-0">
            <h2 className="font-bold text-lg text-slate-900 leading-tight">
              {pickTpl('{0} မှာ ဘာတွေ အသစ်ပါလဲ', 'What\'s new in {0}', lang, version)}
            </h2>
            <p className="text-[11px] text-slate-500 mt-0.5">
              {pick('အသစ်', 'New', lang)}: <span className="font-mono font-bold text-violet-700">{version}</span>
            </p>
          </div>
        </div>
        <StaggeredChangelog changes={changes} className="max-h-64" />
        <div className="flex gap-2 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-bold text-sm shadow-xs active:scale-95 transition-all cursor-pointer"
          >
            {pick('ပိတ်မည်', 'Close', lang)}
          </button>
        </div>
      </m.div>
    </div>
  );
};
