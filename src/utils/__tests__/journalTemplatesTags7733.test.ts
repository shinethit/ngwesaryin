// [v7.7.33] Combinable journal templates + separate #tags field
// + calendar heading/selector one line at phone width.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import {
  addJournalTemplateToText,
  composeJournalTemplateGroups,
  extractJournalUserTags,
  filterJournalEntries,
  isReservedJournalTag,
  journalTagsOf,
  journalTemplateGroupHasText,
  normalizeJournalTagInput,
  parseJournalTemplateGroups,
  removeJournalTemplateFromText,
  setJournalUserTagsInText,
  setSectionInText,
} from '../journalInsights';
import type { JournalEntry } from '../../types';

const read = (rel: string) => readFileSync(new URL(rel, import.meta.url), 'utf8');
// Windows: paths fed to comparisons are separator-normalised.
const normalizeTestPath = (p: string) => p.replace(/\\/g, '/');

function entry(text: string, id = 'e1'): JournalEntry {
  return {
    id, userId: 'u', date: '2026-12-16', text,
    createdAt: 1, updatedAt: 1, revision: 1,
  } as JournalEntry;
}

describe('v7.7.33 combinable templates', () => {
  it('travel boxes survive adding the work template, both round-trip', () => {
    let text = addJournalTemplateToText('', 'travel', 'my');
    const parsed = parseJournalTemplateGroups(text)!;
    parsed.groups[0].values = ['တောင်ကြီး', 'ရှမ်းခေါက်ဆွဲ', '', '၅၀၀၀'];
    text = composeJournalTemplateGroups(parsed, 'my', true);
    text = addJournalTemplateToText(text, 'work', 'my');
    const both = parseJournalTemplateGroups(text)!;
    expect(both.groups.map((g) => g.templateId)).toEqual(['travel', 'work']);
    expect(both.groups[0].values).toEqual(['တောင်ကြီး', 'ရှမ်းခေါက်ဆွဲ', '', '၅၀၀၀']);
    expect(both.groups[1].values).toEqual(['', '', '']);
    both.groups[1].values = ['အစည်းအဝေး ပြီးပြီ', '', 'မနက်ဖြန်'];
    const saved = composeJournalTemplateGroups(both, 'my');
    const reopened = parseJournalTemplateGroups(saved)!;
    expect(reopened.groups.map((g) => g.templateId)).toEqual(['travel', 'work']);
    expect(reopened.groups[0].values[0]).toBe('တောင်ကြီး');
    expect(reopened.groups[1].values[0]).toBe('အစည်းအဝေး ပြီးပြီ');
    // Empty boxes save no noise.
    expect(saved).not.toContain('## အမှတ်ရစရာ');
  });

  it('removing one template keeps the other section and free text', () => {
    let text = addJournalTemplateToText('ဒီနေ့ မှတ်စု', 'travel', 'en');
    const p = parseJournalTemplateGroups(text)!;
    p.groups[0].values[0] = 'Taunggyi';
    text = composeJournalTemplateGroups(p, 'en', true);
    text = addJournalTemplateToText(text, 'work', 'en');
    expect(journalTemplateGroupHasText(parseJournalTemplateGroups(text), 'travel')).toBe(true);
    expect(journalTemplateGroupHasText(parseJournalTemplateGroups(text), 'work')).toBe(false);
    const removed = removeJournalTemplateFromText(text, 'travel', 'en');
    const after = parseJournalTemplateGroups(removed)!;
    expect(after.groups.map((g) => g.templateId)).toEqual(['work']);
    expect(after.freeText).toBe('ဒီနေ့ မှတ်စု');
    expect(removed).not.toContain('Taunggyi');
  });

  it('legacy single-template, dash, no-template and planner texts are unaffected', () => {
    const single = '# Trip\n\n## Places\nTaunggyi\n\n#mood-good';
    const parsed = parseJournalTemplateGroups(single)!;
    expect(parsed.groups).toHaveLength(1);
    expect(parsed.groups[0].values[0]).toBe('Taunggyi');
    expect(parsed.extra).toContain('#mood-good');
    const dash = parseJournalTemplateGroups('# ဒီနေ့\n\n- ဖြစ်ခဲ့တာ — ဈေးသွား')!;
    expect(dash.groups[0].values[0]).toBe('ဈေးသွား');
    expect(parseJournalTemplateGroups('ဒီနေ့ ဈေးသွားခဲ့သည်။')).toBeNull();
    expect(parseJournalTemplateGroups('# My own heading\n\nhello')).toBeNull();
    // Section marker + planner marker survive a template add.
    const withMarkers = addJournalTemplateToText('Plan title\n#plan', 'daily', 'en');
    expect(withMarkers).toContain('#plan');
    const sectioned = setSectionInText(
      composeJournalTemplateGroups(parseJournalTemplateGroups(withMarkers)!, 'en'), 'work',
    );
    expect(sectioned).toContain('#section-work');
    expect(journalTagsOf({ text: sectioned })).toEqual([]);
  });

  it('editor: multi-select picker for new+edit, confirm before removing written section', () => {
    const editor = read('../../components/JournalEditorModal.tsx');
    expect(editor).toContain('data-journal-topic-picker'); // v7.7.35 unified picker
    expect(editor).toContain('journalAvailableTopics(text)'); // chosen topic button disappears
    expect(editor).toContain('data-journal-template-group={group.templateId}');
    expect(editor).toContain('data-journal-template-remove={group.templateId}');
    expect(editor).toContain('journalTemplateGroupHasText(parsed, templateId)');
    expect(editor).toContain('window.confirm(message)');
    // Picker is no longer new-entry only.
    expect(editor).not.toContain('data-journal-editor-templates');
  });
});

