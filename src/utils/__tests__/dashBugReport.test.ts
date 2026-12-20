import { describe, expect, it } from 'vitest';
import { readFileSync } from 'fs';
import { RingBuffer, ShakeDetector, redactText, parseUa } from '../../lib/bugReport';

const read = (p: string) => readFileSync(p, 'utf8');

describe('shake detector', () => {
  it('two strong shakes within 1s trigger, gentle motion does not', () => {
    const d = new ShakeDetector();
    expect(d.feed({ x: 0, y: 0, z: 9.8, t: 0 })).toBe(false);
    expect(d.feed({ x: 1, y: 0, z: 9.8, t: 100 })).toBe(false);
    expect(d.feed({ x: 30, y: 0, z: 9.8, t: 200 })).toBe(false);
    expect(d.feed({ x: -30, y: 0, z: 9.8, t: 600 })).toBe(true);
  });
  it('60Hz iOS stream: baseline comparison still detects shake', () => {
    const d = new ShakeDetector();
    let fired = false;
    for (let i = 0; i <= 60; i++) {
      const x = Math.sin(i / 3) * 22;
      if (d.feed({ x, y: 0, z: 9.8, t: i * 16 })) fired = true;
    }
    expect(fired).toBe(true);
  });
  it('60Hz gentle motion does not trigger', () => {
    const d = new ShakeDetector();
    let fired = false;
    for (let i = 0; i <= 120; i++) {
      if (d.feed({ x: Math.sin(i / 5) * 3, y: 0, z: 9.8, t: i * 16 })) fired = true;
    }
    expect(fired).toBe(false);
  });
  it('single shake does not trigger', () => {
    const d = new ShakeDetector();
    d.feed({ x: 0, y: 0, z: 9.8, t: 0 });
    expect(d.feed({ x: 40, y: 0, z: 9.8, t: 200 })).toBe(false);
    expect(d.feed({ x: 40, y: 0, z: 9.8, t: 3000 })).toBe(false);
  });
});

describe('ring buffer + redaction', () => {
  it('caps at limit, keeps newest', () => {
    const r = new RingBuffer<number>(3);
    [1, 2, 3, 4].forEach((n) => r.push(n));
    expect(r.all()).toEqual([2, 3, 4]);
  });
  it('redacts email, token, long numbers', () => {
    const out = redactText('fail for sithu.aung015@gmail.com amount 1500000 ghp_abcdefgh12345678 phone +959988889797');
    expect(out).not.toContain('@gmail.com');
    expect(out).not.toContain('1500000');
    expect(out).not.toContain('ghp_');
    expect(out).not.toContain('9988889797');
    expect(out).toContain('[email]');
  });
  it('parses UA coarse', () => {
    expect(parseUa('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0) AppleWebKit Safari/604')).toEqual(
      { device: 'phone', browser: 'Safari', os: 'iOS' });
  });
});

describe('bug report guardrails (source pins)', () => {
  const server = read('server/src/routes/publicAndAdmin.ts');
  const client = read('src/lib/bugReport.ts');
  const sheet = read('src/components/BugReportSheet.tsx');
  const migration = read('server/sql/009_bug_report.sql');

  it('server forces bug_report private regardless of client', () => {
    expect(server).toContain('isBug ? false : body.isPublic !== false');
    expect(migration).toContain("UPDATE public.feedbacks SET is_public = false");
  });
  it('zero-text bug report accepted, guest allowed', () => {
    expect(server).toContain("publicRoutes.post('/feedbacks', optionalAuth");
    expect(server).toContain('!isBug && (!body.comment || !body.rating)');
  });
  it('public feedback payload never carries context/screenshot', () => {
    const getSection = server.slice(server.indexOf("publicRoutes.get('/feedbacks'"), server.indexOf("publicRoutes.post('/feedbacks'"));
    expect(getSection).not.toContain('f.context');
    expect(getSection).not.toContain('context:');
    expect(getSection).not.toContain('f.screenshot');
    expect(server).toContain("adminRoutes.get('/feedback/:id/screenshot'");
  });
  it('beta policy: label text allowed, secret labels dropped, no input values', () => {
    expect(client).toContain('docs/beta-data-policy.md');
    expect(client).toContain('password|pin|token|secret|otp');
    expect(client).not.toContain('.value');
  });
  it('caps: context 64KB, screenshot 1.5MB, rate limit', () => {
    expect(server).toContain('65536');
    expect(server).toContain('1572864');
    expect(server).toContain('checkRateLimit(`fb:');
  });
  it('triggers: shake toggle, F9/Alt+B, typing guard, crash button', () => {
    expect(sheet).toContain('ShakeDetector');
    expect(sheet).toContain("e.altKey && (e.key === 'b'");
    expect(sheet).toContain('if (typing) return;');
    expect(read('src/ErrorBoundary.tsx')).toContain("trigger: 'crash'");
    expect(read('src/components/settings/GeneralSettingsSection.tsx')).toContain('လှုပ်ခါပြီး အမှား တင်ပြရန်');
  });
  it('notify webhook payload has no context/screenshot', () => {
    const start = server.indexOf('buildBugNotifyPayload');
    const payload = server.slice(start, server.indexOf('function notifyBugReport'));
    expect(payload).not.toContain('context');
    expect(payload).not.toContain('screenshot');
    expect(payload).toContain("type: 'bug_report'");
    expect(server).toContain('NOTIFY_WEBHOOK_URL');
    expect(server).toContain('x-notify-secret');
    expect(server).toContain('AbortSignal.timeout(5000)');
  });
  it('status workflow + severity + dedupe in admin', () => {
    expect(server).toContain("'in_progress', 'fixed'");
    expect(server).toContain('dupeCount');
    expect(migration).toContain('stack_hash');
  });
});

// [v7.7.75] v7.7.60 hid every in-app admin entry and the admin
// could no longer find the panel (user report 2026-12-20). The
// entries are back, each rendered ONLY under the server-issued
// isAdmin claim — this pin replaces the v7.7.60 'no button at all'
// pin with the stricter 'button exists, gate directly above it'.
describe('admin entry visible to admins only', () => {
  const surfaces: [string, string][] = [
    ['src/components/Navbar.tsx', 'navbar-admin-btn'],
    ['src/components/Sidebar.tsx', 'sidebar-admin-btn'],
    ['src/components/settings/AdvancedSettingsSection.tsx', 'settings-open-admin'],
    ['src/components/AccountModal.tsx', 'btn-account-admin-panel'],
  ];
  it('every surface has its entry, gated on isAdmin && onOpenAdminPanel', () => {
    for (const [f, id] of surfaces) {
      const s = read(f).replace(/\r\n/g, '\n');
      const at = s.indexOf(id);
      expect(at, f).toBeGreaterThan(-1);
      // The nearest conditional before the button is the admin gate.
      const before = s.slice(Math.max(0, at - 600), at);
      expect(before, f).toContain('{isAdmin && onOpenAdminPanel && (');
    }
  });
  it('App gates the open handler and the panel itself on isAdmin', () => {
    const app = read('src/App.tsx').replace(/\r\n/g, '\n');
    expect(app).toContain('if (isAdmin) {\n      setIsAdminPanelOpen(true);');
    expect(app).toContain('{isAdmin && isAdminPanelOpen && (');
  });
});
