import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import type { JournalEntry } from '../../types';
import {
  JOURNAL_SECTIONS, buildJournalExportJson, buildJournalExportMarkdown,
  filterJournalEntries, journalDisplayText, journalSectionCounts,
  journalSectionOf, journalTagsOf, parseJournalMarkdown, setSectionInText,
} from '../journalInsights';
import {
  DEFAULT_CATEGORY_SEED_ICONS, DEFAULT_SUBCATEGORY_SEED_ICONS,
  resolveSubCategoryIconValue,
} from '../categoryIcons';
import {
  AVAILABLE_CATEGORY_ICONS, resolveLucideCategoryIcon,
} from '../../components/CategoryIcon';
import { INITIAL_CATEGORIES } from '../../data/initialData';
import { CURRENT_APP_VERSION, CURRENT_BUILD_NUMBER } from '../../data/versionMeta';
import { PICKER_TABS, initialIconPickerTab } from '../../components/CategoriesView';

// Windows-path safety: every path comparison in this file goes
// through norm(), and the backslash case is unit-tested directly
// (a Linux-only run cannot catch Windows separators).
const norm = (p: string) => p.split('\\').join('/');
const src = (rel: string) => readFileSync(join(process.cwd(), norm(rel)), 'utf8');

const entry = (id: string, date: string, text: string): JournalEntry => ({
  id, userId: 'u1', date, text, createdAt: 1, updatedAt: 1, revision: 1,
});
const entries = [
  entry('legacy', '2026-12-15', 'ဒီနေ့ မှတ်စု #မိသားစု'),
  entry('work1', '2026-12-15', 'အစည်းအဝေး #အလုပ် #color-sky #section-work'),
  entry('health1', '2026-12-14', 'လမ်းလျှောက် #ကျန်းမာရေး #section-health'),
  entry('work2', '2026-12-13', 'အစီရင်ခံစာ #အလုပ် #section-work'),
];

describe('v7.7.31 journal sections', () => {
  it('fixed section set, legacy entries default to daily', () => {
    expect(JOURNAL_SECTIONS.map((s) => s.id)).toEqual(
      ['daily', 'work', 'health', 'family', 'thoughts', 'gratitude']);
    expect(journalSectionOf(entries[0])).toBe('daily');
    expect(journalSectionOf(entries[1])).toBe('work');
    expect(journalSectionOf({ text: 'x #section-unknown' })).toBe('daily');
  });
  it('set/move section; default writes no marker', () => {
    expect(setSectionInText('hello', 'work')).toBe('hello #section-work');
    expect(setSectionInText('hello #section-work', 'health')).toBe('hello #section-health');
    expect(setSectionInText('hello #section-work', 'daily')).toBe('hello');
    expect(setSectionInText('hello', 'daily')).toBe('hello');
  });
  it('section marker is reserved, not an ordinary tag, never displayed', () => {
    expect(journalTagsOf(entries[1])).toEqual(['အလုပ်']);
    expect(journalDisplayText(entries[1])).not.toContain('#section');
  });
  it('counts per section, zero-filled', () => {
    const counts = Object.fromEntries(
      journalSectionCounts(entries).map(({ section, count }) => [section.id, count]));
    expect(counts).toEqual({ daily: 1, work: 2, health: 1, family: 0, thoughts: 0, gratitude: 0 });
  });
  it('filter by section combines with search/tag/colour', () => {
    expect(filterJournalEntries(entries, { section: 'work' }).map((e) => e.id))
      .toEqual(['work1', 'work2']);
    expect(filterJournalEntries(entries, { section: 'work', query: 'အစီရင်ခံစာ' }).map((e) => e.id))
      .toEqual(['work2']);
    expect(filterJournalEntries(entries, { section: 'work', tag: 'အလုပ်', color: 'sky' }).map((e) => e.id))
      .toEqual(['work1']);
    expect(filterJournalEntries(entries, { query: 'လမ်းလျှောက်' }).map((e) => e.id))
      .toEqual(['health1']);
  });
  it('export carries the section', () => {
    expect(buildJournalExportMarkdown(entries)).toContain('Section: work');
    const json = JSON.parse(buildJournalExportJson(entries));
    expect(json.find((e: { id: string }) => e.id === 'legacy').section).toBe('daily');
  });
});

