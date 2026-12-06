import { useEffect, useState } from 'react';
import { getLocalDateString } from './dateUtils';

export const DAILY_REMINDER_CONFIG_KEY = 'ngwe_daily_reminder_config';
export const DAILY_REMINDER_LAST_SENT_KEY = 'ngwe_daily_reminder_last_sent';
export const DAILY_REMINDER_CHANGED_EVENT = 'ngwe:daily-reminder-changed';

export interface DailyReminderConfig {
  enabled: boolean;
  hour: number;
  minute: number;
  skipIfLoggedToday: boolean;
}

export const DEFAULT_DAILY_REMINDER_CONFIG: DailyReminderConfig = {
  enabled: true,
  hour: 21,
  minute: 0,
  skipIfLoggedToday: true,
};

function clampInt(value: unknown, min: number, max: number, fallback: number): number {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  const rounded = Math.trunc(n);
  if (rounded < min || rounded > max) return fallback;
  return rounded;
}

export function normalizeDailyReminderConfig(raw: unknown): DailyReminderConfig {
  if (!raw || typeof raw !== 'object') return { ...DEFAULT_DAILY_REMINDER_CONFIG };
  const obj = raw as Record<string, unknown>;
  return {
    enabled: typeof obj.enabled === 'boolean' ? obj.enabled : DEFAULT_DAILY_REMINDER_CONFIG.enabled,
    hour: clampInt(obj.hour, 0, 23, DEFAULT_DAILY_REMINDER_CONFIG.hour),
    minute: clampInt(obj.minute, 0, 59, DEFAULT_DAILY_REMINDER_CONFIG.minute),
    skipIfLoggedToday:
      typeof obj.skipIfLoggedToday === 'boolean'
        ? obj.skipIfLoggedToday
        : DEFAULT_DAILY_REMINDER_CONFIG.skipIfLoggedToday,
  };
}

export function readDailyReminderConfig(): DailyReminderConfig {
  try {
    if (typeof localStorage === 'undefined') return { ...DEFAULT_DAILY_REMINDER_CONFIG };
    const raw = localStorage.getItem(DAILY_REMINDER_CONFIG_KEY);
    if (!raw) return { ...DEFAULT_DAILY_REMINDER_CONFIG };
    return normalizeDailyReminderConfig(JSON.parse(raw));
  } catch {
    return { ...DEFAULT_DAILY_REMINDER_CONFIG };
  }
}

export function writeDailyReminderConfig(patch: Partial<DailyReminderConfig>): DailyReminderConfig {
  const next = normalizeDailyReminderConfig({ ...readDailyReminderConfig(), ...patch });
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(DAILY_REMINDER_CONFIG_KEY, JSON.stringify(next));
    }
    if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
      window.dispatchEvent(new CustomEvent(DAILY_REMINDER_CHANGED_EVENT, { detail: next }));
    }
  } catch {
    // ignore storage errors
  }
  return next;
}

export function readLastDailyReminderDate(): string | null {
  try {
    if (typeof localStorage === 'undefined') return null;
    return localStorage.getItem(DAILY_REMINDER_LAST_SENT_KEY);
  } catch {
    return null;
  }
}

export function writeLastDailyReminderDate(dateStr: string): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(DAILY_REMINDER_LAST_SENT_KEY, dateStr);
    }
  } catch {
    // ignore
  }
}

export function formatReminderTime(hour: number, minute: number): string {
  return `${String(clampInt(hour, 0, 23, 21)).padStart(2, '0')}:${String(clampInt(minute, 0, 59, 0)).padStart(2, '0')}`;
}

export function evaluateDailyReminderSchedule(params: {
  config: DailyReminderConfig;
  now?: Date;
  lastSentDateStr: string | null;
  transactionsTodayCount: number;
  permission: NotificationPermission | 'unsupported';
}): { due: boolean; todayStr: string; delayMsToNext: number } {
  const now = params.now ?? new Date();
  const todayStr = getLocalDateString(now);
  const targetToday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    params.config.hour,
    params.config.minute,
    0,
    0,
  );
  const nowMs = now.getTime();
  let delayMsToNext = targetToday.getTime() - nowMs;
  if (delayMsToNext <= 0) {
    const targetTomorrow = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() + 1,
      params.config.hour,
      params.config.minute,
      0,
      0,
    );
    delayMsToNext = Math.max(1000, targetTomorrow.getTime() - nowMs);
  }

  const pastTargetToday = nowMs >= targetToday.getTime();
  const alreadySentToday = params.lastSentDateStr === todayStr;
  const skippedDueToActivity = params.config.skipIfLoggedToday && params.transactionsTodayCount > 0;
  const due =
    params.permission === 'granted' &&
    params.config.enabled &&
    pastTargetToday &&
    !alreadySentToday &&
    !skippedDueToActivity;

  return { due, todayStr, delayMsToNext };
}

export function useDailyReminderConfig(): [DailyReminderConfig, (patch: Partial<DailyReminderConfig>) => void] {
  const [config, setConfig] = useState<DailyReminderConfig>(() => readDailyReminderConfig());

  useEffect(() => {
    const refresh = () => setConfig(readDailyReminderConfig());
    window.addEventListener(DAILY_REMINDER_CHANGED_EVENT, refresh);
    window.addEventListener('ngwe:storage-scope-changed', refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener(DAILY_REMINDER_CHANGED_EVENT, refresh);
      window.removeEventListener('ngwe:storage-scope-changed', refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);

  const update = (patch: Partial<DailyReminderConfig>) => {
    setConfig(writeDailyReminderConfig(patch));
  };
  return [config, update];
}
