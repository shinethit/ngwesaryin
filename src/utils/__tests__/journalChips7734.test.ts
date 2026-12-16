// [v7.7.34] Even journal editor chips (user: buttons unevenly
// arranged) + hero deficit badge beside the Total Balance label
// + safe-to-spend lucky-cat icon.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';

const read = (rel: string) => readFileSync(new URL(rel, import.meta.url), 'utf8');
// Windows: paths fed to comparisons are separator-normalised.
const normalizeTestPath = (p: string) => p.replace(/\\/g, '/');

describe('v7.7.34 even journal chips', () => {
  const editor = read('../../components/JournalEditorModal.tsx');

  it('template, section and mood chips are equal-width grids', () => {
    // Templates + sections: 2 per row on phones, 3 wider.
    expect(editor.split('grid grid-cols-2 gap-1.5 sm:grid-cols-3').length - 1).toBe(2);
    // Moods: 3 per row on phones, 5 wider (one row).
    expect(editor).toContain('grid grid-cols-3 gap-1.5 sm:grid-cols-5');
    // Every chip fills its cell, centred, full tap height.
    expect(editor).toContain('min-h-11 w-full items-center justify-center');
    expect(editor.split('min-h-11 w-full rounded-full').length - 1).toBe(2);
    // No flex-wrap chip row remains for the three fixed groups;
    // colour swatches / format tools / tag chips keep theirs.
    expect(editor).not.toContain('flex flex-wrap gap-1.5">\n              {JOURNAL_TEMPLATES');
    expect(editor).not.toContain('flex flex-wrap gap-1.5">\n              {JOURNAL_SECTIONS');
    expect(editor).not.toContain('flex flex-wrap gap-1.5">\n              {JOURNAL_MOODS');
  });

  it('selected state and handlers are unchanged', () => {
    expect(editor).toContain('data-journal-editor-template={tpl.id}');
    expect(editor).toContain('aria-pressed={active}');
    expect(editor).toContain("onClick={() => toggleTemplate(tpl.id)}");
    expect(editor).toContain('{active ? \'✓ \' : \'\'}{my ? tpl.my : tpl.en}');
    expect(editor).toContain('onClick={() => setSection(s.id)}');
    expect(editor).toContain('toggleMoodInText(text, active ? null : mood.id)');
    // Colour swatches stay equal 44px squares.
    expect(editor).toContain('flex h-11 w-11 items-center justify-center rounded-full ring-2');
  });
});

describe('v7.7.34 hero badge + lucky cat', () => {
  const dash = read('../../components/Dashboard.tsx');
  const safe = read('../../components/SafeToSpendCard.tsx');

  it('health badge sits beside the Total Balance label, advice below', () => {
    const label = dash.indexOf('data-hero-balance-label');
    const badge = dash.indexOf('data-hero-health-badge');
    const advice = dash.indexOf('data-hero-health-advice');
    expect(label).toBeGreaterThan(-1);
    expect(badge).toBeGreaterThan(label);
    expect(advice).toBeGreaterThan(badge);
    // Badge appears exactly once (moved, not duplicated).
    expect(dash.split('data-hero-health-badge').length - 1).toBe(1);
    expect(dash).toContain('heroHealth.shortTitle');
    expect(dash).toContain('textOf(heroHealth.advice, lang)');
  });

  it('safe-to-spend icon is the lucky cat in both variants', () => {
    expect(safe).toContain("import { Cat } from 'lucide-react';");
    expect(safe).not.toContain('PiggyBank');
    expect(safe.split('data-safe-to-spend-icon="lucky-cat"').length - 1).toBe(2);
    expect(safe.split('<Cat className=').length - 1).toBe(2);
    expect(normalizeTestPath('src\\components\\SafeToSpendCard.tsx'))
      .toBe('src/components/SafeToSpendCard.tsx');
  });
});
