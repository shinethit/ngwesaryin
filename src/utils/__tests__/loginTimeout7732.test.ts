// [v7.7.32] No-VPN login hang: bounded sign-in waits + connection
// help panel. User report 2026-12-16 "VPN မပါရင် Log in screen
// မှာပဲ ရပ်နေတယ်" — host loads, sign-in endpoint blackholed, the
// sign-in promise never settled and the button spun forever.
// Pure-logic tests plus source-text pins (vitest node env). NO path
// comparisons: sources read via new URL(..., import.meta.url); the
// Windows case feeds backslash paths into a normaliser directly.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import {
  withAuthTimeout,
  authTimeoutError,
  AUTH_NETWORK_TIMEOUT_MS,
  LOGIN_WAITING_NOTICE_MS,
} from '../authTimeout';
import { alternateHostUrl } from '../hostReachability';
import { getAuthErrorDetails } from '../authErrorMapper';

const AUTH = readFileSync(
  new URL('../../context/AuthContext.tsx', import.meta.url),
  'utf8',
);
const LOGIN = readFileSync(
  new URL('../../components/LoginScreen.tsx', import.meta.url),
  'utf8',
);

describe('withAuthTimeout (v7.7.32)', () => {
  it('resolves a fast sign-in unchanged', async () => {
    await expect(withAuthTimeout(Promise.resolve('user'), 1000)).resolves.toBe('user');
  });
  it('passes a fast rejection through unchanged', async () => {
    const err = Object.assign(new Error('wrong'), { code: 'auth/wrong-password' });
    await expect(withAuthTimeout(Promise.reject(err), 1000)).rejects.toBe(err);
  });
  it('a blackholed endpoint rejects at the bound with the network code', async () => {
    const never = new Promise<string>(() => {});
    const started = Date.now();
    await expect(withAuthTimeout(never, 30)).rejects.toMatchObject({
      code: 'auth/network-request-failed',
    });
    expect(Date.now() - started).toBeLessThan(1000);
  });
  it('a slow-but-answering endpoint inside the bound still succeeds', async () => {
    const slow = new Promise<string>((r) => setTimeout(() => r('ok'), 20));
    await expect(withAuthTimeout(slow, 500)).resolves.toBe('ok');
  });
  it('bounds are sane: notice before hard timeout', () => {
    expect(LOGIN_WAITING_NOTICE_MS).toBeLessThan(AUTH_NETWORK_TIMEOUT_MS);
    expect(AUTH_NETWORK_TIMEOUT_MS).toBeLessThanOrEqual(30000);
  });
  it('timeout error maps to calm VPN/Email guidance, never blame', () => {
    const my = getAuthErrorDetails(authTimeoutError(), 'my');
    const en = getAuthErrorDetails(authTimeoutError(), 'en');
    expect(my.isVpnRelated).toBe(true);
    expect(en.isVpnRelated).toBe(true);
    expect(en.message).not.toContain('check your internet');
  });
});

describe('alternate host both ways (v7.7.32)', () => {
  it('cc.cd offers pages.dev and pages.dev offers cc.cd', () => {
    expect(alternateHostUrl('www.ngwesaryin.cc.cd')).toBe('https://ngwesaryin.pages.dev');
    expect(alternateHostUrl('ngwesaryin.pages.dev')).toBe('https://www.ngwesaryin.cc.cd');
  });
});

describe('sign-in awaits are bounded (v7.7.32)', () => {
  it('every network sign-in await is wrapped', () => {
    for (const wrapped of [
      'withAuthTimeout(apiNativeLogin(',
      'withAuthTimeout(signInWithEmailAndPassword(',
      'withAuthTimeout(apiNativeRegister(',
      'withAuthTimeout(createUserWithEmailAndPassword(',
      'withAuthTimeout(lookupEmailRegistry(',
      'withAuthTimeout(signInWithCustomToken(',
      'withAuthTimeout(sendPasswordResetEmail(',
      'AUTH_PERSISTENCE_TIMEOUT_MS',
    ]) {
      expect(AUTH).toContain(wrapped);
    }
    // No bare unwrapped network sign-in await remains.
    expect(AUTH).not.toContain('await signInWithEmailAndPassword(');
    expect(AUTH).not.toContain('await createUserWithEmailAndPassword(');
    expect(AUTH).not.toContain('await sendPasswordResetEmail(');
  });
  it('boot session-check timeout is surfaced, cleared when auth answers', () => {
    expect(AUTH).toContain('authCheckTimedOut');
    expect(AUTH).toContain('if (!authAnsweredRef.current) setAuthCheckTimedOut(true);');
    expect(AUTH).toContain('setAuthCheckTimedOut(false);');
  });
});

describe('login connection-help panel (v7.7.32)', () => {
  it('panel shows on waiting / session-check timeout / network error', () => {
    expect(LOGIN).toContain('data-testid="login-connection-help"');
    expect(LOGIN).toContain(
      'const showConnectionHelp = waitingTooLong || authCheckTimedOut || showNewTabOption;',
    );
    expect(LOGIN).toContain('LOGIN_WAITING_NOTICE_MS');
  });
  it('panel offers alternate address, on-device entry and stop-waiting retry', () => {
    expect(LOGIN).toContain('alternateHostUrl()');
    expect(LOGIN).toContain('href={alternateUrl}');
    expect(LOGIN).toContain('Use on this device without signing in');
    expect(LOGIN).toContain('Stop waiting and try again');
    expect(LOGIN).toContain('setSubmitting(false);');
  });
  it('no fresh-login bypass: guest entry is the existing guest path only', () => {
    expect(LOGIN).toContain('onClick={handleGuestContinue}');
    expect(LOGIN).not.toContain('check your internet');
  });
});

describe('Windows paths (v7.7.32)', () => {
  const normalizeTestPath = (p: string) => p.split('\\').join('/');
  it('backslash paths normalise to slash paths', () => {
    expect(normalizeTestPath('src\\utils\\authTimeout.ts')).toBe('src/utils/authTimeout.ts');
    expect(normalizeTestPath('src\\components\\LoginScreen.tsx')).toBe(
      'src/components/LoginScreen.tsx',
    );
  });
});
