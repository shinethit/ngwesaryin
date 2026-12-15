import { describe, it, expect, beforeEach } from 'vitest';
import {
  dismissNotification,
  isNotificationVisible,
  readNotificationTypePrefs,
  readNotificationVisibility,
  snoozeNotification,
  writeNotificationTypePref,
} from '../notificationPrefs';

const store = new Map<string, string>();
(globalThis as any).localStorage = {
  getItem: (k: string) => store.get(k) ?? null,
  setItem: (k: string, v: string) => { store.set(k, v); },
  removeItem: (k: string) => { store.delete(k); },
};

describe('notificationPrefs', () => {
  beforeEach(() => {
    localStorage.removeItem('ngwe_dismissed_notifications');
    localStorage.removeItem('ngwe_snoozed_notifications');
    localStorage.removeItem('ngwe_notif_type_prefs');
  });

  it('defaults: all types on, everything visible', () => {
    const vis = readNotificationVisibility();
    expect(Object.values(readNotificationTypePrefs()).every(Boolean)).toBe(true);
    expect(isNotificationVisible(vis, 'notif_debt_1', 'debt')).toBe(true);
  });

  it('dismiss hides permanently for that id only', () => {
    dismissNotification('notif_debt_1');
    const vis = readNotificationVisibility();
    expect(isNotificationVisible(vis, 'notif_debt_1', 'debt')).toBe(false);
    expect(isNotificationVisible(vis, 'notif_debt_2', 'debt')).toBe(true);
  });

  it('snooze hides until expiry, then shows again', () => {
    const now = 1_700_000_000_000;
    snoozeNotification('notif_budget_1', 1, now);
    let vis = readNotificationVisibility();
    expect(isNotificationVisible(vis, 'notif_budget_1', 'budget', now + 3600000)).toBe(false);
    expect(isNotificationVisible(vis, 'notif_budget_1', 'budget', now + 2 * 86400000)).toBe(true);
    snoozeNotification('notif_budget_1', 7, now);
    vis = readNotificationVisibility();
    expect(isNotificationVisible(vis, 'notif_budget_1', 'budget', now + 2 * 86400000)).toBe(false);
    expect(isNotificationVisible(vis, 'notif_budget_1', 'budget', now + 8 * 86400000)).toBe(true);
  });

  it('per-type off hides that type only', () => {
    writeNotificationTypePref('anomaly', false);
    const vis = readNotificationVisibility();
    expect(isNotificationVisible(vis, 'a1', 'anomaly')).toBe(false);
    expect(isNotificationVisible(vis, 'd1', 'debt')).toBe(true);
    writeNotificationTypePref('anomaly', true);
    expect(isNotificationVisible(readNotificationVisibility(), 'a1', 'anomaly')).toBe(true);
  });
});
