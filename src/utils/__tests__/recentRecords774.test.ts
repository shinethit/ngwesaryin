// [v7.7.4] Recent Records icon + category/subcategory regression
// (user bug 2026-12-14): the home recent list read only
// category.icon with no categoryId and ignored the subcategory's
// own icon, and its title showed only the subcategory. It must
// render the exact set icon through the same path as the entry
// form / records list, and show Category · Subcategory.
// Source reads use URL paths (Windows-safe: no path comparisons).
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { resolveSubCategoryIconValue } from '../categoryIcons';

const DASH = readFileSync(
  new URL('../../components/Dashboard.tsx', import.meta.url),
  'utf8',
);

describe('recent records icon + names (v7.7.4)', () => {
  it('renders the resolved subcategory icon, else the category tile with id', () => {
    expect(DASH).toContain('resolveSubCategoryIconValue(subCategory, category)');
    expect(DASH).toContain('categoryId: category?.id, icon: category?.icon');
    expect(DASH).toContain('<CategoryTile');
    // The old fallback-only read is gone.
    expect(DASH).not.toContain("category?.icon || 'Circle'");
  });

  it('title shows category and subcategory together', () => {
    expect(DASH).toContain(
      "nameOf(category, lang) + (subCategory ? ' · ' + nameOf(subCategory, lang) : '')",
    );
  });

  it('animated and legacy pic: set icons resolve verbatim (pic: renders as mapped Lucide)', () => {
    expect(
      resolveSubCategoryIconValue(
        { id: 's1', name: 'x', nameEn: 'x', icon: 'anim:bell' },
        { id: 'cat_food', icon: 'Utensils' },
      ),
    ).toBe('anim:bell');
    expect(
      resolveSubCategoryIconValue(
        { id: 's2', name: 'x', nameEn: 'x', icon: 'pic:sofa' },
        { id: 'cat_home', icon: 'Home' },
      ),
    ).toBe('pic:sofa');
    // No subcategory icon: the parent set icon propagates.
    expect(
      resolveSubCategoryIconValue(
        { id: 'unmapped_sub', name: 'x', nameEn: 'x' },
        { id: 'cat_custom', icon: 'Coffee' },
      ),
    ).toBe('Coffee');
  });

  it('calendar summary sits above the selected-day records', () => {
    const cal = DASH.indexOf('SMART CALENDAR');
    const recent = DASH.indexOf('SELECTED-DAY RECORDS'); // [v7.7.11]
    expect(cal).toBeGreaterThan(-1);
    expect(recent).toBeGreaterThan(cal);
  });
});
