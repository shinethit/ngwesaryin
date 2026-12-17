import { useEffect, useState, type CSSProperties } from 'react';

// [v7.7.31] Bottom-sheet viewport pin. Root cause of the Journal
// editor "shifting/clipped" report: the sheet was a plain
// `fixed inset-0` overlay with NO body scroll lock (unlike
// TransactionModal), so on iOS the page behind scrolled/panned
// when the keyboard opened and the visual viewport moved away
// from the layout viewport, dragging/clipping the sheet.
//
// [v7.7.32] Still shifting: (1) overflow:hidden alone does not
// stop iOS panning to a focused field — body is position:fixed
// at the scroll offset (restored on close), refcounted.
// (2) Editor fields under 16px made iOS auto-zoom on focus.
//
// [v7.7.38] Still shifting ("Journal က ရွေ့နေတုန်း မငြိမ်သေးဘူး").
// Root cause in the pin itself: it chased the visual viewport.
// Every visualViewport `scroll` event (iOS fires them while the
// keyboard animates, while it pans to a focused field, and
// while the sheet content scrolls) re-set top/left/width/
// height, so the sheet jittered and reflowed under the finger.
// The sheet must be the still thing; only keyboard open/close
// may change its height. Now top/left/width are never chased
// (inset-0 + fixed body lock anchor them), only `resize`
// updates height (rAF-throttled, sub-2px jitter ignored), and
// `scroll` is not listened to at all. The editor sheet is
// full-height flex column, so a keyboard height change is
// absorbed by the scrolling middle — header never moves.
let lockCount = 0;
let savedScrollY = 0;
let savedBodyStyle: {
  overflow: string;
  position: string;
  top: string;
  left: string;
  right: string;
  width: string;
} | null = null;

function lockBody() {
  if (lockCount++ > 0) return;
  const body = document.body;
  savedScrollY = window.scrollY || 0;
  savedBodyStyle = {
    overflow: body.style.overflow,
    position: body.style.position,
    top: body.style.top,
    left: body.style.left,
    right: body.style.right,
    width: body.style.width,
  };
  body.style.overflow = 'hidden';
  body.style.position = 'fixed';
  body.style.top = `-${savedScrollY}px`;
  body.style.left = '0';
  body.style.right = '0';
  body.style.width = '100%';
}

function unlockBody() {
  if (--lockCount > 0 || !savedBodyStyle) return;
  const body = document.body;
  body.style.overflow = savedBodyStyle.overflow;
  body.style.position = savedBodyStyle.position;
  body.style.top = savedBodyStyle.top;
  body.style.left = savedBodyStyle.left;
  body.style.right = savedBodyStyle.right;
  body.style.width = savedBodyStyle.width;
  savedBodyStyle = null;
  window.scrollTo(0, savedScrollY);
}

/** Next pinned height, or previous when change is only jitter.
 *  Pure so the stability rule is unit-testable. */
export function nextSheetHeight(prev: number | null, visualHeight: number): number {
  if (!Number.isFinite(visualHeight) || visualHeight <= 0) return prev ?? visualHeight;
  if (prev !== null && Math.abs(visualHeight - prev) < 2) return prev;
  return visualHeight;
}

export function useSheetViewport(open: boolean): CSSProperties | undefined {
  const [height, setHeight] = useState<number | null>(null);
  useEffect(() => {
    if (!open) return;
    lockBody();
    const vv = window.visualViewport;
    let raf = 0;
    const update = () => {
      if (!vv) return;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        setHeight((prev) => nextSheetHeight(prev, vv.height));
      });
    };
    if (vv) setHeight((prev) => nextSheetHeight(prev, vv.height));
    vv?.addEventListener('resize', update);
    return () => {
      cancelAnimationFrame(raf);
      unlockBody();
      vv?.removeEventListener('resize', update);
      setHeight(null);
    };
  }, [open]);
  if (!open || height === null) return undefined;
  return { height, bottom: 'auto' };
}
