// [v7.6.93] Tap-to-play for IconsRoom animated icons — v2 (rewind-always).
// On touch devices :hover stays matched after the first tap, so re-adding
// the `ki-on` class alone restarts nothing: the finished animation is still
// applied by the hover rule. On EVERY tap this always rewinds via
// getAnimations({ subtree: true }) (currentTime = 0 + play()), with a
// one-frame retry when no animations exist yet and a class-cycle + reflow
// fallback for browsers without getAnimations. The 1700 ms timer removes
// `ki-on` again; reduced motion returns early and never overrides the
// components' own guard. Pointer events only: nothing is prevented or
// stopped, so the tap still reaches its ancestor (row select, picker open,
// expand/collapse, label + checkbox) exactly as before.
const PLAY_MS = 1700;

const removalTimers = new WeakMap<object, ReturnType<typeof setTimeout>>();

function prefersReducedMotion(): boolean {
  try {
    if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
  } catch {
    /* ignore: play by default when the query cannot run */
  }
  return false;
}

/** Minimal shape of an <svg> this can drive; real SVGSVGElements satisfy it. */
export interface PlayableSvg {
  classList: { add(cls: string): void; remove(cls: string): void };
  getAnimations?: (options?: { subtree: boolean }) => Array<{ currentTime: CSSNumberish | null; play(): void }>;
  getBoundingClientRect(): unknown;
}

function rewindAnimatedSvg(svg: PlayableSvg): void {
  try {
    const anims = svg.getAnimations ? svg.getAnimations({ subtree: true }) : [];
    for (const a of anims) {
      a.currentTime = 0;
      a.play();
    }
    // If the class was just added, animations may not exist yet in this
    // same frame; retry once on the next frame.
    if (anims.length === 0 && typeof requestAnimationFrame === 'function') {
      requestAnimationFrame(() => {
        try {
          const later = svg.getAnimations ? svg.getAnimations({ subtree: true }) : [];
          for (const a of later) {
            a.currentTime = 0;
            a.play();
          }
        } catch {
          /* no-op: the class toggle alone starts the animation */
        }
      });
    }
  } catch {
    // Fallback for browsers without getAnimations: class cycle + reflow.
    svg.classList.remove('ki-on');
    svg.getBoundingClientRect();
    svg.classList.add('ki-on');
  }
}

export function playAnimatedSvg(svg: PlayableSvg): void {
  if (prefersReducedMotion()) return;
  svg.classList.add('ki-on');
  rewindAnimatedSvg(svg);
  const prev = removalTimers.get(svg);
  if (prev !== undefined) clearTimeout(prev);
  removalTimers.set(
    svg,
    setTimeout(() => {
      svg.classList.remove('ki-on');
    }, PLAY_MS),
  );
}

export const ANIMATED_PLAY_MS = PLAY_MS;
