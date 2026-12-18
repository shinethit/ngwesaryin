// Phase 3 admin: user actions, feedback, analytics, disabled enforcement.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';

const SRC = (rel: string) => readFileSync(new URL(rel, import.meta.url), 'utf8');
const ADMIN = SRC('../../components/AdminPanel.tsx');
const HELPERS = SRC('../../components/admin/adminHelpers.ts');
const CLIENT = SRC('../../lib/postgresApiClient.ts');
const SERVER = readFileSync(new URL('../../../server/src/routes/publicAndAdmin.ts', import.meta.url), 'utf8');
const AUTH = readFileSync(new URL('../../../server/src/routes/auth.ts', import.meta.url), 'utf8');
const MIGRATION = readFileSync(new URL('../../../server/sql/007_admin_phase3.sql', import.meta.url), 'utf8');

describe('admin phase 3 server', () => {
  it('migration adds disabled status idempotently', () => {
    expect(MIGRATION).toContain("'disabled'");
    expect(MIGRATION).toContain('accounts_status_check');
  });

  it('user action endpoints exist with step-up + audit', () => {
    for (const route of [
      "'/users/:id/disable'", "'/users/:id/enable'", "'/users/:id/premium'",
      "'/users/:id/revoke-sessions'", "'/users/:id/delete'", "'/users/:id/admin'",
      "'/feedback'", "'/feedback/:id/reply'", "'/feedback/:id'", "'/analytics'",
    ]) {
      expect(SERVER).toContain(route);
    }
    expect(SERVER).toContain('consumeStepUpToken(c, auth.sub)');
    for (const action of [
      'disable_account', 'enable_account', 'grant_premium', 'revoke_premium',
      'sessions_revoked_admin', 'delete_account', 'grant_admin', 'revoke_admin',
      'feedback_reply', 'feedback_status',
    ]) {
      expect(SERVER).toContain(action);
      expect(HELPERS).toContain(action);
    }
  });

  it('self guards on disable/delete/admin-revoke', () => {
    expect(SERVER).toContain('CANNOT_TARGET_SELF');
    expect(SERVER).toContain('selfGuard: true');
    expect(SERVER).toContain('selfGuard: !body.isAdmin');
  });

  it('disabled accounts cannot login, exchange or refresh', () => {
    expect(AUTH).toContain("row.status === 'disabled'");
    expect(AUTH).toContain("result.row.status === 'disabled'");
    expect(AUTH).toContain("freshUser.status === 'disabled'");
    expect(AUTH).toContain('ACCOUNT_DISABLED');
  });

  it('analytics aggregates only', () => {
    expect(SERVER).toContain('signups30d');
    expect(SERVER).toContain('premiumConversionPct');
    expect(SERVER).toContain('txDistribution');
  });
});

describe('admin phase 3 client', () => {
  it('typed client functions carry step-up token', () => {
    for (const fn of [
      'apiAdminDisableUser', 'apiAdminEnableUser', 'apiAdminGrantPremium',
      'apiAdminRevokePremium', 'apiAdminRevokeSessions', 'apiAdminDeleteUser',
      'apiAdminSetAdmin', 'apiAdminFeedback', 'apiAdminReplyFeedback',
      'apiAdminSetFeedbackStatus', 'apiAdminAnalytics',
    ]) {
      expect(CLIENT).toContain(fn);
      expect(ADMIN).toContain(fn);
    }
    expect(CLIENT).toContain('stepupToken');
  });

  it('feedback and analytics tabs, localized labels', () => {
    expect(ADMIN).toContain("'feedback'");
    expect(ADMIN).toContain('အကြံပြုချက်');
    expect(ADMIN).toContain('စစ်ရန်ကျန်');
    expect(ADMIN).toContain('နေ့စဉ် သုံးသူ (DAU)');
    expect(ADMIN).toContain('အကောင့်သစ် (၃၀ ရက်)');
    expect(ADMIN).toContain("case 'disabled': return pick('ပိတ်ထား'");
    expect(ADMIN).not.toContain('Phase 3 placeholder');
  });
});
