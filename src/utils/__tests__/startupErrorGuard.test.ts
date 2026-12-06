import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { shouldIgnoreGlobalScriptError } from '../startupErrorGuard';

const ROOT = resolve(__dirname, '../../..');
const readRepoFile = (relPath: string) => readFileSync(resolve(ROOT, relPath), 'utf8');

describe('Startup Script Error Guard (iOS Safari Share / Extensions)', () => {
  it('ignores masked "Script error.", extension URLs, and post-mount errors', () => {
    expect(
      shouldIgnoreGlobalScriptError({
        message: 'Script error.',
        filename: '',
        appMounted: false,
        pageOrigin: 'https://www.ngwesaryin.cc.cd',
      }),
    ).toBe(true);

    expect(
      shouldIgnoreGlobalScriptError({
        message: 'TypeError: null is not an object',
        filename: 'safari-web-extension://1234/content.js',
        appMounted: false,
        pageOrigin: 'https://www.ngwesaryin.cc.cd',
      }),
    ).toBe(true);

    expect(
      shouldIgnoreGlobalScriptError({
        message: 'Some late error',
        filename: 'https://www.ngwesaryin.cc.cd/assets/index.js',
        appMounted: true,
        pageOrigin: 'https://www.ngwesaryin.cc.cd',
      }),
    ).toBe(true);
  });

  it('allows real pre-mount first-party startup errors to show recovery UI', () => {
    expect(
      shouldIgnoreGlobalScriptError({
        message: 'Failed to initialize Firebase',
        filename: 'https://www.ngwesaryin.cc.cd/assets/index-123.js',
        appMounted: false,
        pageOrigin: 'https://www.ngwesaryin.cc.cd',
      }),
    ).toBe(false);
  });

  it('hardens index.html and main.tsx against tearing down mounted React DOM on "Script error."', () => {
    const html = readRepoFile('index.html');
    expect(html).toContain('window.__ngweAppMounted = false;');
    expect(html).toContain("msg === 'Script error.'");
    expect(html).toContain('window.location.origin');
    expect(html).toContain('textContent = msg');

    const mainSrc = readRepoFile('src/main.tsx');
    expect(mainSrc).toContain('shouldIgnoreGlobalScriptError');
    expect(mainSrc).toContain('(window as any).__ngweAppMounted = true;');
    expect(mainSrc).toContain("window.removeEventListener('error'");
  });
});
