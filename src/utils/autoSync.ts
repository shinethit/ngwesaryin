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
 * [v7.7.83] Back-online retry-clock reset. Root cause of the ~60s
 * offline-delete flush: a delete attempted while offline failed,
 * earned up to the 30s backoff cap, and the 'online' event only
 * called triggerImmediateProcess — isReady() still honoured the
 * backoff clock, so the drain found nothing ready and the task sat
 * for the 30s heartbeat on top of the 30s backoff. Reconnecting is
 * new information (the failure cause is gone), so every waiting
 * task becomes ready at once. retryCount is KEPT — the failure
 * history and the dead-letter ceiling still apply; only the clock
 * resets. In-flight tasks are untouched. Returns how many reset.
 */
export function resetRetryClockOnReconnect(items: RetryClockItem[]): number {
  let reset = 0;
  for (const item of items) {
    if (item.status === 'in_progress') continue;
    if (item.retryCount > 0 && (item.lastAttemptAt || 0) > 0) {
      item.lastAttemptAt = 0;
      if (item.status === 'failed') item.status = 'pending';
      reset++;
    }
  }
  return reset;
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

// [v7.7.72] Remote-change announcement for the parts of the app the
// ledger hydrate does NOT carry. Journal / Planner entries live in
// their own hook: the server stamp and the SSE stream already cover
// them, but nothing told that hook a remote change had landed, so a
// note or plan written on another device only appeared on manual
// sync, back-online or remount — the ledger was instant, the notes
// were not. useCloudListeners announces every remote-change pull it
// triggers; useJournal listens and refetches its month.
export const LEDGER_CHANGED_EVENT = 'ngwe:ledger-changed';

export type LedgerChangedReason =
  | 'sse'
  | 'sse-reconnect'
  | 'light-check'
  | 'light-check-failed'
  | 'interval-full'
  | 'focus'
  | 'visible'
  | 'online';

/** Announce a remote-change pull (journal/planner refetch hangs off this). */
export function dispatchLedgerChanged(
  reason: LedgerChangedReason,
  target?: { dispatchEvent(event: any): unknown },
): void {
  const t = target ?? (typeof window !== 'undefined' ? window : undefined);
  if (!t) return;
  try {
    t.dispatchEvent(new CustomEvent(LEDGER_CHANGED_EVENT, { detail: { reason } }));
  } catch { /* the next poll / focus pull still refreshes the journal */ }
}

/**
 * [v7.7.92] Ledger change-stamp gate. Root causes this closes:
 * (1) an SSE ready only STORED the new stamp on first connect and
 * advanced it before the reconnect pull succeeded, so changes
 * missed while disconnected (or during a raced first hydrate)
 * looked "unchanged" to the light-check until the next full pull;
 * (2) the light-check advanced the stamp BEFORE the hydrate
 * succeeded, so one failed/cached hydrate lost that change signal
 * the same way. The rule now: ready always pulls, and the stamp
 * advances only after a LIVE pull succeeds (the pull callback
 * returns false for a cached snapshot or a failure). A light-check
 * that reports no change may keep the stamp it was given — there
 * is nothing to apply.
 */
export interface LedgerStampGate {
  current(): string | null;
  /** SSE ready: pull first, advance only on live success. */
  onReady(stamp: string | null): Promise<boolean>;
  /** Light-check result: pull+advance when changed, keep when not. */
  onLightCheck(result: { changed: boolean; stamp: string | null }): Promise<boolean>;
}

export function createLedgerStampGate(
  pull: () => Promise<boolean>,
): LedgerStampGate {
  let stamp: string | null = null;
  const pullAndAdvance = async (next: string | null): Promise<boolean> => {
    const ok = await pull();
    if (ok && next) stamp = next;
    return ok;
  };
  return {
    current: () => stamp,
    onReady: (next) => pullAndAdvance(next),
    onLightCheck: async ({ changed, stamp: next }) => {
      if (!changed) {
        if (next) stamp = next;
        return false;
      }
      return pullAndAdvance(next);
    },
  };
}

/** Journal refetches never start closer together than this. */
export const JOURNAL_REFRESH_MIN_INTERVAL_MS = 3_000;

/**
 * Single-flight + throttled refresh with a TRAILING re-run: a burst
 * (SSE for every record of a bulk entry, focus+visible together)
 * coalesces into at most one fetch per window, but a change that
 * lands during a fetch or inside the window is never dropped — one
 * more fetch runs as soon as the window allows. Injectable clock /
 * timers so the rules are unit-testable without a browser.
 */
export function createCoalescedRefresh(
  run: () => Promise<void> | void,
  opts: {
    minIntervalMs?: number;
    now?: () => number;
    setTimer?: (fn: () => void, ms: number) => unknown;
    clearTimer?: (handle: any) => void;
  } = {},
): { request: () => void; dispose: () => void } {
  const minIntervalMs = opts.minIntervalMs ?? JOURNAL_REFRESH_MIN_INTERVAL_MS;
  const now = opts.now ?? (() => Date.now());
  const setTimer = opts.setTimer ?? ((fn, ms) => setTimeout(fn, ms));
  const clearTimer = opts.clearTimer ?? ((handle) => clearTimeout(handle));
  let inFlight = false;
  let pending = false;
  let disposed = false;
  let timer: unknown = null;
  let lastStartedAt = Number.NEGATIVE_INFINITY;

  const start = () => {
    pending = false;
    inFlight = true;
    lastStartedAt = now();
    let result: Promise<void>;
    try {
      result = Promise.resolve(run());
    } catch {
      result = Promise.resolve();
    }
    void result
      .catch(() => { /* the caller's fetch already fails soft */ })
      .then(() => {
        inFlight = false;
        if (pending && !disposed) {
          pending = false;
          request();
        }
      });
  };

  const request = () => {
    if (disposed) return;
    if (inFlight) {
      pending = true;
      return;
    }
    const waitMs = lastStartedAt + minIntervalMs - now();
    if (waitMs > 0) {
      pending = true;
      if (timer === null) {
        timer = setTimer(() => {
          timer = null;
          if (disposed || !pending) return;
          pending = false;
          request();
        }, waitMs);
      }
      return;
    }
    start();
  };

  const dispose = () => {
    disposed = true;
    pending = false;
    if (timer !== null) {
      clearTimer(timer);
      timer = null;
    }
  };

  return { request, dispose };
}