describe('v7.7.33 separate hashtag field', () => {
  it('inline tags lift into the field and never duplicate on round-trip', () => {
    const legacy = 'မိသားစုနဲ့ ခရီးသွားခဲ့သည် #မိသားစု #travel\n\n#mood-good #section-family';
    const lifted = extractJournalUserTags(legacy);
    expect(lifted.tags).toEqual(['မိသားစု', 'travel']);
    expect(lifted.text).not.toContain('#မိသားစု');
    expect(lifted.text).toContain('#mood-good');
    expect(lifted.text).toContain('#section-family');
    const saved = setJournalUserTagsInText(lifted.text, lifted.tags);
    expect(saved.match(/#မိသားစု/g)).toHaveLength(1);
    expect(saved.match(/#travel/g)).toHaveLength(1);
    const again = extractJournalUserTags(saved);
    expect(again.tags).toEqual(lifted.tags);
    expect(setJournalUserTagsInText(again.text, again.tags)).toBe(saved);
  });

  it('reserved markers are never user tags; input normalises', () => {
    for (const reserved of ['section-work', 'plan', 'plan-done', 'fav', 'mood-good', 'color-rose']) {
      expect(isReservedJournalTag(reserved)).toBe(true);
      expect(normalizeJournalTagInput(`#${reserved}`)).toBeNull();
    }
    expect(normalizeJournalTagInput(' #Family Trip ')).toBe('family-trip');
    expect(normalizeJournalTagInput('')).toBeNull();
    expect(journalTagsOf({ text: 'note #section-work #plan #family' })).toEqual(['family']);
  });

  it('search/filter by tag still works with field-saved tags', () => {
    const saved = setJournalUserTagsInText('# Trip\n\n## Places\nTaunggyi', ['travel', 'မိသားစု']);
    const entries = [entry(saved), entry('other note #work', 'e2')];
    expect(filterJournalEntries(entries, { tag: 'travel' }).map((e) => e.id)).toEqual(['e1']);
    expect(filterJournalEntries(entries, { query: 'taunggyi' }).map((e) => e.id)).toEqual(['e1']);
    expect(filterJournalEntries(entries, { tag: 'section-work' })).toEqual([]);
  });

  it('editor renders the tag field with chips, add and remove', () => {
    const editor = read('../../components/JournalEditorModal.tsx');
    for (const marker of [
      'data-journal-tag-field', 'data-journal-tag-input', 'data-journal-tag-add',
      'data-journal-tag-chip={tag}', 'data-journal-tag-remove={tag}',
      'extractJournalUserTags(rawStart)', 'setJournalUserTagsInText(inline.text, merged)',
    ]) {
      expect(editor).toContain(marker);
    }
  });
});

describe('v7.7.33 calendar one line + windows paths', () => {
  it('heading and month selector share one row, no stacking class', () => {
    const cal = read('../../components/SmartCalendarCard.tsx');
    expect(cal).toContain('data-calendar-header-row className="flex flex-row items-center');
    expect(cal).toContain('data-calendar-summary-heading');
    expect(cal).toContain('whitespace-nowrap');
    expect(cal).not.toContain('@[480px]:flex-row');
    expect(normalizeTestPath('src\\components\\SmartCalendarCard.tsx'))
      .toBe('src/components/SmartCalendarCard.tsx');
  });
});
