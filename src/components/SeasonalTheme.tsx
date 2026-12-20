import React, { useEffect, useRef, useState } from 'react';
import { usePreferences } from '../context/PreferencesContext';
import { isSeasonalThemeOn, shouldShowSnow } from '../utils/seasonalTheme';
import {
  SNOW_BAR_MAX,
  clumpsForShed,
  createSnowLedge,
  crossesLedge,
  flakeCountForWidth,
  growLedge,
  landFlake,
  pileHeightAt,
  stepClump,
  type SnowClump,
  type SnowLedge,
} from '../utils/snowPhysics';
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
 * Calm snow (user refinements 2026-12-20, three in a row): only a
 * few faint flakes, they fall BEHIND the content, and the real
 * effect is a soft snow cap resting on the top edge of each card
 * and bar, building slowly until a heavy spot slides to the end
 * and drops in the margin. Nothing falls over text.
 *
 * "Behind" is done by masking, not by restacking the app: the
 * canvas stays where it always was (z-30, under the header, the
 * bottom bar and every modal), the flakes are drawn, and then
 * every card, bar and rail rectangle is erased from the canvas
 * before the caps are drawn on the top edges alone. A flake can
 * therefore only ever be seen in a gap or a margin, exactly as if
 * it were behind the cards, and no stacking context in the app
 * moves. The top header sits at the very top of the screen, so
 * its cap would be off-screen; flakes emerge from behind it and
 * the bottom bar and the cards carry the snow.
 *
 * Performance: 18 flakes on a phone (34 at most on a desktop),
 * device pixel ratio capped, the loop stops while the tab is
 * hidden, edges are measured on resize, on scroll settle and
 * every few seconds (never per frame), and card edges are kept
 * in document coordinates so a cap rides its card while the page
 * scrolls. Pointer-events none throughout.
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
    type Flake = { x: number; y: number; r: number; v: number; sway: number; phase: number; a: number };
    let flakes: Flake[] = [];
    let clumps: SnowClump[] = [];
    // One tracked top edge. Cards keep document Y (they scroll with
    // the page); bars keep viewport Y (they are pinned).
    type Tracked = {
      ledge: SnowLedge | null;
      doc: boolean;
      x: number; y: number; w: number; h: number; radius: number;
    };
    let tracked = new Map<Element, Tracked>();

    const measure = () => {
      const sy = window.scrollY;
      const next = new Map<Element, Tracked>();
      const keep = (el: Element, doc: boolean, withLedge: boolean, bar: boolean) => {
        const b = el.getBoundingClientRect();
        if (b.width < 40 || b.height < 20) return;
        const y = doc ? b.top + sy : b.top;
        const old = tracked.get(el);
        let ledge = old?.ledge ?? null;
        if (withLedge) {
          if (!ledge || Math.abs((ledge.x2 - ledge.x1) - b.width) > 14) {
            ledge = createSnowLedge(b.left + 3, b.right - 3, y + 1.5, bar ? SNOW_BAR_MAX : undefined);
          } else {
            ledge.x1 = b.left + 3;
            ledge.x2 = b.right - 3;
            ledge.y = y + 1.5;
          }
        }
        next.set(el, {
          ledge: withLedge ? ledge : null, doc,
          x: b.left, y, w: b.width, h: b.height, radius: bar ? 24 : 18,
        });
      };
      // Masked, no cap: the header (its top is the screen top) and
      // the desktop navigation rail.
      document.querySelectorAll('header.bar-pin-top, aside.sticky').forEach((el) => keep(el, false, false, true));
      // The pinned bars carry snow: the phone pill, and the desktop
      // footer when it is the fixed bottom bar.
      document.querySelectorAll('.bar-pin-bottom').forEach((el) => {
        if (getComputedStyle(el).visibility !== 'hidden') keep(el, false, true, true);
      });
      document.querySelectorAll('[data-bottom-bar]').forEach((el) => {
        if (getComputedStyle(el).position === 'fixed') keep(el, false, true, true);
      });
      // Outermost cards only — a cap on every nested box would be
      // exactly the clutter the user asked to remove.
      const cards = [...document.querySelectorAll('main [class*="rounded-2xl"], main [class*="rounded-3xl"]')]
        .filter((el) => {
          const b = el.getBoundingClientRect();
          return b.width >= 150 && b.height >= 56 && b.bottom > -300 && b.top < window.innerHeight + 500;
        });
      cards
        .filter((el) => !cards.some((other) => other !== el && other.contains(el)))
        .slice(0, 26)
        .forEach((el) => keep(el, true, true, false));
      tracked = next;
    };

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
      measure();
    };

    const drawCap = (ledge: SnowLedge, viewY: number) => {
      if (viewY < -14 || viewY > h + 14) return;
      const pts: [number, number][] = [];
      for (let i = 0; i < ledge.cols.length; i++) {
        const x = Math.min(ledge.x2, ledge.x1 + i * ledge.colW);
        pts.push([x, viewY - pileHeightAt(ledge, x)]);
      }
      const grad = ctx.createLinearGradient(0, viewY - 10, 0, viewY + 2);
      grad.addColorStop(0, dark ? '#ffffff' : '#ffffff');
      grad.addColorStop(0.55, dark ? '#e6f0fd' : '#eef6ff');
      grad.addColorStop(1, dark ? '#b9d2ee' : '#c3d9f0');
      ctx.beginPath();
      ctx.moveTo(ledge.x1, viewY + 1.5);
      ctx.lineTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length - 1; i++) {
        const mx = (pts[i][0] + pts[i + 1][0]) / 2;
        const my = (pts[i][1] + pts[i + 1][1]) / 2;
        ctx.quadraticCurveTo(pts[i][0], pts[i][1], mx, my);
      }
      ctx.lineTo(ledge.x2, viewY + 1.5);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.strokeStyle = dark ? 'rgba(180,205,240,0.55)' : 'rgba(96,138,182,0.55)';
      ctx.lineWidth = 1;
      ctx.stroke();
      // A few quiet sparkles on the settled snow.
      ctx.fillStyle = 'rgba(255,255,255,0.95)';
      for (let i = 4; i < pts.length - 3; i += 9) {
        ctx.beginPath();
        ctx.arc(pts[i][0], pts[i][1] + 1.6, 1.05, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    let last = performance.now();
    const tick = (now: number) => {
      if (!running) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const sy = window.scrollY;
      ctx.clearRect(0, 0, w, h);
      const edges = [...tracked.values()];

      // The few faint flakes, behind everything (masked below).
      for (const f of flakes) {
        const prevY = f.y;
        f.y += f.v * dt;
        f.phase += dt * 0.6;
        const x = f.x + Math.sin(f.phase) * f.sway * 0.4;
        let landed = false;
        for (const e of edges) {
          if (!e.ledge) continue;
          const off = e.doc ? sy : 0;
          if (crossesLedge(e.ledge, x, prevY + off, f.y + off)) {
            // Most flakes settle; a few are carried past by the
            // air, so lower cards get their share too.
            if (Math.random() < 0.68) {
              landFlake(e.ledge, x);
              landed = true;
            }
            break;
          }
        }
        if (landed || f.y > h + 10) {
          f.y = -10;
          f.x = Math.random() * w;
          continue;
        }
        const colour = dark ? `rgba(255,255,255,${f.a})` : `rgba(96,138,182,${f.a})`;
        ctx.fillStyle = colour;
        ctx.beginPath();
        ctx.arc(x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Erase every card, bar and rail: flakes remain only in the
      // gaps and margins, never over a word.
      ctx.save();
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = '#000';
      for (const e of edges) {
        const y = e.doc ? e.y - sy : e.y;
        if (y > h || y + e.h < 0) continue;
        ctx.beginPath();
        if (typeof ctx.roundRect === 'function') ctx.roundRect(e.x, y, e.w, e.h, e.radius);
        else ctx.rect(e.x, y, e.w, e.h);
        ctx.fill();
      }
      ctx.restore();

      // Caps on the top edges alone, and the occasional clump
      // sliding to the end and dropping in the margin.
      for (const e of edges) {
        if (!e.ledge) continue;
        const shed = growLedge(e.ledge, dt);
        if (shed && clumps.length < 60) clumps.push(...clumpsForShed(shed, e.doc));
        drawCap(e.ledge, e.doc ? e.ledge.y - sy : e.ledge.y);
      }
      clumps = clumps.filter((c) => {
        stepClump(c, dt);
        const y = c.docY ? c.y - sy : c.y;
        if (c.a <= 0 || y > h + 16) return false;
        ctx.fillStyle = dark ? `rgba(240,248,255,${c.a})` : `rgba(150,185,225,${c.a})`;
        ctx.beginPath();
        ctx.arc(c.x, y, c.r, 0, Math.PI * 2);
        ctx.fill();
        return true;
      });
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
    let settle = 0;
    const onScroll = () => {
      window.clearTimeout(settle);
      settle = window.setTimeout(measure, 200);
    };
    resize();
    start();
    // Content arrives and tabs change under us; a slow re-measure
    // catches new cards without ever touching layout per frame.
    const again = window.setInterval(measure, 2500);
    const first = window.setTimeout(measure, 500);
    window.addEventListener('resize', resize);
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      stop();
      window.clearInterval(again);
      window.clearTimeout(first);
      window.clearTimeout(settle);
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', onScroll);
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
