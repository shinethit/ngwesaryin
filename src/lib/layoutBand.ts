// [v7.7.3] Big-screen column layout — band system (pure logic).
//
// Three bands, combined with PR#17 (Royal Violet & Flow UX), which
// shipped a 240px DesktopNavRail at >=768px and hid the bottom pill
// there. The layout right rail therefore starts at >=1024px: at
// 768px a 240px left rail + 300px right rail would crush the centre
// to ~160px. Bands:
//   phone   < 768px   unchanged single column, bottom pill, drawer
//   tablet  768–1023  PR 240px left rail + centre, pill hidden (PR)
//   desktop >= 1024   PR 240px left rail + centre + 320px right
//                     rail, add action in header + left rail
// No container cap [v7.7.4]: desktop fills the screen; gap 20px. These constants are the
// single source the shell classes and the gate tests both read; the
// Tailwind classes in App.tsx/DesktopNavRail.tsx/Navbar.tsx must
// match them (md = 768, lg = 1024 are Tailwind's breakpoints).

export const TABLET_MIN_PX = 768;
export const DESKTOP_MIN_PX = 1024;
export const CONTAINER_MAX_PX = 0; // [v7.7.4] no cap: desktop fills the screen width (user order 2026-12-14)
export const LEFT_RAIL_PX = 240; // PR DesktopNavRail w-60
export const RIGHT_RAIL_TABLET_PX = 0; // no right rail on tablet (see above)
export const RIGHT_RAIL_DESKTOP_PX = 320;
// [v7.7.12] Side columns grow on wide screens (user 2026-12-15:
// rails too narrow, calendar cells tiny at 1920px). Left rail
// 240 -> 280 (>=1440px) -> 300 (>=1600px); right rail 320 (lg)
// -> 380 (xl) -> 420 (>=1440px) -> 460 (>=1600px) -> 480
// (>=1920px). Shell classes in App.tsx/DesktopNavRail.tsx match.
export function leftRailPxForWidth(widthPx: number): number {
  if (widthPx >= 1600) return 300;
  if (widthPx >= 1440) return 280;
  return LEFT_RAIL_PX;
}
export function rightRailPxForWidth(widthPx: number): number {
  if (widthPx >= 1920) return 480;
  if (widthPx >= 1600) return 460;
  if (widthPx >= 1440) return 420;
  if (widthPx >= 1280) return 380;
  return RIGHT_RAIL_DESKTOP_PX;
}
export const COLUMN_GAP_PX = 20;
/** Header height at sm+ (73px, v7.6.97 spacer) + 20px breathing room. */
export const RAIL_STICKY_TOP_PX = 93;
/** Fixed md+ bottom bar height (App.tsx footer); shell padding and
 *  both rail heights subtract exactly this, plus safe-area inset. */
export const DESKTOP_BOTTOM_BAR_PX = 40;
/** Readable centre cap for form/settings-style views (spec Q7). */
export const SETTINGS_CENTRE_MAX_PX = 720;

export type LayoutBand = 'phone' | 'tablet' | 'desktop';

export function bandForWidth(widthPx: number): LayoutBand {
  if (widthPx >= DESKTOP_MIN_PX) return 'desktop';
  if (widthPx >= TABLET_MIN_PX) return 'tablet';
  return 'phone';
}

/**
 * Centre column width for a viewport width, after container cap,
 * left rail, page padding and (desktop) right rail/gap. App main
 * is px-4 (16px/side) below sm, sm:px-6 (24px/side) at 640-1023px
 * and lg:px-8 (32px/side) at >=1024px. Combined figures: 480px at
 * 768px, 380px at 1024px (so 2-up card grids wait for xl, centre
 * 636px at 1280px), 796px at 1440px. A classic scrollbar narrows
 * the live centre by a further ~15px; these are no-scrollbar
 * figures.
 */
export function centreWidthForViewport(widthPx: number): number {
  const band = bandForWidth(widthPx);
  const container = widthPx; // full width, no container cap [v7.7.4]
  const padding = widthPx >= DESKTOP_MIN_PX ? 64 : widthPx >= 640 ? 48 : 32;
  if (band === 'phone') return container - padding;
  if (band === 'tablet') return container - LEFT_RAIL_PX - padding;
  return (
    container -
    leftRailPxForWidth(widthPx) -
    padding -
    rightRailPxForWidth(widthPx) -
    COLUMN_GAP_PX
  );
}

/** Tabs whose centre column is capped readable (~720px, spec §3).
 *  Empty since the bars/width audit: the four former tabs are all
 *  designed wide inside (education max-w-6xl + xl 3-col cards,
 *  plans max-w-5xl + md 3-col, feedback xl 12-col split, data
 *  backup card grid), and the rails already bound the centre
 *  (741px at 1600, 1041px at 1920) — the 720px cap only ever
 *  wasted the extra width on wide screens. The mechanism stays
 *  for a future genuinely narrow form view. */
export const CAPPED_CENTRE_TABS: ReadonlySet<string> = new Set([]);

export function centreCapForTab(tab: string): number | null {
  return CAPPED_CENTRE_TABS.has(tab) ? SETTINGS_CENTRE_MAX_PX : null;
}

/**
 * Right-rail contents per view (spec §3). `slot:<name>` entries are
 * cards MOVED from the centre stack via the single-slot MovableCard
 * (never duplicate-mounted) and <name> is the ACTUAL SlotTarget /
 * MovableCard slot name in RightRail/Dashboard/AnalyticsView
 * [v7.7.3 repair D9: the first build's names did not match the
 * rendered slots]; the rest are stateless summary cards rendered
 * by RightRail from App data. The reports rail carries period +
 * health + month summary: the budget card lives in the budget
 * subtab, so a budget slot on reports would sit permanently empty
 * (spec §3 period+health+budget is realised across the two
 * subtabs, never as an empty column).
 */
export const RIGHT_RAIL_MAP: Record<string, readonly string[]> = {
  dashboard: ['slot:rail-calendar'], // [v7.7.4] calendar own column; budget below Hero, health centre
  transactions: ['slot:rail-calendar'], // [v7.7.4] calendar own column
  analytics: ['slot:analytics-period', 'month-summary'],
  budgets: ['slot:analytics-period', 'month-summary'],
  budget: ['slot:analytics-budget', 'month-summary'],
  reports: ['slot:analytics-period', 'month-summary'],
  compare: ['compare-context'],
  debts: ['debts-summary'],
  wallets: ['wallets-summary'],
  categories: ['categories-summary'],
  shops: ['shops-context'],
  vehicles: ['vehicles-summary'],
  education: ['account-summary'],
  data_management: ['account-summary'],
  plans: ['account-summary'],
  feedback: ['account-summary'],
};

export function rightRailCardsForTab(tab: string): readonly string[] {
  return RIGHT_RAIL_MAP[tab] ?? ['account-summary'];
}

/**
 * Normalise Windows backslash separators before any path comparison
 * (standing Windows rule: a Linux-only check cannot catch backslash
 * paths; gate tests feed backslash input through this predicate).
 */
export function normalizePathSeparators(p: string): string {
  return p.replace(/\\/g, '/');
}

export function pathEndsWith(p: string, suffix: string): boolean {
  return normalizePathSeparators(p).endsWith(
    normalizePathSeparators(suffix),
  );
}
