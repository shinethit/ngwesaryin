// [v7.7.14] Host reachability for the offline notice.
//
// navigator.onLine only says the device has a network interface; it
// stays true when the app host itself is unreachable (blocked or
// blackholed connection) while the shell loads from cache. The
// version.json check already probes the host with a 5s timeout on
// boot/foreground/online — its failure is the honest signal that the
// server cannot be reached right now, so the banner can say so
// calmly and offer the alternate host instead of silent sync failure.

const CUSTOM_HOSTS = new Set([
  'www.ngwesaryin.cc.cd',
  'ngwesaryin.cc.cd',
  'app.ngwesaryin.cc.cd',
]);

/**
 * The other public address for the app, when the current host is one
 * of the two known hosts. Null anywhere else (local dev, previews) —
 * no guidance link is shown then.
 */
export function alternateHostUrl(
  hostname: string | undefined =
    typeof window !== 'undefined' ? window.location?.hostname : undefined,
): string | null {
  const host = (hostname || '').trim().toLowerCase();
  if (CUSTOM_HOSTS.has(host)) return 'https://ngwesaryin.pages.dev';
  if (host === 'ngwesaryin.pages.dev') return 'https://www.ngwesaryin.cc.cd';
  return null;
}

/** Banner shows when truly offline OR online-but-host-unreachable. */
export function shouldShowOfflineBanner(state: {
  isOnline: boolean;
  hostUnreachable: boolean;
}): boolean {
  return !state.isOnline || state.hostUnreachable;
}
