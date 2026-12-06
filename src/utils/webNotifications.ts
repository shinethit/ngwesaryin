// Safe cross-platform Web Notification delivery helper.
// Uses ServiceWorkerRegistration.showNotification() when a Service Worker
// registration is active (required on Android Chrome & iOS 16.4+ PWA to avoid
// `TypeError: Illegal constructor`), falling back to `new Notification(...)`
// inside try/catch for environments without a SW (e.g. local dev).

export function isNotificationApiSupported(): boolean {
  return typeof window !== 'undefined' && 'Notification' in window;
}

export function getNotificationPermissionSafe(): NotificationPermission | 'unsupported' {
  if (!isNotificationApiSupported()) return 'unsupported';
  try {
    return Notification.permission;
  } catch {
    return 'unsupported';
  }
}

export function isIOSDevice(): boolean {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  if (/iPad|iPhone|iPod/i.test(ua)) return true;
  return navigator.platform === 'MacIntel' && typeof navigator.maxTouchPoints === 'number' && navigator.maxTouchPoints > 1;
}

export function isStandalonePWA(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    if ((window.navigator as unknown as { standalone?: boolean }).standalone === true) return true;
    return typeof window.matchMedia === 'function' && window.matchMedia('(display-mode: standalone)').matches;
  } catch {
    return false;
  }
}

export function isIOSNonStandalone(): boolean {
  return isIOSDevice() && !isStandalonePWA();
}

export function isWebPushSupported(): boolean {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return false;
  return 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
}

export interface WebNotifyResult {
  shown: boolean;
  via: 'sw' | 'window' | 'skipped';
  reason?: string;
}

export async function showWebNotification(
  title: string,
  options: NotificationOptions = {},
): Promise<WebNotifyResult> {
  if (!isNotificationApiSupported()) {
    return { shown: false, via: 'skipped', reason: 'unsupported' };
  }
  let perm: NotificationPermission;
  try {
    perm = Notification.permission;
  } catch {
    return { shown: false, via: 'skipped', reason: 'permission-unreadable' };
  }
  if (perm !== 'granted') {
    return { shown: false, via: 'skipped', reason: `permission-${perm}` };
  }

  const normalizedOptions: NotificationOptions = {
    icon: '/pwa-192x192.png',
    badge: '/pwa-192x192.png',
    ...options,
  };

  if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
    try {
      let reg = await navigator.serviceWorker.getRegistration();
      if (!reg) {
        reg = await Promise.race([
          navigator.serviceWorker.ready,
          new Promise<undefined>((resolve) => setTimeout(() => resolve(undefined), 1000)),
        ]);
      }
      if (reg && typeof reg.showNotification === 'function') {
        await reg.showNotification(title, normalizedOptions);
        return { shown: true, via: 'sw' };
      }
    } catch {
      // Fall through to window Notification fallback.
    }
  }

  try {
    // eslint-disable-next-line no-new
    new Notification(title, normalizedOptions);
    return { shown: true, via: 'window' };
  } catch (err: any) {
    return { shown: false, via: 'skipped', reason: err?.message || 'notification-failed' };
  }
}
