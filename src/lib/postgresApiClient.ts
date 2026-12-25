import { recordApi } from './bugReport';
/**
 * First-party PostgreSQL Backend API Client (/api/v2/*)
 * Security invariants:
 * - Access JWT (Ed25519, 15m) held ONLY in RAM — never persisted in localStorage/sessionStorage.
 * - Refresh token stays strictly inside HttpOnly; Secure; SameSite=Strict cookie handled by the browser.
 * - Single-flight mutex wraps POST /api/v2/auth/refresh so parallel 401s never replay rotated tokens.
 */

const API_BASE = '/api/v2';

// Volatile RAM-only access token (never written to localStorage/sessionStorage!)
let memoryAccessToken: string | null = null;
let inFlightRefresh: Promise<string | null> | null = null;
// [v7.8.1 offline] Why the last refresh failed matters: a network/
// server failure means "unknown, use cached local data", while a
// 401/403 means the session is genuinely gone and login is required.
export type RefreshOutcome = 'ok' | 'unauthorized' | 'network' | 'server' | 'unknown';
let lastRefreshOutcome: RefreshOutcome = 'unknown';
export function getLastRefreshOutcome(): RefreshOutcome { return lastRefreshOutcome; }
const ACCESS_TOKEN_REFRESH_LEEWAY_SEC = 60;
/**
 * [auto-sync] Every API fetch is time-bounded. There was NO timeout
 * anywhere in this client: one hung request on slow mobile data
 * held the sync queue's single processing promise (and the spinner)
 * for minutes, swallowing every enqueue behind it. A bounded abort
 * fails the task, and the queue's backoff timer retries it.
 */
export const API_TIMEOUT_MS = 25_000;
export const AUTH_REFRESH_TIMEOUT_MS = 15_000;
// [v7.8.4] Auth calls that hold the cookie lock must not blackhole
// for the full API timeout behind a dead VPN.
export const AUTH_API_TIMEOUT_MS = 10_000;
function timeoutSignal(ms: number): AbortSignal | undefined {
  try { return AbortSignal.timeout(ms); } catch { return undefined; }
}
let localAuthCookieQueue: Promise<unknown> = Promise.resolve();

/**
 * Serialize HttpOnly refresh-cookie operations across tabs (`navigator.locks`)
 * and async call chains so concurrent boot/401 refreshes or Firebase exchanges
 * never replay a pre-rotation refresh JTI and trigger family revocation.
 */
export async function withAuthCookieLock<T>(fn: () => Promise<T>): Promise<T> {
  const locks = typeof navigator !== 'undefined' ? (navigator as any).locks : undefined;
  if (locks && typeof locks.request === 'function') {
    return locks.request('ngwe_pg_auth_cookie', fn);
  }
  const run = localAuthCookieQueue.then(fn, fn);
  localAuthCookieQueue = run.catch(() => {});
  return run;
}

/** Decode the unencrypted JWT `exp` claim in milliseconds, or null if absent. */
export function parseJwtExpMs(token: string | null | undefined): number | null {
  if (!token) return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  try {
    const b64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = b64 + '='.repeat((4 - (b64.length % 4)) % 4);
    const jsonStr =
      typeof atob === 'function'
        ? atob(padded)
        : Buffer.from(padded, 'base64').toString('utf8');
    const payload = JSON.parse(jsonStr) as { exp?: unknown };
    return typeof payload.exp === 'number' && Number.isFinite(payload.exp)
      ? payload.exp * 1000
      : null;
  } catch {
    return null;
  }
}

/** Returns true when a JWT access token is expired or within `leewaySeconds` of expiry. */
export function isAccessTokenExpiringSoon(
  token: string | null | undefined,
  leewaySeconds = ACCESS_TOKEN_REFRESH_LEEWAY_SEC,
  nowMs = Date.now(),
): boolean {
  const expMs = parseJwtExpMs(token);
  if (expMs == null) return false;
  return expMs - nowMs <= leewaySeconds * 1000;
}

/** Proactively refresh an expiring in-memory JWT before emitting an authenticated request. */
export async function ensureFreshAccessToken(): Promise<string | null> {
  if (memoryAccessToken && isAccessTokenExpiringSoon(memoryAccessToken)) {
    const refreshed = await refreshAccessTokenSingleFlight();
    return refreshed || memoryAccessToken;
  }
  return memoryAccessToken;
}

export function getInMemoryAccessToken(): string | null {
  return memoryAccessToken;
}

