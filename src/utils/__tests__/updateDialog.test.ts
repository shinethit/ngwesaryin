// Upgrade dialog redesign: calm positive copy (never commanding),
// locked UI while installing, visible Retry + Later in the failed
// state, reason-aware failures, 30s watchdog, mascot moods, spring
// motion with reduced-motion fallback, th/zh coverage for new copy.
// Source pins (no test renderer in this repo; vitest node env).
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { PAIRS, TEMPLATE_TABLE } from '../../data/i18nTables';

const read = (rel: string) =>
  readFileSync(new URL(rel, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const APP = read('../../App.tsx');
const DIALOG = read('../../components/UpdateDialog.tsx');
const HISTORY = read('../../components/VersionHistoryModal.tsx');

describe('no imperatives in the update flow', () => {
  it('dialog + version history carry no commanding copy', () => {
    for (const src of [DIALOG, HISTORY]) {
      expect(src).not.toContain('ခဏစောင့်ပါ');
      expect(src).not.toContain('ထပ်မနှိပ်ပါနှင့်');
      expect(src).not.toContain('နှိပ်ပါ');
      expect(src).not.toContain('Please wait');
      expect(src).not.toContain('do not tap');
      expect(src).not.toContain('Tap "');
    }
    expect(APP).not.toContain('ခဏစောင့်ပါ');
    expect(APP).not.toContain('Please wait a moment');
    expect(APP).not.toContain('ထပ်မနှိပ်ပါနှင့်');
  });

  it('progress copy is positive', () => {
    expect(DIALOG).toContain('ပိုကောင်းလာနေပါပြီ…');
    expect(DIALOG).toContain('Getting better…');
    expect(APP).toContain('ပိုကောင်းလာနေပါပြီ…');
    expect(HISTORY).toContain('ပိုကောင်းလာနေပါပြီ…');
  });
});

describe('locked while installing, never hidden when action is needed', () => {
  it('dialog buttons disable + pointer-events-none + aria-disabled while updating', () => {
    expect(DIALOG).toContain("const locked = phase === 'updating';");
    expect(DIALOG.split('disabled={locked}').length - 1).toBeGreaterThanOrEqual(2);
    expect(DIALOG.split('aria-disabled={locked}').length - 1).toBeGreaterThanOrEqual(2);
    expect(DIALOG.split('pointer-events-none').length - 1).toBeGreaterThanOrEqual(2);
    expect(DIALOG).toContain('role="dialog"');
    expect(DIALOG).toContain('aria-modal="true"');
    expect(DIALOG).toContain('aria-live="polite"');
    // Escape is swallowed while locked, Later otherwise.
    expect(DIALOG).toContain('if (!locked) onLater();');
  });

  it('failed state always shows Retry beside Later', () => {
    expect(DIALOG).toContain("phase === 'failed'");
    expect(DIALOG).toContain("pick('ထပ်စမ်းမည်', 'Retry', lang)");
    expect(DIALOG).toContain("pick('နောက်မှ', 'Later', lang)");
    // Later is not conditioned away in any phase.
    expect(DIALOG).not.toContain("phase !== 'failed'");
    // Retry routing: offline re-runs apply, other failures the fallback.
    expect(APP).toContain("updatePhase === 'failed' && updateFailReason === 'offline' ? handleUpdateNow");
    expect(APP).toContain("updatePhase === 'failed' ? handleUpdateFallbackReload");
  });

  it('version history failed state shows Retry even with no pending update', () => {
    expect(HISTORY).toContain("updateKind === 'failed'");
    expect(HISTORY).toContain('pendingUpdate ? handleForceUpdate : handleCheckUpdate');
    expect(HISTORY).toContain("pick('ထပ်စမ်းမည်', 'Retry', lang)");
    expect(HISTORY).toContain('disabled={locked}');
    expect(HISTORY).toContain('pointer-events-none');
    expect(HISTORY).toContain('if (!locked) onClose()');
  });
});

describe('states prepared with recovery', () => {
  it('offline at tap goes straight to the offline failed state', () => {
    const nowSlice = APP.slice(APP.indexOf('const handleUpdateNow'), APP.indexOf('const handleUpdateReload'));
    expect(nowSlice).toContain('!navigator.onLine');
    expect(nowSlice).toContain("setUpdateFailReason('offline')");
    expect(HISTORY).toContain("setFailReason('offline')");
  });

  it('watchdog transitions stuck updating to failed in both surfaces', () => {
    expect(APP).toContain('}, 30000);');
    expect(APP).toContain("setUpdateFailReason(typeof navigator !== 'undefined' && !navigator.onLine ? 'offline' : 'timeout')");
    expect(HISTORY).toContain('}, 30000);');
  });

  it('reason-aware failed copy reassures records are safe', () => {
    for (const src of [DIALOG, HISTORY]) {
      expect(src).toContain('စာရင်းတွေ လုံခြုံပါတယ်');
      expect(src).toContain('Your records are safe');
    }
    expect(DIALOG).toContain("failReason === 'offline'");
    expect(DIALOG).toContain("failReason === 'timeout'");
    // Online-return retry hint.
    expect(APP).toContain("window.addEventListener('online', onOnlineHint)");
    expect(DIALOG).toContain('လိုင်း ပြန်ရပါပြီ');
  });

  it('checking + already-latest states exist in version history', () => {
    expect(HISTORY).toContain("'checking' | 'available' | 'latest' | 'updating' | 'failed'");
    expect(HISTORY).toContain('ဗားရှင်းအသစ် ရှိမရှိ ကြည့်နေပါတယ်…');
    expect(HISTORY).toContain('နောက်ဆုံးပေါ် ဗားရှင်း ({0}) ဖြစ်နေပါပြီ');
    expect(HISTORY).toContain('animate-spin');
  });

  it('ready + deferred keep calm explanations and their actions', () => {
    expect(DIALOG).toContain('ဗားရှင်းအသစ် အသင့်ဖြစ်ပါပြီ');
    expect(DIALOG).toContain('ဗားရှင်းအသစ် ရောက်နေပါပြီ');
    expect(APP).toContain("updatePhase === 'ready' ? handleUpdateReload");
    expect(APP).toContain("updatePhase === 'deferred' ? handleUpdateNow");
  });
});

describe('motion + mascot', () => {
  it('spring presets, stagger, progress creep and shimmer', () => {
    expect(DIALOG).toContain('stiffness: 260, damping: 24'); // soft panel
    expect(DIALOG).toContain('stiffness: 280, damping: 22'); // settle stagger/complete
    expect(DIALOG).toContain('stiffness: 520, damping: 16'); // pop sparkle/mascot
    expect(DIALOG).toContain('STAGGER_MS = 65');
    expect(DIALOG).toContain("state === 'ready' ? '100%' : '90%'");
    expect(DIALOG).toContain("x: ['-120%', '320%']"); // indeterminate shimmer
    expect(DIALOG).toContain('useReducedMotion');
    expect(DIALOG).not.toContain('letterSpacing');
    expect(DIALOG).not.toContain('tracking-');
  });

  it('lucky-cat mascot reacts per state, static under reduced motion', () => {
    expect(DIALOG).toContain('/mascots/cat.png');
    for (const mood of ['idle', 'working', 'celebrate', 'calm']) {
      expect(DIALOG).toContain(mood);
    }
    expect(DIALOG).toContain("phase === 'updating' ? 'working'");
    expect(DIALOG).toContain("phase === 'failed' ? 'calm'");
    expect(DIALOG).toContain('mood="celebrate"'); // What's New success
    expect(APP).toContain('<UpdateMascot mood="working"'); // flight banner
  });
});

describe('i18n coverage for new copy', () => {
  it('every new pair/template resolves th + zh', () => {
    const pairs: Array<[string, string]> = [
      ['ပိုကောင်းလာနေပါပြီ…', 'Getting better…'],
      ['ထပ်စမ်းမည်', 'Retry'],
      ['လိုင်း ပြန်ရပါပြီ။ အသစ်ယူဖို့ အဆင်သင့်ဖြစ်ပါပြီ။', 'Connection is back. The update is ready to retry.'],
      ['ပိုမိုကောင်းမွန်သော ဗားရှင်းအသစ် ထွက်ရှိပါပြီ။', 'A newer, better version is here.'],
      ['ဗားရှင်းအသစ် ရှိမရှိ ကြည့်နေပါတယ်…', 'Looking for a newer version…'],
    ];
    for (const [my, en] of pairs) {
      const hit = PAIRS.get(my + '\0' + en);
      expect(hit, en).toBeTruthy();
      expect(hit![0]).toBeTruthy();
      expect(hit![1]).toBeTruthy();
    }
    expect(TEMPLATE_TABLE.has('🎉 ဗားရှင်းအသစ် ({0}) ရရှိပါပြီ\0🎉 New version ({0}) is here')).toBe(true);
    expect(TEMPLATE_TABLE.has('✨ နောက်ဆုံးပေါ် ဗားရှင်း ({0}) ဖြစ်နေပါပြီ။\0✨ Up to date on {0}.')).toBe(true);
  });
});
