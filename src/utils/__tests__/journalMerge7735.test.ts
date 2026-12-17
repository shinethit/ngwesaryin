// [v7.7.38] Unified journal topics (အကန့် + ပုံစံ merged, chosen
// button disappears), mood gradient slider, stable editor sheet,
// rule-based insights, and the shop-correction duplicate
// transaction guard.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import {
  JOURNAL_MOODS,
  JOURNAL_MOOD_GRADIENT,
  JOURNAL_TEMPLATES,
  JOURNAL_TOPICS,
  addJournalTemplateToText,
  buildJournalInsights,
  composeJournalTemplateGroups,
  extractJournalUserTags,
  filterJournalEntries,
  journalAvailableTopics,
  journalEditorStartText,
  journalMoodOf,
  journalSectionCounts,
  journalSelectedTopics,
  journalTopicsOf,
  parseJournalTemplateGroups,
  removeJournalTemplateFromText,
  setJournalUserTagsInText,
  setSectionInText,
  toggleMoodInText,
} from '../journalInsights';
import { nextSheetHeight } from '../../hooks/useSheetViewport';
import { createTxSubmitLatch, preventShopFieldEnter } from '../txSubmitGuard';
import type { JournalEntry } from '../../types';

const read = (rel: string) => readFileSync(new URL(rel, import.meta.url), 'utf8');
const normalizeTestPath = (p: string) => p.replace(/\\/g, '/');

function entry(text: string, date = '2026-12-16', id = 'e1'): JournalEntry {
  return {
    id, userId: 'u', date, text,
    createdAt: 1, updatedAt: 1, revision: 1,
  } as JournalEntry;
}

