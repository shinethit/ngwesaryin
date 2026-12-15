import React, { useState } from 'react';
import { Lock } from 'lucide-react';
import type { Lang } from '../utils/i18n';
import { textOf } from '../utils/i18nText';
import { isHashedPinFormat, verifyPin } from '../utils/pinHash';

// [v7.7.12] Journal lock (iOS Journal locks with Face ID/passcode;
// the web equivalent here is the app PIN the user already set).
// When an app PIN is enabled, Daily Notes start locked each
// session: the list, the day panel below the calendar and the
// editor stay hidden until the PIN is entered once. No PIN set =
// no gate (the hide toggle and owner-only rules still apply).
// This is a screen lock only — entries, sync and storage are
// untouched, and shared-wallet members still never see entries.

interface JournalLockGateProps {
  lang: Lang;
  pinHash: string;
  pinSalt: string;
  onUnlock: () => void;
  compact?: boolean;
}

export const JournalLockGate: React.FC<JournalLockGateProps> = ({
  lang,
  pinHash,
  pinSalt,
  onUnlock,
  compact = false,
}) => {
  const my = lang === 'my';
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);
  const [checking, setChecking] = useState(false);

  const tryUnlock = async () => {
    if (!pin || checking) return;
    setChecking(true);
    try {
      const ok = isHashedPinFormat({ pin: pinHash, pinSalt })
        ? await verifyPin(pin, pinSalt, pinHash)
        : pin === pinHash;
      if (ok) {
        setPin('');
        setError(false);
        onUnlock();
      } else {
        setError(true);
        setPin('');
      }
    } catch {
      setError(true);
      setPin('');
    } finally {
      setChecking(false);
    }
  };

  return (
    <div
      className={`rounded-3xl bg-white text-center shadow-sm ring-1 ring-slate-100 ${compact ? 'px-4 py-6' : 'px-5 py-10'}`}
      data-journal-locked="true"
    >
      <Lock className="mx-auto mb-3 h-9 w-9 text-violet-500" />
      <h2 className="text-base font-black text-slate-900">
        {my ? 'နေ့စဉ်မှတ်စု လော့ခ်ချထားသည်' : 'Daily Notes are locked'}
      </h2>
      <p className="mx-auto mt-2 max-w-sm text-sm font-medium leading-relaxed text-slate-500">
        {textOf(
          {
            my: 'ကြည့်ရန် အက်ပ် PIN ကို ထည့်ပါ။ ကိုယ်တစ်ယောက်တည်းသာ မြင်ရပါသည်။',
            en: 'Enter your app PIN to view. Only you can see these notes.',
          },
          lang,
        )}
      </p>
      <div className="mx-auto mt-4 flex max-w-xs items-center gap-2">
        <input
          type="password"
          inputMode="numeric"
          autoComplete="off"
          value={pin}
          onChange={(event) => {
            setPin(event.target.value.replace(/[^0-9]/g, '').slice(0, 8));
            setError(false);
          }}
          onKeyDown={(event) => {
            if (event.key === 'Enter') void tryUnlock();
          }}
          placeholder={my ? 'PIN' : 'PIN'}
          aria-label={my ? 'App PIN' : 'App PIN'}
          className="min-h-11 w-full rounded-full border border-slate-200 bg-slate-50 px-4 text-center text-base font-black tracking-[0.3em] text-slate-800 outline-none focus:border-violet-400"
          data-journal-pin-input="true"
        />
        <button
          type="button"
          onClick={() => void tryUnlock()}
          disabled={!pin || checking}
          className="min-h-11 shrink-0 rounded-full bg-violet-600 px-5 text-sm font-black text-white disabled:opacity-40"
          data-journal-unlock="true"
        >
          {my ? 'ဖွင့်မည်' : 'Unlock'}
        </button>
      </div>
      {error && (
        <p className="mt-2 text-xs font-black text-rose-700" data-journal-pin-error="true">
          {my ? 'PIN မှားနေပါသည် — ပြန်ထည့်ပါ' : 'Wrong PIN — try again'}
        </p>
      )}
    </div>
  );
};
