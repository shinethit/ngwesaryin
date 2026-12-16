// [phase12] Regression & contract guards for the Jade Reserve design system,
// fixed FortuneLogo SVG gradient interpolation, dark obsidian-jade calibration,
// and the cohesive Duotone SVG icon suite across shell and feature screens.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';

const read = (rel: string) =>
  readFileSync(new URL(rel, import.meta.url), 'utf8').replace(/\r\n/g, '\n');

const TOKENS_CSS = read('../../styles/tokens.css');
const FORTUNE_LOGO = read('../../components/FortuneLogo.tsx');
const JADE_ICONS = read('../../components/icons/JadeReserveIcons.tsx');
const DASHBOARD = read('../../components/Dashboard.tsx');
const NAV_RAIL = read('../../components/DesktopNavRail.tsx');
const SIDEBAR = read('../../components/Sidebar.tsx');
const NAVBAR = read('../../components/Navbar.tsx');
const APP_TSX = read('../../App.tsx');
const CLAY = read('../../components/ClayIllustrations.tsx');
const HEALTH_CARD = read('../../components/FinancialHealthCard.tsx');
const HEALTH_MODAL = read('../../components/FinancialHealthModal.tsx');
const CALENDAR_CARD = read('../../components/SmartCalendarCard.tsx');
const BADGES_VIEW = read('../../components/BadgesView.tsx');
const ANALYTICS_VIEW = read('../../components/AnalyticsView.tsx');
const WALLETS_VIEW = read('../../components/WalletsView.tsx');
const WALLET_MODAL = read('../../components/WalletModal.tsx');
const CATEGORY_ICON = read('../../components/CategoryIcon.tsx');
const TXNS_VIEW = read('../../components/TransactionsView.tsx');
const DEBTS_VIEW = read('../../components/DebtsView.tsx');
const SW_JS = read('../../../public/sw.js');

describe('Jade Reserve tokens & SVG repair (phase12)', () => {
  it('FortuneLogo interpolates all SVG gradient references using React useId', () => {
    expect(FORTUNE_LOGO).toContain('const uid = useId().replace(/:/g, \'\');');
    expect(FORTUNE_LOGO).not.toContain('fill="url(#${uid}');
    expect(FORTUNE_LOGO).not.toContain('stroke="url(#${uid}');
    expect(FORTUNE_LOGO).toContain('fill={`url(#${uid}-goldGradient)`}');
    expect(FORTUNE_LOGO).toContain('fill={`url(#${uid}-ingotBaseGrad)`}');
    expect(FORTUNE_LOGO).toContain('fill={`url(#${uid}-pixiuBgGrad)`}');
  });

  it('JadeReserveIcons exports the full cohesive Duotone SVG suite with safe IDs', () => {
    for (const symbol of [
      'export const JadeNavIcon',
      'export const JadeWalletIcon',
      'export const JadeHealthIcon',
      'export const JadeBadgeEmblem',
      'export const JadeCalendarEmblem',
      'export const JadeStreakFlame',
      'export const JadeTrophyEmblem',
      'export const JadeQuickBolt',
      'export const JadeEmptyStateArt',
    ]) {
      expect(JADE_ICONS).toContain(symbol);
    }
    expect(JADE_ICONS).not.toMatch(/[📅🏆📭⚠️🤝🌟✨⚡📊🚫🔒🚗💰🪙🦁]/u);
  });

  it('tokens.css establishes Royal Violet & Gold light/dark tokens and removes navy calendar mismatch', () => {
    expect(TOKENS_CSS).toContain('--ngwe-canvas: #f8f7fc;');
    expect(TOKENS_CSS).toContain('--ngwe-surface-muted: #f3eef9;');
    expect(TOKENS_CSS).toContain('--ngwe-hero-from: #230039;');
    expect(TOKENS_CSS).toContain('--ngwe-hero-to: #530081;');
    expect(TOKENS_CSS).toContain('--ngwe-accent: #8806ce;');
    expect(TOKENS_CSS).toContain('--ngwe-canvas: #0d0914;');
    expect(TOKENS_CSS).toContain('--ngwe-surface: #161022;');
    expect(TOKENS_CSS).toContain('background-color: #21143a !important;');
    expect(TOKENS_CSS).toContain('.text-violet-950');
    expect(TOKENS_CSS).toContain('.hover\\:bg-\\[\\#F8F7FC\\]:hover');
    expect(TOKENS_CSS).toContain('.from-amber-50\\/75');
    expect(TOKENS_CSS).not.toContain('#161d2f');
    expect(TOKENS_CSS).toContain('.jade-icon-interactive:hover svg');
  });
});

