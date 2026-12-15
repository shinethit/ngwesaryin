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
    (tag) => !(tag.startsWith(MOOD_TAG_PREFIX) && isJournalMood(tag.slice(MOOD_TAG_PREFIX.length))),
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

export interface JournalFilter {
  query?: string;
  tag?: string | null;
  mood?: JournalMood | null;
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
  return visible;
}
