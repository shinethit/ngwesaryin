import React, { useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { computePopoverPlacement, type PopoverPlacement } from '../utils/popoverClamp';

// [v7.7.99] One anchored-popover shell for every menu/dropdown
// that used to be `absolute` inside its card. Absolute popovers
// inherit the card's stacking context (the Hero is
// `relative isolate`, so its menu's z-50 lost to positioned
// elements in later sibling cards — the budget progress bars
// painted over the last menu item) and any ancestor
// overflow/stacking can clip them; they also never flipped or
// clamped at the viewport edge. This shell portals to
// document.body, positions `fixed` from the anchor's rect via
// computePopoverPlacement (flip up / clamp with margin /
// max-height + internal scroll), and repositions on scroll,
// resize and content-size change. Outside-pointer and Escape
// close through onClose; clicks inside the popover or on the
// anchor never close it (the anchor's own toggle handles that).
// z-[90]: above the fixed header/bottom bars (z-50), below
// modals (z-[110]/z-[150]) and toasts.
//
// [v7.8.0] No scrollbar on a menu that fits: max-height +
// overflow-y:auto are applied ONLY when computePopoverPlacement
// says the popover is taller than the available side
// (scrollable). Always capping at the natural height left
// clientHeight 2px short (borders) and Windows drew a vertical
// scrollbar beside the fully-visible Hero menu. When scrolling
// is genuinely needed, `.anchored-popover-scroll` (index.css)
// hides the bar itself; wheel/touch/keyboard scroll still work.
export const AnchoredPopover: React.FC<{
  open: boolean;
  anchorRef: React.RefObject<HTMLElement | null>;
  align?: 'left' | 'right';
  gap?: number;
  onClose?: () => void;
  className?: string;
  children: React.ReactNode;
  [dataAttr: `data-${string}`]: string | undefined;
  role?: string;
  'aria-label'?: string;
}> = ({ open, anchorRef, align = 'right', gap = 8, onClose, className, children, ...rest }) => {
  const popRef = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<PopoverPlacement | null>(null);

  useLayoutEffect(() => {
    if (!open) {
      setPos(null);
      return;
    }
    const place = () => {
      const anchor = anchorRef.current;
      const pop = popRef.current;
      if (!anchor || !pop) return;
      const a = anchor.getBoundingClientRect();
      // Measure natural height: temporarily lift the max-height
      // cap so a previously-capped popover can grow back when
      // space returns (e.g. after scrolling up).
      const prevMax = pop.style.maxHeight;
      const prevOverflow = pop.style.overflowY;
      pop.style.maxHeight = 'none';
      pop.style.overflowY = 'visible';
      // scrollHeight excludes the borders; offsetHeight includes
      // them. The fit check needs the whole box, or an exact-fit
      // menu is judged 2px too tall and gets a scrollbar.
      const naturalHeight = Math.max(pop.scrollHeight, pop.offsetHeight);
      const width = pop.offsetWidth;
      pop.style.maxHeight = prevMax;
      pop.style.overflowY = prevOverflow;
      setPos(
        computePopoverPlacement({
          anchor: { top: a.top, bottom: a.bottom, left: a.left, right: a.right },
          popoverWidth: width,
          popoverHeight: naturalHeight,
          viewportWidth: window.innerWidth,
          viewportHeight: window.innerHeight,
          align,
          gap,
        }),
      );
    };
    place();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(place) : null;
    if (ro && popRef.current) ro.observe(popRef.current);
    window.addEventListener('resize', place);
    // Capture: scrolling any ancestor (page or inner scroller)
    // moves the anchor, so the fixed popover must follow.
    window.addEventListener('scroll', place, true);
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', place);
      window.removeEventListener('scroll', place, true);
    };
  }, [open, anchorRef, align, gap]);

  useLayoutEffect(() => {
    if (!open || !onClose) return;
    const onPointer = (e: MouseEvent) => {
      const t = e.target as Node;
      if (popRef.current?.contains(t)) return;
      if (anchorRef.current?.contains(t)) return;
      onClose();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('mousedown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open, onClose, anchorRef]);

  if (!open) return null;
  return createPortal(
    <div
      ref={popRef}
      {...rest}
      data-anchored-popover="true"
      data-popover-placement={pos?.placement ?? 'below'}
      data-popover-scrollable={pos?.scrollable ? 'true' : 'false'}
      className={`${className ?? ''} anchored-popover-scroll`.trim()}
      style={{
        position: 'fixed',
        top: pos ? pos.top : 0,
        left: pos ? pos.left : 0,
        maxWidth: 'calc(100vw - 16px)',
        // Cap + scroll ONLY when the viewport truly constrains
        // the popover; a fitting menu gets neither, so no
        // scrollbar can appear beside fully-visible items.
        maxHeight: pos?.scrollable ? pos.maxHeight : undefined,
        overflowY: pos?.scrollable ? 'auto' : 'visible',
        overflowX: 'hidden',
        zIndex: 90,
        visibility: pos ? 'visible' : 'hidden',
      }}
    >
      {children}
    </div>,
    document.body,
  );
};
