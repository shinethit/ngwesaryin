import React, { useMemo, useState } from 'react';
import {
  BarChart3, Bookmark, Briefcase, CalendarDays, ChevronLeft, ChevronRight,
  Download, Flame, Hash, HeartHandshake, HeartPulse, History, Info,
  Check, LayoutGrid, LayoutTemplate, Lightbulb, List, ListTodo, Lock, MapPin, NotebookPen,
  Palette, PenLine, Pencil, Plane, Plus, Search, Sparkles, Trash2, Users, Wallet, X,
} from 'lucide-react';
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
  JOURNAL_SECTIONS,
  buildJournalExportText,
  filterJournalEntries,
  journalBodyText,
  journalCalendarMonth,
  journalIsBookmarked,
  journalMoodOf,
  journalOnThisDay,
  journalPlaceOf,
  journalPromptForDate,
  buildJournalInsights,
  journalSectionCounts,
  journalTopicsOf,
  journalStats,
  journalStreak,
  journalTagCounts,
  journalTagsOf,
  journalWordCount,
  EMPTY_PLAN_META,
  groupPlans,
  isPlanEntry,
  parsePlan,
  parsePlanMeta,
  parsePlanSubtasks,
  planIsDone,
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
  type JournalSectionId,
  type PlanMeta,
  type PlanSubtask,
} from '../utils/journalInsights';
import { PlanMetaChips, PlanMetaFields } from './PlanMetaFields';
import { PlanSubtaskFields, PlanSubtaskList } from './PlanSubtasks';
import { PlannerCalendarView, PlannerViewToggle, type PlannerSurfaceView } from './PlannerCalendarView';
import { journalEntriesForDate } from '../utils/journal';
import { sortPlansHighFirst } from '../utils/journalInsights';
import { JournalRichText } from './JournalRichText';
import { clearJournalPin, isValidJournalPin, loadJournalPin, setJournalPin, verifyJournalPin } from '../utils/journalPin';
import { JournalLockGate } from './JournalLockGate';
import { getLocalDateString } from '../utils/dateUtils';
import { textOf } from '../utils/i18nText';
import { pictorialIconUrl } from '../utils/categoryPictures';
import { PictorialImg } from './PictorialImg';

// [v7.7.0] Daily Notes list (Sidebar item 8, enabled state only).
// Plain text rendering only. Search covers loaded entries; the
// explicit "Search all notes" button fetches the owner's full
// collection once. New strings use lang ternaries (th/zh -> EN).
//
// [v7.7.23] Simplified first viewport: title + write button, fixed
// section tabs (အကန့်ခွဲ), search, then the entries themselves.
// Everything else — prompt/templates/suggestions/on-this-day,
// stats/tags/colours/mood filters/export, calendar, PIN settings —
// lives behind tidy toggle chips (progressive disclosure); no
// feature was removed. Colour controls are swatches only (names in
// aria-labels), clear actions are icon-only with aria-label+title.

export const JOURNAL_SECTION_ICONS: Record<JournalSectionId, React.FC<{ className?: string }>> = {
  daily: NotebookPen,
  work: Briefcase,
  health: HeartPulse,
  family: Users,
  thoughts: Lightbulb,
  gratitude: HeartHandshake,
  travel: Plane,
  money: Wallet,
};

// [v7.7.41] Each topic has its OWN colour (user: colourful pretty
// icons, not plain purple line icons): a saturated tile with a
// white icon on a soft tint of the same colour. One consistent
// style, eight colours. Literal classes so Tailwind keeps them.
export const JOURNAL_TOPIC_COLORS: Record<JournalSectionId, { tile: string; card: string; chip: string }> = {
  daily: { tile: 'bg-violet-600', card: 'bg-violet-50 text-violet-800 ring-violet-200', chip: 'bg-violet-100 text-violet-800' },
  work: { tile: 'bg-sky-500', card: 'bg-sky-50 text-sky-800 ring-sky-200', chip: 'bg-sky-100 text-sky-800' },
  health: { tile: 'bg-rose-600', card: 'bg-rose-50 text-rose-800 ring-rose-200', chip: 'bg-rose-100 text-rose-800' },
  family: { tile: 'bg-fuchsia-500', card: 'bg-fuchsia-50 text-fuchsia-800 ring-fuchsia-200', chip: 'bg-fuchsia-100 text-fuchsia-800' },
  thoughts: { tile: 'bg-lime-600', card: 'bg-lime-50 text-lime-800 ring-lime-200', chip: 'bg-lime-100 text-lime-800' },
  gratitude: { tile: 'bg-orange-500', card: 'bg-orange-50 text-orange-800 ring-orange-200', chip: 'bg-orange-100 text-orange-800' },
  travel: { tile: 'bg-teal-500', card: 'bg-teal-50 text-teal-800 ring-teal-200', chip: 'bg-teal-100 text-teal-800' },
  money: { tile: 'bg-amber-500', card: 'bg-amber-50 text-amber-800 ring-amber-200', chip: 'bg-amber-100 text-amber-800' },
};

// [v7.7.42] Topic icons are the app's OWN Colour set — the
// pictorial illustrations in public/icons/ (the "အရောင် / Color"
// tab of the category icon picker), not line icons on coloured
// tiles (user, 2026-12-17). One fitting picture per topic, tints
// above matched to each picture. These are fixed UI, never a
// category choice, so NO plan check runs here: rendering in
// categoryPictures never checks the plan either (only picker
// selection does), and this component never calls
// isPictorialLocked — every plan, guest included, sees them.
// All eight files are in the service-worker precache, so they
// also show offline; if an image still fails to load, the topic's
// coloured line tile renders instead of a broken image.
export const JOURNAL_TOPIC_PICTURES: Record<JournalSectionId, string> = {
  daily: 'notebook',
  work: 'computer',
  health: 'health',
  family: 'photo-frame',
  thoughts: 'oil-lamp',
  gratitude: 'charity',
  travel: 'airplane',
  money: 'coins',
};

export const JournalTopicIcon: React.FC<{
  id: JournalSectionId;
  /** Size classes only, e.g. 'h-9 w-9'. */
  className?: string;
}> = ({ id, className = 'h-9 w-9' }) => {
  // [v7.7.89] Same shared rule as every category picture: the
  // topic's coloured line tile shows at once on a failed or
  // hanging load while the picture retries quietly, instead of
  // this component's old one-shot onError with no retry.
  const Icon = JOURNAL_SECTION_ICONS[id];
  return (
    <PictorialImg
      src={pictorialIconUrl(JOURNAL_TOPIC_PICTURES[id])}
      alt=""
      draggable={false}
      data-journal-topic-picture={id}
      className={`${className} shrink-0 rounded-full object-cover shadow-xs ring-1 ring-black/5`}
      fallback={
        <span className={`flex ${className} shrink-0 items-center justify-center rounded-full text-white ${JOURNAL_TOPIC_COLORS[id].tile}`}>
          <Icon className="h-1/2 w-1/2" />
        </span>
      }
    />
  );
};

