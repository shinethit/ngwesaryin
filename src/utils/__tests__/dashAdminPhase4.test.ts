// Phase 4 admin: presence heartbeat, reports, system health, CSV export.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';

const SRC = (rel: string) => readFileSync(new URL(rel, import.meta.url), 'utf8');
const ADMIN = SRC('../../components/AdminPanel.tsx');
const HELPERS = SRC('../../components/admin/adminHelpers.ts');
const CLIENT = SRC('../../lib/postgresApiClient.ts');
const APP = SRC('../../App.tsx');
const PRIVACY = SRC('../../data/privacyPolicy.ts');
const SERVER = readFileSync(new URL('../../../server/src/routes/publicAndAdmin.ts', import.meta.url), 'utf8');
const AUTH = readFileSync(new URL('../../../server/src/routes/auth.ts', import.meta.url), 'utf8');
const MIGRATION = readFileSync(new URL('../../../server/sql/008_presence.sql', import.meta.url), 'utf8');

describe('admin phase 4 server', () => {
  it('migration adds last_seen_at + indexes idempotently', () => {
    expect(MIGRATION).toContain('ADD COLUMN IF NOT EXISTS last_seen_at');
    expect(MIGRATION).toContain('idx_accounts_last_seen_at');
    expect(MIGRATION).toContain('idx_refresh_families_last_seen_at');
  });

  it('heartbeat endpoint throttles writes at 30s', () => {
    expect(AUTH).toContain("'/heartbeat'");
    expect(AUTH).toContain("interval '30 seconds'");
    expect(AUTH).toContain('auth.familyId');
  });

  it('presence thresholds online 2min away 15min', () => {
    expect(SERVER).toContain('secondsAgo <= 120');
    expect(SERVER).toContain('secondsAgo <= 900');
    expect(SERVER).toContain("interval '2 minutes'");
    expect(SERVER).toContain("interval '15 minutes'");
  });

  it('phase 4 endpoints exist; export is step-up + audit', () => {
    for (const route of ["'/presence'", "'/reports/users'", "'/system'", "'/export/users.csv'"]) {
      expect(SERVER).toContain(route);
    }
    expect(SERVER).toContain("action: 'export_users'");
    expect(HELPERS).toContain('export_users');
    expect(SERVER).toContain('auth_login_failed');
    expect(SERVER).toContain('churnRisk');
    expect(SERVER).toContain('guestConversion');
    expect(SERVER).toContain('pg_database_size');
  });

  it('analytics additions with approximation notes', () => {
    for (const key of ['dauTrend30', 'peakHour', 'retention', 'feedbackAvgRating', 'visitorCountries', 'visitorDevices']) {
      expect(SERVER).toContain(key);
    }
    expect(SERVER).toContain('Asia/Yangon');
    expect(SERVER).toContain('Approximation');
  });

  it('users presence filter incl dormant30', () => {
    expect(SERVER).toContain("presence === 'dormant30'");
    expect(SERVER).toContain("presence === 'online'");
  });
});

describe('admin phase 4 client', () => {
  it('heartbeat mounts in App: 60s, visible only, postgres only', () => {
    expect(APP).toContain('apiHeartbeat');
    expect(APP).toContain('60_000');
    expect(APP).toContain("document.visibilityState === 'visible'");
    expect(APP).toContain('isPostgresEngine()');
    expect(CLIENT).toContain("'/auth/heartbeat'");
  });

  it('typed client functions for presence/reports/system/export', () => {
    for (const fn of ['apiAdminPresence', 'apiAdminUserReports', 'apiAdminSystem', 'apiAdminExportUsersCsv']) {
      expect(CLIENT).toContain(fn);
    }
    expect(CLIENT).toContain('X-Stepup-Token');
  });

  it('panel: presence dot, duration labels, reports + system tabs', () => {
    expect(ADMIN).toContain('PresenceDot');
    expect(ADMIN).toContain('ယခုလေးတင်');
    expect(ADMIN).toContain('မိနစ် ကြာပြီ');
    expect(ADMIN).toContain('နာရီ ကြာပြီ');
    expect(ADMIN).toContain('ရက် ကြာပြီ');
    expect(ADMIN).toContain('အစီရင်ခံစာ');
    expect(ADMIN).toContain("pick('စနစ်', 'System', lang)");
    expect(ADMIN).toContain('30_000');
    expect(ADMIN).toContain('CSV ထုတ်မည်');
  });

  it('privacy policy records last-active time (My + En)', () => {
    expect(PRIVACY).toContain('နောက်ဆုံးသုံးစွဲချိန်: ဝန်ဆောင်မှု');
    expect(PRIVACY).toContain('Last-active time:');
  });
});
