import React from 'react';
import { CloudUpload, FolderGit2, ShieldAlert } from 'lucide-react';
import type { GuestMigrationSummary } from '../utils/guestMigration';
import type { Lang } from '../utils/i18n';
import { labelOf } from '../utils/i18nText';

interface GuestMigrationModalProps {
  summary: GuestMigrationSummary | null;
  lang: Lang;
  isMigrating?: boolean;
  onMergeAndUpload: () => void;
  onKeepSeparate: () => void;
  // [v7.7.0] Daily Notes opt-in: while off, guest notes are NOT
  // uploaded by a merge; they stay in guest scope untouched.
  journalEnabled?: boolean;
}

export const GuestMigrationModal: React.FC<GuestMigrationModalProps> = ({
  summary,
  lang,
  isMigrating = false,
  onMergeAndUpload,
  onKeepSeparate,
  journalEnabled = false,
}) => {
  if (!summary) return null;

  const rows: Array<{ labelMy: string; labelEn: string; count: number }> = [
    { labelMy: 'ဝင်ငွေ/ထွက်ငွေ စာရင်း', labelEn: 'Transactions', count: summary.transactionCount },
    { labelMy: 'အကြွေးစာရင်း', labelEn: 'Debts', count: summary.debtCount },
    { labelMy: 'ပိုက်ဆံအိတ်', labelEn: 'Wallets', count: summary.walletCount },
    { labelMy: 'ဆိုင်မှတ်တမ်း', labelEn: 'Shops', count: summary.shopCount },
    { labelMy: 'ယာဉ်မှတ်တမ်း', labelEn: 'Vehicles', count: summary.vehicleCount },
    { labelMy: 'နေ့စဉ်မှတ်စု', labelEn: 'Daily Notes', count: summary.journalCount || 0 },
    { labelMy: 'ကဏ္ဍများ', labelEn: 'Categories', count: summary.categoryCount },
    { labelMy: 'ဘတ်ဂျက်များ', labelEn: 'Budgets', count: summary.budgetCount },
  ].filter((r) => r.count > 0);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={lang === 'my' ? 'ဧည့်သည်ဒေတာ ရွှေ့ပြောင်းရန်' : 'Migrate Guest Data'}
      className="fixed inset-0 z-[120] bg-slate-900/65 backdrop-blur-xs flex items-center justify-center p-4 animate-fadeIn"
    >
      <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl border border-slate-200 p-6 space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-violet-100 text-violet-700 flex items-center justify-center shrink-0">
            <CloudUpload className="w-6 h-6" />
          </div>
          <div className="min-w-0">
            <h2 className="text-base sm:text-lg font-bold text-slate-900 leading-tight">
              {lang === 'my'
                ? 'စက်ထဲရှိ ဧည့်သည်ဒေတာများ တွေ့ရှိပါသည်'
                : 'Guest Data Found on This Device'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {lang === 'my'
                ? 'ယခုအကောင့်ထဲသို့ ပေါင်းထည့်သိမ်းမည်လား?'
                : 'Would you like to merge these local records into your account?'}
            </p>
          </div>
        </div>

        <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3.5 space-y-2">
          {rows.length > 0 ? (
            <div className="grid grid-cols-2 gap-2">
              {rows.map((r) => (
                <div
                  key={r.labelEn}
                  className="bg-white rounded-xl border border-slate-200/80 px-3 py-2 flex items-center justify-between gap-2"
                >
                  <span className="text-xs text-slate-600 truncate">
                    {labelOf(r, lang)}
                  </span>
                  <span className="text-xs font-extrabold text-violet-700 shrink-0">
                    {r.count}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-600">
              {lang === 'my'
                ? `စက်ထဲတွင် သိမ်းဆည်းထားသော ဧည့်သည်မှတ်တမ်း (${summary.otherCount}) ခု ရှိနေပါသည်။`
                : `${summary.otherCount} guest record(s) found on this device.`}
            </p>
          )}
        </div>

        <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-2 text-[11px] text-amber-900 leading-relaxed">
          <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <span>
            {lang === 'my'
              ? 'ပေါင်းထည့်ပါက သင့် Cloud အကောင့်ထဲသို့ တစ်ပါတည်း သိမ်းဆည်းပေးမည်ဖြစ်ပြီး စက်ထဲရှိ ဧည့်သည်မိတ္တူကို ရှင်းလင်းပါမည်။'
              : 'Merging copies these records into your account, uploads them to Cloud, and clears the local Guest copy.'}
          </span>
        </div>

        {(summary.journalCount || 0) > 0 && (
          <p className="rounded-xl bg-violet-50 border border-violet-200 px-3 py-2 text-[11px] font-semibold text-violet-800 leading-relaxed">
            {journalEnabled
              ? (lang === 'my'
                  ? 'နေ့စဉ်မှတ်စုများကိုလည်း ကိုယ့်အကောင့်ထဲသို့ ပေါင်းထည့်ပါမည်။ မျှဝေထားသော ပိုက်ဆံအိတ် အဖွဲ့ဝင်များ မမြင်ရပါ။'
                  : 'Your Daily Notes will also merge into your own account. Shared-wallet members cannot see them.')
              : (lang === 'my'
                  ? 'နေ့စဉ်မှတ်စု ပိတ်ထားသောကြောင့် မှတ်စုများကို ယခု မတင်ပါ။ ဧည့်သည်စနစ်ထဲတွင် ဒီအတိုင်း ကျန်နေပါမည် — ဆက်တင်တွင် ဖွင့်ပြီးမှ ပေါင်းထည့်နိုင်ပါသည်။'
                  : 'Daily Notes is off, so your notes will not be uploaded now. They stay as Guest notes on this device — enable Daily Notes in Settings to merge them later.')}
          </p>
        )}

        <div className="space-y-2 pt-1">
          <button
            type="button"
            id="btn-guest-migrate-merge"
            onClick={onMergeAndUpload}
            disabled={isMigrating}
            className="w-full py-3 px-4 rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all active:scale-98 cursor-pointer disabled:opacity-60 shadow-sm"
          >
            <CloudUpload className="w-4 h-4" />
            <span>
              {isMigrating
                ? (lang === 'my' ? 'ပေါင်းထည့်နေသည်...' : 'Merging & Uploading...')
                : (lang === 'my'
                    ? 'အကောင့်ထဲ ပေါင်းထည့်ပြီး Cloud သို့ တင်မည်'
                    : 'Merge & Upload to Account')}
            </span>
          </button>

          <button
            type="button"
            id="btn-guest-migrate-keep-separate"
            onClick={onKeepSeparate}
            disabled={isMigrating}
            className="w-full py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
          >
            <FolderGit2 className="w-4 h-4 text-slate-500" />
            <span>
              {lang === 'my'
                ? 'သီးသန့် ခွဲထားမည် (ဧည့်သည်စနစ်ထဲတွင်သာ ဆက်ထားမည်)'
                : 'Keep Separate on This Device'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
