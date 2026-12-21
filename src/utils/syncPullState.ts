// [v7.7.92] Honest Cloud pull state.
//
// Root cause this closes: a cached vault snapshot was shown
// exactly like live Cloud data, and the sync drawer carried no
// pull state at all — a device whose pull kept failing (or kept
// serving its cache) looked loaded and never updated, so nobody
// could tell live from stale in the one place sync is inspected.
//
// The hydrate records every outcome here (live / cached / failed,
// with the last live time); the sync drawer shows it in plain
// words. No network blame: a failed pull says only that Cloud data
// could not be fetched yet, and cached data is labelled cached.

import type { Lang } from './i18n';
import { pick } from './i18nText';

export type SyncPullStatus = 'unknown' | 'live' | 'cached' | 'failed';

export interface SyncPullState {
  status: SyncPullStatus;
  /** When the last pull attempt finished (ms), null before any. */
  at: number | null;
  /** When live Cloud data last arrived (ms), null if never. */
  lastLiveAt: number | null;
}

let state: SyncPullState = { status: 'unknown', at: null, lastLiveAt: null };
const listeners = new Set<(state: SyncPullState) => void>();

export function getSyncPullState(): SyncPullState {
  return state;
}

export function subscribeSyncPullState(
  listener: (state: SyncPullState) => void,
): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/**
 * Record one hydrate outcome. A cached snapshot is NEVER a live
 * success, whatever the caller passes: it is the fallback shown
 * when the live fetch failed.
 */
export function recordSyncPull(
  result: { ok: boolean; fromCache?: boolean },
  now: number = Date.now(),
): SyncPullState {
  const status: SyncPullStatus = result.fromCache
    ? 'cached'
    : result.ok
      ? 'live'
      : 'failed';
  state = {
    status,
    at: now,
    lastLiveAt: status === 'live' ? now : state.lastLiveAt,
  };
  listeners.forEach((listener) => listener(state));
  return state;
}

/** Test-only reset so cases never leak state into each other. */
export function resetSyncPullStateForTest(): void {
  state = { status: 'unknown', at: null, lastLiveAt: null };
}

function clock(at: number): string {
  const d = new Date(at);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** One plain line for the sync drawer, in the user's language. */
export function syncPullLabel(pull: SyncPullState, lang: Lang): string {
  if (pull.status === 'live' && pull.lastLiveAt) {
    return (
      pick('Cloud ဒေတာ နောက်ဆုံးရချိန်', 'Cloud data last received', lang) +
      ` ${clock(pull.lastLiveAt)}`
    );
  }
  const lastLive = pull.lastLiveAt
    ? pick('နောက်ဆုံးရချိန်', 'last received', lang) + ` ${clock(pull.lastLiveAt)}`
    : pick('ဒီနေ့ဖွင့်ချိန်ကစပြီး မရသေးပါ', 'not received yet this session', lang);
  if (pull.status === 'cached') {
    return (
      pick(
        'စက်ထဲ သိမ်းထားတဲ့ ဒေတာ (cached) ပြနေပါသည်',
        'Showing data saved on this device (cached)',
        lang,
      ) + ` · ${lastLive}`
    );
  }
  if (pull.status === 'failed') {
    return (
      pick('Cloud ဒေတာ ဆွဲယူ၍ မရသေးပါ', 'Cloud data could not be fetched yet', lang) +
      ` · ${lastLive}`
    );
  }
  return pick('Cloud ဒေတာ ဆွဲယူမှု မပြီးသေးပါ', 'Cloud data has not finished loading yet', lang);
}
