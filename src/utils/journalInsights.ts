import type { JournalEntry } from '../types';
import { searchJournalEntries, sortJournalEntriesLatest } from './journal';

// [v7.7.11] Daily Notes, fuller iOS-Journal-like features WITHOUT a
// schema change: mood and tags live inside the entry text itself
// (reserved #mood-* tags and ordinary #tags), so the exact-key
// Firestore shape, backup format, tombstones and conflict
// keep-both behaviour are all untouched. Streak and On-This-Day
// are derived from entry dates only. No photo/scan, no LLM.

export type JournalMood = 'great' | 'good' | 'okay' | 'low' | 'bad';

// [v7.7.38] Mood is a 5-step slider on a colour gradient (user:
// အရမ်းကောင်း blue -> ကောင်း green -> ... -> အရမ်းဆိုး red). The
// stored marker is unchanged (#mood-great/good/okay/low/bad), so
// every existing entry, filter and stat reads exactly as before;
// only the picker shape and the lowest label (ခက်ခဲ -> အရမ်းဆိုး,
// the user's own word) changed.
export const JOURNAL_MOODS: { id: JournalMood; my: string; en: string; color: string }[] = [
  { id: 'great', my: 'အရမ်းကောင်း', en: 'Great', color: '#2563eb' },
  { id: 'good', my: 'ကောင်း', en: 'Good', color: '#16a34a' },
  { id: 'okay', my: 'ပုံမှန်', en: 'Okay', color: '#eab308' },
  { id: 'low', my: 'စိတ်မကောင်း', en: 'Low', color: '#f97316' },
  { id: 'bad', my: 'အရမ်းဆိုး', en: 'Very bad', color: '#dc2626' },
];
export const JOURNAL_MOOD_GRADIENT =
  'linear-gradient(to right, #2563eb 0%, #16a34a 25%, #eab308 50%, #f97316 75%, #dc2626 100%)';

const MOOD_TAG_PREFIX = 'mood-';

function isJournalMood(value: string): value is JournalMood {
  return JOURNAL_MOODS.some((mood) => mood.id === value);
}

/** Every #tag in the text, lower-cased, de-duplicated, in order. */
export function parseJournalTags(text: string): string[] {
  const tags: string[] = [];
  const seen = new Set<string>();
  for (const match of text.matchAll(/#([\p{L}\p{M}\p{N}_-]+)/gu)) {
    const tag = match[1].toLowerCase();
    if (seen.has(tag)) continue;
    seen.add(tag);
    tags.push(tag);
  }
  return tags;
}

/** The entry's mood from its first reserved #mood-* tag, if any. */
export function journalMoodOf(entry: Pick<JournalEntry, 'text'>): JournalMood | null {
  for (const tag of parseJournalTags(entry.text)) {
    if (tag.startsWith(MOOD_TAG_PREFIX)) {
      const mood = tag.slice(MOOD_TAG_PREFIX.length);
      if (isJournalMood(mood)) return mood;
    }
  }
  return null;
}

/** Ordinary tags only (reserved mood tags are shown as mood). */
export function journalTagsOf(entry: Pick<JournalEntry, 'text'>): string[] {
  return parseJournalTags(entry.text).filter(
    (tag) =>
      tag !== 'fav' &&
      !/^color-(violet|rose|amber|emerald|sky|slate)$/.test(tag) &&
      !/^section-(daily|work|health|family|thoughts|gratitude|travel|money)$/.test(tag) &&
      tag !== 'plan' && tag !== 'plan-done' && !tag.startsWith('plan-x-') &&
      !(tag.startsWith(MOOD_TAG_PREFIX) && isJournalMood(tag.slice(MOOD_TAG_PREFIX.length))),
  );
}

/** Reserved markers are never user tags (#section-*, #plan, …). */
export function isReservedJournalTag(tag: string): boolean {
  const t = tag.toLowerCase();
  return t === 'fav' || t === 'plan' || t === 'plan-done' || t.startsWith('plan-x-') ||
    /^color-(violet|rose|amber|emerald|sky|slate)$/.test(t) ||
    /^section-(daily|work|health|family|thoughts|gratitude|travel|money)$/.test(t) ||
    (t.startsWith(MOOD_TAG_PREFIX) && isJournalMood(t.slice(MOOD_TAG_PREFIX.length)));
}

/** Normalise one tag-field entry; null for empty/reserved input. */
export function normalizeJournalTagInput(raw: string): string | null {
  const tag = raw.trim().replace(/^#+/, '').trim().replace(/\s+/g, '-').toLowerCase();
  if (!tag || !/^[\p{L}\p{M}\p{N}_-]+$/u.test(tag)) return null;
  return isReservedJournalTag(tag) ? null : tag;
}

/**
 * [v7.7.33] Split user #tags out of entry text for the editor's
 * separate hashtag field: tags come back as chips and the text
 * keeps everything else (reserved #mood-/#color-/#section-/#plan
 * markers stay in the text). Saving writes the chips back as one
 * tag line, so a save/reopen round-trip never duplicates a tag.
 */
export function extractJournalUserTags(text: string): { tags: string[]; text: string } {
  const tags = journalTagsOf({ text });
  if (tags.length === 0) return { tags, text };
  const wanted = new Set(tags);
  const stripped = text
    .replace(/#([\p{L}\p{M}\p{N}_-]+)/gu, (whole, name: string) =>
      wanted.has(name.toLowerCase()) ? '' : whole)
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
  return { tags, text: stripped };
}

/** Write the tag-field chips back as one trailing #tag line. */
export function setJournalUserTagsInText(text: string, tags: string[]): string {
  const clean: string[] = [];
  for (const raw of tags) {
    const tag = normalizeJournalTagInput(raw);
    if (tag && !clean.includes(tag)) clean.push(tag);
  }
  const body = extractJournalUserTags(text).text;
  if (clean.length === 0) return body;
  const line = clean.map((t) => `#${t}`).join(' ');
  return body ? `${body}\n\n${line}` : line;
}

/**
 * Set or clear the mood inside the draft text: any existing
 * reserved #mood-* tag is removed, then the chosen one is
 * appended. Passing null clears the mood. The rest of the text
 * is preserved exactly apart from the removed tag token.
 */
export function toggleMoodInText(text: string, mood: JournalMood | null): string {
  const withoutMood = text
    .replace(/#mood-(great|good|okay|low|bad)\b/giu, '')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trimEnd();
  if (!mood) return withoutMood;
  const tag = `#${MOOD_TAG_PREFIX}${mood}`;
  return withoutMood.trim() ? `${withoutMood} ${tag}` : tag;
}

/** All ordinary tags across entries, most-used first. */
export function journalTagCounts(
  entries: JournalEntry[],
): { tag: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const entry of entries) {
    for (const tag of journalTagsOf(entry)) {
      counts.set(tag, (counts.get(tag) || 0) + 1);
    }
  }
  return [...counts.entries()]
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag));
}

