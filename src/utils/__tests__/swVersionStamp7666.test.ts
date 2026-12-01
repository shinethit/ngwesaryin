// [v7.6.66] Regression: the worker script MUST change bytes on
// every release — browsers detect a service-worker update ONLY by
// byte-comparing sw.js with the installed copy. From v7.6.34 to
// v7.6.65 CACHE_NAME stayed 'ngwesaryin-live-v14' and sw.js was
// byte-identical across releases, so reg.update() never found a
// new worker and the in-app Update could never complete. The
// APP_VERSION marker below is bumped with every release (same
// commit as versionHistory.ts / version.json); if a future
// version advances without touching sw.js, this test fails.
// Sources are read via new URL(..., import.meta.url): NO path
// comparisons, so no Windows separator risk.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { CURRENT_APP_VERSION } from '../../data/versionHistory';

const SW_SRC = readFileSync(
  new URL('../../../public/sw.js', import.meta.url),
  'utf8',
).replace(/\r\n/g, '\n');
const PKG = JSON.parse(
  readFileSync(new URL('../../../package.json', import.meta.url), 'utf8'),
);

describe('sw.js version stamp (v7.6.66)', () => {
  it('carries an APP_VERSION marker equal to the release version', () => {
    expect(SW_SRC).toContain(`const APP_VERSION = '${CURRENT_APP_VERSION}';`);
    expect(SW_SRC.split('const APP_VERSION =').length - 1).toBe(1);
  });

  it('derives CACHE_NAME from APP_VERSION, so every release changes the worker bytes', () => {
    expect(SW_SRC).toContain(
      "const CACHE_NAME = 'ngwesaryin-live-' + APP_VERSION;",
    );
  });

  it('contains no frozen v14 cache name', () => {
    expect(SW_SRC).not.toContain('ngwesaryin-live-v14');
  });

  it('package.json version agrees with the release version', () => {
    expect(`v${PKG.version}`).toBe(CURRENT_APP_VERSION);
  });
});
