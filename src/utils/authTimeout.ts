// [v7.7.32] Bounded sign-in waits.
//
// User report 2026-12-16: without VPN the app stops at the login
// screen. The app host itself loads (shell from network or cache),
// but the sign-in endpoints (identitytoolkit / securetoken /
// accounts.google.com, or the first-party /api) can be blackholed:
// the connection hangs instead of failing, so the sign-in promise
// never settles and the button spins forever with no message, no
// alternate address and no way in. Every network sign-in await is
// therefore raced against a bound; on timeout it rejects with the
// standard network code so the existing error mapper shows the calm
// VPN / Email guidance. Interactive ceremonies (Google popup,
// passkey biometric) are NOT cut short here — LoginScreen shows a
// waiting panel with the alternate address and on-device entry
// instead, and a late success still signs the user in.

export const AUTH_NETWORK_TIMEOUT_MS = 20000;
export const AUTH_PERSISTENCE_TIMEOUT_MS = 5000;
export const LOGIN_WAITING_NOTICE_MS = 12000;

export interface AuthTimeoutError extends Error {
  code: string;
}

export function authTimeoutError(): AuthTimeoutError {
  const err = new Error(
    'Sign-in network timeout: the sign-in server did not answer in time',
  ) as AuthTimeoutError;
  err.code = 'auth/network-request-failed';
  return err;
}

/** Race a sign-in promise against a bound; late settlement is ignored. */
export function withAuthTimeout<T>(
  promise: Promise<T>,
  timeoutMs: number = AUTH_NETWORK_TIMEOUT_MS,
): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(authTimeoutError()), timeoutMs);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (err) => {
        clearTimeout(timer);
        reject(err);
      },
    );
  });
}
