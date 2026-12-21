// [v7.7.38] Calendar week/month toggle + wallet-pick scope/sync
// chunk. Pure-helper behaviour tests + source pins (house pattern —
// no test renderer in this repo). NO path comparisons: sources are
// read via new URL.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import {
  loadCalendarViewMode,
  parseCalendarViewMode,
  saveCalendarViewMode,
  visibleCalendarSlots,
  type CalendarDaySlot,
} from '../smartCalendarWeek';
import {
  decideGlobalWalletPickSnapshot,
  isUserDocEntityType,
  USER_DOC_ENTITY_TYPES,
} from '../userDocSync';

const read = (rel: string) => readFileSync(new URL(rel, import.meta.url), 'utf8');
const CAL_SRC = read('../../components/SmartCalendarCard.tsx');
const APP_SRC = read('../../App.tsx');
const BUDGET_SRC = read('../../components/BudgetAnalyticsView.tsx');
const ANALYTICS_SRC = read('../../components/AnalyticsView.tsx');
const ITEM_SRC = read('../../components/ItemPriceAnalyticsView.tsx');
const COMPARE_SRC = read('../../components/SpendingComparisonView.tsx');
const DATA_SRC = read('../../components/DataManagementView.tsx');

// December 2026: Dec 1 2026 is a Tuesday, so the Sunday-start grid
// has 2 leading blanks, then 31 days = 33 slots (last row 5 slots).
function dec2026Slots(): CalendarDaySlot[] {
  const slots: CalendarDaySlot[] = [
    { dayNum: null, dateStr: null },
    { dayNum: null, dateStr: null },
  ];
  for (let d = 1; d <= 31; d++) {
    slots.push({ dayNum: d, dateStr: `2026-12-${String(d).padStart(2, '0')}` });
  }
  return slots;
}

describe('visibleCalendarSlots — week/month', () => {
  it('month mode returns the whole grid unchanged', () => {
    const slots = dec2026Slots();
    expect(visibleCalendarSlots(slots, 'month', '2026-12-17', '2026-12')).toBe(slots);
  });

  it('week mode shows only the row containing the selected day', () => {
    // Dec 17 2026 (Thursday): index 2 + 16 = 18, row start 14.
    const row = visibleCalendarSlots(dec2026Slots(), 'week', '2026-12-17', '2026-12');
    expect(row).toHaveLength(7);
    expect(row.map((s) => s.dateStr)).toEqual([
      '2026-12-13', '2026-12-14', '2026-12-15', '2026-12-16',
      '2026-12-17', '2026-12-18', '2026-12-19',
    ]);
  });

  it('week mode pads the short final row to 7 slots', () => {
    const row = visibleCalendarSlots(dec2026Slots(), 'week', '2026-12-31', '2026-12');
    expect(row).toHaveLength(7);
    expect(row.map((s) => s.dateStr)).toEqual([
      '2026-12-27', '2026-12-28', '2026-12-29', '2026-12-30',
      '2026-12-31', null, null,
    ]);
  });

  it('selected day outside the viewed month shows the first week', () => {
    const row = visibleCalendarSlots(dec2026Slots(), 'week', '2027-01-05', '2026-12');
    expect(row.map((s) => s.dateStr)).toEqual([
      null, null, '2026-12-01', '2026-12-02',
      '2026-12-03', '2026-12-04', '2026-12-05',
    ]);
  });

  it('mode persists like the overlay toggles; junk falls back to month', () => {
    const store = new Map<string, string>();
    const storage = {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => { store.set(k, v); },
    };
    expect(loadCalendarViewMode(storage)).toBe('month');
    saveCalendarViewMode('week', storage);
    expect(loadCalendarViewMode(storage)).toBe('week');
    expect(parseCalendarViewMode('year')).toBe('month');
    expect(parseCalendarViewMode(null)).toBe('month');
  });

  it('card wires the toggle, persisted mode and visible slots', () => {
    expect(CAL_SRC).toContain('data-calendar-view-toggle');
    expect(CAL_SRC).toContain('loadCalendarViewMode()');
    expect(CAL_SRC).toContain('saveCalendarViewMode(mode)');
    expect(CAL_SRC).toContain('{visibleSlots.map((slot, idx) => {');
    expect(CAL_SRC).toContain("pick('ရက်သတ္တပတ်', 'Week', lang)");
    expect(CAL_SRC).toContain("pick('လ', 'Month', lang)");
  });
});

