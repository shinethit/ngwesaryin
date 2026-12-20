// [v7.7.85] The twelve creative calendar months (user order
// 2026-12-20, after the approved demo: every month genuinely
// different — January scarves and tea, February htamanè, March
// heat and fans, April Thingyan water, May banyan watering, June
// rain and school, July Waso candles, August boat and lotus rain,
// September the Inle boat, October oil lamps and Kathina,
// November Taunggyi balloons with no basket, December red-and-
// white Christmas). Each month is ONE lazy chunk (src/data/
// monthArt/mNN.ts): the watercolour background shading plus the
// luck-creature group vignette, together under 100 KB, imported
// only when that month is on screen so the boot bundle carries
// none of it. The service worker precaches every chunk, so a
// month already installed also paints offline. The pictures are
// embedded WebP text because the push path cannot carry binaries.
//
// The vignette can never cover a word, and no word can ever eat
// the vignette: it sits BEHIND the grid and ENTIRELY inside the
// month's own empty run — never one pixel under a real day — so
// the whole luck-creature group always shows complete while the
// date numbers, amounts, market pills, plan bars and taps stay
// exactly as they were. Only a month with no empty cell at all
// (a 28-day February starting on Sunday, or a full week row)
// falls back to a soft picture behind the veiled last cells.

export interface MonthArt {
  shading: string;
  vignette: string;
}

const LOADERS: Record<number, () => Promise<MonthArt>> = {
  1: () => import('../data/monthArt/m01'),
  2: () => import('../data/monthArt/m02'),
  3: () => import('../data/monthArt/m03'),
  4: () => import('../data/monthArt/m04'),
  5: () => import('../data/monthArt/m05'),
  6: () => import('../data/monthArt/m06'),
  7: () => import('../data/monthArt/m07'),
  8: () => import('../data/monthArt/m08'),
  9: () => import('../data/monthArt/m09'),
  10: () => import('../data/monthArt/m10'),
  11: () => import('../data/monthArt/m11'),
  12: () => import('../data/monthArt/m12'),
};

const cache = new Map<number, MonthArt>();

export const monthArtCached = (month: number): MonthArt | null =>
  cache.get(month) ?? null;

/** Load one month's art chunk (cached; a failure leaves the pale
 *  seasonal fallback ground and never breaks the calendar). */
export async function loadMonthArt(month: number): Promise<MonthArt | null> {
  const hit = cache.get(month);
  if (hit) return hit;
  try {
    const art = await LOADERS[month]();
    cache.set(month, art);
    return art;
  } catch {
    return null;
  }
}

export interface EmptyRuns {
  leading: number;
  trailing: number;
  rows: number;
}

/** The empty runs of a 7-column grid. `real` is one flag per slot
 *  (a day of the shown month); a short final row counts its
 *  missing cells as trailing empty too (the Smart Calendar renders
 *  no trailing blank cells at all). */
export function emptyRuns(real: readonly boolean[]): EmptyRuns {
  const rows = Math.max(1, Math.ceil(real.length / 7));
  let leading = 0;
  while (leading < real.length && !real[leading]) leading += 1;
  let trailing = rows * 7 - real.length;
  for (let i = real.length - 1; i >= 0 && !real[i]; i -= 1) trailing += 1;
  return { leading, trailing, rows };
}

export interface VignettePlacement {
  side: 'trailing' | 'leading';
  /** Width of the picture's box, in grid cells. */
  cells: number;
  rows: number;
  /** True only when the month has no empty cell to sit in. */
  behindCells: boolean;
}

/** Where the luck creatures sit, whole and unclipped (parent
 *  render review 2026-12-20 rejected the first cut: December's
 *  group was stretched 3.4 cells wide over a two-cell empty run,
 *  so the opaque green/pink money cells of the 30th and 31st ate
 *  the cat and only owl heads peeked out at the bottom, and the
 *  six-row months put the group in the last row, below the fold
 *  under the pinned bottom bar).
 *
 *  The rules now, in order:
 *  - The picture's box is EXACTLY its empty run, never wider, so
 *    no real day — veiled, money-tinted, navy or chosen — can
 *    ever paint over any part of the group. A small run means a
 *    smaller complete group, never a bigger decapitated one.
 *  - A six-row month always uses the LEADING blanks at the top
 *    (six rows only happen when the month starts on Friday or
 *    Saturday, so that run is five or six cells — the group is
 *    row-height limited there anyway and loses no size, and it
 *    is on screen the moment the calendar is, instead of hiding
 *    in a sixth row under the bottom bar).
 *  - Otherwise the LARGER run wins, and a tie goes to the top
 *    (December 2026: two blanks each end, so the complete group
 *    stands at the top left, clear of the money cells below).
 *  - No empty cell at all keeps the one soft fallback behind
 *    the veiled last cells.
 *  Height: the box is VIGNETTE_ROW_FRACTION of one nominal row,
 *  centred in that row, so even when another row grows taller
 *  than the creatures' own row (a busy day), the group still
 *  fits inside its row with breathing room and is never clipped
 *  by the calendar box, top or bottom. */
export const VIGNETTE_FALLBACK_CELLS = 3.4;
export const VIGNETTE_ROW_FRACTION = 0.84;
export function vignettePlacement(runs: EmptyRuns): VignettePlacement {
  const { leading, trailing, rows } = runs;
  if (leading === 0 && trailing === 0) {
    return { side: 'trailing', cells: VIGNETTE_FALLBACK_CELLS, rows, behindCells: true };
  }
  if (rows >= 6 && leading > 0) return { side: 'leading', cells: leading, rows, behindCells: false };
  if (leading >= trailing) return { side: 'leading', cells: leading, rows, behindCells: false };
  return { side: 'trailing', cells: trailing, rows, behindCells: false };
}
