import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Bug, Camera, Send, X } from 'lucide-react';
import { pick } from '../utils/i18nText';
import type { Lang } from '../utils/i18n';
import {
  buildBugContext, installBugReportCapture, openBugReport,
  ShakeDetector, shakeEnabled, shouldShowShakeBanner, dismissShakeBanner,
  requestMotionPermission, setShakeEnabled, bugSubmitRetryPlan,
  bugSubmitErrorLabel, type BugContext,
} from '../lib/bugReport';
import { apiRequest, getInMemoryAccessToken } from '../lib/postgresApiClient';
import { isPostgresEngine } from '../lib/dbEngine';
import { generateEntityId } from '../utils/identity';

export const HOTKEY_KEY = 'ngwe_bug_hotkey';

async function compressImage(file: File): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const i = new Image(); i.onload = () => resolve(i); i.onerror = reject; i.src = url;
    });
    const scale = Math.min(1, 1280 / Math.max(img.width, img.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(img.width * scale); canvas.height = Math.round(img.height * scale);
    canvas.getContext('2d')?.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', 0.8);
  } finally { URL.revokeObjectURL(url); }
}

export const BugReportHost: React.FC<{ lang?: Lang }> = ({ lang = 'my' }) => {
  const [open, setOpen] = useState(false);
  const [trigger, setTrigger] = useState('manual');
  const [crash, setCrash] = useState(false);
  const [text, setText] = useState('');
  const [shot, setShot] = useState<string>('');
  const [ctx, setCtx] = useState<BugContext | null>(null);
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState(false);
  // [v7.8.1] One-time iOS shake-permission banner: shake is on
  // (default) but the motion grant was never given, so shaking
  // did nothing. Enable requests it (user gesture), Report now
  // opens the sheet manually, dismiss persists.
  const [shakeBanner, setShakeBanner] = useState(() => shouldShowShakeBanner());
  const [shakeBannerMsg, setShakeBannerMsg] = useState('');
  const lastSentRef = useRef(0);
  const openRef = useRef(false);
  openRef.current = open;

  const openSheet = useCallback((trig: string, isCrash = false) => {
    if (openRef.current) return;
    if (Date.now() - lastSentRef.current < 10000 && trig === 'shake') return;
    setTrigger(trig); setCrash(isCrash); setText(''); setShot(''); setDone(false); setError('');
    setOpen(true);
    void buildBugContext(trig, isCrash).then(setCtx);
  }, []);

  useEffect(() => {
    installBugReportCapture(() => setToast(true));
    const onOpen = (e: Event) => {
      const d = (e as CustomEvent).detail || {};
      openSheet(d.trigger || 'manual', Boolean(d.crash));
    };
    window.addEventListener('ngwe:bug-report', onOpen);

    const onKey = (e: KeyboardEvent) => {
      const el = document.activeElement as HTMLElement | null;
      const typing = !!el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable);
      if (typing) return;
      const hotkey = (() => { try { return localStorage.getItem(HOTKEY_KEY) || 'F9'; } catch { return 'F9'; } })();
      if (e.key === hotkey || (e.altKey && (e.key === 'b' || e.key === 'B'))) {
        e.preventDefault();
        openSheet('hotkey');
      }
    };
    window.addEventListener('keydown', onKey);

    const detector = new ShakeDetector();
    const onMotion = (e: DeviceMotionEvent) => {
      if (!shakeEnabled()) return;
      const a = e.accelerationIncludingGravity;
      if (!a || a.x == null || a.y == null || a.z == null) return;
      if (detector.feed({ x: a.x, y: a.y, z: a.z, t: Date.now() })) {
        try { navigator.vibrate?.(50); } catch { /* ignore */ }
        openSheet('shake');
      }
    };
    window.addEventListener('devicemotion', onMotion);
    return () => {
      window.removeEventListener('ngwe:bug-report', onOpen);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('devicemotion', onMotion);
    };
  }, [openSheet]);

  // Reporter status check on app open: fixed/resolved/reply since last seen.
  useEffect(() => {
    if (!isPostgresEngine() || !getInMemoryAccessToken()) return;
    const KEY = 'ngwe_bug_seen';
    apiRequest<{ feedbacks: Array<{ id: string; status: string; adminReply?: string }> }>('/public/feedbacks?scope=mine')
      .then((res) => {
        let seen: Record<string, string> = {};
        try { seen = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { seen = {}; }
        const changed = (res.feedbacks || []).filter((f) =>
          seen[f.id] && seen[f.id] !== `${f.status}|${f.adminReply || ''}` &&
          (['fixed', 'resolved'].includes(f.status) || f.adminReply));
        const next: Record<string, string> = {};
        for (const f of res.feedbacks || []) next[f.id] = `${f.status}|${f.adminReply || ''}`;
        try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* ignore */ }
        if (changed.length) setToast(true);
      })
      .catch(() => { /* silent */ });
  }, []);

  const send = async () => {
    setSending(true); setError('');
    try {
      const context = ctx || (await buildBugContext(trigger, crash));
      const id = generateEntityId('fb');
      const post = (skipAuth: boolean, withShot: boolean) => apiRequest('/public/feedbacks', {
        method: 'POST',
        skipAuth,
        body: JSON.stringify({
          id,
          category: 'bug_report',
          comment: text.trim(),
          context,
          screenshot: withShot && shot ? shot : undefined,
        }),
      });
      // [v7.8.1] 401 (stale session) retries once as guest;
      // 413 retries once without the screenshot. The report is
      // never lost to either, and a final failure shows its
      // status/code instead of a bare "could not send".
      let skipAuth = !getInMemoryAccessToken();
      let withShot = Boolean(shot);
      let guestRetried = skipAuth;
      let screenshotDropped = false;
      for (;;) {
        try {
          await post(skipAuth, withShot);
          break;
        } catch (err: any) {
          const plan = bugSubmitRetryPlan(err?.status, {
            hasScreenshot: withShot, guestRetried, screenshotDropped,
          });
          if (plan === 'guest') { skipAuth = true; guestRetried = true; continue; }
          if (plan === 'drop-screenshot') { withShot = false; screenshotDropped = true; continue; }
          throw err;
        }
      }
      lastSentRef.current = Date.now();
      setDone(true);
      setTimeout(() => setOpen(false), 1400);
    } catch (err: any) {
      setError(
        pick('ပို့မရပါ။ ထပ်ကြိုးစားပါ။', 'Could not send. Try again.', lang)
        + bugSubmitErrorLabel(err?.status, err?.code),
      );
    } finally { setSending(false); }
  };

  return (
    <>
      {shakeBanner && !open && (
        <div data-shake-permission-banner="true" className="fixed bottom-24 left-1/2 -translate-x-1/2 z-[90] w-[min(92vw,420px)] rounded-2xl bg-slate-900 text-white px-4 py-3 shadow-xl">
          <p className="text-sm font-bold leading-snug">
            {shakeBannerMsg || pick(
              'ဖုန်းလှုပ်ခါပြီး အမှားတင်ပြဖို့ လှုပ်ရှားမှု ခွင့်ပြုချက် လိုအပ်ပါသည်။',
              'Shake to report needs motion permission on this phone.',
              lang,
            )}
          </p>
          <div className="mt-2.5 flex flex-wrap items-center gap-2">
            <button type="button" data-shake-banner-enable="true"
              className="min-h-11 rounded-lg bg-violet-600 px-3.5 py-2 text-sm font-bold cursor-pointer"
              onClick={async () => {
                const res = await requestMotionPermission();
                if (res === 'granted' || res === 'not-required') {
                  setShakeEnabled(true);
                  dismissShakeBanner();
                  setShakeBanner(false);
                } else {
                  setShakeEnabled(false);
                  setShakeBannerMsg(pick(
                    'ခွင့်ပြုချက် မရပါ — လှုပ်ခါတင်ပြမှု ပိတ်ထားပါသည်။ လက်ဖြင့် တင်ပြနိုင်ပါသည်။',
                    'Permission denied — shake is off. You can still report manually.',
                    lang,
                  ));
                }
              }}>
              {pick('ဖွင့်မည်', 'Enable', lang)}
            </button>
            <button type="button" data-shake-banner-report="true"
              className="min-h-11 rounded-lg bg-white/15 px-3.5 py-2 text-sm font-bold cursor-pointer"
              onClick={() => { dismissShakeBanner(); setShakeBanner(false); openSheet('manual'); }}>
              {pick('ယခု တင်ပြမည်', 'Report now', lang)}
            </button>
            <button type="button" data-shake-banner-dismiss="true" aria-label="dismiss"
              className="ml-auto min-h-11 min-w-11 flex items-center justify-center rounded-lg cursor-pointer"
              onClick={() => { dismissShakeBanner(); setShakeBanner(false); }}>
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
      {toast && !open && (
        <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-[90] flex items-center gap-3 rounded-2xl bg-slate-900 text-white px-4 py-3 shadow-xl text-sm font-bold">
          <span>{pick('အမှား ဖြစ်သွားပါတယ် — တင်ပြမလား', 'Something went wrong — report it?', lang)}</span>
          <button type="button" className="rounded-lg bg-violet-600 px-3 py-1.5 cursor-pointer"
            onClick={() => { setToast(false); openSheet('error-toast'); }}>
            {pick('တင်ပြမည်', 'Report', lang)}
          </button>
          <button type="button" aria-label="close" className="cursor-pointer" onClick={() => setToast(false)}><X className="w-4 h-4" /></button>
        </div>
      )}
      {open && (
        <div className="fixed inset-0 z-[95] flex items-end sm:items-center justify-center bg-black/50" role="dialog" aria-modal="true">
          <div className="w-full max-w-md rounded-t-3xl sm:rounded-3xl bg-white p-5 space-y-3 max-h-[92dvh] overflow-y-auto">
            <div className="flex items-center gap-2">
              <Bug className="w-5 h-5 text-violet-700" />
              <h2 className="text-base font-black text-slate-900">{pick('အမှား တင်ပြရန်', 'Report a bug', lang)}</h2>
              <button type="button" aria-label="close" className="ml-auto cursor-pointer" onClick={() => setOpen(false)}><X className="w-5 h-5" /></button>
            </div>
            {done ? (
              <p className="text-sm font-bold text-emerald-700 py-6 text-center">{pick('ပို့ပြီးပါပြီ။ ကျေးဇူးတင်ပါတယ်။', 'Sent. Thank you.', lang)}</p>
            ) : (
              <>
                <textarea
                  rows={5}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm resize-y min-h-[120px]"
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder={pick('ဘာဖြစ်သလဲ', 'What happened', lang)}
                />
                <div className="flex items-center gap-2">
                  <label className="flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold cursor-pointer">
                    <Camera className="w-4 h-4" />
                    {pick('Screenshot ပူးတွဲ', 'Attach screenshot', lang)}
                    <input type="file" accept="image/*" className="hidden"
                      onChange={async (e) => {
                        const f = e.target.files?.[0];
                        if (f) setShot(await compressImage(f));
                      }} />
                  </label>
                  {shot && (
                    <>
                      <img src={shot} alt="" className="h-10 w-10 rounded-lg object-cover border" />
                      <button type="button" className="text-xs font-bold text-rose-600 cursor-pointer" onClick={() => setShot('')}>
                        {pick('ဖျက်မည်', 'Remove', lang)}
                      </button>
                    </>
                  )}
                </div>
                {ctx && (
                  <details className="rounded-xl bg-slate-50 border border-slate-100 p-3 text-xs text-slate-600">
                    <summary className="font-bold cursor-pointer">
                      {pick('အလိုအလျောက် ပါသွားမည့် အချက်အလက်', 'Automatically included', lang)}
                    </summary>
                    <div className="mt-2 space-y-1">
                      <div>{ctx.version} · {ctx.screen} · {ctx.device}/{ctx.os}/{ctx.browser}</div>
                      <div>{pick('လုပ်ဆောင်ချက် မှတ်တမ်း', 'Breadcrumbs', lang)}: {ctx.breadcrumbs.length} · {pick('အမှား မှတ်တမ်း', 'Errors', lang)}: {ctx.errors.length} · API: {ctx.api.length}</div>
                      <div>{pick('ငွေပမာဏနှင့် စာရင်းအချက် မပါပါ။', 'No amounts or ledger data included.', lang)}</div>
                    </div>
                  </details>
                )}
                {error && <p className="text-xs font-bold text-rose-600">{error}</p>}
                <button type="button" disabled={sending} onClick={() => void send()}
                  className="w-full flex items-center justify-center gap-2 rounded-2xl bg-violet-600 hover:bg-violet-700 disabled:opacity-60 text-white font-black py-3.5 cursor-pointer">
                  <Send className="w-4 h-4" />
                  {sending ? pick('ပို့နေသည်…', 'Sending…', lang) : pick('Send report', 'Send report', lang)}
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
};

export { openBugReport };
