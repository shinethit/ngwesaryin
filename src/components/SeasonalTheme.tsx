import React, { useEffect, useRef, useState } from 'react';
import { usePreferences } from '../context/PreferencesContext';
import { isSeasonalThemeOn, shouldShowSnow } from '../utils/seasonalTheme';
import { pick } from '../utils/i18nText';
import type { Lang } from '../utils/i18n';

// [v7.7.61] Christmas / winter touches, deliberately LIGHT (user
// order 2026-12-18): falling snow is the feature, plus a string of
// lights, a small tree with a gift and a short greeting on the Hero.
// No palette change, no layout change, no extra rows, CSS/SVG/canvas
// only. Everything follows the one seasonal auto/on/off setting;
// off renders nothing at all, so the app is exactly the normal app.

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState<boolean>(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReduced(mq.matches);
    onChange();
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  return reduced;
}

/**
 * Falling snow on one fixed canvas. Pointer-events none, below the
 * header (z-50), bottom bar (z-40) and every modal, so it can never
 * cover or block a control. Performance: flake count capped by
 * width, device pixel ratio capped, the loop stops completely while
 * the tab is hidden, and reduced-motion users get no snow at all.
 */
export const SeasonalSnow: React.FC = () => {
  const { seasonalThemeMode, themeMode } = usePreferences();
  const reduced = usePrefersReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const active = shouldShowSnow(seasonalThemeMode, reduced);

  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const dark = themeMode === 'dark';
    let raf = 0;
    let running = false;
    let w = 0;
    let h = 0;
    type Flake = { x: number; y: number; r: number; v: number; sway: number; phase: number; a: number; star: boolean };
    let flakes: Flake[] = [];
    const seed = () => {
      // ~1 flake per 22px of width, capped: phone ~18... too sparse to
      // feel like snow, so floor it; desktop stays well under 90.
      const count = Math.max(55, Math.min(110, Math.round(w / 13)));
      flakes = Array.from({ length: count }, (_, i) => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 1.4 + Math.random() * 2.8,
        v: 22 + Math.random() * 38, // px per second: a slow drift
        sway: 8 + Math.random() * 18,
        phase: Math.random() * Math.PI * 2,
        a: 0.6 + Math.random() * 0.4,
        star: i % 6 === 0, // every sixth flake is a small six-arm star
      }));
    };
    const resize = () => {
      const dpr = Math.min(1.5, window.devicePixelRatio || 1);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed();
    };
    let last = performance.now();
    const drawFlake = (f: Flake, x: number) => {
      // White vanishes on the light theme's white cards, so light
      // mode flakes are a soft blue-grey; dark mode gets real white.
      const colour = dark ? `rgba(255,255,255,${f.a})` : `rgba(96,138,182,${f.a})`;
      if (f.star) {
        const r = f.r * 2.6;
        ctx.strokeStyle = colour;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const ang = (Math.PI / 3) * i + f.phase * 0.15;
          ctx.moveTo(x, f.y);
          ctx.lineTo(x + Math.cos(ang) * r, f.y + Math.sin(ang) * r);
        }
        ctx.stroke();
      } else {
        ctx.fillStyle = colour;
        ctx.beginPath();
        ctx.arc(x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
    };
    const tick = (now: number) => {
      if (!running) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      ctx.clearRect(0, 0, w, h);
      for (const f of flakes) {
        f.y += f.v * dt;
        f.phase += dt * 0.7;
        if (f.y > h + 12) {
          f.y = -12;
          f.x = Math.random() * w;
        }
        drawFlake(f, f.x + Math.sin(f.phase) * f.sway * 0.4);
      }
      raf = requestAnimationFrame(tick);
    };
    const start = () => {
      if (running || document.visibilityState === 'hidden') return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };
    const onVisibility = () => (document.visibilityState === 'hidden' ? stop() : start());
    resize();
    start();
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      stop();
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [active, themeMode]);

  if (!active) return null;
  return (
    <canvas
      ref={canvasRef}
      data-seasonal-snow="true"
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-30 h-full w-full"
    />
  );
};

const BULB_COLOURS = ['#f87171', '#fbbf24', '#34d399', '#60a5fa', '#f9a8d4'];

/**
 * Hero decoration: lights along the top edge, a small tree and gift
 * beside the balance, and the greeting. All absolutely
 * positioned inside the existing card (pointer-events none), so the
 * card's size and every control stay exactly where they were. The
 * greeting is the one in-flow piece and is rendered by the Hero in
 * its existing period row via SeasonalGreeting below.
 */
