// [v7.6.93] IconsRoom animated icons: registry, `anim:` resolution
// precedence (incl. the D-9 preview path), tap-handler v2 semantics,
// pagination bounds, chunk-boundary pins, picker structure, and the
// new i18n pairs. Source reads normalise CRLF and backslashes (Windows).
import { describe, expect, it, vi, afterEach } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { ANIMATED_ICON_COMPONENTS } from '../../components/iconsroom/IconsRoomChunk';
import {
  ANIMATED_ICON_GROUPS,
  ANIMATED_ICON_KEYS,
  ANIMATED_PAGE_SIZE,
  animatedPageCount,
  animatedPageKeys,
  isAnimatedKey,
  parseAnimatedValue,
} from '../../components/iconsroom/registry';
import {
  parsePictorialValue,
  resolvePictorialIcon,
  resolveSubCategoryIconValue,
} from '../categoryPictures';
import { PAIRS } from '../../data/i18nTables';
import { labelOf, pick } from '../i18nText';
import { playAnimatedSvg, type PlayableSvg } from '../../components/iconsroom/tapPlay';

const SEP = '\u0000';

function normalizeTestPath(p: string): string {
  return p.replace(/\\/g, '/');
}

function readSrc(rel: string): string {
  return readFileSync(new URL(normalizeTestPath(rel), import.meta.url), 'utf8').replace(/\r\n/g, '\n');
}

describe('animated registry (v7.6.93)', () => {
  it('holds exactly 200 keys in 12 groups with the registry counts', () => {
    expect(ANIMATED_ICON_KEYS).toHaveLength(200);
    expect(new Set(ANIMATED_ICON_KEYS).size).toBe(200);
    expect(ANIMATED_ICON_GROUPS).toHaveLength(12);
    const expected: Record<string, number> = {
      interface: 36, media: 23, files: 21, arrows: 20, commerce: 19, tech: 16,
      communication: 15, travel: 13, social: 12, home: 9, weather: 9, nature: 7,
    };
    expect(ANIMATED_ICON_GROUPS.map((g) => g.key)).toEqual([
      'interface', 'media', 'files', 'arrows', 'commerce', 'tech',
      'communication', 'travel', 'social', 'home', 'weather', 'nature',
    ]);
    const seen = new Set<string>();
    for (const group of ANIMATED_ICON_GROUPS) {
      expect(group.icons).toHaveLength(expected[group.key]);
      expect(new Set(group.icons).size).toBe(group.icons.length);
      for (const key of group.icons) {
        expect(seen.has(key)).toBe(false);
        seen.add(key);
      }
    }
    expect(seen).toEqual(new Set(ANIMATED_ICON_KEYS));
    expect([...seen].sort()).toEqual([...ANIMATED_ICON_KEYS].sort());
  });
  it('the vendored chunk map covers exactly the registry keys, all functions', () => {
    expect(Object.keys(ANIMATED_ICON_COMPONENTS).sort()).toEqual([...ANIMATED_ICON_KEYS].sort());
    for (const key of ANIMATED_ICON_KEYS) {
      expect(typeof ANIMATED_ICON_COMPONENTS[key]).toBe('function');
    }
  });
  it('every group carries a label in all four languages', () => {
    for (const group of ANIMATED_ICON_GROUPS) {
      expect(group.labelMy).toBeTruthy();
      expect(group.labelEn).toBeTruthy();
      expect(group.labelTh).toBeTruthy();
      expect(group.labelZh).toBeTruthy();
      for (const lang of ['my', 'en', 'th', 'zh'] as const) {
        expect(labelOf(group, lang)).toBeTruthy();
      }
    }
  });
  it('parseAnimatedValue validates the key and rejects everything else', () => {
    expect(parseAnimatedValue('anim:heart')).toBe('heart');
    expect(parseAnimatedValue('anim:bell')).toBe('bell');
    expect(isAnimatedKey('heart')).toBe(true);
    expect(parseAnimatedValue('anim:nope')).toBe(null);
    expect(parseAnimatedValue('anim:')).toBe(null);
    expect(parseAnimatedValue('pic:heart')).toBe(null);
    expect(parseAnimatedValue('Heart')).toBe(null);
    expect(parseAnimatedValue('')).toBe(null);
    expect(parseAnimatedValue(null)).toBe(null);
    expect(parseAnimatedValue(undefined)).toBe(null);
    expect(isAnimatedKey('nope')).toBe(false);
  });
});

