import React, { useMemo, useState } from 'react';
import { Bookmark, Check, Eye, EyeOff, Flame, History, ListTodo, Lock, MapPin, NotebookPen, PenLine, Trash2 } from 'lucide-react';
import type { JournalEntry } from '../types';
import type { Lang } from '../utils/i18n';
import { textOf } from '../utils/i18nText';
import type { JournalSyncState } from '../hooks/useJournal';
import {
  formatJournalDateLabel,
  formatJournalTime,
  journalEntriesForDate,
} from '../utils/journal';
import {
  JOURNAL_MOODS,
  JOURNAL_SECTIONS,
  journalBodyText,
  journalIsBookmarked,
  journalMoodOf,
  journalOnThisDay,
  journalPlaceOf,
  journalStreak,
  journalColorOf,
  journalTopicsOf,
  journalTagsOf,
  isPlanEntry,
  parsePlan,
  planIsDone,
} from '../utils/journalInsights';
import { JournalRichText } from './JournalRichText';
import { JOURNAL_SECTION_ICONS } from './JournalView';
import { JournalLockGate } from './JournalLockGate';

// [v7.7.11] Day Journal directly BELOW the calendar summary (user
// order 2026-12-14). Rendered only while Daily Notes is enabled —
// while off there is no section, no pen marker, no listener and no
// write (the opt-in flag itself lives in Settings/Account, default
// OFF). The eye toggle here only shows/hides this block on screen;
// it never deletes or unsubscribes anything. Entries are the
// owner's only, never wallet-scoped; shared-wallet members never
// see them. Mood/tags/streak/on-this-day are derived from the
// entry text and dates (journalInsights) — no schema change, no
// photo/scan, no LLM.

interface DayJournalCardProps {
  lang: Lang;
  /** Calendar's selected day (YYYY-MM-DD). */
  date: string;
  /** All loaded entries (streak + on-this-day read across days). */
  entries: JournalEntry[];
  syncStateById?: Map<string, JournalSyncState>;
  isGuest?: boolean;
  onAdd?: (date: string) => void;
  onEdit?: (entry: JournalEntry) => void;
  onDelete?: (entry: JournalEntry) => void;
  onTogglePlanDone?: (entry: JournalEntry) => void;
  // [v7.7.12] App-PIN journal lock: while locked the panel shows
  // only the PIN gate — no entry text, no add/edit buttons.
  locked?: boolean;
  pinHash?: string;
  pinSalt?: string;
  onUnlock?: () => void;
}

