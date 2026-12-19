// [v7.7.3] Big-screen column layout gate pins.
//
// Band system combined with PR#17 Royal Violet & Flow UX (which
// shipped a 240px DesktopNavRail at >=768px, pill hidden there):
// phone <768 unchanged, tablet 768-1023 PR left rail + centre
// (a right rail there would crush the centre to ~160px), desktop
// >=1024 PR left rail + centre + 320px right rail, add in header +
// left rail, container cap 1440px, gap 20px, rails sticky, page
// scrolls, NO root overflow added. Moved cards are single-slot
// (MovableCard portal host re-parented, never duplicate-mounted).
//
// Windows rule: every path comparison below normalises separators
// first, and a backslash-path unit case feeds Windows-style paths
// into the real predicate (a Linux-only run cannot catch those).
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import {
  TABLET_MIN_PX,
  DESKTOP_MIN_PX,
  CONTAINER_MAX_PX,
  LEFT_RAIL_PX,
  RIGHT_RAIL_TABLET_PX,
  RIGHT_RAIL_DESKTOP_PX,
  COLUMN_GAP_PX,
  bandForWidth,
  centreWidthForViewport,
  centreCapForTab,
  rightRailCardsForTab,
  normalizePathSeparators,
  pathEndsWith,
} from '../../lib/layoutBand';

function read(rel: string): string {
  return readFileSync(new URL(rel, import.meta.url), 'utf8').replace(
    /\r\n/g,
    '\n',
  );
}

const APP = read('../../App.tsx');
const SIDEBAR = read('../../components/Sidebar.tsx');
const NAVRAIL = read('../../components/DesktopNavRail.tsx');
const NAVBAR = read('../../components/Navbar.tsx');
const DASHBOARD = read('../../components/Dashboard.tsx');
const ANALYTICS = read('../../components/AnalyticsView.tsx');
const SLOTS = read('../../components/layout/LayoutSlots.tsx');
const RAIL = read('../../components/layout/RightRail.tsx');
const BUDGET_CARD = read('../../components/CurrentMonthBudgetSummaryCard.tsx');
const AD = read('../../components/AdBanner.tsx');
const CALENDAR = read('../../components/SmartCalendarCard.tsx');
const COMPARE = read('../../components/ItemPriceAnalyticsView.tsx');
const VERSION_META = read('../../data/versionMeta.ts');
const CSS = read('../../index.css');

function count(src: string, needle: string): number {
  return src.split(needle).length - 1;
}

