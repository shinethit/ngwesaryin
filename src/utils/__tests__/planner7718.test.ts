import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import {
  buildPlanText,
  convertPlanToJournalText,
  groupPlans,
  isPlanEntry,
  journalDisplayText,
  parsePlan,
  planIsDone,
  togglePlanDoneText,
} from '../journalInsights';
import type { JournalEntry } from '../../types';

// [v7.7.30] Planner combined with Journal: a plan item is a journal
// entry carrying the reserved #plan marker (same schema-safe pattern
// as #section-*), so storage/sync/tombstone/conflict/PIN/off rules
// are inherited unchanged and no stored field is added.

const entry = (id: string, date: string, text: string): JournalEntry => ({
  id, userId: 'u1', date, text, createdAt: 1, updatedAt: 1, revision: 1,
});

describe('planner marker model (v7.7.30)', () => {
  it('builds and parses a plan: title first line, note optional', () => {
    const text = buildPlanText('ဆေးခန်း သွားရန်', 'မနက် ၉ နာရီ', false);
    const e = entry('p1', '2026-12-16', text);
    expect(isPlanEntry(e)).toBe(true);
    expect(planIsDone(e)).toBe(false);
    expect(parsePlan(e)).toEqual({ title: 'ဆေးခန်း သွားရန်', note: 'မနက် ၉ နာရီ', done: false });
    expect(journalDisplayText(e)).not.toContain('#plan');
  });

  it('note is not required; done tick toggles without duplicating data', () => {
    const e = entry('p2', '2026-12-15', buildPlanText('Call bank', '', false));
    expect(parsePlan(e).note).toBe('');
    const doneText = togglePlanDoneText(e.text);
    const done = { ...e, text: doneText };
    expect(isPlanEntry(done)).toBe(true);
    expect(planIsDone(done)).toBe(true);
    expect(parsePlan(done).title).toBe('Call bank');
    const back = { ...e, text: togglePlanDoneText(doneText) };
    expect(planIsDone(back)).toBe(false);
    expect(isPlanEntry(back)).toBe(true);
  });

  it('a normal journal entry mentioning plan is not a plan item', () => {
    expect(isPlanEntry(entry('j1', '2026-12-15', 'Today I made a #planning note'))).toBe(false);
    expect(isPlanEntry(entry('j2', '2026-12-15', 'Diary #section-work'))).toBe(false);
  });

  it('convert plan to journal keeps title/note, drops markers, same entry', () => {
    const e = entry('p3', '2026-12-15', buildPlanText('Trip', 'Taunggyi', true));
    const text = convertPlanToJournalText(e.text);
    expect(text).toContain('Trip');
    expect(text).toContain('Taunggyi');
    expect(isPlanEntry({ ...e, text })).toBe(false);
  });

  it('groups overdue / today / upcoming / done by date', () => {
    const entries = [
      entry('a', '2026-12-14', buildPlanText('Old', '', false)),
      entry('b', '2026-12-15', buildPlanText('Today', '', false)),
      entry('c', '2026-12-20', buildPlanText('Later', '', false)),
      entry('d', '2026-12-10', buildPlanText('Finished', '', true)),
      entry('j', '2026-12-15', 'plain journal'),
    ];
    const g = groupPlans(entries, '2026-12-15');
    expect(g.overdue.map((e) => e.id)).toEqual(['a']);
    expect(g.today.map((e) => e.id)).toEqual(['b']);
    expect(g.upcoming.map((e) => e.id)).toEqual(['c']);
    expect(g.done.map((e) => e.id)).toEqual(['d']);
  });

  it('wiring: planner lives in Journal, PIN/off inherited, no new schema', () => {
    const view = readFileSync(new URL('../../components/JournalView.tsx', import.meta.url), 'utf8');
    const app = readFileSync(new URL('../../App.tsx', import.meta.url), 'utf8');
    const types = readFileSync(new URL('../../types.ts', import.meta.url), 'utf8');
    expect(view).toContain('data-journal-planner');
    expect(view).toContain('onTogglePlanDone');
    // Planner rendered inside the unlocked branch only (PIN covers it).
    expect(view.indexOf('data-journal-planner')).toBeGreaterThan(view.indexOf('JournalLockGate'));
    // App wires plans through the existing journal create/update path.
    expect(app).toContain('buildPlanText');
    expect(app).toContain('togglePlanDoneText');
    // No new stored field on JournalEntry.
    const iface = types.slice(types.indexOf('interface JournalEntry'), types.indexOf('interface JournalTombstone'));
    expect(iface).not.toContain('plan');
  });

  it('windows backslash paths normalise', () => {
    const norm = (p: string) => p.split('\\').join('/');
    expect(norm('src\\utils\\journalInsights.ts')).toBe('src/utils/journalInsights.ts');
  });
});
