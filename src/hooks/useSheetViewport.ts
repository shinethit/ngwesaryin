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
export function useSheetViewport(open: boolean): CSSProperties | undefined {
  const [box, setBox] = useState<{ height: number; top: number } | null>(null);
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const vv = window.visualViewport;
    const update = () => {
      if (vv) setBox({ height: vv.height, top: vv.offsetTop });
    };
    update();
    vv?.addEventListener('resize', update);
    vv?.addEventListener('scroll', update);
    return () => {
      document.body.style.overflow = prevOverflow;
      vv?.removeEventListener('resize', update);
      vv?.removeEventListener('scroll', update);
      setBox(null);
    };
  }, [open ]);
  if (!open || !box) return undefined;
  return { height: box.height, top: box.top, bottom: 'auto' };
}
