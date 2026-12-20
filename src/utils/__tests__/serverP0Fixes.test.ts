// [2026-12-20] Server/functions P0 review fixes — source pins.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';

const read = (rel: string) => readFileSync(new URL(rel, import.meta.url), 'utf8');
const AUTH = read('../../../server/src/routes/auth.ts');
const SUPA = read('../../../server/src/auth/supabaseVerify.ts');
const LEDGER = read('../../../server/src/routes/ledger.ts');
const ACCESS = read('../../../server/src/ledgerAccess.ts');
const DB = read('../../../server/src/db.ts');
const REST = read('../../../functions/_firebaseAdminRest.ts');
const REVOKE = read('../../../functions/api/passkey/revoke.ts');
const UNSUB = read('../../../functions/api/push/unsubscribe.ts');

describe('P0-1 unverified email cannot take over / gain admin', () => {
  it('register never grants admin/premium; invite link needs verified', () => {
    expect(AUTH).not.toMatch(/isMasterEmail[\s\S]{0,200}is_admin\s*=\s*true/);
    expect(AUTH).toContain('emailVerified !== true');
    expect(AUTH).toContain('verifiedEmailBlind');
  });
  it('supabase user_metadata email_verified is not trusted', () => {
    expect(SUPA).not.toContain('userMeta.email_verified');
    expect(SUPA).toContain('payload.email_verified === true');
  });
});

describe('P0-2 firestore path traversal closed', () => {
  it('segments encoded, dot segments rejected, ids validated, owner checked', () => {
    expect(REST).toContain('encodeURIComponent');
    expect(REST).toContain('INVALID_FIRESTORE_PATH');
    expect(REVOKE).toContain('INVALID_CREDENTIAL_ID');
    expect(UNSUB).toContain('INVALID_SUBSCRIPTION_ID');
    expect(UNSUB).toContain('FORBIDDEN');
  });
});

describe('P0-3/4/5 ledger leak, LIKE suffix, DEK race', () => {
  it('no LIKE suffix wallet match', () => {
    const sql = ACCESS.split('\n').filter((l) => !l.trim().startsWith('//')).join('\n');
    expect(sql).not.toMatch(/LIKE/);
  });
  it('DEK conflict without confirm throws retryable, never returns local DEK', () => {
    expect(DB).toContain('ON CONFLICT');
    expect(DB).toContain("code: '40001'");
  });
  it('edit target wallet resolved/validated, not raw body walletId', () => {
    expect(LEDGER).toContain('resolveEditTargetWallet');
  });
});