describe('v7.7.31 markdown quote/checklist/link', () => {
  it('parses quote, checklist and https link', () => {
    const lines = parseJournalMarkdown('> ကိုးကား\n- [ ] လုပ်စရာ\n- [x] ပြီးပြီ\n[လင့်ခ်](https://example.com) ကြည့်ပါ');
    expect(lines[0].kind).toBe('quote');
    expect(lines[1]).toMatchObject({ kind: 'check', checked: false });
    expect(lines[2]).toMatchObject({ kind: 'check', checked: true });
    expect(lines[3].spans[0]).toEqual({ text: 'လင့်ခ်', href: 'https://example.com' });
  });
  it('non-http links stay plain text (no href)', () => {
    const lines = parseJournalMarkdown('[x](javascript:alert(1))');
    expect(lines[0].spans.every((s) => !s.href)).toBe(true);
  });
});

describe('v7.7.31 journal simplify UI (source)', () => {
  const view = src('src/components/JournalView.tsx');
  const editor = src('src/components/JournalEditorModal.tsx');
  it('first viewport: section tabs + search before entries, panels disclosed', () => {
    expect(view.indexOf('data-journal-section-tabs')).toBeLessThan(view.indexOf('data-journal-search'));
    expect(view.indexOf('data-journal-search')).toBeLessThan(view.indexOf('data-journal-entry-id'));
    expect(view).toContain("panel === 'tools'");
    expect(view).toContain("panel === 'stats'");
    expect(view).toContain("panel === 'pin'");
    // every pre-existing feature stays reachable
    for (const attr of ['data-journal-prompt', 'data-journal-templates', 'data-journal-tag-cloud',
      'data-journal-color-filter', 'data-journal-export-formats', 'data-journal-calendar',
      'data-journal-pin-settings', 'data-journal-on-this-day', 'data-journal-streak',
      'data-journal-mood-filter', 'data-journal-bookmarked-filter', 'data-journal-search-all']) {
      expect(view, attr).toContain(attr);
    }
  });
  it('colour controls are swatches only (names in aria-labels)', () => {
    // editor swatch button renders a dot span, no colour-name text node
    const swatch = editor.slice(editor.indexOf('data-journal-color-option'));
    expect(swatch.slice(0, 700)).not.toContain('>{my ? color.my : color.en}');
    expect(swatch.slice(0, 700)).toContain('title={my ? color.my : color.en}');
    expect(editor).toContain('aria-label={my ? `${color.my} အရောင်`');
    expect(view).toContain('data-journal-color-filter-item');
    expect(view).not.toContain('{my ? color.my : color.en} · {count}');
  });
  it('formatting toolbar is icons only with aria-labels', () => {
    for (const id of ['bold', 'italic', 'heading', 'list', 'checklist', 'quote', 'link']) {
      expect(editor).toContain(`id: '${id}'`);
    }
    expect(editor).toContain('data-journal-format={tool.id}');
    expect(editor).toContain('aria-label={tool.label}');
    expect(editor).not.toContain('{tool.label}\n              </button>');
  });
  it('editor section picker + marker kept out of textarea', () => {
    expect(editor).toContain('data-journal-section-option={s.id}');
    expect(editor).toContain('composeJournalText(placeValue, setJournalUserTagsInText(inline.text, merged))');
  });
});