// [v7.7.70] Token PRESENCE is reactive. The cloud-listener effect
// chose PG vs Firestore branch once at mount by reading this RAM
// token; when the Firebase user landed first and the PG token
// arrived after (slow exchange / cookie refresh winning late),
// the effect never re-ran (deps had no token) and the session
// stayed on the Firestore branch with no auto-pull for its whole
// life — another device's record only appeared on manual sync.
// Notify on presence flips only (null <-> non-null) so the 15-min
// refresh rotation never churns subscribers.
const tokenPresenceListeners = new Set<() => void>();
function assignAccessToken(token: string | null): void {
  const next = token ? token.trim() : null;
  const presenceChanged = Boolean(next) !== Boolean(memoryAccessToken);
  memoryAccessToken = next;
  if (presenceChanged) {
    tokenPresenceListeners.forEach((fn) => {
      try { fn(); } catch { /* subscriber errors never break auth */ }
    });
  }
}
export function subscribeAccessTokenPresence(fn: () => void): () => void {
  tokenPresenceListeners.add(fn);
  return () => { tokenPresenceListeners.delete(fn); };
}
export function getHasAccessToken(): boolean {
  return Boolean(memoryAccessToken);
}

export function setInMemoryAccessToken(token: string | null): void {
  assignAccessToken(token);
}

export interface ApiError extends Error {
  status: number;
  code: string;
  details?: any;
}

function makeApiError(status: number, code: string, message?: string, details?: any): ApiError {
  const err = new Error(message || code) as ApiError;
  err.status = status;
  err.code = code;
  err.details = details;
  return err;
}

export async function refreshAccessTokenSingleFlight(): Promise<string | null> {
  if (inFlightRefresh) return inFlightRefresh;
  inFlightRefresh = withAuthCookieLock(async () => {
    try {
      const res = await fetch(`${API_BASE}/auth/refresh`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        signal: timeoutSignal(AUTH_REFRESH_TIMEOUT_MS),
      });
      if (!res.ok) {
        assignAccessToken(null);
        lastRefreshOutcome = res.status === 401 || res.status === 403 ? 'unauthorized' : 'server';
        return null;
      }
      const data = (await res.json()) as { accessToken?: string };
      assignAccessToken(data.accessToken || null);
      lastRefreshOutcome = memoryAccessToken ? 'ok' : 'unauthorized';
      return memoryAccessToken;
    } catch {
      lastRefreshOutcome = 'network';
      return null;
    }
  }).finally(() => {
    inFlightRefresh = null;
  });
  return inFlightRefresh;
}

function handleSessionRevokedError(body: any): never {
  assignAccessToken(null);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('ngwe:session-revoked'));
  }
  throw makeApiError(401, 'SESSION_REVOKED', body?.message, body);
}

async function fetchWithPgAuth(
  path: string,
  options: RequestInit & { skipAuth?: boolean; retryOn401?: boolean } = {},
  headers: Headers,
  onResponse?: (res: Response, elapsedMs: number) => void,
): Promise<Response> {
  const skipAuth = Boolean(options.skipAuth);
  const retryOn401 = options.retryOn401 !== false;
  if (!skipAuth && retryOn401 && path !== '/auth/refresh') {
    await ensureFreshAccessToken();
  }
  const sentToken = !skipAuth ? memoryAccessToken : null;
  if (sentToken) {
    headers.set('Authorization', `Bearer ${sentToken}`);
  }

  const startedAt = Date.now();
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
    credentials: 'include',
    signal: options.signal ?? timeoutSignal(API_TIMEOUT_MS),
  });
  onResponse?.(res, Date.now() - startedAt);

  if (res.status === 401 && !skipAuth) {
    const peek = await res.clone().json().catch(() => ({}));
    if (peek?.error === 'SESSION_REVOKED') {
      handleSessionRevokedError(peek);
    }
    if (retryOn401) {
      const refreshed =
        memoryAccessToken &&
        memoryAccessToken !== sentToken &&
        !isAccessTokenExpiringSoon(memoryAccessToken)
          ? memoryAccessToken
          : await refreshAccessTokenSingleFlight();
      if (refreshed) {
        headers.set('Authorization', `Bearer ${refreshed}`);
        const retryStarted = Date.now();
        const retryRes = await fetch(`${API_BASE}${path}`, {
          ...options,
          headers,
          credentials: 'include',
          signal: options.signal ?? timeoutSignal(API_TIMEOUT_MS),
        });
        onResponse?.(retryRes, Date.now() - retryStarted);
        if (retryRes.status === 401) {
          const retryPeek = await retryRes.clone().json().catch(() => ({}));
          if (retryPeek?.error === 'SESSION_REVOKED') {
            handleSessionRevokedError(retryPeek);
          }
        }
        return retryRes;
      }
    }
  }
  return res;
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit & {
    skipAuth?: boolean;
    idempotencyKey?: string;
    stepupToken?: string;
    retryOn401?: boolean;
  } = {},
): Promise<T> {
  const headers = new Headers(options.headers || {});
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (options.idempotencyKey) {
    // [v7.7.91] Standard header preferred; X- variant kept so a
    // client deployed before the server still dedupes.
    headers.set('Idempotency-Key', options.idempotencyKey);
    headers.set('X-Idempotency-Key', options.idempotencyKey);
  }
  if (options.stepupToken) {
    headers.set('X-Stepup-Token', options.stepupToken);
  }

  const res = await fetchWithPgAuth(path, options, headers, (r, elapsed) => {
    recordApi(options.method || 'GET', path, r.status, elapsed);
  });

  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw makeApiError(res.status, json.error || `HTTP_${res.status}`, json.message, json);
  }
  return json as T;
}

