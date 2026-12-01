/**
 * [v7.6.41] Records search debounce — the Part D input-lag fix.
 *
 * MEASURED (production build, Playwright 390px, guest, seeded data —
 * harness: render-390/perf-7641.mjs + anatomy-7641.mjs, BEFORE = v7.6.40):
 * - 1,000 shops / 500 txns: Records search first keystrokes echoed in
 *   252ms then 169ms (keystroke→paint, double-rAF); steady state ~30ms.
 *   The list mounts 23,080 DOM nodes (30 visible days); each keystroke
 *   re-filtered + reconciled the whole list (250 nodes removed on the
 *   2nd keystroke alone).
 * - Entry-form note field: ~28ms median. Shop-name field (1,000-shop
 *   datalist): 8–21ms. Shops search: ~29ms. Idle after settle: zero
 *   long tasks — no runaway timer; the churn is boot + first-filter
 *   cost, not a background loop.
 * - Boot: dozens of 50–90ms main-thread tasks + spikes to 1,087ms
 *   (mounting every tab + the full list at once).
 * On a phone CPU (~3–4x slower than the harness VM) the 170–250ms
 * first-key echo becomes ~0.5–1s of visible stutter — the reported
 * "typed text does not appear immediately".
 *
 * FIX: the search input keeps showing `searchTerm` at once (immediate
 * echo) while the list filters on `debouncedSearchTerm` (150ms — the
 * same delay ShopsView already uses for its item query), so fast
 * typing re-filters once per pause instead of once per keystroke.
 * No behavior change: same results, same controls, same 30-day
 * pagination (reset once per pause, not per keystroke).
 */
import { describe, it, expect } from 'vitest';
import * as fs from 'node:fs';

const TX_VIEW_SRC = fs.readFileSync(
  new URL('../../components/TransactionsView.tsx', import.meta.url),
  'utf8',
);
const DEBOUNCED_INPUT_SRC = fs.readFileSync(
  new URL('../../components/DebouncedSearchInput.tsx', import.meta.url),
  'utf8',
);

// [v7.6.44] The debounce moved INTO the shared DebouncedSearchInput
// (the fix-once answer to typing lag): the input owns its raw text
// and reports pauses to the parent, so typing re-renders only the
// input and the list re-filters once per pause. The pins below track
// the new wiring; the behaviour is unchanged (same 150ms, same
// results, same pagination reset per pause, same seed behaviour).
describe('Records search debounce (v7.6.41 Part D)', () => {
  it('the list filters on a debounced term, 150ms like ShopsView', () => {
    expect(TX_VIEW_SRC).toContain('DebouncedSearchInput');
    expect(TX_VIEW_SRC).toContain('debouncedSearchTerm');
    expect(TX_VIEW_SRC).toContain('transactionSearchEntryMatches');
    expect(DEBOUNCED_INPUT_SRC).toContain('delay = 150');
    expect(DEBOUNCED_INPUT_SRC).toContain('setTimeout(() => reportRef.current(text), delay)');
    // The debounced term drives the filter, not the raw keystrokes.
    expect(TX_VIEW_SRC).toContain('if (hasSearchQuery && !transactionSearchEntryMatches');
  });

  it('the input itself stays immediate (echo is not debounced)', () => {
    // The shared input binds its OWN text state and updates it
    // synchronously per keystroke; the parent learns the query only
    // after the pause.
    expect(DEBOUNCED_INPUT_SRC).toContain('value={text}');
    expect(DEBOUNCED_INPUT_SRC).toContain('onChange={(e) => setText(e.target.value)}');
    expect(TX_VIEW_SRC).not.toContain('onChange={(e) => setSearchTerm(e.target.value)}');
    expect(TX_VIEW_SRC).toContain('value={debouncedSearchTerm} onDebouncedChange={setDebouncedSearchTerm}');
  });

  it('pagination reset follows the applied (debounced) term; the notice gate is gone (v7.6.68)', () => {
    expect(TX_VIEW_SRC).toContain(
      '}, [typeFilter, timeFilter, debouncedSearchTerm, selectedCategory',
    );
    // The reset effect restores the visible-day window when any
    // filter term (including the debounced search) changes.
    expect(TX_VIEW_SRC).toContain('setVisibleDays(30);');
    // [v7.6.68] The notice bar is deleted, so its gate call is gone
    // with it; the badge + header reset carry the meaning.
    expect(TX_VIEW_SRC).not.toContain('shouldShowFilterNotice(');
  });

  it('a global-search seed still lands in the box (then debounces)', () => {
    expect(TX_VIEW_SRC).toContain("useSearchSeed('transactions', setDebouncedSearchTerm);");
  });
});
