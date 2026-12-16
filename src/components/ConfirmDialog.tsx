import React from 'react';
import { AlertTriangle, LogIn, Trash2, X } from 'lucide-react';
import { useDialogFocus } from '../hooks/useDialogFocus';

export interface ConfirmDialogProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel: string;
  variant?: 'danger' | 'primary';
  // [Motion Phase B] Opt-in: confirm fires only after a 900ms
  // press-and-hold (pointer or Enter/Space) with a fill sweep.
  // For irreversible destructive actions only.
  holdToConfirm?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  isOpen,
  title,
  message,
  confirmLabel,
  cancelLabel,
  variant = 'danger',
  holdToConfirm = false,
  onConfirm,
  onCancel,
}) => {
  const dialogRef = React.useRef<HTMLDivElement>(null);
  const titleId = React.useId();
  const messageId = React.useId();
  useDialogFocus(isOpen, dialogRef, onCancel);

  // [v7.7.31] ALL hooks must run before the closed early-return
  // below: the hold-to-confirm hooks used to sit after it, so the
  // first open of an always-mounted dialog (e.g. the guest
  // sign-in prompt behind + menu Debt) rendered more hooks than
  // the closed render and crashed the whole app (React #310).
  // Hold-to-confirm state (see prop doc). Fill is a CSS width
  // transition; releasing early cancels and drains it.
  const HOLD_MS = 900;
  const [holding, setHolding] = React.useState(false);
  const holdTimerRef = React.useRef<number | null>(null);
  const startHold = () => {
    if (!holdToConfirm || holdTimerRef.current !== null) return;
    setHolding(true);
    holdTimerRef.current = window.setTimeout(() => {
      holdTimerRef.current = null;
      setHolding(false);
      onConfirm();
    }, HOLD_MS);
  };
  const cancelHold = () => {
    if (holdTimerRef.current !== null) {
      window.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    setHolding(false);
  };
  React.useEffect(() => cancelHold, []);
  // A hold in progress must never fire after the dialog closes.
  React.useEffect(() => {
    if (!isOpen) cancelHold();
  }, [isOpen]);

  if (!isOpen) return null;

  const isPrimary = variant === 'primary';

  return (
    <div
      ref={dialogRef}
      className="fixed inset-0 z-[130] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      aria-describedby={messageId}
      onClick={(event) => event.stopPropagation()}
    >
      <div className="bg-white w-full max-w-sm rounded-3xl shadow-2xl border border-slate-200 p-5 space-y-4">
        <div className="flex items-start gap-3">
          <div
            className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
              isPrimary
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                : 'bg-rose-50 text-rose-700 border border-rose-200'
            }`}
          >
            {isPrimary ? <LogIn className="w-5 h-5" /> : <AlertTriangle className="w-5 h-5" />}
          </div>
          <div className="flex-1 min-w-0">
            <h3 id={titleId} className="text-sm font-bold text-slate-900 leading-snug">{title}</h3>
            <p id={messageId} className="text-xs text-slate-600 mt-1.5 leading-relaxed">{message}</p>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label={cancelLabel}
            className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition-colors cursor-pointer"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={holdToConfirm ? undefined : onConfirm}
            onPointerDown={holdToConfirm ? startHold : undefined}
            onPointerUp={holdToConfirm ? cancelHold : undefined}
            onPointerLeave={holdToConfirm ? cancelHold : undefined}
            onKeyDown={
              holdToConfirm
                ? (e) => {
                    if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) {
                      e.preventDefault();
                      startHold();
                    }
                  }
                : undefined
            }
            onKeyUp={holdToConfirm ? cancelHold : undefined}
            aria-label={holdToConfirm ? `${confirmLabel} (press and hold)` : undefined}
            className={`relative overflow-hidden px-4 py-2 rounded-xl text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer select-none touch-none ${
              isPrimary
                ? 'bg-violet-600 hover:bg-violet-700'
                : 'bg-rose-700 hover:bg-rose-800'
            }`}
          >
            {holdToConfirm && (
              <span
                aria-hidden="true"
                className="absolute inset-y-0 left-0 bg-white/30"
                style={{
                  width: holding ? '100%' : '0%',
                  transition: holding
                    ? `width ${HOLD_MS}ms linear`
                    : 'width 150ms ease-out',
                }}
              />
            )}
            <span className="relative flex items-center gap-1.5">
              {isPrimary ? <LogIn className="w-3.5 h-3.5" /> : <Trash2 className="w-3.5 h-3.5" />}
              <span>{confirmLabel}</span>
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
