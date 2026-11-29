// [v7.6.64] One shared update path for every "Update" entry point.
// The old path (App handleUpdateNow + VersionHistoryModal force update)
// wiped ALL caches and unregistered ALL service workers, then
// location.replace() with no progress, no timeout and no fallback —
// on a slow phone the full precache re-downloaded with nothing on
// screen, and the reload chain in main.tsx fired twice. This helper
// never wipes caches and never unregisters: it asks the registration
// to update, waits for the new worker to ACTIVATE, and lets the
// controllerchange reload in main.tsx do the single reload. If the
// new worker never activates within the timeout, it reports failure
// so the caller can show the fallback state instead of reloading
// into the same old bundle. At most one attempt per version per
// tab session: the version check skips re-prompting a version that
// was already attempted this session, so a failed update can never
// loop the prompt.

export type ApplyUpdateResult = 'reloading' | 'failed' | 'already-tried';

const ATTEMPT_PREFIX = 'ngwe_update_tried:';

function attemptKey(version: string): string {
  return ATTEMPT_PREFIX + version;
}

function wasAttempted(version: string): boolean {
  try {
    return window.sessionStorage.getItem(attemptKey(version)) === '1';
  } catch {
    return false;
  }
}

function markAttempted(version: string): void {
  try {
    window.sessionStorage.setItem(attemptKey(version), '1');
  } catch {
    /* ignore */
  }
}

export function updateAlreadyAttempted(version: string): boolean {
  return wasAttempted(version);
}

export async function applyAppUpdate(opts: {
  version: string;
  timeoutMs?: number;
}): Promise<ApplyUpdateResult> {
  const timeoutMs = opts.timeoutMs ?? 15000;
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
    return 'failed';
  }
  if (wasAttempted(opts.version)) {
    return 'already-tried';
  }
  markAttempted(opts.version);

  let reg: ServiceWorkerRegistration | null = null;
  try {
    reg = await navigator.serviceWorker.getRegistration();
  } catch {
    reg = null;
  }
  if (!reg) {
    return 'failed';
  }

  // If this page loaded with no controlling worker (first install),
  // main.tsx deliberately does NOT reload on controllerchange — so
  // this helper owns the one reload in that case. When a controller
  // already exists, main.tsx owns the reload and this helper only
  // waits for the change.
  const hadController = !!navigator.serviceWorker.controller;
  let settled = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let resolveOutcome: ((result: ApplyUpdateResult) => void) | undefined;

  // finish() resolves the awaiting promise from ANY path —
  // controllerchange, activation poll, or timeout — so the caller
  // can never be left awaiting forever (an earlier draft only
  // resolved from the poll loop and would have hung when the
  // reload was deferred by the typing guard).
  const finish = (result: ApplyUpdateResult): ApplyUpdateResult => {
    if (settled) return result;
    settled = true;
    if (timer) clearTimeout(timer);
    navigator.serviceWorker.removeEventListener('controllerchange', onControllerChange);
    resolveOutcome?.(result);
    return result;
  };

  const onControllerChange = () => {
    if (settled) return;
    if (!hadController) {
      // Own the single reload: main.tsx skips it when there was no
      // controller at load, and the new worker is now active.
      finish('reloading');
      setTimeout(() => window.location.reload(), 0);
      return;
    }
    finish('reloading');
  };
  navigator.serviceWorker.addEventListener('controllerchange', onControllerChange);

  const outcome = await new Promise<ApplyUpdateResult>((resolve) => {
    resolveOutcome = resolve;
    timer = setTimeout(() => finish('failed'), timeoutMs);
    const settle = async () => {
      try {
        await reg!.update();
      } catch {
        finish('failed');
        return;
      }
      // Poll for a worker to activate: update() may resolve before
      // the new worker is waiting, and updatefound races with the
      // first poll. SKIP_WAITING is what the worker's own install
      // also calls once its precache completes — sending it again
      // to an already-activated worker is harmless.
      const deadline = Date.now() + timeoutMs;
      while (Date.now() < deadline) {
        if (settled) return;
        const worker = reg!.waiting ?? reg!.installing;
        if (worker) {
          if (worker.state === 'activated') {
            // The controllerchange listener normally settles this
            // first; this covers a worker that activated before
            // the listener was attached. Mirror its reload rule:
            // with no controller at load, this helper owns the
            // single reload; with one, main.tsx does.
            if (!hadController) {
              finish('reloading');
              setTimeout(() => window.location.reload(), 0);
            } else {
              finish('reloading');
            }
            return;
          }
          worker.postMessage('SKIP_WAITING');
        }
        await new Promise((r) => setTimeout(r, 250));
      }
      if (!settled) finish('failed');
    };
    void settle();
  });
  return outcome;
}
