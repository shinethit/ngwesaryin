import React, { useMemo, useState } from 'react';
import { Bookmark, CalendarDays, ChevronLeft, ChevronRight, Download, Flame, History, List, Lock, MapPin, NotebookPen, PenLine, Plus, Search, Sparkles, Trash2 } from 'lucide-react';
import type { JournalEntry } from '../types';
import type { Lang } from '../utils/i18n';
import type { JournalSyncState } from '../hooks/useJournal';
import {
  formatJournalDateLabel,
  formatJournalTime,
  groupJournalEntriesByDate,
} from '../utils/journal';
import {
  JOURNAL_MOODS,
  buildJournalExportText,
  filterJournalEntries,
  journalBodyText,
  journalCalendarMonth,
  journalIsBookmarked,
  journalMoodOf,
  journalOnThisDay,
  journalPlaceOf,
  journalPromptForDate,
  journalStats,
  journalStreak,
  journalTagCounts,
  journalTagsOf,
  journalWordCount,
  type JournalMood,
} from '../utils/journalInsights';
import { JournalLockGate } from './JournalLockGate';
import { getLocalDateString } from '../utils/dateUtils';
import { textOf } from '../utils/i18nText';

// [v7.7.0] Daily Notes list (Sidebar item 8, enabled state only).
// Plain text rendering only. Search covers loaded entries; the
// explicit "Search all notes" button fetches the owner's full
// collection once. New strings use lang ternaries (th/zh -> EN).

interface JournalViewProps {
  lang: Lang;
  isGuest: boolean;
  entries: JournalEntry[];
  syncStateById: Map<string, JournalSyncState>;
  hasMore: boolean;
  loadingMore: boolean;
  searchedAll: boolean;
  searchingAll: boolean;
  onAddToday: () => void;
  onEdit: (entry: JournalEntry) => void;
  onDeleteRequest: (entry: JournalEntry) => void;
  onLoadMore: () => void;
  onSearchAll: () => void;
  // [v7.7.12] Fuller journal: prompt writing, bookmark toggle and
  // the app-PIN lock. All optional so older callers keep working.
  onAddWithPrompt?: (promptText: string) => void;
  onToggleBookmark?: (entry: JournalEntry) => void;
  locked?: boolean;
  pinHash?: string;
  pinSalt?: string;
  onUnlock?: () => void;
  onLock?: () => void;
}

