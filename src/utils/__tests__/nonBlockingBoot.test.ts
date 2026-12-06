import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const ROOT = resolve(__dirname, '../../..');
const readRepoFile = (relPath: string) => readFileSync(resolve(ROOT, relPath), 'utf8');

describe('Non-Blocking Mobile & iOS Standalone PWA Boot', () => {
  it('marks external Google Fonts link non-blocking with media="print" and upgrades after load in main.tsx', () => {
    const html = readRepoFile('index.html');
    expect(html).toContain('id="ngwe-google-fonts"');
    expect(html).toContain('rel="stylesheet" media="print"');
    expect(html).not.toContain('onload="this.media=\'all\'"');

    const mainSrc = readRepoFile('src/main.tsx');
    expect(mainSrc).toContain("document.getElementById('ngwe-google-fonts')");
    expect(mainSrc).toContain("gfLink.media = 'all'");
    expect(mainSrc).toContain('setTimeout(() => {');
  });

  it('batches Service Worker precaching with core assets prioritized ahead of icons', () => {
    const swSrc = readRepoFile('public/sw.js');
    expect(swSrc).toContain('[phase6.3]');
    expect(swSrc).toContain("allUrls.filter((u) => !u.startsWith('/icons/'))");
    expect(swSrc).toContain('const BATCH_SIZE = 16;');
    expect(swSrc).toContain('await cache.addAll(list.slice(i, i + BATCH_SIZE));');
  });
});