export interface ApiUserProfile {
  uid: string;
  accountUuid: string;
  email: string;
  displayName: string;
  photoURL: string | null;
  emailVerified: boolean;
  providers: string[];
  hasPassword: boolean;
  plan: 'free' | 'premium';
  premiumActivatedAt: string | null;
  premiumMonths: number | null;
  premiumExpiresAt: string | null;
  premiumCodeUsed: string | null;
  trialClaimed: boolean;
  trialClaimedAt: string | null;
  dailySpendingLimit: number;
  monthlySavingsTarget: number;
  savingsTargetEnabled?: boolean;
  customUnits?: string[];
  customGasStations?: string[];
  deletedCategoryIds?: string[];
  deletedBudgetIds?: string[];
  sharedWalletScopeOverrides?: Record<string, boolean>;
  journalEnabled?: boolean;
  journalEnabledUpdatedAt?: number;
  globalWalletIds?: string[];
  globalWalletExplicit?: boolean;
  globalWalletUpdatedAt?: number;
  preferredLang: 'my' | 'en' | 'th' | 'zh';
  pinEnabled: boolean;
  pinRequireOnStart: boolean;
  isAdmin: boolean;
  accountStatus: 'active' | 'pending_deletion' | 'archived' | 'purged';
  deletionRequestedAt: string | null;
  deletionScheduledFor: string | null;
  accountCreatedAt: string;
  invitedWorkspaces: Array<{
    uid: string;
    displayName: string;
    name?: string;
    sharedDocId?: string;
    include_in_member_totals?: boolean;
  }>;
}

export async function apiExchangeFirebase(idToken: string, preferredLang?: string) {
  return withAuthCookieLock(async () => {
    const res = await apiRequest<{ accessToken: string; user: ApiUserProfile }>('/auth/exchange-firebase', {
      method: 'POST',
      signal: timeoutSignal(AUTH_API_TIMEOUT_MS),
      skipAuth: true,
      retryOn401: false,
      body: JSON.stringify({ idToken, preferredLang }),
    });
    setInMemoryAccessToken(res.accessToken);
    return res;
  });
}

export async function apiNativeRegister(email: string, password: string, displayName?: string, preferredLang?: string) {
  return withAuthCookieLock(async () => {
    const res = await apiRequest<{ accessToken: string; user: ApiUserProfile }>('/auth/register', {
      method: 'POST',
      signal: timeoutSignal(AUTH_API_TIMEOUT_MS),
      skipAuth: true,
      retryOn401: false,
      body: JSON.stringify({ email, password, displayName, preferredLang }),
    });
    setInMemoryAccessToken(res.accessToken);
    return res;
  });
}

export async function apiNativeLogin(email: string, password: string) {
  return withAuthCookieLock(async () => {
    const res = await apiRequest<{ accessToken: string; user: ApiUserProfile }>('/auth/login', {
      method: 'POST',
      signal: timeoutSignal(AUTH_API_TIMEOUT_MS),
      skipAuth: true,
      retryOn401: false,
      body: JSON.stringify({ email, password }),
    });
    setInMemoryAccessToken(res.accessToken);
    return res;
  });
}

export async function apiLogout(): Promise<void> {
  return withAuthCookieLock(async () => {
    try {
      await apiRequest('/auth/logout', { method: 'POST', retryOn401: false });
    } finally {
      setInMemoryAccessToken(null);
    }
  });
}

export async function apiGetMe(): Promise<{ user: ApiUserProfile }> {
  return apiRequest<{ user: ApiUserProfile }>('/auth/me');
}

