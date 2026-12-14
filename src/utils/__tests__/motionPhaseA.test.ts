import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  ASCII_ODOMETER_DIGITS,
  MYANMAR_ODOMETER_DIGITS,
  parseOdometerTokens,
} from '../motionOdometer';
import {
  DOCK_SPRING,
  FOLLOW_SPRING,
  POP_SPRING,
  REDUCED_TWEEN,
  SETTLE_SPRING,
  SOFT_SPRING,
} from '../../components/motion/motionPresets';

describe('Motion UI Phase A primitives & invariants (TDD)', () => {
  it('defines all five physics springs cleanly plus zero-duration reduced-motion tween', () => {
    for (const spring of [FOLLOW_SPRING, SETTLE_SPRING, SOFT_SPRING, POP_SPRING, DOCK_SPRING]) {
      expect(spring.type).toBe('spring');
      expect(spring.stiffness).toBeGreaterThan(150);
      expect(spring.damping).toBeGreaterThan(10);
    }
    expect(REDUCED_TWEEN.duration).toBe(0);
  });

  it('parses ASCII decimal lakh figures with decimal-relative keys and preserves Myanmar unit suffix outside digit reels', () => {
    const tokens = parseOdometerTokens('15.07502 သိန်း');
    const digits = tokens.filter((t) => t.kind === 'digit');
    expect(digits.map((d) => d.char)).toEqual(['1', '5', '0', '7', '5', '0', '2']);
    expect(digits.map((d) => d.key)).toEqual([
      'int-1',
      'int-0',
      'frac-0',
      'frac-1',
      'frac-2',
      'frac-3',
      'frac-4',
    ]);
    expect(digits[0]?.reel).toBe(ASCII_ODOMETER_DIGITS);
    const statics = tokens.filter((t) => t.kind === 'static');
    expect(statics.map((s) => s.text).join('')).toBe('. သိန်း');
  });

  it('supports Myanmar numerals (၀-၉) with the Myanmar digit reel and comma punctuation', () => {
    const tokens = parseOdometerTokens('+၁,၂၅၀ ကျပ်');
    const digits = tokens.filter((t) => t.kind === 'digit');
    expect(digits.map((d) => [d.char, d.digitIndex, d.key])).toEqual([
      ['၁', 1, 'int-3'],
      ['၂', 2, 'int-2'],
      ['၅', 5, 'int-1'],
      ['၀', 0, 'int-0'],
    ]);
    expect(digits[0]?.reel).toBe(MYANMAR_ODOMETER_DIGITS);
    expect(tokens.map((t) => (t.kind === 'digit' ? t.char : t.text)).join('')).toBe('+၁,၂၅၀ ကျပ်');
  });

  it('keeps right-aligned place keys consistent across magnitude jumps', () => {
    const small = parseOdometerTokens('99,000').filter((t) => t.kind === 'digit');
    const large = parseOdometerTokens('100,000').filter((t) => t.kind === 'digit');
    expect(small.find((d) => d.key === 'int-0')?.char).toBe('0');
    expect(large.find((d) => d.key === 'int-0')?.char).toBe('0');
    expect(small.map((d) => d.key)).toEqual(['int-4', 'int-3', 'int-2', 'int-1', 'int-0']);
    expect(large.map((d) => d.key)).toEqual(['int-5', 'int-4', 'int-3', 'int-2', 'int-1', 'int-0']);
  });

  it('leaves masked privacy strings (••••) unsplit without digit reels', () => {
    const masked = parseOdometerTokens('••••');
    expect(masked).toEqual([{ kind: 'static', key: 'static-0', text: '••••' }]);
  });

  it('enforces MotionConfig reducedMotion="user" and avoids forbidden indigo/purple or negative Myanmar tracking in motion components', () => {
    const mainSrc = readFileSync(resolve(process.cwd(), 'src/main.tsx'), 'utf8');
    expect(mainSrc).toContain('MotionConfig');
    expect(mainSrc).toContain('reducedMotion="user"');

    for (const file of [
      'src/components/motion/motionPresets.ts',
      'src/components/motion/OdometerText.tsx',
      'src/components/motion/SegmentedPill.tsx',
      'src/components/motion/SaveMorphButton.tsx',
    ]) {
      const src = readFileSync(resolve(process.cwd(), file), 'utf8');
      expect(src).not.toMatch(/\b(indigo|purple)-/);
      expect(src).not.toContain('tracking-tight');
    }

    const odometerSrc = readFileSync(resolve(process.cwd(), 'src/components/motion/OdometerText.tsx'), 'utf8');
    expect(odometerSrc).toContain('items-start h-[1.18em]');
    expect(odometerSrc).toContain("height: '11.8em'");
    expect(odometerSrc).toContain('shrink-0 will-change-transform');

    for (const file of [
      'src/components/TransactionModal.tsx',
      'src/components/DebtModal.tsx',
      'src/components/DebtsView.tsx',
      'src/components/TransactionsView.tsx',
      'src/components/WalletsView.tsx',
      'src/components/BudgetAnalyticsView.tsx',
      'src/components/SettingsView.tsx',
      'src/components/AnalyticsView.tsx',
    ]) {
      const src = readFileSync(resolve(process.cwd(), file), 'utf8');
      expect(src, file).toContain('SegmentedPill');
    }

    for (const file of [
      'src/components/Dashboard.tsx',
      'src/components/TransactionsView.tsx',
      'src/components/DebtsView.tsx',
      'src/components/WalletsView.tsx',
      'src/components/BudgetAnalyticsView.tsx',
      'src/components/TransactionModal.tsx',
    ]) {
      const src = readFileSync(resolve(process.cwd(), file), 'utf8');
      expect(src, file).toContain('OdometerText');
    }

    for (const file of [
      'src/components/TransactionModal.tsx',
      'src/components/DebtModal.tsx',
      'src/components/RepaymentModal.tsx',
      'src/components/WalletModal.tsx',
    ]) {
      const src = readFileSync(resolve(process.cwd(), file), 'utf8');
      expect(src, file).toContain('SaveMorphButton');
    }
  });
});
