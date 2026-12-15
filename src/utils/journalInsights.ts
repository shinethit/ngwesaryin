import type { JournalEntry } from '../types';
import { searchJournalEntries, sortJournalEntriesLatest } from './journal';

// [v7.7.11] Daily Notes, fuller iOS-Journal-like features WITHOUT a
// schema change: mood and tags live inside the entry text itself
// (reserved #mood-* tags and ordinary #tags), so the exact-key
// Firestore shape, backup format, tombstones and conflict
// keep-both behaviour are all untouched. Streak and On-This-Day
// are derived from entry dates only. No photo/scan, no LLM.

export type JournalMood = 'great' | 'good' | 'okay' | 'low' | 'bad';

export const JOURNAL_MOODS: { id: JournalMood; my: string; en: string }[] = [
  { id: 'great', my: 'အရမ်းကောင်း', en: 'Great' },
  { id: 'good', my: 'ကောင်း', en: 'Good' },
  { id: 'okay', my: 'ပုံမှန်', en: 'Okay' },
  { id: 'low', my: 'စိတ်မကောင်း', en: 'Low' },
  { id: 'bad', my: 'ခက်ခဲ', en: 'Hard day' },
];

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
      !(tag.startsWith(MOOD_TAG_PREFIX) && isJournalMood(tag.slice(MOOD_TAG_PREFIX.length))),
  );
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
  const counts = new Map<string, { count: number; bookmarked: boolean }>();
  for (const entry of entries) {
    const cur = counts.get(entry.date) || { count: 0, bookmarked: false };
    cur.count += 1;
    if (journalIsBookmarked(entry)) cur.bookmarked = true;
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
  return visible;
}
