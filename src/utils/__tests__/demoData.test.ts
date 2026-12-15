import { describe, expect, it } from 'vitest';
import { buildDemoData, isDemoId, stripDemo } from '../demoData';

describe('demoData', () => {
  it('builds prefixed sample records with agreeing wallet balances', () => {
    const demo = buildDemoData(new Date(2026, 11, 15));
    expect(demo.wallets).toHaveLength(2);
    expect(demo.transactions.length).toBeGreaterThanOrEqual(15);
    expect(demo.budgets).toHaveLength(1);
    expect(demo.debts).toHaveLength(1);
    for (const list of [demo.wallets, demo.transactions, demo.budgets, demo.debts]) {
      for (const item of list) expect(isDemoId(item.id)).toBe(true);
    }
    for (const w of demo.wallets) {
      const sum = demo.transactions
        .filter((t) => t.walletId === w.id)
        .reduce((s, t) => s + (t.type === 'income' ? t.amount : -t.amount), 0);
      expect(w.balance).toBe(sum);
    }
  });

  it('stripDemo removes only demo ids', () => {
    expect(stripDemo([{ id: 'demo_tx_1' }, { id: 'real1' }])).toEqual([{ id: 'real1' }]);
  });
});
