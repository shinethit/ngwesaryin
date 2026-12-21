// [v7.6.44] Part E — plain-Burmese sync-error text for the Account
// screen. The raw Firebase message (English, technical) must NEVER
// reach the user: it is mapped at display time to one short line.
// [v7.6.56] Four outcomes exist — token, network, permission, or a
// generic retry line. The TOKEN branch comes FIRST: the 2026-11-26
// failure was the Auth token endpoint unreachable (every write and
// delete timing out while the internet worked), and its raw text
// ('auth/network-request-failed') contains 'network', so the old
// order mislabelled it "No internet". Null/empty input maps to null
// so nothing renders, exactly as before. The sync/retry logic itself
// is untouched.
import type { Lang } from './i18n';
import type { DbEngineMode } from '../lib/dbEngine';
import { pick } from './i18nText';
export function friendlySyncErrorMessage(
  raw: string | null | undefined,
  lang: Lang,
): string | null {
  if (!raw || !raw.trim()) return null;
  const s = raw.toLowerCase();
  // The Cloud sign-in token could not refresh: the change is saved
  // on-device and will sync when the connection recovers. Triggers
  // on the Burmese word, the English word, the Firebase code, and
  // the AuthContext 401/token-expired wording.
  const isToken =
    s.includes('တိုကင်') ||
    s.includes('token') ||
    s.includes('auth/network-request-failed') ||
    s.includes('token-expired');
  if (isToken) {
    return pick('Cloud အကောင့် တိုကင် ပြန်လည်ရယူ၍ မရပါ။ ပြောင်းလဲမှုကို စက်ထဲတွင် သိမ်းထားပြီး ချိတ်ဆက်မှု ပြန်ရလျှင် အလိုအလျောက် ပို့ပေးပါမည်။', 'Could not refresh the Cloud sign-in token. Your change is saved on this device and will sync automatically when the connection recovers.', lang);
  }
  const isNetwork =
    s.includes('network') ||
    s.includes('connect') ||
    s.includes('timeout') ||
    s.includes('offline') ||
    s.includes('failed to fetch') ||
    s.includes('unreachable') ||
    s.includes('unavailable');
  if (isNetwork) {
    return pick('အင်တာနက်ချိတ်ဆက်မှု မရပါ။ ချိတ်ဆက်မှုကို စစ်ပြီး ပြန်ကြိုးစားပါ။', 'No internet connection. Check your connection and try again.', lang);
  }
  const isPermission =
    s.includes('permission') ||
    s.includes('denied') ||
    s.includes('not authorized') ||
    s.includes('insufficient');
  if (isPermission) {
    return pick('ဒေတာသိမ်းခွင့် မရှိပါ။ ပြန်ဝင်ပြီး ပြန်ကြိုးစားပါ။', 'You do not have permission to save. Sign in again and retry.', lang);
  }
  return pick('Sync မအောင်မြင်ပါ။ ခဏနေပြီး ပြန်ကြိုးစားပါ။', 'Sync failed. Please try again shortly.', lang);
}

/**
 * [v7.7.92] Engine-honest error heading. The drawer hard-coded
 * "Firestore Operation Error:" even on a Postgres session, naming
 * a database that session never wrote to. Postgres sessions say
 * Cloud sync; the Firestore engine keeps its exact old wording.
 */
export function syncErrorLabel(engine: DbEngineMode, lang: Lang): string {
  if (engine === 'postgres') {
    return pick('Cloud Sync အမှား:', 'Cloud sync error:', lang);
  }
  return pick('Firestore Operation Error:', 'Firestore Error Message:', lang);
}