function shiftDate(dateStr: string, days: number): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const date = new Date(Date.UTC(y, m - 1, d + days));
  const yy = date.getUTCFullYear();
  const mm = String(date.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(date.getUTCDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

/**
 * Consecutive days with at least one entry, ending today — or
 * yesterday when today has no entry yet (the streak is still
 * alive until the day ends). Calm counting only; no reminders.
 */
export function journalStreak(entries: JournalEntry[], todayStr: string): number {
  const days = new Set(entries.map((entry) => entry.date));
  let cursor = days.has(todayStr) ? todayStr : shiftDate(todayStr, -1);
  if (!days.has(cursor)) return 0;
  let streak = 0;
  while (days.has(cursor)) {
    streak += 1;
    cursor = shiftDate(cursor, -1);
  }
  return streak;
}

/** Entries from the same month-day in earlier years, latest first. */
export function journalOnThisDay(
  entries: JournalEntry[],
  dateStr: string,
): JournalEntry[] {
  const monthDay = dateStr.slice(5);
  const year = dateStr.slice(0, 4);
  return sortJournalEntriesLatest(
    entries.filter(
      (entry) => entry.date.slice(5) === monthDay && entry.date.slice(0, 4) < year,
    ),
  );
}

// [v7.7.12] Fuller iOS-Journal-like features, still WITHOUT a
// schema change: bookmark and place live inside the entry text
// (reserved #fav tag; a reserved first line "📍 <place>"), prompts
// are a static rotating list, and calendar/stats/export are
// derived from loaded entries. Photos/media are NOT included:
// the app has no upload/storage path for journal media, and
// inventing one would break the owner-only shape. Location is a
// place name the user types — no GPS, no reverse geocoding.

const FAV_TAG = 'fav';

/** Bookmarked entries carry the reserved #fav tag. */
export function journalIsBookmarked(entry: Pick<JournalEntry, 'text'>): boolean {
  return parseJournalTags(entry.text).includes(FAV_TAG);
}

/** Toggle the reserved #fav tag inside the text (mood-style). */
export function toggleBookmarkInText(text: string): string {
  if (parseJournalTags(text).includes(FAV_TAG)) {
    return text
      .replace(/#fav\b/giu, '')
      .replace(/[ \t]{2,}/g, ' ')
      .replace(/\n{3,}/g, '\n\n')
      .trimEnd();
  }
  const trimmed = text.trimEnd();
  return trimmed ? `${trimmed} #${FAV_TAG}` : `#${FAV_TAG}`;
}

const PLACE_LINE_PREFIX = '📍 ';

/** The place from the reserved first line, if present. */
export function journalPlaceOf(entry: Pick<JournalEntry, 'text'>): string | null {
  const firstLine = entry.text.split('\n', 1)[0] || '';
  if (!firstLine.startsWith(PLACE_LINE_PREFIX)) return null;
  const place = firstLine.slice(PLACE_LINE_PREFIX.length).trim();
  return place || null;
}

/** Entry text without the reserved place line (for display). */
export function journalBodyText(entry: Pick<JournalEntry, 'text'>): string {
  if (!journalPlaceOf(entry)) return entry.text;
  const nl = entry.text.indexOf('\n');
  return nl === -1 ? '' : entry.text.slice(nl + 1).replace(/^\n+/, '');
}

/** Compose stored text from a place name + body (editor save). */
export function composeJournalText(place: string, body: string): string {
  const cleanPlace = place.trim().replace(/\s*\n\s*/g, ' ');
  const cleanBody = body.replace(/^\n+/, '');
  if (!cleanPlace) return cleanBody;
  return cleanBody ? `${PLACE_LINE_PREFIX}${cleanPlace}\n${cleanBody}` : `${PLACE_LINE_PREFIX}${cleanPlace}`;
}

/** Rough word count for the editor/entry meta (derived). */
export function journalWordCount(text: string): number {
  const body = journalBodyText({ text }).trim();
  if (!body) return 0;
  return body.split(/\s+/u).filter(Boolean).length;
}

export interface JournalPrompt {
  my: string;
  en: string;
}

/** Static writing prompts (iOS Journal "suggestions", derived). */
export const JOURNAL_PROMPTS: JournalPrompt[] = [
  { my: 'ဒီနေ့ ကျေးဇူးတင်စရာ တစ်ခု ဘာလဲ?', en: 'What is one thing you are grateful for today?' },
  { my: 'ဒီနေ့ ဘယ်သူနဲ့ တွေ့ခဲ့ပြီး ဘာပြောဖြစ်ခဲ့လဲ?', en: 'Who did you meet today, and what did you talk about?' },
  { my: 'ဒီနေ့ သင်ယူလိုက်ရတာ တစ်ခုခု ရှိလား?', en: 'Did you learn something new today?' },
  { my: 'ဒီနေ့ စိတ်အခြေအနေ ဘယ်လိုရှိခဲ့ပြီး ဘာကြောင့်လဲ?', en: 'How did you feel today, and why?' },
  { my: 'ဒီနေ့ အမှတ်ရစရာ အဖြစ်အပျက် ဘာလဲ?', en: 'What moment from today do you want to remember?' },
  { my: 'မနက်ဖြန် အရေးကြီးဆုံး လုပ်စရာ ဘာလဲ?', en: 'What is the most important thing to do tomorrow?' },
  { my: 'ဒီနေ့ ကိုယ့်ကိုယ်ကို ဂုဏ်ယူစရာ ဘာလုပ်ခဲ့လဲ?', en: 'What did you do today that you are proud of?' },
  { my: 'ဒီနေ့ ငွေသုံးတာ/စုတာမှာ သတိထားမိတာ ရှိလား?', en: 'Anything you noticed about spending or saving today?' },
  { my: 'ဒီနေ့ ဘယ်နေရာတွေ ရောက်ခဲ့လဲ?', en: 'Which places did you go to today?' },
  { my: 'ဒီနေ့ ရယ်စရာ/ပျော်စရာ ဘာဖြစ်ခဲ့လဲ?', en: 'What made you smile or laugh today?' },
  { my: 'ဒီနေ့ ခက်ခဲတာ ဘာရှိခဲ့ပြီး ဘယ်လို ကျော်ဖြတ်ခဲ့လဲ?', en: 'What was hard today, and how did you get through it?' },
  { my: 'တစ်နှစ်ကြာရင် ဒီနေ့ကို ဘယ်လို ပြန်သတိရချင်လဲ?', en: 'How do you want to remember today in one year?' },
  { my: 'ဒီနေ့ မိသားစု/မိတ်ဆွေအတွက် ဘာလုပ်ပေးခဲ့လဲ?', en: 'What did you do for family or a friend today?' },
  { my: 'ဒီနေ့ ကျန်းမာရေး/အနားယူမှု ဘယ်လိုရှိခဲ့လဲ?', en: 'How were your health and rest today?' },
];

/** The day's prompt: rotates deterministically by date. */
export function journalPromptForDate(dateStr: string): JournalPrompt {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dayNumber = Math.floor(Date.UTC(y, m - 1, d) / 86400000);
  const idx = ((dayNumber % JOURNAL_PROMPTS.length) + JOURNAL_PROMPTS.length) % JOURNAL_PROMPTS.length;
  return JOURNAL_PROMPTS[idx];
}

export interface JournalStats {
  totalEntries: number;
  daysWritten: number;
  thisMonthEntries: number;
  bookmarked: number;
}

/** Header stats derived from loaded entries only. */
export function journalStats(entries: JournalEntry[], todayStr: string): JournalStats {
  const monthPrefix = todayStr.slice(0, 7);
  return {
    totalEntries: entries.length,
    daysWritten: new Set(entries.map((e) => e.date)).size,
    thisMonthEntries: entries.filter((e) => e.date.startsWith(monthPrefix)).length,
    bookmarked: entries.filter((e) => journalIsBookmarked(e)).length,
  };
}

export interface JournalCalendarDay {
  date: string;
  dayNum: number;
  count: number;
  bookmarked: boolean;
  colors?: string[];
}

/**
 * Month grid for the journal calendar view: Sunday-start weeks,
 * nulls for blanks. Counts come from loaded entries only.
 */
export function journalCalendarMonth(
  entries: JournalEntry[],
  year: number,
  monthIndex: number,
): (JournalCalendarDay | null)[] {
  const counts = new Map<string, { count: number; bookmarked: boolean; colors: string[] }>();
  for (const entry of entries) {
    const cur = counts.get(entry.date) || { count: 0, bookmarked: false, colors: [] };
    cur.count += 1;
    if (journalIsBookmarked(entry)) cur.bookmarked = true;
    const col = journalColorOf(entry);
    if (col && !cur.colors.includes(col.dot)) cur.colors.push(col.dot);
    counts.set(entry.date, cur);
  }
  const firstWeekday = new Date(Date.UTC(year, monthIndex, 1)).getUTCDay();
  const daysInMonth = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
  const cells: (JournalCalendarDay | null)[] = [];
  for (let i = 0; i < firstWeekday; i += 1) cells.push(null);
  for (let day = 1; day <= daysInMonth; day += 1) {
    const date = `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const found = counts.get(date);
    cells.push({
      date,
      dayNum: day,
      count: found ? found.count : 0,
      bookmarked: found ? found.bookmarked : false,
      colors: found ? found.colors : [],
    });
  }
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

/**
 * Plain-text export of loaded entries (oldest first), built
 * entirely on-device. Place/mood/tags stay as written.
 */
export function buildJournalExportText(entries: JournalEntry[]): string {
  const sorted = [...entries].sort(
    (a, b) => a.date.localeCompare(b.date) || a.createdAt - b.createdAt,
  );
  const lines: string[] = ['NgweSarYin — Daily Notes export', ''];
  for (const entry of sorted) {
    lines.push(`## ${entry.date}`);
    lines.push(entry.text);
    lines.push('');
  }
  return lines.join('\n');
}

export interface JournalFilter {
  query?: string;
  tag?: string | null;
  mood?: JournalMood | null;
  bookmarkedOnly?: boolean;
  date?: string | null;
  color?: JournalColorId | null;
  section?: JournalSectionId | null;
}

/** Search text/date, then narrow by tag and/or mood. Latest first. */
export function filterJournalEntries(
  entries: JournalEntry[],
  filter: JournalFilter,
): JournalEntry[] {
  let visible = searchJournalEntries(entries, filter.query || '');
  if (filter.tag) {
    const wanted = filter.tag.toLowerCase();
    visible = visible.filter((entry) => journalTagsOf(entry).includes(wanted));
  }
  if (filter.mood) {
    visible = visible.filter((entry) => journalMoodOf(entry) === filter.mood);
  }
  if (filter.bookmarkedOnly) {
    visible = visible.filter((entry) => journalIsBookmarked(entry));
  }
  if (filter.date) {
    visible = visible.filter((entry) => entry.date === filter.date);
  }
  if (filter.color) {
    visible = visible.filter((entry) => journalColorOf(entry)?.id === filter.color);
  }
  if (filter.section) {
    // [v7.7.38] An entry can carry several topics; it belongs to
    // every topic it carries, not only its first marker.
    visible = visible.filter((entry) => journalTopicsOf(entry).includes(filter.section!));
  }
  return visible;
}

// [v7.7.13] Journal-complete: colours, templates, tag management,
// markdown-lite, richer stats/export — still schema-safe. Colour
// lives in the text as a reserved #color-<id> tag (like mood/fav),
// so Firestore exact-key shape, tombstones, backup and conflict
// keep-both are untouched. No photo/OCR, no GPS, no push.

export type JournalColorId = 'violet' | 'rose' | 'amber' | 'emerald' | 'sky' | 'slate';
export interface JournalColor { id: JournalColorId; my: string; en: string; dot: string; card: string; chip: string; }
export const JOURNAL_COLORS: JournalColor[] = [
  { id: 'violet', my: 'ခရမ်း', en: 'Violet', dot: '#7c3aed', card: 'bg-violet-50 ring-violet-200', chip: 'bg-violet-100 text-violet-800' },
  { id: 'rose', my: 'နှင်းဆီ', en: 'Rose', dot: '#e11d48', card: 'bg-rose-50 ring-rose-200', chip: 'bg-rose-100 text-rose-800' },
  { id: 'amber', my: 'ပယင်း', en: 'Amber', dot: '#d97706', card: 'bg-amber-50 ring-amber-200', chip: 'bg-amber-100 text-amber-800' },
  { id: 'emerald', my: 'မြ', en: 'Emerald', dot: '#059669', card: 'bg-emerald-50 ring-emerald-200', chip: 'bg-emerald-100 text-emerald-800' },
  { id: 'sky', my: 'ကောင်းကင်', en: 'Sky', dot: '#0284c7', card: 'bg-sky-50 ring-sky-200', chip: 'bg-sky-100 text-sky-800' },
  { id: 'slate', my: 'မီးခိုး', en: 'Slate', dot: '#475569', card: 'bg-slate-50 ring-slate-200', chip: 'bg-slate-200 text-slate-800' },
];
const COLOR_TAG_PREFIX = 'color-';
export function journalColorOf(entry: Pick<JournalEntry, 'text'>): JournalColor | null {
  for (const tag of parseJournalTags(entry.text)) {
    if (tag.startsWith(COLOR_TAG_PREFIX)) {
      const found = JOURNAL_COLORS.find((c) => c.id === tag.slice(COLOR_TAG_PREFIX.length));
      if (found) return found;
    }
  }
  return null;
}
export function toggleColorInText(text: string, color: JournalColorId | null): string {
  const without = text.replace(/#color-(violet|rose|amber|emerald|sky|slate)\b/giu, '')
    .replace(/[ \t]{2,}/g, ' ').replace(/\n{3,}/g, '\n\n').trimEnd();
  if (!color) return without;
  const tag = `#${COLOR_TAG_PREFIX}${color}`;
  return without.trim() ? `${without} ${tag}` : tag;
}

/** Strip reserved tokens (#mood-*, #fav, #color-*, #section-*) for display/export body. */
export function journalDisplayText(entry: Pick<JournalEntry, 'text'>): string {
  return stripPlanMetaToken(journalBodyText(entry))
    .replace(/#(mood-(great|good|okay|low|bad)|color-(violet|rose|amber|emerald|sky|slate)|section-(daily|work|health|family|thoughts|gratitude|travel|money)|plan-done|plan|fav)\b/giu, '')
    .replace(/[ \t]{2,}/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
}

// [v7.7.23] Fixed journal sections (အကန့်ခွဲ): a small topic set the
// entry belongs to. Stored as a reserved #section-<id> tag in the
// text — the same schema-safe pattern as mood/colour/bookmark —
// because Firestore rules enforce the EXACT entry key set
// (firestore.rules journalEntries hasOnly id/userId/date/text/
// createdAt/updatedAt/revision): a new stored field would be denied
// by the live rules until a separate rules deploy, breaking sync.
// The default section (daily) writes NO marker, so every existing
// entry is already in the default section with zero migration, and
// older app versions simply show the marker as an ordinary tag
// (never a schema break, never a denied write).
// [v7.7.38] အကန့် (sections) and ပုံစံ (templates) were near-
// duplicates (user: "ခပ်ဆင်ဆင်ပဲကို တခုပဲ ထားပြီး တွဲလိုက်").
// They are now ONE topic list: every topic has its own boxes
// (the old template fields; family/thoughts gained fields, and
// travel/money joined the topic tabs). An entry can carry
// several topics at once; each topic is stored as its box group
// in the text, with the first topic also written as the legacy
// #section-<id> marker so older versions and export keep a
// section. Existing #section-* entries and template entries
// both open as the same topic boxes — no data migration.
export type JournalSectionId =
  | 'daily' | 'work' | 'health' | 'family'
  | 'thoughts' | 'gratitude' | 'travel' | 'money';
export interface JournalSection { id: JournalSectionId; my: string; en: string; }
export const JOURNAL_SECTIONS: JournalSection[] = [
  { id: 'daily', my: 'နေ့စဉ်', en: 'Daily' },
  { id: 'work', my: 'အလုပ်', en: 'Work' },
  { id: 'health', my: 'ကျန်းမာရေး', en: 'Health' },
  { id: 'family', my: 'မိသားစု', en: 'Family' },
  { id: 'thoughts', my: 'အတွေးအခေါ်', en: 'Thoughts' },
  { id: 'gratitude', my: 'ကျေးဇူးတင်စရာ', en: 'Gratitude' },
  { id: 'travel', my: 'ခရီး', en: 'Travel' },
  { id: 'money', my: 'ငွေကြေး', en: 'Money' },
];
/** The one unified topic list (same objects as the old sections). */
export const JOURNAL_TOPICS = JOURNAL_SECTIONS;
export type JournalTopicId = JournalSectionId;
export const JOURNAL_DEFAULT_SECTION: JournalSectionId = 'daily';
const SECTION_TAG_PREFIX = 'section-';
export function isJournalSectionId(value: string): value is JournalSectionId {
  return JOURNAL_SECTIONS.some((s) => s.id === value);
}
/** The legacy #section-<id> marker in the text, if one is written. */
export function journalSectionMarkerOf(
  entry: Pick<JournalEntry, 'text'>,
): JournalSectionId | null {
  for (const tag of parseJournalTags(entry.text)) {
    if (tag.startsWith(SECTION_TAG_PREFIX)) {
      const id = tag.slice(SECTION_TAG_PREFIX.length);
      if (isJournalSectionId(id)) return id;
    }
  }
  return null;
}
/**
 * [v7.7.38] Every topic an entry carries: its box groups plus
 * its legacy section marker. A plain free-text entry with
 * neither is a daily note, exactly as before the merge.
 */
export function journalTopicsOf(entry: Pick<JournalEntry, 'text'>): JournalSectionId[] {
  const found = new Set<JournalSectionId>();
  const marker = journalSectionMarkerOf(entry);
  if (marker) found.add(marker);
  const parsed = parseJournalTemplateGroups(journalBodyText(entry));
  for (const group of parsed?.groups || []) {
    if (isJournalSectionId(group.templateId)) found.add(group.templateId);
  }
  if (found.size === 0) return [JOURNAL_DEFAULT_SECTION];
  return JOURNAL_SECTIONS.map((s) => s.id).filter((id) => found.has(id));
}
/** The entry's first topic; plain entries stay daily as before. */
export function journalSectionOf(entry: Pick<JournalEntry, 'text'>): JournalSectionId {
  return journalSectionMarkerOf(entry) || journalTopicsOf(entry)[0];
}
/**
 * Set the section inside the draft text: any existing reserved
 * #section-* tag is removed, then the chosen one is appended —
 * except the default section, which writes no marker at all.
 */
export function setSectionInText(text: string, section: JournalSectionId): string {
  const without = text
    .replace(/#section-(daily|work|health|family|thoughts|gratitude|travel|money)\b/giu, '')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trimEnd();
  if (section === JOURNAL_DEFAULT_SECTION) return without;
  const tag = `#${SECTION_TAG_PREFIX}${section}`;
  return without.trim() ? `${without} ${tag}` : tag;
}
/** Entry counts per topic (every topic present, zero-filled).
 *  A multi-topic entry counts under each topic it carries. */
export function journalSectionCounts(
  entries: JournalEntry[],
): { section: JournalSection; count: number }[] {
  return JOURNAL_SECTIONS.map((section) => ({
    section,
    count: entries.filter((e) => journalTopicsOf(e).includes(section.id)).length,
  }));
}

export interface JournalTemplate {
  id: string; my: string; en: string; bodyMy: string; bodyEn: string;
  // [v7.7.31] Each topic is its own box (label + input area)
  // instead of "- label —" dash lines (user order). bodyMy/bodyEn
  // stay for compatibility; boxes compose to readable plain text:
  //   # Heading\n\n## Label\nvalue   (empty boxes omitted)
  // and parse back on reopen. Old dash-template entries parse
  // into the same boxes; free text never matches.
  headingMy: string; headingEn: string;
  fieldsMy: string[]; fieldsEn: string[];
}
export const JOURNAL_TEMPLATES: JournalTemplate[] = [
  { id: 'daily', my: 'နေ့စဉ်', en: 'Daily', headingMy: 'ဒီနေ့', headingEn: 'Today', fieldsMy: ['ဖြစ်ခဲ့တာ', 'ခံစားရတာ', 'သင်ယူလိုက်ရတာ', 'မနက်ဖြန်'], fieldsEn: ['What happened', 'How I felt', 'What I learned', 'Tomorrow'], bodyMy: '# ဒီနေ့\n\n- ဖြစ်ခဲ့တာ — \n- ခံစားရတာ — \n- သင်ယူလိုက်ရတာ — \n- မနက်ဖြန် — ', bodyEn: '# Today\n\n- What happened — \n- How I felt — \n- What I learned — \n- Tomorrow — ' },
  { id: 'work', my: 'အလုပ်', en: 'Work', headingMy: 'အလုပ်', headingEn: 'Work', fieldsMy: ['ပြီးခဲ့တာ', 'ဆုံးဖြတ်ချက်', 'နောက်ထပ် လုပ်စရာ'], fieldsEn: ['Done', 'Decisions', 'Next'], bodyMy: '# အလုပ်\n\n- ပြီးခဲ့တာ — \n- ဆုံးဖြတ်ချက် — \n- နောက်ထပ် လုပ်စရာ — ', bodyEn: '# Work\n\n- Done — \n- Decisions — \n- Next — ' },
  { id: 'health', my: 'ကျန်းမာရေး', en: 'Health', headingMy: 'ကျန်းမာရေး', headingEn: 'Health', fieldsMy: ['အိပ်ချိန်', 'စားသောက်', 'လေ့ကျင့်ခန်း', 'ခံစားရတာ'], fieldsEn: ['Sleep', 'Food', 'Exercise', 'How I feel'], bodyMy: '# ကျန်းမာရေး\n\n- အိပ်ချိန် — \n- စားသောက် — \n- လေ့ကျင့်ခန်း — \n- ခံစားရတာ — ', bodyEn: '# Health\n\n- Sleep — \n- Food — \n- Exercise — \n- How I feel — ' },
  { id: 'family', my: 'မိသားစု', en: 'Family', headingMy: 'မိသားစု', headingEn: 'Family', fieldsMy: ['ဖြစ်ခဲ့တာ', 'အတူလုပ်ခဲ့တာ', 'သတိထားမိတာ'], fieldsEn: ['What happened', 'Together', 'Noticed'], bodyMy: '# မိသားစု\n\n- ဖြစ်ခဲ့တာ — \n- အတူလုပ်ခဲ့တာ — \n- သတိထားမိတာ — ', bodyEn: '# Family\n\n- What happened — \n- Together — \n- Noticed — ' },
  { id: 'thoughts', my: 'အတွေးအခေါ်', en: 'Thoughts', headingMy: 'အတွေးအခေါ်', headingEn: 'Thoughts', fieldsMy: ['အတွေး', 'ဘာကြောင့်', 'နောက်တစ်ဆင့်'], fieldsEn: ['Thought', 'Why', 'Next step'], bodyMy: '# အတွေးအခေါ်\n\n- အတွေး — \n- ဘာကြောင့် — \n- နောက်တစ်ဆင့် — ', bodyEn: '# Thoughts\n\n- Thought — \n- Why — \n- Next step — ' },
  { id: 'gratitude', my: 'ကျေးဇူးတင်စရာ', en: 'Gratitude', headingMy: 'ကျေးဇူးတင်စရာများ', headingEn: 'Grateful for', fieldsMy: ['ကျေးဇူးတင်စရာ ၁', 'ကျေးဇူးတင်စရာ ၂', 'ကျေးဇူးတင်စရာ ၃'], fieldsEn: ['Grateful for 1', 'Grateful for 2', 'Grateful for 3'], bodyMy: '# ကျေးဇူးတင်စရာများ\n\n- \n- \n- ', bodyEn: '# Grateful for\n\n- \n- \n- ' },
  { id: 'travel', my: 'ခရီး', en: 'Travel', headingMy: 'ခရီး', headingEn: 'Trip', fieldsMy: ['ရောက်ခဲ့တဲ့နေရာ', 'စားခဲ့တာ', 'အမှတ်ရစရာ', 'ကုန်ကျစရိတ်'], fieldsEn: ['Places', 'Food', 'Best moment', 'Spent'], bodyMy: '# ခရီး\n\n- ရောက်ခဲ့တဲ့နေရာ — \n- စားခဲ့တာ — \n- အမှတ်ရစရာ — \n- ကုန်ကျစရိတ် — ', bodyEn: '# Trip\n\n- Places — \n- Food — \n- Best moment — \n- Spent — ' },
  { id: 'money', my: 'ငွေကြေး', en: 'Money', headingMy: 'ငွေကြေး', headingEn: 'Money', fieldsMy: ['ဝင်ငွေ/ထွက်ငွေ', 'သတိထားမိတာ', 'နောက်လ ရည်မှန်းချက်'], fieldsEn: ['In / out', 'Noticed', 'Next month goal'], bodyMy: '# ငွေကြေး\n\n- ဝင်ငွေ/ထွက်ငွေ — \n- သတိထားမိတာ — \n- နောက်လ ရည်မှန်းချက် — ', bodyEn: '# Money\n\n- In / out — \n- Noticed — \n- Next month goal — ' },
];

export interface JournalTemplateBoxes {
  templateId: string;
  values: string[];
  // Non-box lines preserved verbatim (mood/colour/section tags).
  extra: string;
}

const RESERVED_TAG_LINE = /^#(mood|color|section)-|^#(fav|plan|plan-done)\b/;

export function composeJournalTemplateBoxes(
  templateId: string,
  values: string[],
  lang: 'my' | 'en',
  extra = '',
): string {
  const tpl = JOURNAL_TEMPLATES.find((t) => t.id === templateId);
  if (!tpl) return values.filter((v) => v.trim()).join('\n\n');
  const labels = lang === 'my' ? tpl.fieldsMy : tpl.fieldsEn;
  const heading = lang === 'my' ? tpl.headingMy : tpl.headingEn;
  const parts = [`# ${heading}`];
  values.forEach((value, i) => {
    if (value.trim()) parts.push(`## ${labels[i]}\n${value.trim()}`);
  });
  if (extra.trim()) parts.push(extra.trim());
  return parts.join('\n\n');
}

/** Parse box-format or old dash-format template text; null for free text. */
export function parseJournalTemplateBoxes(text: string): JournalTemplateBoxes | null {
  // [v7.7.33] Multi-group aware: first group wins for this legacy
  // single-template view; free text rides along in `extra`.
  const grouped = parseJournalTemplateGroups(text);
  if (grouped && grouped.groups.length > 0) {
    const first = grouped.groups[0];
    return {
      templateId: first.templateId,
      values: first.values,
      extra: [grouped.freeText, grouped.extra].filter((x) => x.trim()).join('\n'),
    };
  }
  const lines = text.split('\n');
  const headingIdx = lines.findIndex((l) => l.trim() !== '' && !RESERVED_TAG_LINE.test(l.trim()));
  if (headingIdx < 0) return null;
  const heading = lines[headingIdx].trim().replace(/^#\s*/, '');
  const tpl = JOURNAL_TEMPLATES.find((t) => t.headingMy === heading || t.headingEn === heading);
  if (!tpl) return null;
  const values = tpl.fieldsMy.map(() => '');
  const extraLines: string[] = lines.slice(0, headingIdx).filter((l) => l.trim());
  let matched = 0;
  let current = -1;
  for (const raw of lines.slice(headingIdx + 1)) {
    const line = raw.trimEnd();
    const trimmed = line.trim();
    if (RESERVED_TAG_LINE.test(trimmed)) { extraLines.push(trimmed); current = -1; continue; }
    const boxMatch = /^##\s+(.+)$/.exec(trimmed);
    if (boxMatch) {
      const label = boxMatch[1].trim();
      const idx = tpl.fieldsMy.indexOf(label) >= 0 ? tpl.fieldsMy.indexOf(label) : tpl.fieldsEn.indexOf(label);
      current = idx;
      if (idx >= 0) matched += 1;
      else extraLines.push(line);
      continue;
    }
    const dashMatch = /^-\s+(.*)$/.exec(trimmed);
    if (dashMatch && current < 0) {
      const rest = dashMatch[1];
      const sep = rest.indexOf(' — ');
      const label = sep >= 0 ? rest.slice(0, sep).trim() : '';
      const idx = label
        ? (tpl.fieldsMy.indexOf(label) >= 0 ? tpl.fieldsMy.indexOf(label) : tpl.fieldsEn.indexOf(label))
        : values.findIndex((v, i) => v === '' && i < tpl.fieldsMy.length);
      if (idx >= 0 && (label || tpl.id === 'gratitude')) {
        values[idx] = sep >= 0 ? rest.slice(sep + 3).trim() : rest.trim();
        matched += 1;
        continue;
      }
    }
    if (current >= 0) {
      values[current] = values[current] ? `${values[current]}\n${line}` : line;
    } else if (trimmed) {
      extraLines.push(line);
    }
  }
  values.forEach((v, i) => { values[i] = v.trim(); });
  // A bare heading (fresh template, nothing typed) still opens as boxes.
  const onlyHeading = lines.slice(headingIdx + 1).every((l) => !l.trim() || RESERVED_TAG_LINE.test(l.trim()));
  if (matched === 0 && !onlyHeading) return null;
  return { templateId: tpl.id, values, extra: extraLines.join('\n') };
}

/** [v7.7.33] Combinable templates: one entry can carry several
 * template groups, each its own box section in the same readable
 * plain text (# Trip … # Work …). Adding a template never touches
 * the boxes already written; removing one drops only that group
 * (the editor confirms first when it holds text). Free text typed
 * before any template stays as its own note above the groups,
 * and reserved marker lines (#mood-/#color-/#section-/#plan)
 * stay in `extra`, preserved verbatim. Legacy single-template
 * and old dash-format entries parse as one group; free text with
 * no template heading never matches. */
export interface JournalTemplateGroup {
  templateId: string;
  values: string[];
}
export interface JournalTemplateGroups {
  groups: JournalTemplateGroup[];
  freeText: string;
  extra: string;
}

export function parseJournalTemplateGroups(text: string): JournalTemplateGroups | null {
  const groups: JournalTemplateGroup[] = [];
  const freeLines: string[] = [];
  const extraLines: string[] = [];
  let current: JournalTemplateGroup | null = null;
  let currentTpl: JournalTemplate | null = null;
  let box = -1;
  let matched = 0;
  let stray = 0;
  for (const raw of text.split('\n')) {
    // [v7.7.38] Reserved markers appended inline after the last
    // box value ("Kalaw #section-health", "... #mood-good") are
    // lifted into `extra`, never left inside a box value.
    const line = raw.trimEnd().replace(
      /#(mood-(great|good|okay|low|bad)|color-(violet|rose|amber|emerald|sky|slate)|section-(daily|work|health|family|thoughts|gratitude|travel|money)|plan-done|plan|fav)\b/giu,
      (whole) => { extraLines.push(whole.toLowerCase()); return ''; },
    ).replace(/[ \t]+$/g, '');
    const trimmed = line.trim();
    if (!trimmed && raw.trim()) continue;
    if (RESERVED_TAG_LINE.test(trimmed)) { extraLines.push(trimmed); box = -1; continue; }
    const headingMatch = /^#\s+(.+)$/.exec(trimmed);
    if (headingMatch) {
      const heading = headingMatch[1].trim();
      const tpl = JOURNAL_TEMPLATES.find((t) => t.headingMy === heading || t.headingEn === heading);
      if (tpl) {
        currentTpl = tpl;
        current = { templateId: tpl.id, values: tpl.fieldsMy.map(() => '') };
        groups.push(current);
        box = -1;
        continue;
      }
    }
    if (current && currentTpl) {
      const boxMatch = /^##\s+(.+)$/.exec(trimmed);
      if (boxMatch) {
        const label = boxMatch[1].trim();
        const idx = currentTpl.fieldsMy.indexOf(label) >= 0
          ? currentTpl.fieldsMy.indexOf(label) : currentTpl.fieldsEn.indexOf(label);
        box = idx;
        if (idx >= 0) matched += 1;
        else { extraLines.push(line); stray += 1; }
        continue;
      }
      const dashMatch = /^-\s+(.*)$/.exec(trimmed);
      if (dashMatch && box < 0) {
        const rest = dashMatch[1];
        const sep = rest.indexOf(' — ');
        const label = sep >= 0 ? rest.slice(0, sep).trim() : '';
        const idx = label
          ? (currentTpl.fieldsMy.indexOf(label) >= 0
            ? currentTpl.fieldsMy.indexOf(label) : currentTpl.fieldsEn.indexOf(label))
          : current.values.findIndex((v) => v === '');
        if (idx >= 0 && (label || currentTpl.id === 'gratitude')) {
          current.values[idx] = sep >= 0 ? rest.slice(sep + 3).trim() : rest.trim();
          matched += 1;
          continue;
        }
      }
      if (box >= 0) {
        current.values[box] = current.values[box] ? `${current.values[box]}\n${line}` : line;
        continue;
      }
      if (trimmed) { extraLines.push(line); stray += 1; }
      continue;
    }
    freeLines.push(line);
  }
  if (groups.length === 0) return null;
  // A heading followed only by unmatched prose is free text that
  // happens to start with a template word — never reinterpret it.
  if (matched === 0 && stray > 0) return null;
  for (const g of groups) g.values = g.values.map((v) => v.trim());
  return {
    groups,
    freeText: freeLines.join('\n').trim(),
    extra: extraLines.join('\n'),
  };
}

export function composeJournalTemplateGroups(
  parsed: JournalTemplateGroups,
  lang: 'my' | 'en',
  keepEmptyGroups = false,
): string {
  const parts: string[] = [];
  if (parsed.freeText.trim()) parts.push(parsed.freeText.trim());
  for (const group of parsed.groups) {
    const tpl = JOURNAL_TEMPLATES.find((t) => t.id === group.templateId);
    if (!tpl) continue;
    const hasText = group.values.some((v) => v.trim());
    if (!hasText && !keepEmptyGroups) continue;
    const labels = lang === 'my' ? tpl.fieldsMy : tpl.fieldsEn;
    const heading = lang === 'my' ? tpl.headingMy : tpl.headingEn;
    const section = [`# ${heading}`];
    group.values.forEach((value, i) => {
      if (value.trim()) section.push(`## ${labels[i]}\n${value.trim()}`);
    });
    parts.push(section.join('\n\n'));
  }
  if (parsed.extra.trim()) parts.push(parsed.extra.trim());
  return parts.join('\n\n');
}

export function journalTemplateGroupHasText(
  parsed: JournalTemplateGroups | null,
  templateId: string,
): boolean {
  return !!parsed?.groups.some(
    (g) => g.templateId === templateId && g.values.some((v) => v.trim()),
  );
}

/** Add one template group beside whatever is already written. */
export function addJournalTemplateToText(
  currentText: string,
  templateId: string,
  lang: 'my' | 'en',
): string {
  const tpl = JOURNAL_TEMPLATES.find((t) => t.id === templateId);
  if (!tpl) return currentText;
  const parsed = parseJournalTemplateGroups(currentText);
  if (parsed?.groups.some((g) => g.templateId === templateId)) return currentText;
  const next: JournalTemplateGroups = parsed ?? { groups: [], freeText: '', extra: '' };
  if (!parsed && currentText.trim()) {
    const tagLines: string[] = [];
    const bodyLines: string[] = [];
    for (const line of currentText.split('\n')) {
      if (RESERVED_TAG_LINE.test(line.trim())) tagLines.push(line.trim());
      else bodyLines.push(line);
    }
    next.freeText = bodyLines.join('\n').trim();
    next.extra = tagLines.join('\n');
  }
  next.groups = [...next.groups, { templateId, values: tpl.fieldsMy.map(() => '') }];
  return composeJournalTemplateGroups(next, lang, true);
}

/** Remove only that template group; every other box stays. */
export function removeJournalTemplateFromText(
  currentText: string,
  templateId: string,
  lang: 'my' | 'en',
): string {
  const parsed = parseJournalTemplateGroups(currentText);
  if (!parsed) return currentText;
  parsed.groups = parsed.groups.filter((g) => g.templateId !== templateId);
  return composeJournalTemplateGroups(parsed, lang, true);
}

/** [v7.7.33] Applying a template now ADDS its box section beside
 * the existing writing instead of replacing/collapsing it into
 * the new template's first box. Same-template tap is a no-op. */
export function applyJournalTemplate(
  currentText: string,
  templateId: string,
  lang: 'my' | 'en',
): string {
  return addJournalTemplateToText(currentText, templateId, lang);
}


/** [v7.7.38] Topics already added to this draft (their picker
 *  buttons are gone — user: "ကျန်းမာရေးကို တခါရွေးလိုက်ရင် သူ့
 *  ခလုတ်က ပျောက်သွားမယ်"); removing the box brings it back. */
export function journalSelectedTopics(text: string): JournalSectionId[] {
  const parsed = parseJournalTemplateGroups(text);
  return (parsed?.groups || [])
    .map((g) => g.templateId)
    .filter(isJournalSectionId);
}
export function journalAvailableTopics(text: string): JournalSection[] {
  const selected = new Set(journalSelectedTopics(text));
  return JOURNAL_TOPICS.filter((topic) => !selected.has(topic.id));
}

const RESERVED_TOKEN =
  /#(mood-(great|good|okay|low|bad)|color-(violet|rose|amber|emerald|sky|slate)|section-(daily|work|health|family|thoughts|gratitude|travel|money)|plan-done|plan|fav)\b/giu;

/**
 * [v7.7.38] Editor start text for the unified topic picker.
 * `topic` is the topic the entry already belongs to (legacy
 * #section-* marker on an existing entry, or the tab/topic a
 * new note was started from); null means no topic chosen yet.
 * - Existing entry ('convert'): its free writing moves into
 *   that topic's first box, so a section entry and a template
 *   entry open in exactly the same shape and nothing is lost.
 *   Reserved markers (mood/colour/#plan) are lifted out of the
 *   moved writing into `extra`, never shown inside a box.
 * - New note ('add'): the topic's empty boxes are added beside
 *   any prompt/template text, which stays where it was.
 * A plain entry with no marker and no boxes is untouched.
 */
export function journalEditorStartText(
  bodyText: string,
  topic: JournalSectionId | null,
  lang: 'my' | 'en',
  mode: 'convert' | 'add',
): { text: string; boxesOn: boolean } {
  const parsed = parseJournalTemplateGroups(bodyText);
  if (!topic) return { text: bodyText, boxesOn: parsed !== null };
  if (parsed?.groups.some((g) => g.templateId === topic)) {
    return { text: bodyText, boxesOn: true };
  }
  if (mode === 'add') {
    return { text: addJournalTemplateToText(bodyText, topic, lang), boxesOn: true };
  }
  const tpl = JOURNAL_TEMPLATES.find((x) => x.id === topic)!;
  const markers: string[] = [];
  const stripMarkers = (value: string) =>
    value
      .replace(RESERVED_TOKEN, (whole) => {
        if (!markers.includes(whole.toLowerCase())) markers.push(whole.toLowerCase());
        return '';
      })
      .replace(/[ \t]{2,}/g, ' ')
      .replace(/[ \t]+\n/g, '\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  const free = stripMarkers(parsed ? parsed.freeText : bodyText);
  const values = tpl.fieldsMy.map(() => '');
  values[0] = free;
  const extra = [parsed?.extra || '', markers.join(' ')]
    .filter((x) => x.trim())
    .join('\n');
  const groups = [
    { templateId: topic, values },
    ...(parsed?.groups || []),
  ];
  return {
    text: composeJournalTemplateGroups(
      { groups, freeText: '', extra }, lang, true,
    ),
    boxesOn: true,
  };
}

// [v7.7.38] သုံးသပ်ချက် (insights): rule-based review of the
// owner's own notes, computed on-device from the loaded entries
// only — no LLM, no scores, no verdicts. Counts and calm
// observations only ("this week you wrote on 4 days"), never a
// judgement of the person. Planner items are excluded.
export interface JournalInsights {
  totalEntries: number;
  daysWritten: number;
  topicCounts: { topic: JournalSection; count: number }[];
  moodCounts: { mood: JournalMood; count: number }[];
  /** Last 14 days, oldest first; mood is that day's last mood. */
  moodTrend: { date: string; mood: JournalMood | null; count: number }[];
  topTags: { tag: string; count: number }[];
  topWords: { word: string; count: number }[];
  streak: number;
  longestStreak: number;
  thisWeek: { entries: number; days: number };
  lastWeek: { entries: number; days: number };
  thisMonth: { entries: number; days: number };
}

const INSIGHT_STOP_WORDS = new Set([
  'the', 'and', 'for', 'with', 'was', 'were', 'are', 'have', 'has',
  'had', 'that', 'this', 'from', 'today', 'tomorrow',
  'ဒီနေ့', 'မနက်ဖြန်', 'ဖြစ်ခဲ့တာ', 'ခံစားရတာ',
]);

export function buildJournalInsights(
  allEntries: JournalEntry[],
  todayStr: string,
): JournalInsights {
  const entries = allEntries.filter((e) => !isPlanEntry(e));
  const inRange = (from: string, to: string) =>
    entries.filter((e) => e.date >= from && e.date <= to);
  const summarise = (list: JournalEntry[]) => ({
    entries: list.length,
    days: new Set(list.map((e) => e.date)).size,
  });
  const moodTrend = Array.from({ length: 14 }, (_, i) => {
    const date = shiftDate(todayStr, i - 13);
    const dayEntries = entries
      .filter((e) => e.date === date)
      .sort((a, b) => a.createdAt - b.createdAt);
    let mood: JournalMood | null = null;
    for (const e of dayEntries) mood = journalMoodOf(e) || mood;
    return { date, mood, count: dayEntries.length };
  });
  // Frequent words: whitespace tokens of the display text with
  // template headings/labels and reserved markers removed.
  const labelWords = new Set<string>();
  for (const tpl of JOURNAL_TEMPLATES) {
    for (const label of [tpl.headingMy, tpl.headingEn, ...tpl.fieldsMy, ...tpl.fieldsEn]) {
      for (const w of label.toLowerCase().split(/\s+/)) labelWords.add(w);
    }
  }
  const wordCounts = new Map<string, number>();
  for (const entry of entries) {
    const body = journalDisplayText(entry)
      .replace(/^#+\s+/gm, '')
      .replace(/#[\p{L}\p{M}\p{N}_-]+/gu, ' ');
    for (const raw of body.split(/\s+/)) {
      const word = raw.replace(/^[^\p{L}\p{M}\p{N}]+|[^\p{L}\p{M}\p{N}]+$/gu, '').toLowerCase();
      if (word.length < 2 || /^\d+$/.test(word)) continue;
      if (INSIGHT_STOP_WORDS.has(word) || labelWords.has(word)) continue;
      wordCounts.set(word, (wordCounts.get(word) || 0) + 1);
    }
  }
  return {
    totalEntries: entries.length,
    daysWritten: new Set(entries.map((e) => e.date)).size,
    topicCounts: journalSectionCounts(entries)
      .filter((r) => r.count > 0)
      .sort((a, b) => b.count - a.count)
      .map((r) => ({ topic: r.section, count: r.count })),
    moodCounts: JOURNAL_MOODS.map((m) => ({
      mood: m.id,
      count: entries.filter((e) => journalMoodOf(e) === m.id).length,
    })),
    moodTrend,
    topTags: journalTagCounts(entries).slice(0, 8),
    topWords: [...wordCounts.entries()]
      .map(([word, count]) => ({ word, count }))
      .filter((r) => r.count >= 2)
      .sort((a, b) => b.count - a.count || a.word.localeCompare(b.word))
      .slice(0, 8),
    streak: journalStreak(entries, todayStr),
    longestStreak: journalLongestStreak(entries),
    thisWeek: summarise(inRange(shiftDate(todayStr, -6), todayStr)),
    lastWeek: summarise(inRange(shiftDate(todayStr, -13), shiftDate(todayStr, -7))),
    thisMonth: summarise(entries.filter((e) => e.date.startsWith(todayStr.slice(0, 7)))),
  };
}

/** Hashtag autocomplete: existing tags matching the partial after #. */
export function journalTagSuggestions(entries: JournalEntry[], partial: string, limit = 8): string[] {
  const needle = partial.toLowerCase().replace(/^#/, '');
  return journalTagCounts(entries).map((t) => t.tag)
    .filter((tag) => tag !== needle && tag.startsWith(needle)).slice(0, limit);
}
/** The partial hashtag being typed at the end of text, if any. */
export function journalPartialTag(text: string): string | null {
  const match = /(?:^|\s)#([\p{L}\p{M}\p{N}_-]*)$/u.exec(text);
  return match ? match[1] : null;
}
export function completeJournalTag(text: string, tag: string): string {
  return text.replace(/#([\p{L}\p{M}\p{N}_-]*)$/u, `#${tag} `);
}
/** Rename a tag inside one entry text (whole-tag, case-insensitive). */
export function renameTagInText(text: string, from: string, to: string): string {
  const cleanTo = to.trim().replace(/^#/, '').replace(/\s+/g, '-');
  if (!cleanTo) return text;
  return text.replace(new RegExp(`#${from.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\p{L}\\p{M}\\p{N}_-])`, 'giu'), `#${cleanTo}`);
}
export function deleteTagInText(text: string, tag: string): string {
  return text.replace(new RegExp(`#${tag.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\p{L}\\p{M}\\p{N}_-])`, 'giu'), '')
    .replace(/[ \t]{2,}/g, ' ').replace(/\n{3,}/g, '\n\n').trimEnd();
}

export function journalMoodCounts(entries: JournalEntry[]): { mood: JournalMood; count: number }[] {
  return JOURNAL_MOODS.map((m) => ({ mood: m.id, count: entries.filter((e) => journalMoodOf(e) === m.id).length }))
    .filter((r) => r.count > 0).sort((a, b) => b.count - a.count);
}
export function journalColorCounts(entries: JournalEntry[]): { color: JournalColor; count: number }[] {
  return JOURNAL_COLORS.map((color) => ({ color, count: entries.filter((e) => journalColorOf(e)?.id === color.id).length }))
    .filter((r) => r.count > 0);
}
export function journalTotalWords(entries: JournalEntry[]): number {
  return entries.reduce((sum, e) => sum + journalWordCount(e.text), 0);
}
/** Longest streak ever (derived from dates). */
export function journalLongestStreak(entries: JournalEntry[]): number {
  const days = [...new Set(entries.map((e) => e.date))].sort();
  let best = 0; let run = 0; let prev = '';
  for (const day of days) { run = prev && shiftDate(prev, 1) === day ? run + 1 : 1; best = Math.max(best, run); prev = day; }
  return best;
}

export function buildJournalExportMarkdown(entries: JournalEntry[]): string {
  const sorted = [...entries].sort((a, b) => a.date.localeCompare(b.date) || a.createdAt - b.createdAt);
  const lines = ['# NgweSarYin — Daily Notes', ''];
  for (const e of sorted) {
    lines.push(`## ${e.date}`);
    const place = journalPlaceOf(e); if (place) lines.push(`📍 ${place}`);
    lines.push(`Topics: ${journalTopicsOf(e).join(', ')}`);
    const mood = journalMoodOf(e); if (mood) lines.push(`Mood: ${mood}`);
    const color = journalColorOf(e); if (color) lines.push(`Colour: ${color.en}`);
    const tags = journalTagsOf(e); if (tags.length) lines.push(tags.map((t) => `#${t}`).join(' '));
    lines.push('', journalDisplayText(e), '');
  }
  return lines.join('\n');
}
export function buildJournalExportJson(entries: JournalEntry[]): string {
  const sorted = [...entries].sort((a, b) => a.date.localeCompare(b.date) || a.createdAt - b.createdAt);
  return JSON.stringify(sorted.map((e) => ({
    id: e.id, date: e.date, section: journalSectionOf(e), topics: journalTopicsOf(e), place: journalPlaceOf(e), mood: journalMoodOf(e),
    colour: journalColorOf(e)?.id ?? null, tags: journalTagsOf(e),
    bookmarked: journalIsBookmarked(e), text: journalDisplayText(e),
    createdAt: e.createdAt, updatedAt: e.updatedAt,
  })), null, 2);
}

// Markdown-lite: headings (#, ##), **bold**, *italic*, - lists,
// - [ ] checklists, > quotes, [label](https://…) links. Parsed to
// tokens and rendered as React nodes — never HTML, no XSS. Links
// only ever carry an http(s) href (anything else stays plain text).
export interface JournalMdSpan { text: string; bold?: boolean; italic?: boolean; underline?: boolean; href?: string; }
// [v7.7.41] Underline is <u>text</u> in the stored plain text.
// Chosen after checking this parser: the only existing syntax is
// [label](https://..), **bold**, *italic* and the line markers, so
// <u> cannot collide with any of them (unlike ++, which real text
// like "C++" can contain, or __, which filenames contain). It is
// parsed here into a span flag and rendered as React nodes only —
// never HTML — so there is no injection surface. Older entries
// contain no <u> from the app and parse exactly as before.
export interface JournalMdLine {
  kind: 'h1' | 'h2' | 'li' | 'check' | 'quote' | 'p' | 'blank';
  checked?: boolean;
  spans: JournalMdSpan[];
}
export function parseJournalMarkdown(text: string): JournalMdLine[] {
  return text.split('\n').map((raw) => {
    if (!raw.trim()) return { kind: 'blank' as const, spans: [] };
    let kind: JournalMdLine['kind'] = 'p'; let body = raw; let checked: boolean | undefined;
    if (/^#\s+/.test(raw)) { kind = 'h1'; body = raw.replace(/^#\s+/, ''); }
    else if (/^##\s+/.test(raw)) { kind = 'h2'; body = raw.replace(/^##\s+/, ''); }
    else if (/^\s*[-*]\s+\[( |x|X)\]\s+/.test(raw)) {
      kind = 'check';
      checked = /^\s*[-*]\s+\[(x|X)\]\s+/.test(raw);
      body = raw.replace(/^\s*[-*]\s+\[( |x|X)\]\s+/, '');
    }
    else if (/^\s*>\s?/.test(raw)) { kind = 'quote'; body = raw.replace(/^\s*>\s?/, ''); }
    else if (/^\s*[-*]\s+/.test(raw)) { kind = 'li'; body = raw.replace(/^\s*[-*]\s+/, ''); }
    const spans: JournalMdSpan[] = [];
    const re = /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)|<u>([^<]+)<\/u>|\*\*([^*]+)\*\*|\*([^*]+)\*/g;
    let last = 0; let m: RegExpExecArray | null;
    while ((m = re.exec(body)) !== null) {
      if (m.index > last) spans.push({ text: body.slice(last, m.index) });
      if (m[1] !== undefined) spans.push({ text: m[1], href: m[2] });
      else if (m[3] !== undefined) {
        // Underlining a selection that is already wholly bold or
        // italic keeps both, instead of showing the asterisks.
        const inner = m[3];
        const bold = /^\*\*([^*]+)\*\*$/.exec(inner);
        const italic = !bold && /^\*([^*]+)\*$/.exec(inner);
        spans.push(bold ? { text: bold[1], underline: true, bold: true }
          : italic ? { text: italic[1], underline: true, italic: true }
          : { text: inner, underline: true });
      }
      else if (m[4] !== undefined) spans.push({ text: m[4], bold: true });
      else spans.push({ text: m[5], italic: true });
      last = m.index + m[0].length;
    }
    if (last < body.length) spans.push({ text: body.slice(last) });
    return { kind, checked, spans: spans.length ? spans : [{ text: body }] };
  });
}

// [v7.7.23] Planner combined with Journal (အစီအစဉ်): a plan item
// is a journal entry carrying the reserved #plan marker (plus
// #plan-done when ticked) — the same schema-safe pattern as
// #section-*, because firestore.rules enforces the exact entry key
// set. Title is the first line, the optional note follows; the
// entry date is the plan date. Storage, sync, tombstone delete,
// conflict keep-both, guest-local, PIN lock and Journal OFF all
// inherit the journal contracts unchanged; shared-wallet members
// never see plans. Converting a plan to a journal entry only
// removes the markers on the SAME entry — no duplicated data.
export function isPlanEntry(entry: Pick<JournalEntry, 'text'>): boolean {
  return /(^|\s)#plan(\s|$)/iu.test(entry.text);
}
export function planIsDone(entry: Pick<JournalEntry, 'text'>): boolean {
  return /(^|\s)#plan-done(\s|$)/iu.test(entry.text);
}
// [v7.7.74] To Do + Sub To Do (user order 2026-12-20): subtasks
// are ordinary checklist lines ("- [ ] …" / "- [x] …", the
// journal's own markdown) inside the SAME plan entry, between
// the note and the marker line. No schema change, no second data
// path: storage, sync, tombstone, conflict keep-both, guest-local
// and the PIN lock are inherited exactly, and the server only
// ever sees the entry text it already stores. Backward
// compatible both ways: a plan without subtasks is byte-identical
// to before, and an older app version simply shows the checklist
// lines in the plan's note (readable, never lost). A checklist
// typed into an old plan's note becomes its subtasks here.
export interface PlanSubtask { title: string; done: boolean }
const PLAN_SUBTASK_LINE = /^\s*[-*]\s+\[( |x|X)\]\s+(.*\S)\s*$/;

export function parsePlanSubtasks(entry: Pick<JournalEntry, 'text'>): PlanSubtask[] {
  const out: PlanSubtask[] = [];
  // Line 0 is the plan title, never a subtask.
  for (const line of entry.text.split('\n').slice(1)) {
    const m = PLAN_SUBTASK_LINE.exec(line);
    if (m) out.push({ title: m[2].trim(), done: m[1].toLowerCase() === 'x' });
  }
  return out;
}
export function planSubtaskProgress(entry: Pick<JournalEntry, 'text'>): { done: number; total: number } {
  const subtasks = parsePlanSubtasks(entry);
  return { done: subtasks.filter((s) => s.done).length, total: subtasks.length };
}
/** Tick/untick ONE subtask line in place — every other byte of
 *  the entry (title, note, markers, meta token) is untouched. An
 *  out-of-range index returns the text unchanged. */
export function togglePlanSubtaskText(text: string, index: number): string {
  const lines = text.split('\n');
  let seen = -1;
  for (let i = 1; i < lines.length; i++) {
    const m = PLAN_SUBTASK_LINE.exec(lines[i]);
    if (!m) continue;
    seen += 1;
    if (seen === index) {
      lines[i] = `- [${m[1].toLowerCase() === 'x' ? ' ' : 'x'}] ${m[2].trim()}`;
      return lines.join('\n');
    }
  }
  return text;
}

export function buildPlanText(title: string, note: string, done: boolean, meta?: PlanMeta | null, subtasks?: PlanSubtask[] | null): string {
  const head = title.trim();
  const body = note.trim();
  // [v7.7.57] Optional repeat/reminder/priority token; absent =
  // the exact pre-7.7.57 text, byte for byte.
  const markers = ['#plan', planMetaToken(meta), done ? '#plan-done' : ''].filter(Boolean).join(' ');
  // [v7.7.74] One line per subtask; blank rows dropped, a pasted
  // line break folded to a space so one subtask is always one line.
  const subs = (subtasks || [])
    .map((s) => ({ title: s.title.replace(/\s*\n\s*/g, ' ').trim(), done: s.done }))
    .filter((s) => s.title)
    .map((s) => `- [${s.done ? 'x' : ' '}] ${s.title}`);
  return [head, ...(body ? [body] : []), ...subs, markers].join('\n');
}
export function parsePlan(entry: Pick<JournalEntry, 'text'>): { title: string; note: string; done: boolean } {
  const clean = stripPlanMetaToken(entry.text)
    .replace(/#plan-done\b/giu, '')
    .replace(/#plan\b/giu, '')
    .replace(/[ \t]{2,}/g, ' ')
    .trim();
  const lines = clean.split('\n');
  return {
    title: (lines[0] || '').trim(),
    // [v7.7.74] Subtask checklist lines are not note text.
    note: lines.slice(1).filter((l) => !PLAN_SUBTASK_LINE.test(l)).join('\n').trim(),
    done: planIsDone(entry),
  };
}
export function togglePlanDoneText(text: string): string {
  if (/(^|\s)#plan-done(\s|$)/iu.test(text)) {
    return text.replace(/#plan-done\b/giu, '').replace(/[ \t]{2,}/g, ' ').trimEnd();
  }
  return `${text.trimEnd()} #plan-done`;
}
export function convertPlanToJournalText(text: string): string {
  return stripPlanMetaToken(text)
    .replace(/#plan-done\b/giu, '')
    .replace(/#plan\b/giu, '')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}
export interface PlanGroups {
  overdue: JournalEntry[];
  today: JournalEntry[];
  upcoming: JournalEntry[];
  done: JournalEntry[];
}
export function groupPlans(entries: JournalEntry[], todayStr: string): PlanGroups {
  const plans = entries.filter(isPlanEntry);
  const byDate = (a: JournalEntry, b: JournalEntry) =>
    a.date.localeCompare(b.date) || a.createdAt - b.createdAt;
  // [v7.7.57] Existing order first, then priority (stable), so
  // high plans lead their group and nothing else moves.
  return {
    overdue: sortPlansHighFirst(plans.filter((e) => !planIsDone(e) && e.date < todayStr).sort(byDate)),
    today: sortPlansHighFirst(plans.filter((e) => !planIsDone(e) && e.date === todayStr).sort(byDate)),
    upcoming: sortPlansHighFirst(plans.filter((e) => !planIsDone(e) && e.date > todayStr).sort(byDate)),
    done: sortPlansHighFirst(plans.filter((e) => planIsDone(e)).sort((a, b) => b.date.localeCompare(a.date))),
  };
}

// [v7.7.57] Planner repeat / reminder / priority (user,
// 2026-12-18: "Repeat/reminder/priority ထည့်ပါ"), still WITHOUT
// a schema change: one compact trailing token on the marker line,
// e.g. "#plan #plan-x-ph-rw-t0900" (ph/pm/pl priority, rd/rw/rm/ry
// repeat, tHHMM reminder time, aDD month anchor day for
// monthly/yearly). No token at all when nothing is set, so every
// existing plan is byte-identical. An older app version still
// sees the standalone #plan (the plan shows as a normal plan) and
// its #plan strip leaves only the short "-x-…" tail in the note —
// one token, never a row of readable tags. Unknown segments are
// ignored here, so a newer token never breaks this version.
export type PlanPriority = 'high' | 'medium' | 'low';
export type PlanRepeat = 'daily' | 'weekly' | 'monthly' | 'yearly';
export interface PlanMeta {
  priority: PlanPriority | null;
  repeat: PlanRepeat | null;
  /** "HH:MM" 24-hour, in-app reminder only. */
  reminderTime: string | null;
  /** Original day-of-month for monthly/yearly (Jan 31 -> Feb 28
   *  -> Mar 31 again, Feb 29 -> Feb 28 -> Feb 29 in leap years). */
  anchorDay: number | null;
}
export const EMPTY_PLAN_META: PlanMeta = { priority: null, repeat: null, reminderTime: null, anchorDay: null };
const PLAN_META_TOKEN = /(^|\s)#plan-x((?:-[a-z0-9]+)+)(?=\s|$)/iu;
const PLAN_TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

/** Remove the repeat/reminder/priority token (display, export,
 *  convert-to-journal) — before any #plan strip, which would
 *  otherwise leave the "-x-…" tail behind. */
export function stripPlanMetaToken(text: string): string {
  return text.replace(/(^|\s)#plan-x(?:-[a-z0-9]+)+(?=\s|$)/giu, '$1');
}

export function parsePlanMeta(entry: Pick<JournalEntry, 'text'>): PlanMeta {
  const meta: PlanMeta = { ...EMPTY_PLAN_META };
  const match = PLAN_META_TOKEN.exec(entry.text);
  if (!match) return meta;
  for (const seg of match[2].toLowerCase().split('-').filter(Boolean)) {
    if (seg === 'ph') meta.priority = 'high';
    else if (seg === 'pm') meta.priority = 'medium';
    else if (seg === 'pl') meta.priority = 'low';
    else if (seg === 'rd') meta.repeat = 'daily';
    else if (seg === 'rw') meta.repeat = 'weekly';
    else if (seg === 'rm') meta.repeat = 'monthly';
    else if (seg === 'ry') meta.repeat = 'yearly';
    else if (/^t\d{4}$/.test(seg)) {
      const time = `${seg.slice(1, 3)}:${seg.slice(3, 5)}`;
      if (PLAN_TIME.test(time)) meta.reminderTime = time;
    } else if (/^a\d{1,2}$/.test(seg)) {
      const day = Number(seg.slice(1));
      if (day >= 1 && day <= 31) meta.anchorDay = day;
    }
    // Unknown segment: ignored, never an error.
  }
  if (meta.repeat !== 'monthly' && meta.repeat !== 'yearly') meta.anchorDay = null;
  return meta;
}

export function planMetaToken(meta?: PlanMeta | null): string {
  if (!meta) return '';
  const segs: string[] = [];
  if (meta.priority) segs.push(meta.priority === 'high' ? 'ph' : meta.priority === 'medium' ? 'pm' : 'pl');
  if (meta.repeat) {
    segs.push(meta.repeat === 'daily' ? 'rd' : meta.repeat === 'weekly' ? 'rw' : meta.repeat === 'monthly' ? 'rm' : 'ry');
  }
  if (meta.reminderTime && PLAN_TIME.test(meta.reminderTime)) segs.push(`t${meta.reminderTime.replace(':', '')}`);
  if ((meta.repeat === 'monthly' || meta.repeat === 'yearly') && meta.anchorDay && meta.anchorDay >= 1 && meta.anchorDay <= 31) {
    segs.push(`a${meta.anchorDay}`);
  }
  return segs.length ? `#plan-x-${segs.join('-')}` : '';
}

/** Anchor day for a save: a monthly/yearly plan keeps its anchor
 *  while its date is unchanged (a Feb 28 occurrence still knows
 *  it belongs to the 31st); a new plan or a moved date anchors
 *  on the chosen day. */
export function withPlanAnchor(meta: PlanMeta, date: string, keepAnchor: boolean): PlanMeta {
  if (meta.repeat !== 'monthly' && meta.repeat !== 'yearly') return { ...meta, anchorDay: null };
  if (keepAnchor && meta.anchorDay) return meta;
  const day = Number(date.slice(8, 10));
  return { ...meta, anchorDay: day >= 1 && day <= 31 ? day : null };
}

function planDaysInMonth(year: number, month: number): number {
  const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  return [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month - 1];
}
const planYmd = (y: number, m: number, d: number) =>
  `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;

/** Next occurrence date, pure calendar math (no timezone drift):
 *  month-end clamps (Jan 31 -> Feb 28) and the anchor restores
 *  the day afterwards (Mar 31; Feb 29 in leap years). */
export function nextPlanDate(date: string, repeat: PlanRepeat, anchorDay?: number | null): string {
  const y = Number(date.slice(0, 4));
  const m = Number(date.slice(5, 7));
  const d = Number(date.slice(8, 10));
  if (repeat === 'daily' || repeat === 'weekly') {
    const t = new Date(Date.UTC(y, m - 1, d) + (repeat === 'daily' ? 1 : 7) * 86400000);
    return planYmd(t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate());
  }
  const anchor = anchorDay && anchorDay >= 1 && anchorDay <= 31 ? anchorDay : d;
  if (repeat === 'monthly') {
    const ny = m === 12 ? y + 1 : y;
    const nm = m === 12 ? 1 : m + 1;
    return planYmd(ny, nm, Math.min(anchor, planDaysInMonth(ny, nm)));
  }
  return planYmd(y + 1, m, Math.min(anchor, planDaysInMonth(y + 1, m)));
}

// Two seeded cyrb53 hashes: a stable, synchronous fingerprint of
// the source entry id (crypto.subtle is async and the tick path
// is not). Same source + same next date = same id on every device.
function planHash53(str: string, seed: number): number {
  let h1 = 0xdeadbeef ^ seed;
  let h2 = 0x41c6ce57 ^ seed;
  for (let i = 0; i < str.length; i++) {
    const ch = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return 4294967296 * (2097151 & h2) + (h1 >>> 0);
}

/** Deterministic id of the occurrence a tick spawns. Tick,
 *  untick and re-tick — on this device or two devices at once —
 *  all name the SAME entry, so a duplicate cannot be created;
 *  the chain stays deterministic because each spawned id is. */
export function planSpawnId(sourceId: string, nextDate: string): string {
  const a = planHash53(sourceId, 0).toString(36);
  const b = planHash53(sourceId, 0x9e3779b9).toString(36);
  return `journal_rp_${a}${b}_${nextDate.replace(/-/g, '')}`;
}

/** The next occurrence of a repeating plan, or null. Independent
 *  entry (its own edit/delete), same title/note/meta, not done.
 *  createdAt is the source's, so two devices spawning at once
 *  write the identical entry (sync replay is a no-op, and the
 *  Firestore update rule's createdAt check still holds). */
export function buildNextPlanOccurrence(
  entry: JournalEntry,
): { id: string; date: string; text: string; createdAt: number } | null {
  if (!isPlanEntry(entry)) return null;
  const meta = parsePlanMeta(entry);
  if (!meta.repeat) return null;
  const date = nextPlanDate(entry.date, meta.repeat, meta.anchorDay);
  const plan = parsePlan(entry);
  return {
    id: planSpawnId(entry.id, date),
    date,
    // [v7.7.74] The next occurrence carries the same subtasks,
    // all unticked — a repeating task repeats whole.
    text: buildPlanText(plan.title, plan.note, false, meta, parsePlanSubtasks(entry).map((s) => ({ ...s, done: false }))),
    createdAt: entry.createdAt,
  };
}

/** High, medium, unset, low — then the order the list already
 *  had (stable sort), so only priority moves a plan. */
export function sortPlansHighFirst(entries: JournalEntry[]): JournalEntry[] {
  const rank = (e: JournalEntry) => {
    const p = parsePlanMeta(e).priority;
    return p === 'high' ? 0 : p === 'medium' ? 1 : p === 'low' ? 3 : 2;
  };
  return [...entries].sort((a, b) => rank(a) - rank(b));
}

/** Open plans whose reminder is due: overdue with a reminder
 *  time, or today's at/after its time. Done plans, plans without
 *  a time and future plans never remind. In-app only. */
export function duePlanReminders(entries: JournalEntry[], todayStr: string, nowTime: string): JournalEntry[] {
  return entries.filter((e) => {
    if (!isPlanEntry(e) || planIsDone(e)) return false;
    const time = parsePlanMeta(e).reminderTime;
    if (!time) return false;
    return e.date < todayStr || (e.date === todayStr && time <= nowTime);
  });
}

/** Dashboard badge: overdue + today, still open. */
export function dueOpenPlanCount(entries: JournalEntry[], todayStr: string): number {
  return entries.filter((e) => isPlanEntry(e) && !planIsDone(e) && e.date <= todayStr).length;
}
