import React, { useEffect, useRef, useState } from 'react';
import { usePreferences } from '../context/PreferencesContext';
import { isSeasonalThemeOn, shouldShowSnow } from '../utils/seasonalTheme';
import { SNOW_CAP_ATTR, flakeCountForWidth, removeAllSnowCaps, syncSnowCaps } from '../utils/snowCaps';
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
 * Calm snow, rebuilt so it cannot jitter. [v7.7.81] The v7.7.80
 * caps were painted on a fixed canvas in requestAnimationFrame
 * from the scroll position; on iOS the compositor scrolls the DOM
 * ahead of JavaScript, so the caps on the cards trembled while
 * scrolling (user phone report 2026-12-20 12:59) and the mask that
 * hid flakes over the cards lagged with them.
 *
 * Now each cap is a static SVG element attached INSIDE its card or
 * pinned bar (utils/snowCaps.ts), so cap and card are one layer
 * and move together exactly, with no scroll listener and no
 * rectangle maths in any animation frame. The caps do not animate
 * at all: growing, sliding and shedding are dropped, because a cap
 * that never moves relative to its card is the fix. New cards are
 * found by a debounced MutationObserver scan plus a slow interval,
 * never on scroll.
 *
 * The canvas keeps only the few faint falling flakes and sits
 * truly BEHIND the app shell: while snow is on, index.css makes the
 * shell transparent over the same body colour, so flakes show only
 * in the gaps and margins — no destination-out mask, nothing to
 * lag, nothing ever falls over a word. 18 flakes on a phone (34 at
 * most), device pixel ratio capped, the loop stops while the tab
 * is hidden, pointer-events none throughout. Reduced motion and
 * the off setting still mean no snow at all, caps included.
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
    document.documentElement.classList.add('ngwe-snow-on');

    // Static caps inside the cards and bars. Content arrives and
    // tabs change under us; a debounced observer (ignoring our own
    // caps) plus a slow interval catch new cards without ever
    // measuring on scroll or per frame.
    const scan = () => syncSnowCaps(document, dark);
    scan();
    const first = window.setTimeout(scan, 500);
    const again = window.setInterval(scan, 4000);
    let pending = 0;
    const observer = new MutationObserver((mutations) => {
      const real = mutations.some((m) =>
        [...m.addedNodes].some(
          (n) => n instanceof Element && !n.hasAttribute(SNOW_CAP_ATTR),
        ),
      );
      if (!real) return;
      window.clearTimeout(pending);
      pending = window.setTimeout(scan, 350);
    });
    observer.observe(document.body, { childList: true, subtree: true });

    // The few faint flakes, behind the shell. This loop knows
    // nothing about cards, rectangles or scrolling.
    let raf = 0;
    let running = false;
    let w = 0;
    let h = 0;
    type Flake = { x: number; y: number; r: number; v: number; sway: number; phase: number; a: number };
    let flakes: Flake[] = [];
    const seed = () => {
      flakes = Array.from({ length: flakeCountForWidth(w) }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 1.3 + Math.random() * 1.5,
        v: 18 + Math.random() * 26,
        sway: 6 + Math.random() * 12,
        phase: Math.random() * Math.PI * 2,
        a: 0.3 + Math.random() * 0.28,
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
    const tick = (now: number) => {
      if (!running) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      ctx.clearRect(0, 0, w, h);
      for (const f of flakes) {
        f.y += f.v * dt;
        f.phase += dt * 0.6;
        if (f.y > h + 10) {
          f.y = -10;
          f.x = Math.random() * w;
          continue;
        }
        const x = f.x + Math.sin(f.phase) * f.sway * 0.4;
        ctx.fillStyle = dark ? `rgba(255,255,255,${f.a})` : `rgba(96,138,182,${f.a})`;
        ctx.beginPath();
        ctx.arc(x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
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
      observer.disconnect();
      window.clearInterval(again);
      window.clearTimeout(first);
      window.clearTimeout(pending);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibility);
      removeAllSnowCaps(document);
      document.documentElement.classList.remove('ngwe-snow-on');
    };
  }, [active, themeMode]);

  if (!active) return null;
  return (
    <canvas
      ref={canvasRef}
      data-seasonal-snow="true"
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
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
    <div data-seasonal-hero-decor="true" aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden rounded-2xl">
      {/* [v7.7.81] A still winter scene in the Hero (user order
          2026-12-20, inspired by a festive illustrated header he
          showed; every drawing here is our own, no other app's
          art or layout): quiet snowflakes that do not move, dark
          pine silhouettes at the corners, a low snow ground along
          the bottom, and a little snowman beside our tree — the
          lucky cat and the pyit-taing-htaung doll were already in
          the card. All static, all behind the words (the Hero
          content is z-10), no extra height, nothing to jitter. */}
      <svg data-hero-winter-ground="true" className="absolute inset-x-0 bottom-0 h-[18px] w-full" viewBox="0 0 360 18" preserveAspectRatio="none" role="presentation">
        <defs>
          <linearGradient id="ngwe-hero-snow" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="1" stopColor="#c9dcf2" />
          </linearGradient>
        </defs>
        <path d="M0 18 L0 10 C30 4 58 12 92 8 C126 4 150 11 186 8 C222 5 248 12 284 8 C316 4.5 338 10 360 7 L360 18 Z" fill="url(#ngwe-hero-snow)" />
        <path d="M0 18 L0 14 C44 9.5 80 15 128 12 C176 9 214 15 262 12.5 C304 10.5 332 14 360 12 L360 18 Z" fill="#e8f1fc" opacity="0.85" />
      </svg>
      {([
        ['left-0', 'scaleX(1)'],
        ['right-0', 'scaleX(-1)'],
      ] as const).map(([side, flip]) => (
        <svg key={side} data-hero-pines="true" className={`absolute bottom-[6px] ${side} h-[58px] w-[118px]`} viewBox="0 0 118 58" style={{ transform: flip }} role="presentation">
          {([
            [8, 28, 15, '#16042e', 0.72], [24, 42, 19, '#0d2e2a', 0.82],
            [44, 32, 16, '#16042e', 0.66], [62, 22, 13, '#0d2e2a', 0.5],
          ] as const).map(([x, h, w, c, o], i) => (
            <g key={i} opacity={o}>
              <path d={`M${x} ${58 - h} L${x + w * 0.34} ${58 - h * 0.68} L${x + w * 0.18} ${58 - h * 0.68} L${x + w * 0.46} ${58 - h * 0.4} L${x + w * 0.26} ${58 - h * 0.4} L${x + w * 0.56} 58 L${x - w * 0.56} 58 L${x - w * 0.26} ${58 - h * 0.4} L${x - w * 0.46} ${58 - h * 0.4} L${x - w * 0.18} ${58 - h * 0.68} L${x - w * 0.34} ${58 - h * 0.68} Z`} fill={c} />
              <path d={`M${x - w * 0.2} ${58 - h * 0.8} C${x - w * 0.08} ${58 - h * 0.9} ${x} ${58 - h} ${x} ${58 - h}`} fill="none" stroke="#eef6ff" strokeWidth="1.6" strokeLinecap="round" opacity="0.85" />
            </g>
          ))}
        </svg>
      ))}
      {/* Still snowflakes: a few drawn flakes and quiet dots, kept
          to the top and the empty right side, never busy. */}
      {([
        [43, 15, 9], [51, 42, 8], [58, 84, 7], [94, 126, 8], [66, 148, 7], [70, 62, 7],
      ] as const).map(([x, y, s2], i) => (
        <svg key={i} data-hero-flake="true" className="absolute" style={{ left: `${x}%`, top: y, width: s2, height: s2 }} viewBox="0 0 12 12" role="presentation">
          <g stroke="#dbeafe" strokeWidth="1.1" strokeLinecap="round" opacity="0.85">
            <path d="M6 0.6 V11.4 M1.3 3.3 L10.7 8.7 M10.7 3.3 L1.3 8.7" />
            <path d="M6 0.6 L4.2 2.4 M6 0.6 L7.8 2.4 M6 11.4 L4.2 9.6 M6 11.4 L7.8 9.6" />
          </g>
        </svg>
      ))}
      {([
        [34, 34], [55, 18], [64, 108], [76, 132], [54, 140], [26, 128], [97, 96], [40, 152], [86, 152], [18, 96],
      ] as const).map(([x, y], i) => (
        <span key={i} className="absolute rounded-full bg-white" style={{ left: `${x}%`, top: y, width: i % 3 === 0 ? 3 : 2, height: i % 3 === 0 ? 3 : 2, opacity: 0.35 + (i % 4) * 0.13 }} />
      ))}
      {/* Our little snowman, beside the tree, clear of the figures. */}
      <svg data-hero-snowman="true" className="absolute right-[58px] top-[72px] h-10 w-8 md:right-[188px] md:top-[80px] md:h-12 md:w-10" viewBox="0 0 32 40" role="presentation">
        <ellipse cx="16" cy="38.4" rx="11" ry="1.8" fill="rgba(0,0,0,0.25)" />
        <path d="M7 20 L1.5 14 M4.5 17.5 L1 17 M25 20 L30.5 13.5 M27.5 17 L31 16.4" stroke="#7c4a2d" strokeWidth="1.5" strokeLinecap="round" fill="none" />
        <circle cx="16" cy="29" r="9.5" fill="#f4f9ff" />
        <circle cx="16" cy="29" r="9.5" fill="none" stroke="#c3d9f0" strokeWidth="0.8" />
        <circle cx="16" cy="14.5" r="7" fill="#ffffff" />
        <circle cx="16" cy="14.5" r="7" fill="none" stroke="#c3d9f0" strokeWidth="0.8" />
        <path d="M8.5 19.5 C12 22 20 22 23.5 19.5 L23 23 C19.5 25.2 12.5 25.2 9 23 Z" fill="#dc2626" />
        <path d="M20.5 22.5 L24 29 L21 30.5 L18.5 24 Z" fill="#b91c1c" />
        <circle cx="13.4" cy="13.6" r="1.05" fill="#1e293b" />
        <circle cx="18.6" cy="13.6" r="1.05" fill="#1e293b" />
        <path d="M15.6 15.2 L21.5 16.4 L15.6 17.4 Z" fill="#f97316" />
        <path d="M12.6 17.8 C14 19 16.4 19 17.6 18" fill="none" stroke="#475569" strokeWidth="0.9" strokeLinecap="round" />
        <circle cx="11.2" cy="16.6" r="1.5" fill="#fda4af" opacity="0.75" />
        <circle cx="15" cy="27.5" r="1.1" fill="#334155" />
        <circle cx="15" cy="31.5" r="1.1" fill="#334155" />
        <path d="M9.5 9.5 C10.5 3.5 15 0.8 19.5 1.6 C17.5 3 17 5 18 7.5 C20 7 22 8 22.5 9.5 Z" fill="#dc2626" />
        <rect x="8.6" y="8.6" width="14.8" height="3" rx="1.5" fill="#ffffff" />
        <circle cx="20.6" cy="2.2" r="2.1" fill="#ffffff" />
      </svg>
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
      {/* [v7.7.80] The old tree was a blocky zigzag and the user
          called it ugly. This one is drawn properly: three
          scalloped tiers of branches in a green gradient, snow
          resting on each tier, a gold garland with lit ornaments,
          a glowing star and a ribboned gift — same spot, same
          size, absolutely positioned, so the card and its numbers
          do not move. Original SVG throughout. */}
      <svg data-seasonal-tree="true" className="absolute right-3 top-[58px] h-12 w-12 md:right-32 md:top-[62px] md:h-16 md:w-16" viewBox="0 0 64 64" role="presentation">
        <defs>
          <linearGradient id="ngwe-tree-green" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#2fae62" />
            <stop offset="0.55" stopColor="#15803d" />
            <stop offset="1" stopColor="#0c5a2e" />
          </linearGradient>
          <radialGradient id="ngwe-tree-glow" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#fde68a" stopOpacity="0.95" />
            <stop offset="1" stopColor="#fde68a" stopOpacity="0" />
          </radialGradient>
        </defs>
        <ellipse cx="30" cy="60.5" rx="17" ry="2.6" fill="rgba(0,0,0,0.28)" />
        <ellipse cx="30" cy="59.6" rx="15" ry="2.2" fill="#e8f2fd" opacity="0.9" />
        <rect x="27" y="51" width="6" height="7" rx="1.6" fill="#7c4a2d" />
        {/* three scalloped tiers, widest last */}
        <path d="M30 30 C35 37 40 42 47 47 C43.5 49.6 40 49.4 37.5 47.6 C36.4 50.6 32.8 51.4 30 49.8 C27.2 51.4 23.6 50.6 22.5 47.6 C20 49.4 16.5 49.6 13 47 C20 42 25 37 30 30 Z" fill="url(#ngwe-tree-green)" />
        <path d="M30 19 C34.4 25.4 38.6 29.6 44 33.6 C41 36 38 35.8 36 34.2 C35 36.8 32 37.4 30 36 C28 37.4 25 36.8 24 34.2 C22 35.8 19 36 16 33.6 C21.4 29.6 25.6 25.4 30 19 Z" fill="url(#ngwe-tree-green)" />
        <path d="M30 8.5 C33.4 13.6 36.6 17 40.6 20.2 C38.2 22.2 35.8 22 34.2 20.6 C33.4 22.8 31.2 23.2 30 22 C28.8 23.2 26.6 22.8 25.8 20.6 C24.2 22 21.8 22.2 19.4 20.2 C23.4 17 26.6 13.6 30 8.5 Z" fill="url(#ngwe-tree-green)" />
        {/* snow resting on each tier */}
        <g fill="none" stroke="#f2f8ff" strokeLinecap="round">
          <path d="M22.5 18.6 C25.5 15.8 27.6 12.8 30 9.4" strokeWidth="1.7" opacity="0.9" />
          <path d="M19.5 31.8 C23.4 28.2 26.4 24.6 29 20.6" strokeWidth="1.9" opacity="0.8" />
          <path d="M16.6 45.2 C21.2 41.2 24.8 37.2 27.6 32.6" strokeWidth="2" opacity="0.7" />
        </g>
        {/* gold garland */}
        <g fill="none" stroke="#f6c453" strokeWidth="1.3" strokeLinecap="round" opacity="0.95">
          <path d="M22.5 19.5 C26.5 22.4 33.5 22.4 37.5 19.2" />
          <path d="M19.5 32.5 C24.5 36.2 35.5 36.2 40.5 32" />
          <path d="M16.5 45.8 C22.5 50 37.5 50 43.5 45.2" />
        </g>
        {/* ornaments with a lit highlight */}
        {([
          [26, 17.5, '#e11d48'], [35, 21.5, '#f6c453'], [30, 27.5, '#38bdf8'],
          [22.5, 31, '#f6c453'], [38, 34.5, '#e11d48'], [27, 39.5, '#f472a0'],
          [35.5, 43, '#38bdf8'], [21.5, 44.5, '#e11d48'], [30.5, 47.5, '#f6c453'],
        ] as const).map(([cx, cy, c], i) => (
          <g key={i}>
            <circle cx={cx} cy={cy} r="2.15" fill={c} />
            <ellipse cx={cx - 0.7} cy={cy - 0.8} rx="0.75" ry="0.5" fill="#ffffff" opacity="0.9" transform={`rotate(-30 ${cx - 0.7} ${cy - 0.8})`} />
          </g>
        ))}
        {/* glowing star */}
        <circle cx="30" cy="6.5" r="7.5" fill="url(#ngwe-tree-glow)" />
        <path d="M30 1.2 L31.7 4.9 L35.7 5.4 L32.7 8 L33.7 12 L30 9.8 L26.3 12 L27.3 8 L24.3 5.4 L28.3 4.9 Z" fill="#fbbf24" stroke="#d97706" strokeWidth="0.6" strokeLinejoin="round" />
        {/* ribboned gift */}
        <g>
          <rect x="45" y="50" width="13.5" height="10.5" rx="1.8" fill="#b91c1c" />
          <rect x="45" y="50" width="13.5" height="4" rx="1.8" fill="#dc2626" />
          <rect x="50.6" y="47.6" width="2.6" height="12.9" fill="#f6c453" />
          <rect x="43.8" y="47.6" width="15.9" height="3.6" rx="1.4" fill="#e11d48" />
          <rect x="50.6" y="47.6" width="2.6" height="3.6" fill="#f59e0b" />
          <path d="M51.9 47.6 C48.5 43.8 44.8 44.6 45.6 46.8 C46.2 48.6 49.4 48.4 51.9 47.6 C54.4 48.4 57.6 48.6 58.2 46.8 C59 44.6 55.3 43.8 51.9 47.6 Z" fill="#f6c453" />
        </g>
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