describe('anim: resolution precedence (v7.6.93)', () => {
  it('an anim: value is never masked by the default-category map', () => {
    // Setup: a lucide name on a default category resolves pictorial
    // (the mask), so the anim: case is decided by the prefix check.
    expect(resolvePictorialIcon({ categoryId: 'cat_salary', iconName: 'Utensils' })).toBe('salary');
    expect(resolvePictorialIcon({ categoryId: 'cat_salary', iconName: 'anim:heart' })).toBe(null);
    expect(parseAnimatedValue('anim:heart')).toBe('heart');
    expect(parsePictorialValue('anim:heart')).toBe(null);
  });
  it('an unknown anim: key falls back exactly like an unknown value', () => {
    // Default category: the default pictorial applies (masking is the
    // documented unknown-value behaviour); elsewhere it is not animated.
    expect(resolvePictorialIcon({ categoryId: 'cat_salary', iconName: 'anim:nope' })).toBe('salary');
    expect(resolvePictorialIcon({ categoryId: 'custom-cat', iconName: 'anim:nope' })).toBe(null);
    expect(parseAnimatedValue('anim:nope')).toBe(null);
  });
  it('D-9: a pre-resolved anim: value plus categoryId keeps the animated icon', () => {
    const resolved = resolveSubCategoryIconValue(
      { icon: 'anim:heart' } as never,
      { id: 'cat_salary', icon: 'Utensils' } as never,
    );
    expect(resolved).toBe('anim:heart');
    expect(parseAnimatedValue(resolved)).toBe('heart');
    expect(resolvePictorialIcon({ categoryId: 'cat_salary', iconName: resolved })).toBe(null);
  });
  it('an animated parent value propagates verbatim through the sub chain', () => {
    expect(
      resolveSubCategoryIconValue({ id: 'unmapped_sub' } as never, { id: 'cat_salary', icon: 'anim:heart' } as never),
    ).toBe('anim:heart');
    expect(
      resolveSubCategoryIconValue({ id: 'sub_sal_base', icon: 'anim:bell' } as never, { id: 'c', icon: 'Tag' } as never),
    ).toBe('anim:bell');
    // Non-animated behaviour is unchanged: own pic: still wins, parent
    // pictorial still resolves, unset still falls back to Tag.
    expect(resolveSubCategoryIconValue({ id: 'x', icon: 'pic:sofa' } as never, { id: 'c', icon: 'Tag' } as never)).toBe('pic:sofa');
    expect(resolveSubCategoryIconValue(undefined, undefined)).toBe('Tag');
  });
});

type FakeAnim = { currentTime: number | null; playCalls: number; play(): void };

function makeFakeAnim(): FakeAnim {
  const anim: FakeAnim = {
    currentTime: 1500,
    playCalls: 0,
    play() {
      anim.playCalls += 1;
    },
  };
  return anim;
}

function makeFakeSvg(opts: {
  throwOnAnimations?: boolean;
  firstAnims?: FakeAnim[];
  secondAnims?: FakeAnim[];
} = {}) {
  const classes = new Set<string>();
  let calls = 0;
  let rectCalls = 0;
  const svg = {
    classList: {
      add: (c: string) => {
        classes.add(c);
      },
      remove: (c: string) => {
        classes.delete(c);
      },
      contains: (c: string) => classes.has(c),
    },
    getAnimations: (_o: { subtree: boolean }) => {
      calls += 1;
      if (opts.throwOnAnimations) throw new Error('no getAnimations');
      if (calls === 1) return opts.firstAnims ?? [];
      return opts.secondAnims ?? opts.firstAnims ?? [];
    },
    getBoundingClientRect: () => {
      rectCalls += 1;
      return {};
    },
  };
  return {
    svg: svg as unknown as PlayableSvg,
    classes,
    get calls() {
      return calls;
    },
    get rectCalls() {
      return rectCalls;
    },
  };
}

