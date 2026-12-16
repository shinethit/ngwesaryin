// Sub-category icons (unified): the resolver (own icon wins incl.
// pic:/anim: passthrough, else the default sub-category's seed
// Lucide icon, else the parent icon / parent seed, else Tag), the
// seed map's consistency with the seed data in initialData.ts, the
// shared picker in CategoriesView, and the render-site wiring.
// Source reads use `new URL` — NO path comparisons.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import {
  DEFAULT_SUBCATEGORY_SEED_ICONS,
  resolveSubCategoryIconValue,
} from '../categoryIcons';
import {
  AVAILABLE_CATEGORY_ICONS,
  resolveLucideCategoryIcon,
} from '../../components/CategoryIcon';
import { INITIAL_CATEGORIES } from '../../data/initialData';

const SRC = (rel: string) => readFileSync(new URL(rel, import.meta.url), 'utf8');

// Sub-categories with no icon in the seed data: their seed Lucide
// icon comes from DEFAULT_SUBCATEGORY_SEED_ICONS on read.
const FALLBACK_IDS = ['sub_tf_out', 'sub_tf_in', 'sub_veh_tire', 'sub_exp_misc'];

const PARENT_PIC = { id: 'cat_food', icon: 'pic:food' };
const PARENT_LUCIDE = { id: 'cat_custom_1', icon: 'Coffee' };

const RENDERED_LUCIDE_NAMES = new Set([
  ...AVAILABLE_CATEGORY_ICONS,
  ...[...SRC('../../components/CategoryIcon.tsx').matchAll(/case '(\w+)':/g)].map((m) => m[1]),
  'MoreHorizontal',
]);

describe('resolveSubCategoryIconValue', () => {
  it('own pic: icon wins over the seed and the parent (renders as mapped Lucide)', () => {
    expect(
      resolveSubCategoryIconValue(
        { id: 'sub_food_breakfast', name: 'x', nameEn: 'x', icon: 'pic:coffee-cup' },
        PARENT_PIC,
      ),
    ).toBe('pic:coffee-cup');
    expect(resolveLucideCategoryIcon('pic:coffee-cup')).toBe('Coffee');
  });

  it('own lucide and anim: icons win over the seed and the parent', () => {
    expect(
      resolveSubCategoryIconValue(
        { id: 'sub_food_breakfast', name: 'x', nameEn: 'x', icon: 'Pizza' },
        PARENT_PIC,
      ),
    ).toBe('Pizza');
    expect(
      resolveSubCategoryIconValue(
        { id: 'sub_food_breakfast', name: 'x', nameEn: 'x', icon: 'anim:heart' },
        PARENT_PIC,
      ),
    ).toBe('anim:heart');
  });

  it('unset, seeded or emoji icon on a default sub-category resolves to its seed Lucide icon', () => {
    expect(
      resolveSubCategoryIconValue(
        { id: 'sub_food_breakfast', name: 'x', nameEn: 'x' },
        PARENT_PIC,
      ),
    ).toBe('Egg');
    expect(
      resolveSubCategoryIconValue(
        { id: 'sub_veh_fuel', name: 'x', nameEn: 'x', icon: 'Fuel' },
        PARENT_PIC,
      ),
    ).toBe('Fuel');
    expect(
      resolveSubCategoryIconValue(
        { id: 'sub_food_coffee', name: 'x', nameEn: 'x', icon: '☕' },
        PARENT_PIC,
      ),
    ).toBe('Coffee');
    expect(
      resolveSubCategoryIconValue(
        { id: 'sub_tf_out', name: 'x', nameEn: 'x' },
        { id: 'cat_transfer', icon: 'ArrowLeftRight' },
      ),
    ).toBe('ArrowLeftRight');
  });

  it('unknown sub id falls back to the parent icon verbatim (pic: included)', () => {
    expect(
      resolveSubCategoryIconValue(
        { id: 'sub_custom_9', name: 'x', nameEn: 'x' },
        PARENT_PIC,
      ),
    ).toBe('pic:food');
    expect(
      resolveSubCategoryIconValue(
        { id: 'sub_custom_9', name: 'x', nameEn: 'x' },
        PARENT_LUCIDE,
      ),
    ).toBe('Coffee');
  });

  it('unknown sub id with an empty/emoji parent icon falls back to the parent seed', () => {
    expect(
      resolveSubCategoryIconValue(
        { id: 'sub_custom_9', name: 'x', nameEn: 'x' },
        { id: 'cat_food', icon: '' },
      ),
    ).toBe('Utensils');
    expect(
      resolveSubCategoryIconValue(
        { id: 'sub_custom_9', name: 'x', nameEn: 'x' },
        { id: 'cat_utilities', icon: '🏠' },
      ),
    ).toBe('Home');
  });

  it('no sub and no parent resolves to Tag', () => {
    expect(resolveSubCategoryIconValue(undefined, undefined)).toBe('Tag');
    expect(resolveSubCategoryIconValue(null, null)).toBe('Tag');
  });

  it('grandfathering: a Premium-era pic: value keeps resolving with no plan check', () => {
    expect(
      resolveSubCategoryIconValue(
        { id: 'sub_custom_9', name: 'x', nameEn: 'x', icon: 'pic:santa-belt' },
        PARENT_PIC,
      ),
    ).toBe('pic:santa-belt');
    expect(resolveLucideCategoryIcon('pic:santa-belt')).toBe('Gift');
  });
});

