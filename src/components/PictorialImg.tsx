// [v7.7.89] A picture that can NEVER render as the browser's
// broken-image mark (the blue '?' the user saw all over Records).
//
// Root cause of that report: every release bumped the service
// worker cache generation and activate deleted every older cache,
// so the runtime-cached subcategory icons (463 files, only ~23
// core ones precached) were wiped on each update — four updates
// in about a day. On a slow phone connection the re-fetch then
// failed or hung, the worker answered a synthetic 404, and the
// bare <img> in CategoryIcon / CategoryTile had no onError, no
// retry and no fallback, so iOS kept the blue '?' for that mount
// permanently. The worker now keeps icons in a persistent cache
// (public/sw.js), and this component is the second half: a failed
// or hanging picture shows the caller's fallback (the category's
// coloured glyph tile, an initial, or nothing for decoration)
// at once, retries quietly with backoff, and only then stays on
// the fallback. Bounded retries — never an infinite loop — and
// all state resets when the source changes.

import React, { useEffect, useState } from 'react';

/** Retries AFTER the first attempt (3 loads in total at most). */
export const PICTORIAL_MAX_RETRIES = 2;
/** A load that neither finishes nor fails in this long is treated
 *  as failed: blocked/slow connections usually hang, not error.
 *  Longer than the worker's own bounded fetch + one retry, so the
 *  worker gets to answer first when it controls the page. */
export const PICTORIAL_LOAD_TIMEOUT_MS = 16000;

/** Backoff before retry number `attempt + 1` (attempt is 0-based). */
export function pictorialRetryDelayMs(attempt: number): number {
  return attempt <= 0 ? 700 : 2500;
}

/** Retry URL. Only our own root-relative files get a cache-bust
 *  query, and the service worker normalises that query away when
 *  it keys the persistent icon cache, so retries can never pollute
 *  the cache with duplicate entries. External URLs (a Google
 *  avatar, possibly signed) and data URLs are retried exactly as
 *  given — the image unmounts while waiting, so remounting really
 *  does load it again. */
export function pictorialRetryUrl(src: string, attempt: number): string {
  if (attempt <= 0 || !src.startsWith('/')) return src;
  return `${src}${src.includes('?') ? '&' : '?'}ngweRetry=${attempt}`;
}

export type PictorialStatus = 'loading' | 'loaded' | 'waiting' | 'failed';

export interface PictorialState {
  src: string;
  attempt: number;
  status: PictorialStatus;
}

export const pictorialInitialState = (src: string): PictorialState => ({
  src,
  attempt: 0,
  status: 'loading',
});

/** A failed or timed-out load: wait to retry while retries remain,
 *  otherwise stay on the fallback for good (this mount). */
export function pictorialOnFailure(state: PictorialState): PictorialState {
  if (state.status === 'failed' || state.status === 'waiting') return state;
  return state.attempt < PICTORIAL_MAX_RETRIES
    ? { ...state, status: 'waiting' }
    : { ...state, status: 'failed' };
}

/** The backoff elapsed: load again, one attempt later. */
export function pictorialOnRetry(state: PictorialState): PictorialState {
  if (state.status !== 'waiting') return state;
  return { ...state, attempt: state.attempt + 1, status: 'loading' };
}

export interface PictorialImgProps
  extends Omit<React.ImgHTMLAttributes<HTMLImageElement>, 'src' | 'onError' | 'onLoad'> {
  src: string;
  /** Shown while retrying and after the last failure. Omit for
   *  decoration that should simply disappear instead of breaking. */
  fallback?: React.ReactNode;
}

export const PictorialImg: React.FC<PictorialImgProps> = ({ src, fallback = null, alt = '', ...rest }) => {
  const [state, setState] = useState<PictorialState>(() => pictorialInitialState(src));
  // A new picture is a new story: reset attempts and status.
  if (state.src !== src) setState(pictorialInitialState(src));
  const current = state.src === src ? state : pictorialInitialState(src);

  useEffect(() => {
    if (current.status === 'waiting') {
      const timer = setTimeout(
        () => setState((s) => (s.src === src ? pictorialOnRetry(s) : s)),
        pictorialRetryDelayMs(current.attempt),
      );
      return () => clearTimeout(timer);
    }
    if (current.status === 'loading') {
      const timer = setTimeout(
        () => setState((s) => (s.src === src && s.attempt === current.attempt ? pictorialOnFailure(s) : s)),
        PICTORIAL_LOAD_TIMEOUT_MS,
      );
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [src, current.status, current.attempt]);

  if (current.status === 'waiting' || current.status === 'failed') {
    return <>{fallback}</>;
  }
  return (
    <img
      {...rest}
      src={pictorialRetryUrl(src, current.attempt)}
      alt={alt}
      onLoad={() => setState((s) => (s.src === src ? { ...s, status: 'loaded' } : s))}
      onError={() => setState((s) => (s.src === src ? pictorialOnFailure(s) : s))}
    />
  );
};
