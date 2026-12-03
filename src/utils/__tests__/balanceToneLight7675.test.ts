// [v7.6.75 PENDING-A] Light-surface balance tones for the white
// wallet cards: negative reads red, below 100,000 reads amber,
// 100,000+ stays neutral dark — the SAME semantics and boundaries
// as the dark-surface rule, in shades readable on white. The
// dark-surface mapping itself must NOT change. Source reads use
// `new URL` — NO path comparisons.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import {
  balanceToneClass,
  balanceToneClassLight,
  LOW_BALANCE_THRESHOLD_MMK,
} from '../balanceTone';

const BT_SRC = readFileSync(new URL('../balanceTone.ts', import.meta.url), 'utf8');
const WALLETS_SRC = readFileSync(
  new URL('../../components/WalletsView.tsx', import.meta.url),
  'utf8',
);

describe('balanceToneClassLight (PENDING-A, white cards)', () => {
  it('negative balances are red', () => {
    expect(balanceToneClassLight(-1)).toBe('text-rose-600');
    expect(balanceToneClassLight(-20000)).toBe('text-rose-600');
    expect(balanceToneClassLight(-100000)).toBe('text-rose-600');
  });

  it('red takes precedence: a negative is also below the threshold', () => {
    expect(balanceToneClassLight(-1)).not.toBe('text-amber-600');
  });

  it('balances below 100,000 (including exactly 0) are amber', () => {
    expect(balanceToneClassLight(0)).toBe('text-amber-600');
    expect(balanceToneClassLight(1)).toBe('text-amber-600');
    expect(balanceToneClassLight(50000)).toBe('text-amber-600');
    expect(balanceToneClassLight(99999)).toBe('text-amber-600');
  });

  it('exactly 100,000 and above stay neutral dark', () => {
    expect(balanceToneClassLight(100000)).toBe('text-slate-900');
    expect(balanceToneClassLight(100001)).toBe('text-slate-900');
    expect(balanceToneClassLight(120000)).toBe('text-slate-900');
    expect(balanceToneClassLight(250000)).toBe('text-slate-900');
  });

  it('the threshold constant is shared with the dark-surface rule', () => {
    expect(LOW_BALANCE_THRESHOLD_MMK).toBe(100000);
  });

  it('mirrors the dark-surface decisions at every boundary', () => {
    const cases: Array<[number, 'negative' | 'low' | 'high']> = [
      [-50000, 'negative'],
      [0, 'low'],
      [99999, 'low'],
      [100000, 'high'],
      [500000, 'high'],
    ];
    for (const [value, kind] of cases) {
      const dark = balanceToneClass(value);
      const light = balanceToneClassLight(value);
      if (kind === 'negative') {
        expect(dark).toBe('text-rose-400');
        expect(light).toBe('text-rose-600');
      } else if (kind === 'low') {
        expect(dark).toBe('text-amber-400');
        expect(light).toBe('text-amber-600');
      } else {
        expect(dark).toBe('text-white');
        expect(light).toBe('text-slate-900');
      }
    }
  });
});

describe('balanceTone wiring (PENDING-A regression guard)', () => {
  it('the dark-surface mapping is unchanged in balanceTone.ts', () => {
    expect(balanceToneClass(-1)).toBe('text-rose-400');
    expect(balanceToneClass(0)).toBe('text-amber-400');
    expect(balanceToneClass(100000)).toBe('text-white');
    expect(BT_SRC).toContain("if (value < 0) return 'text-rose-400';");
    expect(BT_SRC).toContain("if (value < LOW_BALANCE_THRESHOLD_MMK) return 'text-amber-400';");
    expect(BT_SRC).toContain("return 'text-white';");
  });

  it('WalletsView tones the card balance through the light variant on the MMK-converted balance', () => {
    expect(WALLETS_SRC).toContain('balanceToneClassLight');
    expect(WALLETS_SRC).toContain(
      'balanceToneClassLight(convertToMMK(wallet.balance, wallet.currency, wallet.exchangeRate))',
    );
    expect(WALLETS_SRC).toContain("from '../utils/balanceTone'");
  });

  it('WalletsView no longer hardcodes slate-900 on the card balance', () => {
    expect(WALLETS_SRC).not.toContain('text-xl font-black text-slate-900');
  });
});
