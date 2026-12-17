import React, { useEffect, useRef, useState } from 'react';
import {
  Bold, Check, Eye, Heading1, Heading2, Italic, Link2, List, ListChecks,
  Info, Lock, MoreHorizontal, Palette, Quote, Trash2, Underline, X,
} from 'lucide-react';
import type { JournalEntry } from '../types';
import type { Lang } from '../utils/i18n';
import type { JournalSyncState } from '../hooks/useJournal';
import {
  JOURNAL_MAX_TEXT_LENGTH,
  formatJournalDateLabel,
  isValidJournalDate,
} from '../utils/journal';
import {
  JOURNAL_COLORS,
  JOURNAL_MOOD_GRADIENT,
  JOURNAL_MOODS,
  JOURNAL_TEMPLATES,
  composeJournalText,
  extractJournalUserTags,
  journalAvailableTopics,
  journalBodyText,
  journalColorOf,
  journalEditorStartText,
  journalMoodOf,
  journalPlaceOf,
  journalSectionMarkerOf,
  journalSelectedTopics,
  journalTagSuggestions,
  journalWordCount,
  normalizeJournalTagInput,
  parseJournalTemplateGroups,
  composeJournalTemplateGroups,
  addJournalTemplateToText,
  removeJournalTemplateFromText,
  journalTemplateGroupHasText,
  setJournalUserTagsInText,
  setSectionInText,
  toggleColorInText,
  toggleMoodInText,
  type JournalSectionId,
} from '../utils/journalInsights';
import { JournalRichText } from './JournalRichText';
import { JOURNAL_SECTION_ICONS, JOURNAL_TOPIC_COLORS } from './JournalView';
import { textOf } from '../utils/i18nText';
import { useSheetViewport } from '../hooks/useSheetViewport';

// [v7.7.0] Daily Notes editor. Plain text only — rendered with
// white-space: pre-wrap everywhere, never as HTML. Explicit Save;
// closing with unsaved changes asks first. New strings use
// lang ternaries (th/zh fall back to EN), no new pick pairs.
//
// [v7.7.23] Colour SWATCHES only (names in aria-labels),
// formatting toolbar ICONS only (aria-label + title on every tool).
//
// [v7.7.38] အကန့် + ပုံစံ merged into ONE topic picker: choosing
// a topic opens its boxes and its button disappears from the
// picker (already added, cannot add twice); removing the box
// (x, with confirm when it holds writing) brings the button
// back. Several topics can sit in one entry. Mood is a 5-step
// slider on a blue->green->yellow->orange->red gradient.

interface JournalEditorModalProps {
  isOpen: boolean;
  lang: Lang;
  isGuest: boolean;
  initialDate: string;
  entry: JournalEntry | null;
  // [v7.7.12] Writing-prompt text prefilled for a new note.
  initialText?: string;
  // [v7.7.23] Section a new note starts in (the active section tab).
  initialSection?: JournalSectionId;
  syncState?: JournalSyncState;
  onClose: () => void;
  onCreate: (date: string, text: string) => JournalEntry | null;
  onUpdate: (
    entryId: string,
    draft: { date: string; text: string },
    baseRevision: number,
    forceReplace?: boolean,
  ) => { status: 'saved'; entry: JournalEntry } | { status: 'conflict'; current: JournalEntry } | { status: 'missing' };
  onSaveAsSeparate: (date: string, text: string) => JournalEntry | null;
  onDeleteRequest: (entry: JournalEntry) => void;
  // [v7.7.13] Existing entries for hashtag autocomplete.
  allEntries?: JournalEntry[];
}

