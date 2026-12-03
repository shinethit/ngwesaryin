// [v7.6.76] Vehicles action row fits at 361px EN. Source-text assertions
// (same pattern as vehicleTextFixes794.test.ts) — the components have no
// test renderer in this repo (vitest node env, no testing-library);
// layout behaviour is verified by renders. URL-based source reads only.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';

const VEHICLES_SRC = readFileSync(
  new URL('../../components/vehicles/VehiclesView.tsx', import.meta.url),
  'utf8',
);

function actionsBlock(): string {
  const start = VEHICLES_SRC.indexOf('Row 2: Actions');
  const end = VEHICLES_SRC.indexOf('deactivatedSection', start);
  expect(start).toBeGreaterThan(-1);
  expect(end).toBeGreaterThan(start);
  return VEHICLES_SRC.slice(start, end);
}

describe('Vehicles action row fits 361px EN (v7.6.76)', () => {
  it('the 10px tightening uses the explicit <=361px media variant on all four buttons', () => {
    // Tailwind v4 compiles max-[361px]: to strictly BELOW 361px, so at
    // exactly 361px the old tightening never fired and the EN row
    // overflowed 15px. The explicit variant fires at 361px itself.
    const block = actionsBlock();
    const hits = block.split('[@media(max-width:361px)]:text-[10px]').length - 1;
    expect(hits).toBe(4);
    expect(block).not.toContain('max-[361px]:text-[10px]');
  });

  it('the Guide icon hides at <=361px while its label stays visible', () => {
    // Same pattern as the v7.6.68 Filter/Search icons in TransactionsView.
    const block = actionsBlock();
    expect(block).toContain(
      '<HelpCircle className="w-3 h-3 text-amber-600 [@media(max-width:361px)]:hidden" />',
    );
    expect(block).toContain("lang === 'my' ? 'လမ်းညွှန်' : 'Guide'");
  });

  it('the row stays one non-wrapping row, >=40px tall, labels unchanged', () => {
    const block = actionsBlock();
    expect(block).toContain('flex-nowrap');
    expect(block).not.toContain('flex-wrap');
    const tall = block.split('px-1 py-3.5').length - 1;
    expect(tall).toBe(4);
    expect(block).toContain("'+ ဆီထည့်မည်'");
    expect(block).toContain("'+ Add Fuel'");
    expect(block).toContain("'+ ဝန်ဆောင်မှု'");
    expect(block).toContain("'+ Add Service'");
    expect(block).toContain("'+ လေချိန်မည်'");
    expect(block).toContain("'+ Log Pressure'");
  });

  it('the stale v7.6.55 comment no longer claims the row fits at 360px only', () => {
    const block = actionsBlock();
    expect(block).not.toContain('360px');
    expect(block).toContain('361px');
  });
});