export const DayJournalCard: React.FC<DayJournalCardProps> = ({
  lang,
  date,
  entries,
  syncStateById,
  isGuest = false,
  onAdd,
  onEdit,
  onDelete,
  onTogglePlanDone,
  locked = false,
  pinHash = '',
  pinSalt = '',
  onUnlock,
}) => {
  const my = lang === 'my';
  const [visible, setVisible] = useState(true);
  // [v7.7.23] Plans for the selected day sit beside that day's
  // journal entries; notes/streak/on-this-day read notes only.
  const notes = useMemo(() => entries.filter((e) => !isPlanEntry(e)), [entries]);
  const dayEntries = useMemo(() => journalEntriesForDate(notes, date), [notes, date]);
  const dayPlans = useMemo(
    () => journalEntriesForDate(entries.filter(isPlanEntry), date),
    [entries, date],
  );
  const streak = useMemo(() => journalStreak(notes, date), [notes, date]);
  const onThisDay = useMemo(() => journalOnThisDay(notes, date), [notes, date]);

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

  const entryChips = (entry: JournalEntry) => {
    const mood = journalMoodOf(entry);
    const moodLabel = mood ? JOURNAL_MOODS.find((m) => m.id === mood) : null;
    const tags = journalTagsOf(entry);
    const bookmarked = journalIsBookmarked(entry);
    const topics = journalTopicsOf(entry)
      .map((id) => JOURNAL_SECTIONS.find((x) => x.id === id)!)
      .filter(Boolean);
    const color = journalColorOf(entry);
    return (
      <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
        {topics.map((section) => {
          const SectionIcon = JOURNAL_SECTION_ICONS[section.id];
          return (
            <span
              key={section.id}
              data-journal-section-chip={section.id}
              className="inline-flex items-center gap-1 rounded-full bg-violet-100 px-2 py-0.5 text-[11px] font-black text-violet-800"
            >
              <SectionIcon className="h-3 w-3" />
              {my ? section.my : section.en}
            </span>
          );
        })}
        {color && (
          <span
            data-journal-color-dot={color.id}
            role="img"
            aria-label={my ? `${color.my} အရောင်` : `${color.en} colour`}
            title={my ? color.my : color.en}
            className="h-4 w-4 rounded-full ring-1 ring-black/10"
            style={{ background: color.dot }}
          />
        )}
        {moodLabel && (
          <span
            data-journal-mood={mood}
            className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-black text-slate-800"
          >
            <span className="h-3 w-3 rounded-full ring-1 ring-black/10" style={{ background: moodLabel.color }} />
            {textOf({ my: `စိတ်အခြေအနေ — ${moodLabel.my}`, en: `Mood — ${moodLabel.en}` }, lang)}
          </span>
        )}
        {tags.map((tag) => (
          <span
            key={tag}
            data-journal-tag={tag}
            className="rounded-full bg-violet-100 px-2 py-0.5 text-[11px] font-black text-violet-800"
          >
            #{tag}
          </span>
        ))}
        {bookmarked && (
          <span data-journal-bookmarked="true" className="inline-flex items-center gap-0.5 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-black text-amber-800">
            <Bookmark className="h-3 w-3" />
            {my ? 'အမှတ်အသား' : 'Bookmarked'}
          </span>
        )}
      </div>
    );
  };

  return (
    <section
      className="w-full min-w-0 rounded-3xl border border-violet-200 bg-white p-3 shadow-2xs"
      data-journal-panel="true"
      aria-label={my ? 'နေ့စဉ်မှတ်စု' : 'Daily Notes'}
    >
      <div className="flex items-center justify-between gap-2">
        <h3 className="flex min-w-0 items-center gap-1.5 text-sm font-black text-violet-950">
          <NotebookPen className="h-4 w-4 shrink-0 text-violet-600" />
          <span className="break-words">
            {textOf({ my: 'ဒီနေ့မှတ်စု', en: 'Journal for this day' }, lang)}
            {' · '}
            {formatJournalDateLabel(date, lang)}
          </span>
        </h3>
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-pressed={visible}
          data-journal-visibility-toggle="true"
          className="flex min-h-11 shrink-0 items-center gap-1 rounded-full bg-violet-50 px-3 text-xs font-black text-violet-700"
        >
          {visible ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
          {visible
            ? textOf({ my: 'ဝှက်မည်', en: 'Hide' }, lang)
            : textOf({ my: 'ပြမည်', en: 'Show' }, lang)}
        </button>
      </div>

      {visible && locked && (
        <div className="mt-2">
          <JournalLockGate lang={lang} pinHash={pinHash} pinSalt={pinSalt} onUnlock={() => onUnlock?.()} compact />
        </div>
      )}
      {visible && !locked && (
        <div data-journal-day-body="true">
          <p className="mt-1 flex items-start gap-1 text-[11px] font-semibold text-violet-700">
            <Lock className="mt-0.5 h-3 w-3 shrink-0" />
            <span>
              {my
                ? 'ကိုယ်တစ်ယောက်တည်းသာ မြင်ရပါသည်။ မျှဝေထားသော ပိုက်ဆံအိတ် အဖွဲ့ဝင်များ မမြင်ရပါ။'
                : 'Only you can see this. Shared-wallet members cannot.'}
            </span>
          </p>
          {isGuest && (
            <p className="mt-1.5 rounded-xl bg-amber-50 px-2.5 py-1.5 text-[11px] font-semibold text-amber-800">
              {my
                ? 'ဧည့်သည်အဖြစ် ဒီစက်ထဲမှာသာ သိမ်းထားပါသည်။ အကောင့်ဝင်ပြီး ပေါင်းထည့်မှ Cloud မှာ သိမ်းပါမည်။'
                : 'Guest notes stay on this device. Sign in and merge to keep them in the cloud.'}
            </p>
          )}

          {streak > 0 && (
            <p
              data-journal-streak={streak}
              className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-black text-amber-800"
            >
              <Flame className="h-3.5 w-3.5" />
              {textOf(
                {
                  my: `${streak} ရက်ဆက်တိုက် မှတ်စုရေးထားသည်`,
                  en: `${streak}-day writing streak`,
                },
                lang,
              )}
            </p>
          )}

          {dayPlans.length > 0 && (
            <div className="mt-2" data-journal-day-plans="true">
              <h4 className="flex items-center gap-1.5 text-xs font-black text-violet-950">
                <ListTodo className="h-3.5 w-3.5 text-violet-600" />
                {my ? 'ဒီနေ့ အစီအစဉ်' : 'Plans for this day'}
              </h4>
              <ul className="mt-1.5 space-y-1.5">
                {dayPlans.map((entry) => {
                  const plan = parsePlan(entry);
                  const done = planIsDone(entry);
                  return (
                    <li key={entry.id} data-journal-day-plan={entry.id}
                      className="flex items-center gap-2 rounded-xl bg-violet-50/60 px-2.5 py-1.5">
                      <button type="button" data-journal-day-plan-tick={entry.id}
                        aria-pressed={done}
                        aria-label={done ? (my ? 'မပြီးသေးဟု ပြန်ထားမည်' : 'Mark not done') : (my ? 'ပြီးပြီဟု အမှတ်ခြစ်မည်' : 'Mark done')}
                        onClick={() => onTogglePlanDone?.(entry)}
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${
                          done ? 'bg-emerald-500 text-white' : 'bg-white text-slate-400 ring-1 ring-slate-200'
                        }`}>
                        <Check className="h-5 w-5" />
                      </button>
                      <span className="min-w-0 flex-1">
                        <span className={`block break-words text-sm font-black ${done ? 'text-slate-400 line-through' : 'text-slate-900'}`}>
                          {plan.title}
                        </span>
                        {plan.note && (
                          <span className="block break-words text-xs font-semibold text-slate-500">{plan.note}</span>
                        )}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          {dayEntries.length === 0 ? (
            <p className="py-3 text-center text-xs font-semibold text-slate-400">
              {my ? 'ဒီနေ့အတွက် မှတ်စု မရှိသေးပါ' : 'No notes for this day yet'}
            </p>
          ) : (
            <div className="mt-2 space-y-2">
              {dayEntries.map((entry) => (
                <article
                  key={entry.id}
                  className={`rounded-xl p-3 ring-1 ${journalColorOf(entry)?.card || 'bg-violet-50/60 ring-transparent'}`}
                  data-journal-entry-id={entry.id}
                >
                  {journalPlaceOf(entry) && (
                    <p className="mb-1 inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-black text-emerald-800" data-journal-place="true">
                      <MapPin className="h-3 w-3" />
                      {journalPlaceOf(entry)}
                    </p>
                  )}
                  <JournalRichText entry={entry} className="text-sm leading-relaxed text-slate-800" />
                  {entryChips(entry)}
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-semibold text-slate-400">
                      {formatJournalTime(entry.createdAt)}
                    </span>
                    <span className="text-[11px] font-bold text-slate-400">
                      {syncLabel(entry)}
                    </span>
                    <span className="flex-1" />
                    <button
                      type="button"
                      aria-label={my ? 'ပြင်မည်' : 'Edit'}
                      title={my ? 'ပြင်မည်' : 'Edit'}
                      onClick={() => onEdit?.(entry)}
                      className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-violet-700 ring-1 ring-violet-100"
                    >
                      <PenLine className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      aria-label={my ? 'ဖျက်မည်' : 'Delete'}
                      title={my ? 'ဖျက်မည်' : 'Delete'}
                      onClick={() => onDelete?.(entry)}
                      className="flex h-11 w-11 items-center justify-center rounded-full bg-rose-50 text-rose-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}

          <button
            type="button"
            onClick={() => onAdd?.(date)}
            className="mt-2 min-h-11 w-full rounded-full bg-violet-600 px-3.5 text-xs font-black text-white"
            data-journal-add="true"
          >
            {my ? '+ မှတ်စုအသစ်ရေးမည်' : '+ Write a new note'}
          </button>

          {onThisDay.length > 0 && (
            <div className="mt-3 border-t border-violet-100 pt-2.5" data-journal-on-this-day="true">
              <h4 className="flex items-center gap-1.5 text-xs font-black text-violet-950">
                <History className="h-3.5 w-3.5 text-violet-600" />
                {textOf({ my: 'ယခင်နှစ်များက ဒီနေ့', en: 'On this day in past years' }, lang)}
              </h4>
              <div className="mt-1.5 space-y-1.5">
                {onThisDay.map((entry) => (
                  <button
                    key={entry.id}
                    type="button"
                    onClick={() => onEdit?.(entry)}
                    className="block w-full rounded-xl bg-slate-50 p-2.5 text-left"
                    data-journal-on-this-day-entry={entry.id}
                  >
                    <span className="block text-[11px] font-black text-slate-500">
                      {formatJournalDateLabel(entry.date, lang)}
                    </span>
                    <span className="mt-0.5 block whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-700">
                      {journalBodyText(entry)}
                    </span>
                    {entryChips(entry)}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
};
