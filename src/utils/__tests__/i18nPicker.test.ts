import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { SUPPORTED_LANGS } from '../i18n';

describe('SUPPORTED_LANGS (4 languages, §5.2)', () => {
  it('has exactly my, en, th, zh in order', () => {
    expect(SUPPORTED_LANGS.map((l) => l.code)).toEqual(['my', 'en', 'th', 'zh']);
  });
  it('carries the native labels and English labels', () => {
    expect(SUPPORTED_LANGS.map((l) => l.nativeLabel)).toEqual(['မြန်မာ', 'English', 'ไทย', '中文']);
    expect(SUPPORTED_LANGS.map((l) => l.labelEn)).toEqual(['Burmese', 'English', 'Thai', 'Chinese']);
  });
  it('has a flag for every supported language (FLAGS lives in the modal, source wiring)', () => {
    const src = readFileSync(new URL('../../components/LanguagePickerModal.tsx', import.meta.url), 'utf-8');
    expect(src).toContain('const FLAGS: Record<Lang, string>');
    expect(src).toContain("my: '🇲🇲'");
    expect(src).toContain("en: '🇬🇧'");
    expect(src).toContain("th: '🇹🇭'");
    expect(src).toContain("zh: '🇨🇳'");
  });
  it('persists under the same ngwe_lang key (source wiring)', () => {
    const app = readFileSync(new URL('../../App.tsx', import.meta.url), 'utf-8');
    expect(app).toContain("usePersistedState<Lang>('ngwe_lang'");
  });
});

describe('LanguagePickerModal (source wiring, §5.2)', () => {
  it('renders the 2x2 grid from SUPPORTED_LANGS with flags', () => {
    const src = readFileSync(new URL('../../components/LanguagePickerModal.tsx', import.meta.url), 'utf-8');
    expect(src).toContain('grid-cols-2');
    expect(src).toContain('SUPPORTED_LANGS.map');
    expect(src).toContain('FLAGS[l.code]');
    expect(src).toContain("Record<Lang, string>");
    expect(src).toContain('th:');
    expect(src).toContain('zh:');
  });
});
