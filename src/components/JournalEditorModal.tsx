import React, { useEffect, useRef, useState } from 'react';
import { Lock, Trash2, X } from 'lucide-react';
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
  JOURNAL_MOODS,
  JOURNAL_TEMPLATES,
  completeJournalTag,
  composeJournalText,
  journalBodyText,
  journalColorOf,
  journalMoodOf,
  journalPartialTag,
  journalPlaceOf,
  journalTagSuggestions,
  journalWordCount,
  toggleColorInText,
  toggleMoodInText,
} from '../utils/journalInsights';
import { JournalRichText } from './JournalRichText';
import { textOf } from '../utils/i18nText';

// [v7.7.0] Daily Notes editor. Plain text only — rendered with
// white-space: pre-wrap everywhere, never as HTML. Explicit Save;
// closing with unsaved changes asks first. New strings use
// lang ternaries (th/zh fall back to EN), no new pick pairs.

interface JournalEditorModalProps {
  isOpen: boolean;
  lang: Lang;
  isGuest: boolean;
  initialDate: string;
  entry: JournalEntry | null;
  // [v7.7.12] Writing-prompt text prefilled for a new note.
  initialText?: string;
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

export const JournalEditorModal: React.FC<JournalEditorModalProps> = ({
  isOpen,
  lang,
  isGuest,
  initialDate,
  entry,
  initialText,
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
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const openedForRef = useRef<string>('');

  useEffect(() => {
    if (!isOpen) return;
    const key = entry ? `edit:${entry.id}` : `new:${initialDate}`;
    if (openedForRef.current === key) return;
    openedForRef.current = key;
    setDate(entry ? entry.date : initialDate);
    setText(entry ? journalBodyText(entry) : initialText || '');
    setPlace(entry ? journalPlaceOf(entry) || '' : '');
    setBaseRevision(entry ? entry.revision : 0);
    setConflict(null);
    setShowTooLong(false);
  }, [isOpen, entry, initialDate]);

  useEffect(() => {
    if (!isOpen) openedForRef.current = '';
  }, [isOpen]);

  if (!isOpen) return null;

  const composedText = composeJournalText(place, text);
  const dirty = entry
    ? date !== entry.date || composedText !== entry.text
    : text.trim().length > 0 || place.trim().length > 0;
  const tooLong = composedText.length > JOURNAL_MAX_TEXT_LENGTH;
  const canSave = isValidJournalDate(date) && text.trim().length > 0 && !tooLong;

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
      ? my
        ? 'စက်ထဲမှာ သိမ်းပြီး'
        : 'Saved on this device'
      : syncState === 'syncing'
        ? my
          ? 'Cloud သို့ ပို့နေသည်…'
          : 'Syncing…'
        : syncState === 'failed'
          ? my
            ? 'Cloud သို့ မပို့နိုင်သေးပါ — စက်ထဲမှာ သိမ်းထားပါသည်'
            : 'Not synced yet — saved on this device'
          : entry
            ? my
              ? '✓ သိမ်းပြီး'
              : '✓ Saved'
            : '';

  return (
    <div
      className="fixed inset-0 z-[120] flex items-end justify-center bg-slate-950/50 p-0 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={my ? 'နေ့စဉ်မှတ်စု' : 'Daily Notes'}
      data-journal-editor="true"
    >
      <div className="flex max-h-[92dvh] w-full max-w-xl flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl">
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-4 py-3">
          <h2 className="text-base font-black text-slate-900">
            {entry
              ? my
                ? 'မှတ်စု ပြင်မည်'
                : 'Edit note'
              : my
                ? 'မှတ်စု အသစ်'
                : 'New note'}
          </h2>
          <button
            type="button"
            onClick={requestClose}
            aria-label={my ? 'ပိတ်မည်' : 'Close'}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-3">
          <p className="mb-3 flex items-start gap-1.5 text-xs font-semibold text-violet-700">
            <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>
              {my
                ? 'ကိုယ်တစ်ယောက်တည်းသာ မြင်ရပါသည်။ မျှဝေထားသော ပိုက်ဆံအိတ် အဖွဲ့ဝင်များ မမြင်ရပါ။'
                : 'Only you can see this. Shared-wallet members cannot.'}
            </span>
          </p>

          <label className="mb-1 block text-xs font-bold text-slate-500">
            {my ? 'ရက်စွဲ' : 'Date'}
          </label>
          <input
            type="date"
            value={date}
            onChange={(event) => setDate(event.target.value)}
            className="mb-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-semibold text-slate-800 outline-none focus:border-violet-400"
          />
          <p className="mb-3 text-xs font-semibold text-slate-500">
            {formatJournalDateLabel(date, lang)}
          </p>

          {/* [v7.7.11] Mood picker: stored as a reserved #mood-*
              tag inside the text itself — no schema change. Tap
              the chosen mood again to clear it. */}
          <div className="mb-2" data-journal-mood-picker="true">
            <span className="mb-1 block text-xs font-bold text-slate-500">
              {textOf({ my: 'စိတ်အခြေအနေ', en: 'Mood' }, lang)}
            </span>
            <div className="flex flex-wrap gap-1.5">
              {JOURNAL_MOODS.map((mood) => {
                const active = journalMoodOf({ text }) === mood.id;
                return (
                  <button
                    key={mood.id}
                    type="button"
                    aria-pressed={active}
                    data-journal-mood-option={mood.id}
                    onClick={() => setText(toggleMoodInText(text, active ? null : mood.id))}
                    className={`min-h-11 rounded-full px-3 text-xs font-black ${
                      active
                        ? 'bg-amber-500 text-white'
                        : 'bg-amber-50 text-amber-800 ring-1 ring-amber-100'
                    }`}
                  >
                    {textOf({ my: mood.my, en: mood.en }, lang)}
                  </button>
                );
              })}
            </div>
            <p className="mt-1 text-[11px] font-semibold text-slate-400">
              {textOf(
                {
                  my: '#အမှတ်အသား ရေးထည့်လျှင် နောက်ပိုင်း အမျိုးအစားအလိုက် ပြန်ရှာနိုင်သည် — ဥပမာ #မိသားစု',
                  en: 'Add #tags in your note to find it by topic later — for example #family',
                },
                lang,
              )}
            </p>
          </div>

          <div className="mb-2" data-journal-color-picker="true">
            <span className="mb-1 block text-xs font-bold text-slate-500">{my ? 'အရောင်' : 'Colour'}</span>
            <div className="flex flex-wrap gap-1.5">
              {JOURNAL_COLORS.map((color) => {
                const active = journalColorOf({ text })?.id === color.id;
                return (
                  <button key={color.id} type="button" aria-pressed={active} data-journal-color-option={color.id}
                    onClick={() => setText(toggleColorInText(text, active ? null : color.id))}
                    className={`flex min-h-11 items-center gap-1.5 rounded-full px-3 text-xs font-black ring-1 ${active ? 'bg-violet-600 text-white ring-violet-600' : `${color.chip} ring-slate-200`}`}>
                    <span className="h-3.5 w-3.5 rounded-full ring-1 ring-white" style={{ background: color.dot }} />
                    {my ? color.my : color.en}
                  </button>
                );
              })}
            </div>
          </div>

          {!entry && (
            <div className="mb-2" data-journal-editor-templates="true">
              <span className="mb-1 block text-xs font-bold text-slate-500">{my ? 'ပုံစံ' : 'Template'}</span>
              <div className="flex flex-wrap gap-1.5">
                {JOURNAL_TEMPLATES.map((tpl) => (
                  <button key={tpl.id} type="button" data-journal-editor-template={tpl.id}
                    onClick={() => setText((prev) => (prev.trim() ? `${prev.trimEnd()}\n\n${my ? tpl.bodyMy : tpl.bodyEn}` : (my ? tpl.bodyMy : tpl.bodyEn)))}
                    className="min-h-11 rounded-full bg-violet-50 px-3 text-xs font-black text-violet-700 ring-1 ring-violet-100">
                    {my ? tpl.my : tpl.en}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="mb-1.5 flex flex-wrap gap-1.5" data-journal-format-toolbar="true">
            {([
              { id: 'bold', label: my ? 'စာလုံးထူ' : 'Bold', wrap: (sel: string) => `**${sel || (my ? 'စာသား' : 'text')}**` },
              { id: 'italic', label: my ? 'စာလုံးစောင်း' : 'Italic', wrap: (sel: string) => `*${sel || (my ? 'စာသား' : 'text')}*` },
              { id: 'heading', label: my ? 'ခေါင်းစဉ်' : 'Heading', wrap: (sel: string) => `# ${sel || (my ? 'ခေါင်းစဉ်' : 'Heading')}` },
              { id: 'list', label: my ? 'စာရင်း' : 'List', wrap: (sel: string) => `- ${sel || (my ? 'အချက်' : 'item')}` },
            ]).map((tool) => (
              <button key={tool.id} type="button" data-journal-format={tool.id}
                onClick={() => {
                  const ta = textareaRef.current;
                  const start = ta?.selectionStart ?? text.length;
                  const end = ta?.selectionEnd ?? text.length;
                  setText(text.slice(0, start) + tool.wrap(text.slice(start, end)) + text.slice(end));
                }}
                className="min-h-11 rounded-full bg-slate-100 px-3.5 text-xs font-black text-slate-700">
                {tool.label}
              </button>
            ))}
            <button type="button" data-journal-preview-toggle="true" aria-pressed={showPreview}
              onClick={() => setShowPreview(!showPreview)}
              className={`min-h-11 rounded-full px-3.5 text-xs font-black ${showPreview ? 'bg-violet-600 text-white' : 'bg-violet-50 text-violet-700'}`}>
              {my ? 'အစမ်းကြည့်မည်' : 'Preview'}
            </button>
          </div>

          <label className="mb-2 block">
            <span className="mb-1 block text-xs font-bold text-slate-500">
              {textOf({ my: 'နေရာ (ရွေးချယ်နိုင်)', en: 'Place (optional)' }, lang)}
            </span>
            <input
              type="text"
              value={place}
              onChange={(event) => setPlace(event.target.value)}
              placeholder={my ? 'ဥပမာ — တောင်ကြီး၊ အိမ်' : 'e.g. Taunggyi, Home'}
              className="min-h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-semibold text-slate-800 outline-none focus:border-violet-400"
              data-journal-place-input="true"
            />
          </label>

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
            className="w-full resize-y rounded-2xl border border-slate-200 bg-slate-50 px-3 py-3 text-[15px] leading-relaxed text-slate-900 outline-none focus:border-violet-400"
            data-journal-textarea="true"
          />
          {(() => {
            const partial = journalPartialTag(text);
            if (partial === null) return null;
            const suggestions = journalTagSuggestions(allEntries, partial);
            if (suggestions.length === 0) return null;
            return (
              <div className="mt-1.5 flex flex-wrap gap-1.5" data-journal-tag-autocomplete="true">
                {suggestions.map((tag) => (
                  <button key={tag} type="button" data-journal-tag-suggestion={tag}
                    onClick={() => setText(completeJournalTag(text, tag))}
                    className="min-h-11 rounded-full bg-violet-600 px-3.5 text-xs font-black text-white">
                    #{tag}
                  </button>
                ))}
              </div>
            );
          })()}
          {showPreview && (
            <div className="mt-2 rounded-2xl bg-violet-50 px-3 py-2.5 ring-1 ring-violet-100" data-journal-preview="true">
              <JournalRichText entry={{ text }} className="text-[15px] leading-relaxed text-slate-800" />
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

        <div className="flex items-center gap-2 border-t border-slate-100 px-4 py-3">
          {entry && (
            <button
              type="button"
              onClick={() => onDeleteRequest(entry)}
              className="flex min-h-11 items-center gap-1.5 rounded-xl bg-rose-50 px-3 text-sm font-black text-rose-700"
            >
              <Trash2 className="h-4 w-4" />
              {my ? 'ဖျက်မည်' : 'Delete'}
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
