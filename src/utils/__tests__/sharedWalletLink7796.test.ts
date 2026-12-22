// [v7.7.96] Shared wallet member invisible + createdByName null.
// Root cause: share-before-register left member_account_id NULL and
// native register/login refused to link it (email never verified,
// no verification path), so invitedWorkspaces=[] and B tx 403.
// Share-to-existing already resolved by email blind index.
// createdByName: callers omitting it stored NULL.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
const read = (rel: string) => readFileSync(new URL(rel, import.meta.url), 'utf8');

describe('shared wallet link + adder name (v7.7.96)', () => {
  const auth = read('../../../server/src/routes/auth.ts');
  const ledger = read('../../../server/src/routes/ledger.ts');
  it('register links pending invitations and returns them', () => {
    expect(auth).toContain('await linkPendingSharedMemberships(client, accountId, emailBlind, true)');
    expect(auth).toContain('created.invitedWorkspaces');
  });
  it('password login links pending invitations', () => {
    expect(auth).toContain('await linkPendingSharedMemberships(client, row.id, emailBlind, true)');
    expect(auth).not.toContain('row.email_verified === true);');
  });
  it('createdByName filled from adder account when omitted', () => {
    expect(ledger).toContain('resolvedCreatedByName');
    expect(ledger).toContain('display_name_enc, display_name_iv_tag FROM public.accounts');
  });
});