export const JournalView: React.FC<JournalViewProps> = ({
  lang,
  isGuest,
  entries,
  syncStateById,
  hasMore,
  loadingMore,
  searchedAll,
  searchingAll,
  onAddToday,
  onEdit,
  onDeleteRequest,
  onLoadMore,
  onSearchAll,
  onAddWithPrompt,
  onToggleBookmark,
  locked = false,
  pinHash = '',
  pinSalt = '',
  onUnlock,
  onLock,
}) => {
  const my = lang === 'my';
  const [query, setQuery] = useState('');
  // [v7.7.11] Mood + tag filters (derived from entry text; the
  // stored shape is unchanged) and a calm writing streak.
  const [moodFilter, setMoodFilter] = useState<JournalMood | null>(null);
  const [tagFilter, setTagFilter] = useState<string | null>(null);
  // [v7.7.12] Calendar view + bookmark/date filters (derived).
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');
  const [bookmarkedOnly, setBookmarkedOnly] = useState(false);
  const [dateFilter, setDateFilter] = useState<string | null>(null);
  const todayStr = getLocalDateString(new Date());
  const [calCursor, setCalCursor] = useState(() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  });
  const visible = useMemo(
    () =>
      filterJournalEntries(entries, {
        query,
        tag: tagFilter,
        mood: moodFilter,
        bookmarkedOnly,
        date: dateFilter,
      }),
    [entries, query, tagFilter, moodFilter, bookmarkedOnly, dateFilter],
  );
  const stats = useMemo(() => journalStats(entries, todayStr), [entries, todayStr]);
  const prompt = useMemo(() => journalPromptForDate(todayStr), [todayStr]);
  const onThisDay = useMemo(() => journalOnThisDay(entries, todayStr), [entries, todayStr]);
  const calendarCells = useMemo(
    () => journalCalendarMonth(entries, calCursor.year, calCursor.month),
    [entries, calCursor],
  );
  const exportNotes = () => {
    const blob = new Blob([buildJournalExportText(entries)], {
      type: 'text/plain;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ngwesaryin-daily-notes-${todayStr}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };
  const groups = useMemo(() => groupJournalEntriesByDate(visible), [visible]);
  const tagCounts = useMemo(() => journalTagCounts(entries), [entries]);
  const moodsPresent = useMemo(
    () => JOURNAL_MOODS.filter((mood) => entries.some((e) => journalMoodOf(e) === mood.id)),
    [entries],
  );
  const streak = useMemo(
    () => journalStreak(entries, getLocalDateString(new Date())),
    [entries],
  );

  const syncLabel = (entry: JournalEntry): string => {
    const state = syncStateById.get(entry.id);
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
    <div className="mx-auto w-full max-w-3xl px-3 pb-24 pt-3 sm:px-4" data-journal-view="true">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h1 className="flex items-center gap-2 text-lg font-black text-slate-900">
          <NotebookPen className="h-5 w-5 text-violet-600" />
          {my ? 'နေ့စဉ်မှတ်စု' : 'Daily Notes'}
        </h1>
        <span className="flex items-center gap-1.5">
          {!locked && entries.length > 0 && (
            <button
              type="button"
              onClick={exportNotes}
              className="flex min-h-11 items-center gap-1.5 rounded-full bg-violet-50 px-3.5 text-sm font-black text-violet-700"
              data-journal-export="true"
            >
              <Download className="h-4 w-4" />
              {my ? 'ထုတ်ယူမည်' : 'Export'}
            </button>
          )}
          {!locked && onLock && (
            <button
              type="button"
              onClick={onLock}
              className="flex min-h-11 items-center gap-1.5 rounded-full bg-slate-100 px-3.5 text-sm font-black text-slate-700"
              data-journal-lock-now="true"
            >
              <Lock className="h-4 w-4" />
              {my ? 'လော့ခ်' : 'Lock'}
            </button>
          )}
          {!locked && (
            <button
              type="button"
              onClick={onAddToday}
              className="flex min-h-11 items-center gap-1.5 rounded-full bg-violet-600 px-4 text-sm font-black text-white shadow-sm"
              data-journal-add-today="true"
            >
              <Plus className="h-4 w-4" />
              {my ? 'ဒီနေ့မှတ်စု' : 'Today’s note'}
            </button>
          )}
        </span>
      </div>

      <p className="mb-3 flex items-start gap-1.5 text-xs font-semibold text-violet-700">
        <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        <span>
          {my
            ? 'ကိုယ်တစ်ယောက်တည်းသာ မြင်ရပါသည်။ Shared Wallet အဖွဲ့ဝင်များ မမြင်ရပါ။'
            : 'Only you can see this. Shared-wallet members cannot.'}
        </span>
      </p>
      {isGuest && (
        <p className="mb-3 rounded-2xl bg-amber-50 px-3 py-2.5 text-xs font-semibold text-amber-800">
          {my
            ? 'Guest အဖြစ် ဒီစက်ထဲမှာသာ သိမ်းထားပါသည်။ အကောင့်ဝင်ပြီး ပေါင်းထည့်မှ Cloud မှာ သိမ်းပါမည်။'
            : 'Guest notes stay on this device. Sign in and merge to keep them in the cloud.'}
        </p>
      )}

      {locked ? (
        <JournalLockGate lang={lang} pinHash={pinHash} pinSalt={pinSalt} onUnlock={() => onUnlock?.()} />
      ) : (
        <>
      {entries.length > 0 && (
        <p className="mb-3 text-xs font-bold text-slate-500" data-journal-stats="true">
          {textOf(
            {
              my: `မှတ်စု ${stats.totalEntries} ခု · ရေးခဲ့သောရက် ${stats.daysWritten} ရက် · ဒီလ ${stats.thisMonthEntries} ခု · အမှတ်အသား ${stats.bookmarked} ခု`,
              en: `${stats.totalEntries} notes · ${stats.daysWritten} days written · ${stats.thisMonthEntries} this month · ${stats.bookmarked} bookmarked`,
            },
            lang,
          )}
        </p>
      )}

      <section className="mb-3 rounded-3xl bg-violet-50 px-4 py-3 ring-1 ring-violet-100" data-journal-prompt="true">
        <h2 className="flex items-center gap-1.5 text-xs font-black text-violet-800">
          <Sparkles className="h-3.5 w-3.5" />
          {my ? 'ဒီနေ့ ရေးစရာ အကြံပြုချက်' : 'Today’s writing prompt'}
        </h2>
        <p className="mt-1 text-sm font-semibold leading-relaxed text-slate-800">
          {textOf({ my: prompt.my, en: prompt.en }, lang)}
        </p>
        <button
          type="button"
          onClick={() => onAddWithPrompt?.(textOf({ my: prompt.my, en: prompt.en }, lang))}
          className="mt-2 min-h-11 rounded-full bg-violet-600 px-4 text-sm font-black text-white"
          data-journal-prompt-write="true"
        >
          {my ? 'ဒီအကြောင်း ရေးမည်' : 'Write about this'}
        </button>
      </section>

      {onThisDay.length > 0 && (
        <section className="mb-3 rounded-3xl bg-white px-4 py-3 shadow-sm ring-1 ring-slate-100" data-journal-on-this-day="true">
          <h2 className="flex items-center gap-1.5 text-xs font-black text-violet-950">
            <History className="h-3.5 w-3.5 text-violet-600" />
            {textOf({ my: 'ယခင်နှစ်များက ဒီနေ့', en: 'On this day in past years' }, lang)}
          </h2>
          <div className="mt-2 space-y-1.5">
            {onThisDay.map((entry) => (
              <button
                key={entry.id}
                type="button"
                onClick={() => onEdit(entry)}
                className="block w-full rounded-xl bg-slate-50 p-2.5 text-left"
                data-journal-on-this-day-entry={entry.id}
              >
                <span className="block text-[11px] font-black text-slate-500">
                  {formatJournalDateLabel(entry.date, lang)}
                </span>
                <span className="mt-0.5 block whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-700">
                  {journalBodyText(entry)}
                </span>
              </button>
            ))}
          </div>
        </section>
      )}

      <div className="mb-3 flex flex-wrap items-center gap-1.5" data-journal-view-toggle="true">
        <button
          type="button"
          aria-pressed={viewMode === 'list'}
          onClick={() => setViewMode('list')}
          className={`flex min-h-11 items-center gap-1.5 rounded-full px-3.5 text-xs font-black ${viewMode === 'list' ? 'bg-violet-600 text-white' : 'bg-violet-50 text-violet-700'}`}
          data-journal-view-list="true"
        >
          <List className="h-3.5 w-3.5" />
          {my ? 'စာရင်း' : 'List'}
        </button>
        <button
          type="button"
          aria-pressed={viewMode === 'calendar'}
          onClick={() => setViewMode('calendar')}
          className={`flex min-h-11 items-center gap-1.5 rounded-full px-3.5 text-xs font-black ${viewMode === 'calendar' ? 'bg-violet-600 text-white' : 'bg-violet-50 text-violet-700'}`}
          data-journal-view-calendar="true"
        >
          <CalendarDays className="h-3.5 w-3.5" />
          {my ? 'ပြက္ခဒိန်' : 'Calendar'}
        </button>
        {stats.bookmarked > 0 && (
          <button
            type="button"
            aria-pressed={bookmarkedOnly}
            onClick={() => setBookmarkedOnly(!bookmarkedOnly)}
            className={`flex min-h-11 items-center gap-1.5 rounded-full px-3.5 text-xs font-black ${bookmarkedOnly ? 'bg-amber-500 text-white' : 'bg-amber-50 text-amber-800 ring-1 ring-amber-100'}`}
            data-journal-bookmarked-filter="true"
          >
            <Bookmark className="h-3.5 w-3.5" />
            {my ? 'အမှတ်အသားများ' : 'Bookmarked'}
          </button>
        )}
        {dateFilter && (
          <button
            type="button"
            onClick={() => setDateFilter(null)}
            className="min-h-11 rounded-full bg-violet-600 px-3.5 text-xs font-black text-white"
            data-journal-date-filter-clear="true"
          >
            {formatJournalDateLabel(dateFilter, lang)} ✕
          </button>
        )}
      </div>

      {viewMode === 'calendar' && (
        <section className="mb-3 rounded-3xl bg-white p-3 shadow-sm ring-1 ring-slate-100" data-journal-calendar="true">
          <div className="mb-2 flex items-center justify-between">
            <button
              type="button"
              aria-label={my ? 'ယခင်လ' : 'Previous month'}
              onClick={() => setCalCursor((c) => ({ year: c.month === 0 ? c.year - 1 : c.year, month: c.month === 0 ? 11 : c.month - 1 }))}
              className="flex h-11 w-11 items-center justify-center rounded-full bg-violet-50 text-violet-700"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <h2 className="text-sm font-black text-slate-900">
              {formatJournalDateLabel(`${calCursor.year}-${String(calCursor.month + 1).padStart(2, '0')}-01`, lang).replace(/\s*1\s*,?/, ' ')}
            </h2>
            <button
              type="button"
              aria-label={my ? 'နောက်လ' : 'Next month'}
              onClick={() => setCalCursor((c) => ({ year: c.month === 11 ? c.year + 1 : c.year, month: c.month === 11 ? 0 : c.month + 1 }))}
              className="flex h-11 w-11 items-center justify-center rounded-full bg-violet-50 text-violet-700"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
          <div className="grid grid-cols-7 gap-1">
            {calendarCells.map((cell, idx) =>
              cell === null ? (
                <span key={`blank-${idx}`} />
              ) : (
                <button
                  key={cell.date}
                  type="button"
                  aria-pressed={dateFilter === cell.date}
                  onClick={() => {
                    setDateFilter(dateFilter === cell.date ? null : cell.date);
                    setViewMode('list');
                  }}
                  className={`flex min-h-11 flex-col items-center justify-center rounded-xl text-xs font-black ${dateFilter === cell.date ? 'bg-violet-600 text-white' : cell.date === todayStr ? 'bg-violet-100 text-violet-900' : 'bg-slate-50 text-slate-700'}`}
                  data-journal-calendar-day={cell.date}
                  data-journal-calendar-count={cell.count}
                >
                  <span>{cell.dayNum}</span>
                  {cell.count > 0 && (
                    <span className="flex items-center gap-0.5 text-[10px] font-black">
                      <span className={`h-1.5 w-1.5 rounded-full ${dateFilter === cell.date ? 'bg-white' : 'bg-violet-600'}`} />
                      {cell.count}
                      {cell.bookmarked && <Bookmark className="h-3 w-3" />}
                    </span>
                  )}
                </button>
              ),
            )}
          </div>
        </section>
      )}

      <div className="relative mb-3">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={my ? 'မှတ်စုထဲမှာ ရှာရန်…' : 'Search your notes…'}
          className="min-h-11 w-full rounded-full border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm font-semibold text-slate-800 outline-none focus:border-violet-400"
          data-journal-search="true"
        />
      </div>
      {!isGuest && !searchedAll && (
        <button
          type="button"
          onClick={onSearchAll}
          disabled={searchingAll}
          className="mb-3 min-h-11 w-full rounded-full bg-violet-50 px-4 text-sm font-black text-violet-700 disabled:opacity-50"
        >
          {searchingAll
            ? my
              ? 'ရှာနေသည်…'
              : 'Searching…'
            : my
              ? 'မှတ်စုအားလုံးထဲမှာ ရှာမည်'
              : 'Search all notes'}
        </button>
      )}

      {streak > 0 && (
        <p
          data-journal-streak={streak}
          className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1.5 text-xs font-black text-amber-800"
        >
          <Flame className="h-3.5 w-3.5" />
          {textOf(
            { my: `${streak} ရက်ဆက်တိုက် မှတ်စုရေးထားသည်`, en: `${streak}-day writing streak` },
            lang,
          )}
        </p>
      )}
      {(moodsPresent.length > 0 || tagCounts.length > 0) && (
        <div className="mb-3 flex flex-wrap gap-1.5" data-journal-filters="true">
          {moodsPresent.map((mood) => (
            <button
              key={mood.id}
              type="button"
              aria-pressed={moodFilter === mood.id}
              data-journal-mood-filter={mood.id}
              onClick={() => setMoodFilter(moodFilter === mood.id ? null : mood.id)}
              className={`min-h-11 rounded-full px-3 text-xs font-black ${
                moodFilter === mood.id
                  ? 'bg-amber-500 text-white'
                  : 'bg-amber-50 text-amber-800 ring-1 ring-amber-100'
              }`}
            >
              {textOf({ my: mood.my, en: mood.en }, lang)}
            </button>
          ))}
          {tagCounts.map(({ tag, count }) => (
            <button
              key={tag}
              type="button"
              aria-pressed={tagFilter === tag}
              data-journal-tag-filter={tag}
              onClick={() => setTagFilter(tagFilter === tag ? null : tag)}
              className={`min-h-11 rounded-full px-3 text-xs font-black ${
                tagFilter === tag
                  ? 'bg-violet-600 text-white'
                  : 'bg-violet-50 text-violet-700 ring-1 ring-violet-100'
              }`}
            >
              #{tag} · {count}
            </button>
          ))}
        </div>
      )}

      {entries.length === 0 ? (
        <div className="rounded-3xl bg-white px-5 py-10 text-center shadow-sm ring-1 ring-slate-100">
          <NotebookPen className="mx-auto mb-3 h-10 w-10 text-violet-300" />
          <h2 className="text-base font-black text-slate-900">
            {my ? 'မှတ်စု မရှိသေးပါ' : 'No notes yet'}
          </h2>
          <p className="mx-auto mt-2 max-w-sm text-sm font-medium leading-relaxed text-slate-500">
            {my
              ? 'နေ့တိုင်း ဖြစ်ခဲ့တာတွေ၊ အတွေးတွေနဲ့ မမေ့ချင်တာတွေကို ရက်စွဲနဲ့တကွ ရေးထားနိုင်ပါသည်။'
              : 'Write what happened each day, your thoughts, and anything you do not want to forget — kept with its date.'}
          </p>
          <button
            type="button"
            onClick={onAddToday}
            className="mt-5 min-h-11 rounded-full bg-violet-600 px-5 text-sm font-black text-white"
          >
            {my ? 'ဒီနေ့မှတ်စု စရေးမည်' : 'Write today’s note'}
          </button>
        </div>
      ) : visible.length === 0 ? (
        <div className="rounded-3xl bg-white px-5 py-10 text-center shadow-sm ring-1 ring-slate-100">
          <p className="text-sm font-black text-slate-700">
            {my ? 'ရှာတာ မတွေ့ပါ' : 'No matching notes'}
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {groups.map((group) => (
            <section key={group.date}>
              <h2 className="mb-2 px-1 text-xs font-black uppercase tracking-wide text-slate-400">
                {formatJournalDateLabel(group.date, lang)}
              </h2>
              <div className="space-y-2">
                {group.entries.map((entry) => (
                  <article
                    key={entry.id}
                    className="rounded-3xl bg-white p-4 shadow-sm ring-1 ring-slate-100"
                    data-journal-entry-id={entry.id}
                  >
                    {journalPlaceOf(entry) && (
                      <p className="mb-1.5 inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-black text-emerald-800" data-journal-place="true">
                        <MapPin className="h-3 w-3" />
                        {journalPlaceOf(entry)}
                      </p>
                    )}
                    <p className="whitespace-pre-wrap break-words text-[15px] leading-relaxed text-slate-800">
                      {journalBodyText(entry)}
                    </p>
                    {(() => {
                      const mood = journalMoodOf(entry);
                      const moodLabel = mood ? JOURNAL_MOODS.find((m) => m.id === mood) : null;
                      const tags = journalTagsOf(entry);
                      if (!moodLabel && tags.length === 0) return null;
                      return (
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {moodLabel && (
                            <span data-journal-mood={mood} className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-black text-amber-800">
                              {textOf({ my: `စိတ်အခြေအနေ — ${moodLabel.my}`, en: `Mood — ${moodLabel.en}` }, lang)}
                            </span>
                          )}
                          {tags.map((tag) => (
                            <span key={tag} data-journal-tag={tag} className="rounded-full bg-violet-100 px-2 py-0.5 text-[11px] font-black text-violet-800">
                              #{tag}
                            </span>
                          ))}
                        </div>
                      );
                    })()}
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <span className="text-xs font-semibold text-slate-400">
                        {formatJournalTime(entry.createdAt)}
                      </span>
                      <span className="text-xs font-bold text-slate-400">{syncLabel(entry)}</span>
                      <span className="text-xs font-semibold text-slate-400">
                        {textOf(
                          {
                            my: `စကားလုံး ${journalWordCount(entry.text)}`,
                            en: `${journalWordCount(entry.text)} words`,
                          },
                          lang,
                        )}
                      </span>
                      <span className="flex-1" />
                      <button
                        type="button"
                        aria-pressed={journalIsBookmarked(entry)}
                        onClick={() => onToggleBookmark?.(entry)}
                        className={`flex min-h-11 items-center gap-1.5 rounded-full px-3.5 text-sm font-black ${journalIsBookmarked(entry) ? 'bg-amber-500 text-white' : 'bg-amber-50 text-amber-800'}`}
                        data-journal-bookmark-toggle={entry.id}
                      >
                        <Bookmark className="h-4 w-4" />
                        {my ? 'အမှတ်' : 'Bookmark'}
                      </button>
                      <button
                        type="button"
                        onClick={() => onEdit(entry)}
                        className="flex min-h-11 items-center gap-1.5 rounded-full bg-violet-50 px-3.5 text-sm font-black text-violet-700"
                      >
                        <PenLine className="h-4 w-4" />
                        {my ? 'ပြင်မည်' : 'Edit'}
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteRequest(entry)}
                        className="flex min-h-11 items-center gap-1.5 rounded-full bg-rose-50 px-3.5 text-sm font-black text-rose-700"
                      >
                        <Trash2 className="h-4 w-4" />
                        {my ? 'ဖျက်မည်' : 'Delete'}
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      {hasMore && !searchedAll && (
        <button
          type="button"
          onClick={onLoadMore}
          disabled={loadingMore}
          className="mt-5 min-h-11 w-full rounded-full bg-white px-4 text-sm font-black text-violet-700 ring-1 ring-violet-100 disabled:opacity-50"
        >
          {loadingMore
            ? my
              ? 'ဖတ်နေသည်…'
              : 'Loading…'
            : my
              ? 'မှတ်စု ထပ်ဖတ်မည်'
              : 'Load more notes'}
        </button>
      )}
        </>
      )}
    </div>
  );
};
