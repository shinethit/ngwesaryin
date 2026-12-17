// [v7.7.31] Planner discoverability, journal sheet pin,
// safe-to-spend merged into Hero, top buttons removed.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';

const read = (rel: string) => readFileSync(new URL(rel, import.meta.url), 'utf8');
// Windows: paths fed to comparisons are separator-normalised.
const normalizeTestPath = (p: string) => p.replace(/\\/g, '/');

describe('v7.7.31 wiring', () => {
  const journal = read('../../components/JournalView.tsx');
  const editor = read('../../components/JournalEditorModal.tsx');
  const dash = read('../../components/Dashboard.tsx');
  const safe = read('../../components/SafeToSpendCard.tsx');
  const hook = read('../../hooks/useSheetViewport.ts');

  it('windows backslash paths normalise before comparison', () => {
    expect(normalizeTestPath('src\\components\\JournalView.tsx')).toBe('src/components/JournalView.tsx');
  });

  it('Planner is a main tab under the header, before section tabs/search', () => {
    const tabs = journal.indexOf('data-journal-main-tabs');
    expect(tabs).toBeGreaterThan(-1);
    expect(tabs).toBeLessThan(journal.indexOf('data-journal-section-tabs'));
    expect(tabs).toBeLessThan(journal.indexOf('data-journal-search'));
    // exactly one planner toggle (the buried chip is gone)
    expect(journal.split('data-journal-planner-toggle').length - 1).toBe(1);
    expect(journal).toContain('data-journal-tab-notes');
    // panel renders right after the tabs, before section tabs
    const panel = journal.indexOf('data-journal-planner="true"');
    expect(panel).toBeGreaterThan(tabs);
    expect(panel).toBeLessThan(journal.indexOf('data-journal-section-tabs'));
  });

  it('journal editor sheet is viewport-pinned with body scroll lock', () => {
    expect(editor).toContain('useSheetViewport(isOpen)');
    expect(editor).toContain('style={sheetStyle}');
    expect(editor).toContain('env(safe-area-inset-bottom)');
    expect(hook).toContain("body.style.overflow = 'hidden';");
    expect(hook).toContain('window.visualViewport');
    expect(hook).not.toContain('offsetTop'); // v7.7.35: never chase vv scroll/offset
    // same-pattern sheets fixed too
    expect(read('../../components/ContextualHelpSheet.tsx')).toContain('useSheetViewport(helpOpen)');
    expect(read('../../components/MonthPickerSheet.tsx')).toContain('useSheetViewport(open)');
  });

  it('safe-to-spend lives inside the Hero exactly once, calculation shared', () => {
    expect(dash.split('<SafeToSpendCard').length - 1).toBe(1);
    expect(dash).toContain('variant="hero"');
    const hero = dash.indexOf('HERO (Royal Violet');
    const card = dash.indexOf('<SafeToSpendCard');
    const budget = dash.indexOf('<CurrentMonthBudgetSummaryCard');
    expect(card).toBeGreaterThan(hero);
    expect(card).toBeLessThan(budget);
    expect(safe).toContain("variant === 'hero'");
    expect(safe).toContain('monthIncome - monthExpense');
  });

  it('top Income/Expense/Debt buttons and orphan props are gone', () => {
    expect(dash).not.toContain('data-quick-actions');
    expect(dash).not.toContain('onAddTransaction');
    expect(dash).not.toContain('onAddDebt');
    // + menu still covers all five
    const nav = read('../../components/motion/PlayfulBottomNav.tsx');
    for (const id of ['income', 'expense', 'debt', 'journal', 'savings']) {
      expect(nav).toContain(`id: '${id}'`);
    }
  });
});

import {
  parseJournalTemplateBoxes,
  composeJournalTemplateBoxes,
  JOURNAL_TEMPLATES,
} from '../journalInsights';

