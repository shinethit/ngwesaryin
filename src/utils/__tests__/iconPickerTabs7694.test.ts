// [v7.6.94] Icon picker tabs: Live / Color / Black & white.
// Real-helper tests (PICKER_TABS + initialIconPickerTab are imported
// from CategoriesView) plus source pins for the tab bar, the
// conditional render, the lazy boundary and the verbatim family
// blocks. Source reads normalise CRLF and backslashes (Windows).
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import {
  PICKER_TABS,
  initialIconPickerTab,
} from '../../components/CategoriesView';
import { labelOf } from '../i18nText';
import {
  CURRENT_APP_VERSION,
  CURRENT_BUILD_NUMBER,
  VERSION_HISTORY,
} from '../../data/versionHistory';

function normalizeTestPath(p: string): string {
  return p.replace(/\\/g, '/');
}

function readSrc(rel: string): string {
  return readFileSync(new URL(normalizeTestPath(rel), import.meta.url), 'utf8').replace(/\r\n/g, '\n');
}

const VERSION_JSON = JSON.parse(
  readFileSync(new URL('../../../public/version.json', import.meta.url), 'utf8'),
);

function pickerSlice(): string {
  const src = readSrc('../../components/CategoriesView.tsx');
  return src.slice(
    src.indexOf('export function IconPickerGrid'),
    src.indexOf('export const CategoriesView'),
  );
}

describe('initial tab derivation (v7.6.94)', () => {
  it('an anim: value opens the Live tab', () => {
    expect(initialIconPickerTab('anim:heart')).toBe('live');
    expect(initialIconPickerTab('anim:bell')).toBe('live');
    expect(initialIconPickerTab('anim:')).toBe('live');
  });
  it('a pic: value opens the Color tab', () => {
    expect(initialIconPickerTab('pic:food')).toBe('color');
    expect(initialIconPickerTab('pic:santa-belt')).toBe('color');
    expect(initialIconPickerTab('pic:')).toBe('color');
  });
  it('no selection opens the Color tab', () => {
    expect(initialIconPickerTab('')).toBe('color');
  });
  it('a bare Lucide name opens the Black & white tab', () => {
    expect(initialIconPickerTab('Tag')).toBe('mono');
    expect(initialIconPickerTab('Coffee')).toBe('mono');
    expect(initialIconPickerTab('Utensils')).toBe('mono');
    expect(initialIconPickerTab('MoreHorizontal')).toBe('mono');
    expect(initialIconPickerTab('HeartPulse')).toBe('mono');
  });
  it('anything else falls back to the Black & white tab', () => {
    expect(initialIconPickerTab('Nope')).toBe('mono');
    expect(initialIconPickerTab('PIC:food')).toBe('mono');
  });
});

describe('tab labels in all four languages (v7.6.94)', () => {
  it('has exactly three tabs in Live, Color, Black & white order', () => {
    expect(PICKER_TABS.map((t) => t.key)).toEqual(['live', 'color', 'mono']);
    expect(new Set(PICKER_TABS.map((t) => t.key)).size).toBe(3);
  });
  it('renders the builder-authored label in every language', () => {
    const expected: Record<string, Record<string, string>> = {
      live: { my: 'လှုပ်ရှားသော', en: 'Live', th: 'เคลื่อนไหว', zh: '动态' },
      color: { my: 'အရောင်', en: 'Color', th: 'สี', zh: '彩色' },
      mono: { my: 'အဖြူအမည်း', en: 'Black & white', th: 'ขาวดำ', zh: '黑白' },
    };
    for (const tab of PICKER_TABS) {
      for (const lang of ['my', 'en', 'th', 'zh'] as const) {
        expect(labelOf(tab, lang)).toBe(expected[tab.key][lang]);
      }
      // TH/ZH are authored here, not the English fallback.
      expect(labelOf(tab, 'th')).not.toBe(tab.labelEn);
      expect(labelOf(tab, 'zh')).not.toBe(tab.labelEn);
    }
  });
  it('no tab label is blank and none is called "sticker"', () => {
    for (const tab of PICKER_TABS) {
      for (const lang of ['my', 'en', 'th', 'zh'] as const) {
        const label = labelOf(tab, lang);
        expect(label.trim().length).toBeGreaterThan(0);
        expect(label.toLowerCase()).not.toContain('sticker');
      }
    }
  });
});

