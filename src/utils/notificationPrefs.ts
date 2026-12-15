// Notification dismiss / snooze / per-type on-off preferences.
// Single source of truth shared by NotificationModal (list) and
// App (bell badge), same pattern as inAppAlerts.ts: both sides
// read these helpers so list and badge can never disagree.
import { pruneReadNotificationIds } from './notificationReadState';

export type NotificationType =
  | 'debt' | 'budget' | 'vehicle' | 'recurring'
  | 'system' | 'shop' | 'expiry' | 'anomaly';

export const NOTIFICATION_TYPES: NotificationType[] = [
  'debt', 'budget', 'vehicle', 'recurring', 'system', 'shop', 'expiry', 'anomaly',
];

export const NOTIF_PREFS_CHANGED_EVENT = 'ngwe:notif-prefs-changed';

const DISMISSED_KEY = 'ngwe_dismissed_notifications';
const SNOOZED_KEY = 'ngwe_snoozed_notifications';
const TYPE_PREFS_KEY = 'ngwe_notif_type_prefs';

function getItem(key: string): string | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage.getItem(key);
  } catch { return null; }
}
function setItem(key: string, value: string): void {
  try {
    if (typeof localStorage !== 'undefined') localStorage.setItem(key, value);
  } catch { /* ignore */ }
}

function emitChanged(): void {
  try {
    if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
      window.dispatchEvent(new CustomEvent(NOTIF_PREFS_CHANGED_EVENT));
    }
  } catch { /* ignore */ }
}

export function readDismissedNotificationIds(): string[] {
  try {
    const saved = getItem(DISMISSED_KEY);
    const parsed = saved ? JSON.parse(saved) : [];
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function dismissNotification(id: string): void {
  const next = pruneReadNotificationIds([...readDismissedNotificationIds(), id]);
  setItem(DISMISSED_KEY, JSON.stringify(next));
  emitChanged();
}

export function readSnoozedNotifications(): Record<string, number> {
  try {
    const saved = getItem(SNOOZED_KEY);
    const parsed = saved ? JSON.parse(saved) : {};
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const out: Record<string, number> = {};
    for (const [k, v] of Object.entries(parsed)) {
      if (typeof v === 'number' && Number.isFinite(v)) out[k] = v;
    }
    return out;
  } catch {
    return {};
  }
}

export function snoozeNotification(id: string, days: number, nowMs: number = Date.now()): void {
  const snoozed = readSnoozedNotifications();
  // Drop expired entries while writing so the map stays bounded.
  for (const k of Object.keys(snoozed)) {
    if (snoozed[k] <= nowMs) delete snoozed[k];
  }
  snoozed[id] = nowMs + days * 86400000;
  setItem(SNOOZED_KEY, JSON.stringify(snoozed));
  emitChanged();
}

export function readNotificationTypePrefs(): Record<NotificationType, boolean> {
  const prefs = Object.fromEntries(
    NOTIFICATION_TYPES.map((t) => [t, true]),
  ) as Record<NotificationType, boolean>;
  try {
    const saved = getItem(TYPE_PREFS_KEY);
    const parsed = saved ? JSON.parse(saved) : null;
    if (parsed && typeof parsed === 'object') {
      for (const t of NOTIFICATION_TYPES) {
        if (typeof parsed[t] === 'boolean') prefs[t] = parsed[t];
      }
    }
  } catch { /* defaults: all on */ }
  return prefs;
}

export function writeNotificationTypePref(type: NotificationType, on: boolean): void {
  const prefs = readNotificationTypePrefs();
  prefs[type] = on;
  setItem(TYPE_PREFS_KEY, JSON.stringify(prefs));
  emitChanged();
}

export interface NotificationVisibility {
  dismissed: Set<string>;
  snoozed: Record<string, number>;
  typePrefs: Record<NotificationType, boolean>;
}

export function readNotificationVisibility(): NotificationVisibility {
  return {
    dismissed: new Set(readDismissedNotificationIds()),
    snoozed: readSnoozedNotifications(),
    typePrefs: readNotificationTypePrefs(),
  };
}

export function isNotificationVisible(
  vis: NotificationVisibility,
  id: string,
  type: NotificationType,
  nowMs: number = Date.now(),
): boolean {
  if (vis.typePrefs[type] === false) return false;
  if (vis.dismissed.has(id)) return false;
  const until = vis.snoozed[id];
  if (typeof until === 'number' && until > nowMs) return false;
  return true;
}