describe('v7.7.31 dashboard quick-access fold + calendar header (source)', () => {
  const dash = src('src/components/Dashboard.tsx');
  const cal = src('src/components/SmartCalendarCard.tsx');
  it('no full-line minimal button; toggle beside heading folds grid', () => {
    expect(dash).not.toContain("min-h-[44px] px-3 py-1.5 rounded-full border border-slate-200 bg-white text-xs font-bold text-slate-600");
    expect(dash).toContain('data-quick-access-toggle');
    expect(dash).toContain('aria-expanded={!minimalMode}');
    expect(dash).toContain("gridTemplateRows: minimalMode ? '0fr' : '1fr'");
    expect(dash).toContain('loadMinimalMode');
    expect(dash).toContain('saveMinimalMode');
    // heading row comes before the grid
    expect(dash.indexOf('data-quick-access-toggle')).toBeLessThan(dash.indexOf('data-quick-access-grid'));
  });
  it('calendar heading + month selector: ONE line at every width', () => {
    // [v7.7.33] User rejected the narrow-card two-row stack:
    // heading + selector share one row on phones too, with a
    // compact heading and a flexing selector.
    expect(cal).toContain('data-calendar-header-row className="flex flex-row items-center');
    expect(cal).not.toContain('flex flex-col gap-1.5 @[480px]:flex-row');
    expect(cal).toContain('data-calendar-month-selector');
    expect(cal).toContain('flex min-w-0 flex-1 items-center');
    expect(cal).not.toContain('min-w-[148px]');
    expect(cal).toContain('data-calendar-summary-heading');
    expect(cal).toContain('data-calendar-month-heading');
    // Compact month title (ဒီဇင်ဘာ 2026), not the long form.
    expect(cal).toContain("'{1} {0}', '{2} {0}'");
    expect(cal).not.toContain('{0} ခုနှစ်၊ {1}');
  });
});

describe('v7.7.31 radial journal + savings (source)', () => {
  const nav = src('src/components/motion/PlayfulBottomNav.tsx');
  const app = src('src/App.tsx');
  it('five radial actions incl. journal + savings', () => {
    for (const id of ['journal', 'income', 'debt', 'expense', 'savings']) {
      expect(nav).toContain(`id: '${id}'`);
    }
    expect(nav).toContain('data-radial-action={action.id}');
    expect(nav).toContain("pick('နေ့စဉ်မှတ်စု', 'Daily Notes journal', lang)");
    expect(nav).toContain("pick('ငွေစု', 'Savings', lang)");
  });
  it('journal respects opt-in; savings scrolls to pots', () => {
    expect(app).toContain('handleOpenJournalFromRadial');
    expect(app).toContain("document.querySelector('[data-journal-discover]')");
    expect(app).toContain('handleOpenSavingsFromRadial');
    expect(app).toContain("document.getElementById('savings-pots-section')");
    expect(app).toContain('onOpenJournal={handleOpenJournalFromRadial}');
    expect(app).toContain('onOpenSavings={handleOpenSavingsFromRadial}');
  });
});

describe('icon picker unified: Live / Black & white', () => {
  it('live / mono tabs only; pic: and empty open mono', () => {
    expect(PICKER_TABS.map((t) => t.key)).toEqual(['live', 'mono']);
    expect(PICKER_TABS.map((t) => t.labelMy)).toEqual(['လှုပ်ရှားသော', 'အဖြူအမည်း']);
    expect(initialIconPickerTab('anim:heart')).toBe('live');
    expect(initialIconPickerTab('pic:food')).toBe('mono');
    expect(initialIconPickerTab('')).toBe('mono');
    expect(initialIconPickerTab('Coffee')).toBe('mono');
  });
  it('picker renders animated + Lucide sections; tile has no pictorial branch', () => {
    const cats = src('src/components/CategoriesView.tsx');
    expect(cats).not.toContain('PICTORIAL_ICON_GROUPS');
    expect(cats).not.toContain("activeTab === 'color'");
    expect(cats).toContain('AnimatedPickerSection');
    expect(cats).toContain('CATEGORY_ICON_GROUPS.map');
    const icon = src('src/components/CategoryIcon.tsx');
    expect(icon).toContain('parseAnimatedValue');
    expect(icon).toContain('tileBackground');
    expect(icon).not.toContain('pictorialIconUrl');
    expect(icon).not.toContain('<img');
  });
});