export const SeasonalHeroDecor: React.FC = () => {
  const { seasonalThemeMode } = usePreferences();
  const reduced = usePrefersReducedMotion();
  if (!isSeasonalThemeOn(seasonalThemeMode)) return null;
  // Two gentle swags of wire across the top; bulbs hang from it.
  // viewBox stretches to the card width (preserveAspectRatio="none"
  // would squash the bulbs, so bulbs are HTML dots at % positions).
  const bulbs = Array.from({ length: 15 }, (_, i) => {
    const t = i / 14;
    // Two arcs: depth peaks mid-arc.
    const arc = Math.sin(((t * 2) % 1) * Math.PI);
    return { left: 2 + t * 96, top: 2 + arc * 9, colour: BULB_COLOURS[i % BULB_COLOURS.length], delay: (i % 5) * 0.45 };
  });
  return (
    <div data-seasonal-hero-decor="true" aria-hidden="true" className="pointer-events-none absolute inset-0">
      <svg className="absolute inset-x-0 top-0 h-[18px] w-full" viewBox="0 0 100 18" preserveAspectRatio="none">
        <path d="M1,2 Q25,16 50,2 Q75,16 99,2" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="0.7" vectorEffect="non-scaling-stroke" />
      </svg>
      {bulbs.map((b, i) => (
        <span
          key={i}
          className="absolute h-[7px] w-[7px] -translate-x-1/2 rounded-full"
          style={{
            left: `${b.left}%`,
            top: `${b.top}px`,
            backgroundColor: b.colour,
            boxShadow: `0 0 6px 1px ${b.colour}`,
            // Gentle breathing, never flashing; static when the
            // user prefers reduced motion.
            animation: reduced ? undefined : `ngwe-seasonal-glow 2.6s ease-in-out ${b.delay}s infinite`,
          }}
        />
      ))}
      <style>{'@keyframes ngwe-seasonal-glow{0%,100%{opacity:1}50%{opacity:.55}}'}</style>
      {/* Small tree + gift in the empty space beside the balance (never over a figure; on desktop it sits left of the + button). */}
      <svg className="absolute right-3 top-[60px] h-11 w-11 md:right-32 md:top-[64px] md:h-14 md:w-14" viewBox="0 0 64 64">
        <path d="M30 6 L40 22 H34 L44 36 H37 L47 50 H13 L23 36 H16 L26 22 H20 Z" fill="#166534" />
        <path d="M30 6 L40 22 H34 L44 36 H37 L47 50 H30 Z" fill="#15803d" />
        <rect x="27" y="50" width="6" height="6" rx="1" fill="#7c4a2d" />
        <path d="M30 1.5 l1.8 3.6 4 .6 -2.9 2.8 .7 4 -3.6-1.9 -3.6 1.9 .7-4 -2.9-2.8 4-.6 Z" fill="#fbbf24" />
        <circle cx="26" cy="26" r="2" fill="#f87171" />
        <circle cx="36" cy="31" r="2" fill="#fbbf24" />
        <circle cx="28" cy="40" r="2" fill="#60a5fa" />
        <circle cx="38" cy="45" r="2" fill="#f9a8d4" />
        <circle cx="22" cy="46" r="1.8" fill="#fbbf24" />
        {/* gift */}
        <rect x="46" y="48" width="13" height="11" rx="1.5" fill="#b91c1c" />
        <rect x="51.5" y="48" width="2.4" height="11" fill="#fbbf24" />
        <rect x="45" y="45.5" width="15" height="3.4" rx="1" fill="#dc2626" />
        <rect x="51.5" y="45.5" width="2.4" height="3.4" fill="#f59e0b" />
      </svg>
    </div>
  );
};

/** Short greeting for the Hero's existing period row (no new row). */
export const SeasonalGreeting: React.FC<{ lang: Lang }> = ({ lang }) => {
  const { seasonalThemeMode } = usePreferences();
  if (!isSeasonalThemeOn(seasonalThemeMode)) return null;
  return (
    <span data-seasonal-greeting="true" className="font-bold text-amber-200">
      {' · '}
      {pick('ပျော်ရွှင်ဖွယ် ခရစ္စမတ်', 'Merry Christmas', lang)}
    </span>
  );
};
