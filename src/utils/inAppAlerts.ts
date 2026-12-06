// [v7.6.64 repair] In-app alerts toggle — single source of truth
// for the `ngwe_in_app_alerts` preference. The toggle in
// NotificationModal and the bell badge in App.tsx BOTH read this
// helper, so the modal list and the badge can never disagree:
// 'off' means no in-app generated notification is shown anywhere.
// Anything else (including a missing key) means on — the historic
// default. Storage failures fall back to on; closed-app push is a
// separate surface and is NOT gated here (it is not built).

export const IN_APP_ALERTS_KEY = 'ngwe_in_app_alerts';
export const IN_APP_ALERTS_CHANGED_EVENT = 'ngwe:in-app-alerts-changed';

export function readInAppAlertsEnabled(): boolean {
  try {
    if (typeof localStorage === 'undefined') return true;
    return localStorage.getItem(IN_APP_ALERTS_KEY) !== 'off';
  } catch {
    return true;
  }
}

export function writeInAppAlertsEnabled(on: boolean): void {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(IN_APP_ALERTS_KEY, on ? 'on' : 'off');
    if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
      window.dispatchEvent(new CustomEvent(IN_APP_ALERTS_CHANGED_EVENT, { detail: { enabled: on } }));
    }
  } catch {
    // Storage unavailable — the in-memory toggle state still applies.
  }
}
