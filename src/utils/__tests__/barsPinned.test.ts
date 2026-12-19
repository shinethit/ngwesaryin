// Bars pinned in BOTH bands + Data Backup width (user report:
// desktop had no pinned bottom bar — the footer only appeared at
// the page bottom — and Data Backup was capped at 720px).
// Phone: fixed header + fixed pill, in-flow footer unchanged.
// md+: fixed header + the SAME footer fixed as one 40px row.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import {
  DESKTOP_BOTTOM_BAR_PX,
  centreCapForTab,
  centreWidthForViewport,
  normalizePathSeparators,
} from '../../lib/layoutBand';

const read = (rel: string) =>
  readFileSync(new URL(rel, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const APP = read('../../App.tsx');
const NAVBAR = read('../../components/Navbar.tsx');
const RAIL = read('../../components/DesktopNavRail.tsx');
const DM = read('../../components/DataManagementView.tsx');
const CSS = read('../../index.css');

describe('both bars pinned, both bands', () => {
  it('top bar is fixed at every width', () => {
    expect(NAVBAR).toContain(
      'fixed top-0 left-0 right-0 z-50',
    );
    expect(NAVBAR).toContain('bar-pin-top pt-[env(safe-area-inset-top)] print:hidden');
  });

  it('phone bottom pill stays fixed and phone-only', () => {
    expect(APP).toContain(
      'fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2 z-40 w-[94%] max-w-md bar-pin-bottom md:hidden print:hidden',
    );
  });

  it('md+ bottom bar: the footer itself pins fixed, one 40px row, no duplicate', () => {
    expect(DESKTOP_BOTTOM_BAR_PX).toBe(40);
    // Exactly one footer element in the shell — never a second
    // in-flow copy beside a fixed bar.
    expect(APP.split('<footer').length - 1).toBe(1);
    expect(APP).toContain(
      'data-bottom-bar className="border-t border-slate-200 bg-white py-4 mt-auto print:hidden md:fixed md:bottom-0 md:left-0 md:right-0 md:z-40 md:mt-0 md:py-0 md:h-[calc(40px+env(safe-area-inset-bottom))] md:pb-[env(safe-area-inset-bottom)]"',
    );
    // One row: nowrap row + nowrap links, truncating name side.
    expect(APP).toContain('md:h-10 md:flex-nowrap');
    expect(APP).toContain('md:flex-nowrap md:shrink-0 md:whitespace-nowrap');
    expect(APP).toContain('md:min-w-0 md:truncate md:whitespace-nowrap');
    // Same links/version as before, inside that footer.
    const footer = APP.slice(APP.indexOf('<footer'), APP.indexOf('</footer>'));
    expect(footer).toContain('setIsPrivacyModalOpen(true)');
    expect(footer).toContain('href="/privacy"');
    expect(footer).toContain('setIsVersionHistoryModalOpen(true)');
    expect(footer).toContain('{CURRENT_APP_VERSION}');
    // No horizontal scroll can come from the bar.
    expect(footer).not.toContain('overflow-x');
  });

  it('content is never hidden under the bar; rails stop above it', () => {
    // Shell padding = bar + 24px breathing room + safe-area.
    expect(APP).toContain(
      'md:pb-[calc(40px+1.5rem+env(safe-area-inset-bottom))]',
    );
    // Phone padding for the pill is untouched.
    expect(APP).toContain('pb-[calc(10rem+env(safe-area-inset-bottom))]');
    // Left rail: viewport - header - bar - safe-area (41 = 40 bar
    // + 1px: the shell spacer is 73px, the sticky top 72px).
    expect(RAIL).toContain(
      'sm:h-[calc(100dvh-4.5rem-41px-env(safe-area-inset-bottom))]',
    );
    // Right rail: sticky top 93 + 20 gap + 40 bar = 153.
    expect(APP).toContain('lg:max-h-[calc(100dvh-153px-env(safe-area-inset-bottom))]');
    expect(93 + 20 + DESKTOP_BOTTOM_BAR_PX).toBe(153);
  });

  it('print hides the bars (and the whole app shell)', () => {
    expect(CSS).toContain('body > *:not(#ngwe-print-root):not(#ngwe-preview-root)');
    expect(APP.split('print:hidden').length - 1).toBeGreaterThanOrEqual(2);
  });
});

describe('Data Backup and the former capped tabs', () => {
  it('no tab is centre-capped any more; rails bound the centre', () => {
    for (const t of ['data_management', 'education', 'plans', 'feedback']) {
      expect(centreCapForTab(t)).toBeNull();
    }
    // No-scrollbar centre: 756 at 1600, 1056 at 1920 — the 720 cap
    // only ever wasted wide-screen width.
    expect(centreWidthForViewport(1600)).toBe(756);
    expect(centreWidthForViewport(1920)).toBe(1056);
  });

  it('Data Backup cards pair at >=1600 and go 3-column at >=1800', () => {
    expect(DM).toContain(
      'min-[1600px]:grid min-[1600px]:grid-cols-2 min-[1600px]:gap-3 min-[1600px]:space-y-0 min-[1600px]:items-start min-[1800px]:grid-cols-3',
    );
    expect(DM).toContain('min-[1800px]:col-span-3');
    expect(DM).toContain('min-[1600px]:col-span-2');
    // Danger warning stacks in the narrow paired column.
    expect(DM).toContain('min-[1600px]:flex-col min-[1600px]:items-start');
    // No empty third column beside two backup buttons, no h-scroll.
    expect(DM).not.toContain('2xl:grid-cols-3');
    expect(DM).not.toContain('overflow-x-auto');
  });

  it('windows backslash paths normalise before comparison', () => {
    expect(
      normalizePathSeparators('D:\\Ngwesaryin\\src\\App.tsx').endsWith(
        'src/App.tsx',
      ),
    ).toBe(true);
  });
});