describe('layout bands (v7.7.3)', () => {
  it('breakpoints and rail widths match the approved spec', () => {
    expect(TABLET_MIN_PX).toBe(768);
    expect(DESKTOP_MIN_PX).toBe(1024);
    expect(CONTAINER_MAX_PX).toBe(0); // [v7.7.4] full width, no cap
    expect(LEFT_RAIL_PX).toBe(240);
    expect(RIGHT_RAIL_TABLET_PX).toBe(0);
    expect(RIGHT_RAIL_DESKTOP_PX).toBe(320);
    expect(COLUMN_GAP_PX).toBe(20);
  });

  it('band boundaries are exact', () => {
    expect(bandForWidth(390)).toBe('phone');
    expect(bandForWidth(767)).toBe('phone');
    expect(bandForWidth(768)).toBe('tablet');
    expect(bandForWidth(1023)).toBe('tablet');
    expect(bandForWidth(1024)).toBe('desktop');
    expect(bandForWidth(1440)).toBe('desktop');
    expect(bandForWidth(1920)).toBe('desktop');
  });

  it('centre widths prove the grid breakpoints (1024 centre is narrow)', () => {
    // Combined shell: PR 240px left rail from 768px, layout 320px
    // right rail from 1024px, main padding px-4/sm:px-6/lg:px-8.
    expect(centreWidthForViewport(390)).toBe(390 - 32);
    expect(centreWidthForViewport(767)).toBe(767 - 48); // phone: no rail
    expect(centreWidthForViewport(768)).toBe(480);
    expect(centreWidthForViewport(1023)).toBe(735);
    expect(centreWidthForViewport(1024)).toBe(380);
    expect(centreWidthForViewport(1280)).toBe(576); // [v7.7.13] xl right rail 380
    expect(centreWidthForViewport(1440)).toBe(656); // [v7.7.13] left 280 + right 420
    // [v7.7.4] No container cap: 1920 fills the screen.
    expect(centreWidthForViewport(1920)).toBe(1920 - 300 - 64 - 480 - 20); // [v7.7.13] wider rails
    // The shell really carries that padding.
    expect(APP).toContain('px-4 sm:px-6 lg:px-8 py-4');
  });

  it('settings-style views cap the centre readable, others flex', () => {
    // Bars/width audit: all four former capped tabs are designed
    // wide inside and the rails already bound the centre, so no
    // tab is capped now (see layoutBand CAPPED_CENTRE_TABS).
    expect(centreCapForTab('data_management')).toBeNull();
    expect(centreCapForTab('education')).toBeNull();
    expect(centreCapForTab('plans')).toBeNull();
    expect(centreCapForTab('feedback')).toBeNull();
    expect(centreCapForTab('dashboard')).toBeNull();
    expect(centreCapForTab('transactions')).toBeNull();
    expect(centreCapForTab('analytics')).toBeNull();
  });

  it('right-rail map covers every view group (spec section 3)', () => {
    // [repair D9] Map slot names are the ACTUAL SlotTarget /
    // MovableCard names, and every slot: entry in the map has a
    // matching SlotTarget in RightRail and MovableCard mount.
    // [v7.7.4] Calendar summary keeps its own single column.
    expect(rightRailCardsForTab('dashboard')).toEqual(['slot:rail-calendar']);
    expect(rightRailCardsForTab('transactions')).toEqual(['slot:rail-calendar']);
    expect(rightRailCardsForTab('reports')).toEqual([
      'slot:analytics-period',
      'month-summary',
    ]);
    expect(rightRailCardsForTab('analytics')).toEqual(
      rightRailCardsForTab('reports'),
    );
    expect(rightRailCardsForTab('budget')).toEqual([
      'slot:analytics-budget',
      'month-summary',
    ]);
    // Reports must not promise the budget slot (empty there: the
    // budget card mounts only in the budget subtab).
    expect(rightRailCardsForTab('reports')).not.toContain(
      'slot:analytics-budget',
    );
    const slotNames = new Set<string>();
    for (const tab of [
      'dashboard', 'transactions', 'analytics', 'budgets', 'budget',
      'reports', 'compare', 'debts', 'wallets', 'categories', 'shops',
      'vehicles', 'education', 'data_management', 'plans', 'feedback',
    ]) {
      for (const card of rightRailCardsForTab(tab)) {
        if (card.startsWith('slot:')) slotNames.add(card.slice(5));
      }
    }
    expect([...slotNames].sort()).toEqual([
      'analytics-budget',
      'analytics-period',
      'rail-calendar',
    ]);
    for (const name of slotNames) {
      expect(RAIL).toContain(`<SlotTarget name="${name}" />`);
    }
    // No orphan SlotTarget the map does not name.
    const targets = [...RAIL.matchAll(/<SlotTarget name="([^"]+)"/g)].map(
      (m) => m[1],
    );
    for (const t of targets) expect(slotNames.has(t)).toBe(true);
    for (const tab of [
      'debts',
      'wallets',
      'categories',
      'shops',
      'vehicles',
      'education',
      'data_management',
      'plans',
      'feedback',
      'compare',
      'budget',
    ]) {
      expect(rightRailCardsForTab(tab).length).toBeGreaterThan(0);
    }
  });
});