describe('Royal Violet & Gold shell, Dashboard & views integration (phase12/v7.7)', () => {
  it('Dashboard uses Royal Violet & Gold Hero, 1-primary Quick Access, and vector emblems', () => {
    expect(DASHBOARD).toContain('from-[#230039] via-[#3A005D] to-[#530081]');
    expect(DASHBOARD).toContain('<JadeHealthIcon');
    expect(DASHBOARD).toContain('<JadeQuickBolt');
    expect(DASHBOARD).toContain('<JadeStreakFlame');
    expect(DASHBOARD).toContain('<JadeTrophyEmblem');
    expect(DASHBOARD).toContain('<JadeWalletIcon');
    expect(DASHBOARD).not.toContain('📭');
    expect(DASHBOARD).not.toContain('>💰<');
  });

  it('DesktopNavRail, Sidebar, Navbar, App bottom bar, and FloatingAddButton harmonize icons', () => {
    expect(NAV_RAIL).toContain('<JadeNavIcon');
    expect(NAV_RAIL).toContain('from-[#230039] to-[#530081]');
    expect(NAV_RAIL).not.toContain('🚗');
    expect(NAV_RAIL).not.toContain('text-indigo-600');

    expect(SIDEBAR).toContain('<JadeNavIcon');
    expect(SIDEBAR).toContain('from-[#3A005D] to-[#6D00A8]');
    expect(SIDEBAR).not.toContain('✨');
    expect(SIDEBAR).not.toContain('🌐');
    expect(SIDEBAR).not.toContain('text-indigo-600');

    expect(NAVBAR).not.toContain('✨');
    expect(NAVBAR).not.toContain('💰');
    expect(NAVBAR).not.toContain('🪙');
    expect(NAVBAR).not.toContain('🦁');
    expect(NAVBAR).toContain('<div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0 flex-1">');

    expect(APP_TSX).toContain('<JadeNavIcon name="dashboard"');
    expect(CLAY).toContain('bg-violet-600 hover:bg-violet-700');
    expect(CLAY).toContain('ring-1 ring-amber-400/50');
  });

  it('Feature views replace raw UI emojis cleanly while preserving pinned layout invariants', () => {
    expect(HEALTH_CARD).toContain('<JadeHealthIcon');
    expect(HEALTH_CARD).not.toContain('📭');
    expect(HEALTH_MODAL).toContain('<JadeHealthIcon');
    expect(HEALTH_MODAL).not.toContain('{health.emoji}');

    expect(CALENDAR_CARD).toContain('<JadeCalendarEmblem');
    expect(CALENDAR_CARD).toContain("bg-[#1E3A5F]");
    expect(CALENDAR_CARD).toContain('ring-violet-600');
    expect(CALENDAR_CARD).not.toContain('📅');
    expect(CALENDAR_CARD).not.toContain('🏪');

    expect(BADGES_VIEW).toContain('<JadeBadgeEmblem');
    expect(BADGES_VIEW).not.toContain('{badge.def.emoji}');
    expect(BADGES_VIEW).not.toContain('bg-indigo-400');

    // Reports/Budget/Compare selection is owned by the shared top-level
    // navigation now, so AnalyticsView no longer renders a duplicate bar.
    expect(ANALYTICS_VIEW).not.toContain("bg-[#0B2620] text-white shadow-sm");

    expect(WALLETS_VIEW).toContain('<JadeWalletIcon');
    expect(WALLETS_VIEW).toContain('<JadeEmptyStateArt variant="wallets"');
    expect(WALLET_MODAL).toContain('<JadeWalletIcon');
    expect(TXNS_VIEW).toContain('<JadeEmptyStateArt variant="records"');
    expect(DEBTS_VIEW).toContain('<JadeEmptyStateArt variant="debts"');

    // Unified tile: Lucide glyph in the tinted tile, no pictorial
    // full-bleed image branch.
    expect(CATEGORY_ICON).not.toContain('rounded-full object-cover');
    expect(CATEGORY_ICON).not.toContain('pictorialIconUrl');
    expect(CATEGORY_ICON).toContain('tileBackground');
    expect(CATEGORY_ICON).toContain('resolveLucideCategoryIcon');
    expect(CATEGORY_ICON).not.toContain('radial-gradient(circle at 28% 22%');
    expect(SW_JS).toContain('[phase12-phase14]');
  });

  it('Smart Calendar day cells size to the card width on desktop side columns', () => {
    expect(CALENDAR_CARD).toContain("const calendarCellSizeClass = 'min-h-[60px] @[400px]:min-h-[72px] @[560px]:min-h-[88px]';"); // [v7.7.13]
    expect(CALENDAR_CARD.match(/:\s*calendarCellSizeClass\b/g)).toHaveLength(2);
    expect(CALENDAR_CARD).not.toContain('sm:min-h-[88px]');
    expect(CALENDAR_CARD).toContain('controlledSelectedDayStr ?? internalSelectedDayStr'); // [v7.7.11] Dashboard owns the selected day
  });
});
