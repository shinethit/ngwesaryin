// [v7.6.64] Vehicle insurance — pure date math for the 30-day
// warning. The insurance fields live on the Vehicle record itself
// (company / policy number / expiry date) and sync through the
// existing vehicle store path; this helper only decides whether a
// warning is due. Dates are local YYYY-MM-DD; never a UTC parse,
// so an expiry date never shifts a day either side of 06:30 MMT.

/** The ONE lead-time constant — never hardcoded anywhere else. */
export const INSURANCE_WARNING_LEAD_DAYS = 30;

function parseLocalDate(value: string): Date | null {
  if (typeof value !== 'string') return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (!m) return null;
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  const date = new Date(y, mo - 1, d);
  if (date.getFullYear() !== y || date.getMonth() !== mo - 1 || date.getDate() !== d) {
    return null;
  }
  return date;
}

function fmtLocal(d: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

function normalizeToday(today: string | Date): Date | null {
  if (today instanceof Date) {
    if (Number.isNaN(today.getTime())) return null;
    return parseLocalDate(fmtLocal(today));
  }
  return parseLocalDate(today);
}

/**
 * Whole days from today to the expiry date: negative = already
 * expired, 0 = expires today, positive = days remaining. null when
 * the expiry date is blank or not a real calendar date.
 */
export function insuranceDaysRemaining(
  expiryDate: string | undefined | null,
  today: string | Date,
): number | null {
  const expiry = parseLocalDate(expiryDate ?? '');
  const todayDate = normalizeToday(today);
  if (!expiry || !todayDate) return null;
  return Math.round((expiry.getTime() - todayDate.getTime()) / 86400000);
}

/**
 * True when the insurance expires within the next 30 days
 * (inclusive) or is already expired: 0..30 days remaining, plus
 * overdue dates, so an expired policy keeps warning until its
 * expiry date is updated. Blank / invalid dates never warn.
 */
export function isInsuranceExpiringWithin30Days(
  expiryDate: string | undefined | null,
  today: string | Date,
): boolean {
  const days = insuranceDaysRemaining(expiryDate, today);
  return days !== null && days <= INSURANCE_WARNING_LEAD_DAYS;
}

export interface InsuranceReminderInput {
  id: string;
  name?: string;
  plateNumber?: string;
  insuranceCompany?: string;
  insurancePolicyNumber?: string;
  insuranceExpiryDate?: string;
}

export interface InsuranceReminder {
  id: string;
  vehicleId: string;
  vehicleName: string;
  expiryDate: string;
  daysUntilExpiry: number;
  band: 'overdue' | 'expiring_soon';
  insuranceCompany?: string;
  insurancePolicyNumber?: string;
}

/**
 * One reminder per vehicle whose insurance expiry is within 30
 * days or already past, soonest first (most overdue first).
 * Vehicles with no / invalid expiry date produce nothing.
 */
export function getInsuranceReminders(
  vehicles: readonly InsuranceReminderInput[],
  today: string | Date,
): InsuranceReminder[] {
  const out: InsuranceReminder[] = [];
  for (const v of vehicles || []) {
    if (!v || typeof v.id !== 'string' || !v.id) continue;
    if (!v.insuranceExpiryDate) continue;
    const days = insuranceDaysRemaining(v.insuranceExpiryDate, today);
    if (days === null || days > INSURANCE_WARNING_LEAD_DAYS) continue;
    out.push({
      id: `notif_insurance_${v.id}_${v.insuranceExpiryDate}`,
      vehicleId: v.id,
      vehicleName: v.name || v.plateNumber || '',
      expiryDate: v.insuranceExpiryDate,
      daysUntilExpiry: days,
      band: days < 0 ? 'overdue' : 'expiring_soon',
      insuranceCompany: v.insuranceCompany || undefined,
      insurancePolicyNumber: v.insurancePolicyNumber || undefined,
    });
  }
  out.sort((a, b) => a.daysUntilExpiry - b.daysUntilExpiry);
  return out;
}
