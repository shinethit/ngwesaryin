import React from 'react';
import { Check, Plus, Trash2 } from 'lucide-react';
import type { JournalEntry } from '../types';
import type { Lang } from '../utils/i18n';
import { parsePlanSubtasks, planSubtaskProgress, type PlanSubtask } from '../utils/journalInsights';

// [v7.7.74] To Do + Sub To Do (user order 2026-12-20): a plan is
// the task, its subtasks are checklist lines inside the SAME plan
// entry (journalInsights) — one data path, same sync/PIN/tombstone.
// One shared list + editor for the Dashboard popup and the full
// Planner, so the two surfaces can never drift apart. Compact,
// never horizontal scroll: rows wrap, inputs shrink (min-w-0).

/** "2/5" progress chip, or nothing when there are no subtasks. */
export const PlanSubtaskProgress: React.FC<{ entry: Pick<JournalEntry, 'text'> }> = ({ entry }) => {
  const { done, total } = planSubtaskProgress(entry);
  if (total === 0) return null;
  return (
    <span
      data-plan-subtask-progress={`${done}/${total}`}
      className={`shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-black ${
        done === total ? 'bg-emerald-100 text-emerald-800' : 'bg-violet-100 text-violet-800'
      }`}
    >
      {done}/{total}
    </span>
  );
};

/** Subtasks under a plan row: tick/untick in place, progress bar. */
export const PlanSubtaskList: React.FC<{
  lang: Lang;
  entry: JournalEntry;
  onToggleSubtask?: (entry: JournalEntry, index: number) => void;
}> = ({ lang, entry, onToggleSubtask }) => {
  const my = lang === 'my';
  const subtasks = parsePlanSubtasks(entry);
  if (subtasks.length === 0) return null;
  const done = subtasks.filter((s) => s.done).length;
  return (
    <span className="mt-1 block" data-plan-subtasks={entry.id}>
      <span className="flex items-center gap-1.5">
        <span className="h-1.5 min-w-0 flex-1 overflow-hidden rounded-full bg-violet-100" aria-hidden>
          <span
            className="block h-full rounded-full bg-emerald-500"
            style={{ width: `${Math.round((done / subtasks.length) * 100)}%` }}
          />
        </span>
        <PlanSubtaskProgress entry={entry} />
      </span>
      <span className="mt-0.5 block">
        {subtasks.map((s, i) => (
          <span key={i} className="flex min-w-0 items-center gap-1">
            <button
              type="button"
              data-plan-subtask-tick={`${entry.id}:${i}`}
              aria-pressed={s.done}
              aria-label={`${s.title} — ${s.done ? (my ? 'မပြီးသေးဟု ပြန်ထားမည်' : 'Mark not done') : (my ? 'ပြီးပြီဟု အမှတ်ခြစ်မည်' : 'Mark done')}`}
              onClick={() => onToggleSubtask?.(entry, i)}
              className="flex h-9 w-9 shrink-0 items-center justify-center"
            >
              <span className={`flex h-5 w-5 items-center justify-center rounded-md ${s.done ? 'bg-emerald-500 text-white' : 'bg-white text-transparent ring-1 ring-violet-300'}`}>
                <Check className="h-3.5 w-3.5" />
              </span>
            </button>
            <span className={`min-w-0 flex-1 break-words text-xs font-bold ${s.done ? 'text-slate-400 line-through' : 'text-slate-700'}`}>
              {s.title}
            </span>
          </span>
        ))}
      </span>
    </span>
  );
};

/** Subtask rows inside the plan form: add / edit / tick / delete.
 *  Optional — a plan with none saves exactly as before. */
export const PlanSubtaskFields: React.FC<{
  lang: Lang;
  value: PlanSubtask[];
  prefix: string;
  onChange: (next: PlanSubtask[]) => void;
}> = ({ lang, value, prefix, onChange }) => {
  const my = lang === 'my';
  const set = (i: number, next: PlanSubtask) => onChange(value.map((s, j) => (j === i ? next : s)));
  return (
    <div className="mt-2" data-plan-subtask-fields={prefix}>
      <span className="text-xs font-black text-violet-900">
        {my ? 'လုပ်စရာ အသေးများ (Sub To Do)' : 'Subtasks (Sub To Do)'}
        {value.filter((s) => s.title.trim()).length > 0 && (
          <span className="ml-1.5 rounded-full bg-violet-100 px-1.5 py-0.5 text-[10px] font-black text-violet-800">
            {value.filter((s) => s.done && s.title.trim()).length}/{value.filter((s) => s.title.trim()).length}
          </span>
        )}
      </span>
      {value.map((s, i) => (
        <div key={i} className="mt-1.5 flex min-w-0 items-center gap-1">
          <button
            type="button"
            data-plan-subtask-field-tick={`${prefix}:${i}`}
            aria-pressed={s.done}
            aria-label={s.done ? (my ? 'မပြီးသေးဟု ပြန်ထားမည်' : 'Mark not done') : (my ? 'ပြီးပြီဟု အမှတ်ခြစ်မည်' : 'Mark done')}
            onClick={() => set(i, { ...s, done: !s.done })}
            className="flex h-11 w-9 shrink-0 items-center justify-center"
          >
            <span className={`flex h-5 w-5 items-center justify-center rounded-md ${s.done ? 'bg-emerald-500 text-white' : 'bg-white text-transparent ring-1 ring-violet-300'}`}>
              <Check className="h-3.5 w-3.5" />
            </span>
          </button>
          {/* 16px like every plan input — iOS must not auto-zoom. */}
          <input
            type="text"
            value={s.title}
            data-plan-subtask-input={`${prefix}:${i}`}
            onChange={(e) => set(i, { ...s, title: e.target.value })}
            placeholder={my ? 'လုပ်စရာ အသေး…' : 'Subtask…'}
            className={`min-h-11 min-w-0 flex-1 rounded-xl border border-violet-100 bg-white px-3 text-base font-semibold outline-none focus:border-violet-400 ${s.done ? 'text-slate-400 line-through' : 'text-slate-800'}`}
          />
          <button
            type="button"
            data-plan-subtask-delete={`${prefix}:${i}`}
            aria-label={my ? 'လုပ်စရာအသေး ဖျက်မည်' : 'Delete subtask'}
            title={my ? 'ဖျက်မည်' : 'Delete'}
            onClick={() => onChange(value.filter((_, j) => j !== i))}
            className="flex h-11 w-9 shrink-0 items-center justify-center rounded-full text-rose-600"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ))}
      <button
        type="button"
        data-plan-subtask-add={prefix}
        onClick={() => onChange([...value, { title: '', done: false }])}
        className="mt-1.5 flex min-h-11 items-center gap-1 rounded-full bg-white px-3.5 text-xs font-black text-violet-700 ring-1 ring-violet-200"
      >
        <Plus className="h-3.5 w-3.5" />
        {my ? 'လုပ်စရာအသေး ထည့်မည်' : 'Add subtask'}
      </button>
    </div>
  );
};
