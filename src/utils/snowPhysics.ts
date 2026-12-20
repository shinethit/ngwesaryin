// [v7.7.80] Gentle snow that piles on top edges (user orders
// 2026-12-20): snow should rest naturally on the bars and boxes,
// build up a little, then slide and fall — but CALM, never a busy
// screen. Only a few faint flakes fall, they fall BEHIND the
// content (the canvas masks every card and bar out, so flakes are
// seen only in the gaps and margins, never over text), and the
// main effect is a soft snow cap on each top edge.
//
// This module is the pure simulation, kept apart from the canvas
// so landing, piling, the cap limit and the slide-and-fall are
// unit-testable with a seeded random source. A ledge is one top
// edge (a card or a bar); its snow is a row of small columns whose
// heights grow slowly, rise a touch where a flake lands, taper at
// the rounded corners, and shed a small clump when one spot gets
// too heavy. A shed clump slides along the top edge to the nearest
// end and drops in the margin beside the card, so nothing ever
// falls across the words.

export interface SnowLedge {
  /** Left and right ends of the top edge, px. */
  x1: number;
  x2: number;
  /** Y of the top edge itself (snow sits above this line). */
  y: number;
  /** Snow height per column, px. */
  cols: number[];
  /** Per-column limit before that spot sheds, px. */
  caps: number[];
  colW: number;
  /** Seconds until this ledge may shed again. */
  cooldown: number;
  phase: number;
}

export interface ShedEvent {
  /** Where the heavy spot was. */
  x: number;
  y: number;
  /** -1 slides to the left end, +1 to the right end. */
  dir: -1 | 1;
  /** X just past that end, in the margin, where the clump drops. */
  edgeX: number;
}

export interface SnowClump {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  a: number;
  edgeX: number;
  dir: -1 | 1;
  falling: boolean;
  /** Ledge-space anchor: card clumps follow the page scroll. */
  docY: boolean;
}

export const SNOW_COL_W = 6;
/** A card cap never grows past this; a bar cap stays lower. */
export const SNOW_CARD_MAX = 9;
export const SNOW_BAR_MAX = 7;

/**
 * How many flakes fall at once. Deliberately few (user: the whole
 * screen snowing was eye clutter): 18 on a phone, at most 34 on a
 * wide desktop, all faint and all behind the content.
 */
export function flakeCountForWidth(width: number): number {
  if (width < 768) return 18;
  return Math.min(34, Math.round(width / 48));
}

export function createSnowLedge(
  x1: number,
  x2: number,
  y: number,
  max: number = SNOW_CARD_MAX,
  rng: () => number = Math.random,
): SnowLedge {
  const n = Math.max(2, Math.ceil((x2 - x1) / SNOW_COL_W) + 1);
  const phase = rng() * Math.PI * 2;
  const cols: number[] = [];
  const caps: number[] = [];
  for (let i = 0; i < n; i++) {
    // A light dusting is already there when the snow starts (it has
    // been snowing a while), wavy like real settled snow.
    cols.push(2.4 + Math.sin(i * 0.9 + phase) * 0.7 + Math.sin(i * 2.3 + phase * 2) * 0.35);
    caps.push(max * (0.78 + 0.22 * (0.5 + 0.5 * Math.sin(i * 1.7 + phase))));
  }
  return { x1, x2, y, cols, caps, colW: SNOW_COL_W, cooldown: 6 + rng() * 10, phase };
}

/** Snow thins toward the rounded corners instead of ending square. */
export function edgeTaper(ledge: SnowLedge, x: number): number {
  const d = Math.min(x - ledge.x1, ledge.x2 - x);
  if (d >= 16) return 1;
  if (d <= 0) return 0.15;
  const t = d / 16;
  return 0.15 + 0.85 * (t * t * (3 - 2 * t));
}

function colIndex(ledge: SnowLedge, x: number): number {
  const i = Math.round((x - ledge.x1) / ledge.colW);
  return Math.max(0, Math.min(ledge.cols.length - 1, i));
}

/** Visible snow height at x (column height, corner taper applied). */
export function pileHeightAt(ledge: SnowLedge, x: number): number {
  if (x < ledge.x1 || x > ledge.x2) return 0;
  return ledge.cols[colIndex(ledge, x)] * edgeTaper(ledge, x);
}

