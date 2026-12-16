import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const ROOT = resolve(__dirname, '../../..');
const readRepoFile = (relPath: string) => readFileSync(resolve(ROOT, relPath), 'utf8');

describe('device sessions Phase 1', () => {
  it('migration adds coarse device columns idempotently', () => {
    const sql = readRepoFile('server/sql/005_device_sessions.sql');
    for (const col of ['device_label', 'browser', 'os', 'login_method', 'last_active_at', 'ip_truncated']) {
      expect(sql).toContain(`ADD COLUMN IF NOT EXISTS ${col}`);
    }
  });

  it('server exposes session list/revoke endpoints with ownership check', () => {
    const auth = readRepoFile('server/src/routes/auth.ts');
    expect(auth).toContain("authRoutes.get('/sessions', requireAuth");
    expect(auth).toContain("authRoutes.delete('/sessions/:familyId', requireAuth");
    expect(auth).toContain("authRoutes.post('/sessions/revoke-others', requireAuth");
    expect(auth).toContain("revokeFamily(familyId, 'remote_signout')");
    expect(auth).toContain('reuseFamilyId');
  });

  it('client handles SESSION_REVOKED and lists devices in Security tab', () => {
    const client = readRepoFile('src/lib/postgresApiClient.ts');
    expect(client).toContain('ngwe:session-revoked');
    expect(client).toContain('apiListSessions');
    const sections = readRepoFile('src/components/settings/HelpSecuritySections.tsx');
    expect(sections).toContain('<DevicesCard');
  });
});
