import React, { useState } from 'react';
import { AlertTriangle, RotateCcw, LogOut, Clock, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getDeletionHoldRemainingDays } from '../data/accountDeletionPolicy';
import type { Lang } from '../utils/i18n';

interface PendingDeletionModalProps {
  lang: Lang;
}

export const PendingDeletionModal: React.FC<PendingDeletionModalProps> = ({ lang }) => {
  const { user, pendingDeletionInfo, cancelAccountDeletion, logout } = useAuth();
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!user || !pendingDeletionInfo) return null;

  const remainingDays = getDeletionHoldRemainingDays(pendingDeletionInfo.scheduledFor);
  const formattedDate = (() => {
    try {
      return new Date(pendingDeletionInfo.scheduledFor).toLocaleDateString(
        lang === 'my' ? 'my-MM' : 'en-US',
        { year: 'numeric', month: 'short', day: 'numeric' },
      );
    } catch {
      return pendingDeletionInfo.scheduledFor;
    }
  })();

  const handleRestore = async () => {
    setBusy(true);
    setErrorMsg(null);
    const res = await cancelAccountDeletion();
    setBusy(false);
    if (!res.success) {
      setErrorMsg(
        lang === 'my'
          ? 'အကောင့်ပြန်လည်ဖွင့်၍ မရပါ — အင်တာနက်စစ်ဆေးပြီး ထပ်ကြိုးစားပါ။'
          : 'Could not restore account — please check your connection and try again.',
      );
    }
  };

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-amber-200 overflow-hidden">
        <div className="p-5 bg-gradient-to-r from-amber-50 to-rose-50 border-b border-amber-200 flex items-start gap-3">
          <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h2 className="text-base font-bold text-slate-900">
              {lang === 'my'
                ? 'အကောင့် ယာယီပိတ်သိမ်းထားဆဲ ဖြစ်ပါသည် (၉၀ ရက် စောင့်ဆိုင်းကာလ)'
                : 'Account Scheduled for Deletion (90-Day Hold)'}
            </h2>
            <p className="text-xs text-slate-600 mt-0.5 truncate">{user.email}</p>
          </div>
        </div>

        <div className="p-5 space-y-4 text-xs sm:text-sm text-slate-700 leading-relaxed">
          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
            <div className="flex items-center gap-2 font-bold text-slate-900">
              <Clock className="w-4 h-4 text-amber-600 shrink-0" />
              <span>
                {lang === 'my'
                  ? `အပြီးတိုင် ဖျက်သိမ်းရန် ${remainingDays} ရက် ကျန်ရှိပါသည် (${formattedDate})`
                  : `${remainingDays} day(s) remaining before permanent erasure (${formattedDate})`}
              </span>
            </div>
            <p className="text-xs text-slate-600">
              {lang === 'my'
                ? 'သင်၏ အကောင့်ကို ယာယီပိတ်သိမ်း (Deactivated / Hidden) ထားပါသည်။ ဒေတာများကို ပြန်လည်ရယူလိုပါက ဖျက်သိမ်းမှုကို ပယ်ဖျက်၍ အကောင့်ပြန်ဖွင့်နိုင်ပါသည်။'
                : 'Your account is currently deactivated and hidden from active workspaces. You may cancel the deletion request now to restore full access to your data.'}
            </p>
          </div>

          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium">
              {errorMsg}
            </div>
          )}

          <div className="space-y-2.5 pt-1">
            <button
              type="button"
              id="btn-restore-pending-account"
              onClick={() => void handleRestore()}
              disabled={busy}
              className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-[0.99] text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-sm cursor-pointer disabled:opacity-60"
            >
              <RotateCcw className="w-4 h-4" />
              <span>
                {busy
                  ? lang === 'my'
                    ? 'ပြန်လည်ဖွင့်နေသည်...'
                    : 'Restoring...'
                  : lang === 'my'
                  ? 'အကောင့် ပြန်လည်ဖွင့်မည် (ဖျက်သိမ်းမှု ပယ်ဖျက်မည်)'
                  : 'Restore Account & Cancel Deletion'}
              </span>
            </button>

            <button
              type="button"
              id="btn-keep-pending-signout"
              onClick={() => void logout()}
              disabled={busy}
              className="w-full py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>
                {lang === 'my'
                  ? 'ပိတ်သိမ်းထားဆဲ ထား၍ ထွက်မည်'
                  : 'Keep Scheduled for Deletion & Sign Out'}
              </span>
            </button>
          </div>

          <div className="flex items-center gap-1.5 text-[11px] text-slate-500 pt-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            <span>
              {lang === 'my'
                ? 'ရက်ပေါင်း ၉၀ ပြည့်မြောက်ပါက ကိုယ်ပိုင်ဒေတာအားလုံး အပြီးတိုင် ဖျက်သိမ်းသွားပါမည်။'
                : 'After 90 days, all personal records will be permanently purged.'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
