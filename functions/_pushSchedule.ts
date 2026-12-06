// Pure schedule & urgent-alert evaluation helpers for the P2 Web Push Cron.

export interface LocalDateTimeParts {
  dateStr: string;
  hour: number;
  minute: number;
  minutesOfDay: number;
}

export function getLocalDateTimeFromOffset(
  nowMs: number,
  utcOffsetMinutes: number,
): LocalDateTimeParts {
  const safeOffset = Number.isFinite(utcOffsetMinutes) ? utcOffsetMinutes : 390; // default MMT UTC+6:30
  const local = new Date(nowMs + safeOffset * 60_000);
  const y = local.getUTCFullYear();
  const m = String(local.getUTCMonth() + 1).padStart(2, '0');
  const d = String(local.getUTCDate()).padStart(2, '0');
  const hour = local.getUTCHours();
  const minute = local.getUTCMinutes();
  return {
    dateStr: `${y}-${m}-${d}`,
    hour,
    minute,
    minutesOfDay: hour * 60 + minute,
  };
}

export function isDailyPushWindowDue(params: {
  enabled: boolean;
  targetHour: number;
  targetMinute: number;
  localNow: LocalDateTimeParts;
  lastDailyPushDate?: string;
  windowMinutes?: number;
}): boolean {
  if (!params.enabled) return false;
  if (params.lastDailyPushDate === params.localNow.dateStr) return false;
  const targetMin = (Number(params.targetHour) || 0) * 60 + (Number(params.targetMinute) || 0);
  const diff = params.localNow.minutesOfDay - targetMin;
  const maxWin = params.windowMinutes ?? 90;
  return diff >= 0 && diff < maxWin;
}

export function isDigestWindowDue(params: {
  localNow: LocalDateTimeParts;
  lastAlertDigestDate?: string;
}): boolean {
  if (params.lastAlertDigestDate === params.localNow.dateStr) return false;
  return params.localNow.minutesOfDay >= 9 * 60 && params.localNow.minutesOfDay < 12 * 60;
}

function parseYmdUtcMidnightMs(dateStr: string): number | null {
  if (typeof dateStr !== 'string') return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(dateStr.trim());
  if (!m) return null;
  return Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
}

export function countUrgentAlertsForPush(params: {
  todayStr: string;
  debts: Array<Record<string, any>>;
  vehicles: Array<Record<string, any>>;
  maintenanceLogs: Array<Record<string, any>>;
}): { totalUrgent: number; urgentDebts: number; urgentVehicles: number } {
  const todayMs = parseYmdUtcMidnightMs(params.todayStr);
  if (todayMs === null) return { totalUrgent: 0, urgentDebts: 0, urgentVehicles: 0 };

  let urgentDebts = 0;
  for (const debt of params.debts || []) {
    if (!debt || debt.status !== 'active' || !debt.dueDate) continue;
    const remaining = Number(debt.totalAmount || 0) - Number(debt.paidAmount || 0);
    if (!Number.isFinite(remaining) || remaining <= 0) continue;
    const dueMs = parseYmdUtcMidnightMs(String(debt.dueDate));
    if (dueMs === null) continue;
    const diffDays = Math.round((dueMs - todayMs) / 86400000);
    if (diffDays <= 3) urgentDebts++;
  }

  let urgentVehicles = 0;
  for (const v of params.vehicles || []) {
    if (!v || !v.insuranceExpiryDate) continue;
    const expMs = parseYmdUtcMidnightMs(String(v.insuranceExpiryDate));
    if (expMs === null) continue;
    const diffDays = Math.round((expMs - todayMs) / 86400000);
    if (diffDays <= 7) urgentVehicles++;
  }

  for (const log of params.maintenanceLogs || []) {
    if (!log || !log.date) continue;
    const days = Number(log.expectedLifespanDays || 0);
    if (!Number.isFinite(days) || days <= 0) continue;
    const startMs = parseYmdUtcMidnightMs(String(log.date));
    if (startMs === null) continue;
    const expMs = startMs + days * 86400000;
    const diffDays = Math.round((expMs - todayMs) / 86400000);
    if (diffDays <= 7) urgentVehicles++;
  }

  return {
    totalUrgent: urgentDebts + urgentVehicles,
    urgentDebts,
    urgentVehicles,
  };
}