describe('shell classes (v7.7.3)', () => {
  it('desktop centre+right-rail grid, PR left rail, full width, gap 20', () => {
    // [v7.7.4] Screen fills the width: no 1440 cap anywhere in shell.
    expect(APP).not.toContain('max-w-[1440px]');
    expect(APP).toContain('flex-1 w-full flex items-start');
    expect(APP).toContain(
      'min-[1024px]:grid min-[1024px]:grid-cols-[minmax(0,1fr)_320px] min-[1280px]:grid-cols-[minmax(0,1fr)_380px] min-[1440px]:grid-cols-[minmax(0,1fr)_420px] min-[1600px]:grid-cols-[minmax(0,1fr)_460px] min-[1920px]:grid-cols-[minmax(0,1fr)_480px] lg:gap-5',
    );
    // PR DesktopNavRail is the left rail: md+ flex, w-60 (240px),
    // growing to 280/300px on wide screens [v7.7.13].
    expect(NAVRAIL).toContain('hidden md:flex');
    expect(NAVRAIL).toContain("collapsed ? 'w-[74px]' : 'w-60 min-[1440px]:w-[280px] min-[1600px]:w-[300px]'");
    expect(APP).toContain('<DesktopNavRail');
  });

  it('bottom pill hides at tablet+ (PR); [v7.7.48] the Hero/Records + replaces header and rail add', () => {
    expect(APP).toContain('bar-pin-bottom md:hidden');
    expect(NAVBAR).toContain('hidden lg:inline-flex');
    expect(NAVBAR).not.toContain('id="navbar-add-btn"');
    expect(NAVRAIL).not.toContain('onQuickAdd');
    expect(APP).toContain('const desktopQuickAdd = {');
    expect(APP).toContain('onQuickAdd={() => handleOpenAddTx(defaultQuickEntryType, globalSingleWalletId)}');
    expect(count(APP, "handleOpenAddTx('expense', globalSingleWalletId)")).toBeGreaterThanOrEqual(2);
  });

  it('sidebar stays the PR drawer (not a second left rail)', () => {
    expect(count(SIDEBAR, '<aside')).toBe(1);
    expect(SIDEBAR).not.toContain('lg:w-[248px]');
    expect(SIDEBAR).not.toContain('lg:sticky');
    // Exactly one Sidebar render site, outside the desktop grid.
    expect(count(APP, '<Sidebar')).toBe(1);
  });

  it('right rail is hidden below desktop and not mounted there', () => {
    expect(APP).toContain('hidden lg:flex lg:flex-col lg:gap-5');
    expect(APP).toContain('{isDesktopUp && (');
    expect(APP).toContain('lg:sticky lg:top-[93px]');
  });

  it('no root overflow was added (bar-pinning contract intact)', () => {
    const cssRules = CSS.replace(/\/\*[\s\S]*?\*\//g, '');
    // PR#17 body carries overflow-wrap: break-word (text wrapping,
    // not a scroll container) — pin overflow/overflow-x/overflow-y
    // properties only, never overflow-wrap.
    expect(cssRules).not.toMatch(/html[^{]*\{[^}]*overflow(-x|-y)?\s*:/);
    expect(cssRules).not.toMatch(/body[^{]*\{[^}]*overflow(-x|-y)?\s*:/);
    // Shell root/main carry no overflow utility (pre-existing modal
    // overlays with overflow-x-hidden are untouched and out of scope).
    const shellRoot = APP.split('min-h-screen')[1].split('>')[0];
    expect(shellRoot).not.toContain('overflow');
  });
});

describe('single-slot moved cards: no duplicate mount (v7.7.3)', () => {
  it('exactly one SmartCalendarCard render site in the app', () => {
    expect(count(DASHBOARD, '<SmartCalendarCard')).toBe(1);
    expect(APP).not.toContain('<SmartCalendarCard');
    expect(ANALYTICS).not.toContain('<SmartCalendarCard');
  });

  it('calendar/budget/period move via MovableCard slots (health removed v7.7.38)', () => {
    expect(DASHBOARD).toContain("slot={isDesktopUp ? 'rail-calendar' : null}");
    // [v7.7.4] Budget below Hero + health in centre: no rail slots.
    expect(DASHBOARD).not.toContain('dash-health');
    expect(DASHBOARD).not.toContain('dash-budget');
    const heroAt = DASHBOARD.indexOf('HERO (Royal Violet');
    const budgetAt = DASHBOARD.indexOf('<CurrentMonthBudgetSummaryCard');
    // [v7.7.31] Top add buttons removed (+ menu covers them);
    // Budget follows the Hero directly. Health card left Home.
    expect(DASHBOARD).not.toContain('data-quick-actions');
    expect(budgetAt).toBeGreaterThan(heroAt);
    expect(DASHBOARD).not.toContain('FinancialHealthCard');
    expect(ANALYTICS).toContain("slot={isDesktopUp ? 'analytics-period' : null}");
    expect(ANALYTICS).not.toContain('analytics-health');
    expect(ANALYTICS).toContain("slot={isDesktopUp ? 'analytics-budget' : null}");
  });

  it('MovableCard re-parents one persistent portal host (state survives)', () => {
    expect(SLOTS).toContain('createPortal(children, host)');
    expect(SLOTS).toContain('target.appendChild(host)');
    expect(SLOTS).toContain("document.createElement('div')");
    // Children render exactly once: through the portal.
    expect(count(SLOTS, 'createPortal(')).toBe(1);
  });

  it('rail-only cards mount only at desktop-up (phone/tablet stack unchanged)', () => {
    expect(count(DASHBOARD, '{isDesktopUp && (')).toBe(1); // [v7.7.11] Budget only; health card removed
  });
});

describe('audit repairs D3/D5/D7 (v7.7.3)', () => {
  it('D3: empty-state Set a Budget navigates when the editor is absent', () => {
    // Scroll when #subtab-budgets is mounted, else the caller's
    // navigation callback — never the old dead optional-chain.
    expect(BUDGET_CARD).toContain("document.getElementById('subtab-budgets')");
    expect(BUDGET_CARD).toContain('else onSetBudget?.();');
    expect(BUDGET_CARD).not.toContain(
      "getElementById('subtab-budgets')?.scrollIntoView",
    );
    expect(DASHBOARD).toContain("onSetBudget={() => onSelectTab('budget')}");
    expect(ANALYTICS).toContain("onSetBudget={() => goToSubTab('budget')}");
  });

  it('D5: guest rail shows no locked aggregates; next-due is future', () => {
    // Every guest-locked centre tab gates its rail on isGuest.
    expect(count(RAIL, 'if (isGuest) return <>{accountSummary}</>;')).toBe(4);
    expect(RAIL).toContain("const isGuest = plan === 'guest';");
    // Next due = earliest future date; overdue labelled overdue.
    expect(RAIL).toContain("dated.find((d) => (d.dueDate || '') >= todayStr)");
    expect(RAIL).toContain("dated.find((d) => (d.dueDate || '') < todayStr)");
    expect(RAIL).toContain("'Overdue since'");
    expect(RAIL).not.toContain('နောက်ဆုံး သတ်မှတ်ရက်');
    // [v7.7.3 chaining] Both rows show when both exist: independent
    // conditionals, never an else-if hiding overdue behind next-due.
    expect(RAIL).toContain('{debtSummary.nextDue?.dueDate ? (');
    expect(RAIL).toContain('{debtSummary.overdueDue?.dueDate ? (');
    expect(RAIL).not.toContain(') : debtSummary.overdueDue');
  });

  it('D7: AdBanner row layout keys off banner width, not viewport', () => {
    expect(AD).toContain('@container');
    expect(AD).toContain('@md:flex-row');
    expect(AD).not.toContain('sm:flex-row');
    expect(AD).not.toContain('sm:shrink-0');
    expect(AD).not.toContain('sm:flex-none');
  });
});

describe('1024 centre + rail repairs (v7.7.3)', () => {
  it('dashboard inner split waits for xl (1024 centre is one column)', () => {
    expect(DASHBOARD).toContain('grid grid-cols-1 min-[1800px]:grid-cols-12'); // [v7.7.13] split waits for a truly wide centre
    expect(DASHBOARD).toContain('min-[1800px]:col-span-7');
    expect(DASHBOARD).toContain('min-[1800px]:col-span-5');
    expect(DASHBOARD).not.toContain('lg:grid-cols-12');
    expect(DASHBOARD).not.toContain('lg:col-span-');
  });

  it('price-compare inner split waits for xl too (same squeeze class)', () => {
    expect(COMPARE).toContain('grid grid-cols-1 xl:grid-cols-12');
    expect(COMPARE).toContain('xl:col-span-4');
    expect(COMPARE).toContain('xl:col-span-8');
    expect(COMPARE).not.toContain('lg:grid-cols-12');
    expect(COMPARE).not.toContain('lg:col-span-');
    expect(COMPARE).not.toContain('lg:col-start-');
  });

  it('calendar overlay toggles wrap inside a narrow (rail) card only', () => {
    expect(CALENDAR).toContain('flex flex-nowrap items-stretch gap-1');
    expect(CALENDAR).toContain('min-w-0 flex-1');
  });

  it('bullet 3 claims only the layout change, not PR behaviour', () => {
    expect(VERSION_META).not.toContain('the bottom bar is hidden');
    expect(VERSION_META).not.toContain('အောက်ဘား ဖျောက်ထားပြီး');
    expect(read('../../data/versionHistory.ts')).toContain('narrower computer widths');
  });
});

describe('windows path handling (v7.7.3)', () => {
  it('backslash paths are normalised before comparison', () => {
    const win = 'D:\\app\\src\\components\\layout\\LayoutSlots.tsx';
    expect(normalizePathSeparators(win)).toBe(
      'D:/app/src/components/layout/LayoutSlots.tsx',
    );
    expect(pathEndsWith(win, 'components/layout/LayoutSlots.tsx')).toBe(true);
    expect(pathEndsWith(win, 'components\\layout\\LayoutSlots.tsx')).toBe(true);
    expect(pathEndsWith(win, 'components/Sidebar.tsx')).toBe(false);
    expect(
      pathEndsWith('/home/u/src/App.tsx', 'src/App.tsx'),
    ).toBe(true);
  });
});
