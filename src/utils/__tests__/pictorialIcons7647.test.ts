// Icon unification: one consistent system — a Lucide line icon in
// a tinted tile everywhere. The pictorial rendering branch and the
// picker Color tab are retired; legacy `pic:` values map to Lucide
// glyphs at render time and stored data is never rewritten. The
// bundled public/icons/*.webp assets and the service-worker
// precache stay on disk untouched, so their existence checks stay.
// Source reads use `new URL` — NO path comparisons.
import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { DEFAULT_CATEGORY_SEED_ICONS } from '../categoryIcons';
import {
  AVAILABLE_CATEGORY_ICONS,
  LEGACY_CATEGORY_ICON_MAP,
  resolveLucideCategoryIcon,
} from '../../components/CategoryIcon';
import { INITIAL_CATEGORIES } from '../../data/initialData';
import {
  VERSION_HISTORY,
  CURRENT_APP_VERSION,
  CURRENT_BUILD_NUMBER,
} from '../../data/versionHistory';

const SRC = (rel: string) => readFileSync(new URL(rel, import.meta.url), 'utf8');

const VERSION_JSON = JSON.parse(
  readFileSync(new URL('../../../public/version.json', import.meta.url), 'utf8'),
);

// Every Lucide name CategoryIcon can actually render: the picker
// groups plus the extra switch cases (seed/legacy glyphs), with
// MoreHorizontal as the switch default.
const RENDERED_LUCIDE_NAMES = new Set([
  ...AVAILABLE_CATEGORY_ICONS,
  ...[...SRC('../../components/CategoryIcon.tsx').matchAll(/case '(\w+)':/g)].map((m) => m[1]),
  'MoreHorizontal',
]);

const ASSET_KEYS = readdirSync(new URL('../../../public/icons/', import.meta.url))
  .filter((name) => name.endsWith('.webp'))
  .map((name) => name.slice(0, -'.webp'.length))
  .sort();

describe('resolveLucideCategoryIcon (unified)', () => {
  it('a legacy pic: value maps to its Lucide glyph', () => {
    expect(resolveLucideCategoryIcon('pic:vehicle', 'cat_food')).toBe('Car');
    expect(resolveLucideCategoryIcon('pic:food', 'cat_salary')).toBe('Utensils');
    expect(resolveLucideCategoryIcon('pic:sofa')).toBe('Sofa');
    expect(resolveLucideCategoryIcon('pic:iron')).toBe('Shirt');
    expect(resolveLucideCategoryIcon('pic:utilities', 'cat_utilities')).toBe('Home');
  });

  it('an unmapped pic: key falls back to Tag, never a broken image', () => {
    expect(resolveLucideCategoryIcon('pic:nope', 'cat_food')).toBe('Tag');
    expect(resolveLucideCategoryIcon('pic:')).toBe('Tag');
  });

  it('a default category on its seed, empty, emoji or unknown resolves to the seed Lucide icon', () => {
    expect(resolveLucideCategoryIcon('Utensils', 'cat_food')).toBe('Utensils');
    expect(resolveLucideCategoryIcon('Briefcase', 'cat_salary')).toBe('Briefcase');
    expect(resolveLucideCategoryIcon('Home', 'cat_utilities')).toBe('Home');
    expect(resolveLucideCategoryIcon('', 'cat_utilities')).toBe('Home');
    expect(resolveLucideCategoryIcon('🍔', 'cat_food')).toBe('Utensils');
    expect(resolveLucideCategoryIcon(null, 'cat_vehicle')).toBe('Car');
    expect(resolveLucideCategoryIcon(undefined, 'cat_expense_other')).toBe('MoreHorizontal');
    expect(resolveLucideCategoryIcon('anim:nope', 'cat_salary')).toBe('Briefcase');
  });

  it("a user's own Lucide choice on a default category is preserved", () => {
    expect(resolveLucideCategoryIcon('Coffee', 'cat_food')).toBe('Coffee');
    expect(resolveLucideCategoryIcon('Dog', 'cat_custom_1')).toBe('Dog');
  });

  it('custom categories and unknown values fall back to Tag', () => {
    expect(resolveLucideCategoryIcon('', 'cat_custom_1')).toBe('Tag');
    expect(resolveLucideCategoryIcon('🍔')).toBe('Tag');
    expect(resolveLucideCategoryIcon(null)).toBe('Tag');
    expect(resolveLucideCategoryIcon(undefined, undefined)).toBe('Tag');
  });

  it('a known anim: value keeps the animated branch (Sparkles is only the Lucide fallback name)', () => {
    expect(resolveLucideCategoryIcon('anim:heart', 'cat_salary')).toBe('Sparkles');
  });

  it('the seed map covers exactly the 17 seeded default categories and mirrors the seed data', () => {
    const seededIds = INITIAL_CATEGORIES.map((c) => c.id).sort();
    expect(Object.keys(DEFAULT_CATEGORY_SEED_ICONS).sort()).toEqual(seededIds);
    expect(seededIds).toHaveLength(17);
    for (const cat of INITIAL_CATEGORIES) {
      expect(DEFAULT_CATEGORY_SEED_ICONS[cat.id]).toBe(cat.icon);
    }
  });

  it('every default category seed icon resolves to a real rendered Lucide name', () => {
    for (const cat of INITIAL_CATEGORIES) {
      const resolved = resolveLucideCategoryIcon('', cat.id);
      expect(resolved, cat.id).toBe(DEFAULT_CATEGORY_SEED_ICONS[cat.id]);
      expect(RENDERED_LUCIDE_NAMES.has(resolved), `${cat.id} -> ${resolved}`).toBe(true);
    }
  });
});

