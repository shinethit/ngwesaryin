// Phase 2 admin foundation (dash.ngwesaryin.cc.cd): hostname routing,
// server-backed AdminPanel tabs, isAdmin claim only, admin API surface.
// Source-text pins (repo pattern: no test renderer).
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';

const SRC = (rel: string) => readFileSync(new URL(rel, import.meta.url), 'utf8');
const ADMIN = SRC('../../components/AdminPanel.tsx');
const APP = SRC('../../App.tsx');
const AUTH = SRC('../../context/AuthContext.tsx');
const CLIENT = SRC('../../lib/postgresApiClient.ts');
const SERVER = readFileSync(
  new URL('../../../server/src/routes/publicAndAdmin.ts', import.meta.url),
  'utf8',
);

describe('dash host routing', () => {
  it('app boot checks dash. hostname and renders full-page AdminPanel', () => {
    expect(APP).toContain("window.location.hostname.startsWith('dash.')");
    expect(APP).toContain('fullPage');
    expect(APP).toContain('ခွင့်မရှိပါ');
    expect(APP).toContain('hideGuestOption');
  });

  it('?admin=true modal path stays', () => {
    expect(APP).toContain("params.get('admin') === 'true'");
    expect(APP).toContain('isAdminPanelOpen');
  });

  it('Pages proxy routes dash host to prod API', () => {
    const proxy = readFileSync(
      new URL('../../../functions/api/v2/[[path]].ts', import.meta.url),
      'utf8',
    );
    expect(proxy).toContain("'dash.ngwesaryin.cc.cd'");
  });
});

describe('AdminPanel tabs are server-backed', () => {
  it('all seven tabs present with data-tab hooks', () => {
    for (const tab of ['overview', 'users', 'audit', 'broadcast', 'codes', 'contact', 'analytics']) {
      expect(ADMIN).toContain(`id: '${tab}'`);
      expect(ADMIN).toContain(`activeTab === '${tab}'`);
    }
    expect(ADMIN).toContain('data-tab={t.id}');
  });

  it('no Firestore reads in AdminPanel', () => {
    expect(ADMIN).not.toContain('firebase/firestore');
    expect(ADMIN).not.toContain('getDocs');
    expect(ADMIN).not.toContain('onSnapshot');
    expect(ADMIN).not.toContain('collection(');
  });

  it('tabs call the admin API client functions', () => {
    for (const fn of [
      'apiAdminOverview', 'apiAdminUsers', 'apiAdminUserDetail', 'apiAdminAudit',
      'apiAdminCodes', 'apiAdminCreateCodes', 'apiAdminDeleteCode',
      'apiAdminBroadcasts', 'apiAdminCreateBroadcast', 'apiAdminUpdateBroadcast',
      'apiAdminDeleteBroadcast', 'apiAdminGetContactInfo', 'apiAdminSaveContactInfo',
    ]) {
      expect(ADMIN).toContain(fn);
      expect(CLIENT).toContain(`export async function ${fn}`);
    }
  });

  it('analytics is a Phase 3 placeholder, no stale data', () => {
    expect(ADMIN).toContain('Analytics — Phase 3');
    expect(ADMIN).not.toContain('visitorsList');
  });

  it('loading/error/retry states exist', () => {
    expect(ADMIN).toContain('StateBlock');
    expect(ADMIN).toContain("pick('ပြန်ကြိုးစားမည်', 'Retry', lang)");
  });
});

describe('isAdmin claim only (no client master-email hardcode)', () => {
  it('AuthContext has no MASTER_ADMIN_EMAIL', () => {
    expect(AUTH).not.toContain('MASTER_ADMIN_EMAIL');
    expect(AUTH).not.toContain('isMasterAdminEmail');
    expect(AUTH).toContain('const isAdmin = isAdminState;');
    expect(AUTH).toContain('setIsAdminState(Boolean(apiUser.isAdmin));');
  });

  it('adminHelpers has no MASTER_ADMIN_EMAIL', () => {
    expect(SRC('../../components/admin/adminHelpers.ts')).not.toContain('MASTER_ADMIN_EMAIL');
  });

  it('shop surfaces use the claim, not a hardcoded email', () => {
    expect(SRC('../../components/shops/ShopCard.tsx')).not.toContain('khunthanshwe@gmail.com');
    expect(SRC('../../components/ShopsView.tsx')).not.toContain('khunthanshwe@gmail.com');
  });
});

describe('server admin API surface', () => {
  it('every admin route sits behind requireAuth + requireAdmin', () => {
    expect(SERVER).toContain("adminRoutes.use('*', requireAuth, requireAdmin);");
  });

  it('admin routes are rate-limited per account, fail-closed', () => {
    expect(SERVER).toContain('checkRateLimit(`admin:${auth.sub}`, 120, 60)');
    expect(SERVER).toContain('ADMIN_RATE_LIMIT_UNAVAILABLE');
  });

  it('endpoints exist', () => {
    for (const route of [
      "adminRoutes.get('/overview'",
      "adminRoutes.get('/users'",
      "adminRoutes.get('/users/:id'",
      "adminRoutes.get('/audit'",
      "adminRoutes.get('/activation-codes'",
      "adminRoutes.post('/activation-codes'",
      "adminRoutes.delete('/activation-codes/:code'",
      "adminRoutes.get('/system-messages'",
      "adminRoutes.post('/system-messages'",
      "adminRoutes.put('/system-messages/:id'",
      "adminRoutes.delete('/system-messages/:id'",
      "adminRoutes.get('/contact-info'",
      "adminRoutes.put('/contact-info'",
    ]) {
      expect(SERVER).toContain(route);
    }
  });

  it('overview is aggregate-only (no ledger trial balance, no user rows)', () => {
    const start = SERVER.indexOf("adminRoutes.get('/overview'");
    const slice = SERVER.slice(start, SERVER.indexOf('adminRoutes.get', start + 10));
    expect(slice).not.toContain('ledger_lines');
    expect(slice).not.toContain('globalTrialBalance');
    expect(slice).toContain('"totalUsers"');
    expect(slice).toContain('"signups7d"');
    expect(slice).toContain('"activeSessions"');
    expect(slice).toContain('"feedbackPending"');
  });

  it('email search uses the blind index; identity decrypted server-side, ciphertext stripped', () => {
    expect(SERVER).toContain('deriveBlindIndex(q, getConfig().blindIndexPepper)');
    const adminSection = SERVER.slice(SERVER.indexOf('adminRoutes.use'));
    expect(adminSection).not.toContain('used_email AS');
    expect(adminSection).toContain('attachIdentity');
    expect(adminSection).toContain('delete row._emailEnc');
    expect(adminSection).toContain('row.email = email');
    expect(adminSection).toContain('row.displayName = displayName');
  });

  it('mutating admin routes audit-log', () => {
    for (const action of [
      'generate_codes', 'delete_code', 'create_broadcast',
      'update_broadcast', 'delete_broadcast', 'save_contact_info',
    ]) {
      expect(SERVER).toContain(`action: '${action}'`);
    }
  });
});
