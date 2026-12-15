import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { JournalEntry } from '../../types';
import {
  buildJournalExportJson, buildJournalExportMarkdown, completeJournalTag,
  deleteTagInText, filterJournalEntries, journalColorOf, journalDisplayText,
  journalLongestStreak, journalPartialTag, journalTagSuggestions, journalTagsOf,
  parseJournalMarkdown, renameTagInText, toggleColorInText,
} from '../journalInsights';
import { isValidJournalPin } from '../journalPin';
import { decideJournalEnabledSnapshot } from '../journal';

const entry = (id: string, date: string, text: string): JournalEntry => ({
  id, userId: 'u1', date, text, createdAt: 1, updatedAt: 1, revision: 1,
});
const entries = [
  entry('a', '2026-12-15', '📍 တောင်ကြီး\n# ဒီနေ့\n**ကောင်း** #မိသားစု #color-rose #mood-good #fav'),
  entry('b', '2026-12-14', 'အလုပ် #မိသားစု #color-sky'),
  entry('c', '2026-12-13', 'ခရီး #travel'),
];

describe('v7.7.13 journal complete', () => {
  it('colour is reserved, not an ordinary tag', () => {
    expect(journalColorOf(entries[0])?.id).toBe('rose');
    expect(journalTagsOf(entries[0])).toEqual(['မိသားစု']);
    expect(toggleColorInText('x #color-rose', 'sky')).toBe('x #color-sky');
    expect(toggleColorInText('x #color-rose', null)).toBe('x');
  });
  it('display text strips reserved tokens and place line', () => {
    expect(journalDisplayText(entries[0])).toContain('**ကောင်း**');
    expect(journalDisplayText(entries[0])).not.toContain('#color');
    expect(journalDisplayText(entries[0])).not.toContain('တောင်ကြီး');
  });
  it('hashtag autocomplete + completion', () => {
    expect(journalPartialTag('hello #မိ')).toBe('မိ');
    expect(journalTagSuggestions(entries, 'မိ')).toEqual(['မိသားစု']);
    expect(completeJournalTag('hello #မိ', 'မိသားစု')).toBe('hello #မိသားစု ');
  });
  it('tag rename/delete whole-tag only', () => {
    expect(renameTagInText('a #family #familyx', 'family', 'home')).toBe('a #home #familyx');
    expect(deleteTagInText('a #family b', 'family')).toBe('a b');
  });
  it('combined filter text+tag+mood+colour+bookmark', () => {
    expect(filterJournalEntries(entries, { query: 'တောင်', tag: 'မိသားစု', mood: 'good', color: 'rose', bookmarkedOnly: true }).map((e) => e.id)).toEqual(['a']);
    expect(filterJournalEntries(entries, { color: 'sky' }).map((e) => e.id)).toEqual(['b']);
  });
  it('markdown-lite parses safely (tokens, no HTML)', () => {
    const lines = parseJournalMarkdown('# Title\n- **bold** and *it*\n<script>alert(1)</script>');
    expect(lines[0].kind).toBe('h1');
    expect(lines[1].kind).toBe('li');
    expect(lines[1].spans.some((s) => s.bold)).toBe(true);
    expect(lines[2].spans[0].text).toContain('<script>');
  });
  it('export md/json carry colour, mood, tags, place', () => {
    const md = buildJournalExportMarkdown(entries);
    expect(md).toContain('Colour: Rose'); expect(md).toContain('📍 တောင်ကြီး');
    const json = JSON.parse(buildJournalExportJson(entries)) as { colour: string | null }[];
    expect(json[2].colour).toBe('rose');
  });
  it('streak + PIN shape', () => {
    expect(journalLongestStreak(entries)).toBe(3);
    expect(isValidJournalPin('1234')).toBe(true);
    expect(isValidJournalPin('12a4')).toBe(false);
  });
  it('calendar full weekday + market pill, no short swap (source)', () => {
    const root = process.cwd();
    const cal = readFileSync(join(root, 'src/components/SmartCalendarCard.tsx'), 'utf8');
    for (const d of ['တနင်္လာ', 'အင်္ဂါ', 'ဗုဒ္ဓဟူး', 'ကြာသပတေး', 'သောကြာ', 'စနေ', 'တနင်္ဂနွေ']) {
      expect(cal).toContain(d);
    }
    expect(cal).not.toContain('weekDaysShort');
    expect(cal).toContain('data-calendar-market-pill');
    expect(cal).toContain('[overflow-wrap:anywhere]');
    const rec = readFileSync(join(root, 'src/components/RecordsCalendar.tsx'), 'utf8');
    expect(rec).toContain('ကြာသပတေး');
    expect(rec).not.toContain('getWeekdayShortNames');
  });
  it('windows backslash paths normalise before comparing', () => {
    const normalize = (p: string) => p.replace(/\\/g, '/');
    expect(normalize('D:\\Ngwesaryin\\src\\components\\SmartCalendarCard.tsx').endsWith('components/SmartCalendarCard.tsx')).toBe(true);
    expect(normalize('src/components/JournalView.tsx')).toBe('src/components/JournalView.tsx');
  });
  it('journal on/off sync decision (LWW, cloud truth)', () => {
    // Device B (local OFF, old) adopts device A ON without reload.
    expect(decideJournalEnabledSnapshot({ cloudValue: true, cloudAt: 200, localEnabled: false, localAt: 100, ownWritePending: false }))
      .toEqual({ action: 'adopt', enabled: true, at: 200 });
    // OFF likewise.
    expect(decideJournalEnabledSnapshot({ cloudValue: false, cloudAt: 300, localEnabled: true, localAt: 200, ownWritePending: false }))
      .toEqual({ action: 'adopt', enabled: false, at: 300 });
    // Offline local toggle newer than cloud uploads on reconnect.
    expect(decideJournalEnabledSnapshot({ cloudValue: false, cloudAt: 100, localEnabled: true, localAt: 400, ownWritePending: true }))
      .toEqual({ action: 'ignore', reason: 'own-write-pending' });
    expect(decideJournalEnabledSnapshot({ cloudValue: false, cloudAt: 100, localEnabled: true, localAt: 400, ownWritePending: false }))
      .toEqual({ action: 'upload-local', enabled: true, at: 400 });
    // Absent cloud + local ON migrates; absent + OFF stays off.
    expect(decideJournalEnabledSnapshot({ cloudValue: undefined, cloudAt: undefined, localEnabled: true, localAt: 50, ownWritePending: false }).action).toBe('upload-local');
    expect(decideJournalEnabledSnapshot({ cloudValue: undefined, cloudAt: undefined, localEnabled: false, localAt: 0, ownWritePending: false }).action).toBe('ignore');
    const app = readFileSync(join(process.cwd(), 'src/App.tsx'), 'utf8');
    expect(app).toContain("writeUserDocFields(user.uid, 'journalEnabled'");
    expect(app).toContain('decideJournalEnabledSnapshot');
  });
  it('two-device harness: A toggle -> B reflects, offline -> reconnect', () => {
    const cloud: { journalEnabled?: boolean; journalEnabledUpdatedAt?: number } = {};
    const mk = () => ({ enabled: false, at: 0, online: true, queue: [] as { journalEnabled: boolean; journalEnabledUpdatedAt: number }[] });
    const A = mk(); const B = mk();
    const snapshot = (dev: ReturnType<typeof mk>) => {
      const d = decideJournalEnabledSnapshot({ cloudValue: cloud.journalEnabled, cloudAt: cloud.journalEnabledUpdatedAt, localEnabled: dev.enabled, localAt: dev.at, ownWritePending: dev.queue.length > 0 });
      if (d.action === 'adopt') { dev.enabled = d.enabled; dev.at = d.at; }
      if (d.action === 'upload-local') { cloud.journalEnabled = d.enabled; cloud.journalEnabledUpdatedAt = d.at; }
    };
    const toggle = (dev: ReturnType<typeof mk>, next: boolean, at: number) => {
      dev.enabled = next; dev.at = at;
      const w = { journalEnabled: next, journalEnabledUpdatedAt: at };
      if (dev.online) Object.assign(cloud, w); else dev.queue.push(w);
    };
    toggle(A, true, 1000); snapshot(B); expect(B.enabled).toBe(true);
    toggle(A, false, 2000); snapshot(B); expect(B.enabled).toBe(false);
    B.online = false; toggle(B, true, 3000);
    expect(cloud.journalEnabled).toBe(false); expect(B.queue).toHaveLength(1);
    B.online = true; for (const w of B.queue.splice(0)) Object.assign(cloud, w);
    snapshot(A); expect(A.enabled).toBe(true);
  });
  it('journal UI entry points exist (source)', () => {
    const root = process.cwd();
    const view = readFileSync(join(root, 'src/components/JournalView.tsx'), 'utf8');
    for (const marker of ['data-journal-tag-cloud', 'data-journal-templates', 'data-journal-color-filter', 'data-journal-pin-settings', 'data-journal-export-formats', 'data-journal-stats-panel']) {
      expect(view).toContain(marker);
    }
    const dash = readFileSync(join(root, 'src/components/Dashboard.tsx'), 'utf8');
    expect(dash).toContain('data-journal-discover');
    const editor = readFileSync(join(root, 'src/components/JournalEditorModal.tsx'), 'utf8');
    for (const marker of ['data-journal-color-picker', 'data-journal-format-toolbar', 'data-journal-tag-autocomplete']) {
      expect(editor).toContain(marker);
    }
  });
});