describe('legacy pic: mapping coverage', () => {
  it('every bundled pictorial asset key maps to a rendered Lucide name', () => {
    expect(ASSET_KEYS).toHaveLength(463);
    for (const key of ASSET_KEYS) {
      const mapped = LEGACY_CATEGORY_ICON_MAP[key];
      expect(mapped, key).toBeTruthy();
      expect(RENDERED_LUCIDE_NAMES.has(mapped), `${key} -> ${mapped}`).toBe(true);
      expect(resolveLucideCategoryIcon(`pic:${key}`)).toBe(mapped);
    }
  });

  // 30s timeout: the loop reads all 463 icon files, which exceeds
  // the 5s default on a slow disk. Assets stay on disk untouched.
  it('every pictorial file still exists and is a non-trivial WebP image', () => {
    for (const key of ASSET_KEYS) {
      const bytes = readFileSync(new URL(`../../../public/icons/${key}.webp`, import.meta.url));
      expect(bytes.length).toBeGreaterThan(1000);
      expect(bytes.subarray(0, 4).toString('latin1')).toBe('RIFF');
      expect(bytes.subarray(8, 12).toString('latin1')).toBe('WEBP');
    }
  }, 30000);
});

describe('unified wiring pins', () => {
  it('CategoryIcon has no pictorial image branch; CategoryTile is always the tinted tile', () => {
    const src = SRC('../../components/CategoryIcon.tsx');
    expect(src).toContain('resolveLucideCategoryIcon');
    expect(src).toContain('LEGACY_CATEGORY_ICON_MAP');
    expect(src).toContain('CategoryTile');
    expect(src).toContain('AnimatedIcon');
    expect(src).toContain('tileBackground');
    expect(src).toContain("categoryId?: string | null");
    expect(src).not.toContain('pictorialIconUrl');
    expect(src).not.toContain('resolvePictorialIcon');
    expect(src).not.toContain('<img');
    expect(src).not.toContain('rounded-full object-cover');
    // Animated glyph sits inside the same tile shape, sized by
    // iconClassName in white, exactly like the Lucide glyph.
    expect(src).toContain('<AnimatedIcon iconKey={animatedKey} className={`text-white ${iconClassName}`} />');
  });

  it('Records, detail modal, picker modal and calendar/budget surfaces use CategoryTile with the category id', () => {
    expect(SRC('../../components/TransactionsView.tsx')).toContain('categoryId={cat?.id}');
    expect(SRC('../../components/TransactionsView.tsx')).toContain('<CategoryTile');
    expect(SRC('../../components/TransactionDetailModal.tsx')).toContain('<CategoryTile');
    expect(SRC('../../components/CategoryPickerModal.tsx')).toContain('<CategoryTile');
    expect(SRC('../../components/CategoriesView.tsx')).toContain('<CategoryTile');
    expect(SRC('../../components/SmartCalendarCard.tsx')).toContain('<CategoryTile');
    expect(SRC('../../components/BudgetAnalyticsView.tsx')).toContain('<CategoryTile');
    expect(SRC('../../components/CurrentMonthExpenseDonutChart.tsx')).toContain('<CategoryTile');
  });

  it('the picker has Live / Black & white only — no Color tab, no pictorial grid, no lock gate', () => {
    const src = SRC('../../components/CategoriesView.tsx');
    expect(src).toContain('CATEGORY_ICON_GROUPS');
    expect(src).toContain('AnimatedPickerSection');
    expect(src).not.toContain('PICTORIAL_ICON_GROUPS');
    expect(src).not.toContain('isPictorialLocked');
    expect(src).not.toContain('pictorialIconUrl');
    expect(src).not.toContain("activeTab === 'color'");
  });

  it('rendering never gates on the plan', () => {
    expect(SRC('../../components/TransactionsView.tsx')).not.toContain('isPictorialLocked');
    expect(SRC('../../components/TransactionDetailModal.tsx')).not.toContain('isPictorialLocked');
    expect(SRC('../../components/CategoriesView.tsx')).not.toContain('isPictorialLocked');
  });

  it('the service worker precache is untouched: core category icons under the versioned cache name', () => {
    const src = SRC('../../../public/sw.js');
    expect(src).toContain("const CACHE_NAME = 'ngwesaryin-live-' + APP_VERSION;");
    expect(src).toContain('bump CACHE_NAME on EVERY release');
    for (const key of ['salary', 'business', 'food', 'transport', 'utilities', 'shopping']) {
      expect(src).toContain(`'/icons/${key}.webp'`);
    }
  });
});

describe('Version pins roll to v7.6.52 / build 366', () => {
  it('constants, version.json and the top history entry agree, with no Admin strings', () => {
    expect(CURRENT_APP_VERSION).toBe("v7.7.36");
    expect(CURRENT_BUILD_NUMBER).toBe(445);
    expect(VERSION_JSON.version).toBe("v7.7.36");
    expect(VERSION_JSON.buildNumber).toBe(445);
    const top = VERSION_HISTORY[0];
    expect(top.version).toBe("v7.7.36");
    expect(top.buildNumber).toBe(445);
    expect(top.changesMy.join(' ')).not.toContain('Admin');
    expect(top.changesEn.join(' ')).not.toContain('Admin');
    expect(top.changesMy.length).toBe(5);
    expect(top.changesEn.length).toBe(5);
    expect(VERSION_JSON.changesMy).toEqual(top.changesMy);
    expect(VERSION_JSON.changesEn).toEqual(top.changesEn);
  });
});
