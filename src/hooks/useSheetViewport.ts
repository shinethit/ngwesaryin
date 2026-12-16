import { useEffect, useState, type CSSProperties } from 'react';

// [v7.7.31] Bottom-sheet viewport pin. Root cause of the Journal
// editor "shifting/clipped" report: the sheet was a plain
// `fixed inset-0` overlay with NO body scroll lock (unlike
// TransactionModal), so on iOS the page behind scrolled/panned
// when the keyboard opened and the visual viewport moved away
// from the layout viewport, dragging/clipping the sheet.
// Fix: while open, lock body overflow (restore the previous
// value on close) and pin the overlay to the VISUAL viewport
// (height + offsetTop from window.visualViewport, updated on
// resize/scroll), so the sheet always fills exactly what the
// user can see, keyboard up or down. Settled state (no
// keyboard) matches inset-0.
//
// [v7.7.32] Still shifting on the real phone. Two gaps closed:
// (1) `overflow:hidden` alone does not stop iOS Safari panning
// the layout viewport to reveal a focused field — the body is
// now position:fixed at the current scroll offset (restored on
// close), so the page behind cannot move at all. Refcounted so
// stacked sheets (journal + help + month picker) lock once.
// (2) The pin covered height/top only; width/left are pinned
// too, so a horizontal pan/zoom cannot drag the sheet sideways.
// (The other half of the fix is in JournalEditorModal: fields
// under 16px made iOS auto-zoom on focus.)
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

export function useSheetViewport(open: boolean): CSSProperties | undefined {
  const [box, setBox] = useState<{
    height: number;
    top: number;
    width: number;
    left: number;
  } | null>(null);
  useEffect(() => {
    if (!open) return;
    lockBody();
    const vv = window.visualViewport;
    const update = () => {
      if (vv)
        setBox({
          height: vv.height,
          top: vv.offsetTop,
          width: vv.width,
          left: vv.offsetLeft,
        });
    };
    update();
    vv?.addEventListener('resize', update);
    vv?.addEventListener('scroll', update);
    return () => {
      unlockBody();
      vv?.removeEventListener('resize', update);
      vv?.removeEventListener('scroll', update);
      setBox(null);
    };
  }, [open]);
  if (!open || !box) return undefined;
  return {
    height: box.height,
    top: box.top,
    width: box.width,
    left: box.left,
    bottom: 'auto',
    right: 'auto',
  };
}
