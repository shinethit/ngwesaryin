import React, { useState } from 'react';
import { Bell, Info, Repeat, X } from 'lucide-react';
import type { Lang } from '../utils/i18n';
import type { PlanMeta, PlanPriority, PlanRepeat } from '../utils/journalInsights';

// [v7.7.57] Planner repeat / reminder / priority (user,
// 2026-12-18: "Repeat/reminder/priority ထည့်ပါ"). ONE shared
// field block and ONE shared chip row for the Dashboard popup,
// the full Planner and the day card, so the wording, options and
// colours can never drift apart. Dropdowns only (never a
// sideways chip row), nothing required, 44px targets, 16px
// fields, and the explanation lives under an (i) button. The
// values ride the plan's own text marker (journalInsights
// #plan-x-…): no stored field, no schema or sync change.

export const PLAN_PRIORITY_LABELS: Record<PlanPriority, { my: string; en: string; chip: string }> = {
  high: { my: 'မြင့်', en: 'High', chip: 'bg-rose-100 text-rose-800' },
  medium: { my: 'အလယ်', en: 'Medium', chip: 'bg-amber-100 text-amber-800' },
  low: { my: 'နိမ့်', en: 'Low', chip: 'bg-sky-100 text-sky-800' },
};
export const PLAN_REPEAT_LABELS: Record<PlanRepeat, { my: string; en: string }> = {
  daily: { my: 'နေ့တိုင်း', en: 'Daily' },
  weekly: { my: 'အပတ်တိုင်း', en: 'Weekly' },
  monthly: { my: 'လတိုင်း', en: 'Monthly' },
  yearly: { my: 'နှစ်တိုင်း', en: 'Yearly' },
};

/** Colour priority chip + repeat chip + reminder time; nothing
 *  at all when the plan carries none of them (old plans look
 *  exactly as before). */
