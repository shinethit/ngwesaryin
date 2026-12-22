import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  canonicalizeEmail,
  generateEntityId,
  generateUuidV4,
  hashCanonicalEmail,
} from '../identity';

const ROOT = resolve(__dirname, '../../..');
const readRepoFile = (relPath: string) => readFileSync(resolve(ROOT, relPath), 'utf8');

const UUID_V4_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

describe('Phase 5: RFC 4122 UUID v4 & Entity IDs', () => {
  it('generateUuidV4 emits distinct valid RFC 4122 v4 UUIDs', () => {
    const a = generateUuidV4();
    const b = generateUuidV4();
    expect(a).toMatch(UUID_V4_RE);
    expect(b).toMatch(UUID_V4_RE);
    expect(a).not.toBe(b);
  });

  it('generateEntityId preserves readable prefix while using full UUID v4', () => {
    const txId = generateEntityId('tx');
    const visitorId = generateEntityId('v');
    expect(txId.startsWith('tx_')).toBe(true);
    expect(txId.slice(3)).toMatch(UUID_V4_RE);
    expect(visitorId.startsWith('v_')).toBe(true);
    expect(visitorId.slice(2)).toMatch(UUID_V4_RE);
  });

  it('replaces Math.random legacy entity ID generators across core handlers & services', () => {
    for (const file of [
      'src/hooks/useTransactionHandlers.ts',
      'src/hooks/useDebtHandlers.ts',
      'src/hooks/useVehicleHandlers.ts',
      'src/hooks/useDataHandlers.ts',
      'src/lib/analyticsService.ts',
      'src/lib/feedbackService.ts',
      'src/lib/syncQueue.ts',
      'src/lib/syncOperationLogger.ts',
      'src/lib/syncErrorHistory.ts',
      'src/utils/conflictResolver.ts',
    ]) {
      const src = readRepoFile(file);
      expect(src).toContain('generateEntityId(');
    }
  });
});

describe('Phase 5: Canonical Email & Single-Account Hash Registry', () => {
  it('canonicalizeEmail unifies Gmail/Googlemail dot, +tag, whitespace and case variants', () => {
    expect(canonicalizeEmail('  Sithu.Aung015@gmail.com  ')).toBe('sithuaung015@gmail.com');
    expect(canonicalizeEmail('sithuaung015+work@gmail.com')).toBe('sithuaung015@gmail.com');
    expect(canonicalizeEmail('si.thu.aung.015+app@googlemail.com')).toBe('sithuaung015@gmail.com');
    expect(canonicalizeEmail('Alice.Smith@Example.com')).toBe('alice.smith@example.com');
  });

  it('hashCanonicalEmail produces identical 64-char SHA-256 digests for all variants of one Gmail', async () => {
    const h1 = await hashCanonicalEmail('sithu.aung015@gmail.com');
    const h2 = await hashCanonicalEmail('sithuaung015@gmail.com');
    const h3 = await hashCanonicalEmail('Sithu.Aung015+test@googlemail.com');
    const hOther = await hashCanonicalEmail('other@gmail.com');

    expect(h1).toMatch(/^[0-9a-f]{64}$/);
    expect(h1).toBe(h2);
    expect(h1).toBe(h3);
    expect(h1).not.toBe(hOther);
  });

  it('wires accountUuid, emailRegistry lookup/sync, and collision auto-linking across AuthContext & LoginScreen', () => {
    const authSrc = readRepoFile('src/context/AuthContext.tsx');
    const loginSrc = readRepoFile('src/components/LoginScreen.tsx');
    const accountSrc = readRepoFile('src/components/AccountModal.tsx');

    expect(authSrc).toContain('accountUuid');
    expect(authSrc).toContain('lookupEmailRegistry');
    expect(authSrc).toContain('syncEmailRegistryForUser');
    expect(authSrc).toContain('linkGoogleAndPasswordOnEmailCollision');
    expect(authSrc).toContain('pendingOAuthCredentialRef');
    expect(loginSrc).toContain('linkGoogleAndPasswordOnEmailCollision');
    // [v7.7.99] accountUuid stays backend-only: never displayed.
    expect(accountSrc).not.toContain('userProfile?.accountUuid');
  });
});
