import type { Lang } from '../utils/i18n';
import { auth } from './firebase';
import { readDailyReminderConfig, type DailyReminderConfig } from '../utils/dailyReminderConfig';
import { isWebPushSupported } from '../utils/webNotifications';

export interface VapidConfigStatus {
  configured: boolean;
  publicKey: string | null;
}

export function urlBase64ToUint8Array(base64String: string): Uint8Array<ArrayBuffer> {
  const padding = '=' .trim().repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const buffer = new ArrayBuffer(rawData.length);
  const outputArray = new Uint8Array(buffer);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

export function detectPushDeviceLabel(): string {
  if (typeof navigator === 'undefined') return 'Web Device';
  const ua = navigator.userAgent || '';
  if (/iPhone/i.test(ua)) return 'iPhone PWA';
  if (/iPad/i.test(ua)) return 'iPad PWA';
  if (/Android/i.test(ua)) return 'Android Browser/PWA';
  if (/Mac/i.test(ua)) return 'macOS Browser';
  if (/Windows/i.test(ua)) return 'Windows Browser';
  return 'Web Device';
}

export async function fetchVapidConfigStatus(): Promise<VapidConfigStatus> {
  try {
    const res = await fetch('/api/push/vapid-public-key', { cache: 'no-store' });
    if (!res.ok) return { configured: false, publicKey: null };
    const data = (await res.json()) as { configured?: boolean; publicKey?: string | null };
    return {
      configured: Boolean(data.configured && data.publicKey),
      publicKey: data.publicKey || null,
    };
  } catch {
    return { configured: false, publicKey: null };
  }
}

export async function getCurrentPushSubscription(): Promise<PushSubscription | null> {
  if (!isWebPushSupported()) return null;
  try {
    let reg = await navigator.serviceWorker.getRegistration();
    if (!reg) {
      reg = await Promise.race([
        navigator.serviceWorker.ready,
        new Promise<undefined>((resolve) => setTimeout(() => resolve(undefined), 1500)),
      ]);
    }
    if (!reg?.pushManager) return null;
    return await reg.pushManager.getSubscription();
  } catch {
    return null;
  }
}

async function getIdTokenOrNull(): Promise<string | null> {
  const cu = auth.currentUser;
  if (!cu) return null;
  try {
    return await cu.getIdToken();
  } catch {
    return null;
  }
}

export async function enableOrSyncWebPushSubscription(params: {
  lang: Lang;
  reminderConfig?: DailyReminderConfig;
}): Promise<{ ok: boolean; subscribed: boolean; error?: string }> {
  if (!isWebPushSupported()) {
    return { ok: false, subscribed: false, error: 'UNSUPPORTED' };
  }
  const idToken = await getIdTokenOrNull();
  if (!idToken) {
    return { ok: false, subscribed: false, error: 'SIGN_IN_REQUIRED' };
  }
  const vapid = await fetchVapidConfigStatus();
  if (!vapid.configured || !vapid.publicKey) {
    return { ok: false, subscribed: false, error: 'PUSH_SERVER_NOT_CONFIGURED' };
  }

  try {
    let reg = await navigator.serviceWorker.getRegistration();
    if (!reg) {
      reg = await navigator.serviceWorker.ready;
    }
    let sub = await reg.pushManager.getSubscription();
    if (!sub) {
      sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(vapid.publicKey),
      });
    }
    const jsonSub = sub.toJSON();
    if (!jsonSub.endpoint || !jsonSub.keys?.p256dh || !jsonSub.keys?.auth) {
      return { ok: false, subscribed: false, error: 'INVALID_BROWSER_SUBSCRIPTION' };
    }

    const cfg = params.reminderConfig ?? readDailyReminderConfig();
    const utcOffsetMinutes = -new Date().getTimezoneOffset();

    const res = await fetch('/api/push/subscribe', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${idToken}`,
      },
      body: JSON.stringify({
        subscription: {
          endpoint: jsonSub.endpoint,
          keys: {
            p256dh: jsonSub.keys.p256dh,
            auth: jsonSub.keys.auth,
          },
        },
        lang: params.lang === 'my' ? 'my' : 'en',
        utcOffsetMinutes,
        dailyReminderEnabled: cfg.enabled,
        dailyReminderHour: cfg.hour,
        dailyReminderMinute: cfg.minute,
        skipIfLoggedToday: cfg.skipIfLoggedToday,
        deviceLabel: detectPushDeviceLabel(),
      }),
    });

    if (!res.ok) {
      const errData = await res.json().catch(() => ({})) as { error?: string };
      return { ok: false, subscribed: false, error: errData.error || `HTTP_${res.status}` };
    }
    return { ok: true, subscribed: true };
  } catch (err: any) {
    return { ok: false, subscribed: false, error: err?.message || 'SUBSCRIBE_ERROR' };
  }
}

export async function syncExistingPushScheduleIfSubscribed(
  lang: Lang,
  reminderConfig?: DailyReminderConfig,
): Promise<void> {
  if (!isWebPushSupported()) return;
  if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return;
  const idToken = await getIdTokenOrNull();
  if (!idToken) return;
  const sub = await getCurrentPushSubscription();
  if (!sub) return;
  await enableOrSyncWebPushSubscription({ lang, reminderConfig }).catch(() => {});
}

export async function disableWebPushSubscription(options?: { all?: boolean }): Promise<boolean> {
  try {
    const idToken = await getIdTokenOrNull();
    const sub = await getCurrentPushSubscription();
    const endpoint = sub?.endpoint;

    if (sub && !options?.all) {
      await sub.unsubscribe().catch(() => {});
    }
    if (!idToken) return true;

    const res = await fetch('/api/push/unsubscribe', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${idToken}`,
      },
      body: JSON.stringify(options?.all ? { all: true } : { endpoint }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function sendServerTestWebPush(lang: Lang): Promise<{ ok: boolean; error?: string }> {
  const idToken = await getIdTokenOrNull();
  if (!idToken) return { ok: false, error: 'SIGN_IN_REQUIRED' };
  const sub = await getCurrentPushSubscription();
  if (!sub) return { ok: false, error: 'NOT_SUBSCRIBED' };

  try {
    const res = await fetch('/api/push/test', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${idToken}`,
      },
      body: JSON.stringify({ endpoint: sub.endpoint, lang: lang === 'my' ? 'my' : 'en' }),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({})) as { error?: string };
      return { ok: false, error: data.error || `HTTP_${res.status}` };
    }
    return { ok: true };
  } catch (err: any) {
    return { ok: false, error: err?.message || 'TEST_PUSH_ERROR' };
  }
}

export async function sendAdminBroadcastWebPush(params: {
  title: string;
  content: string;
  messageId?: string;
}): Promise<{ ok: boolean; sent?: number; total?: number; purged?: number; error?: string }> {
  const idToken = await getIdTokenOrNull();
  if (!idToken) return { ok: false, error: 'SIGN_IN_REQUIRED' };

  try {
    const res = await fetch('/api/push/broadcast', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${idToken}`,
      },
      body: JSON.stringify(params),
    });
    const data = await res.json().catch(() => ({})) as any;
    if (!res.ok) return { ok: false, error: data?.error || `HTTP_${res.status}` };
    return { ok: true, sent: Number(data.sent || 0), total: Number(data.total || 0), purged: Number(data.purged || 0) };
  } catch (err: any) {
    return { ok: false, error: err?.message || 'BROADCAST_PUSH_ERROR' };
  }
}