export async function apiUpdateMe(patch: Record<string, any>) {
  return apiRequest<{ ok: boolean }>('/auth/me', { method: 'PATCH', body: JSON.stringify(patch) });
}

export async function apiSetServerPin(pin: string, requireOnStart = true) {
  return apiRequest<{ ok: boolean }>('/auth/pin/set', {
    method: 'POST',
    body: JSON.stringify({ pin, requireOnStart }),
  });
}

export async function apiVerifyServerPin(pin: string): Promise<{ valid: boolean }> {
  return apiRequest<{ valid: boolean }>('/auth/pin/verify', {
    method: 'POST',
    body: JSON.stringify({ pin }),
  });
}

export async function apiIssueStepUp(creds: { password?: string; firebaseIdToken?: string }) {
  return apiRequest<{ stepupToken: string; method: string; expiresInSeconds: number }>('/auth/stepup/password', {
    method: 'POST',
    body: JSON.stringify(creds),
  });
}

export async function apiSetPassword(newPassword: string, currentPassword?: string) {
  return apiRequest<{ ok: boolean }>('/auth/password/set', {
    method: 'POST',
    body: JSON.stringify({ newPassword, currentPassword }),
  });
}

export async function apiRequestAccountDeletion(confirmSoloSharedDelete: boolean, stepupToken: string) {
  return apiRequest<{ ok: boolean; deletionScheduledFor?: string; code?: string; blockedSharedWallets?: any[]; soloSharedWallets?: any[] }>(
    '/auth/account/delete-request',
    {
      method: 'POST',
      stepupToken,
      body: JSON.stringify({ confirmSoloSharedDelete }),
    },
  );
}

export async function apiCancelAccountDeletion() {
  return apiRequest<{ ok: boolean }>('/auth/account/cancel-deletion', { method: 'POST', body: '{}' });
}

export async function apiClaimTrial() {
  return apiRequest<{ ok: boolean; user: ApiUserProfile }>('/auth/account/trial-claim', {
    method: 'POST',
    body: '{}',
  });
}

export async function apiFetchJournal(params?: { startDate?: string; endDate?: string }) {
  const sp = new URLSearchParams();
  if (params?.startDate) sp.set('startDate', params.startDate);
  if (params?.endDate) sp.set('endDate', params.endDate);
  const qs = sp.toString() ? `?${sp.toString()}` : '';
  return apiRequest<{ entries: any[]; tombstones: string[] }>(`/domains/journal${qs}`);
}

export async function apiUpsertJournalEntry(entry: Record<string, any>, idempotencyKey?: string) {
  return apiRequest<{ ok: boolean; id: string }>('/domains/journal/upsert', {
    method: 'POST',
    idempotencyKey,
    body: JSON.stringify(entry),
  });
}

