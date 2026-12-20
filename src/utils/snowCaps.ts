// [v7.7.81] Snow caps that cannot jitter (user phone report
// 2026-12-20 12:59, iOS: the snow on the cards trembled while
// scrolling). Root cause of v7.7.80: the caps were painted on a
// fixed canvas inside requestAnimationFrame, positioned from
// the scroll position plus document coordinates. On iOS the compositor
// scrolls the DOM on its own thread, ahead of JavaScript, so the
// canvas always repainted a frame or more behind the cards — the
// caps visibly lagged and trembled, and the destination-out mask
// that hid flakes over the cards lagged the same way. No tuning of
// that architecture can fix it; the numbers JavaScript sees are
// already stale while the finger moves.
//
// The fix is structural: each cap is a static SVG element attached
// INSIDE its card (or pinned bar), so the compositor moves cap and
// card as one layer. There is no scroll listener, no scrollY and
// no rectangle maths in any animation frame, and the caps do not
// animate at all — the v7.7.80 growing / sliding / shedding is
// dropped honestly, because a cap that never moves relative to its
// card is the whole point. The canvas keeps only a few faint
// falling flakes and now sits truly behind the app shell (see the
// ngwe-snow-on rules in index.css), so flakes are seen only in the
// gaps with no mask to lag.
//
// This module is the pure cap drawing plus the attach / scan /
// remove helpers, kept apart from React so the shape and the
// bookkeeping are unit-testable.

/** Only a few flakes: 18 on a phone, 34 at most anywhere. */
export function flakeCountForWidth(width: number): number {
  if (width < 768) return 18;
  return Math.min(34, Math.round(width / 48));
}

export const SNOW_CAP_ATTR = 'data-snow-cap';
export const SNOW_HOST_ATTR = 'data-snow-cap-host';
/** Cap height on a card, and the lower cap on a pinned bar. */
export const SNOW_CARD_CAP_H = 10;
export const SNOW_BAR_CAP_H = 7;

/** Small deterministic random source, so a card keeps its own cap. */
export function snowRng(seed: number): () => number {
  let s = (seed * 2654435761) >>> 0 || 1;
  return () => {
    s = (s * 1103515245 + 12345) >>> 0;
    return s / 4294967296;
  };
}

/**
 * The snow profile across one top edge: [x, height] points, low at
 * the rounded corners, gentle scallops between, never taller than
 * the cap height. Widths are real pixels measured once when the cap
 * is attached (never in an animation frame), so a wide desktop card
 * gets more scallops, not bigger ones.
 */
export function snowCapPoints(seed: number, width: number, capH: number): [number, number][] {
  const rng = snowRng(seed);
  const inset = 5;
  const span = Math.max(40, width - inset * 2);
  const n = Math.max(6, Math.round(span / 16));
  const pts: [number, number][] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const x = inset + span * t;
    // Taper into the rounded corners at both ends.
    const edge = Math.min(1, Math.min(t, 1 - t) * n / 2.2);
    // Alternating mounds and dips, so it reads as settled snow and
    // not as a flat lens (first harness render was too smooth).
    const bump = i % 2 === 1 ? 0.78 + rng() * 0.22 : 0.42 + rng() * 0.16;
    const h = Math.max(1.4, capH * bump * (0.22 + 0.78 * edge));
    pts.push([Math.round(x * 10) / 10, Math.round(Math.min(capH, h) * 10) / 10]);
  }
  return pts;
}

/** Smooth closed path for one cap; the flat side rests on the edge. */
export function snowCapPath(seed: number, width: number, capH: number): string {
  const pts = snowCapPoints(seed, width, capH);
  const base = capH + 2;
  const xy = pts.map(([x, h]) => [x, base - h] as [number, number]);
  let d = `M${xy[0][0]} ${base} L${xy[0][0]} ${xy[0][1]}`;
  for (let i = 1; i < xy.length - 1; i++) {
    const mx = Math.round(((xy[i][0] + xy[i + 1][0]) / 2) * 10) / 10;
    const my = Math.round(((xy[i][1] + xy[i + 1][1]) / 2) * 10) / 10;
    d += ` Q${xy[i][0]} ${xy[i][1]} ${mx} ${my}`;
  }
  const last = xy[xy.length - 1];
  d += ` L${last[0]} ${last[1]} L${last[0]} ${base} Z`;
  return d;
}

/** One static cap as inline SVG: soft shadow, gradient, sparkles. */
export function snowCapSvg(seed: number, width: number, capH: number, dark: boolean): string {
  const h = capH + 4;
  const d = snowCapPath(seed, width, capH);
  const gid = `ngwe-snow-${seed}`;
  const rng = snowRng(seed + 977);
  const pts = snowCapPoints(seed, width, capH);
  let sparkles = '';
  for (let i = 1; i < pts.length - 1; i += 2) {
    if (rng() < 0.35) continue;
    const [x, ph] = pts[i];
    sparkles += `<circle cx="${x}" cy="${Math.round((capH + 2 - ph + 1.8) * 10) / 10}" r="1.05" fill="rgba(255,255,255,0.95)"/>`;
  }
  return (
    `<svg width="100%" height="${h}" viewBox="0 0 ${Math.round(width)} ${h}" preserveAspectRatio="none" aria-hidden="true" style="display:block">` +
    `<defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1">` +
    `<stop offset="0" stop-color="#ffffff"/><stop offset="0.55" stop-color="${dark ? '#e6f0fd' : '#eef6ff'}"/>` +
    `<stop offset="1" stop-color="${dark ? '#b9d2ee' : '#c3d9f0'}"/></linearGradient></defs>` +
    `<path d="${d}" transform="translate(0 1.6)" fill="rgba(96,138,182,0.30)"/>` +
    `<path d="${d}" fill="url(#${gid})" stroke="${dark ? 'rgba(180,205,240,0.6)' : 'rgba(96,138,182,0.55)'}" stroke-width="1" vector-effect="non-scaling-stroke"/>` +
    sparkles +
    `</svg>`
  );
}

