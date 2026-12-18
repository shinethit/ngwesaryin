import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ListTodo, Pencil, Plus, X } from 'lucide-react';
import type { JournalEntry } from '../types';
import type { Lang } from '../utils/i18n';
import type { JournalSyncState } from '../hooks/useJournal';
import { formatJournalDateLabel, journalEntriesForDate } from '../utils/journal';
import { isPlanEntry, parsePlan, planIsDone } from '../utils/journalInsights';
import { JournalLockGate } from './JournalLockGate';
import { useSheetViewport } from '../hooks/useSheetViewport';

// [v7.7.55] Planner popup for the Dashboard day-journal card
// (user, 2026-12-18: "မှတ်စုက အဆင်ပြေသေးတယ် / Planner ကျတော့
// ဟို Planner ကြီးထဲ ရောက်သွားရော / မှတ်စုလို Pop up နဲ့လည်း
// မဟုတ်ဘူး"). Tapping အစီအစဉ် on the card used to navigate away
// to the full Journal Planner page; it now opens this sheet in
// exactly the notes editor's style (JournalEditorModal: same
// fixed overlay, useSheetViewport pin, full-height phone sheet /
// centred max-w-xl card, header with X, scrolling middle, X asks
// first when a draft is unsaved). Selected-date plans only, with
// add / edit / tick-done through the SAME App plan handlers the
// full Planner uses — no second data layer, no schema or sync
// change. The full Planner stays on the Journal screen, and the
// PIN gate renders inside the sheet before any plan data.

interface PlannerSheetModalProps {
  isOpen: boolean;
  lang: Lang;
  /** Calendar's selected day (YYYY-MM-DD). */
  date: string;
  entries: JournalEntry[];
  syncStateById?: Map<string, JournalSyncState>;
  onClose: () => void;
  onCreatePlan?: (date: string, title: string, note: string) => void;
  onUpdatePlan?: (entry: JournalEntry, date: string, title: string, note: string) => void;
  onTogglePlanDone?: (entry: JournalEntry) => void;
  locked?: boolean;
  pinHash?: string;
  pinSalt?: string;
  onUnlock?: () => void;
}

type PlanDraft = { id: string | null; date: string; title: string; note: string };