export async function apiDeleteJournalEntry(id: string, idempotencyKey?: string) {
  return apiRequest<{ ok: boolean; id: string }>(`/domains/journal/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    idempotencyKey,
  });
}

export async function apiFetchLedgerState(workspaceId?: string | null) {
  const qs = workspaceId ? `?workspaceId=${encodeURIComponent(workspaceId)}` : '';
  return apiRequest<{
    wallets: any[];
    transactions: any[];
    categories: any[];
    budgets: any[];
    debts: any[];
    savingsPots: any[];
    shops: any[];
    vehicles: any[];
    fuelLogs: any[];
    vehicleMaintenance: any[];
    tirePressureLogs: any[];
    tombstones: any[];
    trialBalance: any[];
    accountPrefs?: {
      dailySpendingLimit: number;
      savingsTargetDefault: number;
      savingsTargetEnabled: boolean;
      customUnits: string[];
      customGasStations: string[];
      deletedCategoryIds: string[];
      deletedBudgetIds: string[];
      sharedWalletScopeOverrides: Record<string, boolean>;
      journalEnabled?: boolean;
      journalEnabledUpdatedAt?: number;
      globalWalletIds?: string[];
      globalWalletExplicit?: boolean;
      globalWalletUpdatedAt?: number;
    };
  }>(`/ledger/state${qs}`);
}

/**
 * [v7.7.70] Light change-check: cheap stamp compare so the 15s
 * poll pulls the full /ledger/state only when something changed.
 * 304 (or changed:false) = skip the full hydrate. Any error throws
 * and the caller falls back to a full pull — never skip on doubt.
 * Note: the Pages proxy does not forward If-None-Match/ETag, so the
 * stamp travels in the query string + JSON body instead.
 */
export async function apiFetchLedgerChanges(
  since: string | null,
): Promise<{ changed: boolean; stamp: string | null }> {
  const qs = since ? `?since=${encodeURIComponent(since)}` : '';
  const headers = new Headers();
  const res = await fetchWithPgAuth(`/ledger/changes${qs}`, { method: 'GET' }, headers);
  if (res.status === 304) return { changed: false, stamp: since };
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw makeApiError(res.status, json.error || `HTTP_${res.status}`, json.message, json);
  }
  return {
    changed: json.changed !== false,
    stamp: typeof json.stamp === 'string' ? json.stamp : since,
  };
}

export async function apiPostTransaction(tx: any, idempotencyKey?: string) {
  const key = idempotencyKey || (typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : undefined);
  return apiRequest<{ ok: boolean; id: string; idempotencyKey: string }>('/ledger/transactions', {
    method: 'POST',
    idempotencyKey: key,
    body: JSON.stringify(tx),
  });
}

export async function apiPostTransfer(payload: any) {
  return apiRequest<{ ok: boolean; outId: string; inId: string }>('/ledger/transfers', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function apiUpdateTransaction(id: string, tx: any, idempotencyKey?: string) {
  return apiRequest<{ ok: boolean; id: string; supersededId: string }>(`/ledger/transactions/${encodeURIComponent(id)}`, {
    method: 'PUT',
    idempotencyKey,
    body: JSON.stringify(tx),
  });
}

export async function apiDeleteTransaction(id: string, workspaceId?: string | null, idempotencyKey?: string) {
  const qs = workspaceId ? `?workspaceId=${encodeURIComponent(workspaceId)}` : '';
  return apiRequest<{ ok: boolean; voidedId: string; voidedPairId?: string | null }>(
    `/ledger/transactions/${encodeURIComponent(id)}${qs}`,
    { method: 'DELETE', idempotencyKey },
  );
}

export async function apiSyncBatch(payload: { transactions?: any[]; deletedTransactionIds?: string[] }) {
  return apiRequest<{ ok: boolean; results: { inserted: number; skipped: number; voided: number } }>('/ledger/sync', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function apiFetchTrialBalance() {
  return apiRequest<{ balanced: boolean; totalDebits: string; totalCredits: string; entryCount: number; wallets: any[] }>(
    '/ledger/trial-balance',
  );
}

export async function apiAnchorMerkleBatch() {
  return apiRequest<{ empty: boolean; batch?: any; publicKeyPem?: string }>('/ledger/merkle/anchor', {
    method: 'POST',
    body: '{}',
  });
}

export async function apiFetchMerkleProofs() {
  return apiRequest<{ batches: any[]; publicKeyPem: string }>('/ledger/merkle-proofs');
}

export async function apiSignExportPayload(
  params: { kind: 'full_json' | 'csv' | 'xlsx' | 'pdf_statement'; sha256: string; recordCount: number; requireStepUp?: boolean },
  stepupToken?: string,
) {
  return apiRequest<{ statementId: string; issuedAt: string; keyId: string; signature: string; payload: string; publicKeyPem: string }>(
    '/ledger/export/sign',
    {
      method: 'POST',
      stepupToken,
      body: JSON.stringify(params),
    },
  );
}

export async function apiRedeemActivationCode(code: string) {
  return apiRequest<{ ok: boolean; months: number; premiumExpiresAt: string }>('/public/activation-codes/redeem', {
    method: 'POST',
    body: JSON.stringify({ code }),
  });
}

export interface ApiDeviceSession {
  id: string;
  deviceLabel: string;
  browser: string | null;
  os: string | null;
  loginMethod: string | null;
  createdAt: string;
  lastActiveAt: string;
  ipTruncated: string | null;
  isCurrent: boolean;
}

export async function apiListSessions(): Promise<{ sessions: ApiDeviceSession[] }> {
  return apiRequest<{ sessions: ApiDeviceSession[] }>('/auth/sessions');
}

export async function apiRevokeSession(familyId: string): Promise<{ ok: boolean }> {
  return apiRequest<{ ok: boolean }>(`/auth/sessions/${encodeURIComponent(familyId)}`, {
    method: 'DELETE',
  });
}

export async function apiRevokeOtherSessions(): Promise<{ ok: boolean; revoked: number }> {
  return apiRequest<{ ok: boolean; revoked: number }>('/auth/sessions/revoke-others', {
    method: 'POST',
    body: '{}',
  });
}

// ---------------------------------------------------------------------------
// Admin console (dash.ngwesaryin.cc.cd / ?admin=true). Server enforces
// requireAdmin on every route; identity decrypted server-side (no ledger
// email, no financial contents).
// ---------------------------------------------------------------------------

export interface AdminOverviewStats {
  totalUsers: number;
  premiumUsers: number;
  signups7d: number;
  signups30d: number;
  activeSessions: number;
  activeSessionUsers: number;
  visitorsTotal: number;
  visitors7d: number;
  feedbackTotal: number;
  feedbackPending: number;
  bugsOpen?: number;
  codesAvailable: number;
  broadcastsActive: number;
  onlineNow: number;
  awayNow: number;
  dormant30: number;
  premiumExpiring30: number;
}

export async function apiAdminOverview(): Promise<{ stats: AdminOverviewStats; generatedAt: string }> {
  return apiRequest('/admin/overview');
}

export interface AdminUserMeta {
  id: string;
  email: string;
  displayName: string;
  plan: 'free' | 'premium';
  status: string;
  isAdmin: boolean;
  emailVerified: boolean;
  preferredLang: string;
  premiumExpiresAt: string | null;
  createdAt: string;
  updatedAt: string;
  hasPassword: boolean;
  hasPasskey: boolean;
  loginMethods: string[];
  lastActiveAt: string | null;
  lastSeenAt: string | null;
  presence: 'online' | 'away' | 'offline';
  secondsAgo: number | null;
  activeSessions: number;
}

export interface AdminPage<T> {
  total: number;
  page: number;
  pageSize: number;
  users?: T[];
  entries?: T[];
  codes?: T[];
}

function adminQuery(params: Record<string, string | number | undefined>): string {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== '') sp.set(k, String(v));
  }
  const s = sp.toString();
  return s ? `?${s}` : '';
}

export async function apiAdminUsers(params: {
  q?: string; plan?: string; status?: string; presence?: string; page?: number; pageSize?: number;
}): Promise<{ users: AdminUserMeta[]; total: number; page: number; pageSize: number }> {
  return apiRequest(`/admin/users${adminQuery(params)}`);
}

export interface AdminUserDetail {
  user: AdminUserMeta & {
    premiumActivatedAt: string | null;
    premiumMonths: number | null;
    trialClaimed: boolean;
    trialClaimedAt: string | null;
    deletionRequestedAt: string | null;
    deletionScheduledFor: string | null;
  };
  sessions: Array<{
    id: string;
    deviceLabel: string | null;
    browser: string | null;
    os: string | null;
    loginMethod: string | null;
    ipTruncated: string | null;
    createdAt: string;
    lastActiveAt: string | null;
    lastSeenAt: string | null;
    presence: 'online' | 'away' | 'offline';
    secondsAgo: number | null;
    revokedAt: string | null;
    expiresAt: string;
  }>;
  counts: {
    txCount: number;
    firstTxDate: string | null;
    lastTxDate: string | null;
    walletCount: number;
    feedbackCount: number;
    passkeyCount: number;
  };
  identities: Array<{ provider: string; createdAt: string }>;
}

export async function apiAdminUserDetail(id: string): Promise<AdminUserDetail> {
  return apiRequest(`/admin/users/${encodeURIComponent(id)}`);
}


// Phase 3 user actions — every mutation carries a single-use step-up token.
function adminUserAction<T>(id: string, action: string, stepupToken: string, body?: unknown, method = 'POST'): Promise<T> {
  return apiRequest(`/admin/users/${encodeURIComponent(id)}/${action}`, {
    method,
    stepupToken,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}
export const apiAdminDisableUser = (id: string, stepupToken: string, reason?: string) =>
  adminUserAction<{ ok: boolean; revoked: number }>(id, 'disable', stepupToken, { reason });
export const apiAdminEnableUser = (id: string, stepupToken: string) =>
  adminUserAction<{ ok: boolean }>(id, 'enable', stepupToken);
export const apiAdminGrantPremium = (id: string, stepupToken: string, months: number) =>
  adminUserAction<{ ok: boolean; premiumExpiresAt: string }>(id, 'premium', stepupToken, { months });
export const apiAdminRevokePremium = (id: string, stepupToken: string) =>
  adminUserAction<{ ok: boolean }>(id, 'premium', stepupToken, undefined, 'DELETE');
export const apiAdminRevokeSessions = (id: string, stepupToken: string) =>
  adminUserAction<{ ok: boolean; revoked: number }>(id, 'revoke-sessions', stepupToken);
export const apiAdminDeleteUser = (id: string, stepupToken: string) =>
  adminUserAction<{ ok: boolean; deletionScheduledFor: string; revoked: number }>(id, 'delete', stepupToken);
export const apiAdminSetAdmin = (id: string, stepupToken: string, isAdmin: boolean) =>
  adminUserAction<{ ok: boolean; isAdmin: boolean }>(id, 'admin', stepupToken, { isAdmin });

export interface AdminFeedback {
  id: string;
  ownerId: string | null;
  userName: string;
  userEmail: string;
  userPlan: string | null;
  rating: number;
  category: string;
  comment: string;
  adminReply: string | null;
  adminRepliedAt: string | null;
  status: string;
  isPublic: boolean;
  createdAt: string;
  context?: Record<string, any> | null;
  severity?: string | null;
  stackHash?: string | null;
  hasScreenshot?: boolean;
  dupeCount?: number;
}

export async function apiAdminFeedback(params: {
  q?: string; status?: string; category?: string; page?: number; pageSize?: number;
}): Promise<{ feedback: AdminFeedback[]; total: number; page: number; pageSize: number }> {
  return apiRequest(`/admin/feedback${adminQuery(params)}`);
}

export async function apiAdminReplyFeedback(id: string, stepupToken: string, reply: string): Promise<{ ok: boolean; status: string }> {
  return apiRequest(`/admin/feedback/${encodeURIComponent(id)}/reply`, {
    method: 'POST', stepupToken, body: JSON.stringify({ reply }),
  });
}

export async function apiAdminSetFeedbackStatus(id: string, stepupToken: string, status: string, severity?: string): Promise<{ ok: boolean; status: string }> {
  return apiRequest(`/admin/feedback/${encodeURIComponent(id)}`, {
    method: 'PATCH', stepupToken, body: JSON.stringify({ status, severity }),
  });
}

export async function apiAdminFeedbackScreenshot(id: string): Promise<string> {
  const res = await fetchWithPgAuth(`/admin/feedback/${encodeURIComponent(id)}/screenshot`, {}, new Headers());
  if (!res.ok) throw new Error(`HTTP_${res.status}`);
  return URL.createObjectURL(await res.blob());
}

export interface AdminAnalytics {
  signups30d: Array<{ day: string; count: number }>;
  dau: number; wau: number; mau: number;
  totalUsers: number; premiumUsers: number; premiumConversionPct: number;
  planSplit: Array<{ plan: string; count: number }>;
  loginMethods: Array<{ provider: string; count: number }>;
  devices: Array<{ label: string; count: number }>;
  browsers: Array<{ label: string; count: number }>;
  txDistribution: Array<{ bucket: string; count: number }>;
  feedbackSplit: Array<{ category: string; status: string; count: number }>;
  dauTrend30: Array<{ day: string; count: number }>;
  peakHour: Array<{ hour: number; count: number }>;
  retention: Array<{ weekStart: string; cohort: number; retained: number; pct: number }>;
  feedbackAvgRating: number;
  feedbackRatingTotal: number;
  feedbackMonthly: Array<{ month: string; avgRating: number; count: number }>;
  visitorCountries: Array<{ label: string; count: number }>;
  visitorDevices: Array<{ label: string; count: number }>;
}

export async function apiAdminAnalytics(): Promise<{ analytics: AdminAnalytics; generatedAt: string }> {
  return apiRequest('/admin/analytics');
}

export interface AdminAuditEntry {
  id: string;
  actorId: string | null;
  actorEmail: string;
  actorName: string;
  action: string;
  targetId: string | null;
  targetEmail: string;
  targetName: string;
  detail: string | null;
  result: string;
  entryHash: string;
  createdAt: string;
}

export async function apiAdminAudit(params: {
  action?: string; account?: string; result?: string; page?: number; pageSize?: number;
}): Promise<{ entries: AdminAuditEntry[]; actions: string[]; total: number; page: number; pageSize: number }> {
  return apiRequest(`/admin/audit${adminQuery(params)}`);
}

export interface AdminActivationCode {
  code: string;
  months: number;
  isUsed: boolean;
  usedBy: string | null;
  usedByEmail: string;
  usedByName: string;
  usedAt: string | null;
  createdBy: string;
  expiresAt: string | null;
  createdAt: string;
}

export async function apiAdminCodes(params: {
  status?: string; page?: number; pageSize?: number;
}): Promise<{ codes: AdminActivationCode[]; total: number; page: number; pageSize: number }> {
  return apiRequest(`/admin/activation-codes${adminQuery(params)}`);
}

export async function apiAdminCreateCodes(codes: string[], months: number): Promise<{ ok: boolean; created: number }> {
  return apiRequest('/admin/activation-codes', {
    method: 'POST',
    body: JSON.stringify({ codes, months }),
  });
}

export async function apiAdminDeleteCode(code: string): Promise<{ ok: boolean }> {
  return apiRequest(`/admin/activation-codes/${encodeURIComponent(code)}`, { method: 'DELETE' });
}

export interface AdminBroadcast {
  id: string;
  title: string;
  content: string;
  type: string;
  isMarquee: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export async function apiAdminBroadcasts(): Promise<{ messages: AdminBroadcast[] }> {
  return apiRequest('/admin/system-messages');
}

export async function apiAdminCreateBroadcast(body: {
  title: string; content: string; type: string; isMarquee: boolean; isActive: boolean;
}): Promise<{ ok: boolean; id: string }> {
  return apiRequest('/admin/system-messages', { method: 'POST', body: JSON.stringify(body) });
}

export async function apiAdminUpdateBroadcast(id: string, body: {
  title: string; content: string; type: string; isMarquee: boolean; isActive: boolean;
}): Promise<{ ok: boolean }> {
  return apiRequest(`/admin/system-messages/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify(body),
  });
}