interface JournalViewProps {
  lang: Lang;
  isGuest: boolean;
  entries: JournalEntry[];
  syncStateById: Map<string, JournalSyncState>;
  hasMore: boolean;
  loadingMore: boolean;
  searchedAll: boolean;
  searchingAll: boolean;
  onAddToday: (section?: JournalSectionId) => void;
  onEdit: (entry: JournalEntry) => void;
  onDeleteRequest: (entry: JournalEntry) => void;
  onLoadMore: () => void;
  onSearchAll: () => void;
  // [v7.7.12] Fuller journal: prompt writing, bookmark toggle and
  // the app-PIN lock. All optional so older callers keep working.
  onAddWithPrompt?: (promptText: string, section?: JournalSectionId) => void;
  onToggleBookmark?: (entry: JournalEntry) => void;
  locked?: boolean;
  pinHash?: string;
  pinSalt?: string;
  onUnlock?: () => void;
  onLock?: () => void;
  // [v7.7.13] Tag rename/delete + template start + journal PIN.
  onRenameTag?: (from: string, to: string) => void;
  onDeleteTag?: (tag: string) => void;
  onAddWithTemplate?: (body: string, section?: JournalSectionId) => void;
  onJournalPinChanged?: () => void;
  // [v7.7.23] Planner combined with Journal: plan items are journal
  // entries with the reserved #plan marker, so PIN lock, Journal
  // OFF, sync and tombstones are inherited. Optional callbacks.
  onCreatePlan?: (date: string, title: string, note: string, meta?: PlanMeta, subtasks?: PlanSubtask[]) => void;
  onUpdatePlan?: (entry: JournalEntry, date: string, title: string, note: string, meta?: PlanMeta, subtasks?: PlanSubtask[]) => void;
  onTogglePlanSubtask?: (entry: JournalEntry, index: number) => void;
  onTogglePlanDone?: (entry: JournalEntry) => void;
  onConvertPlan?: (entry: JournalEntry) => void;
  // [v7.7.73] Planner calendar month on screen (cloud loader).
  onJournalMonthChange?: (monthKey: string) => void;
  // [v7.7.55] No Dashboard tab request any more: the card opens a
  // Planner popup instead. This screen keeps the full Planner on
  // its own Notes | Planner tabs, unchanged.
}

