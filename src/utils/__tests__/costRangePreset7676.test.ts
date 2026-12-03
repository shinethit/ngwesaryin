// [v7.6.76] Cost Summary preset guard: the stored preset must be a
// valid preset, or the card falls back to All-time. Source-text
// assertions (same pattern as vehicleActionRow7676.test.ts) — the
// components have no test renderer in this repo (vitest node env, no
// testing-library); runtime behaviour is verified by renders.
// URL-based source reads only.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';

const VEHICLES_SRC = readFileSync(
  new URL('../../components/vehicles/VehiclesView.tsx', import.meta.url),
  'utf8',
);

describe('Cost Summary preset guard (v7.6.76)', () => {
  it('the cost-range persisted state carries a preset-membership validator', () => {
    // Without a validator, usePersistedState adopts any stored JSON
    // value verbatim, so a corrupted value renders a chipless
    // today-only card with zero totals (W2 14-case table).
    expect(VEHICLES_SRC).toContain("'ngwe_veh_cost_range'");
    expect(VEHICLES_SRC).toContain(
      "(v): v is '1m' | '3m' | '6m' | '1y' | 'all' | 'custom' =>",
    );
    expect(VEHICLES_SRC).toContain(
      "['1m', '3m', '6m', '1y', 'all', 'custom'].includes(v)",
    );
  });

  it('the validator rejects non-string and unknown values', () => {
    expect(VEHICLES_SRC).toContain("typeof v === 'string'");
  });

  it('the stored key is used at exactly one call site', () => {
    // A second reader/writer of the same key would defeat the guard.
    const hits = VEHICLES_SRC.split("'ngwe_veh_cost_range'").length - 1;
    expect(hits).toBe(1);
  });
});