describe('tap handler v2 (rewind-always)', () => {
  afterEach(() => {
    vi.useRealTimers();
    delete (globalThis as unknown as Record<string, unknown>).window;
    delete (globalThis as unknown as Record<string, unknown>).requestAnimationFrame;
  });

  function setMatchMedia(matches: boolean) {
    (globalThis as unknown as Record<string, unknown>).window = {
      matchMedia: (_q: string) => ({ matches }),
    };
    (globalThis as unknown as Record<string, unknown>).requestAnimationFrame = (cb: (t: number) => void) => {
      cb(0);
      return 1;
    };
  }

  it('adds ki-on, rewinds, and removes the class after 1700 ms', () => {
    vi.useFakeTimers();
    setMatchMedia(false);
    const anim = makeFakeAnim();
    const fake = makeFakeSvg({ firstAnims: [anim] });
    playAnimatedSvg(fake.svg);
    expect(fake.classes.has('ki-on')).toBe(true);
    expect(anim.currentTime).toBe(0);
    expect(anim.playCalls).toBe(1);
    vi.advanceTimersByTime(1699);
    expect(fake.classes.has('ki-on')).toBe(true);
    vi.advanceTimersByTime(1);
    expect(fake.classes.has('ki-on')).toBe(false);
  });
  it('replays after sticky hover: rewind runs even when ki-on is already present', () => {
    vi.useFakeTimers();
    setMatchMedia(false);
    const anim = makeFakeAnim();
    const fake = makeFakeSvg({ firstAnims: [anim] });
    fake.classes.add('ki-on');
    anim.currentTime = 1500;
    playAnimatedSvg(fake.svg);
    expect(fake.calls).toBeGreaterThan(0);
    expect(anim.currentTime).toBe(0);
    expect(anim.playCalls).toBe(1);
  });
  it('retries once on the next frame when no animations exist yet', () => {
    vi.useFakeTimers();
    setMatchMedia(false);
    const anim = makeFakeAnim();
    const fake = makeFakeSvg({ firstAnims: [], secondAnims: [anim] });
    playAnimatedSvg(fake.svg);
    expect(anim.currentTime).toBe(0);
    expect(anim.playCalls).toBe(1);
  });
  it('does nothing under prefers-reduced-motion', () => {
    vi.useFakeTimers();
    setMatchMedia(true);
    const anim = makeFakeAnim();
    const fake = makeFakeSvg({ firstAnims: [anim] });
    playAnimatedSvg(fake.svg);
    expect(fake.classes.has('ki-on')).toBe(false);
    expect(fake.calls).toBe(0);
    expect(anim.playCalls).toBe(0);
  });
  it('falls back to class-cycle + reflow when getAnimations throws', () => {
    vi.useFakeTimers();
    setMatchMedia(false);
    const fake = makeFakeSvg({ throwOnAnimations: true });
    playAnimatedSvg(fake.svg);
    expect(fake.rectCalls).toBe(1);
    expect(fake.classes.has('ki-on')).toBe(true);
  });
  it('a re-tap during play restarts and resets the removal timer', () => {
    vi.useFakeTimers();
    setMatchMedia(false);
    const anim = makeFakeAnim();
    const fake = makeFakeSvg({ firstAnims: [anim] });
    playAnimatedSvg(fake.svg);
    vi.advanceTimersByTime(1000);
    anim.currentTime = 900;
    playAnimatedSvg(fake.svg);
    expect(anim.currentTime).toBe(0);
    vi.advanceTimersByTime(1000);
    expect(fake.classes.has('ki-on')).toBe(true);
    vi.advanceTimersByTime(701);
    expect(fake.classes.has('ki-on')).toBe(false);
  });
});

describe('animated pagination (v7.6.93)', () => {
  it('page size is 36 and every page is bounded', () => {
    expect(ANIMATED_PAGE_SIZE).toBe(36);
    for (const group of ANIMATED_ICON_GROUPS) {
      for (let p = 0; p < animatedPageCount(group.key); p++) {
        expect(animatedPageKeys(group.key, p).length).toBeLessThanOrEqual(36);
      }
    }
    for (let p = 0; p < animatedPageCount('all'); p++) {
      expect(animatedPageKeys('all', p).length).toBeLessThanOrEqual(36);
    }
  });
  it('all 200 keys are reachable across pages, in order, without overlap', () => {
    expect(animatedPageCount('all')).toBe(6);
    const seen: string[] = [];
    for (let p = 0; p < animatedPageCount('all'); p++) seen.push(...animatedPageKeys('all', p));
    expect(seen).toEqual([...ANIMATED_ICON_KEYS]);
    expect(animatedPageKeys('all', 99)).toEqual([]);
    expect(animatedPageKeys('all', -1)).toEqual(animatedPageKeys('all', 0));
    expect(animatedPageKeys('no-such-group', 0)).toEqual([]);
    expect(animatedPageCount('no-such-group')).toBe(1);
    expect(animatedPageCount('interface')).toBe(1);
    expect(animatedPageKeys('nature', 0)).toHaveLength(7);
  });
});

