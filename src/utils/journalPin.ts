import { generateSalt, hashPin, verifyPin } from './pinHash';
import { safeGetItem, safeRemoveItem, safeSetItem } from './storage';

// [v7.7.13] Journal-only PIN (separate from the app PIN): set,
// change or remove it inside Daily Notes. Stored ONLY as a
// PBKDF2 hash + salt in per-device local storage — never
// plaintext, never synced, works for guest and signed-in alike.
// It is a screen lock for the journal section only; entries,
// sync and owner-only rules are untouched.

export const JOURNAL_PIN_KEY = 'ngwe_journal_pin';

export interface JournalPinRecord { hash: string; salt: string; }

export function loadJournalPin(): JournalPinRecord | null {
  try {
    const raw = safeGetItem(JOURNAL_PIN_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<JournalPinRecord>;
    if (typeof parsed.hash === 'string' && parsed.hash && typeof parsed.salt === 'string' && parsed.salt) {
      return { hash: parsed.hash, salt: parsed.salt };
    }
    return null;
  } catch { return null; }
}

export async function setJournalPin(pin: string): Promise<JournalPinRecord> {
  const salt = generateSalt();
  const hash = await hashPin(pin, salt);
  const record = { hash, salt };
  safeSetItem(JOURNAL_PIN_KEY, JSON.stringify(record));
  return record;
}

export function clearJournalPin(): void {
  try { safeRemoveItem(JOURNAL_PIN_KEY); } catch { /* screen lock only */ }
}

export async function verifyJournalPin(pin: string, record: JournalPinRecord): Promise<boolean> {
  try { return await verifyPin(pin, record.salt, record.hash); } catch { return false; }
}

export function isValidJournalPin(pin: string): boolean {
  return /^\d{4,8}$/.test(pin);
}
