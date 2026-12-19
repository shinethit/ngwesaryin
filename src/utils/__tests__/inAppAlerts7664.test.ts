// [v7.6.64 repair] In-app alerts toggle actually gates: the
// stored preference is read through ONE helper by both the modal
// list and App's bell badge. Helper behaviour is tested against
// an in-memory localStorage stub; the gating itself is asserted
// on the real sources (the components have no test renderer in
// this repo — vitest node env — per the repo pattern). NO path
// comparisons in this file.
import { describe, it, expect, beforeEach } from 'vitest';
import { readFileSync } from 'node:fs';
import {
  IN_APP_ALERTS_KEY,
  readInAppAlertsEnabled,
  writeInAppAlertsEnabled,
} from '../inAppAlerts';

const store = new Map<string, string>();
const storageStub = {
  getItem: (k: string): string | null => (store.has(k) ? store.get(k)! : null),
  setItem: (k: string, v: string): void => {
    store.set(k, String(v));
  },
  removeItem: (k: string): void => {
    store.delete(k);
  },
  clear: (): void => {
    store.clear();
  },
};
(globalThis as unknown as { localStorage: unknown }).localStorage = storageStub;

const MODAL_SRC = readFileSync(
  new URL('../../components/NotificationModal.tsx', import.meta.url),
  'utf8',
);
const APP_SRC = readFileSync(new URL('../../App.tsx', import.meta.url), 'utf8');

describe('readInAppAlertsEnabled', () => {
  beforeEach(() => {
    store.clear();
  });

  it('defaults to on when the key is missing', () => {
    expect(readInAppAlertsEnabled()).toBe(true);
  });

  it('reads off as disabled and on as enabled', () => {
    store.set(IN_APP_ALERTS_KEY, 'off');
    expect(readInAppAlertsEnabled()).toBe(false);
    store.set(IN_APP_ALERTS_KEY, 'on');
    expect(readInAppAlertsEnabled()).toBe(true);
  });

  it('writeInAppAlertsEnabled round-trips through the same key', () => {
    writeInAppAlertsEnabled(false);
    expect(store.get(IN_APP_ALERTS_KEY)).toBe('off');
    expect(readInAppAlertsEnabled()).toBe(false);
    writeInAppAlertsEnabled(true);
    expect(store.get(IN_APP_ALERTS_KEY)).toBe('on');
    expect(readInAppAlertsEnabled()).toBe(true);
  });
});

describe('in-app alerts gating wiring', () => {
  it('NotificationModal reads the preference through the shared helper', () => {
    expect(MODAL_SRC).toContain("from '../utils/inAppAlerts'");
    expect(MODAL_SRC).toContain('readInAppAlertsEnabled()');
    expect(MODAL_SRC).toContain('writeInAppAlertsEnabled(on)');
    // No direct localStorage access for this key remains in the modal.
    expect(MODAL_SRC).not.toContain("localStorage.getItem('ngwe_in_app_alerts')");
    expect(MODAL_SRC).not.toContain("localStorage.setItem('ngwe_in_app_alerts'");
  });

  it('NotificationModal shows nothing when the toggle is off', () => {
    expect(MODAL_SRC).toContain(
      'const shownNotifications = inAppAlertsOn',
    );
    expect(MODAL_SRC).toContain('const unreadCount = shownNotifications.filter');
    expect(MODAL_SRC).toContain('{shownNotifications.length}');
  });

  it('NotificationModal disables the test buttons when the toggle is off', () => {
    expect(MODAL_SRC).toContain('disabled={isTestSending || !inAppAlertsOn}');
    expect(MODAL_SRC).toContain('if (!inAppAlertsOn) return;');
    expect(MODAL_SRC).toContain('In-app alerts are off');
    expect(MODAL_SRC).toContain('အက်ပ်အတွင်း အသိပေးချက်များ ပိတ်ထားပါသည်');
  });

  it('App bell badge reads the same helper and returns zero when off', () => {
    expect(APP_SRC).toContain("from './utils/inAppAlerts'");
    expect(APP_SRC).toContain('if (!readInAppAlertsEnabled()) return 0;');
    // The badge re-reads after the modal closes (the toggle flips
    // inside the modal, which does not otherwise re-run this memo).
    expect(APP_SRC).toContain('shopDetailReminders, isNotificationModalOpen, pendingVersionNotif, pickScopedDebts, pickScopedBudgets, pickScopedTransactions]');
  });
});
