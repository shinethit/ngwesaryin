// [v7.6.93] Tap wrapper for one animated icon: pointerdown plays the icon
// (v2 rewind-always, see tapPlay.ts) while leaving the tap unconsumed —
// the pointerdown handler only plays; it blocks nothing and handles no
// click. The wrapper queries its inner <svg> so vendored components need
// no ref forwarding.
import { useRef, type ReactNode } from 'react';
import { playAnimatedSvg } from './tapPlay';

export function TapAnimated({ children }: { children: ReactNode }) {
  const wrapRef = useRef<HTMLSpanElement | null>(null);
  const play = () => {
    const svg = wrapRef.current?.querySelector('svg');
    if (svg) playAnimatedSvg(svg);
  };
  return (
    <span ref={wrapRef} data-tap-animated onPointerDown={play} style={{ display: 'inline-flex', lineHeight: 0 }}>
      {children}
    </span>
  );
}
