import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Info, ListTodo, NotebookPen, Pencil, Plus, Trash2, X } from 'lucide-react';
import type { JournalEntry } from '../types';
import type { Lang } from '../utils/i18n';
import type { JournalSyncState } from '../hooks/useJournal';
import { formatJournalDateLabel, journalEntriesForDate } from '../utils/journal';
import { EMPTY_PLAN_META, groupPlans, isPlanEntry, parsePlan, parsePlanMeta, parsePlanSubtasks, planIsDone, sortPlansHighFirst, type PlanMeta, type PlanSubtask } from '../utils/journalInsights';
import { PlanSubtaskFields, PlanSubtaskList } from './PlanSubtasks';
import { PlanMetaChips, PlanMetaFields } from './PlanMetaFields';
import { getLocalDateString } from '../utils/dateUtils';
import { JournalLockGate } from './JournalLockGate';
import { useSheetViewport } from '../hooks/useSheetViewport';
import { PlannerCalendarView, PlannerViewToggle, type PlannerSurfaceView } from './PlannerCalendarView';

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
//
// [v7.7.56] FULL functions in the popup (user, 2026-12-18:
// "လိုတာ အပြည့်အစုံထည့်လိုက်လေ"). Audited against the full
// Planner (JournalView planner panel): a plan is only date +
// title + optional note (no repeat / reminder / priority /
// amount / linked transaction / category / time / search exists
// anywhere in the full Planner), and its actions are add, edit,
// tick/untick, move-to-journal and delete, grouped overdue /
// today / upcoming / done with an open count and a privacy note.
// The popup now carries every one of those: a dropdown switches
// this day / all plans (the same groupPlans groups, counts and
// wording; never horizontal scroll), convert and delete run the
// SAME App handlers (delete confirms inside
// handleDeleteJournalEntry, same wording), the open count sits
// in the header and the privacy note under an (i) button. No
// schema, sync or data-layer change; PIN still gates all data.

interface PlannerSheetModalProps {
  isOpen: boolean;
  lang: Lang;
  /** Calendar's selected day (YYYY-MM-DD). */
  date: string;
  entries: JournalEntry[];
  syncStateById?: Map<string, JournalSyncState>;
  onClose: () => void;
  onCreatePlan?: (date: string, title: string, note: string, meta?: PlanMeta, subtasks?: PlanSubtask[]) => void;
  onUpdatePlan?: (entry: JournalEntry, date: string, title: string, note: string, meta?: PlanMeta, subtasks?: PlanSubtask[]) => void;
  onTogglePlanSubtask?: (entry: JournalEntry, index: number) => void;
  onTogglePlanDone?: (entry: JournalEntry) => void;
  onConvertPlan?: (entry: JournalEntry) => void;
  onDeletePlan?: (entry: JournalEntry) => void;
  locked?: boolean;
  pinHash?: string;
  pinSalt?: string;
  onUnlock?: () => void;
  // [v7.7.73] Calendar month on screen, so that month loads from
  // the cloud (the same hook setter the Smart Calendar uses).
  onMonthChange?: (monthKey: string) => void;
  // [v7.7.73] Open straight into this plan's edit form (a tap on
  // the Dashboard plans section); the same form and handlers.
  editEntryId?: string | null;
}

