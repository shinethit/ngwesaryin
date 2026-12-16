// [v7.6.90] Sub-category icon inline at creation (Item 5):
// the existing picker is exported and reused in BOTH add
// rows; the icon travels in the add payload only when chosen;
// handlers, resolver fallback, gating and the dead
// handleSaveSubEdit are untouched.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import {
  DEFAULT_SUBCATEGORY_SEED_ICONS,
  resolveSubCategoryIconValue,
} from '../categoryIcons';

function normalizeTestPath(p: string): string {
  return p.replace(/\\/g, '/');
}
function src(rel: string): string {
  return readFileSync(new URL(normalizeTestPath(rel), import.meta.url), 'utf8').replace(/\r\n/g, '\n');
}

describe('resolveSubCategoryIconValue fallback (unified)', () => {
  it('an explicit icon wins, a default id falls back to its seed Lucide icon, unset falls back to the parent, then Tag', () => {
    expect(resolveSubCategoryIconValue({ id: 'x', icon: 'pic:sofa' } as any, { id: 'c', icon: 'Tag' })).toBe('pic:sofa');
    expect(resolveSubCategoryIconValue({ id: 'sub_sal_base' } as any, { id: 'c', icon: 'Tag' })).toBe(
      DEFAULT_SUBCATEGORY_SEED_ICONS.sub_sal_base,
    );
    expect(DEFAULT_SUBCATEGORY_SEED_ICONS.sub_sal_base).toBe('Banknote');
    expect(resolveSubCategoryIconValue({ id: 'unmapped_sub' } as any, { id: 'c', icon: 'Tag' })).toBe('Tag');
    expect(resolveSubCategoryIconValue(undefined, undefined)).toBe('Tag');
  });
});

describe('IconPickerGrid reuse (v7.6.90)', () => {
  it('the picker is exported from CategoriesView for reuse', () => {
    expect(src('../../components/CategoriesView.tsx')).toContain('export function IconPickerGrid({');
  });
  it('CategoryPickerModal imports the SAME picker (no second picker)', () => {
    const cpm = src('../../components/CategoryPickerModal.tsx');
    expect(cpm).toContain("import { IconPickerGrid } from './CategoriesView';");
    expect(cpm).toContain('data-testid="picker-add-icon-picker"');
  });
  it('the picker modal gets tabs from the shared picker, with no second tab bar', () => {
    const cpm = src('../../components/CategoryPickerModal.tsx');
    expect(cpm).not.toContain('role="tablist"');
    expect(cpm).not.toContain('PICKER_TABS');
    const cv = src('../../components/CategoriesView.tsx');
    expect(cv).toContain('export const PICKER_TABS');
  });
});

describe('picker add row carries the icon only when chosen (v7.6.90)', () => {
  const cpm = src('../../components/CategoryPickerModal.tsx');
  it('handleCreateSub spreads the icon conditionally and resets the state on add', () => {
    expect(cpm).toContain('...(newSubIcon ? { icon: newSubIcon } : {}),');
    expect(cpm).toContain("setNewSubName(''); setNewSubIcon(''); setAddingSubForCatId(null);");
  });
  it('cancel and row-open reset the icon state', () => {
    expect(cpm).toContain("setAddingSubForCatId(null); setNewSubName(''); setNewSubIcon('');");
    expect(cpm).toContain("setAddingSubForCatId(cat.id); setNewSubIcon('');");
  });
  it('the add row reuses the edit-modal label wording and parent-icon note', () => {
    expect(cpm).toContain("pick('အိုင်ကွန် ရွေးချယ်ရန်:', 'Select Icon:', lang)");
    expect(cpm).toContain("pick('အဓိက ကဏ္ဍအိုင်ကွန် သုံးနေပါတယ်', 'Using the parent category icon', lang)");
  });
  it('the Free locked add-sub row is unchanged', () => {
    expect(cpm).toContain('data-picker-locked-add-sub');
    expect(cpm).toContain("if (plan !== 'premium') { onOpenUpgrade(); return; }");
  });
});

describe('CategoriesView inline add row carries the icon only when chosen (v7.6.90)', () => {
  const cv = src('../../components/CategoriesView.tsx');
  it('handleAddInlineSub spreads the icon conditionally and resets it on add', () => {
    expect(cv).toContain('...(inlineSubIcons[categoryId] ? { icon: inlineSubIcons[categoryId] } : {}),');
    expect(cv).toContain("setInlineSubIcons((prev) => ({ ...prev, [categoryId]: '' }));");
  });
  it('the grid shows only while an add is being typed, with the same label wording', () => {
    expect(cv).toContain('data-testid="inline-sub-icon-picker"');
    expect(cv).toContain('{isPremium && inlineInputVal.trim() && (');
    expect(cv).toContain("pick('အိုင်ကွန် ရွေးချယ်ရန်:', 'Select Icon:', lang)");
  });
  it('the dead handleSaveSubEdit is untouched (still name-only, never revived)', () => {
    expect(cv).toContain('handleSaveSubEdit');
    const idx = cv.indexOf('const handleSaveSubEdit');
    expect(idx).toBeGreaterThan(0);
    const body = cv.slice(idx, cv.indexOf('};', idx) + 2);
    expect(body).toContain('isCustom');
    expect(body).not.toContain('icon:');
  });
  it('Windows backslash paths normalise to slash paths', () => {
    expect(normalizeTestPath('src\\components\\CategoriesView.tsx')).toBe('src/components/CategoriesView.tsx');
  });
});
