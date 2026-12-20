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
// [v7.7.86] Placement lives in MonthThemeCell now: the group
// stands large and in front in the card's bottom row beside the
// legend, as demo3 presents it — the empty-cell placement of
// v7.7.85 made December an 89x34px stamp, so it is gone.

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