type PlanDraft = { id: string | null; date: string; title: string; note: string; meta: PlanMeta; subtasks: PlanSubtask[] };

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
  onTogglePlanSubtask,
  onConvertPlan,
  onDeletePlan,
  locked = false,
  pinHash = '',
  pinSalt = '',
  onUnlock,
  onMonthChange,
  editEntryId = null,
}) => {
  const my = lang === 'my';
  const sheetStyle = useSheetViewport(isOpen);
  const [draft, setDraft] = useState<PlanDraft | null>(null);
  const [scope, setScope] = useState<'day' | 'all'>('day');
  // [v7.7.73] Google Calendar style month view, with the old list
  // one tap away. The sheet owns the chosen day while it is open,
  // so tapping a date shows that day's plans and adds to it.
  const [view, setView] = useState<PlannerSurfaceView>('calendar');
  const [activeDate, setActiveDate] = useState(date);
  const [showInfo, setShowInfo] = useState(false);
  const draftStartRef = useRef('');
  const formRef = useRef<HTMLDivElement | null>(null);

  // Fresh sheet each open: no stale draft from another day.
  useEffect(() => {
    if (isOpen) {
      const target = editEntryId ? entries.find((e) => e.id === editEntryId) : undefined;
      if (target) {
        const plan = parsePlan(target);
        const next = { id: target.id, date: target.date, title: plan.title, note: plan.note, meta: parsePlanMeta(target), subtasks: parsePlanSubtasks(target) };
        draftStartRef.current = JSON.stringify(next);
        setDraft(next);
        setActiveDate(target.date);
      } else {
        setDraft(null);
        setActiveDate(date);
      }
    }
    setScope('day');
    setView('calendar');
    setShowInfo(false);
    // entries is read only at open time, on purpose: a sync
    // arrival while editing must never reset the draft.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, date, editEntryId]);

  useEffect(() => {
    if (draft) formRef.current?.scrollIntoView({ block: 'start' });
  }, [draft?.id, draft === null]);

  const dayPlans = useMemo(
    () => sortPlansHighFirst(journalEntriesForDate(entries.filter(isPlanEntry), activeDate)),
    [entries, activeDate],
  );
  // [v7.7.56] The full Planner's own grouping, same entries list
  // and same today, so the popup and the Journal screen can
  // never disagree about overdue / today / upcoming / done.
  const todayStr = getLocalDateString(new Date());
  const planGroups = useMemo(() => groupPlans(entries, todayStr), [entries, todayStr]);
  const openPlanCount = planGroups.overdue.length + planGroups.today.length;
  const totalPlans =
    planGroups.overdue.length + planGroups.today.length + planGroups.upcoming.length + planGroups.done.length;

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
    // Hand the cloud month back to the Dashboard calendar's day.
    onMonthChange?.(date.slice(0, 7));
    onClose();
  };

  const saveDraft = () => {
    if (!draft || !draft.title.trim() || !draft.date) return;
    if (draft.id) {
      const cur = entries.find((e) => e.id === draft.id);
      if (cur) onUpdatePlan?.(cur, draft.date, draft.title.trim(), draft.note.trim(), draft.meta, draft.subtasks);
    } else {
      onCreatePlan?.(draft.date, draft.title.trim(), draft.note.trim(), draft.meta, draft.subtasks);
    }
    // A plan saved for another day must not vanish from sight:
    // the calendar jumps to its day; the list switches to all
    // plans, where its group shows it.
    if (view === 'calendar') setActiveDate(draft.date);
    else if (draft.date !== activeDate) setScope('all');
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

  // [v7.7.56] One plan row for both scopes: tick, title, note,
  // date + sync state, then edit / move-to-journal / delete with
  // visible labels in the same row block (44px targets, wraps
  // instead of scrolling sideways). Delete confirms inside the
  // App handler with the full Planner's exact wording.
  const renderPlan = (entry: JournalEntry) => {
    const plan = parsePlan(entry);
    const done = planIsDone(entry);
    return (
      <li
        key={entry.id}
        data-planner-sheet-item={entry.id}
        className="rounded-2xl bg-slate-50 px-3 py-2 ring-1 ring-slate-100"
      >
        <div className="flex items-start gap-2">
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
          <PlanMetaChips lang={lang} meta={parsePlanMeta(entry)} />
          <PlanSubtaskList lang={lang} entry={entry} onToggleSubtask={onTogglePlanSubtask} />
          <span className="block text-xs font-semibold text-violet-700">
            {formatJournalDateLabel(entry.date, lang)} · {syncLabel(entry)}
          </span>
        </span>
        </div>
        <div className="mt-1 flex flex-wrap gap-1.5">
            <button
              type="button"
              data-planner-sheet-edit={entry.id}
              aria-label={my ? 'ပြင်မည်' : 'Edit plan'}
              title={my ? 'ပြင်မည်' : 'Edit plan'}
              onClick={() => startDraft({ id: entry.id, date: entry.date, title: plan.title, note: plan.note, meta: parsePlanMeta(entry), subtasks: parsePlanSubtasks(entry) })}
              className="flex min-h-11 items-center gap-1 rounded-full bg-white px-2.5 text-xs font-black text-violet-700 ring-1 ring-violet-100"
            >
              <Pencil className="h-3.5 w-3.5" />
              {my ? 'ပြင်မည်' : 'Edit'}
            </button>
            <button
              type="button"
              data-planner-sheet-convert={entry.id}
              aria-label={my ? 'မှတ်စုအဖြစ် ပြောင်းမည်' : 'Move to journal'}
              title={my ? 'မှတ်စုအဖြစ် ပြောင်းမည်' : 'Move to journal'}
              onClick={() => onConvertPlan?.(entry)}
              className="flex min-h-11 items-center gap-1 rounded-full bg-white px-2.5 text-xs font-black text-violet-700 ring-1 ring-violet-100"
            >
              <NotebookPen className="h-3.5 w-3.5" />
              {my ? 'မှတ်စုပြောင်း' : 'To journal'}
            </button>
            <button
              type="button"
              data-planner-sheet-delete={entry.id}
              aria-label={my ? 'ဖျက်မည်' : 'Delete plan'}
              title={my ? 'ဖျက်မည်' : 'Delete plan'}
              onClick={() => onDeletePlan?.(entry)}
              className="flex min-h-11 items-center gap-1 rounded-full bg-white px-2.5 text-xs font-black text-rose-600 ring-1 ring-rose-100"
            >
              <Trash2 className="h-3.5 w-3.5" />
              {my ? 'ဖျက်မည်' : 'Delete'}
            </button>
        </div>
      </li>
    );
  };

  const groups = [
    ['overdue', my ? 'ကျော်လွန်နေသည်' : 'Overdue', planGroups.overdue],
    ['today', my ? 'ဒီနေ့' : 'Today', planGroups.today],
    ['upcoming', my ? 'လာမည့်ရက်များ' : 'Upcoming', planGroups.upcoming],
    ['done', my ? 'ပြီးစီးပြီး' : 'Done', planGroups.done],
  ] as const;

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
              {!locked && openPlanCount > 0 && (
                <span
                  data-planner-sheet-open-count="true"
                  className="rounded-full bg-violet-100 px-2 py-0.5 text-[11px] font-black text-violet-700"
                >
                  {openPlanCount}
                </span>
              )}
            </span>
            <span className="block break-words text-[11px] font-bold leading-tight text-violet-600">
              {formatJournalDateLabel(activeDate, lang)}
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
                <div className="flex flex-wrap items-center gap-1.5" data-planner-sheet-toolbar="true">
                  <PlannerViewToggle lang={lang} view={view} onChange={setView} dataPrefix="planner-sheet" />
                  {view === 'list' && (
                  <select
                    data-planner-sheet-scope="true"
                    aria-label={my ? 'ပြသမည့် အစီအစဉ်' : 'Plans to show'}
                    value={scope}
                    onChange={(e) => setScope(e.target.value === 'all' ? 'all' : 'day')}
                    className="min-h-11 min-w-0 flex-1 rounded-full border border-violet-100 bg-violet-50 px-3 text-base font-black text-violet-900 outline-none focus:border-violet-400"
                  >
                    <option value="day">{my ? 'ဤနေ့' : 'This day'}</option>
                    <option value="all">{my ? 'အားလုံး' : 'All plans'}</option>
                  </select>
                  )}
                  <button
                    type="button"
                    data-planner-sheet-info="true"
                    aria-expanded={showInfo}
                    aria-label={my ? 'အချက်အလက်' : 'About plans'}
                    title={my ? 'အချက်အလက်' : 'About plans'}
                    onClick={() => setShowInfo((v) => !v)}
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-500"
                  >
                    <Info className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    data-planner-sheet-add="true"
                    onClick={() => startDraft({ id: null, date: activeDate, title: '', note: '', meta: { ...EMPTY_PLAN_META }, subtasks: [] })}
                    className="flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-full bg-violet-600 px-4 text-sm font-black text-white"
                  >
                    <Plus className="h-4 w-4" />
                    {my ? 'အစီအစဉ် ထည့်မည်' : 'Add plan'}
                  </button>
                </div>
              )}
              {showInfo && !draft && (
                <p className="mt-1.5 flex items-start gap-1.5 text-xs font-semibold text-slate-500" data-planner-sheet-info-text="true">
                  <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  <span>{my
                    ? 'ကိုယ်တစ်ယောက်တည်းသာ မြင်ရပါသည်။ မှတ်စုနှင့်အတူ သိမ်းပြီး PIN ဖြင့်လည်း ကာကွယ်ထားပါသည်။'
                    : 'Only you can see plans. They are stored with your notes and covered by the PIN lock.'}</span>
                </p>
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
                  <PlanSubtaskFields lang={lang} value={draft.subtasks} prefix="planner-sheet" onChange={(subtasks) => setDraft({ ...draft, subtasks })} />
                  <PlanMetaFields lang={lang} value={draft.meta} prefix="planner-sheet" onChange={(meta) => setDraft({ ...draft, meta })} />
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

              {view === 'calendar' && !draft && (
                <div className="mt-2.5">
                  {/* Keyed by the chosen month so a plan saved into
                      another month re-opens the grid on that month;
                      browsing months without choosing never snaps. */}
                  <PlannerCalendarView
                    key={activeDate.slice(0, 7)}
                    lang={lang}
                    entries={entries}
                    selectedDate={activeDate}
                    onSelectDate={setActiveDate}
                    onMonthChange={onMonthChange}
                  />
                  <h3 className="mt-2.5 text-xs font-black text-violet-800" data-planner-sheet-day-heading="true">
                    {formatJournalDateLabel(activeDate, lang)} · {dayPlans.length}
                  </h3>
                </div>
              )}

              {view === 'calendar' || scope === 'day' ? (
                dayPlans.length === 0 && !draft ? (
                  <p className="py-3 text-center text-xs font-semibold text-slate-400" data-planner-sheet-empty="true">
                    {my ? 'ဒီနေ့အတွက် အစီအစဉ် မရှိသေးပါ' : 'No plans for this day yet'}
                  </p>
                ) : (
                  <ul className="mt-2.5 space-y-1.5" data-planner-sheet-list="true">
                    {dayPlans.map(renderPlan)}
                  </ul>
                )
              ) : (
                <>
                  {groups.map(([key, label, items]) => items.length > 0 && (
                    <div key={key} className="mt-3" data-planner-sheet-group={key}>
                      <h3 className="text-xs font-black text-violet-800">{label} · {items.length}</h3>
                      <ul className="mt-1.5 space-y-1.5">{items.map(renderPlan)}</ul>
                    </div>
                  ))}
                  {totalPlans === 0 && !draft && (
                    <p className="py-3 text-center text-xs font-semibold text-slate-400" data-planner-sheet-empty="true">
                      {my ? 'အစီအစဉ် မရှိသေးပါ။ အပေါ်က ခလုတ်ဖြင့် ထည့်နိုင်ပါသည်။' : 'No plans yet. Add one with the button above.'}
                    </p>
                  )}
                </>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
