import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { baseTxId, dedupeVersionedTransactions, mergeCloudTransaction } from '../txAmountGuard';

describe('shop duplicate regression', () => {
  it('local tx_1 + cloud tx_1_v2 collapse to one row, newest wins, shopName kept', () => {
    const local = { id: 'tx_1', amount: 5000, version: 1, shopName: 'ဆိုင်သစ်' };
    const cloud = { id: 'tx_1_v2', amount: 5000, version: 2, shopName: 'ဆိုင်သစ်' };
    const out = dedupeVersionedTransactions([local, cloud]);
    expect(out).toHaveLength(1);
    expect(out[0].id).toBe('tx_1');
    expect(out[0].version).toBe(2);
    expect(out[0].shopName).toBe('ဆိုင်သစ်');
  });

  it('three attempts (tx_1, _v2, _v3) collapse to the _v3 row', () => {
    const out = dedupeVersionedTransactions([
      { id: 'tx_1', amount: 100, version: 1 },
      { id: 'tx_1_v2', amount: 100, version: 2 },
      { id: 'tx_1_v3', amount: 200, version: 3 },
      { id: 'tx_2', amount: 300, version: 1 },
    ]);
    expect(out).toHaveLength(2);
    expect(out[0]).toMatchObject({ id: 'tx_1', amount: 200, version: 3 });
    expect(out[1].id).toBe('tx_2');
  });

  it('baseTxId strips only trailing _vN', () => {
    expect(baseTxId('tx_abc_v12')).toBe('tx_abc');
    expect(baseTxId('tx_abc')).toBe('tx_abc');
    expect(baseTxId('demo_tx_1')).toBe('demo_tx_1');
  });

  it('merge keeps local shopName/source when old cloud row lacks them and flags repair', () => {
    const { tx, needsRepairPush } = mergeCloudTransaction(
      { id: 'tx_1', amount: 5000, shopName: 'ဆိုင်', source: 'အမေ' },
      { id: 'tx_1', amount: 5000 },
    );
    expect(tx.shopName).toBe('ဆိုင်');
    expect(tx.source).toBe('အမေ');
    expect(needsRepairPush).toBe(true);
  });

  it('server carries shopName/source through INSERT and hydrate', () => {
    const ledger = readFileSync('server/src/routes/ledger.ts', 'utf8');
    expect(ledger).toContain('shop_name, source_enc, source_iv_tag');
    expect(ledger).toContain('shopName: r.shop_name || undefined');
    expect(ledger).toContain("id: String(r.id).replace(/_v\\d+$/, '')");
    const migration = readFileSync('server/sql/006_shop_name.sql', 'utf8');
    expect(migration).toContain('ADD COLUMN IF NOT EXISTS shop_name TEXT');
  });
});