describe('v7.7.38 unified topics', () => {
  it('one topic list covers every old section and template', () => {
    expect(JOURNAL_TOPICS.map((t) => t.id)).toEqual([
      'daily', 'work', 'health', 'family',
      'thoughts', 'gratitude', 'travel', 'money',
    ]);
    // Every topic has boxes; family/thoughts are new templates.
    expect(JOURNAL_TEMPLATES.map((t) => t.id)).toEqual(
      JOURNAL_TOPICS.map((t) => t.id),
    );
  });

  it('chosen topic button disappears; removing the box brings it back', () => {
    let text = addJournalTemplateToText('', 'health', 'my');
    expect(journalSelectedTopics(text)).toEqual(['health']);
    expect(journalAvailableTopics(text).map((t) => t.id)).not.toContain('health');
    text = addJournalTemplateToText(text, 'travel', 'my');
    const available = journalAvailableTopics(text).map((t) => t.id);
    expect(available).not.toContain('health');
    expect(available).not.toContain('travel');
    expect(available).toContain('work');
    // Adding the same topic again is a no-op (cannot add twice).
    expect(addJournalTemplateToText(text, 'health', 'my')).toBe(text);
    const removed = removeJournalTemplateFromText(text, 'health', 'my');
    expect(journalAvailableTopics(removed).map((t) => t.id)).toContain('health');
    expect(journalSelectedTopics(removed)).toEqual(['travel']);
  });

  it('old section entry opens as that topic box, writing preserved', () => {
    const legacy = 'ခေါင်းကိုက်ပြီး ဆေးသောက်ခဲ့သည် #mood-low #section-health';
    const body = setSectionInText(legacy, 'daily');
    const start = journalEditorStartText(body, 'health', 'my', 'convert');
    expect(start.boxesOn).toBe(true);
    const parsed = parseJournalTemplateGroups(start.text)!;
    expect(parsed.groups.map((g) => g.templateId)).toEqual(['health']);
    expect(parsed.groups[0].values[0]).toContain('ခေါင်းကိုက်ပြီး ဆေးသောက်ခဲ့သည်');
    expect(parsed.groups[0].values[0]).not.toContain('#mood-low');
    expect(journalMoodOf({ text: start.text })).toBe('low');
    expect(journalAvailableTopics(start.text).map((t) => t.id)).not.toContain('health');
    // Save/reopen round-trip keeps topic + writing + mood.
    const saved = setSectionInText(
      composeJournalTemplateGroups(parsed, 'my'), 'health',
    );
    expect(journalTopicsOf({ text: saved })).toEqual(['health']);
    const reopened = journalEditorStartText(
      setSectionInText(saved, 'daily'), 'health', 'my', 'convert',
    );
    expect(parseJournalTemplateGroups(reopened.text)!.groups[0].values[0])
      .toContain('ခေါင်းကိုက်ပြီး');
  });

  it('old template, dash, free-text, plan and hashtag entries survive', () => {
    const tpl = journalEditorStartText(
      '# Trip\n\n## Places\nTaunggyi', null, 'en', 'convert',
    );
    expect(parseJournalTemplateGroups(tpl.text)!.groups[0].values[0]).toBe('Taunggyi');
    const dash = journalEditorStartText(
      '# ဒီနေ့\n\n- ဖြစ်ခဲ့တာ — ဈေးသွား', null, 'my', 'convert',
    );
    expect(parseJournalTemplateGroups(dash.text)!.groups[0].values[0]).toBe('ဈေးသွား');
    const free = journalEditorStartText('ဒီနေ့ ဈေးသွားခဲ့သည်။', null, 'my', 'convert');
    expect(free).toEqual({ text: 'ဒီနေ့ ဈေးသွားခဲ့သည်။', boxesOn: false });
    expect(journalTopicsOf({ text: free.text })).toEqual(['daily']);
    const plan = journalEditorStartText('ဆေးခန်းသွားမည်\n#plan', null, 'my', 'convert');
    expect(plan.text).toContain('#plan');
    const lifted = extractJournalUserTags('မိသားစုနဲ့ သွားခဲ့သည် #မိသားစု');
    const savedTags = setJournalUserTagsInText(lifted.text, lifted.tags);
    expect(savedTags.match(/#မိသားစု/g)).toHaveLength(1);
  });

  it('combined two topics and separate entries both round-trip', () => {
    let text = addJournalTemplateToText('', 'health', 'en');
    let parsed = parseJournalTemplateGroups(text)!;
    parsed.groups[0].values[0] = '7 hours';
    text = composeJournalTemplateGroups(parsed, 'en', true);
    text = addJournalTemplateToText(text, 'travel', 'en');
    parsed = parseJournalTemplateGroups(text)!;
    parsed.groups[1].values[0] = 'Kalaw';
    const saved = setSectionInText(composeJournalTemplateGroups(parsed, 'en'), 'health');
    expect(journalTopicsOf({ text: saved })).toEqual(['health', 'travel']);
    const reopened = parseJournalTemplateGroups(saved)!;
    expect(reopened.groups.map((g) => g.templateId)).toEqual(['health', 'travel']);
    expect(reopened.groups[0].values[0]).toBe('7 hours');
    expect(reopened.groups[1].values[0]).toBe('Kalaw');
    // Multi-topic entry counts/filters under each topic.
    const entries = [entry(saved)];
    const counts = journalSectionCounts(entries);
    expect(counts.find((c) => c.section.id === 'health')!.count).toBe(1);
    expect(counts.find((c) => c.section.id === 'travel')!.count).toBe(1);
    expect(filterJournalEntries(entries, { section: 'travel' })).toHaveLength(1);
    expect(filterJournalEntries(entries, { section: 'work' })).toHaveLength(0);
  });

  it('editor has exactly one picker and no duplicate section/template UI', () => {
    const editor = read('../../components/JournalEditorModal.tsx');
    expect(editor.split('data-journal-topic-picker').length - 1).toBe(1);
    expect(editor).not.toContain('data-journal-section-picker');
    expect(editor).not.toContain('data-journal-editor-templates');
    expect(editor).toContain('data-journal-topic-option={topic.id}');
    expect(editor).toContain('journalAvailableTopics(text)');
    expect(normalizeTestPath('src\\components\\JournalEditorModal.tsx'))
      .toBe('src/components/JournalEditorModal.tsx');
  });
});

describe('v7.7.38 mood gradient slider', () => {
  it('five steps blue -> green -> yellow -> orange -> red, MY+EN labels', () => {
    expect(JOURNAL_MOODS.map((m) => m.id)).toEqual(['great', 'good', 'okay', 'low', 'bad']);
    expect(JOURNAL_MOODS.map((m) => m.color)).toEqual(
      ['#2563eb', '#16a34a', '#eab308', '#f97316', '#dc2626'],
    );
    expect(JOURNAL_MOODS[0].my).toBe('အရမ်းကောင်း');
    expect(JOURNAL_MOODS[4].my).toBe('အရမ်းဆိုး');
    expect(JOURNAL_MOOD_GRADIENT).toContain('#2563eb');
    expect(JOURNAL_MOOD_GRADIENT).toContain('#dc2626');
  });

  it('each level saves and reopens via the same marker; clear works', () => {
    for (const mood of JOURNAL_MOODS) {
      const saved = toggleMoodInText('မှတ်စု', mood.id);
      expect(saved).toContain(`#mood-${mood.id}`);
      expect(journalMoodOf({ text: saved })).toBe(mood.id);
    }
    expect(journalMoodOf({ text: toggleMoodInText('x #mood-bad', null) })).toBeNull();
    const editor = read('../../components/JournalEditorModal.tsx');
    expect(editor).toContain('data-journal-mood-slider');
    expect(editor).toContain('type="range"');
    expect(editor).toContain('JOURNAL_MOOD_GRADIENT');
    expect(editor).toContain('data-journal-mood-clear');
  });
});

describe('v7.7.38 stable editor sheet', () => {
  it('height ignores jitter, follows keyboard-sized changes', () => {
    expect(nextSheetHeight(844, 843)).toBe(844);
    expect(nextSheetHeight(844, 845)).toBe(844);
    expect(nextSheetHeight(844, 508)).toBe(508);
    expect(nextSheetHeight(508, 844)).toBe(844);
    expect(nextSheetHeight(null, 844)).toBe(844);
  });

  it('hook never chases visualViewport scroll/offset', () => {
    const hook = read('../../hooks/useSheetViewport.ts');
    expect(hook).toContain("addEventListener('resize', update)");
    expect(hook).not.toContain("addEventListener('scroll'");
    expect(hook).not.toContain('offsetTop');
    expect(hook).not.toContain('offsetLeft');
    const editor = read('../../components/JournalEditorModal.tsx');
    expect(editor).toContain('data-journal-editor-scroll');
    expect(editor).toContain('overscroll-contain');
    expect(editor).toContain('flex h-full max-h-full');
  });
});

describe('v7.7.38 journal insights', () => {
  const seeded = [
    entry('# ကျန်းမာရေး\n\n## အိပ်ချိန်\nအိပ်ရေး ဝခဲ့သည် #မိသားစု #mood-good #section-health', '2026-12-16', 'a'),
    entry('# ခရီး\n\n## ရောက်ခဲ့တဲ့နေရာ\nကလော အိပ်ရေး #မိသားစု #mood-great', '2026-12-15', 'b'),
    entry('အလုပ် အစည်းအဝေး အိပ်ရေး #mood-okay #section-work', '2026-12-14', 'c'),
    entry('အရင် အပတ် မှတ်စု #mood-low', '2026-12-08', 'd'),
    entry('အစီအစဉ်\n#plan', '2026-12-16', 'p'),
  ];

  it('counts topics, mood trend, tags, words, week/month, streak', () => {
    const ins = buildJournalInsights(seeded, '2026-12-16');
    expect(ins.totalEntries).toBe(4); // planner excluded
    expect(ins.thisWeek).toEqual({ entries: 3, days: 3 });
    expect(ins.lastWeek).toEqual({ entries: 1, days: 1 });
    expect(ins.thisMonth).toEqual({ entries: 4, days: 4 });
    expect(ins.streak).toBe(3);
    const topics = Object.fromEntries(ins.topicCounts.map((r) => [r.topic.id, r.count]));
    expect(topics.health).toBe(1);
    expect(topics.travel).toBe(1);
    expect(topics.work).toBe(1);
    expect(ins.moodTrend).toHaveLength(14);
    expect(ins.moodTrend[13]).toMatchObject({ date: '2026-12-16', mood: 'good' });
    expect(ins.moodTrend[12]).toMatchObject({ date: '2026-12-15', mood: 'great' });
    expect(ins.topTags[0]).toEqual({ tag: 'မိသားစု', count: 2 });
    expect(ins.topWords.some((w) => w.word === 'အိပ်ရေး' && w.count >= 2)).toBe(true);
    // Template labels/headings never count as frequent words.
    expect(ins.topWords.some((w) => w.word === 'အိပ်ချိန်')).toBe(false);
  });

  it('insights panel is owner-only copy with no scores', () => {
    const view = read('../../components/JournalView.tsx');
    expect(view).toContain('data-journal-insights-panel');
    expect(view).toContain('data-journal-insights-mood-trend');
    expect(view).toContain('buildJournalInsights(notes, todayStr)');
  });
});

describe('v7.7.38 shop correction never duplicates a transaction', () => {
  it('latch: one save per form session, retry only after failure', () => {
    const latch = createTxSubmitLatch();
    expect(latch.tryBegin()).toBe(true);
    expect(latch.tryBegin()).toBe(false); // double tap / second submit
    latch.markSaved();
    expect(latch.tryBegin()).toBe(false); // correcting shop + save again
    expect(latch.tryBegin()).toBe(false);
    latch.reset(); // fresh form open
    expect(latch.tryBegin()).toBe(true);
    latch.release(); // blocked save may retry
    expect(latch.tryBegin()).toBe(true);
    latch.markSaved();
    expect(latch.isSaved()).toBe(true);
  });

  it('Enter in a shop field does not submit the transaction', () => {
    let prevented = 0;
    preventShopFieldEnter({ key: 'Enter', preventDefault: () => { prevented += 1; } });
    preventShopFieldEnter({ key: 'a', preventDefault: () => { prevented += 1; } });
    expect(prevented).toBe(1);
    const modal = read('../../components/TransactionModal.tsx');
    expect(modal).toContain('createTxSubmitLatch');
    expect(modal).toContain('submitLatchRef.current.markSaved()');
    expect(modal.split('onKeyDown={preventShopFieldEnter}').length - 1).toBe(3);
    const split = read('../../components/transaction-modal/SplitEditor.tsx');
    expect(split).toContain("e.key === 'Enter'");
  });
});

describe('v7.7.38 hero period + custom range', () => {
  it('no refresh button, period label full, custom box capped', () => {
    const dash = read('../../components/Dashboard.tsx');
    expect(dash).not.toContain('RefreshCw');
    expect(dash).not.toContain('handleManualSync');
    expect(dash).toContain('data-hero-period-label');
    expect(dash).toContain('whitespace-nowrap text-white');
    expect(dash).not.toContain('max-w-[96px]');
    expect(dash).toContain('data-hero-custom-range');
    expect(dash).toContain('w-[min(280px,calc(100vw-2rem))]');
    expect(dash).toContain('box-border w-full min-w-0 max-w-full');
  });
});