describe('default category seed icons, custom preserved (unified)', () => {
  it('every default category + sub-category seed resolves to a real rendered Lucide name', () => {
    expect(Object.keys(DEFAULT_CATEGORY_SEED_ICONS)).toHaveLength(17);
    expect(Object.keys(DEFAULT_SUBCATEGORY_SEED_ICONS)).toHaveLength(54);
    const rendered = new Set([
      ...AVAILABLE_CATEGORY_ICONS,
      ...[...src('src/components/CategoryIcon.tsx').matchAll(/case '(\w+)':/g)].map((m) => m[1]),
      'MoreHorizontal',
    ]);
    for (const cat of INITIAL_CATEGORIES) {
      const catResolved = resolveLucideCategoryIcon('', cat.id);
      expect(catResolved, cat.id).toBe(DEFAULT_CATEGORY_SEED_ICONS[cat.id]);
      expect(rendered.has(catResolved), `${cat.id} -> ${catResolved}`).toBe(true);
      for (const sub of cat.subCategories) {
        const subResolved = resolveSubCategoryIconValue(
          { id: sub.id, name: 'x', nameEn: 'x' }, { id: cat.id, icon: cat.icon });
        expect(subResolved, sub.id).toBe(DEFAULT_SUBCATEGORY_SEED_ICONS[sub.id]);
        expect(rendered.has(subResolved), `${sub.id} -> ${subResolved}`).toBe(true);
      }
    }
  });
  it('seed maps mirror INITIAL_CATEGORIES exactly', () => {
    for (const cat of INITIAL_CATEGORIES) {
      expect(DEFAULT_CATEGORY_SEED_ICONS[cat.id]).toBe(cat.icon);
      for (const sub of cat.subCategories) {
        if (sub.icon) expect(DEFAULT_SUBCATEGORY_SEED_ICONS[sub.id]).toBe(sub.icon);
      }
    }
  });
  it('seeded/legacy defaults get the seed Lucide icon; custom choices win', () => {
    // still on seed / empty / emoji -> seed Lucide icon
    expect(resolveLucideCategoryIcon('Utensils', 'cat_food')).toBe('Utensils');
    expect(resolveLucideCategoryIcon('', 'cat_food')).toBe('Utensils');
    expect(resolveLucideCategoryIcon('🍔', 'cat_food')).toBe('Utensils');
    expect(resolveLucideCategoryIcon('', 'cat_utilities')).toBe('Home');
    // user's own Lucide choice -> preserved (no seed mask)
    expect(resolveLucideCategoryIcon('Coffee', 'cat_food')).toBe('Coffee');
    // legacy pic: maps to Lucide; animated keeps its branch
    expect(resolveLucideCategoryIcon('pic:pizza', 'cat_food')).toBe('Pizza');
    expect(resolveLucideCategoryIcon('anim:heart', 'cat_food')).toBe('Sparkles');
    // custom category: own icon preserved, empty -> Tag
    expect(resolveLucideCategoryIcon('Coffee', 'cat_custom_1')).toBe('Coffee');
    expect(resolveLucideCategoryIcon('', 'cat_custom_1')).toBe('Tag');
  });
  it('sub-category custom preserved, seed resolves to seed Lucide', () => {
    const parent = { id: 'cat_food', icon: 'Utensils' };
    expect(resolveSubCategoryIconValue(
      { id: 'sub_food_coffee', name: 'x', nameEn: 'x', icon: 'Coffee' }, parent)).toBe('Coffee');
    expect(resolveSubCategoryIconValue(
      { id: 'sub_food_coffee', name: 'x', nameEn: 'x' }, parent)).toBe('Coffee');
    expect(resolveSubCategoryIconValue(
      { id: 'sub_food_coffee', name: 'x', nameEn: 'x', icon: 'Pizza' }, parent)).toBe('Pizza');
    expect(resolveSubCategoryIconValue(
      { id: 'sub_food_coffee', name: 'x', nameEn: 'x', icon: 'anim:heart' }, parent)).toBe('anim:heart');
    expect(resolveSubCategoryIconValue(
      { id: 'sub_tf_out', name: 'x', nameEn: 'x' }, { id: 'cat_transfer', icon: 'ArrowLeftRight' })).toBe('ArrowLeftRight');
  });
});

describe('v7.7.31 version + windows paths', () => {
  it('version lockstep', () => {
    expect(CURRENT_APP_VERSION).toBe('v7.7.35');
    expect(CURRENT_BUILD_NUMBER).toBe(444);
  });
  it('path normalisation handles Windows backslashes', () => {
    expect(norm('src\\components\\JournalView.tsx')).toBe('src/components/JournalView.tsx');
    expect(norm(relative(process.cwd(), join(process.cwd(), 'src', 'App.tsx')))).toBe('src/App.tsx');
  });
});
