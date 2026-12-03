// [v7.6.75 3-F3] remindersStillNeedingDetails: the badge-promised
// names, including transaction-only names with no shop record.
// Pure-function tests — no DOM, no filesystem-path comparisons.
import { describe, it, expect } from 'vitest';
import {
  addShopDetailReminder,
  remindersStillNeedingDetails,
  loadShopDetailReminders,
} from '../shopDetailsReminders';

// The module reads window.localStorage lazily; stub the same minimal
// window the existing shopDetailsReminders.test.ts uses.
const store = new Map<string, string>();
(globalThis as any).window = {
  localStorage: {
    getItem: (k: string) => (store.has(k) ? store.get(k)! : null),
    setItem: (k: string, v: string) => {
      store.set(k, v);
    },
    removeItem: (k: string) => {
      store.delete(k);
    },
  },
  dispatchEvent: () => true,
  addEventListener: () => {},
  removeEventListener: () => {},
};

function reminders(names: string[]) {
  store.clear();
  for (const n of names) addShopDetailReminder(n);
  return loadShopDetailReminders();
}

describe('remindersStillNeedingDetails', () => {
  it('keeps a transaction-only name with no shop record at all', () => {
    const kept = remindersStillNeedingDetails(reminders(['Denko Station']), []);
    expect(kept.map((r) => r.shopName)).toEqual(['Denko Station']);
  });

  it('keeps a name whose only record has no phone/address', () => {
    const kept = remindersStillNeedingDetails(reminders(['Denko Station']), [
      { name: 'Denko Station', phone: '', address: '' },
    ]);
    expect(kept).toHaveLength(1);
  });

  it('drops a name whose record has a phone', () => {
    const kept = remindersStillNeedingDetails(reminders(['Denko Station']), [
      { name: 'Denko Station', phone: '09123456789', address: '' },
    ]);
    expect(kept).toHaveLength(0);
  });

  it('drops a name whose record has an address only', () => {
    const kept = remindersStillNeedingDetails(reminders(['Denko Station']), [
      { name: 'Denko Station', phone: '', address: 'No. 1, Main Rd' },
    ]);
    expect(kept).toHaveLength(0);
  });

  it('keeps a menu-only record (phone/address only count as details)', () => {
    const kept = remindersStillNeedingDetails(reminders(['Denko Station']), [
      { name: 'Denko Station', phone: '', address: '', items: [{ name: 'Rice' }] },
    ]);
    expect(kept).toHaveLength(1);
  });

  it('matches by folded name: whitespace runs and Myanmar digits fold', () => {
    const kept = remindersStillNeedingDetails(
      reminders(['Shop ၇', 'Denko  Station']),
      [
        { name: 'Shop 7', phone: '09123456789' },
        { name: 'Denko Station', phone: '', address: '' },
      ]
    );
    expect(kept.map((r) => r.shopName)).toEqual(['Denko  Station']);
  });

  it('checks both lists: details on either side resolve the reminder', () => {
    const rs = reminders(['Denko Station']);
    const kept = remindersStillNeedingDetails(rs, [
      { name: 'Other Shop', phone: '' },
      { name: 'Denko Station', phone: '09123456789' },
    ]);
    expect(kept).toHaveLength(0);
  });
});
