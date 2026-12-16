import React, { useCallback, useEffect, useState } from 'react';
import { Laptop, Monitor, Smartphone, Tablet } from 'lucide-react';
import {
  apiListSessions,
  apiRevokeOtherSessions,
  apiRevokeSession,
  type ApiDeviceSession,
} from '../../lib/postgresApiClient';
import type { Lang } from '../../utils/i18n';
import { pick, pickTpl } from '../../utils/i18nText';

function deviceIcon(session: ApiDeviceSession) {
  const label = `${session.deviceLabel} ${session.os || ''}`;
  if (/iPad|Tablet/i.test(label)) return <Tablet className="w-5 h-5" />;
  if (/iPhone|Android/i.test(label)) return <Smartphone className="w-5 h-5" />;
  if (/Mac|Windows|Linux/i.test(label)) return <Laptop className="w-5 h-5" />;
  return <Monitor className="w-5 h-5" />;
}

function relativeTime(iso: string, lang: Lang): string {
  const then = new Date(iso).getTime();
  if (!Number.isFinite(then)) return '';
  const diffMin = Math.max(0, Math.floor((Date.now() - then) / 60000));
  if (diffMin < 1) return pick('ယခုလေးတင်', 'Just now', lang);
  if (diffMin < 60) return pickTpl('{0} မိနစ်က', '{0} min ago', lang, diffMin);
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return pickTpl('{0} နာရီက', '{0} hr ago', lang, diffHr);
  const diffDay = Math.floor(diffHr / 24);
  return pickTpl('{0} ရက်က', '{0} days ago', lang, diffDay);
}

function loginMethodLabel(method: string | null, lang: Lang): string | null {
  switch (method) {
    case 'google':
      return 'Google';
    case 'passkey':
      return 'Passkey';
    case 'password':
      return pick('စကားဝှက်', 'Password', lang);
    case 'firebase':
    case 'supabase':
      return pick('အကောင့်', 'Account', lang);
    default:
      return null;
  }
}

/** Signed-in devices list with per-device / all-others sign-out. */
export const DevicesCard: React.FC<{ lang: Lang }> = ({ lang }) => {
  const [sessions, setSessions] = useState<ApiDeviceSession[] | null>(null);
  const [error, setError] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [confirmOthers, setConfirmOthers] = useState(false);

  const load = useCallback(async () => {
    setError(false);
    try {
      const res = await apiListSessions();
      setSessions(res.sessions);
    } catch {
      setError(true);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const revoke = async (session: ApiDeviceSession) => {
    setBusyId(session.id);
    try {
      await apiRevokeSession(session.id);
      setConfirmId(null);
      if (!session.isCurrent) {
        setSessions((prev) => (prev || []).filter((s) => s.id !== session.id));
      }
      // Current device: SESSION_REVOKED flow signs this device out.
    } catch {
      setError(true);
    } finally {
      setBusyId(null);
    }
  };

  const revokeOthers = async () => {
    setBusyId('others');
    try {
      await apiRevokeOtherSessions();
      setConfirmOthers(false);
      setSessions((prev) => (prev || []).filter((s) => s.isCurrent));
    } catch {
      setError(true);
    } finally {
      setBusyId(null);
    }
  };

  if (sessions === null && !error) {
    return <p className="text-sm text-slate-500 px-1 py-2">{pick('ယူနေသည်…', 'Loading…', lang)}</p>;
  }

  const others = (sessions || []).filter((s) => !s.isCurrent);

  return (
    <div className="space-y-2">
      {error && (
        <div className="flex items-center justify-between gap-3 px-1 py-1">
          <p className="text-sm text-rose-600">{pick('Device စာရင်း မရပါ', 'Could not load devices', lang)}</p>
          <button
            type="button"
            onClick={() => void load()}
            className="min-h-11 px-3 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 cursor-pointer"
          >
            {pick('ပြန်ကြိုးစားမည်', 'Retry', lang)}
          </button>
        </div>
      )}

      {(sessions || []).map((session) => {
        const method = loginMethodLabel(session.loginMethod, lang);
        const detail = [session.browser, session.os, method].filter(Boolean).join(' · ');
        const confirming = confirmId === session.id;
        return (
          <div
            key={session.id}
            className="flex items-center gap-3 rounded-xl border border-slate-200/90 bg-slate-50/80 px-3.5 py-3"
          >
            <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-violet-700 shrink-0">
              {deviceIcon(session)}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-slate-900 flex items-center gap-2 flex-wrap">
                {session.deviceLabel}
                {session.isCurrent && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                    {pick('ဒီ device', 'This device', lang)}
                  </span>
                )}
              </p>
              <p className="text-xs text-slate-500 truncate">
                {[detail, relativeTime(session.lastActiveAt, lang)].filter(Boolean).join(' · ')}
              </p>
            </div>
            {confirming ? (
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  disabled={busyId === session.id}
                  onClick={() => void revoke(session)}
                  className="min-h-11 px-3 rounded-xl bg-rose-600 text-white text-sm font-bold disabled:opacity-50 cursor-pointer"
                >
                  {pick('ထုတ်မည်', 'Sign out', lang)}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmId(null)}
                  className="min-h-11 px-3 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-700 cursor-pointer"
                >
                  {pick('မလုပ်တော့ပါ', 'Cancel', lang)}
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmId(session.id)}
                aria-label={pick('ဒီ device ကို ထုတ်မလား?', 'Sign out this device?', lang)}
                className="min-h-11 px-3 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-rose-600 shrink-0 cursor-pointer"
              >
                {pick('ထုတ်မည်', 'Sign out', lang)}
              </button>
            )}
          </div>
        );
      })}

      {others.length > 0 &&
        (confirmOthers ? (
          <div className="flex items-center justify-between gap-3 px-1 py-1">
            <p className="text-sm font-semibold text-slate-800">
              {pick('အခြား device အားလုံး ထုတ်မလား?', 'Sign out all other devices?', lang)}
            </p>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                disabled={busyId === 'others'}
                onClick={() => void revokeOthers()}
                className="min-h-11 px-3 rounded-xl bg-rose-600 text-white text-sm font-bold disabled:opacity-50 cursor-pointer"
              >
                {pick('ထုတ်မည်', 'Sign out', lang)}
              </button>
              <button
                type="button"
                onClick={() => setConfirmOthers(false)}
                className="min-h-11 px-3 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-700 cursor-pointer"
              >
                {pick('မလုပ်တော့ပါ', 'Cancel', lang)}
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmOthers(true)}
            className="w-full min-h-11 rounded-xl border border-rose-200 bg-rose-50/70 text-sm font-bold text-rose-700 cursor-pointer"
          >
            {pick('အခြား device အားလုံး ထုတ်မည်', 'Sign out all other devices', lang)}
          </button>
        ))}
    </div>
  );
};
