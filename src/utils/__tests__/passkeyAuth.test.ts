import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  resolvePasskeyOriginAndRpId,
  signChallengeToken,
  verifyChallengeToken,
  sha256Hex,
} from '../../../functions/_passkeyConfig';
import {
  SAVED_LOGIN_COOKIE_NAME,
  parseSavedLoginCookieString,
} from '../../lib/savedLoginCookie';
import {
  isPasskeySupportedOnHost,
  getDefaultPasskeyDeviceLabel,
} from '../../lib/passkeyService';

const ROOT = resolve(__dirname, '../../..');
const readRepoFile = (relPath: string) => readFileSync(resolve(ROOT, relPath), 'utf8');

describe('Passkey (WebAuthn) Option A & Save Login Cookie', () => {
  it('resolves first-party RP IDs for cc.cd & localhost and rejects pages.dev', () => {
    const prodWww = resolvePasskeyOriginAndRpId('https://www.ngwesaryin.cc.cd/api/passkey/login-options');
    expect(prodWww).toEqual({
      ok: true,
      origin: 'https://www.ngwesaryin.cc.cd',
      rpID: 'ngwesaryin.cc.cd',
      rpName: 'NgweSarYin',
    });

    const prodApex = resolvePasskeyOriginAndRpId('https://ngwesaryin.cc.cd/api/passkey/login-options');
    expect(prodApex).toEqual({
      ok: true,
      origin: 'https://ngwesaryin.cc.cd',
      rpID: 'ngwesaryin.cc.cd',
      rpName: 'NgweSarYin',
    });

    const devLocal = resolvePasskeyOriginAndRpId('http://localhost:3000/api/passkey/login-options');
    expect(devLocal.ok).toBe(true);
    if (devLocal.ok) expect(devLocal.rpID).toBe('localhost');

    const pagesDev = resolvePasskeyOriginAndRpId('https://ngwesaryin.pages.dev/api/passkey/login-options');
    expect(pagesDev.ok).toBe(false);
    if (!('rpID' in pagesDev)) expect(pagesDev.error).toBe('UNSUPPORTED_ORIGIN');
  });

  it('signs and verifies stateless HMAC challenge tokens with expiry and purpose checks', async () => {
    const secret = 'test-secret-0123456789abcdef0123456789abcdef';
    const now = Date.UTC(2026, 5, 1, 12, 0, 0);
    const token = await signChallengeToken(secret, {
      challenge: 'abc_challenge_123',
      purpose: 'register',
      rpID: 'ngwesaryin.cc.cd',
      origin: 'https://www.ngwesaryin.cc.cd',
      uid: 'user_123',
      iat: now,
      exp: now + 300_000,
    });

    const valid = await verifyChallengeToken(
      secret,
      token,
      'register',
      'ngwesaryin.cc.cd',
      'https://www.ngwesaryin.cc.cd',
      'user_123',
      now + 60_000,
    );
    expect(valid?.challenge).toBe('abc_challenge_123');

    // Wrong purpose, wrong uid, wrong secret, or expired must fail
    expect(
      await verifyChallengeToken(secret, token, 'login', 'ngwesaryin.cc.cd', 'https://www.ngwesaryin.cc.cd', 'user_123', now + 60_000),
    ).toBeNull();
    expect(
      await verifyChallengeToken(secret, token, 'register', 'ngwesaryin.cc.cd', 'https://www.ngwesaryin.cc.cd', 'other_uid', now + 60_000),
    ).toBeNull();
    expect(
      await verifyChallengeToken('wrong-secret', token, 'register', 'ngwesaryin.cc.cd', 'https://www.ngwesaryin.cc.cd', 'user_123', now + 60_000),
    ).toBeNull();
    expect(
      await verifyChallengeToken(secret, token, 'register', 'ngwesaryin.cc.cd', 'https://www.ngwesaryin.cc.cd', 'user_123', now + 301_000),
    ).toBeNull();
  });

  it('hashes credential IDs deterministically to 64-char hex', async () => {
    const h = await sha256Hex('cred-id-1');
    expect(h).toMatch(/^[0-9a-f]{64}$/);
    expect(h).toBe(await sha256Hex('cred-id-1'));
  });

  it('parses save-login cookie safely and enforces host checks', () => {
    const encoded = encodeURIComponent(
      JSON.stringify({ rememberMe: true, email: 'user@example.com', lastMethod: 'passkey', hasPasskey: true }),
    );
    const parsed = parseSavedLoginCookieString(`foo=bar; ${SAVED_LOGIN_COOKIE_NAME}=${encoded}`);
    expect(parsed).toEqual({
      rememberMe: true,
      email: 'user@example.com',
      lastMethod: 'passkey',
      hasPasskey: true,
      updatedAt: undefined,
    });

    const optOut = parseSavedLoginCookieString(`${SAVED_LOGIN_COOKIE_NAME}=${encodeURIComponent(JSON.stringify({ rememberMe: false }))}`);
    expect(optOut.rememberMe).toBe(false);
    expect(optOut.email).toBeUndefined();

    expect(isPasskeySupportedOnHost('www.ngwesaryin.cc.cd', true)).toBe(true);
    expect(isPasskeySupportedOnHost('ngwesaryin.pages.dev', true)).toBe(false);
    expect(getDefaultPasskeyDeviceLabel('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0)')).toBe('iPhone Passkey');
  });

  it('wires passkey endpoints, SW bypass, _headers permissions, AuthContext, LoginScreen, and AccountModal', () => {
    const swSrc = readRepoFile('public/sw.js');
    expect(swSrc).toContain("url.pathname.startsWith('/api/')");

    const hdrSrc = readRepoFile('public/_headers');
    expect(hdrSrc).toContain('publickey-credentials-get=(self)');
    expect(hdrSrc).toContain('publickey-credentials-create=(self)');

    const authSrc = readRepoFile('src/context/AuthContext.tsx');
    expect(authSrc).toContain('signInWithCustomToken');
    expect(authSrc).toContain('browserSessionPersistence');
    expect(authSrc).toContain('loginWithPasskey');
    expect(authSrc).toContain('revokeUserPasskeys');

    const loginSrc = readRepoFile('src/components/LoginScreen.tsx');
    expect(loginSrc).toContain('btn-passkey-login');
    expect(loginSrc).toContain('autoComplete="username webauthn"');
    expect(loginSrc).toContain('chk-save-login');

    const acctSrc = readRepoFile('src/components/AccountModal.tsx');
    expect(acctSrc).toContain('btn-add-passkey');
    expect(acctSrc).toContain('btn-delete-via-passkey');
  });
});
