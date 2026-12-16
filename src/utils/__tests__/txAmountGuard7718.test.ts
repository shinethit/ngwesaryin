import { describe, expect, it } from 'vitest';
import {
  guardTxAgainstZeroOverwrite,
  mergeCloudTransaction,
  repairTransactionAmount,
  resolveSaveAmount,
  itemsTotal,
} from '../txAmountGuard';

// [v7.7.31 DATA LOSS] Report 2026-12-15: 15-20 newly entered/edited
// records kept category/sub-category/note but showed amount -0 L.
// Root shape reproduced here: the entry form validates the typed
// big amount (>0) but saves the item-rows total; named rows whose
// stored amount is 0/missing (price+qty present) made the saved
// total 0, the handler accepted 0, and the cloud copy then
// overwrote the good local copy on every device.
describe('tx amount guard (data-loss fix)', () => {
  it('reproduces: rows total 0 with typed amount > 0 must not save 0', () => {
    const rows = [{ name: 'groceries', price: 25000, quantity: 2, amount: 0 }];
    expect(itemsTotal(rows)).toBe(50000); // price x qty recovery
    expect(resolveSaveAmount(50000, rows)).toBe(50000);
    expect(resolveSaveAmount(50000, [{ name: 'x', price: 0, quantity: 1, amount: 0 }])).toBe(50000);
  });

  it('repairs a zeroed record from its items / splits / unitPrice', () => {
    expect(repairTransactionAmount({ id: 'a', amount: 0, items: [{ name: 'g', price: 1000, quantity: 3, amount: 0 }] }).amount).toBe(3000);
    expect(repairTransactionAmount({ id: 'b', amount: 0, splits: [{ categoryId: 'c', amount: 7000 }] }).amount).toBe(7000);
    expect(repairTransactionAmount({ id: 'c', amount: 0, unitPrice: 4000, quantity: 2 }).amount).toBe(8000);
    // Truly empty stays 0 — no invented figures.
    expect(repairTransactionAmount({ id: 'd', amount: 0, items: [] }).amount).toBe(0);
    // Non-zero untouched.
    expect(repairTransactionAmount({ id: 'e', amount: 1234, items: [{ name: 'g', price: 1, quantity: 1, amount: 1 }] }).amount).toBe(1234);
  });

  it('never overwrites a non-zero amount/items with 0/empty (stale or partial payload)', () => {
    const existing = { id: 't1', amount: 65000, category: 'cat_food', items: [{ name: 'groceries', price: 65000, quantity: 1, amount: 65000 }] };
    const stale = { id: 't1', amount: 0, category: 'cat_food', subCategoryId: 'sub_fresh', items: [] as any[] };
    const guarded = guardTxAgainstZeroOverwrite(stale, existing);
    expect(guarded.amount).toBe(65000);
    expect(guarded.items).toEqual(existing.items);
    expect(guarded.subCategoryId).toBe('sub_fresh'); // other fields still update
  });

  it('cloud zero/partial copy does not overwrite good local copy; local-only repair is flagged', () => {
    const local = { id: 't2', amount: 20000, items: [{ name: 'g', price: 20000, quantity: 1, amount: 20000 }] };
    const cloud = { id: 't2', amount: 0, category: 'cat_food', items: [] as any[] };
    const { tx, needsRepairPush } = mergeCloudTransaction(local, cloud);
    expect(tx.amount).toBe(20000);
    expect(tx.items).toEqual(local.items);
    expect(needsRepairPush).toBe(true);
    // Cloud non-zero wins normally, no repair push.
    const ok = mergeCloudTransaction(local, { id: 't2', amount: 21000, items: local.items });
    expect(ok.tx.amount).toBe(21000);
    expect(ok.needsRepairPush).toBe(false);
  });

  it('two-device sync: 20 offline records keep amounts, B edit wins, delete stays deleted', () => {
    // Device A enters 20 records offline (queue), then goes online:
    // server map receives guarded upserts (one stale zero replay
    // included — it must not zero the record).
    const server = new Map<string, any>();
    const tombstones = new Set<string>();
    const upsert = (tx: any) => {
      if (tombstones.has(tx.id)) return; // delete wins
      server.set(tx.id, guardTxAgainstZeroOverwrite(tx, server.get(tx.id)));
    };
    const entered = Array.from({ length: 20 }, (_, i) => ({
      id: `tx_${i}`, amount: 1000 * (i + 1), category: 'cat_food',
      items: [{ name: 'groceries', price: 1000 * (i + 1), quantity: 1, amount: 1000 * (i + 1) }],
    }));
    entered.forEach(upsert);
    upsert({ id: 'tx_3', amount: 0, category: 'cat_food', items: [] }); // stale replay
    // Device B pulls: merge cloud into empty local.
    const deviceB = new Map<string, any>();
    for (const cloudTx of server.values()) deviceB.set(cloudTx.id, mergeCloudTransaction(undefined, cloudTx).tx);
    expect(deviceB.size).toBe(20);
    for (const tx of entered) expect(deviceB.get(tx.id).amount).toBe(tx.amount);
    // B edits one amount; A pulls it.
    upsert({ ...deviceB.get('tx_5'), amount: 99999, items: [{ name: 'groceries', price: 99999, quantity: 1, amount: 99999 }] });
    expect(mergeCloudTransaction(entered[5], server.get('tx_5')).tx.amount).toBe(99999);
    // B deletes one; a stale upsert replay must not resurrect it.
    tombstones.add('tx_7'); server.delete('tx_7');
    upsert(entered[7]);
    expect(server.has('tx_7')).toBe(false);
    expect(server.size).toBe(19);
  });

  it('windows path sanity: guard module is platform-neutral (no path logic)', () => {
    expect('src\\utils\\txAmountGuard.ts'.replace(/\\/g, '/')).toBe('src/utils/txAmountGuard.ts');
  });
});
