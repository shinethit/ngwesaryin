export const SAVED_LOGIN_COOKIE_NAME = 'ngwe_saved_login';
const COOKIE_MAX_AGE_SECONDS = 30 * 24 * 60 * 60; // 30 days

export type SavedAuthMethod = 'passkey' | 'email' | 'google';

export interface SavedLoginPreference {
  rememberMe: boolean;
  email?: string;
  lastMethod?: SavedAuthMethod;
  hasPasskey?: boolean;
  updatedAt?: number;
}

const DEFAULT_PREF: SavedLoginPreference = {
  rememberMe: true,
};

export function parseSavedLoginCookieString(cookieStr: string): SavedLoginPreference {
  if (!cookieStr) return { ...DEFAULT_PREF };
  try {
    const parts = cookieStr.split(';');
    for (const part of parts) {
      const idx = part.indexOf('=');
      if (idx === -1) continue;
      const name = part.slice(0, idx).trim();
      if (name !== SAVED_LOGIN_COOKIE_NAME) continue;
      const rawVal = part.slice(idx + 1).trim();
      if (!rawVal) return { ...DEFAULT_PREF };
      const parsed = JSON.parse(decodeURIComponent(rawVal)) as Partial<SavedLoginPreference>;
      const method =
        parsed.lastMethod === 'passkey' || parsed.lastMethod === 'email' || parsed.lastMethod === 'google'
          ? parsed.lastMethod
          : undefined;
      return {
        rememberMe: parsed.rememberMe !== false,
        email: typeof parsed.email === 'string' && parsed.email.includes('@') ? parsed.email.trim() : undefined,
        lastMethod: method,
        hasPasskey: Boolean(parsed.hasPasskey),
        updatedAt: typeof parsed.updatedAt === 'number' ? parsed.updatedAt : undefined,
      };
    }
  } catch {
    return { ...DEFAULT_PREF };
  }
  return { ...DEFAULT_PREF };
}

export function readSavedLoginPreference(): SavedLoginPreference {
  if (typeof document === 'undefined') return { ...DEFAULT_PREF };
  return parseSavedLoginCookieString(document.cookie || '');
}

export function writeSavedLoginPreference(update: Partial<SavedLoginPreference>): SavedLoginPreference {
  const prev = readSavedLoginPreference();
  const next: SavedLoginPreference = {
    rememberMe: update.rememberMe ?? prev.rememberMe ?? true,
    email: update.email !== undefined ? (update.email || undefined) : prev.email,
    lastMethod: update.lastMethod ?? prev.lastMethod,
    hasPasskey: update.hasPasskey ?? prev.hasPasskey,
    updatedAt: Date.now(),
  };

  if (typeof document !== 'undefined') {
    if (!next.rememberMe) {
      clearSavedLoginPreference(false);
    } else {
      const payload = encodeURIComponent(
        JSON.stringify({
          rememberMe: true,
          ...(next.email ? { email: next.email } : {}),
          ...(next.lastMethod ? { lastMethod: next.lastMethod } : {}),
          ...(next.hasPasskey ? { hasPasskey: true } : {}),
          updatedAt: next.updatedAt,
        }),
      );
      const isHttps = typeof window !== 'undefined' && window.location?.protocol === 'https:';
      document.cookie = `${SAVED_LOGIN_COOKIE_NAME}=${payload}; Path=/; Max-Age=${COOKIE_MAX_AGE_SECONDS}; SameSite=Lax${isHttps ? '; Secure' : ''}`;
    }
  }
  return next;
}

export function clearSavedLoginPreference(rememberMeChoice: boolean = false): void {
  if (typeof document === 'undefined') return;
  const isHttps = typeof window !== 'undefined' && window.location?.protocol === 'https:';
  if (!rememberMeChoice) {
    const payload = encodeURIComponent(JSON.stringify({ rememberMe: false, updatedAt: Date.now() }));
    document.cookie = `${SAVED_LOGIN_COOKIE_NAME}=${payload}; Path=/; Max-Age=${COOKIE_MAX_AGE_SECONDS}; SameSite=Lax${isHttps ? '; Secure' : ''}`;
  } else {
    document.cookie = `${SAVED_LOGIN_COOKIE_NAME}=; Path=/; Max-Age=0; SameSite=Lax${isHttps ? '; Secure' : ''}`;
  }
}
