import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const ROOT = resolve(__dirname, '../../..');
const readRepoFile = (relPath: string) => readFileSync(resolve(ROOT, relPath), 'utf8');

describe('Non-Blocking Mobile & iOS Standalone PWA Boot', () => {
  it('avoids external blocking Google Fonts stylesheets and preserves viewport accessibility', () => {
    const html = readRepoFile('index.html');
    expect(html).not.toContain('fonts.googleapis.com');
    expect(html).not.toContain('user-scalable=no');

    const mainSrc = readRepoFile('src/main.tsx');
    expect(mainSrc).not.toContain('user-scalable=no');
    expect(mainSrc).toContain('setTimeout(() => {');
  });

  it('batches Service Worker precaching with core assets prioritized ahead of icons', () => {
    const swSrc = readRepoFile('public/sw.js');
    expect(swSrc).toContain('[phase6.3]');
    // [v7.7.89] Pictures/fonts split out by the persistent-asset
    // predicate (icons, mascots, fonts), still after the core code.
    expect(swSrc).toContain('allUrls.filter((u) => !isPersistentAsset(u))');
    expect(swSrc).toContain("const PERSISTENT_PREFIXES = ['/icons/', '/mascots/', '/fonts/'];");
    expect(swSrc).toContain('const BATCH_SIZE = 16;');
    // [v7.7.14] Precache is per-asset with timeouts (no atomic
    // addAll): one failed/hanging asset cannot kill the offline
    // install; only the entry shell is install-critical.
    expect(swSrc).not.toContain('cache.addAll');
    expect(swSrc).toContain('async function precacheOne(url, targetCache)'); // [v7.7.90] target = generation or persistent picture cache
    expect(swSrc).toContain('fetchWithTimeout');
    expect(swSrc).toContain('Icons are best-effort per file');
  });
});
