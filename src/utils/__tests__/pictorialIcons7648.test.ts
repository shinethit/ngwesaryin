// The retired pictorial library: 463 bundled WebP assets stay on
// disk (and in the service-worker precache) untouched, but nothing
// renders them any more. Every legacy `pic:<key>` value a user may
// have stored maps to a rendered Lucide glyph via
// LEGACY_CATEGORY_ICON_MAP, the default categories resolve to
// their seed Lucide icons, and the picker offers Live / Black &
// white only. Source reads use `new URL` — NO path comparisons.
import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { DEFAULT_CATEGORY_SEED_ICONS } from '../categoryIcons';
import {
  AVAILABLE_CATEGORY_ICONS,
  LEGACY_CATEGORY_ICON_MAP,
  resolveLucideCategoryIcon,
} from '../../components/CategoryIcon';

const SRC = (rel: string) => readFileSync(new URL(rel, import.meta.url), 'utf8');

const ASSET_KEYS = readdirSync(new URL('../../../public/icons/', import.meta.url))
  .filter((name) => name.endsWith('.webp'))
  .map((name) => name.slice(0, -'.webp'.length))
  .sort();

const RENDERED_LUCIDE_NAMES = new Set([
  ...AVAILABLE_CATEGORY_ICONS,
  ...[...SRC('../../components/CategoryIcon.tsx').matchAll(/case '(\w+)':/g)].map((m) => m[1]),
  'MoreHorizontal',
]);

describe('retired pictorial library (assets untouched)', () => {
  it('holds 463 unique WebP assets on disk', () => {
    expect(ASSET_KEYS).toHaveLength(463);
    expect(new Set(ASSET_KEYS).size).toBe(463);
  });

  it('the legacy map covers exactly the 463 asset keys, each to a rendered Lucide name', () => {
    expect(Object.keys(LEGACY_CATEGORY_ICON_MAP).sort()).toEqual(ASSET_KEYS);
    for (const key of ASSET_KEYS) {
      const mapped = LEGACY_CATEGORY_ICON_MAP[key];
      expect(RENDERED_LUCIDE_NAMES.has(mapped), `${key} -> ${mapped}`).toBe(true);
    }
  });

  it('the 17 default categories resolve to their seed Lucide icons', () => {
    expect(Object.keys(DEFAULT_CATEGORY_SEED_ICONS)).toHaveLength(17);
    expect(DEFAULT_CATEGORY_SEED_ICONS.cat_food).toBe('Utensils');
    expect(DEFAULT_CATEGORY_SEED_ICONS.cat_salary).toBe('Briefcase');
    expect(DEFAULT_CATEGORY_SEED_ICONS.cat_vehicle).toBe('Car');
    expect(DEFAULT_CATEGORY_SEED_ICONS.cat_utilities).toBe('Home');
    expect(DEFAULT_CATEGORY_SEED_ICONS.cat_expense_other).toBe('MoreHorizontal');
    for (const [id, seed] of Object.entries(DEFAULT_CATEGORY_SEED_ICONS)) {
      expect(resolveLucideCategoryIcon('', id), id).toBe(seed);
      expect(RENDERED_LUCIDE_NAMES.has(seed), `${id} -> ${seed}`).toBe(true);
    }
  });

  it('a Premium-era pic: value still renders, as its mapped Lucide glyph, with no plan check', () => {
    expect(resolveLucideCategoryIcon('pic:iron', 'cat_food')).toBe('Shirt');
    expect(resolveLucideCategoryIcon('pic:santa-belt')).toBe('Gift');
    expect(resolveLucideCategoryIcon('pic:dollar-bills')).toBe('Banknote');
  });
});

describe('pictorial precache + files (untouched)', () => {
  it('the service worker precaches core category icons under the versioned cache name', () => {
    const src = SRC('../../../public/sw.js');
    expect(src).toContain("const CACHE_NAME = 'ngwesaryin-live-' + APP_VERSION;");
    const matches = src.match(/'\/icons\/[a-z0-9-]+\.webp'/g) || [];
    expect(matches.length).toBeGreaterThanOrEqual(17);
    expect(new Set(matches).size).toBe(matches.length);
    expect(ASSET_KEYS).toHaveLength(463);
  });

  // 30s timeout: the loop reads all 463 icon files, which exceeds
  // the 5s default on a slow disk. Assertions and total unchanged.
  it('every pictorial file exists, is WebP, and the library totals over 2MB', () => {
    let total = 0;
    for (const key of ASSET_KEYS) {
      const bytes = readFileSync(new URL(`../../../public/icons/${key}.webp`, import.meta.url));
      expect(bytes.length).toBeGreaterThan(1000);
      expect(bytes.subarray(0, 4).toString('latin1')).toBe('RIFF');
      expect(bytes.subarray(8, 12).toString('latin1')).toBe('WEBP');
      total += bytes.length;
    }
    expect(total).toBeGreaterThan(2_000_000);
  }, 30000);

  it('the picker mounts the Lucide groups whole, unpaginated, with no Color tab', () => {
    const src = SRC('../../components/CategoriesView.tsx');
    expect(src).toContain('CATEGORY_ICON_GROUPS.map');
    expect(src).toContain('labelOf(group, lang)');
    expect(src).toContain("activeTab === 'mono'");
    expect(src).toContain("activeTab === 'live'");
    expect(src).not.toContain("activeTab === 'color'");
    expect(src).not.toContain('PICTORIAL_ICON_GROUPS');
  });
});