export async function apiAdminDeleteBroadcast(id: string): Promise<{ ok: boolean }> {
  return apiRequest(`/admin/system-messages/${encodeURIComponent(id)}`, { method: 'DELETE' });
}

export async function apiAdminGetContactInfo<T>(): Promise<{ contactInfo: T | null }> {
  return apiRequest('/admin/contact-info');
}

export async function apiAdminSaveContactInfo(info: Record<string, unknown>): Promise<{ ok: boolean }> {
  return apiRequest('/admin/contact-info', { method: 'PUT', body: JSON.stringify(info) });
}

// Phase 4: presence heartbeat, reports, system health, CSV export.
export async function apiHeartbeat(): Promise<void> {
  // [v7.7.67] Allow the 401 refresh-retry: the access token lives
  // 15m, so with retry disabled the 60s heartbeat 401s in the
  // console (and presence goes stale) until some other request
  // happens to refresh. Single-flight refresh makes this safe.
  await apiRequest('/auth/heartbeat', { method: 'POST', body: '{}' });
}

export interface AdminPresenceUser {
  id: string;
  email: string;
  displayName: string;
  plan: string;
  status: string;
  lastSeenAt: string | null;
  presence: 'online' | 'away' | 'offline';
  secondsAgo: number | null;
  deviceLabel: string | null;
}