// [v7.7.32] Editor inputs/textareas are 16px (text-base): iOS Safari
// auto-zooms the visual viewport when a focused field is under 16px,
// which scaled/panned the sheet ("shifting/clipped") despite the
// viewport pin. Never drop these fields below 16px.
export const JournalEditorModal: React.FC<JournalEditorModalProps> = ({
  isOpen,
  lang,
  isGuest,
  initialDate,
  entry,
  initialText,
  initialSection,
  syncState,
  onClose,
  onCreate,
  onUpdate,
  onSaveAsSeparate,
  onDeleteRequest,
  allEntries = [],
}) => {
  const my = lang === 'my';
  const [date, setDate] = useState(initialDate);
  const [text, setText] = useState('');
  // [v7.7.12] Place name (typed by the user; stored as the
  // reserved first line — no GPS, no schema change).
  const [place, setPlace] = useState('');
  const [baseRevision, setBaseRevision] = useState(0);
  const [conflict, setConflict] = useState<JournalEntry | null>(null);
  const [showTooLong, setShowTooLong] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [colorOpen, setColorOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [privacyOpen, setPrivacyOpen] = useState(false);
  // [v7.7.31] Template boxes mode: each topic its own box.
  // [v7.7.33] Several templates can be selected together; each is
  // its own box section in the same entry.
  const [boxesOn, setBoxesOn] = useState(false);
  // [v7.7.33] Separate hashtag field: chips, saved as one #tag
  // line with the entry; inline #tags already in the text are
  // lifted into the field on open so they never duplicate.
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');
  const sheetStyle = useSheetViewport(isOpen);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const openedForRef = useRef<string>('');
  const initialSnapshotRef = useRef<string>('');

  useEffect(() => {
    if (!isOpen) return;
    const key = entry ? `edit:${entry.id}` : `new:${initialDate}:${initialSection || 'daily'}`;
    if (openedForRef.current === key) return;
    openedForRef.current = key;
    setDate(entry ? entry.date : initialDate);
    // Legacy section marker stays out of the boxes; on save the
    // first chosen topic is written back as that marker.
    const rawStart = entry ? setSectionInText(journalBodyText(entry), 'daily') : initialText || '';
    // [v7.7.40] Tags stay inline in the text (no separate field):
    // old #tags load, edit and save intact; buildComposed still
    // detects them, so they stay searchable.
    const lifted = { tags: [] as string[], text: rawStart };
    const startTopic = entry ? journalSectionMarkerOf(entry) : initialSection || null;
    const startPlace = entry ? journalPlaceOf(entry) || '' : '';
    const start = journalEditorStartText(
      lifted.text, startTopic, my ? 'my' : 'en', entry ? 'convert' : 'add',
    );
    setText(start.text);
    setTags(lifted.tags);
    setTagInput('');
    setBoxesOn(start.boxesOn);
    setPlace(startPlace);
    setBaseRevision(entry ? entry.revision : 0);
    setConflict(null);
    setShowTooLong(false);
    // Dirty is measured against the composed form of what was
    // opened, so lifting inline tags into the field (or old dash
    // templates into boxes) alone never reads as an edit.
    initialSnapshotRef.current = buildComposed(startPlace, start.text, lifted.tags, start.boxesOn);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, entry, initialDate, initialSection]);

  useEffect(() => {
    if (!isOpen) openedForRef.current = '';
  }, [isOpen]);

  // [v7.7.41] Tapping anywhere outside the toolbar closes the
  // colour palette / more menu.
  useEffect(() => {
    if (!colorOpen && !moreOpen) return;
    const onDown = (e: PointerEvent) => {
      if (!(e.target as Element | null)?.closest?.('[data-journal-toolbar-wrap]')) {
        setColorOpen(false); setMoreOpen(false);
      }
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [colorOpen, moreOpen]);

  if (!isOpen) return null;

  // Compose the stored text: empty topic boxes save nothing,
  // inline #tags typed in the body merge into the tag field's
  // chips (one trailing line, never duplicated), then place is
  // applied and the first chosen topic is written as the legacy
  // section marker (daily / no topic writes no marker).
  function buildComposed(
    placeValue: string,
    bodyText: string,
    tagValues: string[],
    boxesValue: boolean,
  ): string {
    const groups = boxesValue ? parseJournalTemplateGroups(bodyText) : null;
    const pruned = groups
      ? composeJournalTemplateGroups(groups, my ? 'my' : 'en')
      : bodyText;
    const inline = extractJournalUserTags(pruned);
    const merged = [...tagValues];
    for (const tag of inline.tags) if (!merged.includes(tag)) merged.push(tag);
    const firstTopic = journalSelectedTopics(bodyText)[0] || 'daily';
    return setSectionInText(
      composeJournalText(placeValue, setJournalUserTagsInText(inline.text, merged)),
      firstTopic,
    );
  }

  const composedText = buildComposed(place, text, tags, boxesOn);
  const tooLong = composedText.length > JOURNAL_MAX_TEXT_LENGTH;
  const boxes = boxesOn ? parseJournalTemplateGroups(text) : null;
  const hasBody = boxes
    ? boxes.freeText.trim().length > 0 ||
      boxes.groups.some((g) => g.values.some((v) => v.trim().length > 0))
    : text.trim().length > 0;
  const dirty = entry
    ? date !== entry.date || composedText !== initialSnapshotRef.current
    : hasBody || place.trim().length > 0 || tags.length > 0 ||
      !!journalMoodOf({ text }) || !!journalColorOf({ text });
  const canSave = isValidJournalDate(date) && !tooLong && (hasBody || tags.length > 0);

  const commitTagInput = (raw: string) => {
    const parts = raw.split(/[\s,]+/).filter(Boolean);
    if (parts.length === 0) return;
    setTags((prev) => {
      const next = [...prev];
      for (const part of parts) {
        const tag = normalizeJournalTagInput(part);
        if (tag && !next.includes(tag)) next.push(tag);
      }
      return next;
    });
    setTagInput('');
  };

  const toggleTopic = (templateId: string) => {
    const parsed = parseJournalTemplateGroups(text);
    const active = !!parsed?.groups.some((g) => g.templateId === templateId);
    if (!active) {
      // Adding beside existing writing: nothing typed is touched.
      setText(addJournalTemplateToText(text, templateId, my ? 'my' : 'en'));
      setBoxesOn(true);
      return;
    }
    if (journalTemplateGroupHasText(parsed, templateId)) {
      const tpl = JOURNAL_TEMPLATES.find((t) => t.id === templateId);
      const name = tpl ? (my ? tpl.my : tpl.en) : templateId;
      const message = my
        ? `"${name}" အကွက်ထဲက ရေးထားတာတွေ ပျက်သွားပါမည်။ အခြားအကွက်တွေက မပျက်ပါ။ ဖယ်မလား?`
        : `The writing inside "${name}" will be removed. Other sections stay. Remove it?`;
      if (!window.confirm(message)) return;
    }
    setText(removeJournalTemplateFromText(text, templateId, my ? 'my' : 'en'));
    setBoxesOn(true);
  };

  const requestClose = () => {
    if (dirty) {
      const message = my
        ? 'မသိမ်းရသေးသော စာများ ရှိပါသည်။ မသိမ်းဘဲ ပိတ်မလား?'
        : 'You have unsaved changes. Close without saving?';
      if (!window.confirm(message)) return;
    }
    onClose();
  };

  const handleSave = (forceReplace = false) => {
    if (tooLong) {
      setShowTooLong(true);
      return;
    }
    if (!canSave) return;
    if (!entry) {
      if (onCreate(date, composedText)) onClose();
      return;
    }
    const result = onUpdate(entry.id, { date, text: composedText }, baseRevision, forceReplace);
    if (result.status === 'saved') {
      setConflict(null);
      onClose();
    } else if (result.status === 'conflict') {
      setConflict(result.current);
    }
  };

  const syncLabel =
    syncState === 'guest'
      ? my ? 'စက်ထဲမှာ သိမ်းပြီး' : 'Saved on this device'
      : syncState === 'syncing'
        ? my ? 'Cloud သို့ ပို့နေသည်…' : 'Syncing…'
        : syncState === 'failed'
          ? my
            ? 'Cloud သို့ မပို့နိုင်သေးပါ — စက်ထဲမှာ သိမ်းထားပါသည်'
            : 'Not synced yet — saved on this device'
          : entry
            ? my ? '✓ သိမ်းပြီး' : '✓ Saved'
            : '';

  const placeholderWord = my ? 'စာသား' : 'text';
  const formatTools: {
    id: string;
    label: string;
    Icon: React.FC<{ className?: string }>;
    wrap: (sel: string) => string;
  }[] = [
    { id: 'bold', label: my ? 'စာလုံးထူ' : 'Bold', Icon: Bold, wrap: (sel) => `**${sel || placeholderWord}**` },
    { id: 'italic', label: my ? 'စာလုံးစောင်း' : 'Italic', Icon: Italic, wrap: (sel) => `*${sel || placeholderWord}*` },
    { id: 'underline', label: my ? 'အောက်မျဉ်း' : 'Underline', Icon: Underline, wrap: (sel) => `<u>${sel || placeholderWord}</u>` },
    { id: 'heading', label: my ? 'ခေါင်းစဉ်' : 'Heading', Icon: Heading1, wrap: (sel) => `# ${sel || (my ? 'ခေါင်းစဉ်' : 'Heading')}` },
    { id: 'heading2', label: my ? 'ခေါင်းစဉ်ငယ်' : 'Subheading', Icon: Heading2, wrap: (sel) => `## ${sel || (my ? 'ခေါင်းစဉ်ငယ်' : 'Subheading')}` },
    { id: 'list', label: my ? 'စာရင်း' : 'List', Icon: List, wrap: (sel) => `- ${sel || (my ? 'အချက်' : 'item')}` },
    { id: 'checklist', label: my ? 'လုပ်စရာ စာရင်း' : 'Checklist', Icon: ListChecks, wrap: (sel) => `- [ ] ${sel || (my ? 'လုပ်စရာ' : 'to do')}` },
    { id: 'quote', label: my ? 'ကိုးကားချက်' : 'Quote', Icon: Quote, wrap: (sel) => `> ${sel || placeholderWord}` },
    { id: 'link', label: my ? 'လင့်ခ်' : 'Link', Icon: Link2, wrap: (sel) => `[${sel || placeholderWord}](https://)` },
  ];
  // [v7.7.41] ONE row, square compact buttons (user: not big
  // circles, not two rows, never horizontal scroll). 11 controls
  // at a tappable size cannot fit 328px (360px phone minus the
  // sheet padding), so the least-used four — subheading,
  // checklist, quote, link — live in the more menu. Nothing is
  // dropped. 8 slots: B I U H1 list colour preview more.
  const primaryTools = formatTools.filter((t) => ['bold', 'italic', 'underline', 'heading', 'list'].includes(t.id));
  const moreTools = formatTools.filter((t) => !primaryTools.includes(t));
  const applyTool = (tool: (typeof formatTools)[number]) => {
    const ta = textareaRef.current;
    const start = ta?.selectionStart ?? text.length;
    const end = ta?.selectionEnd ?? text.length;
    setText(text.slice(0, start) + tool.wrap(text.slice(start, end)) + text.slice(end));
    ta?.focus();
  };
  const toolBtn = 'flex h-10 min-w-0 flex-1 items-center justify-center rounded-lg sm:w-10 sm:flex-none';

  return (
    <div
      className="fixed inset-0 z-[120] flex items-stretch justify-center bg-slate-950/50 p-0 sm:items-center sm:p-4"
      style={sheetStyle}
      role="dialog"
      aria-modal="true"
      aria-label={my ? 'နေ့စဉ်မှတ်စု' : 'Daily Notes'}
      data-journal-editor="true"
    >
      <div className="flex h-full max-h-full w-full max-w-xl flex-col overflow-hidden bg-white shadow-2xl sm:h-auto sm:max-h-[92dvh] sm:rounded-3xl">
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-4 py-3">
          <h2 className="text-base font-black text-slate-900">
            {entry
              ? my ? 'မှတ်စု ပြင်မည်' : 'Edit note'
              : my ? 'မှတ်စု အသစ်' : 'New note'}
          </h2>
          <button
            type="button"
            onClick={requestClose}
            aria-label={my ? 'ပိတ်မည်' : 'Close'}
            title={my ? 'ပိတ်မည်' : 'Close'}
            className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-3" data-journal-editor-scroll="true">
          {/* [v7.7.40] Date on ONE line; privacy note under ⓘ. */}
          <div className="mb-2 flex items-center gap-2" data-journal-date-row="true">
            <label className="shrink-0 text-xs font-bold text-slate-500" htmlFor="journal-date">
              {my ? 'ရက်စွဲ' : 'Date'}
            </label>
            <input
              id="journal-date"
              type="date"
              value={date}
              title={formatJournalDateLabel(date, lang)}
              onChange={(event) => setDate(event.target.value)}
              className="min-h-11 min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-base font-semibold text-slate-800 outline-none focus:border-violet-400"
            />
            <button type="button" data-journal-privacy-info="true" aria-expanded={privacyOpen}
              aria-label={my ? 'ကိုယ်ရေးကိုယ်တာ အချက်အလက်' : 'Privacy information'}
              title={my ? 'ကိုယ်ရေးကိုယ်တာ' : 'Privacy'}
              onClick={() => setPrivacyOpen(!privacyOpen)}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-violet-50 text-violet-700">
              <Info className="h-5 w-5" />
            </button>
          </div>
          {privacyOpen && (
            <p className="mb-2 flex items-start gap-1.5 text-xs font-semibold text-violet-700" data-journal-privacy-note="true">
              <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>{my
                ? 'ကိုယ်တစ်ယောက်တည်းသာ မြင်ရပါသည်။ မျှဝေထားသော ပိုက်ဆံအိတ် အဖွဲ့ဝင်များ မမြင်ရပါ။'
                : 'Only you can see this. Shared-wallet members cannot.'}</span>
            </p>
          )}

          {/* [v7.7.38] Mood slider: 5 steps on a colour
              gradient, very good (blue) -> good (green) ->
              okay (yellow) -> low (orange) -> very bad (red).
              Stored as the same reserved #mood-* marker; tap
              the clear x to unset. */}
          <div className="mb-2" data-journal-mood-picker="true">
            <div className="mb-1 flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-slate-500">
                {textOf({ my: 'စိတ်အခြေအနေ', en: 'Mood' }, lang)}
              </span>
              {(() => {
                const mood = journalMoodOf({ text });
                const label = mood ? JOURNAL_MOODS.find((m) => m.id === mood) : null;
                return (
                  <span className="flex items-center gap-1.5">
                    <span data-journal-mood-value={mood || 'none'}
                      className="inline-flex items-center gap-1.5 text-xs font-black text-slate-700">
                      {label && (
                        <span className="h-3.5 w-3.5 rounded-full ring-1 ring-black/10"
                          style={{ background: label.color }} />
                      )}
                      {label
                        ? textOf({ my: label.my, en: label.en }, lang)
                        : textOf({ my: 'မရွေးရသေး', en: 'Not set' }, lang)}
                    </span>
                    {mood && (
                      <button type="button" data-journal-mood-clear="true"
                        aria-label={my ? 'စိတ်အခြေအနေ ဖယ်မည်' : 'Clear mood'}
                        title={my ? 'စိတ်အခြေအနေ ဖယ်မည်' : 'Clear mood'}
                        onClick={() => setText(toggleMoodInText(text, null))}
                        className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 text-slate-600">
                        <X className="h-4 w-4" />
                      </button>
                    )}
                  </span>
                );
              })()}
            </div>
            {/* [v7.7.40] Compact: 8px gradient track + 20px thumb
                inside a 44px touch area; steps/markers unchanged. */}
            <div className="relative h-11" data-journal-mood-track="true">
              <span aria-hidden="true" className="absolute inset-x-0 top-1/2 h-2 -translate-y-1/2 rounded-full" style={{ background: JOURNAL_MOOD_GRADIENT }} />
            <input
              type="range"
              min={0}
              max={4}
              step={1}
              data-journal-mood-slider="true"
              aria-label={my ? 'စိတ်အခြေအနေ' : 'Mood'}
              aria-valuetext={(() => {
                const mood = journalMoodOf({ text });
                const label = mood ? JOURNAL_MOODS.find((m) => m.id === mood) : null;
                return label ? (my ? label.my : label.en) : (my ? 'မရွေးရသေး' : 'Not set');
              })()}
              value={(() => {
                const idx = JOURNAL_MOODS.findIndex((m) => m.id === journalMoodOf({ text }));
                return idx >= 0 ? idx : 2;
              })()}
              onChange={(event) => {
                const mood = JOURNAL_MOODS[Number(event.target.value)];
                if (mood) setText(toggleMoodInText(text, mood.id));
              }}
              className="absolute inset-0 h-11 w-full cursor-pointer appearance-none bg-transparent outline-none [&::-moz-range-track]:bg-transparent [&::-moz-range-thumb]:h-5 [&::-moz-range-thumb]:w-5 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-white [&::-moz-range-thumb]:bg-white [&::-moz-range-thumb]:shadow [&::-webkit-slider-runnable-track]:bg-transparent [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-white [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:shadow"
            />
            </div>
            <div className="grid grid-cols-5 gap-1" data-journal-mood-labels="true">
              {JOURNAL_MOODS.map((mood) => (
                <span key={mood.id} data-journal-mood-label={mood.id}
                  className={`text-center text-[9px] font-black leading-[1.35] ${
                    journalMoodOf({ text }) === mood.id ? 'text-slate-900' : 'text-slate-400'
                  }`}>
                  {textOf({ my: mood.my, en: mood.en }, lang)}
                </span>
              ))}
            </div>
          </div>

          {/* [v7.7.38] ONE topic picker (အကန့် + ပုံစံ merged):
              tap a topic and its boxes open below while its
              button disappears from this list; remove the box
              and the button returns. Several topics can be
              combined in one entry, or kept separate. */}
          <div className="mb-2" data-journal-topic-picker="true">
            <span className="mb-1 block text-xs font-bold text-slate-500">
              {my ? 'အကြောင်းအရာ (တစ်ခုထက်ပို ရွေးနိုင်သည်)' : 'Topics (choose more than one)'}
            </span>
            {journalAvailableTopics(text).length > 0 ? (
              <div className="grid grid-cols-4 gap-1" data-journal-topic-grid="true">
                {journalAvailableTopics(text).map((topic) => {
                  const Icon = JOURNAL_SECTION_ICONS[topic.id];
                  return (
                    <button key={topic.id} type="button"
                      data-journal-topic-option={topic.id}
                      onClick={() => toggleTopic(topic.id)}
                      className={`flex min-h-11 w-full min-w-0 flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1 text-center text-[10px] font-black leading-[1.35] ring-1 ${JOURNAL_TOPIC_COLORS[topic.id].card}`}>
                      <span data-journal-topic-icon={topic.id} className={`flex h-7 w-7 items-center justify-center rounded-lg text-white shadow-xs ${JOURNAL_TOPIC_COLORS[topic.id].tile}`}><Icon className="h-4 w-4 shrink-0" /></span>
                      <span className="min-w-0 break-words">{my ? topic.my : topic.en}</span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <p className="text-xs font-semibold text-slate-400" data-journal-topic-all-added="true">
                {my ? 'အကြောင်းအရာအားလုံး ထည့်ပြီးပါပြီ' : 'All topics are already added'}
              </p>
            )}
          </div>

          {/* [v7.7.41] Square compact toolbar, ONE row; colour
              palette and more menu open IN FLOW below it.
              ROOT CAUSE of the broken v7.7.40 popover: the menu
              was `absolute left-0 grid grid-cols-3` with no width
              inside a 44px-wide `relative` wrapper. An absolutely
              positioned box with auto width is shrink-to-fit
              against its containing block — that 44px wrapper —
              so the three 1fr tracks were squeezed into ~44px
              while the 44px buttons kept their fixed width and
              stacked on top of each other. The v7.7.40 probe only
              COUNTED the 6 options (length===6), never measured
              their geometry, so it passed a visibly broken menu.
              In-flow panels cannot be clipped or squeezed. */}
          <div data-journal-toolbar-wrap="true">
          <div className="mb-1.5 flex gap-1" data-journal-format-toolbar="true">
            {!boxes && primaryTools.map((tool) => (
              <button key={tool.id} type="button" data-journal-format={tool.id}
                aria-label={tool.label}
                title={tool.label}
                onClick={() => applyTool(tool)}
                className={`${toolBtn} bg-slate-100 text-slate-700`}>
                <tool.Icon className="h-4.5 w-4.5" />
              </button>
            ))}
            <button type="button" data-journal-color-picker="true"
              data-journal-color-box={journalColorOf({ text })?.id || 'none'}
              aria-expanded={colorOpen} aria-haspopup="true"
              aria-label={my ? 'အရောင် ရွေးမည်' : 'Choose colour'}
              title={my ? 'အရောင်' : 'Colour'}
              onClick={() => { setColorOpen(!colorOpen); setMoreOpen(false); }}
              className={`${boxes ? 'flex h-10 w-10 items-center justify-center rounded-lg' : toolBtn} bg-white text-slate-600 ring-2 ring-slate-200`}>
              {journalColorOf({ text }) ? (
                <span className="h-6 w-6 rounded ring-1 ring-black/10" style={{ background: journalColorOf({ text })!.dot }} />
              ) : <Palette className="h-5 w-5" />}
            </button>
            {!boxes && (
            <button type="button" data-journal-preview-toggle="true" aria-pressed={showPreview}
              aria-label={my ? 'အစမ်းကြည့်မည်' : 'Preview'}
              title={my ? 'အစမ်းကြည့်မည်' : 'Preview'}
              onClick={() => setShowPreview(!showPreview)}
              className={`${toolBtn} ${showPreview ? 'bg-violet-600 text-white' : 'bg-violet-50 text-violet-700'}`}>
              <Eye className="h-4.5 w-4.5" />
            </button>
            )}
            {!boxes && (
            <button type="button" data-journal-more-tools="true" aria-expanded={moreOpen} aria-haspopup="true"
              aria-label={my ? 'နောက်ထပ် ကိရိယာများ' : 'More tools'}
              title={my ? 'နောက်ထပ်' : 'More'}
              onClick={() => { setMoreOpen(!moreOpen); setColorOpen(false); }}
              className={`${toolBtn} ${moreOpen ? 'bg-slate-700 text-white' : 'bg-slate-100 text-slate-700'}`}>
              <MoreHorizontal className="h-5 w-5" />
            </button>
            )}
          </div>
          {colorOpen && (
            <div className="mb-1.5 w-full max-w-[340px] rounded-xl border border-slate-200 bg-white p-1.5 shadow-sm" data-journal-color-menu="true">
              <div className="grid grid-cols-6 gap-1">
              {JOURNAL_COLORS.map((color) => {
                const active = journalColorOf({ text })?.id === color.id;
                return (
                  <button key={color.id} type="button" aria-pressed={active} data-journal-color-option={color.id}
                    aria-label={my ? `${color.my} အရောင်` : `${color.en} colour`}
                    title={my ? color.my : color.en}
                    onClick={() => { setText(toggleColorInText(text, active ? null : color.id)); setColorOpen(false); }}
                    style={{ background: color.dot }}
                    className={`flex aspect-square w-full items-center justify-center rounded-md ${active ? 'ring-2 ring-slate-900 ring-offset-1' : 'ring-1 ring-black/10'}`}>
                    {active && <Check className="h-5 w-5 text-white" strokeWidth={3} />}
                  </button>
                );
              })}
              </div>
            </div>
          )}
          {moreOpen && !boxes && (
            <div className="mb-1.5 grid grid-cols-4 gap-1 rounded-xl border border-slate-200 bg-white p-1.5 shadow-sm" data-journal-more-menu="true">
              {moreTools.map((tool) => (
                <button key={tool.id} type="button" data-journal-format={tool.id}
                  aria-label={tool.label} title={tool.label}
                  onClick={() => { applyTool(tool); setMoreOpen(false); }}
                  className="flex min-h-12 min-w-0 flex-col items-center justify-center gap-0.5 rounded-lg bg-slate-100 px-1 py-1 text-center text-[10px] font-black leading-[1.3] text-slate-700">
                  <tool.Icon className="h-4.5 w-4.5 shrink-0" />
                  <span className="min-w-0 break-words">{tool.label}</span>
                </button>
              ))}
            </div>
          )}
          </div>
          {boxes ? (
            <div className="grid gap-3" data-journal-template-boxes={boxes.groups.map((g) => g.templateId).join(',')}>
              {boxes.freeText.trim() !== '' || boxes.groups.length === 0 ? (
                <label className="block rounded-2xl border border-slate-200 bg-slate-50 p-2.5">
                  <span className="mb-1 block text-xs font-black text-slate-700">
                    {my ? 'မှတ်စု' : 'Note'}
                  </span>
                  <textarea
                    value={boxes.freeText}
                    rows={3}
                    data-journal-free-text="true"
                    aria-label={my ? 'မှတ်စု' : 'Note'}
                    onChange={(event) => {
                      setText(composeJournalTemplateGroups(
                        { ...boxes, freeText: event.target.value }, my ? 'my' : 'en', true,
                      ));
                    }}
                    className="w-full resize-y rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-base leading-relaxed text-slate-900 outline-none focus:border-violet-400"
                  />
                </label>
              ) : null}
              {boxes.groups.map((group, groupIndex) => {
                const tpl = JOURNAL_TEMPLATES.find((t) => t.id === group.templateId);
                if (!tpl) return null;
                const labels = my ? tpl.fieldsMy : tpl.fieldsEn;
                return (
                  <section key={`${group.templateId}-${groupIndex}`}
                    data-journal-template-group={group.templateId}
                    className="grid gap-2 rounded-2xl border border-violet-200 bg-violet-50/40 p-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="min-w-0 text-sm font-black text-violet-900">
                        {my ? tpl.my : tpl.en}
                      </h3>
                      <button type="button"
                        data-journal-template-remove={group.templateId}
                        aria-label={my ? `${tpl.my} ဖယ်မည်` : `Remove ${tpl.en}`}
                        title={my ? `${tpl.my} ဖယ်မည်` : `Remove ${tpl.en}`}
                        onClick={() => toggleTopic(group.templateId)}
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-violet-700 ring-1 ring-violet-100">
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                    {labels.map((label, i) => (
                      <label key={label} className="block rounded-2xl border border-violet-100 bg-violet-50/60 p-2.5">
                        <span className="mb-1 block text-xs font-black text-violet-900">{label}</span>
                        <textarea
                          value={group.values[i] || ''}
                          rows={2}
                          data-journal-template-box={i}
                          data-journal-template-box-template={group.templateId}
                          aria-label={`${my ? tpl.my : tpl.en} — ${label}`}
                          onChange={(event) => {
                            const nextGroups = boxes.groups.map((g, gi) => gi === groupIndex
                              ? { ...g, values: g.values.map((v, vi) => (vi === i ? event.target.value : v)) }
                              : g);
                            setText(composeJournalTemplateGroups(
                              { ...boxes, groups: nextGroups }, my ? 'my' : 'en', true,
                            ));
                          }}
                          className="w-full resize-y rounded-xl border border-violet-100 bg-white px-3 py-2.5 text-base leading-relaxed text-slate-900 outline-none focus:border-violet-400"
                        />
                      </label>
                    ))}
                  </section>
                );
              })}
              <button type="button" data-journal-boxes-to-text="true"
                onClick={() => setBoxesOn(false)}
                className="min-h-11 justify-self-start rounded-full bg-slate-100 px-3.5 text-xs font-black text-slate-700">
                {my ? 'စာသားအဖြစ် ပြင်မည်' : 'Edit as plain text'}
              </button>
            </div>
          ) : (
          <>
          <textarea
            ref={textareaRef}
            value={text}
            onChange={(event) => {
              setText(event.target.value);
              if (event.target.value.length <= JOURNAL_MAX_TEXT_LENGTH) setShowTooLong(false);
            }}
            rows={9}
            placeholder={
              my
                ? 'ဒီနေ့ ဘာတွေ ဖြစ်ခဲ့လဲ၊ ဘာတွေ မှတ်ထားချင်လဲ…'
                : 'What happened today? What do you want to remember?'
            }
            className="w-full resize-y rounded-2xl border border-slate-200 bg-slate-50 px-3 py-3 text-base leading-relaxed text-slate-900 outline-none focus:border-violet-400"
            data-journal-textarea="true"
          />
          {parseJournalTemplateGroups(text) !== null && (
            <button type="button" data-journal-text-to-boxes="true"
              onClick={() => setBoxesOn(true)}
              className="mt-1.5 min-h-11 rounded-full bg-violet-50 px-3.5 text-xs font-black text-violet-700 ring-1 ring-violet-100">
              {my ? 'အကွက်များဖြင့် ပြင်မည်' : 'Edit in boxes'}
            </button>
          )}
          </>
          )}

          {/* [v7.7.40] No separate hashtag field: fixed topics are
              the classification. Old tag markers stay in `tags`
              state and compose back unchanged; #word typed inline
              is still detected in buildComposed. No data loss. */}
          <label className="mb-2 block">
            <span className="mb-1 block text-xs font-bold text-slate-500">
              {textOf({ my: 'နေရာ (မထည့်လည်းရ)', en: 'Place (optional)' }, lang)}
            </span>
            <input
              type="text"
              value={place}
              onChange={(event) => setPlace(event.target.value)}
              placeholder={my ? 'ဥပမာ — တောင်ကြီး၊ အိမ်' : 'e.g. Taunggyi, Home'}
              className="min-h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-base font-semibold text-slate-800 outline-none focus:border-violet-400"
              data-journal-place-input="true"
            />
          </label>

          {showPreview && (
            <div className="mt-2 rounded-2xl bg-violet-50 px-3 py-2.5 ring-1 ring-violet-100" data-journal-preview="true">
              <JournalRichText entry={{ text: composedText }} className="text-[15px] leading-relaxed text-slate-800" />
            </div>
          )}
          <div className="mt-1 flex items-center justify-between gap-3">
            <span className="text-xs font-semibold text-slate-400">
              {textOf(
                {
                  my: `စကားလုံး ${journalWordCount(text)} · ${composedText.length.toLocaleString('en-US')} / ${JOURNAL_MAX_TEXT_LENGTH.toLocaleString('en-US')}`,
                  en: `${journalWordCount(text)} words · ${composedText.length.toLocaleString('en-US')} / ${JOURNAL_MAX_TEXT_LENGTH.toLocaleString('en-US')}`,
                },
                lang,
              )}
            </span>
            {syncLabel ? (
              <span className="text-xs font-bold text-slate-500">{syncLabel}</span>
            ) : null}
          </div>
          {(showTooLong || tooLong) && (
            <p className="mt-2 rounded-xl bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700">
              {my
                ? 'မှတ်စု ရှည်လွန်းပါသည် — စာလုံး ၂၀,၀၀၀ အထိသာ ရပါသည်'
                : 'Note is too long — up to 20,000 characters'}
            </p>
          )}
          {isGuest && (
            <p className="mt-2 rounded-xl bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800">
              {my
                ? 'ဧည့်သည်အဖြစ် ဒီစက်ထဲမှာသာ သိမ်းထားပါသည်။ အကောင့်ဝင်ပြီး ပေါင်းထည့်မှ Cloud မှာ သိမ်းပါမည်။'
                : 'Guest notes stay on this device. Sign in and merge to keep them in the cloud.'}
            </p>
          )}

          {conflict && (
            <div className="mt-3 rounded-2xl border border-amber-200 bg-amber-50 p-3">
              <p className="text-sm font-black text-amber-900">
                {my ? 'မှတ်စု နှစ်နေရာမှာ ပြင်ထားပါသည်' : 'This note was edited in two places'}
              </p>
              <p className="mt-2 whitespace-pre-wrap rounded-xl bg-white px-3 py-2 text-sm text-slate-700">
                {conflict.text}
              </p>
              <div className="mt-3 grid gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (onSaveAsSeparate(date, composedText)) onClose();
                  }}
                  className="min-h-11 rounded-xl bg-violet-600 px-3 text-sm font-black text-white"
                >
                  {my ? 'နှစ်ခုလုံး သိမ်းမည်' : 'Keep both notes'}
                </button>
                <button
                  type="button"
                  onClick={() => handleSave(true)}
                  className="min-h-11 rounded-xl bg-white px-3 text-sm font-black text-slate-800 ring-1 ring-slate-200"
                >
                  {my ? 'ကျွန်တော့်ရေးထားတာနဲ့ အစားထိုးမည်' : 'Replace with mine'}
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="min-h-11 rounded-xl px-3 text-sm font-black text-slate-500"
                >
                  {my ? 'ကျွန်တော့်ရေးထားတာ ပယ်မည်' : 'Discard mine'}
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 border-t border-slate-100 px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-3 sm:pb-3">
          {entry && (
            <button
              type="button"
              aria-label={my ? 'ဖျက်မည်' : 'Delete'}
              title={my ? 'ဖျက်မည်' : 'Delete'}
              onClick={() => onDeleteRequest(entry)}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-700"
            >
              <Trash2 className="h-4.5 w-4.5" />
            </button>
          )}
          <button
            type="button"
            onClick={requestClose}
            className="min-h-11 flex-1 rounded-xl bg-slate-100 px-3 text-sm font-black text-slate-700"
          >
            {my ? 'မရေးတော့ပါ' : 'Cancel'}
          </button>
          <button
            type="button"
            onClick={() => handleSave()}
            disabled={!canSave}
            className="min-h-11 flex-1 rounded-xl bg-violet-600 px-3 text-sm font-black text-white disabled:opacity-40"
            data-journal-save="true"
          >
            {my ? 'သိမ်းမည်' : 'Save'}
          </button>
        </div>
      </div>
    </div>
  );
};
