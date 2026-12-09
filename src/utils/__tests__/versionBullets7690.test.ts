// [v7.6.90] Version History bullet-format pins: the 7.6.90
// roll, the rewritten 79-89 entries, and the whole-history
// prose-block ban (one fact per bullet, three-part info kept
// as bullet lead-ins, meaning preserved exactly).
// [v7.6.91] Roll section re-pinned: 7.6.91 on top, 7.6.90
// demoted to index 1, 7.6.89 to index 2, 7.6.88 to index 3.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import {
  CURRENT_APP_VERSION,
  CURRENT_BUILD_NUMBER,
  VERSION_HISTORY,
} from '../../data/versionHistory';

function normalizeTestPath(p: string): string {
  return p.replace(/\\/g, '/');
}

const VERSION_JSON = JSON.parse(
  readFileSync(new URL('../../../public/version.json', import.meta.url), 'utf8'),
);
const PKG = JSON.parse(readFileSync(new URL('../../../package.json', import.meta.url), 'utf8'));

const MY_MARKERS = ['ဘာကြောင့် ဖြစ်ရတာလဲ — ', 'ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — ', 'စမ်းသပ်စစ်ဆေးမှု ရလဒ် — '];
const EN_MARKERS = ['Root cause — ', 'How it was fixed — ', 'Verification — '];

describe('version roll pins (v7.6.91)', () => {
  it('package, version.json, sw.js stamp and history agree: 7.6.91 / build 405', async () => {
    const SW_SRC = readFileSync(new URL('../../../public/sw.js', import.meta.url), 'utf8');
    expect(PKG.version).toBe('7.6.91');
    expect(CURRENT_APP_VERSION).toBe('v7.6.91');
    expect(CURRENT_BUILD_NUMBER).toBe(405);
    expect(VERSION_JSON.version).toBe('v7.6.91');
    expect(VERSION_JSON.buildNumber).toBe(405);
    expect(SW_SRC).toContain("const APP_VERSION = 'v7.6.91';");
    const top = VERSION_HISTORY[0];
    expect(top.version).toBe('v7.6.91');
    expect(top.buildNumber).toBe(405);
    expect(top.releaseDate).toBe('2026-12-09');
    expect(top.tag).toBe('fix');
    expect(top.titleMy).toBe('ရှာမရှာခင် အားလုံးပေါင်းမည် ခလုတ် ဘာကြောင့် နှိပ်၍မရလဲ သိရအောင် ပြင်ခြင်း');
    expect(top.titleEn).toBe('The Merge All button now explains itself before any search');
    expect(top.changesMy).toEqual(VERSION_JSON.changesMy);
    expect(top.changesEn).toEqual(VERSION_JSON.changesEn);
    expect(top.changesMy).toHaveLength(5);
    expect(top.changesEn).toHaveLength(5);
    expect(JSON.stringify(VERSION_HISTORY[0])).not.toContain('Admin');
    expect(typeof VERSION_JSON.releasedAt).toBe('string');
    expect(VERSION_JSON.releasedAt.length).toBeGreaterThan(0);
  });
  it('the demoted v7.6.90 entry keeps its bullets at index 1', () => {
    const prev = VERSION_HISTORY[1];
    expect(prev.version).toBe('v7.6.90');
    expect(prev.buildNumber).toBe(404);
    expect(prev.releaseDate).toBe('2026-12-09');
    expect(prev.changesMy).toHaveLength(13);
    expect(prev.changesEn).toHaveLength(13);
    expect(prev.titleMy).toContain('ဘားတွေ ငြိမ်အောင်');
    expect(prev.titleEn).toContain('Bars stay pinned');
    expect(prev.changesTh).toEqual([]);
    expect(prev.changesZh).toEqual([]);
    expect(JSON.stringify(prev)).not.toContain('Admin');
  });
  it('the v7.6.89 entry keeps its rewritten bullets at index 2', () => {
    const e = VERSION_HISTORY[2];
    expect(e.version).toBe('v7.6.89');
    expect(e.changesMy).toHaveLength(12);
    expect(e.changesEn).toHaveLength(12);
    expect(e.changesMy[0]).toContain('ဘာကြောင့် ဖြစ်ရတာလဲ');
    expect(e.changesMy[1]).toContain('ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ');
    expect(e.changesMy[2]).toContain('စမ်းသပ်စစ်ဆေးမှု ရလဒ်');
    expect(e.changesEn[0]).toContain('Root cause');
    expect(e.changesEn[1]).toContain('How it was fixed');
    expect(e.changesEn[2]).toContain('Verification');
  });
  it('the v7.6.88 entry keeps its rewritten bullets at index 3', () => {
    const e = VERSION_HISTORY[3];
    expect(e.version).toBe('v7.6.88');
    expect(e.changesMy).toHaveLength(3);
    expect(e.changesEn).toHaveLength(3);
  });
});

describe('whole-history bullet format', () => {
  it('no changes element anywhere packs the three-part prose cycle', () => {
    for (const entry of VERSION_HISTORY) {
      for (const el of entry.changesMy) {
        const hits = MY_MARKERS.filter((m) => el.includes(m)).length;
        expect(hits, `${entry.version} changesMy`).toBeLessThanOrEqual(1);
      }
      for (const el of entry.changesEn) {
        const hits = EN_MARKERS.filter((m) => el.includes(m)).length;
        expect(hits, `${entry.version} changesEn`).toBeLessThanOrEqual(1);
      }
    }
  });
  it('MY/EN bullet counts match fact-for-fact on the rewritten entries', () => {
    for (const ver of ['v7.6.79', 'v7.6.80', 'v7.6.81', 'v7.6.82', 'v7.6.83', 'v7.6.84', 'v7.6.85', 'v7.6.86', 'v7.6.87', 'v7.6.88', 'v7.6.89']) {
      const e = VERSION_HISTORY.find((x) => x.version === ver)!;
      expect(e.changesMy.length, ver).toBe(e.changesEn.length);
    }
    expect(VERSION_HISTORY.find((x) => x.version === 'v7.6.85')!.changesMy).toHaveLength(16);
  });
  it('Windows backslash paths normalise to slash paths', () => {
    expect(normalizeTestPath('src\\data\\versionHistory.ts')).toBe('src/data/versionHistory.ts');
  });
});
