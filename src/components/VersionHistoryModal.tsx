import React, { useEffect, useRef, useState } from 'react';
import { m, useReducedMotion } from 'motion/react';
import { UpdateMascot, UpdateProgressBar, type UpdateFailReason } from './UpdateDialog';
import { X, Sparkles, History, Calendar, Clock, CheckCircle2, ShieldCheck, RefreshCw, Zap, Award } from 'lucide-react';
import { CURRENT_APP_VERSION, CURRENT_BUILD_NUMBER, LATEST_VERSION_ENTRY, type VersionItem } from '../data/versionMeta';
import { applyAppUpdate, applyUpdateFallback } from '../lib/applyAppUpdate';
import type { Lang } from '../utils/i18n';
import { versionText } from '../utils/versionText';
import { pick, pickTpl } from '../utils/i18nText';

interface VersionHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: Lang;
}

export const VersionHistoryModal: React.FC<VersionHistoryModalProps> = ({
  isOpen,
  onClose,
  lang,
}) => {
  const prefersReduced = useReducedMotion();
  const [filter, setFilter] = useState<'all' | 'major' | 'security' | 'feature'>('all');
  const [checkingUpdate, setCheckingUpdate] = useState(false);
  // Upgrade state machine: every state has calm, positive copy and
  // a recovery action; nothing commands the user. While 'updating'
  // the whole modal locks (disabled + pointer-events-none,
  // non-dismissible backdrop/Escape) so tapping is impossible.
  const [updateKind, setUpdateKind] = useState<'idle' | 'checking' | 'available' | 'latest' | 'updating' | 'failed'>('idle');
  const [failReason, setFailReason] = useState<UpdateFailReason>('slow');
  const [fallbackProgress, setFallbackProgress] = useState(false);
  const [onlineHint, setOnlineHint] = useState(false);
  // [v7.5.4] Real update check state
  const [pendingUpdate, setPendingUpdate] = useState<{ version: string; buildNumber: number } | null>(null);
  const [forcingUpdate, setForcingUpdate] = useState(false);
  const [forceFailed, setForceFailed] = useState(false);
  const forceAttemptRef = useRef(0);
  const [historyList, setHistoryList] = useState<VersionItem[]>(() => [LATEST_VERSION_ENTRY]);

  useEffect(() => {
    if (!isOpen || historyList.length > 1) return;
    let cancelled = false;
    import('../data/versionHistory')
      .then((mod) => {
        if (!cancelled && Array.isArray(mod.VERSION_HISTORY)) {
          setHistoryList(mod.VERSION_HISTORY);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [isOpen, historyList.length]);

  // Connection returned after an offline failure: retry hint.
  useEffect(() => {
    if (!isOpen) return;
    // Rendered only in the failed-offline state; reset on retry.
    const onOnline = () => setOnlineHint(true);
    window.addEventListener('online', onOnline);
    return () => window.removeEventListener('online', onOnline);
  }, [isOpen]);

  // Escape closes only when no update is applying.
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.preventDefault();
      if (!forcingUpdate) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, forcingUpdate, onClose]);

  if (!isOpen) return null;

  const filteredVersions = historyList.filter((item) => {
    if (filter === 'all') return true;
    if (filter === 'major') return item.tag === 'major' || item.tag === 'current';
    if (filter === 'security') return item.tag === 'security';
    if (filter === 'feature') return item.tag === 'feature';
    return true;
  });

  // [v7.5.4] Real update check — fetches /version.json and compares.
  // [iosupd-fix] Bulletproof version check — 5s timeout, no SW call.
  // Offline at tap goes straight to the calm offline state; every
  // failure is reason-aware (offline / timeout / slow) and the
  // check button stays as the recovery action.
  const handleCheckUpdate = async () => {
    if (checkingUpdate || forcingUpdate) return;
    setOnlineHint(false);
    setForceFailed(false);
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setPendingUpdate(null);
      setFailReason('offline');
      setUpdateKind('failed');
      return;
    }
    setCheckingUpdate(true);
    setUpdateKind('checking');
    setPendingUpdate(null);

    const fetchCheck = (async () => {
      const res = await fetch('/version.json?t=' + Date.now(), { cache: 'no-store' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return await res.json();
    })();
    const timeout = new Promise<never>((_, rej) =>
      setTimeout(() => rej(new Error('timeout')), 5000)
    );

    try {
      const data: any = await Promise.race([fetchCheck, timeout]);
      const cloudV = String(data?.version || '').trim();
      const cloudB = Number(data?.buildNumber) || 0;
      if (!cloudV) throw new Error('Bad payload');

      // [v7.5.55 E28] A same-version hotfix (higher build number) is
      // an update too — the old && required a version change as well.
      if (cloudV !== CURRENT_APP_VERSION || cloudB > CURRENT_BUILD_NUMBER) {
        setPendingUpdate({ version: cloudV, buildNumber: cloudB });
        setUpdateKind('available');
      } else {
        setUpdateKind('latest');
      }
    } catch (e: any) {
      setFailReason(
        typeof navigator !== 'undefined' && !navigator.onLine
          ? 'offline'
          : e?.message === 'timeout'
            ? 'timeout'
            : 'slow',
      );
      setUpdateKind('failed');
    } finally {
      setCheckingUpdate(false);
    }
  };

  // [v7.6.64] Same shared update path as the main update modal:
  // wait for the new worker to activate and reload once. No
  // window.confirm (the tap itself is the confirmation, and the
  // app uses inline dialogs, not native confirms), no cache
  // wipe, no unregister. On failure the button becomes Reload —
  // and Reload runs the SAME bounded fallback as the update
  // path (unregister + clear caches + reload from the network),
  // never a plain reload into the cached old shell ([v7.6.66]).
  // A second attempt in this session runs that fallback too
  // (see applyAppUpdate), and the prompt will not loop.
  // Offline at tap never starts a doomed attempt (the fallback
  // clears caches, so offline it could strand the shell), and a
  // 30s watchdog surfaces the failed state if applying hangs.
  const handleForceUpdate = async () => {
    if (forcingUpdate) return;
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setFailReason('offline');
      setOnlineHint(false);
      setForceFailed(true);
      setUpdateKind('failed');
      return;
    }
    if ((forceFailed && failReason !== 'offline') || !pendingUpdate) {
      // [v7.6.66] The Reload button after a failed attempt: the
      // shared fallback, never a plain reload — a plain reload
      // re-serves the cached old shell (the v7.6.64 trap).
      setForcingUpdate(true);
      setFallbackProgress(true);
      setUpdateKind('updating');
      await applyUpdateFallback();
      return;
    }
    const attempt = ++forceAttemptRef.current;
    setForcingUpdate(true);
    setForceFailed(false);
    setOnlineHint(false);
    setFallbackProgress(false);
    setUpdateKind('updating');
    try { window.sessionStorage.setItem('ngwe_just_updated', '1'); } catch { /* ignore */ }
    const watchdog = setTimeout(() => {
      if (forceAttemptRef.current !== attempt) return;
      forceAttemptRef.current += 1; // stale resolution must not override
      setForcingUpdate(false);
      setForceFailed(true);
      setFailReason(typeof navigator !== 'undefined' && !navigator.onLine ? 'offline' : 'timeout');
      setUpdateKind('failed');
    }, 30000);
    const result = await applyAppUpdate({
      version: pendingUpdate.version,
      // [v7.6.66] Progress stays visible through the fallback:
      // when no worker activates, the message swaps to the
      // clearing-old-files line instead of going silent.
      onFallback: () => setFallbackProgress(true),
    });
    clearTimeout(watchdog);
    if (forceAttemptRef.current !== attempt) return;
    setForcingUpdate(false);
    if (result === 'reloading') return;
    setForceFailed(true);
    setFailReason(typeof navigator !== 'undefined' && !navigator.onLine ? 'offline' : 'slow');
    setUpdateKind('failed');
  };

  const getTagBadge = (item: VersionItem) => {
    // [v7.5.55 E28] Untagged entries (stale 'current' removed) show no badge.
    if (!item.tag) return null;
    switch (item.tag) {
      case 'current':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-black bg-violet-600 text-white shadow-xs animate-pulse">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{versionText(item, 'tagLabel', lang)}</span>
          </span>
        );
      case 'major':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-violet-100 text-violet-900 border border-violet-200">
            <Award className="w-3 h-3 text-violet-600" />
            <span>{versionText(item, 'tagLabel', lang)}</span>
          </span>
        );
      case 'security':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-900 border border-amber-300">
            <ShieldCheck className="w-3 h-3 text-amber-700" />
            <span>{versionText(item, 'tagLabel', lang)}</span>
          </span>
        );
      case 'feature':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-sky-100 text-sky-900 border border-sky-200">
            <Zap className="w-3 h-3 text-sky-600" />
            <span>{versionText(item, 'tagLabel', lang)}</span>
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-700">
            <span>{versionText(item, 'tagLabel', lang)}</span>
          </span>
        );
    }
  };

  const locked = forcingUpdate;
  const statusText =
    updateKind === 'checking'
      ? pick('ဗားရှင်းအသစ် ရှိမရှိ ကြည့်နေပါတယ်…', 'Looking for a newer version…', lang)
      : updateKind === 'available' && pendingUpdate
        ? pickTpl('🎉 ဗားရှင်းအသစ် ({0}) ရရှိပါပြီ', '🎉 New version ({0}) is here', lang, pendingUpdate.version)
        : updateKind === 'latest'
          ? pickTpl('✨ နောက်ဆုံးပေါ် ဗားရှင်း ({0}) ဖြစ်နေပါပြီ။', '✨ Up to date on {0}.', lang, CURRENT_APP_VERSION)
          : updateKind === 'updating'
            ? fallbackProgress
              ? pick('အသစ်ယူတာ ကြာနေလို့ အဟောင်းဖိုင်တွေ ရှင်းပြီး ပြန်ဖွင့်နေပါသည်…', 'The update is taking a while — clearing the old files and reloading…', lang)
              : pick('ပိုကောင်းလာနေပါပြီ…', 'Getting better…', lang)
            : updateKind === 'failed'
              ? failReason === 'offline'
                ? pick('အင်တာနက် ပြတ်နေလို့ အသစ်မယူရသေးပါ။ စာရင်းတွေ လုံခြုံပါတယ်။ လိုင်းပြန်ရရင် ထပ်စမ်းနိုင်ပါတယ်။', 'The connection dropped, so the new version is not in yet. Your records are safe, and retrying is ready when the connection returns.', lang)
                : failReason === 'timeout'
                  ? pick('အချိန်ကြာနေလို့ ဒီတစ်ခါ မပြီးသေးပါ။ စာရင်းတွေ လုံခြုံပါတယ်။', 'This is taking longer than usual, so it has not finished yet. Your records are safe.', lang)
                  : pendingUpdate
                    ? pick('အင်တာနက် နှေးနေလို့ အသစ်ယူတာ မပြီးသေးပါ။ စာရင်းတွေ မပျောက်ပါ။', 'The connection is slow, so the new version could not be fetched yet. Your records are safe.', lang)
                    : pick('ဗားရှင်း စစ်ဆေးတာ မပြီးသေးပါ။ စာရင်းတွေ လုံခြုံပါတယ်။', 'The version check has not finished yet. Your records are safe.', lang)
              : null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs animate-fadeIn"
      onClick={() => { if (!locked) onClose(); }}
    >
      <m.div
        role="dialog"
        aria-modal="true"
        aria-label={pick('ဗားရှင်းမှတ်တမ်းနှင့် ပြင်ဆင်မှုများ', 'Version History & Changelog', lang)}
        className="relative w-full max-w-2xl max-h-[90vh] bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
        initial={prefersReduced ? false : { opacity: 0, y: 24, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={prefersReduced ? { duration: 0 } : { type: 'spring', stiffness: 260, damping: 24 }}
      >
        {/* Header */}
        <div className="p-4 sm:p-5 bg-gradient-to-r from-violet-700 via-violet-800 to-slate-900 text-white flex items-center justify-between shrink-0 shadow-md">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-white/15 border border-white/20 flex items-center justify-center shrink-0">
              <History className="w-5 h-5 text-violet-200" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-black truncate flex items-center gap-2">
                <span>{pick('ဗားရှင်းမှတ်တမ်းနှင့် ပြင်ဆင်မှုများ', 'Version History & Changelog', lang)}</span>
              </h2>
              <p className="text-xs text-emerald-100/90 font-medium">
                {pickTpl('စတင်တည်ဆောက်ချိန်မှစ၍ လက်ရှိ {0} အထိ မှတ်တမ်း', 'Full timeline of updates from Genesis to {0}', lang, CURRENT_APP_VERSION)}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={locked}
            aria-disabled={locked}
            className={`p-2 text-white/80 hover:text-white hover:bg-white/10 rounded-xl transition-colors cursor-pointer ${locked ? 'opacity-50 pointer-events-none' : ''}`}
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Current Version Highlight Card */}
        <div className="px-4 sm:px-6 pt-4 pb-3 bg-emerald-50/50 border-b border-emerald-100 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3">
            <div className="px-3 py-1.5 rounded-xl bg-violet-600 text-white font-black text-sm tracking-wide shadow-xs flex items-center gap-1.5 whitespace-nowrap shrink-0">
              <span>{CURRENT_APP_VERSION}</span>
              <span className="text-[10px] font-medium opacity-80">(Build #{CURRENT_BUILD_NUMBER})</span>
            </div>
            <div>
              <div className="text-xs font-bold text-emerald-950">
                {pick('နောက်ဆုံးပေါ် ဗားရှင်း', 'Latest Release', lang)}
              </div>
              <div className="text-[11px] text-emerald-800">
                {pickTpl('စတင်ချိန်မှ စုစုပေါင်း Update {0} ကြိမ်', '{0} releases from launch to current', lang, historyList.length)}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleCheckUpdate}
            disabled={checkingUpdate || locked}
            aria-disabled={checkingUpdate || locked}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold text-emerald-900 bg-white hover:bg-emerald-100 border border-emerald-300 shadow-2xs transition-all active:scale-95 cursor-pointer flex items-center gap-1.5 shrink-0 ${locked ? 'opacity-50 pointer-events-none' : ''}`}
          >
            <RefreshCw className={`w-3.5 h-3.5 text-emerald-700 ${checkingUpdate ? 'animate-spin' : ''}`} />
            <span>{checkingUpdate ? (pick('စစ်ဆေးနေသည်...', 'Checking...', lang)) : (pick('Update စစ်ဆေးမည်', 'Check Updates', lang))}</span>
          </button>
        </div>

        {statusText && (
          <div
            role="status"
            aria-live="polite"
            className={`px-4 py-2.5 text-xs font-bold border-b animate-fadeIn ${
              updateKind === 'failed'
                ? 'bg-rose-100 text-rose-900 border-rose-300'
                : updateKind === 'available'
                  ? 'bg-amber-100 text-amber-900 border-amber-300'
                  : updateKind === 'latest'
                    ? 'bg-emerald-100 text-emerald-900 border-emerald-200'
                    : 'bg-sky-100 text-sky-900 border-sky-200'
            }`}
          >
            <div className="flex flex-wrap items-center justify-center gap-2">
              <UpdateMascot
                mood={updateKind === 'updating' || updateKind === 'checking' ? 'working' : updateKind === 'failed' ? 'calm' : updateKind === 'latest' ? 'celebrate' : 'idle'}
                className="w-9 h-9"
              />
              <span className="min-w-0">{statusText}</span>
              {/* Failed always keeps a visible Retry: it re-runs the
                  flow from the step that did not finish (check when
                  no update is pending, apply/fallback otherwise).
                  Buttons disable only while installing, never hide. */}
              {(pendingUpdate || updateKind === 'failed') && updateKind !== 'latest' && updateKind !== 'checking' && (
                <button
                  type="button"
                  onClick={pendingUpdate ? handleForceUpdate : handleCheckUpdate}
                  disabled={locked}
                  aria-disabled={locked}
                  className={`px-3 py-1.5 rounded-lg bg-amber-700 hover:bg-amber-800 text-white font-bold text-xs shadow-xs active:scale-95 cursor-pointer ${locked ? 'opacity-70 pointer-events-none' : ''}`}
                >
                  {locked
                    ? pick('ပိုကောင်းလာနေပါပြီ…', 'Getting better…', lang)
                    : updateKind === 'failed'
                      ? pick('ထပ်စမ်းမည်', 'Retry', lang)
                      : pick('✨ Update လုပ်မည်', '✨ Update Now', lang)}
                </button>
              )}
            </div>
            {updateKind === 'updating' && (
              <UpdateProgressBar state="updating" lang={lang} className="mt-2" />
            )}
            {updateKind === 'failed' && failReason === 'offline' && onlineHint && (
              <p role="status" aria-live="polite" className="mt-2 text-center text-emerald-900">
                {pick('လိုင်း ပြန်ရပါပြီ။ အသစ်ယူဖို့ အဆင်သင့်ဖြစ်ပါပြီ။', 'Connection is back. The update is ready to retry.', lang)}
              </p>
            )}
          </div>
        )}

        {/* Filter chips */}
        <div className={`px-4 sm:px-6 py-2.5 bg-slate-50 border-b border-slate-200/80 flex flex-wrap items-center gap-1.5 shrink-0 ${locked ? 'opacity-60 pointer-events-none' : ''}`}>
          <button
            type="button"
            disabled={locked}
            aria-disabled={locked}
            onClick={() => setFilter('all')}
            className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer shrink-0 ${
              filter === 'all'
                ? 'bg-slate-800 text-white'
                : 'bg-white text-slate-600 hover:bg-slate-200/70 border border-slate-200'
            }`}
          >
            {pick('အားလုံး', 'All Releases', lang)} ({historyList.length})
          </button>
          <button
            type="button"
            disabled={locked}
            aria-disabled={locked}
            onClick={() => setFilter('major')}
            className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer shrink-0 ${
              filter === 'major'
                ? 'bg-violet-700 text-white'
                : 'bg-white text-slate-600 hover:bg-slate-200/70 border border-slate-200'
            }`}
          >
            {pick('အဓိက အဆင့်မြှင့်တင်မှုများ', 'Major Milestones', lang)}
          </button>
          <button
            type="button"
            disabled={locked}
            aria-disabled={locked}
            onClick={() => setFilter('security')}
            className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer shrink-0 ${
              filter === 'security'
                ? 'bg-amber-700 text-white'
                : 'bg-white text-slate-600 hover:bg-slate-200/70 border border-slate-200'
            }`}
          >
            {pick('လုံခြုံရေးနှင့် စနစ်များ', 'Security & Core', lang)}
          </button>
          <button
            type="button"
            disabled={locked}
            aria-disabled={locked}
            onClick={() => setFilter('feature')}
            className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer shrink-0 ${
              filter === 'feature'
                ? 'bg-sky-700 text-white'
                : 'bg-white text-slate-600 hover:bg-slate-200/70 border border-slate-200'
            }`}
          >
            {pick('အသစ်ထည့်သွင်းမှုများ', 'Features', lang)}
          </button>
        </div>

        {/* Timeline Content List */}
        {/* [v7.5.58] overflow-x-hidden: long unbreakable tokens in old
            entries (e.g. a 540px permission-helper token, 422px Firebase
            project id) made this container horizontally scrollable, and a
            diagonal swipe left it scrolled right — content cut off on the
            left. break-words below makes the tokens wrap instead. */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden p-4 sm:p-6 space-y-4">
          <div className="relative border-l-2 border-emerald-200/80 ml-3 sm:ml-4 space-y-6 pb-2">
            {filteredVersions.map((item, idx) => {
              const isCurrent = item.version === CURRENT_APP_VERSION;
              return (
                <div key={item.version} className="relative pl-6 sm:pl-8 group">
                  {/* Timeline Dot Indicator */}
                  <div
                    className={`absolute -left-[9px] top-1.5 w-4 h-4 rounded-full border-2 border-white flex items-center justify-center shadow-xs transition-transform group-hover:scale-110 ${
                      isCurrent
                        ? 'bg-violet-600 ring-4 ring-violet-100'
                        : item.tag === 'major'
                        ? 'bg-violet-600'
                        : item.tag === 'security'
                        ? 'bg-amber-500'
                        : 'bg-slate-400'
                    }`}
                  >
                    {isCurrent && <div className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />}
                  </div>

                  {/* Version Card */}
                  <div
                    className={`rounded-2xl p-4 sm:p-5 transition-all border shadow-2xs ${
                      isCurrent
                        ? 'bg-gradient-to-br from-violet-50/70 to-white border-violet-300 ring-1 ring-violet-200/80'
                        : 'bg-white border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    {/* Header: Version number, Date & Badges */}
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2.5 mb-3">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-base font-black text-slate-900 tracking-tight">
                          {item.version}
                        </span>
                        <span className="text-xs font-bold text-slate-400">
                          (Build #{item.buildNumber})
                        </span>
                        {/* [v7.5.60 N-42] The ACTUAL current version (compared
                            against CURRENT_APP_VERSION) gets a "လက်ရှိ" badge —
                            only this one entry, never a stale tag. */}
                        {isCurrent && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-black bg-violet-600 text-white shadow-xs">
                            <Sparkles className="w-3 h-3" />
                            <span>{pick('လက်ရှိ', 'Current', lang)}</span>
                          </span>
                        )}
                        {getTagBadge(item)}
                      </div>

                      <div className="flex items-center gap-3 text-slate-500 text-[11px] font-medium">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-slate-400" />
                          <span>{item.releaseDate}</span>
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          <span>{item.releaseTime}</span>
                        </span>
                      </div>
                    </div>

                    {/* Title & Short Description */}
                    <h3 className="text-sm sm:text-base font-bold text-slate-900 mb-1 break-words">
                      {versionText(item, 'title', lang)}
                    </h3>
                    <p className="text-xs text-slate-600 mb-3 leading-relaxed break-words">
                      {versionText(item, 'description', lang)}
                    </p>

                    {/* Change list bullet points */}
                    <div className="space-y-1.5 bg-slate-50/80 rounded-xl p-3 border border-slate-100">
                      {versionText(item, 'changes', lang).map((change, cIdx) => (
                        <div key={cIdx} className="flex items-start gap-2 text-xs text-slate-700">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 mt-0.5 shrink-0" />
                          <span className="leading-snug min-w-0 break-words">{change}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="p-3 sm:p-4 bg-slate-50 border-t border-slate-200/80 flex items-center justify-between text-xs text-slate-500 shrink-0">
          <div className="flex items-center gap-1.5 font-medium">
            <span>🚀 NgweSarYin Continuous Release</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={locked}
            aria-disabled={locked}
            className={`px-4 py-1.5 rounded-xl font-bold text-slate-700 hover:bg-slate-200/80 bg-white border border-slate-200 transition-colors cursor-pointer shadow-2xs ${locked ? 'opacity-50 pointer-events-none' : ''}`}
          >
            {pick('ပိတ်မည်', 'Close', lang)}
          </button>
        </div>
      </m.div>
    </div>
  );
};