describe('tab bar + conditional render (source pins, v7.6.94)', () => {
  it('labels come from labelOf inline fields, with no new pick() pair', () => {
    const src = readSrc('../../components/CategoriesView.tsx');
    expect(src).toContain('export const PICKER_TABS');
    expect(src).toContain('labelOf(tab, lang)');
    const tabsBlock = src.slice(src.indexOf('export const PICKER_TABS'), src.indexOf('];', src.indexOf('export const PICKER_TABS')) + 2);
    expect(tabsBlock).not.toContain('pick(');
    expect(src.match(/labelMy: 'လှုပ်ရှားသော'/g)).toHaveLength(1);
    expect(src.match(/labelMy: 'အရောင်'/g)).toHaveLength(1);
    expect(src.match(/labelMy: 'အဖြူအမည်း'/g)).toHaveLength(1);
  });
  it('the tab bar sits above the scroll box with tab semantics', () => {
    const src = readSrc('../../components/CategoriesView.tsx');
    expect(src.match(/role="tablist"/g)).toHaveLength(1);
    expect(src.match(/role="tab"/g)).toHaveLength(1);
    expect(src).toContain('aria-selected={isActive}');
    expect(src.indexOf('role="tablist"')).toBeLessThan(src.indexOf('max-h-72'));
    expect(src).toContain('bg-slate-100 p-1 rounded-xl');
    expect(src).toContain('bg-white text-slate-900 shadow-xs');
    expect(src).toContain('focus-visible:ring-2 focus-visible:ring-emerald-600');
  });
  it('tab state is per-instance, derived once from the opening selection', () => {
    const picker = pickerSlice();
    expect(picker).toContain('const [activeTab, setActiveTab] = useState<IconPickerTab>(() => initialIconPickerTab(selectedValue));');
    expect(picker).toContain('onClick={() => setActiveTab(tab.key)}');
    expect(picker).not.toContain('useContext');
    expect(picker).not.toContain('createContext');
  });
  it('only the active family mounts, in Color, Mono, Live source order', () => {
    const picker = pickerSlice();
    expect(picker).toContain("activeTab === 'color'");
    expect(picker).toContain("activeTab === 'mono'");
    expect(picker).toContain("activeTab === 'live'");
    expect(picker.indexOf("activeTab === 'color'")).toBeLessThan(picker.indexOf('PICTORIAL_ICON_GROUPS.map'));
    expect(picker.indexOf('PICTORIAL_ICON_GROUPS.map')).toBeLessThan(picker.indexOf("activeTab === 'mono'"));
    expect(picker.indexOf("activeTab === 'mono'")).toBeLessThan(picker.indexOf('CATEGORY_ICON_GROUPS.map'));
    expect(picker.indexOf('CATEGORY_ICON_GROUPS.map')).toBeLessThan(picker.indexOf("activeTab === 'live'"));
    expect(picker.indexOf("activeTab === 'live'")).toBeLessThan(picker.indexOf('<AnimatedPickerSection'));
    expect(picker.match(/<AnimatedPickerSection/g)).toHaveLength(1);
    expect(picker.match(/labelOf\(group, lang\)/g)).toHaveLength(2);
  });
  it('the lazy boundary and blank Suspense fallback are unchanged', () => {
    const src = readSrc('../../components/CategoriesView.tsx');
    expect(src.match(/lazy\(\(\) => import\('\.\/iconsroom\/AnimatedPickerSection'\)\)/g)).toHaveLength(1);
    expect(src).toContain('<Suspense fallback={<div className="p-2" aria-hidden="true" />}>');
    expect(src).not.toContain('IconsRoomChunk');
    expect(src).not.toContain('-icon.tsx');
  });
  it('the group-filter select stays Live-only; Color and Mono keep headings, unpaginated', () => {
    const picker = pickerSlice();
    expect(picker).not.toContain('<select');
    expect(picker).not.toContain('animatedPageKeys');
    const section = readSrc('../../components/iconsroom/AnimatedPickerSection.tsx');
    expect(section).toContain('<select');
    expect(section).toContain('animatedPageKeys');
  });
  it('the Color block keeps the lock tap verbatim, the only lock call site', () => {
    const picker = pickerSlice();
    expect(picker.match(/isPictorialLocked\(entry\.key, plan\)/g)).toHaveLength(1);
    expect(picker).toContain('if (locked) { onOpenUpgradeModal(); return; }');
    expect(picker).toContain('pictorialIconUrl(entry.key)');
    expect(picker).toContain('<Lock className="w-2.5 h-2.5 text-white" />');
    expect(picker).toContain('ring-2 ring-emerald-600 ring-offset-1 scale-105');
  });
  it('the Mono block keeps Lucide selection verbatim', () => {
    const picker = pickerSlice();
    expect(picker).toContain('onChange(iconName)');
    expect(picker).toContain('<CategoryIcon name={iconName} className="w-4 h-4" />');
  });
  it('the Live cell tap-to-play is untouched in the section file', () => {
    const section = readSrc('../../components/iconsroom/AnimatedPickerSection.tsx');
    expect(section).toContain('onChange(value)');
    expect(section).toContain('playAnimatedSvg(svg)');
    expect(section).toContain("const value = `anim:${key}`;");
  });
  it('the selected-value dot sits on the tab holding the selection', () => {
    const picker = pickerSlice();
    expect(picker).toContain('const selectedTab = initialIconPickerTab(selectedValue);');
    expect(picker).toContain('{selectedTab === tab.key && (');
    expect(picker).toContain('w-1.5 h-1.5 rounded-full bg-emerald-600');
  });
  it('all four call sites share the one tabbed picker; no second tab bar exists', () => {
    const src = readSrc('../../components/CategoriesView.tsx');
    expect(src.match(/<IconPickerGrid/g)).toHaveLength(3);
    const modal = readSrc('../../components/CategoryPickerModal.tsx');
    expect(modal).toContain("import { IconPickerGrid } from './CategoriesView';");
    expect(modal.match(/<IconPickerGrid/g)).toHaveLength(1);
    expect(modal).not.toContain('role="tablist"');
  });
  it('nothing in the picker is named "sticker"', () => {
    const src = readSrc('../../components/CategoriesView.tsx');
    expect(src.toLowerCase()).not.toContain('sticker');
  });
  it('Windows backslash paths normalise to slash paths', () => {
    expect(normalizeTestPath('src\\components\\CategoriesView.tsx')).toBe('src/components/CategoriesView.tsx');
    expect(normalizeTestPath('src\\utils\\__tests__\\iconPickerTabs7694.test.ts')).toBe('src/utils/__tests__/iconPickerTabs7694.test.ts');
  });
});

describe('version pins (v7.6.94)', () => {
  it('constants, version.json and the top history entry agree, with no Admin strings', () => {
    expect(CURRENT_APP_VERSION).toBe('v7.6.94');
    expect(CURRENT_BUILD_NUMBER).toBe(408);
    expect(VERSION_JSON.version).toBe('v7.6.94');
    expect(VERSION_JSON.buildNumber).toBe(408);
    const top = VERSION_HISTORY[0];
    expect(top.version).toBe('v7.6.94');
    expect(top.buildNumber).toBe(408);
    expect(top.changesMy).toHaveLength(5);
    expect(top.changesEn).toHaveLength(5);
    expect(top.changesTh).toEqual([]);
    expect(top.changesZh).toEqual([]);
    expect(VERSION_JSON.changesMy).toEqual(top.changesMy);
    expect(VERSION_JSON.changesEn).toEqual(top.changesEn);
    expect(top.changesMy.join(' ')).not.toContain('Admin');
    expect(top.changesEn.join(' ')).not.toContain('Admin');
  });
});
