// [v7.7.34] Even journal editor chips (user: buttons unevenly
// arranged) + hero deficit badge beside the Total Balance label
// + safe-to-spend lucky-cat icon.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';

const read = (rel: string) => readFileSync(new URL(rel, import.meta.url), 'utf8');
// Windows: paths fed to comparisons are separator-normalised.
const normalizeTestPath = (p: string) => p.replace(/\\/g, '/');

describe('v7.7.34 even journal chips (v7.7.35 merged picker)', () => {
  const editor = read('../../components/JournalEditorModal.tsx');

  it('the one topic picker is an equal-width grid; mood is a slider', () => {
    // v7.7.35: section + template grids merged into ONE topic
    // grid (2 per row phones, 3 wider); mood chips became the
    // gradient slider, so no mood chip grid remains.
    expect(editor.split('grid grid-cols-4 gap-1').length - 1).toBe(2); // v7.7.41: topics + more-tools menu;
    expect(editor).toContain('data-journal-topic-picker');
    expect(editor).toContain('data-journal-mood-slider');
    expect(editor).not.toContain('data-journal-mood-option');
    expect(editor).not.toContain('data-journal-section-option');
    expect(editor).not.toContain('data-journal-editor-template=');
    // Every topic chip fills its cell, centred, full tap height.
    expect(editor).toContain('flex min-h-11 w-full min-w-0 flex-col items-center justify-center');
    // v7.7.41: colour swatches are square palette cells (>=40px).
    expect(editor).toContain('flex aspect-square w-full items-center justify-center rounded-md');
  });

  it('chosen topic button disappears; handlers are wired', () => {
    expect(editor).toContain('data-journal-topic-option={topic.id}');
    expect(editor).toContain('journalAvailableTopics(text)');
    expect(editor).toContain('onClick={() => toggleTopic(topic.id)}');
    expect(editor).toContain('toggleMoodInText(text, mood.id)');
    expect(normalizeTestPath('src\\components\\JournalEditorModal.tsx'))
      .toBe('src/components/JournalEditorModal.tsx');
  });
});

describe('v7.7.34 hero badge + lucky cat', () => {
  const dash = read('../../components/Dashboard.tsx');
  const safe = read('../../components/SafeToSpendCard.tsx');

  it('negative badge sits beside the Total Balance label; health removed (v7.7.38)', () => {
    const label = dash.indexOf('data-hero-balance-label');
    const badge = dash.indexOf('data-hero-negative-badge');
    const advice = dash.indexOf('data-hero-health-advice');
    expect(label).toBeGreaterThan(-1);
    expect(badge).toBeGreaterThan(label);
    expect(advice).toBe(-1);
    // Badge appears exactly once (moved, not duplicated).
    expect(dash.split('data-hero-negative-badge').length - 1).toBe(1);
    expect(dash).not.toContain('heroHealth');
    expect(dash).toContain('totalWalletBalance < 0');
  });

  it('safe-to-spend icon is the doll in both variants (v7.7.78)', () => {
    expect(safe).not.toContain('lucide-react');
    expect(safe).not.toContain('PiggyBank');
    expect(safe.split('data-safe-to-spend-icon="pyit-taing-htaung"').length - 1).toBe(2);
    expect(safe.split('src="/mascots/doll.png"').length - 1).toBe(2);
    expect(normalizeTestPath('src\\components\\SafeToSpendCard.tsx'))
      .toBe('src/components/SafeToSpendCard.tsx');
  });
});
