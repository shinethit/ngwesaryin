// [auto-sync] Automatic push/pull scheduling primitives.
//
// Root cause this fixes (v7.7.68 field test — "nothing is automatic"):
// the Postgres cloud branch hydrated ONCE at mount and then only on
// 'online' or a manual sync request. Firestore's onSnapshot realtime
// leg was lost in the PG migration and nothing replaced it: no poll,
// no focus/visibility pull. On the push side a failed queue task had
// a 1s backoff but NO timer to honour it — the next attempt waited
// for the 2-minute heartbeat, which is exactly the ~2 minute delay
// seen on iOS/Android/Windows.
//
// Pure / injectable so every rule is unit-testable without a browser.

/** Auto-pull cadence while the app is visible and online. */
export const AUTO_PULL_INTERVAL_MS = 15_000;
/** Safety-net queue heartbeat (the retry timer is the real schedule). */
export const QUEUE_HEARTBEAT_MS = 30_000;
/** Enqueues inside this window coalesce into one drain. */
export const PUSH_COALESCE_MS = 50;

export const BASE_BACKOFF_MS = 1_000;
export const MAX_BACKOFF_MS = 30_000;

/** Exponential backoff for a task that has failed `retryCount` times: 1s,2s,4s,8s,16s,30s cap. */
export function backoffMsForRetry(retryCount: number): number {
  if (retryCount <= 0) return 0;
  return Math.min(BASE_BACKOFF_MS * Math.pow(2, Math.max(0, retryCount - 1)), MAX_BACKOFF_MS);
}

export interface RetryClockItem {
  status: string;
  retryCount: number;
  lastAttemptAt?: number;
}

/**
 * Milliseconds until the soonest backed-off task becomes ready, or
 * null when nothing is waiting on a backoff clock. This is what the
 * queue arms a real timer with — without it a 1s backoff silently
 * became "whenever the 2-minute heartbeat next fires".
 */
export function earliestRetryDelayMs(items: RetryClockItem[], now: number): number | null {
  let best: number | null = null;
  for (const item of items) {
    if (item.status === 'in_progress' || item.retryCount <= 0) continue;
    const readyAt = (item.lastAttemptAt || 0) + backoffMsForRetry(item.retryCount);
    const delay = readyAt - now;
    if (delay > 0 && (best === null || delay < best)) best = delay;
  }
  return best;
}

/**
 * Transaction ids a server-confirmed queue task proves are in the
 * cloud: plain transaction upserts and shared-wallet transaction
 * upserts (tail of '<sharedDocId>/transactions/<txId>'). Deletes
 * never confirm presence.
 */
export function confirmedTxIdForTask(task: {
  entityType: string;
  entityId: string;
  operation: string;
}): string | null {
  if (task.operation !== 'upsert') return null;
  if (task.entityType === 'transactions') return task.entityId || null;
  if (task.entityType === 'sharedWallets') {
    const parts = (task.entityId || '').split('/');
    if (parts.length === 3 && parts[1] === 'transactions' && parts[2]) return parts[2];
  }
  return null;
}

/** Announce server-confirmed transaction ids (App's cloudTxIds listener clears the pending badge). */
export function dispatchCloudTxConfirmed(ids: string[]): void {
  const unique = [...new Set(ids.filter(Boolean))];
  if (unique.length === 0 || typeof window === 'undefined') return;
  try {
    window.dispatchEvent(new CustomEvent('ngwe_cloud_tx_confirmed', { detail: unique }));
  } catch { /* badge also clears on the next auto-pull */ }
}

export type AutoSyncReason = 'interval' | 'focus' | 'visible' | 'online';

interface EventTargetLike {
  addEventListener(type: string, fn: () => void): void;
  removeEventListener(type: string, fn: () => void): void;
}

/**
 * Install the automatic sync triggers: a bounded poll while visible
 * + online, and an immediate run on focus / tab-visible / back-online.
 * Hidden or offline polls are skipped entirely (battery + mobile
 * data); the caller single-flights the actual work. Returns cleanup.
 */
export function installAutoSyncTriggers(opts: {
  run: (reason: AutoSyncReason) => void;
  intervalMs?: number;
  target?: EventTargetLike;
  doc?: EventTargetLike;
  isVisible?: () => boolean;
  isOnline?: () => boolean;
}): () => void {
  const intervalMs = opts.intervalMs ?? AUTO_PULL_INTERVAL_MS;
  const target = opts.target ?? (typeof window !== 'undefined' ? window : undefined);
  const doc = opts.doc ?? (typeof document !== 'undefined' ? document : undefined);
  const isVisible = opts.isVisible ?? (() => typeof document === 'undefined' || document.visibilityState === 'visible');
  const isOnline = opts.isOnline ?? (() => typeof navigator === 'undefined' || navigator.onLine !== false);
  if (!target) return () => {};

  const timer = setInterval(() => {
    if (isVisible() && isOnline()) opts.run('interval');
  }, intervalMs);
  const onFocus = () => { if (isOnline()) opts.run('focus'); };
  const onOnline = () => opts.run('online');
  const onVisibility = () => { if (isVisible() && isOnline()) opts.run('visible'); };
  target.addEventListener('focus', onFocus);
  target.addEventListener('online', onOnline);
  doc?.addEventListener('visibilitychange', onVisibility);
  return () => {
    clearInterval(timer);
    target.removeEventListener('focus', onFocus);
    target.removeEventListener('online', onOnline);
    doc?.removeEventListener('visibilitychange', onVisibility);
  };
}