/** One flake settles here: a small soft bump, never a spike. */
export function landFlake(ledge: SnowLedge, x: number, amount = 0.55): void {
  const i = colIndex(ledge, x);
  const add = (j: number, f: number) => {
    if (j < 0 || j >= ledge.cols.length) return;
    ledge.cols[j] = Math.min(ledge.caps[j] + 0.6, ledge.cols[j] + amount * f);
  };
  add(i, 1);
  add(i - 1, 0.45);
  add(i + 1, 0.45);
  add(i - 2, 0.15);
  add(i + 2, 0.15);
}

/**
 * Did a flake falling from prevY to newY at x reach this ledge's
 * snow surface? Only the surface counts, so a flake already below
 * the edge (behind the card) never lands on it from inside.
 */
export function crossesLedge(ledge: SnowLedge, x: number, prevY: number, newY: number): boolean {
  if (x < ledge.x1 + 3 || x > ledge.x2 - 3) return false;
  const surface = ledge.y - pileHeightAt(ledge, x);
  return prevY <= surface && newY >= surface;
}

/**
 * Slow ambient build-up plus settling. Returns a shed event when
 * one spot has grown past its limit and the ledge is off cooldown:
 * that small segment slumps to a third of its height and the lost
 * snow becomes a clump sliding to the nearest end.
 */
export function growLedge(
  ledge: SnowLedge,
  dt: number,
  rng: () => number = Math.random,
): ShedEvent | null {
  ledge.cooldown = Math.max(0, ledge.cooldown - dt);
  for (let i = 0; i < ledge.cols.length; i++) {
    const f = 0.7 + 0.6 * (0.5 + 0.5 * Math.sin(i * 1.3 + ledge.phase));
    ledge.cols[i] = Math.min(ledge.caps[i] + 0.6, ledge.cols[i] + 0.06 * f * dt);
  }
  if (ledge.cooldown > 0) return null;
  let heavy = -1;
  for (let i = 2; i < ledge.cols.length - 2; i++) {
    if (ledge.cols[i] >= ledge.caps[i]) {
      heavy = i;
      break;
    }
  }
  if (heavy < 0) return null;
  for (let j = heavy - 2; j <= heavy + 2; j++) {
    if (j >= 0 && j < ledge.cols.length) {
      ledge.cols[j] = Math.max(1.6, ledge.cols[j] * (j === heavy ? 0.32 : 0.55));
    }
  }
  ledge.cooldown = 9 + rng() * 12;
  const x = ledge.x1 + heavy * ledge.colW;
  const dir: -1 | 1 = x < (ledge.x1 + ledge.x2) / 2 ? -1 : 1;
  return { x, y: ledge.y, dir, edgeX: dir < 0 ? ledge.x1 - 4 : ledge.x2 + 4 };
}

/** The few soft particles one shed segment becomes. */
export function clumpsForShed(
  event: ShedEvent,
  docY: boolean,
  rng: () => number = Math.random,
): SnowClump[] {
  return Array.from({ length: 7 }, () => ({
    x: event.x + (rng() - 0.5) * 18,
    y: event.y - 2 - rng() * 3,
    vx: event.dir * (46 + rng() * 40),
    vy: 0,
    r: 1.6 + rng() * 2.2,
    a: 0.85,
    edgeX: event.edgeX + (rng() - 0.5) * 5,
    dir: event.dir,
    falling: false,
    docY,
  }));
}

/**
 * A clump first slides along the top edge; only once it is past the
 * end does gravity take it, down the margin beside the card.
 */
export function stepClump(clump: SnowClump, dt: number): void {
  if (!clump.falling) {
    clump.x += clump.vx * dt;
    if ((clump.dir < 0 && clump.x <= clump.edgeX) || (clump.dir > 0 && clump.x >= clump.edgeX)) {
      clump.falling = true;
      clump.vx *= 0.18;
      clump.vy = 24;
    }
    return;
  }
  clump.vy = Math.min(340, clump.vy + 320 * dt);
  clump.x += clump.vx * dt;
  clump.y += clump.vy * dt;
  clump.a = Math.max(0, clump.a - dt * 0.55);
}
