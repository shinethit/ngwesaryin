import React, { useMemo, useState } from 'react';
import { Bookmark, CalendarDays, ChevronLeft, ChevronRight, Download, Flame, Hash, History, LayoutTemplate, List, Lock, MapPin, NotebookPen, Palette, PenLine, Plus, Search, Sparkles, Trash2 } from 'lucide-react';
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
  JOURNAL_COLORS,
  JOURNAL_PROMPTS,
  JOURNAL_TEMPLATES,
  buildJournalExportJson,
  buildJournalExportMarkdown,
  journalColorCounts,
  journalColorOf,
  journalLongestStreak,
  journalMoodCounts,
  journalTotalWords,
  type JournalColorId,
  type JournalMood,
} from '../utils/journalInsights';
import { JournalRichText } from './JournalRichText';
import { clearJournalPin, isValidJournalPin, loadJournalPin, setJournalPin, verifyJournalPin } from '../utils/journalPin';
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
  // [v7.7.13] Tag rename/delete + template start + journal PIN.
  onRenameTag?: (from: string, to: string) => void;
  onDeleteTag?: (tag: string) => void;
  onAddWithTemplate?: (body: string) => void;
  onJournalPinChanged?: () => void;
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
  onRenameTag,
  onDeleteTag,
  onAddWithTemplate,
  onJournalPinChanged,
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
  const [colorFilter, setColorFilter] = useState<JournalColorId | null>(null);
  const [promptOffset, setPromptOffset] = useState(0);
  const [pinRecord, setPinRecord] = useState(() => loadJournalPin());
  const [pinDraft, setPinDraft] = useState('');
  const [pinMsg, setPinMsg] = useState('');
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
        color: colorFilter,
      }),
    [entries, query, tagFilter, moodFilter, bookmarkedOnly, dateFilter, colorFilter],
  );
  const stats = useMemo(() => journalStats(entries, todayStr), [entries, todayStr]);
  const prompt = useMemo(() => journalPromptForDate(todayStr), [todayStr]);
  const onThisDay = useMemo(() => journalOnThisDay(entries, todayStr), [entries, todayStr]);
  const calendarCells = useMemo(
    () => journalCalendarMonth(entries, calCursor.year, calCursor.month),
    [entries, calCursor],
  );
  const exportNotes = (format: 'txt' | 'md' | 'json' = 'txt') => {
    const content = format === 'md' ? buildJournalExportMarkdown(entries)
      : format === 'json' ? buildJournalExportJson(entries) : buildJournalExportText(entries);
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ngwesaryin-daily-notes-${todayStr}.${format}`;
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
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h1 className="flex items-center gap-2 text-lg font-black text-slate-900">
          <NotebookPen className="h-5 w-5 text-violet-600" />
          {my ? 'နေ့စဉ်မှတ်စု' : 'Daily Notes'}
        </h1>
        <span className="flex items-center gap-1.5">
          {!locked && entries.length > 0 && (
            <button
              type="button"
              onClick={() => exportNotes()}
              className="flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-full bg-violet-50 px-3 text-xs font-black text-violet-700"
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
              className="flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-full bg-violet-600 px-3.5 text-xs font-black text-white shadow-sm"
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
            ? 'ကိုယ်တစ်ယောက်တည်းသာ မြင်ရပါသည်။ မျှဝေထားသော ပိုက်ဆံအိတ် အဖွဲ့ဝင်များ မမြင်ရပါ။'
            : 'Only you can see this. Shared-wallet members cannot.'}
        </span>
      </p>
      {isGuest && (
        <p className="mb-3 rounded-2xl bg-amber-50 px-3 py-2.5 text-xs font-semibold text-amber-800">
          {my
            ? 'ဧည့်သည်အဖြစ် ဒီစက်ထဲမှာသာ သိမ်းထားပါသည်။ အကောင့်ဝင်ပြီး ပေါင်းထည့်မှ Cloud မှာ သိမ်းပါမည်။'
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

      <section className="mb-3 rounded-3xl bg-white px-4 py-3 shadow-sm ring-1 ring-slate-100" data-journal-templates="true">
        <h2 className="flex items-center gap-1.5 text-xs font-black text-violet-950">
          <LayoutTemplate className="h-3.5 w-3.5 text-violet-600" />
          {my ? 'ပုံစံဖြင့် စရေးမည်' : 'Start from a template'}
        </h2>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {JOURNAL_TEMPLATES.map((tpl) => (
            <button key={tpl.id} type="button" data-journal-template={tpl.id}
              onClick={() => onAddWithTemplate?.(my ? tpl.bodyMy : tpl.bodyEn)}
              className="min-h-11 rounded-full bg-violet-50 px-3.5 text-xs font-black text-violet-700 ring-1 ring-violet-100">
              {my ? tpl.my : tpl.en}
            </button>
          ))}
        </div>
        <h2 className="mt-3 flex items-center gap-1.5 text-xs font-black text-violet-950">
          <Sparkles className="h-3.5 w-3.5 text-violet-600" />
          {my ? 'ရေးစရာ အကြံပြုချက်များ' : 'Writing suggestions'}
        </h2>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {[0, 1, 2].map((i) => {
            const pr = JOURNAL_PROMPTS[(promptOffset + i) % JOURNAL_PROMPTS.length];
            return (
              <button key={i} type="button" data-journal-prompt-chip="true"
                onClick={() => onAddWithPrompt?.(textOf({ my: pr.my, en: pr.en }, lang))}
                className="min-h-11 rounded-full bg-amber-50 px-3.5 text-left text-xs font-bold text-amber-900 ring-1 ring-amber-100">
                {textOf({ my: pr.my, en: pr.en }, lang)}
              </button>
            );
          })}
          <button type="button" data-journal-prompt-more="true" onClick={() => setPromptOffset((o) => o + 3)}
            className="min-h-11 rounded-full bg-slate-100 px-3.5 text-xs font-black text-slate-700">
            {my ? 'နောက်ထပ် အကြံပြုချက်' : 'More suggestions'}
          </button>
        </div>
      </section>

      {entries.length > 0 && (
        <section className="mb-3 rounded-3xl bg-white px-4 py-3 shadow-sm ring-1 ring-slate-100" data-journal-stats-panel="true">
          <h2 className="text-xs font-black text-violet-950">{my ? 'မှတ်စု အနှစ်ချုပ်' : 'Journal stats'}</h2>
          <p className="mt-1 text-xs font-bold leading-relaxed text-slate-600">
            {textOf({
              my: `စုစုပေါင်း ${stats.totalEntries} ခု · စကားလုံး ${journalTotalWords(entries)} · အရှည်ဆုံး ဆက်တိုက်ရက် ${journalLongestStreak(entries)} ရက် · ဒီလ ${stats.thisMonthEntries} ခု`,
              en: `${stats.totalEntries} entries · ${journalTotalWords(entries)} words · longest streak ${journalLongestStreak(entries)} days · ${stats.thisMonthEntries} this month`,
            }, lang)}
          </p>
          {journalMoodCounts(entries).length > 0 && (
            <p className="mt-1 text-xs font-bold text-slate-600" data-journal-mood-stats="true">
              {journalMoodCounts(entries).map(({ mood, count }) => {
                const label = JOURNAL_MOODS.find((m) => m.id === mood);
                return `${label ? textOf({ my: label.my, en: label.en }, lang) : mood} ${count}`;
              }).join(' · ')}
            </p>
          )}
          {tagCounts.length > 0 && (
            <div className="mt-2" data-journal-tag-cloud="true">
              <h3 className="flex items-center gap-1 text-[11px] font-black text-slate-500"><Hash className="h-3 w-3" />{my ? 'အမှတ်အသားများ (နှိပ်ရင် စစ်ထုတ်မည်)' : 'Tags (tap to filter)'}</h3>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {tagCounts.map(({ tag, count }) => (
                  <span key={tag} className="inline-flex items-center gap-0.5">
                    <button type="button" data-journal-tag-cloud-item={tag} aria-pressed={tagFilter === tag}
                      onClick={() => setTagFilter(tagFilter === tag ? null : tag)}
                      className={`min-h-11 rounded-full px-3 text-xs font-black ${tagFilter === tag ? 'bg-violet-600 text-white' : 'bg-violet-50 text-violet-700 ring-1 ring-violet-100'}`}
                      style={{ fontSize: count >= 5 ? 14 : count >= 3 ? 13 : 12 }}>
                      #{tag} · {count}
                    </button>
                    <button type="button" data-journal-tag-rename={tag} aria-label={my ? `#${tag} အမည်ပြောင်းမည်` : `Rename #${tag}`}
                      onClick={() => { const next = window.prompt(my ? `#${tag} ကို အမည်အသစ် ထည့်ပါ` : `New name for #${tag}`, tag); if (next && next.trim() && next.trim() !== tag) onRenameTag?.(tag, next.trim()); }}
                      className="min-h-11 rounded-full bg-slate-100 px-2 text-[11px] font-black text-slate-600">{my ? 'ပြင်' : 'Edit'}</button>
                    <button type="button" data-journal-tag-delete={tag} aria-label={my ? `#${tag} ဖျက်မည်` : `Delete #${tag}`}
                      onClick={() => { if (window.confirm(my ? `#${tag} အမှတ်အသားကို မှတ်စုအားလုံးက ဖယ်မလား? မှတ်စုစာသား မပျက်ပါ။` : `Remove #${tag} from all notes? Note text stays.`)) onDeleteTag?.(tag); }}
                      className="min-h-11 rounded-full bg-rose-50 px-2 text-[11px] font-black text-rose-700">{my ? 'ဖျက်' : 'Del'}</button>
                  </span>
                ))}
              </div>
            </div>
          )}
          {journalColorCounts(entries).length > 0 && (
            <div className="mt-2 flex flex-wrap items-center gap-1.5" data-journal-color-filter="true">
              <Palette className="h-3.5 w-3.5 text-violet-600" />
              {journalColorCounts(entries).map(({ color, count }) => (
                <button key={color.id} type="button" data-journal-color-filter-item={color.id} aria-pressed={colorFilter === color.id}
                  onClick={() => setColorFilter(colorFilter === color.id ? null : color.id)}
                  className={`flex min-h-11 items-center gap-1.5 rounded-full px-3 text-xs font-black ring-1 ${colorFilter === color.id ? 'bg-violet-600 text-white ring-violet-600' : `${color.chip} ring-slate-200`}`}>
                  <span className="h-3 w-3 rounded-full" style={{ background: color.dot }} />
                  {my ? color.my : color.en} · {count}
                </button>
              ))}
            </div>
          )}
          <div className="mt-3 flex flex-wrap gap-1.5" data-journal-export-formats="true">
            {(['txt', 'md', 'json'] as const).map((fmt) => (
              <button key={fmt} type="button" data-journal-export-format={fmt} onClick={() => exportNotes(fmt)}
                className="flex min-h-11 items-center gap-1.5 rounded-full bg-violet-50 px-3.5 text-xs font-black text-violet-700">
                <Download className="h-3.5 w-3.5" />{fmt.toUpperCase()}
              </button>
            ))}
          </div>
        </section>
      )}

      <section className="mb-3 rounded-3xl bg-white px-4 py-3 shadow-sm ring-1 ring-slate-100" data-journal-pin-settings="true">
        <h2 className="flex items-center gap-1.5 text-xs font-black text-violet-950"><Lock className="h-3.5 w-3.5 text-violet-600" />{my ? 'မှတ်စု PIN လော့ခ်' : 'Journal PIN lock'}</h2>
        <p className="mt-1 text-xs font-semibold leading-relaxed text-slate-500">
          {pinRecord
            ? (my ? 'PIN ဖွင့်ထားသည် — မှတ်စုမျက်နှာပြင်က ထွက်လျှင်/ခဏကြာလျှင် အလိုအလျောက် လော့ခ်ကျပါမည်။' : 'PIN is on — leaving this section or waiting locks it again.')
            : (my ? 'မှတ်စုအတွက်သာ သီးသန့် PIN (ဂဏန်း ၄–၈ လုံး) ထားနိုင်ပါသည်။ PIN ကို လျှို့ဝှက်ကုဒ်ဖြင့်သာ သိမ်းပါသည်။' : 'Set a PIN just for your journal (4–8 digits). It is stored only as a secure hash.')}
        </p>
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          <input type="password" inputMode="numeric" autoComplete="off" value={pinDraft}
            onChange={(e) => setPinDraft(e.target.value.replace(/[^0-9]/g, '').slice(0, 8))}
            placeholder={my ? 'PIN အသစ်' : 'New PIN'} aria-label={my ? 'မှတ်စု PIN အသစ်' : 'New journal PIN'}
            className="min-h-11 w-36 rounded-full border border-slate-200 bg-slate-50 px-4 text-center text-sm font-black tracking-[0.3em] outline-none focus:border-violet-400 placeholder:tracking-normal"
            data-journal-pin-new="true" />
          <button type="button" data-journal-pin-set="true" disabled={!isValidJournalPin(pinDraft)}
            onClick={async () => {
              if (pinRecord) {
                const cur = window.prompt(my ? 'လက်ရှိ PIN ကို ထည့်ပါ' : 'Enter current PIN') || '';
                if (!(await verifyJournalPin(cur, pinRecord))) { setPinMsg(my ? 'လက်ရှိ PIN မှားနေပါသည်' : 'Current PIN is wrong'); return; }
              }
              const rec = await setJournalPin(pinDraft); setPinRecord(rec); setPinDraft('');
              setPinMsg(my ? 'PIN သိမ်းပြီးပါပြီ' : 'PIN saved'); onJournalPinChanged?.();
            }}
            className="min-h-11 rounded-full bg-violet-600 px-4 text-xs font-black text-white disabled:opacity-40">
            {pinRecord ? (my ? 'PIN ပြောင်းမည်' : 'Change PIN') : (my ? 'PIN ထားမည်' : 'Set PIN')}
          </button>
          {pinRecord && (
            <button type="button" data-journal-pin-remove="true"
              onClick={async () => {
                const cur = window.prompt(my ? 'ဖယ်ရန် လက်ရှိ PIN ကို ထည့်ပါ' : 'Enter current PIN to remove') || '';
                if (!(await verifyJournalPin(cur, pinRecord))) { setPinMsg(my ? 'PIN မှားနေပါသည်' : 'Wrong PIN'); return; }
                clearJournalPin(); setPinRecord(null); setPinMsg(my ? 'PIN ဖယ်ပြီးပါပြီ' : 'PIN removed'); onJournalPinChanged?.();
              }}
              className="min-h-11 rounded-full bg-rose-50 px-4 text-xs font-black text-rose-700">
              {my ? 'PIN ဖယ်မည်' : 'Remove PIN'}
            </button>
          )}
        </div>
        {pinMsg && <p className="mt-1.5 text-xs font-black text-violet-700" data-journal-pin-msg="true">{pinMsg}</p>}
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
          <div className="mb-1 grid grid-cols-7 gap-1 text-center" data-journal-calendar-weekdays="true">
            {(my
              ? ['တနင်္ဂနွေ', 'တနင်္လာ', 'အင်္ဂါ', 'ဗုဒ္ဓဟူး', 'ကြာသပတေး', 'သောကြာ', 'စနေ']
              : ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
            ).map((d) => (
              <span key={d} data-journal-weekday={d} className="min-w-0 break-words text-[8.5px] font-black leading-[1.6] text-slate-500 [overflow-wrap:anywhere]">{d}</span>
            ))}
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
                      {(cell.colors && cell.colors.length > 0 ? cell.colors.slice(0, 3) : ['#7c3aed']).map((dot) => (
                        <span key={dot} data-journal-calendar-dot={dot} className="h-1.5 w-1.5 rounded-full" style={{ background: dateFilter === cell.date ? '#ffffff' : dot }} />
                      ))}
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
          placeholder={my ? 'မှတ်စုထဲမှာ ရှာဖွေရန်…' : 'Search your notes…'}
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
              ? 'နေ့တိုင်း ဖြစ်ခဲ့တာတွေကို #အမှတ်အသား၊ အရောင်၊ စိတ်အခြေအနေ၊ နေရာတို့နဲ့တကွ ရေးထားနိုင်ပါသည်။ အပေါ်က ပုံစံ/အကြံပြုချက်တစ်ခုကို နှိပ်ပြီး စရေးပါ။'
              : 'Write each day with #tags, colours, mood and place. Tap a template or suggestion above to start.'}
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
              <h2 className="mb-2 px-1 text-xs font-black text-slate-400">
                {formatJournalDateLabel(group.date, lang)}
              </h2>
              <div className="space-y-2">
                {group.entries.map((entry) => (
                  <article
                    key={entry.id}
                    className={`rounded-3xl p-4 shadow-sm ring-1 ${journalColorOf(entry)?.card || 'bg-white ring-slate-100'}`}
                    data-journal-entry-id={entry.id}
                    data-journal-entry-color={journalColorOf(entry)?.id || 'none'}
                  >
                    {journalPlaceOf(entry) && (
                      <p className="mb-1.5 inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-black text-emerald-800" data-journal-place="true">
                        <MapPin className="h-3 w-3" />
                        {journalPlaceOf(entry)}
                      </p>
                    )}
                    <JournalRichText entry={entry} className="text-[15px] leading-relaxed text-slate-800" />
                    {(() => {
                      const mood = journalMoodOf(entry);
                      const moodLabel = mood ? JOURNAL_MOODS.find((m) => m.id === mood) : null;
                      const tags = journalTagsOf(entry);
                      const color = journalColorOf(entry); if (!moodLabel && tags.length === 0 && !color) return null;
                      return (
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {color && (
                            <button type="button" data-journal-color-chip={color.id} onClick={() => setColorFilter(color.id)}
                              className={`flex min-h-11 items-center gap-1 rounded-full px-2.5 text-[11px] font-black ${color.chip}`}>
                              <span className="h-2.5 w-2.5 rounded-full" style={{ background: color.dot }} />{my ? color.my : color.en}
                            </button>
                          )}
                          {moodLabel && (
                            <span data-journal-mood={mood} className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-black text-amber-800">
                              {textOf({ my: `စိတ်အခြေအနေ — ${moodLabel.my}`, en: `Mood — ${moodLabel.en}` }, lang)}
                            </span>
                          )}
                          {tags.map((tag) => (
                            <button key={tag} type="button" data-journal-tag={tag} onClick={() => setTagFilter(tag)}
                              className="min-h-11 rounded-full bg-violet-100 px-2.5 text-[11px] font-black text-violet-800">
                              #{tag}
                            </button>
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
                        className="flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-full bg-violet-50 px-3 text-xs font-black text-violet-700"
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