describe('chunk boundary + picker structure (source pins)', () => {
  it('the chunk is reached only through one dynamic import; entry files never import icon files', () => {
    const loader = readSrc('../../components/iconsroom/animatedLoader.ts');
    expect(loader).toContain("import('./IconsRoomChunk')");
    expect(loader).not.toContain('-icon');
    const icon = readSrc('../../components/iconsroom/AnimatedIcon.tsx');
    expect(icon).not.toContain('IconsRoomChunk');
    expect(icon).not.toContain('-icon');
    const categoryIcon = readSrc('../../components/CategoryIcon.tsx');
    expect(categoryIcon).not.toContain('IconsRoomChunk');
    expect(categoryIcon).not.toContain('-icon.tsx');
    const categoriesView = readSrc('../../components/CategoriesView.tsx');
    expect(categoriesView).not.toContain('IconsRoomChunk');
    expect(categoriesView).not.toContain('-icon.tsx');
    const chunk = readSrc('../../components/iconsroom/IconsRoomChunk.tsx');
    expect(chunk.match(/from '\.\/[a-z0-9-]+-icon'/g)).toHaveLength(200);
    expect(chunk).toContain('ANIMATED_ICON_COMPONENTS');
  });
  it('the animated branch is checked before the pictorial branch in both render components', () => {
    const ci = readSrc('../../components/CategoryIcon.tsx');
    expect(ci.indexOf('parseAnimatedValue(targetName)')).toBeGreaterThan(-1);
    expect(ci.indexOf('parseAnimatedValue(targetName)')).toBeLessThan(
      ci.indexOf('resolvePictorialIcon({ categoryId, iconName: targetName })'),
    );
    expect(ci.indexOf('parseAnimatedValue(icon)')).toBeGreaterThan(-1);
    expect(ci.indexOf('parseAnimatedValue(icon)')).toBeLessThan(
      ci.indexOf('resolvePictorialIcon({ categoryId, iconName: icon })'),
    );
  });
  it('the picker adds the animated section lazily, after the two existing sections', () => {
    const cv = readSrc('../../components/CategoriesView.tsx');
    expect(cv).toContain("lazy(() => import('./iconsroom/AnimatedPickerSection'))");
    expect(cv).toContain('<Suspense');
    expect(cv).toContain('<AnimatedPickerSection');
    expect(cv.indexOf('PICTORIAL_ICON_GROUPS.map')).toBeLessThan(cv.indexOf('<AnimatedPickerSection'));
    expect(cv.indexOf('CATEGORY_ICON_GROUPS.map')).toBeLessThan(cv.indexOf('<AnimatedPickerSection'));
    const section = readSrc('../../components/iconsroom/AnimatedPickerSection.tsx');
    expect(section).toContain('animatedPageKeys');
    expect(section).toContain('animatedPageCount');
    expect(section).toContain('Animated icons');
    expect(section).toContain('Filter by group');
    expect(section).toContain('Previous');
    expect(section).toContain('Next');
    expect(section).not.toContain('isPictorialLocked');
    expect(section).not.toContain('<Lock');
  });
  it('the tap wrapper animates without consuming the tap', () => {
    const tap = readSrc('../../components/iconsroom/TapAnimated.tsx');
    expect(tap).toContain("querySelector('svg')");
    expect(tap).toContain('onPointerDown');
    expect(tap).not.toContain('preventDefault');
    expect(tap).not.toContain('stopPropagation');
    const play = readSrc('../../components/iconsroom/tapPlay.ts');
    expect(play).not.toContain('preventDefault');
    expect(play).not.toContain('stopPropagation');
  });
  it('no vendored or wrapper source carries a lock check or an audio engine token', () => {
    const dir = normalizeTestPath(fileURLToPath(new URL('../../components/iconsroom', import.meta.url)));
    const names = readdirSync(dir).filter((n) => /\.tsx?$/.test(n));
    expect(names).toHaveLength(207);
    const bad = /\bAudio\b|KISound|sound\.js|AudioContext|isPictorialLocked/;
    for (const name of names) {
      const text = readSrc(`../../components/iconsroom/${name}`);
      expect(text, name).not.toMatch(bad);
    }
    expect(names.filter((n) => n.endsWith('-icon.tsx'))).toHaveLength(200);
  });
  it('Windows backslash paths normalise to slash paths', () => {
    expect(normalizeTestPath('src\\components\\iconsroom\\registry.ts')).toBe('src/components/iconsroom/registry.ts');
    expect(normalizeTestPath('src\\components\\iconsroom\\IconsRoomChunk.tsx')).toBe('src/components/iconsroom/IconsRoomChunk.tsx');
    expect(normalizeTestPath('src/utils/__tests__/animatedIcons7693.test.ts')).toBe('src/utils/__tests__/animatedIcons7693.test.ts');
  });
});