type JournalPanel = 'planner' | 'tools' | 'stats' | 'pin' | null;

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
  onCreatePlan,
  onUpdatePlan,
  onTogglePlanDone,
  onTogglePlanSubtask,
  onConvertPlan,
  onJournalMonthChange,
}) => {
  const my = lang === 'my';
  const [query, setQuery] = useState('');
  // [v7.7.23] Fixed section tab: 'all' or one topic section. New
  // notes started from a section tab default into that section.
  const [sectionTab, setSectionTab] = useState<'all' | JournalSectionId>('all');
  const [panel, setPanel] = useState<JournalPanel>(null);
  const [showPrivacy, setShowPrivacy] = useState(false);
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
  const activeSection: JournalSectionId | undefined =
    sectionTab === 'all' ? undefined : sectionTab;
  // [v7.7.23] Plans live in the same entry list; the journal list,
  // search, stats and calendar read notes only, the Planner panel
  // reads plans only.
  const notes = useMemo(() => entries.filter((e) => !isPlanEntry(e)), [entries]);
  const planGroups = useMemo(() => groupPlans(entries, todayStr), [entries, todayStr]);
  const openPlanCount = planGroups.overdue.length + planGroups.today.length;
  const [planDraft, setPlanDraft] = useState<{ id: string | null; date: string; title: string; note: string; meta: PlanMeta; subtasks: PlanSubtask[] } | null>(null);
  // [v7.7.73] Same Google Calendar style month view as the
  // Dashboard popup, list one tap away; the chosen day drives
  // the day plans and the add form's date.
  const [plannerView, setPlannerView] = useState<PlannerSurfaceView>('calendar');
  const [planCalDate, setPlanCalDate] = useState(todayStr);
  const planCalDayPlans = useMemo(
    () => sortPlansHighFirst(journalEntriesForDate(entries.filter(isPlanEntry), planCalDate)),
    [entries, planCalDate],
  );
  const visible = useMemo(
    () =>
      filterJournalEntries(notes, {
        query,
        tag: tagFilter,
        mood: moodFilter,
        bookmarkedOnly,
        date: dateFilter,
        color: colorFilter,
        section: sectionTab === 'all' ? null : sectionTab,
      }),
    [notes, query, tagFilter, moodFilter, bookmarkedOnly, dateFilter, colorFilter, sectionTab],
  );
  const stats = useMemo(() => journalStats(notes, todayStr), [notes, todayStr]);
  const sectionCounts = useMemo(() => journalSectionCounts(notes), [notes]);
  const insights = useMemo(
    () => buildJournalInsights(notes, todayStr),
    [notes, todayStr],
  );
  const prompt = useMemo(() => journalPromptForDate(todayStr), [todayStr]);
  const onThisDay = useMemo(() => journalOnThisDay(notes, todayStr), [notes, todayStr]);
  const calendarCells = useMemo(
    () => journalCalendarMonth(notes, calCursor.year, calCursor.month),
    [notes, calCursor],
  );
  const exportNotes = (format: 'txt' | 'md' | 'json' = 'txt') => {
    const content = format === 'md' ? buildJournalExportMarkdown(notes)
      : format === 'json' ? buildJournalExportJson(notes) : buildJournalExportText(notes);
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ngwesaryin-daily-notes-${todayStr}.${format}`;
    a.click();
    URL.revokeObjectURL(url);
  };
  const groups = useMemo(() => groupJournalEntriesByDate(visible), [visible]);
  const tagCounts = useMemo(() => journalTagCounts(notes), [notes]);
  const moodsPresent = useMemo(
    () => JOURNAL_MOODS.filter((mood) => notes.some((e) => journalMoodOf(e) === mood.id)),
    [notes],
  );
  const streak = useMemo(
    () => journalStreak(notes, getLocalDateString(new Date())),
    [notes],
  );
  const hasActiveFilters = !!(query || tagFilter || moodFilter || colorFilter || dateFilter || bookmarkedOnly);
  const clearFilters = () => {
    setQuery(''); setTagFilter(null); setMoodFilter(null);
    setColorFilter(null); setDateFilter(null); setBookmarkedOnly(false);
  };
  const togglePanel = (p: Exclude<JournalPanel, null>) =>
    setPanel((cur) => (cur === p ? null : p));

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

  const panelChip = (
    p: Exclude<JournalPanel, null>,
    Icon: React.FC<{ className?: string }>,
    label: string,
    dataAttr: string,
  ) => (
    <button
      type="button"
      aria-pressed={panel === p}
      aria-expanded={panel === p}
      title={label}
      onClick={() => togglePanel(p)}
      className={`flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-full px-3 text-xs font-black ${
        panel === p ? 'bg-violet-600 text-white' : 'bg-white text-violet-700 ring-1 ring-violet-100'
      }`}
      {...{ [dataAttr]: 'true' }}
    >
      <Icon className="h-4 w-4" />
      {label}
    </button>
  );

  // [v7.7.73] One plan row for the list groups and the calendar
  // day, so tick/edit/convert/delete can never drift apart.
  const renderPlannerItem = (entry: JournalEntry) => {
        const plan = parsePlan(entry);
        const done = planIsDone(entry);
        return (
          <li key={entry.id} data-journal-plan-item={entry.id}
            className="flex items-start gap-2 rounded-2xl bg-slate-50 px-3 py-2 ring-1 ring-slate-100">
            <button type="button" data-journal-plan-tick={entry.id}
              aria-pressed={done}
              aria-label={done ? (my ? 'မပြီးသေးဟု ပြန်ထားမည်' : 'Mark not done') : (my ? 'ပြီးပြီဟု အမှတ်ခြစ်မည်' : 'Mark done')}
              onClick={() => onTogglePlanDone?.(entry)}
              className={`mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${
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
              <PlanMetaChips lang={lang} meta={parsePlanMeta(entry)} />
              <PlanSubtaskList lang={lang} entry={entry} onToggleSubtask={onTogglePlanSubtask} />
              <span className="block text-xs font-semibold text-violet-700">
                {formatJournalDateLabel(entry.date, lang)} · {syncLabel(entry)}
              </span>
            </span>
            <span className="flex shrink-0 flex-col gap-1 sm:flex-row">
              <button type="button" data-journal-plan-edit={entry.id}
                aria-label={my ? 'ပြင်မည်' : 'Edit plan'} title={my ? 'ပြင်မည်' : 'Edit plan'}
                onClick={() => setPlanDraft({ id: entry.id, date: entry.date, title: plan.title, note: plan.note, meta: parsePlanMeta(entry), subtasks: parsePlanSubtasks(entry) })}
                className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-violet-700 ring-1 ring-violet-100">
                <Pencil className="h-4 w-4" />
              </button>
              <button type="button" data-journal-plan-convert={entry.id}
                aria-label={my ? 'မှတ်စုအဖြစ် ပြောင်းမည်' : 'Move to journal'} title={my ? 'မှတ်စုအဖြစ် ပြောင်းမည်' : 'Move to journal'}
                onClick={() => onConvertPlan?.(entry)}
                className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-violet-700 ring-1 ring-violet-100">
                <NotebookPen className="h-4 w-4" />
              </button>
              <button type="button" data-journal-plan-delete={entry.id}
                aria-label={my ? 'ဖျက်မည်' : 'Delete plan'} title={my ? 'ဖျက်မည်' : 'Delete plan'}
                onClick={() => onDeleteRequest(entry)}
                className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-rose-600 ring-1 ring-rose-100">
                <Trash2 className="h-4 w-4" />
              </button>
            </span>
          </li>
        );
  };
  return (
    <div className="mx-auto w-full max-w-3xl px-3 pb-24 pt-3 sm:px-4 lg:max-w-4xl" data-journal-view="true">
      {/* Header: title + privacy info + icon actions + write */}
      <div className="mb-2.5 flex flex-wrap items-center gap-1.5">
        <h1 className="flex min-w-0 items-center gap-2 text-lg font-black text-slate-900">
          <NotebookPen className="h-5 w-5 shrink-0 text-violet-600" />
          <span className="truncate">{my ? 'နေ့စဉ်မှတ်စု' : 'Daily Notes'}</span>
        </h1>
        <button
          type="button"
          aria-label={my ? 'ကိုယ်ပိုင်ဖြစ်မှု အကြောင်း' : 'About privacy'}
          aria-expanded={showPrivacy}
          title={my ? 'ကိုယ်ပိုင်ဖြစ်မှု အကြောင်း' : 'About privacy'}
          onClick={() => setShowPrivacy(!showPrivacy)}
          className="flex h-11 w-11 items-center justify-center rounded-full text-violet-600"
          data-journal-privacy-toggle="true"
        >
          <Info className="h-4.5 w-4.5" />
        </button>
        <span className="flex-1" />
        {!locked && entries.length > 0 && (
          <button
            type="button"
            onClick={() => exportNotes()}
            aria-label={my ? 'ထုတ်ယူမည်' : 'Export'}
            title={my ? 'ထုတ်ယူမည်' : 'Export'}
            className="flex h-11 w-11 items-center justify-center rounded-full bg-violet-50 text-violet-700"
            data-journal-export="true"
          >
            <Download className="h-4.5 w-4.5" />
          </button>
        )}
        {!locked && onLock && (
          <button
            type="button"
            onClick={onLock}
            aria-label={my ? 'လော့ခ်ချမည်' : 'Lock now'}
            title={my ? 'လော့ခ်ချမည်' : 'Lock now'}
            className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 text-slate-700"
            data-journal-lock-now="true"
          >
            <Lock className="h-4.5 w-4.5" />
          </button>
        )}
        {!locked && (
          <button
            type="button"
            onClick={() => onAddToday(activeSection)}
            className="flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-full bg-violet-600 px-4 text-sm font-black text-white shadow-sm"
            data-journal-add-today="true"
          >
            <Plus className="h-4.5 w-4.5" />
            {my ? 'မှတ်စုရေးမည်' : 'Write'}
          </button>
        )}
      </div>
      {/* [v7.7.31] Planner discoverability: the Planner entry was a
          small chip buried in the disclosure row below the section
          tabs + search, indistinguishable from Templates/Stats/PIN
          (user: "Planner မတွေ့သလိုပဲ"). It is now a full-width
          Notes | Planner segmented tab directly under the header,
          visible in the first viewport; same panel, same data. */}
      {!locked && (
        <div
          className="mb-2.5 grid grid-cols-2 gap-1 rounded-full bg-violet-100/70 p-1"
          role="tablist"
          aria-label={my ? 'မှတ်စုနှင့် အစီအစဉ်' : 'Notes and Planner'}
          data-journal-main-tabs="true"
        >
          <button
            type="button"
            role="tab"
            aria-selected={panel !== 'planner'}
            onClick={() => { if (panel === 'planner') setPanel(null); }}
            data-journal-tab-notes="true"
            className={`flex min-h-11 items-center justify-center gap-1.5 rounded-full text-sm font-black ${
              panel !== 'planner' ? 'bg-violet-600 text-white shadow-sm' : 'text-violet-800'
            }`}
          >
            <NotebookPen className="h-4.5 w-4.5" />
            {my ? 'မှတ်စု' : 'Notes'}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={panel === 'planner'}
            aria-expanded={panel === 'planner'}
            onClick={() => setPanel('planner')}
            data-journal-planner-toggle="true"
            className={`flex min-h-11 items-center justify-center gap-1.5 rounded-full text-sm font-black ${
              panel === 'planner' ? 'bg-violet-600 text-white shadow-sm' : 'text-violet-800'
            }`}
          >
            <ListTodo className="h-4.5 w-4.5" />
            {my ? 'အစီအစဉ်' : 'Planner'}
            {openPlanCount > 0 && (
              <span className={panel === 'planner' ? 'text-violet-200' : 'text-violet-500'}>{openPlanCount}</span>
            )}
          </button>
        </div>
      )}
      {/* [v7.7.23] Planner panel: plan items beside the journal.
          Same storage/sync/PIN as notes; completing a plan only
          ticks it, converting moves the same entry into the
          journal for that day (no duplicated data). */}
      {!locked && panel === 'planner' && (
        <section className="mb-3 rounded-3xl bg-white px-4 py-3 shadow-sm ring-1 ring-slate-100" data-journal-planner="true">
          <div className="flex flex-wrap items-center gap-1.5">
            <h2 className="flex items-center gap-1.5 text-sm font-black text-violet-950">
              <ListTodo className="h-4 w-4 text-violet-600" />
              {my ? 'အစီအစဉ်' : 'Planner'}
            </h2>
            <span className="flex-1" />
            <PlannerViewToggle lang={lang} view={plannerView} onChange={setPlannerView} dataPrefix="journal-planner" />
            <button type="button" data-journal-plan-add="true"
              onClick={() => setPlanDraft({ id: null, date: plannerView === 'calendar' ? planCalDate : todayStr, title: '', note: '', meta: { ...EMPTY_PLAN_META }, subtasks: [] })}
              className="flex min-h-11 items-center gap-1.5 rounded-full bg-violet-600 px-4 text-sm font-black text-white">
              <Plus className="h-4 w-4" />
              {my ? 'အစီအစဉ် ထည့်မည်' : 'Add plan'}
            </button>
          </div>
          <p className="mt-1 flex items-start gap-1.5 text-xs font-semibold text-slate-500">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>{my
              ? 'ကိုယ်တစ်ယောက်တည်းသာ မြင်ရပါသည်။ မှတ်စုနှင့်အတူ သိမ်းပြီး PIN ဖြင့်လည်း ကာကွယ်ထားပါသည်။'
              : 'Only you can see plans. They are stored with your notes and covered by the PIN lock.'}</span>
          </p>
          {planDraft && (
            <div className="mt-3 rounded-2xl bg-violet-50 p-3" data-journal-plan-form="true">
              <label className="block text-xs font-black text-violet-900">
                {my ? 'ရက်စွဲ' : 'Date'}
                <input type="date" value={planDraft.date} data-journal-plan-date="true"
                  onChange={(e) => setPlanDraft({ ...planDraft, date: e.target.value })}
                  className="mt-1 min-h-11 w-full rounded-xl border border-violet-100 bg-white px-3 text-base font-semibold text-slate-800" />
              </label>
              <label className="mt-2 block text-xs font-black text-violet-900">
                {my ? 'ခေါင်းစဉ်' : 'Title'}
                <input type="text" value={planDraft.title} data-journal-plan-title="true"
                  onChange={(e) => setPlanDraft({ ...planDraft, title: e.target.value })}
                  placeholder={my ? 'လုပ်စရာ…' : 'What to do…'}
                  className="mt-1 min-h-11 w-full rounded-xl border border-violet-100 bg-white px-3 text-base font-semibold text-slate-800" />
              </label>
              <label className="mt-2 block text-xs font-black text-violet-900">
                {my ? 'မှတ်ချက် (မထည့်လည်းရ)' : 'Note (optional)'}
                <textarea value={planDraft.note} data-journal-plan-note="true" rows={2}
                  onChange={(e) => setPlanDraft({ ...planDraft, note: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-violet-100 bg-white px-3 py-2 text-base font-semibold text-slate-800" />
              </label>
              <PlanSubtaskFields lang={lang} value={planDraft.subtasks} prefix="journal-plan" onChange={(subtasks) => setPlanDraft({ ...planDraft, subtasks })} />
              <PlanMetaFields lang={lang} value={planDraft.meta} prefix="journal-plan" onChange={(meta) => setPlanDraft({ ...planDraft, meta })} />
              <div className="mt-2 flex flex-wrap gap-1.5">
                <button type="button" data-journal-plan-save="true"
                  disabled={!planDraft.title.trim() || !planDraft.date}
                  onClick={() => {
                    if (planDraft.id) {
                      const cur = entries.find((e) => e.id === planDraft.id);
                      if (cur) onUpdatePlan?.(cur, planDraft.date, planDraft.title.trim(), planDraft.note.trim(), planDraft.meta, planDraft.subtasks);
                    } else {
                      onCreatePlan?.(planDraft.date, planDraft.title.trim(), planDraft.note.trim(), planDraft.meta, planDraft.subtasks);
                    }
                    if (plannerView === 'calendar') setPlanCalDate(planDraft.date);
                    setPlanDraft(null);
                  }}
                  className="min-h-11 rounded-full bg-violet-600 px-5 text-sm font-black text-white disabled:opacity-40">
                  {my ? 'သိမ်းမည်' : 'Save'}
                </button>
                <button type="button" onClick={() => setPlanDraft(null)}
                  className="min-h-11 rounded-full bg-white px-4 text-sm font-black text-slate-600 ring-1 ring-slate-200">
                  {my ? 'မလုပ်တော့ပါ' : 'Cancel'}
                </button>
              </div>
            </div>
          )}
          {plannerView === 'calendar' && !planDraft && (
            <div className="mt-3">
              <PlannerCalendarView
                key={planCalDate.slice(0, 7)}
                lang={lang}
                entries={entries}
                selectedDate={planCalDate}
                onSelectDate={setPlanCalDate}
                onMonthChange={onJournalMonthChange}
              />
              <h3 className="mt-2.5 text-xs font-black text-violet-800" data-journal-plan-day-heading="true">
                {formatJournalDateLabel(planCalDate, lang)} · {planCalDayPlans.length}
              </h3>
              {planCalDayPlans.length === 0 ? (
                <p className="py-2 text-xs font-semibold text-slate-400" data-journal-plan-day-empty="true">
                  {my ? 'ဒီနေ့အတွက် အစီအစဉ် မရှိသေးပါ' : 'No plans for this day yet'}
                </p>
              ) : (
                <ul className="mt-1.5 space-y-1.5" data-journal-plan-day-list="true">
                  {planCalDayPlans.map(renderPlannerItem)}
                </ul>
              )}
            </div>
          )}
          {plannerView === 'list' && ([
            ['overdue', my ? 'ကျော်လွန်နေသည်' : 'Overdue', planGroups.overdue],
            ['today', my ? 'ဒီနေ့' : 'Today', planGroups.today],
            ['upcoming', my ? 'လာမည့်ရက်များ' : 'Upcoming', planGroups.upcoming],
            ['done', my ? 'ပြီးစီးပြီး' : 'Done', planGroups.done],
          ] as const).map(([key, label, items]) => items.length > 0 && (
            <div key={key} className="mt-3" data-journal-plan-group={key}>
              <h3 className="text-xs font-black text-violet-800">{label} · {items.length}</h3>
              <ul className="mt-1.5 space-y-1.5">
                {items.map(renderPlannerItem)}
              </ul>
            </div>
          ))}
          {plannerView === 'list' && planGroups.overdue.length + planGroups.today.length + planGroups.upcoming.length + planGroups.done.length === 0 && !planDraft && (
            <p className="mt-3 text-sm font-semibold text-slate-500" data-journal-plan-empty="true">
              {my ? 'အစီအစဉ် မရှိသေးပါ။ အပေါ်က ခလုတ်ဖြင့် ထည့်နိုင်ပါသည်။' : 'No plans yet. Add one with the button above.'}
            </p>
          )}
        </section>
      )}

      {showPrivacy && (
        <p className="mb-2.5 flex items-start gap-1.5 rounded-2xl bg-violet-50 px-3 py-2.5 text-xs font-semibold text-violet-800" data-journal-privacy="true">
          <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>
            {my
              ? 'ကိုယ်တစ်ယောက်တည်းသာ မြင်ရပါသည်။ မျှဝေထားသော ပိုက်ဆံအိတ် အဖွဲ့ဝင်များ မမြင်ရပါ။'
              : 'Only you can see this. Shared-wallet members cannot.'}
          </span>
        </p>
      )}
      {isGuest && !locked && (
        <p className="mb-2.5 rounded-2xl bg-amber-50 px-3 py-2.5 text-xs font-semibold text-amber-800">
          {my
            ? 'ဧည့်သည်အဖြစ် ဒီစက်ထဲမှာသာ သိမ်းထားပါသည်။ အကောင့်ဝင်ပြီး ပေါင်းထည့်မှ Cloud မှာ သိမ်းပါမည်။'
            : 'Guest notes stay on this device. Sign in and merge to keep them in the cloud.'}
        </p>
      )}

      {locked ? (
        <JournalLockGate lang={lang} pinHash={pinHash} pinSalt={pinSalt} onUnlock={() => onUnlock?.()} />
      ) : (
        <>
      {/* [v7.7.40] Topic filter is a DROPDOWN — permanent rule:
          never horizontal scroll, anywhere. Same topics, same
          counts, same sectionTab state. */}
      <div className="mb-2.5" data-journal-section-tabs="true">
        <select
          value={sectionTab}
          data-journal-section-select="true"
          aria-label={my ? 'မှတ်စု အကြောင်းအရာများ' : 'Journal topics'}
          onChange={(event) => setSectionTab(event.target.value as 'all' | JournalSectionId)}
          className="min-h-11 w-full rounded-full border border-violet-100 bg-white px-3.5 text-xs font-black text-violet-800 outline-none focus:border-violet-400"
        >
          <option value="all">{my ? 'အားလုံး' : 'All'} ({notes.length})</option>
          {sectionCounts.map(({ section, count }) => (
            <option key={section.id} value={section.id}>
              {my ? section.my : section.en} ({count})
            </option>
          ))}
        </select>
      </div>

      {/* Search + disclosure toggles */}
      <div className="relative mb-2">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={my ? 'မှတ်စုထဲမှာ ရှာဖွေရန်…' : 'Search your notes…'}
          aria-label={my ? 'မှတ်စုထဲမှာ ရှာရန်' : 'Search your notes'}
          className="min-h-11 w-full rounded-full border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm font-semibold text-slate-800 outline-none focus:border-violet-400"
          data-journal-search="true"
        />
      </div>
      <div className="mb-3 flex flex-wrap items-center gap-1.5" data-journal-disclosure="true">
        {panelChip('tools', Sparkles, my ? 'အကြောင်းအရာ/အကြံပြုချက်' : 'Topics', 'data-journal-tools-toggle')}
        {panelChip('stats', BarChart3, my ? 'သုံးသပ်ချက်' : 'Insights', 'data-journal-stats-toggle')}
        <button
          type="button"
          aria-pressed={viewMode === 'calendar'}
          aria-label={my ? 'ပြက္ခဒိန် ပုံစံ' : 'Calendar view'}
          title={my ? 'ပြက္ခဒိန် ပုံစံ' : 'Calendar view'}
          onClick={() => setViewMode(viewMode === 'calendar' ? 'list' : 'calendar')}
          className={`flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-full px-3 text-xs font-black ${
            viewMode === 'calendar' ? 'bg-violet-600 text-white' : 'bg-white text-violet-700 ring-1 ring-violet-100'
          }`}
          data-journal-view-calendar="true"
        >
          {viewMode === 'calendar' ? <List className="h-4 w-4" /> : <CalendarDays className="h-4 w-4" />}
          {viewMode === 'calendar' ? (my ? 'စာရင်း' : 'List') : (my ? 'ပြက္ခဒိန်' : 'Calendar')}
        </button>
        {panelChip('pin', Lock, 'PIN', 'data-journal-pin-toggle')}
        {stats.bookmarked > 0 && (
          <button
            type="button"
            aria-pressed={bookmarkedOnly}
            aria-label={my ? 'အမှတ်အသားထားသည်များသာ' : 'Bookmarked only'}
            title={my ? 'အမှတ်အသားထားသည်များသာ' : 'Bookmarked only'}
            onClick={() => setBookmarkedOnly(!bookmarkedOnly)}
            className={`flex h-11 w-11 items-center justify-center rounded-full ${
              bookmarkedOnly ? 'bg-amber-500 text-white' : 'bg-amber-50 text-amber-800 ring-1 ring-amber-100'
            }`}
            data-journal-bookmarked-filter="true"
          >
            <Bookmark className="h-4.5 w-4.5" />
          </button>
        )}
        {streak > 0 && (
          <span
            data-journal-streak={streak}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-amber-50 px-3 text-xs font-black text-amber-800"
          >
            <Flame className="h-4 w-4" />
            {textOf(
              { my: `${streak} ရက်ဆက်တိုက်`, en: `${streak}-day streak` },
              lang,
            )}
          </span>
        )}
        {!isGuest && !searchedAll && (
          <button
            type="button"
            onClick={onSearchAll}
            disabled={searchingAll}
            className="min-h-11 whitespace-nowrap rounded-full bg-violet-50 px-3.5 text-xs font-black text-violet-700 disabled:opacity-50"
            data-journal-search-all="true"
          >
            {searchingAll
              ? my ? 'ရှာနေသည်…' : 'Searching…'
              : my ? 'မှတ်စုအားလုံးထဲမှာ ရှာမည်' : 'Search all notes'}
          </button>
        )}
      </div>

      {/* Active filter chips */}
      {hasActiveFilters && (
        <div className="mb-3 flex flex-wrap items-center gap-1.5" data-journal-active-filters="true">
          {dateFilter && (
            <button type="button" onClick={() => setDateFilter(null)}
              className="flex min-h-11 items-center gap-1 rounded-full bg-violet-600 px-3 text-xs font-black text-white"
              data-journal-date-filter-clear="true">
              {formatJournalDateLabel(dateFilter, lang)} <X className="h-3.5 w-3.5" />
            </button>
          )}
          {tagFilter && (
            <button type="button" onClick={() => setTagFilter(null)}
              className="flex min-h-11 items-center gap-1 rounded-full bg-violet-600 px-3 text-xs font-black text-white"
              data-journal-tag-filter-clear="true">
              #{tagFilter} <X className="h-3.5 w-3.5" />
            </button>
          )}
          {moodFilter && (
            <button type="button" onClick={() => setMoodFilter(null)}
              className="flex min-h-11 items-center gap-1 rounded-full bg-amber-500 px-3 text-xs font-black text-white"
              data-journal-mood-filter-clear="true">
              {textOf({ my: JOURNAL_MOODS.find((m) => m.id === moodFilter)?.my || moodFilter, en: JOURNAL_MOODS.find((m) => m.id === moodFilter)?.en || moodFilter }, lang)}
              <X className="h-3.5 w-3.5" />
            </button>
          )}
          {colorFilter && (
            <button type="button" onClick={() => setColorFilter(null)}
              aria-label={my ? 'အရောင် စစ်ထုတ်မှု ဖယ်မည်' : 'Clear colour filter'}
              className="flex min-h-11 items-center gap-1.5 rounded-full bg-violet-600 px-3 text-xs font-black text-white"
              data-journal-color-filter-clear="true">
              <Palette className="h-4 w-4" /> <X className="h-3.5 w-3.5" />
            </button>
          )}
          <button type="button" onClick={clearFilters}
            className="min-h-11 rounded-full bg-slate-100 px-3.5 text-xs font-black text-slate-700"
            data-journal-clear-filters="true">
            {my ? 'စစ်ထုတ်မှု အားလုံး ဖယ်မည်' : 'Clear all filters'}
          </button>
        </div>
      )}


      {/* Tools panel: prompt, templates, suggestions, on-this-day */}
      {panel === 'tools' && (
        <section className="mb-3 rounded-3xl bg-white px-4 py-3 shadow-sm ring-1 ring-slate-100" data-journal-tools-panel="true">
          <div data-journal-prompt="true">
            <h2 className="flex items-center gap-1.5 text-xs font-black text-violet-800">
              <Sparkles className="h-3.5 w-3.5" />
              {my ? 'ဒီနေ့ ရေးစရာ အကြံပြုချက်' : 'Today’s writing prompt'}
            </h2>
            <p className="mt-1 text-sm font-semibold leading-relaxed text-slate-800">
              {textOf({ my: prompt.my, en: prompt.en }, lang)}
            </p>
            <button
              type="button"
              onClick={() => onAddWithPrompt?.(textOf({ my: prompt.my, en: prompt.en }, lang), activeSection)}
              className="mt-2 flex min-h-11 items-center gap-1.5 rounded-full bg-violet-600 px-4 text-sm font-black text-white"
              data-journal-prompt-write="true"
            >
              <PenLine className="h-4 w-4" />
              {my ? 'ဒီအကြောင်း ရေးမည်' : 'Write about this'}
            </button>
          </div>
          <div className="mt-4" data-journal-templates="true">
            <h2 className="flex items-center gap-1.5 text-xs font-black text-violet-950">
              <LayoutTemplate className="h-3.5 w-3.5 text-violet-600" />
              {my ? 'အကြောင်းအရာဖြင့် စရေးမည်' : 'Start with a topic'}
            </h2>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {JOURNAL_TEMPLATES.map((tpl) => (
                <button key={tpl.id} type="button" data-journal-template={tpl.id}
                  onClick={() => onAddWithTemplate?.(my ? tpl.bodyMy : tpl.bodyEn, tpl.id as JournalSectionId)}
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
                    onClick={() => onAddWithPrompt?.(textOf({ my: pr.my, en: pr.en }, lang), activeSection)}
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
          </div>
          {onThisDay.length > 0 && (
            <div className="mt-4" data-journal-on-this-day="true">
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
            </div>
          )}
        </section>
      )}

      {/* Insights panel (သုံးသပ်ချက်): rule-based review of the
          owner's own loaded notes, computed on this device —
          counts and calm observations only, no scores/verdicts.
          Summary, mood/tag/colour filters and export stay. */}
      {panel === 'stats' && (
        <section className="mb-3 rounded-3xl bg-white px-4 py-3 shadow-sm ring-1 ring-slate-100" data-journal-stats-panel="true" data-journal-insights-panel="true">
          <h2 className="text-xs font-black text-violet-950">{my ? 'မှတ်စု သုံးသပ်ချက်' : 'Journal insights'}</h2>
          <p className="mt-1 flex items-start gap-1.5 text-[11px] font-semibold text-slate-400">
            <Lock className="mt-0.5 h-3 w-3 shrink-0" />
            <span>{my
              ? 'ကိုယ့်မှတ်စုတွေကိုပဲ ဒီစက်ထဲမှာ ရေတွက်ပြထားတာပါ — အခြားသူ မမြင်ရပါ။'
              : 'Counted on this device from your own notes only — nobody else can see this.'}</span>
          </p>
          {insights.totalEntries === 0 ? (
            <p className="mt-2 text-xs font-semibold text-slate-500" data-journal-insights-empty="true">
              {my ? 'မှတ်စု ရေးလာရင် ဒီမှာ သုံးသပ်ချက် ပေါ်လာပါမည်။' : 'Write a few notes and your review will appear here.'}
            </p>
          ) : (
            <div data-journal-insights="true">
              <p className="mt-2 text-sm font-semibold leading-relaxed text-slate-800" data-journal-insights-summary="true">
                {textOf({
                  my: `ဒီအပတ် မှတ်စု ${insights.thisWeek.entries} ခု၊ ${insights.thisWeek.days} ရက် ရေးခဲ့ပါတယ် (အရင်အပတ် ${insights.lastWeek.entries} ခု)။ ဒီလမှာ ${insights.thisMonth.entries} ခု၊ ${insights.thisMonth.days} ရက် ရေးခဲ့ပြီး ဆက်တိုက် ${insights.streak} ရက် ရေးနေပါတယ်။`,
                  en: `This week you wrote ${insights.thisWeek.entries} notes on ${insights.thisWeek.days} days (last week ${insights.lastWeek.entries}). This month: ${insights.thisMonth.entries} notes on ${insights.thisMonth.days} days, with a ${insights.streak}-day streak.`,
                }, lang)}
              </p>
              {insights.topicCounts.length > 0 && (
                <div className="mt-3" data-journal-insights-topics="true">
                  <h3 className="text-[11px] font-black text-slate-500">{my ? 'အကြောင်းအရာအလိုက်' : 'By topic'}</h3>
                  <div className="mt-1.5 grid gap-1.5">
                    {insights.topicCounts.map(({ topic, count }) => (
                      <div key={topic.id} data-journal-insights-topic={topic.id} data-count={count}
                        className="flex items-center gap-2 text-xs font-bold text-slate-700">
                        <span className="w-28 shrink-0 truncate">{my ? topic.my : topic.en}</span>
                        <span className="h-2.5 min-w-0 flex-1 overflow-hidden rounded-full bg-violet-50">
                          <span className="block h-full rounded-full bg-violet-500"
                            style={{ width: `${Math.max(6, (count / insights.topicCounts[0].count) * 100)}%` }} />
                        </span>
                        <span className="w-8 shrink-0 text-right">{count}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              <div className="mt-3" data-journal-insights-mood="true">
                <h3 className="text-[11px] font-black text-slate-500">
                  {my ? 'စိတ်အခြေအနေ — နောက်ဆုံး ၁၄ ရက်' : 'Mood — last 14 days'}
                </h3>
                <div className="mt-1.5 flex items-end gap-1" data-journal-insights-mood-trend="true">
                  {insights.moodTrend.map((day) => {
                    const mood = day.mood ? JOURNAL_MOODS.find((m) => m.id === day.mood) : null;
                    const level = mood ? 5 - JOURNAL_MOODS.findIndex((m) => m.id === mood.id) : 0;
                    return (
                      <span key={day.date} data-journal-insights-mood-day={day.date}
                        data-mood={day.mood || 'none'} title={day.date}
                        className="flex min-w-0 flex-1 flex-col items-center gap-1">
                        <span className="flex h-10 w-full items-end">
                          <span className="w-full rounded-t-md"
                            style={{
                              height: mood ? `${level * 20}%` : '8%',
                              background: mood ? mood.color : '#e2e8f0',
                            }} />
                        </span>
                        <span className="text-[9px] font-bold text-slate-400">{day.date.slice(8)}</span>
                      </span>
                    );
                  })}
                </div>
                <p className="mt-1 text-[11px] font-semibold text-slate-500" data-journal-insights-mood-counts="true">
                  {insights.moodCounts.filter((r) => r.count > 0).map(({ mood, count }) => {
                    const label = JOURNAL_MOODS.find((m) => m.id === mood)!;
                    return `${my ? label.my : label.en} ${count}`;
                  }).join(' · ')}
                </p>
              </div>
              {(insights.topTags.length > 0 || insights.topWords.length > 0) && (
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  {insights.topTags.length > 0 && (
                    <div data-journal-insights-tags="true">
                      <h3 className="text-[11px] font-black text-slate-500">{my ? 'မကြာခဏ သုံးတဲ့ #အမှတ်အသား' : 'Frequent #tags'}</h3>
                      <p className="mt-1 text-xs font-bold leading-relaxed text-slate-700">
                        {insights.topTags.map(({ tag, count }) => `#${tag} · ${count}`).join('  ')}
                      </p>
                    </div>
                  )}
                  {insights.topWords.length > 0 && (
                    <div data-journal-insights-words="true">
                      <h3 className="text-[11px] font-black text-slate-500">{my ? 'မကြာခဏ ပါတဲ့ စကားလုံးများ' : 'Frequent words'}</h3>
                      <p className="mt-1 text-xs font-bold leading-relaxed text-slate-700">
                        {insights.topWords.map(({ word, count }) => `${word} · ${count}`).join('  ')}
                      </p>
                    </div>
                  )}
                </div>
              )}
              {hasMore && (
                <p className="mt-2 text-[11px] font-semibold text-slate-400" data-journal-insights-loaded-only="true">
                  {my
                    ? 'ဖွင့်ထားတဲ့ မှတ်စုများအပေါ် အခြေခံထားပါတယ် — မှတ်စုအားလုံး ဖွင့်ရင် ပိုစုံပါမည်။'
                    : 'Based on the notes loaded so far — load all notes for the full picture.'}
                </p>
              )}
            </div>
          )}
          <p className="mt-1 text-xs font-bold leading-relaxed text-slate-600" data-journal-stats="true">
            {textOf({
              my: `မှတ်စု ${stats.totalEntries} ခု · ရေးခဲ့သောရက် ${stats.daysWritten} ရက် · ဒီလ ${stats.thisMonthEntries} ခု · အမှတ်အသား ${stats.bookmarked} ခု · စကားလုံး ${journalTotalWords(entries)} · အရှည်ဆုံး ဆက်တိုက်ရက် ${journalLongestStreak(entries)} ရက်`,
              en: `${stats.totalEntries} notes · ${stats.daysWritten} days written · ${stats.thisMonthEntries} this month · ${stats.bookmarked} bookmarked · ${journalTotalWords(entries)} words · longest streak ${journalLongestStreak(entries)} days`,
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
          {moodsPresent.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1.5" data-journal-filters="true">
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
            </div>
          )}
          {tagCounts.length > 0 && (
            <div className="mt-3" data-journal-tag-cloud="true">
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
                    <button type="button" data-journal-tag-rename={tag}
                      aria-label={my ? `#${tag} အမည်ပြောင်းမည်` : `Rename #${tag}`}
                      title={my ? `#${tag} အမည်ပြောင်းမည်` : `Rename #${tag}`}
                      onClick={() => { const next = window.prompt(my ? `#${tag} ကို အမည်အသစ် ထည့်ပါ` : `New name for #${tag}`, tag); if (next && next.trim() && next.trim() !== tag) onRenameTag?.(tag, next.trim()); }}
                      className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 text-slate-600">
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button type="button" data-journal-tag-delete={tag}
                      aria-label={my ? `#${tag} ဖျက်မည်` : `Delete #${tag}`}
                      title={my ? `#${tag} ဖျက်မည်` : `Delete #${tag}`}
                      onClick={() => { if (window.confirm(my ? `#${tag} အမှတ်အသားကို မှတ်စုအားလုံးက ဖယ်မလား? မှတ်စုစာသား မပျက်ပါ။` : `Remove #${tag} from all notes? Note text stays.`)) onDeleteTag?.(tag); }}
                      className="flex h-11 w-11 items-center justify-center rounded-full bg-rose-50 text-rose-700">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </span>
                ))}
              </div>
            </div>
          )}
          {journalColorCounts(entries).length > 0 && (
            <div className="mt-3 flex flex-wrap items-center gap-1.5" data-journal-color-filter="true">
              <Palette className="h-4 w-4 text-violet-600" aria-hidden="true" />
              {journalColorCounts(entries).map(({ color, count }) => (
                <button key={color.id} type="button" data-journal-color-filter-item={color.id}
                  aria-pressed={colorFilter === color.id}
                  aria-label={my ? `${color.my} အရောင် မှတ်စု ${count} ခု` : `${color.en} notes, ${count}`}
                  title={my ? color.my : color.en}
                  onClick={() => setColorFilter(colorFilter === color.id ? null : color.id)}
                  className={`flex min-h-11 items-center gap-1.5 rounded-full px-2.5 text-xs font-black ring-2 ${
                    colorFilter === color.id ? 'bg-violet-600 text-white ring-violet-600' : 'bg-white text-slate-600 ring-slate-200'
                  }`}>
                  <span className="h-5 w-5 rounded-full ring-1 ring-black/10" style={{ background: color.dot }} />
                  {count}
                </button>
              ))}
            </div>
          )}
          {entries.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5" data-journal-export-formats="true">
              {(['txt', 'md', 'json'] as const).map((fmt) => (
                <button key={fmt} type="button" data-journal-export-format={fmt} onClick={() => exportNotes(fmt)}
                  aria-label={my ? `${fmt.toUpperCase()} ဖိုင်အဖြစ် ထုတ်ယူမည်` : `Export as ${fmt.toUpperCase()}`}
                  className="flex min-h-11 items-center gap-1.5 rounded-full bg-violet-50 px-3.5 text-xs font-black text-violet-700">
                  <Download className="h-3.5 w-3.5" />{fmt.toUpperCase()}
                </button>
              ))}
            </div>
          )}
        </section>
      )}

      {/* PIN settings panel */}
      {panel === 'pin' && (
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
      )}

      {viewMode === 'calendar' && (
        <section className="mb-3 rounded-3xl bg-white p-3 shadow-sm ring-1 ring-slate-100" data-journal-calendar="true">
          <div className="mb-2 flex items-center justify-between">
            <button
              type="button"
              aria-label={my ? 'ယခင်လ' : 'Previous month'}
              title={my ? 'ယခင်လ' : 'Previous month'}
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
              title={my ? 'နောက်လ' : 'Next month'}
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

      {/* Entries */}
      {entries.length === 0 ? (
        <div className="rounded-3xl bg-white px-5 py-10 text-center shadow-sm ring-1 ring-slate-100">
          <NotebookPen className="mx-auto mb-3 h-10 w-10 text-violet-300" />
          <h2 className="text-base font-black text-slate-900">
            {my ? 'မှတ်စု မရှိသေးပါ' : 'No notes yet'}
          </h2>
          <p className="mx-auto mt-2 max-w-sm text-sm font-medium leading-relaxed text-slate-500">
            {my
              ? 'နေ့တိုင်း ဖြစ်ခဲ့တာတွေကို အကန့်အလိုက် ခွဲပြီး #အမှတ်အသား၊ အရောင်၊ စိတ်အခြေအနေ၊ နေရာတို့နဲ့တကွ ရေးထားနိုင်ပါသည်။'
              : 'Write each day in its section, with #tags, colours, mood and place.'}
          </p>
          <button
            type="button"
            onClick={() => onAddToday(activeSection)}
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
          {hasActiveFilters && (
            <button type="button" onClick={clearFilters}
              className="mt-4 min-h-11 rounded-full bg-violet-50 px-4 text-xs font-black text-violet-700">
              {my ? 'စစ်ထုတ်မှု အားလုံး ဖယ်မည်' : 'Clear all filters'}
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-5">
          {groups.map((group) => (
            <section key={group.date}>
              <h2 className="mb-2 px-1 text-xs font-black text-slate-400">
                {formatJournalDateLabel(group.date, lang)}
              </h2>
              <div className="grid grid-cols-1 items-start gap-2 lg:grid-cols-2">
                {group.entries.map((entry) => {
                  const topics = journalTopicsOf(entry)
                    .map((id) => JOURNAL_SECTIONS.find((s) => s.id === id)!)
                    .filter(Boolean);
                  const mood = journalMoodOf(entry);
                  const moodLabel = mood ? JOURNAL_MOODS.find((m) => m.id === mood) : null;
                  const tags = journalTagsOf(entry);
                  const color = journalColorOf(entry);
                  return (
                  <article
                    key={entry.id}
                    className={`rounded-3xl p-4 shadow-sm ring-1 ${color?.card || 'bg-white ring-slate-100'}`}
                    data-journal-entry-id={entry.id}
                    data-journal-entry-color={color?.id || 'none'}
                    data-journal-entry-section={topics[0]?.id}
                    data-journal-entry-topics={topics.map((s) => s.id).join(',')}
                  >
                    <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
                      {topics.map((section) => {
                        return (
                          <button
                            key={section.id}
                            type="button"
                            onClick={() => setSectionTab(section.id)}
                            className={`flex min-h-11 items-center gap-1 rounded-full px-2.5 text-[11px] font-black ${JOURNAL_TOPIC_COLORS[section.id].chip}`}
                            data-journal-section-chip={section.id}
                          >
                            <JournalTopicIcon id={section.id} className="h-6 w-6" />
                            {my ? section.my : section.en}
                          </button>
                        );
                      })}
                      {journalPlaceOf(entry) && (
                        <span className="inline-flex min-h-11 items-center gap-1 rounded-full bg-emerald-50 px-2.5 text-[11px] font-black text-emerald-800" data-journal-place="true">
                          <MapPin className="h-3 w-3" />
                          {journalPlaceOf(entry)}
                        </span>
                      )}
                      {color && (
                        <button type="button" data-journal-color-chip={color.id} onClick={() => setColorFilter(color.id)}
                          aria-label={my ? `${color.my} အရောင် မှတ်စုများသာ ပြမည်` : `Show ${color.en} notes only`}
                          title={my ? color.my : color.en}
                          className="flex h-11 w-11 items-center justify-center rounded-full">
                          <span className="h-5 w-5 rounded-full ring-2 ring-white" style={{ background: color.dot }} />
                        </button>
                      )}
                    </div>
                    <JournalRichText entry={entry} className="text-[15px] leading-relaxed text-slate-800" />
                    {(moodLabel || tags.length > 0) && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {moodLabel && (
                          <span data-journal-mood={mood} className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-slate-100 px-2.5 text-[11px] font-black text-slate-800">
                            <span className="h-3.5 w-3.5 rounded-full ring-1 ring-black/10" style={{ background: moodLabel.color }} />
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
                    )}
                    <div className="mt-2 flex flex-wrap items-center gap-1">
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
                        aria-label={journalIsBookmarked(entry)
                          ? (my ? 'အမှတ်အသား ဖယ်မည်' : 'Remove bookmark')
                          : (my ? 'အမှတ်အသား ထားမည်' : 'Bookmark')}
                        title={journalIsBookmarked(entry)
                          ? (my ? 'အမှတ်အသား ဖယ်မည်' : 'Remove bookmark')
                          : (my ? 'အမှတ်အသား ထားမည်' : 'Bookmark')}
                        onClick={() => onToggleBookmark?.(entry)}
                        className={`flex h-11 w-11 items-center justify-center rounded-full ${journalIsBookmarked(entry) ? 'bg-amber-500 text-white' : 'bg-amber-50 text-amber-800'}`}
                        data-journal-bookmark-toggle={entry.id}
                      >
                        <Bookmark className="h-4.5 w-4.5" />
                      </button>
                      <button
                        type="button"
                        aria-label={my ? 'ပြင်မည်' : 'Edit'}
                        title={my ? 'ပြင်မည်' : 'Edit'}
                        onClick={() => onEdit(entry)}
                        className="flex h-11 w-11 items-center justify-center rounded-full bg-violet-50 text-violet-700"
                        data-journal-entry-edit={entry.id}
                      >
                        <PenLine className="h-4.5 w-4.5" />
                      </button>
                      <button
                        type="button"
                        aria-label={my ? 'ဖျက်မည်' : 'Delete'}
                        title={my ? 'ဖျက်မည်' : 'Delete'}
                        onClick={() => onDeleteRequest(entry)}
                        className="flex h-11 w-11 items-center justify-center rounded-full bg-rose-50 text-rose-700"
                        data-journal-entry-delete={entry.id}
                      >
                        <Trash2 className="h-4.5 w-4.5" />
                      </button>
                    </div>
                  </article>
                  );
                })}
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
            ? my ? 'ဖတ်နေသည်…' : 'Loading…'
            : my ? 'မှတ်စု ထပ်ဖတ်မည်' : 'Load more notes'}
        </button>
      )}
        </>
      )}
    </div>
  );
};
