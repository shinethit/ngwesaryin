// [v7.6.64] Vehicle insurance: 30-day warning calculation.
// Pure helper tests + wiring assertions (no test renderer in this
// repo; the badge/layout is verified by renders).
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import {
  INSURANCE_WARNING_LEAD_DAYS,
  getInsuranceReminders,
  insuranceDaysRemaining,
  isInsuranceExpiringWithin30Days,
} from '../vehicleInsurance';
import type { Vehicle } from '../../types';

const MODAL_SRC = readFileSync(
  new URL('../../components/vehicles/AddVehicleModal.tsx', import.meta.url),
  'utf8',
);
const VIEW_SRC = readFileSync(
  new URL('../../components/vehicles/VehiclesView.tsx', import.meta.url),
  'utf8',
);
const NOTIF_SRC = readFileSync(
  new URL('../../components/NotificationModal.tsx', import.meta.url),
  'utf8',
);

const vehicle = (overrides: Partial<Vehicle> = {}): Vehicle =>
  ({
    id: 'veh_1',
    name: 'Crown',
    type: 'car',
    fuelType: 'Octane 92',
    currentOdometer: 1000,
    odometerUnit: 'km',
    createdAt: 0,
    ...overrides,
  }) as Vehicle;

describe('insuranceDaysRemaining', () => {
  it('counts whole days from the given today to the expiry date', () => {
    const today = new Date(2026, 10, 27);
    expect(insuranceDaysRemaining('2026-12-07', today)).toBe(10);
    expect(insuranceDaysRemaining('2026-11-27', today)).toBe(0);
    expect(insuranceDaysRemaining('2026-11-22', today)).toBe(-5);
  });

  it('returns null for blank or invalid dates', () => {
    const today = new Date(2026, 10, 27);
    expect(insuranceDaysRemaining('', today)).toBeNull();
    expect(insuranceDaysRemaining(undefined, today)).toBeNull();
    expect(insuranceDaysRemaining('not-a-date', today)).toBeNull();
    expect(insuranceDaysRemaining('2026-02-30', today)).toBeNull();
  });
});

describe('isInsuranceExpiringWithin30Days', () => {
  it('warns at exactly 30 days and inside it, including overdue', () => {
    const today = new Date(2026, 10, 27);
    expect(INSURANCE_WARNING_LEAD_DAYS).toBe(30);
    expect(isInsuranceExpiringWithin30Days('2026-12-27', today)).toBe(true);
    expect(isInsuranceExpiringWithin30Days('2026-12-01', today)).toBe(true);
    expect(isInsuranceExpiringWithin30Days('2026-11-01', today)).toBe(true);
  });

  it('does not warn beyond 30 days or without a date', () => {
    const today = new Date(2026, 10, 27);
    expect(isInsuranceExpiringWithin30Days('2026-12-28', today)).toBe(false);
    expect(isInsuranceExpiringWithin30Days('2027-06-01', today)).toBe(false);
    expect(isInsuranceExpiringWithin30Days('', today)).toBe(false);
  });
});

describe('getInsuranceReminders', () => {
  const today = '2026-11-27';

  it('emits overdue and expiring-soon reminders, soonest first', () => {
    const reminders = getInsuranceReminders(
      [
        vehicle({ id: 'v_far', insuranceExpiryDate: '2027-06-01' }),
        vehicle({ id: 'v_soon', insuranceExpiryDate: '2026-12-05', insuranceCompany: 'MI' }),
        vehicle({ id: 'v_over', insuranceExpiryDate: '2026-11-20', insurancePolicyNumber: 'P1' }),
        vehicle({ id: 'v_none' }),
      ],
      today,
    );
    expect(reminders.map((r) => r.vehicleId)).toEqual(['v_over', 'v_soon']);
    expect(reminders[0].band).toBe('overdue');
    expect(reminders[0].daysUntilExpiry).toBe(-7);
    expect(reminders[1].band).toBe('expiring_soon');
    expect(reminders[1].daysUntilExpiry).toBe(8);
    expect(reminders[1].insuranceCompany).toBe('MI');
  });

  it('uses stable ids per vehicle + expiry date', () => {
    const reminders = getInsuranceReminders(
      [vehicle({ id: 'v1', insuranceExpiryDate: '2026-12-05' })],
      today,
    );
    expect(reminders[0].id).toBe('notif_insurance_v1_2026-12-05');
  });
});

describe('insurance wiring', () => {
  it('AddVehicleModal collects company, policy number and expiry date', () => {
    expect(MODAL_SRC).toContain('insuranceCompany');
    expect(MODAL_SRC).toContain('insurancePolicyNumber');
    expect(MODAL_SRC).toContain('insuranceExpiryDate');
    expect(MODAL_SRC).toContain('၃၀ ရက်');
  });

  it('VehiclesView shows the 30-day warning badge', () => {
    expect(VIEW_SRC).toContain('insuranceDaysRemaining');
    expect(VIEW_SRC).toContain('အာမခံ');
  });

  it('VehiclesView uses the shared warning-lead constant, not a hardcoded 30', () => {
    // [v7.6.64 repair] Behaviour identical (the constant IS 30);
    // the view must import it, not redefine or hardcode it.
    expect(VIEW_SRC).toContain('INSURANCE_WARNING_LEAD_DAYS');
    expect(VIEW_SRC).toContain('days <= INSURANCE_WARNING_LEAD_DAYS');
    expect(VIEW_SRC).not.toContain('days <= 30');
  });

  it('NotificationModal adds insurance reminders without touching getExpiryReminders', () => {
    expect(NOTIF_SRC).toContain('getInsuranceReminders(vehicles, todayStr)');
    expect(NOTIF_SRC).toContain("getExpiryReminders(maintenanceLogs, debts, todayStr)");
  });
});