export interface SnowHost {
  el: HTMLElement;
  bar: boolean;
  width: number;
}

/**
 * Every top edge that carries snow right now: the pinned bottom
 * bars, and the outermost cards in main (a cap on every nested box
 * would be the clutter the user asked to remove). Rectangles are
 * read here, in a debounced scan when content changes — never on
 * scroll and never in an animation frame.
 */
export function snowHosts(doc: Document): SnowHost[] {
  const hosts: SnowHost[] = [];
  const seen = new Set<Element>();
  const add = (el: Element, bar: boolean) => {
    if (seen.has(el)) return;
    const b = el.getBoundingClientRect();
    if (b.width < 40 || b.height < 20) return;
    seen.add(el);
    hosts.push({ el: el as HTMLElement, bar, width: b.width });
  };
  doc.querySelectorAll('.bar-pin-bottom').forEach((el) => {
    if (getComputedStyle(el).visibility !== 'hidden') add(el, true);
  });
  doc.querySelectorAll('[data-bottom-bar]').forEach((el) => {
    if (getComputedStyle(el).position === 'fixed') add(el, true);
  });
  const cards = [...doc.querySelectorAll('main [class*="rounded-2xl"], main [class*="rounded-3xl"]')]
    .filter((el) => {
      const b = el.getBoundingClientRect();
      return b.width >= 150 && b.height >= 56;
    });
  cards
    .filter((el) => !cards.some((other) => other !== el && other.contains(el)))
    .forEach((el) => add(el, false));
  return hosts;
}

let capCounter = 0;

/**
 * Attach one static cap inside a host, once. The cap is absolutely
 * positioned and pointer-events none, so layout, taps and every
 * control stay exactly as they were. A host that clips its overflow
 * gets the cap just inside its top edge; every other host carries
 * the cap resting on the edge itself. Only a static host is made
 * relative, and that is remembered so cleanup can put it back.
 */
export function attachSnowCap(host: SnowHost, dark: boolean): HTMLElement | null {
  const { el, bar, width } = host;
  if (el.querySelector(`:scope > [${SNOW_CAP_ATTR}]`)) return null;
  const style = getComputedStyle(el);
  if (style.position === 'static') {
    el.style.position = 'relative';
    el.setAttribute('data-snow-positioned', 'true');
  }
  const clipped = style.overflowX !== 'visible' || style.overflowY !== 'visible';
  // Inside a clipped card the cap stays lower, clear of the words.
  const capH = bar || clipped ? SNOW_BAR_CAP_H : SNOW_CARD_CAP_H;
  const seed = ++capCounter * 131 + Math.round(width);
  const cap = el.ownerDocument.createElement('div');
  cap.setAttribute(SNOW_CAP_ATTR, bar ? 'bar' : 'card');
  cap.setAttribute('aria-hidden', 'true');
  cap.style.cssText =
    `position:absolute;left:0;right:0;top:${clipped ? 0 : -(capH - 1)}px;` +
    `height:${capH + 4}px;pointer-events:none;z-index:4;`;
  cap.innerHTML = snowCapSvg(seed, width, capH, dark);
  el.setAttribute(SNOW_HOST_ATTR, 'true');
  el.appendChild(cap);
  return cap;
}

/**
 * One scan: attach caps to hosts that have none, and take caps off
 * hosts that no longer qualify (a card that shrank, nested or left
 * the view). Existing caps are never touched, so nothing moves.
 */
export function syncSnowCaps(doc: Document, dark: boolean): number {
  const hosts = snowHosts(doc);
  const keep = new Set<Element>(hosts.map((h) => h.el));
  doc.querySelectorAll(`[${SNOW_HOST_ATTR}]`).forEach((el) => {
    if (!keep.has(el)) removeSnowCap(el as HTMLElement);
  });
  hosts.forEach((h) => attachSnowCap(h, dark));
  return hosts.length;
}

export function removeSnowCap(el: HTMLElement): void {
  el.querySelectorAll(`:scope > [${SNOW_CAP_ATTR}]`).forEach((c) => c.remove());
  el.removeAttribute(SNOW_HOST_ATTR);
  if (el.getAttribute('data-snow-positioned')) {
    el.style.position = '';
    el.removeAttribute('data-snow-positioned');
  }
}

/** Cleanup / snow off: every cap goes, the app is exactly itself. */
export function removeAllSnowCaps(doc: Document): void {
  doc.querySelectorAll(`[${SNOW_HOST_ATTR}]`).forEach((el) => removeSnowCap(el as HTMLElement));
  doc.querySelectorAll(`[${SNOW_CAP_ATTR}]`).forEach((c) => c.remove());
}
