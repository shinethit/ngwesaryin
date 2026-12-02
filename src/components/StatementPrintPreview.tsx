// [v7.6.36] Full-screen statement preview — the iOS standalone
// fallback. An installed PWA on iPhone has no print sheet, so
// window.print() silently does nothing there; this overlay shows
// the same statement content on screen, explains the situation,
// and offers an open-in-browser link (the saved payload restores
// in a real browser tab, where printing works) plus a Print
// button that attempts window.print() synchronously in the tap
// gesture. Rendered through a portal as #ngwe-preview-root: the
// print stylesheet shows only that node in print and hides the
// toolbar (.stmt-no-print), so printing from the preview yields
// exactly the statement — no app chrome.
// [v7.6.72] In a print-blocked environment (iOS standalone) the
// dead Print button is NOT rendered at all — a button that cannot
// work must not be shown. The primary action there is Share /
// Save: the statement is shared or saved as one self-contained
// HTML file (statementShareFile.ts, same StatementPrintView
// markup, identical figures). The overlay reads the environment
// itself; no new props. The unblocked path is exactly as before.
import React from 'react';
import { createPortal } from 'react-dom';
import { StatementPrintView } from './StatementPrintView';
import type { StatementData } from '../utils/statementData';
import {
  statementPreviewUrl,
  isPrintBlockedEnvironment,
  readPrintEnvironment,
} from '../utils/printFallback';
import { shareOrDownloadStatementFile } from '../utils/statementShareFile';

interface StatementPrintPreviewProps {
  data: StatementData;
  lang: 'my' | 'en';
  walletScopeLabel: string;
  onPrint: () => void;
  onClose: () => void;
}

export const StatementPrintPreview: React.FC<StatementPrintPreviewProps> = ({
  data,
  lang,
  walletScopeLabel,
  onPrint,
  onClose,
}) => {
  // The environment cannot change while the overlay is open.
  const printBlocked = React.useMemo(
    () => isPrintBlockedEnvironment(readPrintEnvironment()),
    [],
  );
  const [shareBusy, setShareBusy] = React.useState(false);
  const [shareError, setShareError] = React.useState(false);

  const handleShare = async () => {
    if (shareBusy) return;
    setShareError(false);
    setShareBusy(true);
    try {
      // Everything up to navigator.share() inside the util is
      // synchronous, so the tap gesture is preserved.
      await shareOrDownloadStatementFile({ data, lang, walletScopeLabel });
    } catch {
      // Visible failure, never silent (includes a dismissed sheet).
      setShareError(true);
    } finally {
      setShareBusy(false);
    }
  };

  return createPortal(
    <div
      id="ngwe-preview-root"
      className="fixed inset-0 z-50 overflow-y-auto bg-white text-slate-900"
      role="dialog"
      aria-modal="true"
      aria-label={lang === 'my' ? 'စာရင်းရှင်းတမ်း အစမ်းကြည့်ခြင်း' : 'Statement preview'}
    >
      <div className="stmt-no-print sticky top-0 z-10 border-b border-slate-200 bg-white/95 px-3 py-2.5 backdrop-blur">
        <div className="mx-auto flex max-w-3xl flex-wrap items-center gap-2">
          <div className="w-full">
            <div className="text-sm font-bold">
              {lang === 'my' ? 'စာရင်းရှင်းတမ်း' : 'Statement'}
            </div>
            <div className="text-[11px] leading-snug text-slate-500">
              {printBlocked
                ? lang === 'my'
                  ? 'iPhone မှာ Home Screen က ဖွင့်ထားရင် Print မရပါ — “မျှဝေမည် / သိမ်းမည်” နဲ့ ဖိုင်အဖြစ် သိမ်းနိုင်သလို၊ “Browser မှာ ဖွင့်မည်” ကို နှိပ်ပြီး Safari မှာ Share → Print လည်း လုပ်နိုင်ပါတယ်။'
                  : 'Printing is unavailable from the installed app on iPhone — save the statement as a file with Share / Save, or open it in the browser and use Share → Print.'
                : lang === 'my'
                  ? 'iPhone မှာ Home Screen က ဖွင့်ထားရင် Print မရပါ — “Browser မှာ ဖွင့်မည်” ကို နှိပ်ပြီး Safari မှာ Share → Print လုပ်ပါ။'
                  : 'Printing is unavailable from the installed app on iPhone — open this statement in the browser, then use Share → Print.'}
            </div>
          </div>
          {printBlocked ? (
            <button
              type="button"
              data-statement-share
              onClick={handleShare}
              disabled={shareBusy}
              className="min-h-[44px] rounded-xl bg-indigo-600 px-3 py-2 text-sm font-bold text-white shadow-xs transition-all active:scale-[0.99] cursor-pointer disabled:opacity-60"
            >
              {lang === 'my' ? '📤 မျှဝေမည် / သိမ်းမည်' : '📤 Share / Save file'}
            </button>
          ) : (
            <button
              type="button"
              data-statement-print
              onClick={onPrint}
              className="min-h-[44px] rounded-xl bg-indigo-600 px-3 py-2 text-sm font-bold text-white shadow-xs transition-all active:scale-[0.99] cursor-pointer"
            >
              {lang === 'my' ? '🖨️ Print လုပ်မည်' : '🖨️ Print'}
            </button>
          )}
          <a
            href={statementPreviewUrl()}
            target="_blank"
            rel="noreferrer"
            className="flex min-h-[44px] items-center rounded-xl border border-slate-300 px-3 py-2 text-sm font-bold text-slate-700 cursor-pointer"
          >
            {lang === 'my' ? 'Browser မှာ ဖွင့်မည်' : 'Open in browser'}
          </a>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] rounded-xl border border-slate-300 px-3 py-2 text-sm font-bold text-slate-700 cursor-pointer"
          >
            {lang === 'my' ? 'ပိတ်မည်' : 'Close'}
          </button>
          {shareError && (
            <div role="alert" className="w-full text-xs font-semibold text-rose-600">
              {lang === 'my'
                ? 'ဖိုင်ကို မျှဝေ/သိမ်း၍ မရပါ — ထပ်ကြိုးစားကြည့်ပါ။'
                : 'Could not share or save the file — please try again.'}
            </div>
          )}
        </div>
      </div>
      <div className="mx-auto max-w-3xl px-4 py-4">
        <StatementPrintView data={data} lang={lang} walletScopeLabel={walletScopeLabel} />
      </div>
    </div>,
    document.body,
  );
};
