import React, { useState } from 'react';
import { Mail, RefreshCw, Send, X, CheckCircle2, AlertTriangle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import type { Lang } from '../utils/i18n';
import { pick } from '../utils/i18nText';

interface EmailVerificationBannerProps {
  lang: Lang;
  variant?: 'banner' | 'card';
}

export const EmailVerificationBanner: React.FC<EmailVerificationBannerProps> = ({
  lang,
  variant = 'banner',
}) => {
  const { user, emailVerified, resendVerificationEmail, reloadCurrentUser } = useAuth();
  const [dismissed, setDismissed] = useState(false);
  const [sending, setSending] = useState(false);
  const [checking, setChecking] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'info' | 'error'; text: string } | null>(null);

  if (!user || !user.email || emailVerified) return null;
  if (variant === 'banner' && dismissed) return null;

  const handleResend = async () => {
    setSending(true);
    setFeedback(null);
    const res = await resendVerificationEmail();
    setSending(false);
    if (res.success) {
      setFeedback({
        type: 'success',
        text:
          lang === 'my'
            ? `${user.email} သို့ အတည်ပြုလင့်ခ် ပို့ပြီးပါပြီ (Spam ဖိုင်တွဲပါ စစ်ဆေးပါ)။`
            : `Verification email sent to ${user.email}. Please check your inbox and spam folder.`,
      });
    } else if (String(res.error || '').includes('too-many-requests')) {
      setFeedback({
        type: 'error',
        text:
          lang === 'my'
            ? 'ခဏစောင့်ပြီးမှ ထပ်ပို့ပေးပါ (အကြိမ်ရေ များနေပါသည်)။'
            : 'Too many requests — please wait a few minutes before resending.',
      });
    } else {
      setFeedback({
        type: 'error',
        text:
          lang === 'my'
            ? 'အတည်ပြုလင့်ခ် ပို့၍မရပါ — အင်တာနက်လိုင်း စစ်ဆေးပြီး ထပ်စမ်းပါ။'
            : 'Could not send verification email — please check your connection and try again.',
      });
    }
  };

  const handleCheckVerified = async () => {
    setChecking(true);
    setFeedback(null);
    const ok = await reloadCurrentUser();
    setChecking(false);
    if (ok) {
      setFeedback({
        type: 'success',
        text: lang === 'my' ? '✓ Email အတည်ပြုပြီးပါပြီ!' : '✓ Email verified!',
      });
    } else {
      setFeedback({
        type: 'info',
        text:
          lang === 'my'
            ? 'အတည်ပြုမှု မတွေ့ရသေးပါ — Inbox ထဲက လင့်ခ်ကို နှိပ်ပြီးမှ ပြန်စစ်ဆေးပါ။'
            : 'Not verified yet — click the link in your email first, then tap refresh.',
      });
    }
  };

  if (variant === 'card') {
    return (
      <div className="mt-3 p-3 rounded-xl bg-amber-50 border border-amber-200 space-y-2">
        <div className="flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-amber-900">
              {lang === 'my' ? 'Email အတည်ပြုရန် လိုအပ်ပါသည်' : 'Verify your email address'}
            </p>
            <p className="text-[11px] text-amber-800 leading-relaxed mt-0.5">
              {lang === 'my'
                ? 'မျှဝေထားသော ပိုက်ဆံအိတ် (ပူးတွဲစာရင်း) များအသုံးပြုရန်နှင့် အကောင့်လုံခြုံရေးအတွက် သင့် Email ကို အတည်ပြုထားရန် လိုအပ်ပါသည်။'
                : 'Email verification is required to protect your account and access shared wallets.'}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleResend}
            disabled={sending}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-amber-700 hover:bg-amber-800 text-white text-[11px] font-bold transition-colors disabled:opacity-60 cursor-pointer"
          >
            <Send className="w-3 h-3" />
            <span>{sending ? (pick('ပို့နေသည်...', 'Sending...', lang)) : lang === 'my' ? 'အတည်ပြုလင့်ခ် ပို့မည်' : 'Resend Email'}</span>
          </button>
          <button
            type="button"
            onClick={handleCheckVerified}
            disabled={checking}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white hover:bg-amber-100 text-amber-900 border border-amber-300 text-[11px] font-semibold transition-colors disabled:opacity-60 cursor-pointer"
          >
            <RefreshCw className={`w-3 h-3 ${checking ? 'animate-spin' : ''}`} />
            <span>{lang === 'my' ? 'စစ်ဆေးမည်' : 'Refresh'}</span>
          </button>
        </div>
        {feedback && (
          <p
            className={`text-[11px] font-medium flex items-center gap-1 ${
              feedback.type === 'error'
                ? 'text-rose-700'
                : feedback.type === 'success'
                  ? 'text-emerald-700'
                  : 'text-amber-900'
            }`}
          >
            {feedback.type === 'success' && <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />}
            <span>{feedback.text}</span>
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="bg-amber-50 border-b border-amber-200 px-3 sm:px-4 py-2 text-xs text-amber-950">
      <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Mail className="w-4 h-4 text-amber-700 shrink-0" />
          <span className="font-medium truncate sm:whitespace-normal">
            {lang === 'my'
              ? `မျှဝေထားသော ပိုက်ဆံအိတ်များ သုံးနိုင်ရန် ${user.email} ကို အတည်ပြုပေးပါ။`
              : `Please verify ${user.email} to unlock shared wallet collaboration.`}
          </span>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={handleResend}
            disabled={sending}
            className="px-2.5 py-1 rounded-md bg-amber-700 hover:bg-amber-800 text-white font-semibold text-[11px] disabled:opacity-60 cursor-pointer"
          >
            {sending ? (pick('ပို့နေသည်...', 'Sending...', lang)) : lang === 'my' ? 'လင့်ခ်ထပ်ပို့မည်' : 'Resend'}
          </button>
          <button
            type="button"
            onClick={handleCheckVerified}
            disabled={checking}
            className="px-2 py-1 rounded-md bg-white hover:bg-amber-100 text-amber-900 border border-amber-300 font-semibold text-[11px] inline-flex items-center gap-1 disabled:opacity-60 cursor-pointer"
          >
            <RefreshCw className={`w-3 h-3 ${checking ? 'animate-spin' : ''}`} />
            <span>{lang === 'my' ? 'စစ်ဆေးမည်' : 'Verify Check'}</span>
          </button>
          <button
            type="button"
            onClick={() => setDismissed(true)}
            aria-label={pick('ပိတ်မည်', 'Dismiss', lang)}
            className="p-1 text-amber-700 hover:text-amber-950 rounded cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
      {feedback && (
        <div className="max-w-6xl mx-auto mt-1 text-[11px] font-medium">
          <span className={feedback.type === 'error' ? 'text-rose-700' : feedback.type === 'success' ? 'text-emerald-700' : 'text-amber-900'}>
            {feedback.text}
          </span>
        </div>
      )}
    </div>
  );
};