export async function apiAdminPresence(): Promise<{
  onlineNow: number; awayNow: number; users: AdminPresenceUser[]; generatedAt: string;
}> {
  return apiRequest('/admin/presence');
}

export interface AdminReportUser {
  id: string;
  email: string;
  displayName: string;
  plan: string;
  status: string;
  isAdmin: boolean;
  premiumExpiresAt: string | null;
  createdAt: string;
  lastSeenAt: string | null;
  presence: 'online' | 'away' | 'offline';
  secondsAgo: number | null;
  txCount?: number;
}

export interface AdminUserReports {
  dormantCount: number;
  dormant: AdminReportUser[];
  expiring7: AdminReportUser[];
  expiring30: AdminReportUser[];
  churnRisk: AdminReportUser[];
  mostActive: AdminReportUser[];
  loginFailures7d: number;
  loginFailureRecent: Array<{
    id: string; actorId: string | null; actorEmail: string; actorName: string;
    detail: string | null; result: string; createdAt: string;
  }>;
  guestConversion: { guests: number; members: number; total: number; pct: number };
}

export async function apiAdminUserReports(): Promise<{ reports: AdminUserReports; generatedAt: string }> {
  return apiRequest('/admin/reports/users');
}

export interface AdminSystemHealth {
  dbSizeBytes: number;
  accounts: number;
  txEntries: number;
  wallets: number;
  feedbacks: number;
  visitors: number;
  auditLogs: number;
  auditFailures24h: number;
  codesTotal: number;
  codesUsed: number;
  pushSubscriptions: number;
  broadcastsActive: number;
  redisOk: boolean;
  apiUptimeSeconds: number;
}

export async function apiAdminSystem(): Promise<{ system: AdminSystemHealth; generatedAt: string }> {
  return apiRequest('/admin/system');
}

export async function apiAdminExportUsersCsv(stepupToken: string): Promise<Blob> {
  const headers = new Headers({ 'X-Stepup-Token': stepupToken });
  const res = await fetchWithPgAuth('/admin/export/users.csv', {}, headers);
  if (!res.ok) {
    const json = await res.json().catch(() => ({}));
    throw makeApiError(res.status, json.error || `HTTP_${res.status}`, json.message, json);
  }
  return res.blob();
}
