// [v7.6.73] Automatic PWA updates: the version check runs on
// mount + foreground return + online, the prompt and the
// background apply are split by the snooze, editing defers the
// apply into a pending version retried on focusout / modal close,
// the deferred state shows the amber modal routing to
// handleUpdateNow, and the flight banner shows only while
// updating without the modal. Source pins (no test renderer in
// this repo; vitest node env). Sources are read via new URL(...,
// import.meta.url): NO path comparisons, so no Windows separator
// risk. Phone-only behaviours are labelled exactly
// 'ဖုန်းစစ်ဆေးမှု လိုအပ်' in the delivery report, never claimed here.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';

const APP_SRC = readFileSync(new URL('../../App.tsx', import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const MAIN_SRC = readFileSync(new URL('../../main.tsx', import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const HELPER_SRC = readFileSync(new URL('../../lib/applyAppUpdate.ts', import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const SW_SRC = readFileSync(new URL('../../../public/sw.js', import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const DIALOG_SRC = readFileSync(new URL('../../components/UpdateDialog.tsx', import.meta.url), 'utf8').replace(/\r\n/g, '\n');

function countOccurrences(haystack: string, needle: string): number {
  return haystack.split(needle).length - 1;
}

describe('checkForUpdate triggers (v7.6.73)', () => {
  it('is invoked from mount, visibilitychange, and online', () => {
    expect(APP_SRC).toContain('const checkForUpdate = useCallback');
    expect(APP_SRC).toContain('useEffect(() => { void checkForUpdate(); }, [checkForUpdate]);');
    expect(APP_SRC).toContain("const onVisible = () => { if (document.visibilityState === 'visible') void checkForUpdate(); };");
    expect(APP_SRC).toContain('const onOnline = () => { void checkForUpdate(); };');
    expect(APP_SRC).toContain("document.addEventListener('visibilitychange', onVisible);");
    expect(APP_SRC).toContain("window.addEventListener('online', onOnline);");
  });

  it('does not re-fetch while an update is already applying', () => {
    expect(APP_SRC).toContain("if (updatePhaseRef.current === 'updating') return;");
  });

  it('the version fetch is unchanged: no-store, 5s timeout, cache-busted URL', () => {
    expect(APP_SRC).toContain("fetch('/version.json?t=' + Date.now(), {");
    expect(APP_SRC).toContain("cache: 'no-store',");
    expect(APP_SRC).toContain('setTimeout(() => controller.abort(), 5000)');
    expect(SW_SRC).toContain("if (url.pathname === '/version.json') {");
  });
});

describe('snooze split: prompt vs background (v7.6.73)', () => {
  it('the prompt is guarded by snooze AND attempted, the auto-apply call is not inside that guard', () => {
    expect(APP_SRC).toContain('if (!snoozed && !attempted) {');
    expect(APP_SRC).toContain('}\n      await attemptAutoUpdate(cloudVersion, cloudBuild, changesMy, changesEn, changesTh, changesZh, snoozed);');
  });

  it('an attempted version still retries when a pending version waits', () => {
    expect(APP_SRC).toContain('if (attempted && !(pending && pending.version === cloudVersion)) return;');
  });
});

describe('attemptAutoUpdate editing deferral (v7.6.73)', () => {
  it('checks isEditingNow before applyAppUpdate and records a pending version when editing', () => {
    const slice = APP_SRC.slice(
      APP_SRC.indexOf('const attemptAutoUpdate'),
      APP_SRC.indexOf('applyAppUpdate({ version, timeoutMs: 15000'),
    );
    expect(slice.indexOf('isEditingNow()')).toBeLessThan(slice.indexOf('setUpdatePhase'));
    expect(APP_SRC).toContain('pendingAutoVersionRef.current = { version, buildNumber, changesMy, changesEn, changesTh, changesZh };');
    expect(APP_SRC).toContain('deferFallbackWhileEditing: () => isEditingNow()');
  });

  it('isEditingNow mirrors the main.tsx four-part editable test plus the four data-entry modals', () => {
    expect(APP_SRC).toContain("el.tagName === 'INPUT'");
    expect(APP_SRC).toContain("el.tagName === 'TEXTAREA'");
    expect(APP_SRC).toContain("el.tagName === 'SELECT'");
    expect(APP_SRC).toContain('el.isContentEditable');
    expect(APP_SRC).toContain('isTxModalOpen || isDebtModalOpen || isRepaymentModalOpen || isReconcileModalOpen');
  });

  it('retries on focusout (300ms) and on data-entry modal close', () => {
    expect(APP_SRC).toContain("window.addEventListener('focusout', onFocusOut);");
    expect(APP_SRC).toContain('timer = setTimeout(() => { void checkForUpdate(); }, 300);');
    expect(APP_SRC).toContain('if (pendingAutoVersionRef.current) { void checkForUpdate(); }');
  });

  it('Later clears the pending ref', () => {
    const laterIdx = APP_SRC.indexOf('const handleUpdateLater');
    const laterSlice = APP_SRC.slice(laterIdx, laterIdx + 600);
    expect(laterSlice).toContain('pendingAutoVersionRef.current = null;');
  });
});

describe('deferred state + flight banner (v7.6.73)', () => {
  it('deferred is in the phase union with amber styling and the Update routing', () => {
    expect(DIALOG_SRC).toContain("'idle' | 'updating' | 'ready' | 'failed' | 'deferred'");
    expect(APP_SRC).toContain('useState<UpdatePhase>');
    expect(DIALOG_SRC).toContain("phase === 'ready' || phase === 'deferred'");
    expect(APP_SRC).toContain("onPrimary={updatePhase === 'deferred' ? handleUpdateNow :");
  });

  it('deferred status text is verbatim in both languages', () => {
    expect(DIALOG_SRC).toContain('ဗားရှင်းအသစ် ရောက်နေပါပြီ။ ရိုက်ထားတာ လုံခြုံအောင် အခုအချိန်မှာ စောင့်ထားပါတယ်။');
    expect(DIALOG_SRC).toContain('A new version has arrived. Applying it is waiting so nothing typed is lost.');
  });

  it('the flight banner renders only while updating without the modal, with no focus steal', () => {
    expect(APP_SRC).toContain('{updatePhase === \'updating\' && !updateAvailable && (');
    expect(APP_SRC).toContain('ပိုကောင်းလာနေပါပြီ…');
    expect(APP_SRC).toContain('Getting better…');
    expect(APP_SRC).toContain('fixed bottom-4 inset-x-4 z-[150]');
    const bannerIdx = APP_SRC.indexOf("{updatePhase === 'updating' && !updateAvailable && (");
    const bannerSlice = APP_SRC.slice(bannerIdx, bannerIdx + 500);
    expect(bannerSlice).not.toContain('autoFocus');
    expect(bannerSlice).not.toContain('<button');
  });

  it('the ngwe:update-pending listener is unchanged', () => {
    expect(APP_SRC).toContain("window.addEventListener('ngwe:update-pending', onPending);");
  });
});

describe('main.tsx deferred-update tracking (v7.6.73)', () => {
  it('tracks updatePending and re-checks it on foreground return and online', () => {
    expect(MAIN_SRC).toContain('let updatePending = false;');
    expect(MAIN_SRC).toContain('updatePending = true;');
    expect(MAIN_SRC).toContain('updatePending = false;');
    expect(countOccurrences(MAIN_SRC, 'if (updatePending) reloadForUpdate();')).toBe(2);
    expect(MAIN_SRC).toContain("window.addEventListener('online', () => {");
  });

  it('the typing-guard test and the hadControllerAtLoad rule are textually unchanged', () => {
    expect(MAIN_SRC).toContain("const hadControllerAtLoad = !!navigator.serviceWorker.controller;");
    expect(MAIN_SRC).toContain("(el.tagName === 'INPUT' ||");
    expect(MAIN_SRC).toContain("el.tagName === 'TEXTAREA' ||");
    expect(MAIN_SRC).toContain("el.tagName === 'SELECT' ||");
    expect(MAIN_SRC).toContain('el.isContentEditable);');
  });
});

describe('applyAppUpdate opt-in (v7.6.73)', () => {
  it('declares the optional parameter and consults it at both fallback entry points', () => {
    expect(HELPER_SRC).toContain('deferFallbackWhileEditing?: () => boolean;');
    expect(HELPER_SRC).toContain('const shouldDeferFallback = (): boolean => {');
    expect(countOccurrences(HELPER_SRC, 'shouldDeferFallback()')).toBe(2);
  });
});