export const PlanMetaChips: React.FC<{ lang: Lang; meta: PlanMeta }> = ({ lang, meta }) => {
  const my = lang === 'my';
  if (!meta.priority && !meta.repeat && !meta.reminderTime) return null;
  return (
    <span className="mt-1 flex flex-wrap items-center gap-1" data-plan-meta-chips="true">
      {meta.priority && (
        <span
          data-plan-priority={meta.priority}
          className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-black ${PLAN_PRIORITY_LABELS[meta.priority].chip}`}
        >
          {my ? PLAN_PRIORITY_LABELS[meta.priority].my : PLAN_PRIORITY_LABELS[meta.priority].en}
        </span>
      )}
      {meta.repeat && (
        <span
          data-plan-repeat={meta.repeat}
          className="inline-flex items-center gap-0.5 rounded-full bg-violet-100 px-2 py-0.5 text-[11px] font-black text-violet-800"
        >
          <Repeat className="h-3 w-3" />
          {my ? PLAN_REPEAT_LABELS[meta.repeat].my : PLAN_REPEAT_LABELS[meta.repeat].en}
        </span>
      )}
      {meta.reminderTime && (
        <span
          data-plan-reminder={meta.reminderTime}
          className="inline-flex items-center gap-0.5 rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-black text-emerald-800"
        >
          <Bell className="h-3 w-3" />
          {meta.reminderTime}
        </span>
      )}
    </span>
  );
};

interface PlanMetaFieldsProps {
  lang: Lang;
  value: PlanMeta;
  onChange: (next: PlanMeta) => void;
  /** data-attribute prefix: 'planner-sheet' or 'journal-plan'. */
  prefix: string;
}

const FIELD =
  'mt-1 min-h-11 w-full min-w-0 rounded-xl border border-violet-100 bg-white px-2.5 text-base font-semibold text-slate-800 outline-none focus:border-violet-400';

export const PlanMetaFields: React.FC<PlanMetaFieldsProps> = ({ lang, value, onChange, prefix }) => {
  const my = lang === 'my';
  const [showInfo, setShowInfo] = useState(false);
  const attr = (name: string) => ({ [`data-${prefix}-${name}`]: 'true' });
  return (
    <div className="mt-2" {...attr('meta')}>
      {/* Two dropdowns in one row — never horizontal scroll. */}
      <div className="grid grid-cols-2 gap-1.5">
        <label className="min-w-0 text-xs font-black text-violet-900">
          {my ? 'အရေးကြီးမှု' : 'Priority'}
          <select
            {...attr('priority')}
            aria-label={my ? 'အရေးကြီးမှု' : 'Priority'}
            value={value.priority || ''}
            onChange={(e) => onChange({ ...value, priority: (e.target.value || null) as PlanPriority | null })}
            className={FIELD}
          >
            <option value="">{my ? 'မသတ်မှတ်' : 'None'}</option>
            <option value="high">{my ? 'မြင့်' : 'High'}</option>
            <option value="medium">{my ? 'အလယ်' : 'Medium'}</option>
            <option value="low">{my ? 'နိမ့်' : 'Low'}</option>
          </select>
        </label>
        <label className="min-w-0 text-xs font-black text-violet-900">
          {my ? 'ထပ်လုပ်မည်' : 'Repeat'}
          <select
            {...attr('repeat')}
            aria-label={my ? 'ထပ်လုပ်မည်' : 'Repeat'}
            value={value.repeat || ''}
            onChange={(e) => onChange({ ...value, repeat: (e.target.value || null) as PlanRepeat | null })}
            className={FIELD}
          >
            <option value="">{my ? 'မထပ်ပါ' : 'Never'}</option>
            <option value="daily">{my ? 'နေ့တိုင်း' : 'Daily'}</option>
            <option value="weekly">{my ? 'အပတ်တိုင်း' : 'Weekly'}</option>
            <option value="monthly">{my ? 'လတိုင်း' : 'Monthly'}</option>
            <option value="yearly">{my ? 'နှစ်တိုင်း' : 'Yearly'}</option>
          </select>
        </label>
      </div>
      <div className="mt-2 flex items-end gap-1.5">
        <label className="min-w-0 flex-1 text-xs font-black text-violet-900">
          {my ? 'သတိပေးချိန် (မထည့်လည်းရ)' : 'Reminder time (optional)'}
          <input
            type="time"
            {...attr('reminder')}
            aria-label={my ? 'သတိပေးချိန်' : 'Reminder time'}
            value={value.reminderTime || ''}
            onChange={(e) => onChange({ ...value, reminderTime: e.target.value || null })}
            className={FIELD}
          />
        </label>
        {value.reminderTime && (
          <button
            type="button"
            {...attr('reminder-clear')}
            aria-label={my ? 'သတိပေးချိန် ဖြုတ်မည်' : 'Clear reminder time'}
            title={my ? 'သတိပေးချိန် ဖြုတ်မည်' : 'Clear reminder time'}
            onClick={() => onChange({ ...value, reminderTime: null })}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-slate-500 ring-1 ring-slate-200"
          >
            <X className="h-4 w-4" />
          </button>
        )}
        <button
          type="button"
          {...attr('meta-info')}
          aria-expanded={showInfo}
          aria-label={my ? 'အချက်အလက်' : 'About repeat and reminders'}
          title={my ? 'အချက်အလက်' : 'About repeat and reminders'}
          onClick={() => setShowInfo((v) => !v)}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-slate-500 ring-1 ring-slate-200"
        >
          <Info className="h-4 w-4" />
        </button>
      </div>
      {showInfo && (
        <p className="mt-1.5 flex items-start gap-1.5 text-xs font-semibold text-slate-500" {...attr('meta-info-text')}>
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>{my
            ? 'ထပ်လုပ်မည့် အစီအစဉ်ကို ပြီးကြောင်း အမှတ်ခြစ်ရင် နောက်တစ်ကြိမ် အလိုအလျောက် ထည့်ပေးပါသည်။ သတိပေးချက်က App ဖွင့်ထားချိန်သာ ပေါ်ပြီး App ပိတ်ထားရင် အကြောင်းကြားချက် မလာပါ။ အသိပေးခွင့် ပေးထားပြီးမှသာ အသိပေးချက် ပေါ်ပါသည်။'
            : 'Ticking a repeating plan done adds the next one automatically. Reminders only show while the app is open — a closed app sends no notification. A notification appears only if you already allowed notifications.'}</span>
        </p>
      )}
    </div>
  );
};