describe('v7.7.31 template boxes', () => {
  it('round-trips every template, empty boxes save no noise', () => {
    for (const tpl of JOURNAL_TEMPLATES) {
      const values = tpl.fieldsMy.map((_, i) => (i === 1 ? '' : `value-${i}`));
      const text = composeJournalTemplateBoxes(tpl.id, values, 'my', '#mood-good');
      expect(text).not.toContain('—');
      expect(text).not.toContain(`## ${tpl.fieldsMy[1]}`);
      const parsed = parseJournalTemplateBoxes(text);
      expect(parsed?.templateId).toBe(tpl.id);
      expect(parsed?.values).toEqual(values);
      expect(parsed?.extra).toContain('#mood-good');
    }
  });

  it('old dash-template entries parse into the same boxes', () => {
    const old = '# ဒီနေ့\n\n- ဖြစ်ခဲ့တာ — ဈေးသွားခဲ့သည်\n- ခံစားရတာ — ကောင်းတယ်\n- သင်ယူလိုက်ရတာ — \n- မနက်ဖြန် — အစည်းအဝေး';
    const parsed = parseJournalTemplateBoxes(old);
    expect(parsed?.templateId).toBe('daily');
    expect(parsed?.values).toEqual(['ဈေးသွားခဲ့သည်', 'ကောင်းတယ်', '', 'အစည်းအဝေး']);
    const gratitude = parseJournalTemplateBoxes('# Grateful for\n\n- family\n- health\n- ');
    expect(gratitude?.values).toEqual(['family', 'health', '']);
  });

  it('free text never matches; multi-line box values survive', () => {
    expect(parseJournalTemplateBoxes('ဒီနေ့ ဈေးသွားခဲ့သည်။ ပျော်တယ်။')).toBeNull();
    expect(parseJournalTemplateBoxes('# My own heading\n\nhello')).toBeNull();
    const text = composeJournalTemplateBoxes('daily', ['line1\nline2', '', '', ''], 'en');
    expect(parseJournalTemplateBoxes(text)?.values[0]).toBe('line1\nline2');
  });

  it('editor renders boxes, plain-text toggle, toolbar scoped out', () => {
    const editor = read('../../components/JournalEditorModal.tsx');
    expect(editor).toContain('data-journal-template-boxes');
    expect(editor).toContain('data-journal-template-box={i}');
    expect(editor).toContain('data-journal-boxes-to-text');
    expect(editor).toContain('{!boxes && (');
  });
});

import { applyJournalTemplate } from '../journalInsights';

describe('v7.7.31 regen: guest Debt crash + template append', () => {
  it('ConfirmDialog runs every hook before its closed early-return', () => {
    const src = read('../../components/ConfirmDialog.tsx');
    const earlyReturn = src.indexOf('if (!isOpen) return null;');
    expect(earlyReturn).toBeGreaterThan(-1);
    for (const hook of ['React.useState', 'React.useRef', 'React.useEffect', 'useDialogFocus', 'React.useId']) {
      const at = src.indexOf(hook);
      expect(at, hook).toBeGreaterThan(-1);
      expect(at, hook).toBeLessThan(earlyReturn);
      // no second call hiding after the return
      expect(src.indexOf(hook, earlyReturn), hook).toBe(-1);
    }
  });

  it('sibling modals have no hooks after their isOpen early-return', () => {
    for (const rel of [
      '../../components/DebtModal.tsx',
      '../../components/TransactionModal.tsx',
      '../../components/JournalEditorModal.tsx',
      '../../components/PremiumModal.tsx',
      '../../components/RepaymentModal.tsx',
    ]) {
      const src = read(rel);
      const at = src.search(/\n  if \(!isOpen[^\n]*return null;/);
      expect(at, rel).toBeGreaterThan(-1);
      const after = src.slice(at);
      expect(after, rel).not.toMatch(/\n  (const|let) [^\n]*\b(useState|useEffect|useRef|useMemo|useCallback)\(/);
      expect(after, rel).not.toMatch(/\n  React\.use(State|Effect|Ref|Memo|Callback)\(/);
    }
  });

  it('tapping a template preserves typed free text beside the boxes', () => {
    // [v7.7.33] Free text stays its own note above the template
    // section instead of being moved into the first box.
    const typed = 'ဒီနေ့ ဈေးသွားခဲ့သည်။\nပျော်တယ်။';
    const applied = applyJournalTemplate(typed, 'daily', 'my');
    expect(applied).toContain(typed);
    const parsed = parseJournalTemplateBoxes(applied);
    expect(parsed?.templateId).toBe('daily');
    expect(parsed?.values).toEqual(['', '', '', '']);
  });

  it('template apply: empty stays empty, tags kept, same no-op, adding keeps both sections', () => {
    const fresh = applyJournalTemplate('', 'work', 'en');
    expect(parseJournalTemplateBoxes(fresh)?.values).toEqual(['', '', '']);
    const tagged = applyJournalTemplate('hello world\n#mood-good', 'daily', 'en');
    expect(tagged).toContain('hello world');
    expect(tagged).toContain('#mood-good');
    const filled = composeJournalTemplateBoxes('daily', ['a', 'b', '', ''], 'en');
    expect(applyJournalTemplate(filled, 'daily', 'en')).toBe(filled);
    // [v7.7.33] Adding work beside daily keeps daily's boxes as
    // their own section (previously collapsed into work box 1).
    const combined = applyJournalTemplate(filled, 'work', 'en');
    expect(combined).toContain('## What happened\na');
    expect(combined).toContain('## How I felt\nb');
    expect(combined).toContain('# Work');
  });

  it('editor template tap adds/removes one section, never bare replace', () => {
    const editor = read('../../components/JournalEditorModal.tsx');
    expect(editor).toContain('addJournalTemplateToText(text, templateId');
    expect(editor).toContain('removeJournalTemplateFromText(text, templateId');
    expect(editor).not.toContain("composeJournalTemplateBoxes(tpl.id, tpl.fieldsMy.map(() => '')");
  });
});
