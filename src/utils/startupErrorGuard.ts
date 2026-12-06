export interface StartupErrorCheckInput {
  message?: string | null;
  filename?: string | null;
  error?: unknown;
  appMounted?: boolean;
  pageOrigin?: string | null;
}

/**
 * Determines whether a global window `'error'` event should be ignored by the
 * startup fallback UI instead of tearing down `#root`.
 *
 * Cross-origin scripts and iOS Safari extensions (such as Share / Add to Home
 * Screen hooks or content blockers) dispatch redacted `"Script error."` events
 * with no stack/error object and external/empty filenames. After React mounts,
 * `ErrorBoundary` handles UI exceptions; global non-React errors must never
 * wipe the live mounted application.
 */
export function shouldIgnoreGlobalScriptError(input: StartupErrorCheckInput): boolean {
  if (input.appMounted) return true;

  const msg = String(input.message || '').trim();
  if (!msg || msg === 'Script error.' || msg === 'Script error') return true;
  if (msg.includes('ResizeObserver loop')) return true;
  if (msg.includes('resource-exhausted') || msg.includes('Quota limit exceeded')) return true;

  const filename = String(input.filename || '').trim();
  const origin = String(input.pageOrigin || '').trim();
  if (filename && origin && !filename.startsWith(origin)) {
    return true;
  }

  return false;
}