describe('decideGlobalWalletPickSnapshot — LWW cloud sync', () => {
  const base = {
    cloudIds: undefined as unknown,
    cloudExplicit: undefined as unknown,
    cloudAt: undefined as unknown,
    localIds: [] as string[],
    localExplicit: false,
    localAt: 0,
    ownWritePending: false,
    now: 9999,
  };

  it('entity type is registered for the queued root-doc write', () => {
    expect(USER_DOC_ENTITY_TYPES).toContain('globalWalletPick');
    expect(isUserDocEntityType('globalWalletPick')).toBe(true);
  });

  it('adopts a newer cloud pick (subset / explicit-all / reset)', () => {
    expect(decideGlobalWalletPickSnapshot({
      ...base, cloudIds: ['w2'], cloudExplicit: true, cloudAt: 200,
      localIds: ['w1'], localExplicit: true, localAt: 100,
    })).toEqual({ action: 'adopt', ids: ['w2'], explicit: true, at: 200 });
    expect(decideGlobalWalletPickSnapshot({
      ...base, cloudIds: [], cloudExplicit: false, cloudAt: 300,
      localIds: ['w1'], localExplicit: true, localAt: 100,
    })).toEqual({ action: 'adopt', ids: [], explicit: false, at: 300 });
  });

  it('uploads a newer local pick', () => {
    expect(decideGlobalWalletPickSnapshot({
      ...base, cloudIds: ['w1'], cloudExplicit: true, cloudAt: 100,
      localIds: ['w1', 'w2'], localExplicit: true, localAt: 200,
    })).toEqual({ action: 'upload-local', ids: ['w1', 'w2'], explicit: true, at: 200 });
  });

  it('echo and tie at equal timestamps are ignored (no adopt loop)', () => {
    expect(decideGlobalWalletPickSnapshot({
      ...base, cloudIds: ['w1'], cloudExplicit: true, cloudAt: 100,
      localIds: ['w1'], localExplicit: true, localAt: 100,
    })).toEqual({ action: 'ignore', reason: 'echo' });
    // Same timestamp, pruned local ids: adopting would loop.
    expect(decideGlobalWalletPickSnapshot({
      ...base, cloudIds: ['w1', 'gone'], cloudExplicit: true, cloudAt: 100,
      localIds: ['w1'], localExplicit: true, localAt: 100,
    })).toEqual({ action: 'ignore', reason: 'tie' });
  });

  it('own queued write is never clobbered by a snapshot', () => {
    expect(decideGlobalWalletPickSnapshot({
      ...base, cloudIds: ['w2'], cloudExplicit: true, cloudAt: 100,
      localIds: ['w1'], localExplicit: true, localAt: 100,
      ownWritePending: true,
    })).toEqual({ action: 'ignore', reason: 'own-write-pending' });
  });

  it('absent cloud: a device that picked migrates up, untouched uploads nothing', () => {
    expect(decideGlobalWalletPickSnapshot({
      ...base, localIds: ['w1'], localExplicit: true, localAt: 50,
    })).toEqual({ action: 'upload-local', ids: ['w1'], explicit: true, at: 50 });
    // A reset (timestamp only) also migrates, so the reset propagates.
    expect(decideGlobalWalletPickSnapshot({ ...base, localAt: 50 }))
      .toEqual({ action: 'upload-local', ids: [], explicit: false, at: 50 });
    expect(decideGlobalWalletPickSnapshot({ ...base }))
      .toEqual({ action: 'ignore', reason: 'absent' });
  });

  it('malformed cloud fields never wipe the local pick', () => {
    expect(decideGlobalWalletPickSnapshot({
      ...base, cloudIds: 'w1', cloudExplicit: true, cloudAt: 200,
      localIds: ['w1'], localExplicit: true, localAt: 100,
    })).toEqual({ action: 'ignore', reason: 'malformed' });
    expect(decideGlobalWalletPickSnapshot({
      ...base, cloudIds: ['w2'], cloudExplicit: 'yes', cloudAt: 200,
      localIds: ['w1'], localExplicit: true, localAt: 100,
    })).toEqual({ action: 'ignore', reason: 'malformed' });
  });

  it('App commits the whole triple, listens, and guests stay local', () => {
    expect(APP_SRC).toContain("'ngwe_global_wallet_updated_at'");
    expect(APP_SRC).toContain("writeUserDocFields(user.uid, 'globalWalletPick', {");
    expect(APP_SRC).toContain('globalWalletIds: ids,');
    expect(APP_SRC).toContain('globalWalletExplicit: explicit,');
    expect(APP_SRC).toContain('globalWalletUpdatedAt: at,');
    expect(APP_SRC).toContain('decideGlobalWalletPickSnapshot({');
    expect(APP_SRC).toContain("isUserDocWritePending(uid, 'globalWalletPick')");
    // Guest guard on both the write path and the listener.
    expect(APP_SRC).toContain('if (user?.uid && !isGuestSession) {');
    expect(APP_SRC).toContain('if (!user?.uid || isGuestSession || isPostgresEngine()) return;');
  });
});

describe('wallet scope follows the global pick alone', () => {
  it('Budget: explicit prop, pick-alone summary, toggle hidden with a pick', () => {
    expect(BUDGET_SRC).toContain('hasExplicitWalletSelection?: boolean;');
    expect(BUDGET_SRC).toContain('const isExplicitAllWallets =');
    expect(BUDGET_SRC).toContain('const hasGlobalWalletPick = pickedWalletIds !== null;');
    expect(BUDGET_SRC).toContain('if (pickedWalletIds) return pickedWalletIds.has(t.walletId);');
    expect(BUDGET_SRC).toContain('{hasExcludedWallets && !hasGlobalWalletPick && (');
    expect(ANALYTICS_SRC).toContain('hasExplicitWalletSelection={hasExplicitWalletSelection}');
  });

  it('ItemPrice: no isScopedTx re-filter of the already-scoped prop', () => {
    expect(ITEM_SRC).not.toContain('sharedIsScopedTx');
    expect(ITEM_SRC).not.toContain('const isScopedTx');
    expect(ITEM_SRC).not.toContain('sharedWalletScopeOverrides');
  });

  it('SpendingComparison: local filter ignored, reset and hidden with a pick', () => {
    expect(COMPARE_SRC).toContain('return globalSet.has(t.walletId);');
    expect(COMPARE_SRC).toContain(
      "if (globalWalletIds && walletFilter !== 'all') setWalletFilter('all');",
    );
    expect(COMPARE_SRC).toContain('{!globalWalletIds && (');
  });

  it('DataManagement: all-wallets export scope label is visible', () => {
    expect(DATA_SRC).toContain('data-export-scope-label');
    expect(DATA_SRC).toContain("pick('ပိုက်ဆံအိတ် အားလုံး ပါဝင်သည်', 'All wallets included', lang)");
  });
});