describe('DEFAULT_SUBCATEGORY_SEED_ICONS consistency with seed data', () => {
  it('covers all 54 default sub-categories, exactly the seeded ids', () => {
    const seeded = INITIAL_CATEGORIES.flatMap((c) => c.subCategories || []);
    expect(seeded).toHaveLength(54);
    const seededIds = seeded.map((s) => s.id);
    expect(new Set(seededIds).size).toBe(54);
    expect(Object.keys(DEFAULT_SUBCATEGORY_SEED_ICONS).sort()).toEqual([...seededIds].sort());
    for (const id of FALLBACK_IDS) {
      expect(DEFAULT_SUBCATEGORY_SEED_ICONS[id]).toBeTruthy();
      expect(seeded.find((s) => s.id === id)?.icon).toBeUndefined();
    }
  });

  it('mirrors every seeded sub-category icon in initialData', () => {
    const seeded = INITIAL_CATEGORIES.flatMap((c) => c.subCategories || []);
    for (const sub of seeded) {
      if (sub.icon) {
        expect(sub.icon).toMatch(/^[A-Z][A-Za-z0-9]*$/);
        expect(DEFAULT_SUBCATEGORY_SEED_ICONS[sub.id], sub.id).toBe(sub.icon);
      }
    }
  });

  it('every default sub-category seed icon resolves to a real rendered Lucide name', () => {
    for (const cat of INITIAL_CATEGORIES) {
      for (const sub of cat.subCategories || []) {
        const resolved = resolveSubCategoryIconValue(
          { id: sub.id, name: 'x', nameEn: 'x' },
          { id: cat.id, icon: cat.icon },
        );
        expect(resolved, sub.id).toBe(DEFAULT_SUBCATEGORY_SEED_ICONS[sub.id]);
        expect(RENDERED_LUCIDE_NAMES.has(resolved), `${sub.id} -> ${resolved}`).toBe(true);
        expect(resolveLucideCategoryIcon(resolved), sub.id).toBe(resolved);
      }
    }
  });
});

describe('sub-category icon wiring in components', () => {
  it('CategoriesView uses ONE shared IconPickerGrid for the category form and the sub modal', () => {
    const src = SRC('../../components/CategoriesView.tsx');
    expect(src).toContain('function IconPickerGrid({');
    expect(src.match(/<IconPickerGrid/g)?.length).toBe(3);
    expect(src).toContain('selectedValue={catIcon}');
    expect(src).toContain('selectedValue={editingSubModal.icon}');
    expect(src).toContain('resolveSubCategoryIconValue(sub, category)');
  });

  // The shared picker carries exactly one tab bar (Live / Black &
  // white): every call site (category form, sub modal, picker
  // modal) gets tabs from the same component, with per-instance
  // tab state. No pictorial Color tab.
  it('the shared picker has the two-tab bar', () => {
    const src = SRC('../../components/CategoriesView.tsx');
    expect(src).toContain('role="tablist"');
    expect(src).toContain('CATEGORY_ICON_GROUPS.map');
    expect(src).toContain("activeTab === 'live'");
    expect(src).toContain("activeTab === 'mono'");
    expect(src).not.toContain('PICTORIAL_ICON_GROUPS');
    expect(src).not.toContain("activeTab === 'color'");
  });

  it('clearing the sub icon drops the stored key so the fallback applies', () => {
    const src = SRC('../../components/CategoriesView.tsx');
    expect(src).toContain('buildUpdatedSubCategory');
    expect(src).toContain('const { icon: _droppedIcon, ...rest } = m.subCategory;');
    expect(src).toContain("...(m.icon ? { icon: m.icon } : {})");
    expect(src.match(/buildUpdatedSubCategory\(editingSubModal\)/g)?.length).toBe(3);
  });

  it('every sub-category render site resolves through resolveSubCategoryIconValue without a categoryId', () => {
    const sites: Array<[string, string]> = [
      ['../../components/CategoryPickerModal.tsx', 'resolveSubCategoryIconValue(sub, cat)'],
      ['../../components/TransactionsView.tsx', 'resolveSubCategoryIconValue(subCat, cat)'],
      ['../../components/TransactionDetailModal.tsx', 'resolveSubCategoryIconValue(subCat, cat)'],
      ['../../components/TransactionDetailModal.tsx', 'resolveSubCategoryIconValue(sliceSub, sliceCat)'],
      ['../../components/transaction-modal/CategoryPickerSection.tsx', 'resolveSubCategoryIconValue(sub, selectedCatObj)'],
      ['../../components/SmartCalendarCard.tsx', 'resolveSubCategoryIconValue(tileSub, cat)'],
      ['../../components/GlobalSearchModal.tsx', 'resolveSubCategoryIconValue(subCat, cat)'],
      ['../../components/SpendingComparisonView.tsx', 'resolveSubCategoryIconValue(subObj, sub.category)'],
    ];
    for (const [rel, pin] of sites) {
      expect(SRC(rel)).toContain(pin);
    }
    // The picker sub-row tile must NOT pass categoryId (it would let
    // the parent seed override a lucide sub icon).
    const picker = SRC('../../components/CategoryPickerModal.tsx');
    const tileBlock = picker.slice(
      picker.indexOf('resolveSubCategoryIconValue(sub, cat)'),
    );
    expect(tileBlock.slice(0, 400)).not.toContain('categoryId={cat.id}');
  });
});
