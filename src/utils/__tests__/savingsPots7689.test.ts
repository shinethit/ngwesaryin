// [v7.6.89] Savings-pot wallet path + fill-details landing.
// Pure-rule tests for the pot-contribution append, and source
// pins (no test renderer in this repo; vitest node env) for the
// wallet-side send-to-pot reuse and the state-carried shop-form
// deep-link. Sources are read via new URL(..., import.meta.url)
// with CRLF normalisation: NO path comparisons, so no Windows
// separator risk.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import {
  getSavedAmount,
  withPotContribution,
  type SavingsPot,
  type SavingsPotContribution,
} from '../savingsPots';

const readSrc = (rel: string): string =>
  readFileSync(new URL(rel, import.meta.url), 'utf8').replace(/\r\n/g, '\n');

function pot(partial: Partial<SavingsPot> = {}): SavingsPot {
  return {
    id: 'pot_1',
    name: 'Test Pot',
    targetAmount: 100000,
    createdAt: 1000,
    contributions: [],
    ...partial,
  };
}

function contribution(amount: number): SavingsPotContribution {
  return { id: 'e1', amount, type: 'in', date: '2026-12-08' };
}

describe('withPotContribution', () => {
  it('appends the contribution and the derived saved amount follows', () => {
    const next = withPotContribution([pot()], 'pot_1', contribution(5000));
    expect(next[0].contributions).toHaveLength(1);
    expect(getSavedAmount(next[0])).toBe(5000);
    // The input list is not mutated.
    expect(getSavedAmount(pot())).toBe(0);
  });

  it('never appends to an archived pot or a missing pot', () => {
    const archived = pot({ archived: true });
    expect(withPotContribution([archived], 'pot_1', contribution(5000))[0].contributions).toEqual([]);
    expect(withPotContribution([pot()], 'pot_missing', contribution(5000))[0].contributions).toEqual([]);
  });

  it('keeps other pots untouched', () => {
    const next = withPotContribution([pot(), pot({ id: 'pot_2' })], 'pot_2', contribution(7000));
    expect(next[0].contributions).toEqual([]);
    expect(next[1].contributions).toHaveLength(1);
  });
});

describe('wallet-side send-to-pot reuse pins (v7.6.89)', () => {
  it('App runs the shared builder + creation machinery, then appends the contribution', () => {
    const src = readSrc('../../App.tsx');
    expect(src).toContain('handleSendWalletToPot');
    expect(src).toContain('buildPotTransferTransaction');
    expect(src).toContain('handleCreatePotTransfer');
    expect(src).toContain('withPotContribution');
    expect(src).toContain('SAVINGS_POTS_STORAGE_KEY');
    expect(src).toContain('SAVINGS_POTS_CLOUD_FIELD');
    expect(src).toContain('onSendToPot={handleSendWalletToPot}');
  });

  it('WalletsView offers "အိုးထဲ ပို့မည်" per wallet card and reuses the callback', () => {
    const src = readSrc('../../components/WalletsView.tsx');
    expect(src).toContain("pick('အိုးထဲ ပို့မည်', 'Send to pot', lang)");
    expect(src).toContain('data-pot-send-open');
    expect(src).toContain('data-pot-send-select');
    expect(src).toContain('data-pot-send-confirm');
    expect(src).toContain('onSendToPot');
    expect(src).toContain('loadLocalSavingsPots');
  });

  it('SavingsPots states the transfer truth in the heading and the choice before save', () => {
    const src = readSrc('../../components/SavingsPots.tsx');
    expect(src).toContain('ပိုက်ဆံအိတ် ရွေးလျှင် ထိုပိုက်ဆံအိတ်ထဲက ငွေ တကယ် အိုးထဲ ရောက်သွားသည်');
    expect(src).toContain('data-pot-entry-mode');
    expect(src).toContain('data-pot-mode="tracking"');
    expect(src).toContain('data-pot-mode="transfer"');
    expect(src).toContain("pick('ခြေရာခံခြင်းသာ (ပိုက်ဆံအိတ် မထိပါ)', 'Tracking only (no wallet)', lang)");
    expect(src).toContain('SAVINGS_POTS_CHANGED_EVENT');
    // The misleading heading text is gone; the delete confirm
    // (deleting a pot touches no wallet) keeps its own wording.
    expect(src).not.toContain('စုငွေအိုးက တိုးတက်မှုကို ခြေရာခံခြင်းသာ');
  });

  it('the entry form default stays tracking-only (empty wallet id on open)', () => {
    const src = readSrc('../../components/SavingsPots.tsx');
    expect(src).toContain("setEntryWalletId('')");
  });
});

describe('fill-details landing pins (v7.6.89)', () => {
  it('App carries the pending shop name in state and ShopsView consumes it', () => {
    const app = readSrc('../../App.tsx');
    expect(app).toContain('pendingShopFormName');
    expect(app).toContain('openShopFormForName');
    expect(app).toContain('onConsumePendingShopFormName');
    expect(app).toContain('pendingShopFormName={pendingShopFormName}');
    // The lost-event race is gone from App: no synchronous
    // dispatch next to the tab switch in either Fill-now path.
    expect(app).not.toContain('dispatchOpenShopForm');
    const shops = readSrc('../../components/ShopsView.tsx');
    expect(shops).toContain('pendingShopFormName');
    expect(shops).toContain('openShopFormForName');
    expect(shops).toContain('onConsumePendingShopFormName');
  });

  it('the shared landing still prefers the user\'s own record, then the public directory', () => {
    const shops = readSrc('../../components/ShopsView.tsx');
    expect(shops).toContain('findShopByName(myShopsList, shopName) ?? findShopByName(publicShops, shopName)');
    expect(shops).toContain('ngwe:open-shop-form');
  });

  it('the prompt system itself is unchanged: Later / Not now still use reminders', () => {
    const app = readSrc('../../App.tsx');
    expect(app).toContain('addShopDetailReminder');
    expect(app).toContain('dismissShopDetailReminder');
  });
});
