// [v7.8.1] Broken-odometer fuel entries: expense saves, consumption
// skipped, next good log resumes as baseline.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { enrichFuelLogs, calculateFuelStats } from '../vehicleAnalytics';
import type { FuelLog } from '../../types';

const log = (p: Partial<FuelLog>): FuelLog => ({
  id: 'x', vehicleId: 'v1', date: '2026-12-01', odometer: 10000, liters: 10,
  pricePerLiter: 3000, totalCost: 30000, isFullTank: true, fuelType: 'Octane 92',
  syncToExpense: true, walletId: 'w1', userId: 'u1', createdAt: 1, ...p,
});

describe('odometerBroken781', () => {
  it('broken log and resume log get no efficiency; following stretch computes', () => {
    const enriched = enrichFuelLogs([
      log({ id: 'a', date: '2026-12-01', odometer: 10000 }),
      log({ id: 'b', date: '2026-12-05', odometer: 10000, odometerBroken: true, liters: 20, totalCost: 60000 }),
      log({ id: 'c', date: '2026-12-10', odometer: 10500, liters: 25 }),
      log({ id: 'd', date: '2026-12-15', odometer: 11000, liters: 25 }),
    ]);
    const byId = Object.fromEntries(enriched.map((l) => [l.id, l]));
    expect(byId.b.calculatedEfficiency).toBeUndefined();
    expect(byId.c.calculatedEfficiency).toBeUndefined(); // resume baseline
    expect(byId.d.calculatedDistance).toBe(500);
    expect(byId.d.calculatedEfficiency).toBe(20);
  });

  it('stats still count broken expense/liters, distance excludes broken', () => {
    const stats = calculateFuelStats([
      log({ id: 'a', odometer: 10000 }),
      log({ id: 'b', date: '2026-12-05', odometer: 10000, odometerBroken: true, totalCost: 60000, liters: 20 }),
    ]);
    expect(stats.totalSpent).toBe(90000);
    expect(stats.totalLiters).toBe(30);
    expect(stats.avgEfficiency).toBe(0);
  });

  it('modal toggle disables odometer, skips validation, saves flag', () => {
    const src = readFileSync(new URL('../../components/vehicles/AddFuelModal.tsx', import.meta.url), 'utf8');
    expect(src).toContain('မိုင်းလစ် ပျက်နေသည်');
    expect(src).toContain('required={!odometerBroken}');
    expect(src).toContain('if (!odometerBroken && !isEditingSameVehicle');
    expect(src).toContain('odometerBroken,');
  });
});