export const PlannerSheetModal: React.FC<PlannerSheetModalProps> = ({
  isOpen,
  lang,
  date,
  entries,
  syncStateById,
  onClose,
  onCreatePlan,
  onUpdatePlan,
  onTogglePlanDone,
  locked = false,
  pinHash = '',
  pinSalt = '',
  onUnlock,
}) => {
  const my = lang === 'my';
  const sheetStyle = useSheetViewport(isOpen);
  const [draft, setDraft] = useState<PlanDraft | null>(null);
  const draftStartRef = useRef('');
  const formRef = useRef<HTMLDivElement | null>(null);

  // Fresh sheet each open: no stale draft from another day.
  useEffect(() => {
    if (isOpen) setDraft(null);
  }, [isOpen, date]);

  useEffect(() => {
    if (draft) formRef.current?.scrollIntoView({ block: 'start' });
  }, [draft?.id, draft === null]);

  const dayPlans = useMemo(
    () => journalEntriesForDate(entries.filter(isPlanEntry), date),
    [entries, date],
  );

  if (!isOpen) return null;

  const startDraft = (next: PlanDraft) => {
    draftStartRef.current = JSON.stringify(next);
    setDraft(next);
  };

  // Same close behaviour as the notes editor: X only, and an
  // unsaved draft asks first with the same wording.
  const requestClose = () => {
    if (draft && JSON.stringify(draft) !== draftStartRef.current) {
      const message = my
        ? 'မသိမ်းရသေးသော စာများ ရှိပါသည်။ မသိမ်းဘဲ ပိတ်မလား?'
        : 'You have unsaved changes. Close without saving?';
      if (!window.confirm(message)) return;
    }
    setDraft(null);
    onClose();
  };

  const saveDraft = () => {
    if (!draft || !draft.title.trim() || !draft.date) return;
    if (draft.id) {
      const cur = entries.find((e) => e.id === draft.id);
      if (cur) onUpdatePlan?.(cur, draft.date, draft.title.trim(), draft.note.trim());
    } else {
      onCreatePlan?.(draft.date, draft.title.trim(), draft.note.trim());
    }
    setDraft(null);
  };

  const syncLabel = (entry: JournalEntry): string => {
    const state = syncStateById?.get(entry.id);
    if (state === 'guest') return my ? 'စက်ထဲမှာ သိမ်းပြီး' : 'Saved on this device';
    if (state === 'syncing') return my ? 'Cloud သို့ ပို့နေသည်…' : 'Syncing…';
    if (state === 'failed') {
      return my
        ? 'Cloud သို့ မပို့နိုင်သေးပါ — စက်ထဲမှာ သိမ်းထားပါသည်'
        : 'Not synced yet — saved on this device';
    }
    return my ? '✓ သိမ်းပြီး' : '✓ Saved';
  };

  return (
    <div
      className="fixed inset-0 z-[120] flex items-stretch justify-center bg-slate-950/50 p-0 sm:items-center sm:p-4"
      style={sheetStyle}
      role="dialog"
      aria-modal="true"
      aria-label={my ? 'အစီအစဉ်' : 'Planner'}
      data-planner-sheet="true"
    >
      <div className="flex h-full max-h-full w-full max-w-xl flex-col overflow-hidden bg-white shadow-2xl sm:h-auto sm:max-h-[92dvh] sm:rounded-3xl">
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-4 py-3">
          <h2 className="min-w-0 text-slate-900">
            <span className="flex items-center gap-1.5 text-base font-black leading-tight">
              <ListTodo className="h-4 w-4 shrink-0 text-violet-600" />
              {my ? 'အစီအစဉ်' : 'Planner'}
            </span>
            <span className="block break-words text-[11px] font-bold leading-tight text-violet-600">
              {formatJournalDateLabel(date, lang)}
            </span>
          </h2>
          <button
            type="button"
            onClick={requestClose}
            aria-label={my ? 'ပိတ်မည်' : 'Close'}
            title={my ? 'ပိတ်မည်' : 'Close'}
            data-planner-sheet-close="true"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-3" data-planner-sheet-scroll="true">
          {locked ? (
            <JournalLockGate lang={lang} pinHash={pinHash} pinSalt={pinSalt} onUnlock={() => onUnlock?.()} compact />
          ) : (
            <>
              {!draft && (
                <button
                  type="button"
                  data-planner-sheet-add="true"
                  onClick={() => startDraft({ id: null, date, title: '', note: '' })}
                  className="flex min-h-11 w-full items-center justify-center gap-1.5 rounded-full bg-violet-600 px-4 text-sm font-black text-white"
                >
                  <Plus className="h-4 w-4" />
                  {my ? 'အစီအစဉ် ထည့်မည်' : 'Add plan'}
                </button>
              )}

              {draft && (
                <div ref={formRef} className="rounded-2xl bg-violet-50 p-3" data-planner-sheet-form="true">
                  {/* Inputs stay 16px (text-base) like the notes
                      editor — smaller fields make iOS auto-zoom. */}
                  <div className="flex items-center gap-2">
                    <label className="shrink-0 text-xs font-black text-violet-900" htmlFor="planner-sheet-date">
                      {my ? 'ရက်စွဲ' : 'Date'}
                    </label>
                    <input
                      id="planner-sheet-date"
                      type="date"
                      value={draft.date}
                      data-planner-sheet-date="true"
                      onChange={(e) => setDraft({ ...draft, date: e.target.value })}
                      className="min-h-11 min-w-0 flex-1 rounded-xl border border-violet-100 bg-white px-3 text-base font-semibold text-slate-800 outline-none focus:border-violet-400"
                    />
                  </div>
                  <label className="mt-2 block text-xs font-black text-violet-900">
                    {my ? 'ခေါင်းစဉ်' : 'Title'}
                    <input
                      type="text"
                      value={draft.title}
                      data-planner-sheet-title="true"
                      onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                      placeholder={my ? 'လုပ်စရာ…' : 'What to do…'}
                      className="mt-1 min-h-11 w-full rounded-xl border border-violet-100 bg-white px-3 text-base font-semibold text-slate-800 outline-none focus:border-violet-400"
                    />
                  </label>
                  <label className="mt-2 block text-xs font-black text-violet-900">
                    {my ? 'မှတ်ချက် (မထည့်လည်းရ)' : 'Note (optional)'}
                    <textarea
                      value={draft.note}
                      data-planner-sheet-note="true"
                      rows={2}
                      onChange={(e) => setDraft({ ...draft, note: e.target.value })}
                      className="mt-1 w-full rounded-xl border border-violet-100 bg-white px-3 py-2 text-base font-semibold text-slate-800 outline-none focus:border-violet-400"
                    />
                  </label>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      data-planner-sheet-save="true"
                      disabled={!draft.title.trim() || !draft.date}
                      onClick={saveDraft}
                      className="min-h-11 rounded-full bg-violet-600 px-5 text-sm font-black text-white disabled:opacity-40"
                    >
                      {my ? 'သိမ်းမည်' : 'Save'}
                    </button>
                    <button
                      type="button"
                      data-planner-sheet-cancel="true"
                      onClick={() => setDraft(null)}
                      className="min-h-11 rounded-full bg-white px-4 text-sm font-black text-slate-600 ring-1 ring-slate-200"
                    >
                      {my ? 'မလုပ်တော့ပါ' : 'Cancel'}
                    </button>
                  </div>
                </div>
              )}

              {dayPlans.length === 0 && !draft ? (
                <p className="py-3 text-center text-xs font-semibold text-slate-400" data-planner-sheet-empty="true">
                  {my ? 'ဒီနေ့အတွက် အစီအစဉ် မရှိသေးပါ' : 'No plans for this day yet'}
                </p>
              ) : (
                <ul className="mt-2.5 space-y-1.5" data-planner-sheet-list="true">
                  {dayPlans.map((entry) => {
                    const plan = parsePlan(entry);
                    const done = planIsDone(entry);
                    return (
                      <li
                        key={entry.id}
                        data-planner-sheet-item={entry.id}
                        className="flex items-start gap-2 rounded-2xl bg-slate-50 px-3 py-2 ring-1 ring-slate-100"
                      >
                        <button
                          type="button"
                          data-planner-sheet-tick={entry.id}
                          aria-pressed={done}
                          aria-label={done ? (my ? 'မပြီးသေးဟု ပြန်ထားမည်' : 'Mark not done') : (my ? 'ပြီးပြီဟု အမှတ်ခြစ်မည်' : 'Mark done')}
                          onClick={() => onTogglePlanDone?.(entry)}
                          className={`mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${
                            done ? 'bg-emerald-500 text-white' : 'bg-white text-slate-400 ring-1 ring-slate-200'
                          }`}
                        >
                          <Check className="h-5 w-5" />
                        </button>
                        <span className="min-w-0 flex-1">
                          <span className={`block break-words text-sm font-black ${done ? 'text-slate-400 line-through' : 'text-slate-900'}`}>
                            {plan.title}
                          </span>
                          {plan.note && (
                            <span className="block break-words text-xs font-semibold text-slate-500">{plan.note}</span>
                          )}
                          <span className="block text-xs font-semibold text-violet-700">{syncLabel(entry)}</span>
                        </span>
                        <button
                          type="button"
                          data-planner-sheet-edit={entry.id}
                          aria-label={my ? 'ပြင်မည်' : 'Edit plan'}
                          title={my ? 'ပြင်မည်' : 'Edit plan'}
                          onClick={() => startDraft({ id: entry.id, date: entry.date, title: plan.title, note: plan.note })}
                          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-violet-700 ring-1 ring-violet-100"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
