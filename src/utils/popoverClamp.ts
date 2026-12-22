// [v7.7.99] Viewport clamp/flip math for anchored popovers.
//
// Root cause of the Hero quick-menu bug: the menu was absolutely
// positioned inside the Hero card. The Hero is `relative isolate`,
// so it forms its own stacking context and the menu's z-50 only
// competed INSIDE the Hero — positioned elements in later siblings
// (the budget card's `relative` progress bars) painted over the
// menu's last item, and nothing flipped/clamped the menu when it
// ran past the viewport edge. Popovers now render in a portal at
// document.body with `position: fixed`, placed by this pure
// function: below the anchor when it fits, flipped above when
// below is too small and above has more room, and always clamped
// inside the viewport with a margin. When neither side fits the
// whole popover, maxHeight caps it to the larger side and the
// popover scrolls internally instead of clipping an item away.

export interface PopoverAnchorRect {
  top: number;
  bottom: number;
  left: number;
  right: number;
}

export interface PopoverPlacement {
  top: number;
  left: number;
  maxHeight: number;
  placement: 'below' | 'above';
}

export function computePopoverPlacement(args: {
  anchor: PopoverAnchorRect;
  popoverWidth: number;
  popoverHeight: number;
  viewportWidth: number;
  viewportHeight: number;
  align?: 'left' | 'right';
  gap?: number;
  margin?: number;
}): PopoverPlacement {
  const gap = args.gap ?? 8;
  const margin = args.margin ?? 8;
  const { anchor, viewportWidth, viewportHeight } = args;
  const width = Math.min(args.popoverWidth, Math.max(0, viewportWidth - margin * 2));
  const height = Math.max(0, args.popoverHeight);

  const spaceBelow = viewportHeight - margin - (anchor.bottom + gap);
  const spaceAbove = anchor.top - gap - margin;
  // Flip only when below cannot show the whole popover and above
  // is strictly roomier — a menu that fits below never jumps up.
  const placement: 'below' | 'above' =
    height > spaceBelow && spaceAbove > spaceBelow ? 'above' : 'below';
  const available = placement === 'below' ? spaceBelow : spaceAbove;
  const maxHeight = Math.max(0, Math.min(height, available));
  const shownHeight = Math.min(height, maxHeight);

  let top =
    placement === 'below' ? anchor.bottom + gap : anchor.top - gap - shownHeight;
  // Final clamp: never above the top margin, never past the
  // bottom margin (covers anchors partially off-screen).
  top = Math.min(top, viewportHeight - margin - shownHeight);
  top = Math.max(top, margin);

  let left = args.align === 'left' ? anchor.left : anchor.right - width;
  left = Math.min(left, viewportWidth - margin - width);
  left = Math.max(left, margin);

  return { top, left, maxHeight, placement };
}
