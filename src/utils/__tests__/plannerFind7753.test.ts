// [v7.7.54] Planner discoverability (user, 2026-12-18: "planner
// မတွေ့နေဘူး"): the Dashboard renders DayJournalCard, not
// JournalView, and the card had no navigation at all — with no plan
// that day nothing hinted the Planner exists. The card header row
// now carries the same Notes | Planner tabs; App sends a nonce
// request (JournalView stays mounted while hidden) and resets the
// saved journal scroll, so the requested panel is in the first
// viewport. PIN lock / Daily Notes OFF / Planner logic unchanged.
// Tap-through is proven by the gate harness; these pins hold the
// wiring. NO path comparisons: sources read via
// new URL(..., import.meta.url), so Windows backslash paths cannot
// break them.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { CURRENT_APP_VERSION, CURRENT_BUILD_NUMBER, VERSION_HISTORY } from '../../data/versionHistory';

const read = (rel: string) => readFileSync(new URL(rel, import.meta.url), 'utf8');
const CARD = read('../../components/DayJournalCard.tsx');
const DASH = read('../../components/Dashboard.tsx');
const VIEW = read('../../components/JournalView.tsx');
const APP = read('../../App.tsx');

describe('v7.7.54 Planner tabs on the Dashboard day-journal card', () => {
  it('card header carries Notes | Planner, each chip tapped itself', () => {
    expect(CARD).toContain('data-journal-card-tabs="true"');
    expect(CARD).toContain('data-journal-card-tab-notes="true"');
    expect(CARD).toContain('data-journal-card-tab-planner="true"');
    expect(CARD).toContain("onClick={() => onOpenJournal('notes')}");
    expect(CARD).toContain("onClick={() => onOpenJournal('planner')}");
    // Same labels as the Journal screen tabs, both languages.
    expect(CARD).toContain("{my ? 'မှတ်စု' : 'Notes'}");
    expect(CARD).toContain("{my ? 'အစီအစဉ်' : 'Planner'}");
    expect(VIEW).toContain("{my ? 'မှတ်စု' : 'Notes'}");
    expect(VIEW).toContain("{my ? 'အစီအစဉ်' : 'Planner'}");
    // In the header row, before the body: tabs come before the lock
    // gate and the day body, so they show locked, hidden and empty.
    const tabsAt = CARD.indexOf('data-journal-card-tabs');
    expect(tabsAt).toBeGreaterThan(-1);
    expect(tabsAt).toBeLessThan(CARD.indexOf('JournalLockGate lang'));
    expect(tabsAt).toBeLessThan(CARD.indexOf('data-journal-day-body'));
    // No plan count or plan data rides on the tabs (PIN-locked card
    // must expose nothing).
    const tabsBlock = CARD.slice(tabsAt, CARD.indexOf('data-journal-visibility-toggle'));
    expect(tabsBlock).not.toContain('dayPlans');
    expect(tabsBlock).not.toContain('openPlanCount');
    expect(CARD).not.toContain('overflow-x-auto');
    expect(CARD).not.toContain('overflow-x-scroll');
  });

  it('Dashboard passes the tab handler through; OFF keeps discover only', () => {
    expect(DASH).toContain('onOpenJournalTab?: (tab:');
    expect(DASH).toContain('onOpenJournal={onOpenJournalTab}');
    // Card still only while enabled; the OFF discover card is intact
    // and never enables Daily Notes itself.
    expect(DASH).toContain('{journalEnabled && (');
    expect(DASH).toContain('data-journal-discover="true"');
    expect(DASH).toContain('data-journal-open-settings="true"');
  });

  it('App sends a nonce request, resets journal scroll, opens journal', () => {
    const at = APP.indexOf('const handleOpenJournalTab');
    expect(at).toBeGreaterThan(-1);
    const fn = APP.slice(at, APP.indexOf('const handleOpenJournalFromRadial', at));
    expect(fn).toContain('if (!journalEnabled) return;');
    expect(fn).toContain('journalTabNonceRef.current += 1;');
    expect(fn).toContain('setJournalTabRequest({ tab, nonce: journalTabNonceRef.current });');
    expect(fn).toContain("tabScrollRef.current['journal'] = 0;");
    expect(fn).toContain("setActiveTab('journal');");
    expect(APP).toContain('onOpenJournalTab={handleOpenJournalTab}');
    expect(APP).toContain('openTabRequest={journalTabRequest}');
    // The + menu path is untouched.
    expect(APP).toContain('const handleOpenJournalFromRadial');
    expect(APP).toContain('journal: handleOpenJournalFromRadial,');
  });

  it('JournalView applies the request; lock gate still renders first', () => {
    expect(VIEW).toContain("openTabRequest?: { tab: 'notes' | 'planner'; nonce: number } | null;");
    expect(VIEW).toContain("setPanel(openTabRequest.tab === 'planner' ? 'planner' : null);");
    // Tabs and Planner panel stay hidden while locked.
    expect(VIEW).toContain("{!locked && panel === 'planner' && (");
    expect(VIEW).toContain('data-journal-main-tabs="true"');
    expect(VIEW).toContain('data-journal-planner="true"');
  });

  it('version 7.7.53/462, bullets MY+EN, no admin, releasedAt untouched', () => {
    expect(CURRENT_APP_VERSION).toBe('v7.7.54');
    expect(CURRENT_BUILD_NUMBER).toBe(463);
    const v = JSON.parse(read('../../../public/version.json'));
    expect(v.version).toBe('v7.7.54');
    expect(v.buildNumber).toBe(463);
    expect(v.releasedAt).toBe('2026-11-12T00:14:37.485Z');
    expect(v.changesMy).toHaveLength(3);
    expect(v.changesEn).toHaveLength(3);
    expect(VERSION_HISTORY[0].version).toBe('v7.7.54');
    expect(VERSION_HISTORY[0].buildNumber).toBe(463);
    expect(VERSION_HISTORY[0].changesMy).toEqual(v.changesMy);
    expect(VERSION_HISTORY[0].changesEn).toEqual(v.changesEn);
    expect(JSON.stringify(VERSION_HISTORY[0]).toLowerCase()).not.toContain('admin');
    expect(JSON.parse(read('../../../package.json')).version).toBe('7.7.54');
    expect(read('../../../public/sw.js')).toContain("const APP_VERSION = 'v7.7.54';");
  });
});
