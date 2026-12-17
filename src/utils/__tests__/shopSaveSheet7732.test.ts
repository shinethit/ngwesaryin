// [v7.7.32] Two live 7.7.31 reports:
// (a) Shop save showed "Shop deleted" — the private->public MOVE
//     deletes the original via handleDeleteShop, whose success
//     toast was the only message after tapping Save; public saves
//     showed no success message at all.
// (b) Journal editor sheet still shifting/clipped — editor fields
//     under 16px made iOS auto-zoom on focus, and overflow:hidden
//     alone does not stop iOS panning the page behind the sheet.
// Source-text pins (vitest node env). NO path comparisons: sources
// read via new URL(..., import.meta.url); the Windows case feeds
// backslash paths into a normaliser directly.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';

const read = (rel: string) =>
  readFileSync(new URL(rel, import.meta.url), 'utf8');
const HANDLERS = read('../../hooks/useDataHandlers.ts');
const SHOPS = read('../../components/ShopsView.tsx');
const APP = read('../../App.tsx');
const EDITOR = read('../../components/JournalEditorModal.tsx');
const SHEET = read('../../hooks/useSheetViewport.ts');

describe('shop save never says deleted (v7.7.32)', () => {
  it('delete handler can suppress only its success toast', () => {
    expect(HANDLERS).toContain('opts?: { silent?: boolean }');
    expect(HANDLERS).toContain(
      "if (!opts?.silent) showToast(pick('ဆိုင်အချက်အလက် ဖျက်ပြီးပါပြီ ✓'",
    );
    // Failure toast is NOT suppressed.
    expect(HANDLERS).toContain('Could not delete from cloud');
  });
  it('the move path deletes silently and then says saved', () => {
    expect(SHOPS).toContain(
      'onDeletePrivateShop(editingShop.id, { silent: true })',
    );
    expect(SHOPS).toContain('Shop saved successfully ✓');
    // Explicit delete (with confirm) still uses the normal handler.
    expect(SHOPS).toContain('const deleted = await onDeletePrivateShop(id);');
  });
  it('public create/edit save shows a success toast', () => {
    const occurrences = SHOPS.split('Shop saved successfully ✓').length - 1;
    expect(occurrences).toBe(2); // move + public save
    expect(APP).toContain('onShowToast={showToast}');
  });
  it('deleted toast exists only in the delete handler', () => {
    expect(SHOPS).not.toContain('Shop deleted successfully');
    expect(HANDLERS.split('Shop deleted successfully').length - 1).toBe(1);
  });
});

describe('journal sheet cannot shift (v7.7.32)', () => {
  it('editor fields are 16px so iOS does not auto-zoom on focus', () => {
    expect(EDITOR).not.toContain('text-[15px] leading-relaxed text-slate-900');
    expect(EDITOR).not.toContain('px-3 py-2.5 text-sm font-semibold text-slate-800');
    expect(EDITOR.split('text-base leading-relaxed text-slate-900').length - 1).toBe(3);
    expect(EDITOR.split('px-3 py-2.5 text-base font-semibold text-slate-800').length - 1).toBe(1); // v7.7.40 tag field gone, date one line
    expect(EDITOR).toContain('px-3 py-2 text-base font-semibold');
  });
  it('body is fixed-locked with scroll restore, refcounted', () => {
    expect(SHEET).toContain("body.style.position = 'fixed';");
    expect(SHEET).toContain('window.scrollTo(0, savedScrollY);');
    expect(SHEET).toContain('lockCount');
  });
  it('overlay height-only pin; scroll/offset never chased (v7.7.35)', () => {
    expect(SHEET).toContain("addEventListener('resize', update)");
    expect(SHEET).not.toContain("addEventListener('scroll'");
    expect(SHEET).not.toContain('offsetLeft');
    expect(SHEET).toContain("bottom: 'auto'");
  });
});

describe('Windows paths (v7.7.32 shop/sheet)', () => {
  const normalizeTestPath = (p: string) => p.split('\\').join('/');
  it('backslash paths normalise to slash paths', () => {
    expect(normalizeTestPath('src\\components\\ShopsView.tsx')).toBe(
      'src/components/ShopsView.tsx',
    );
    expect(normalizeTestPath('src\\hooks\\useSheetViewport.ts')).toBe(
      'src/hooks/useSheetViewport.ts',
    );
  });
});
