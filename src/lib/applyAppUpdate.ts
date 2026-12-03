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
//
// [v7.6.66] The wait-for-activation path above has a trap it did
// not survive: browsers detect a service-worker update ONLY by
// byte-comparing the worker script, and public/sw.js was
// byte-identical across releases (CACHE_NAME stuck at v14), so
// reg.update() NEVER produced a waiting/installing worker — the
// 15s poll always timed out, and the caller's fallback was a plain
// window.location.reload(), which the cache-first fetch handler
// answers from the cached old shell. The phone could never leave
// the old build. Two repairs, both in this file:
// (1) sw.js now carries APP_VERSION (bumped every release), so a
// new worker really appears; (2) when no worker activates within
// the timeout, this helper itself runs the BOUNDED fallback —
// unregister + delete every cache + reload from the network —
// with the caller able to show fallback progress through
// onFallback. A retry in the same tab session ('already-tried')
// runs the SAME fallback instead of polling again: the tap is
// explicit, so it cannot loop the prompt, and polling twice
// would only repeat the same timeout. The fallback runs only
// from an explicit Update/Reload tap, never on its own. Single
// reload is preserved: the fallback owns the one reload (there
// is no controllerchange to wait for once unregistered), and the
// typing-guard deferral in main.tsx is untouched — it guards
// background controllerchange reloads, not an explicit tap.
//
// [v7.6.73] The bounded fallback ALSO runs from the automatic
// path (App's background check), but only when the user is not
// editing: the deferFallbackWhileEditing opt-in below skips it
// while a form is open, resolving 'failed' so the caller retries
// on the next trigger. The tap path never passes the opt-in.

export type ApplyUpdateResult = 'reloading' | 'failed';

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

/**
 * Bounded escape hatch, shared by every Reload/Update retry path:
 * unregister every worker, delete every cache, then reload from
 * the network. The cleanup is raced against a short timeout so
 * the reload ALWAYS happens — a hung unregister or cache delete
 * can never leave the user staring at a stuck spinner. After the
 * reload the page has no controlling worker, so main.tsx registers
 * the fresh worker script and the new generation installs.
 */
export async function applyUpdateFallback(opts: {
  timeoutMs?: number;
} = {}): Promise<void> {
  const timeoutMs = opts.timeoutMs ?? 3000;
  if (typeof window === 'undefined') return;
  const cleanup = (async () => {
    try {
      if ('serviceWorker' in navigator) {
        const regs = await navigator.serviceWorker.getRegistrations();
        await Promise.all(regs.map((r) => r.unregister().catch(() => false)));
      }
    } catch {
      /* ignore */
    }
    try {
      if (typeof caches !== 'undefined') {
        const keys = await caches.keys();
        await Promise.all(keys.map((k) => caches.delete(k).catch(() => false)));
      }
    } catch {
      /* ignore */
    }
  })();
  await Promise.race([
    cleanup,
    new Promise((r) => setTimeout(r, timeoutMs)),
  ]);
  window.location.reload();
}

export async function applyAppUpdate(opts: {
  version: string;
  timeoutMs?: number;
  /** Called right before the bounded fallback runs, so the caller
   *  can swap its visible progress message (fetching → clearing
   *  old files) instead of leaving the old spinner up. */
  onFallback?: () => void;
  /**
   * [v7.6.73] Automatic-path only: when provided and returning
   * true at a fallback entry point, the bounded fallback is
   * SKIPPED and the helper resolves 'failed' instead, so an
   * automatic update never yanks a form out from under the
   * user's typing. The caller retries on the next trigger.
   * The tap path never passes this (its fallback is explicit).
   */
  deferFallbackWhileEditing?: () => boolean;
}): Promise<ApplyUpdateResult> {
  const timeoutMs = opts.timeoutMs ?? 15000;
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
    return 'failed';
  }
  // [v7.6.73] Editing deferral for the automatic path: consulted
  // at EACH fallback entry point. A throwing callback is treated
  // as "not editing" (never block the fallback on a bad probe).
  const shouldDeferFallback = (): boolean => {
    try {
      return opts.deferFallbackWhileEditing?.() ?? false;
    } catch {
      return false;
    }
  };
  if (wasAttempted(opts.version)) {
    // Retry in this tab session: the normal path already failed
    // once here. Run the SAME bounded fallback the timeout path
    // uses — polling again would only repeat the same timeout,
    // and the tap is explicit so this cannot loop the prompt.
    // [v7.6.73] Automatic path: if the user is editing, do NOT
    // run the fallback — resolve 'failed' (before onFallback /
    // fallback) so the caller retries on the next trigger
    // instead of reloading mid-form. No listener/timer exists
    // yet in this branch, so there is nothing to settle.
    if (shouldDeferFallback()) {
      return 'failed';
    }
    try {
      opts.onFallback?.();
    } catch {
      /* ignore */
    }
    await applyUpdateFallback();
    return 'reloading';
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

  // beginSettle() is the single gate for every exit path: the
  // first path to settle wins, the rest are no-ops — so the
  // timeout, the poll loop and the controllerchange listener can
  // never double-resolve or double-reload.
  const beginSettle = (): boolean => {
    if (settled) return false;
    settled = true;
    if (timer) clearTimeout(timer);
    navigator.serviceWorker.removeEventListener('controllerchange', onControllerChange);
    return true;
  };

  // finish() resolves the awaiting promise from ANY path —
  // controllerchange, activation poll, or timeout — so the caller
  // can never be left awaiting forever (an earlier draft only
  // resolved from the poll loop and would have hung when the
  // reload was deferred by the typing guard).
  const finish = (result: ApplyUpdateResult): ApplyUpdateResult => {
    if (beginSettle()) resolveOutcome?.(result);
    return result;
  };

  // No worker activated within the timeout (byte-identical worker
  // script, stalled precache, or a worker that never appears):
  // run the bounded fallback instead of reporting failure into a
  // plain reload that re-serves the cached old shell.
  const fallbackAndReload = async (): Promise<void> => {
    if (!beginSettle()) return;
    // [v7.6.73] Automatic path: editing at fallback time defers
    // the fallback — settle as 'failed' (beginSettle already ran,
    // so the listener/timer hygiene above applies) and let the
    // caller retry on the next trigger.
    if (shouldDeferFallback()) {
      resolveOutcome?.('failed');
      return;
    }
    try {
      opts.onFallback?.();
    } catch {
      /* ignore */
    }
    await applyUpdateFallback();
    resolveOutcome?.('reloading');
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
    timer = setTimeout(() => {
      void fallbackAndReload();
    }, timeoutMs);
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
      if (!settled) {
        void fallbackAndReload();
      }
    };
    void settle();
  });
  return outcome;
}