describe('picker tabs (v7.6.94)', () => {
  it('the animated section mounts only under the Live tab, after Color and Mono', () => {
    const cv = readSrc('../../components/CategoriesView.tsx');
    expect(cv).toContain("activeTab === 'live'");
    expect(cv.indexOf('PICTORIAL_ICON_GROUPS.map')).toBeLessThan(cv.indexOf('<AnimatedPickerSection'));
    expect(cv.indexOf('CATEGORY_ICON_GROUPS.map')).toBeLessThan(cv.indexOf('<AnimatedPickerSection'));
    expect(cv.indexOf("activeTab === 'live'")).toBeLessThan(cv.indexOf('<AnimatedPickerSection'));
    expect(cv.match(/<AnimatedPickerSection/g)).toHaveLength(1);
    expect(cv).toContain('<Suspense fallback={<div className="p-2" aria-hidden="true" />}>');
  });
  it('Color and Mono keep their group headings and stay unpaginated', () => {
    const cv = readSrc('../../components/CategoriesView.tsx');
    const picker = cv.slice(cv.indexOf('export function IconPickerGrid'), cv.indexOf('export const CategoriesView'));
    expect(picker).not.toContain('<select');
    expect(picker).not.toContain('animatedPageKeys');
    expect(picker.match(/labelOf\(group, lang\)/g)).toHaveLength(2);
  });
  it('the tab bar reuses the segmented pattern with tab semantics', () => {
    const cv = readSrc('../../components/CategoriesView.tsx');
    expect(cv).toContain('role="tablist"');
    expect(cv).toContain('role="tab"');
    expect(cv).toContain('aria-selected={isActive}');
    expect(cv).toContain('bg-slate-100 p-1 rounded-xl');
  });
});

describe('animated picker i18n pairs (v7.6.93)', () => {
  it('the five new pairs resolve in th/zh with builder-authored text', () => {
    const pairs: Array<[string, string, string, string]> = [
      ['လှုပ်ရှားသော အိုင်ကွန်များ', 'Animated icons', 'ไอคอนเคลื่อนไหว', '动态图标'],
      ['ရှေ့စာမျက်နှာ', 'Previous', 'ก่อนหน้า', '上一页'],
      ['နောက်စာမျက်နှာ', 'Next', 'ถัดไป', '下一页'],
      ['စာမျက်နှာ', 'Page', 'หน้า', '页'],
      ['အုပ်စုဖြင့် စစ်ရန်', 'Filter by group', 'กรองตามกลุ่ม', '按组筛选'],
    ];
    for (const [my, en, th, zh] of pairs) {
      expect(PAIRS.has(my + SEP + en)).toBe(true);
      expect(pick(my, en, 'my')).toBe(my);
      expect(pick(my, en, 'en')).toBe(en);
      expect(pick(my, en, 'th')).toBe(th);
      expect(pick(my, en, 'zh')).toBe(zh);
    }
    expect(pick('အားလုံး', 'All', 'th')).toBe('ทั้งหมด');
  });
});
