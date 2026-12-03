// [v7.6.75 2-F3 + 2-F4] Entry-form field visibility / language.
//
// Source-text assertions (the repo pattern: components have no test
// renderer; field presence is verified by renders). Source reads
// use `new URL` — NO path comparisons.
//
// Locked in here:
// - 2-F3: the record-level Shop Name field is gated off on the
//   transfer form (the transfer handler rebuilds both legs without
//   a shop name, so a visible field would silently discard input),
//   exactly as it already is on the income form and while split is
//   on. The typed value stays in state, never cleared.
// - 2-F4: the shopping-list Price placeholder is lang-conditional
//   ("ဈေး" in MY, "Price" in EN) in both places it was hardcoded
//   Burmese — the general shopping rows and the vehicle-service
//   rows — matching the split-row placeholder, which already was.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';

const read = (rel: string) =>
  readFileSync(new URL(rel, import.meta.url), 'utf8');
const MODAL_SRC = read('../../components/TransactionModal.tsx');
const SHOPPING_SRC = read('../../components/transaction-modal/ShoppingItemsSection.tsx');
const SPLIT_SRC = read('../../components/transaction-modal/SplitEditor.tsx');

describe('Shop Name field hidden on the transfer form (v7.6.75 2-F3)', () => {
  it('the record-level shop gate excludes transfer categories', () => {
    expect(MODAL_SRC).toContain(
      'entryModel === "general" && !splitEnabled && !isIncomeForm && !isTransferCategory',
    );
  });

  it('the shop label sits under that gate (split-off and income exclusions intact)', () => {
    const labelIdx = MODAL_SRC.indexOf('ဆိုင်အမည် (Shop Name)');
    expect(labelIdx).toBeGreaterThan(-1);
    const gateWindow = MODAL_SRC.slice(Math.max(0, labelIdx - 2000), labelIdx);
    expect(gateWindow).toContain('!splitEnabled');
    expect(gateWindow).toContain('!isIncomeForm');
    expect(gateWindow).toContain('!isTransferCategory');
  });
});

describe('shopping-list Price placeholder is lang-aware (v7.6.75 2-F4)', () => {
  it('the general shopping rows use the lang-conditional placeholder', () => {
    expect(SHOPPING_SRC).toContain("placeholder={lang === 'my' ? 'ဈေး' : 'Price'}");
    expect(SHOPPING_SRC).not.toContain('placeholder="ဈေး"');
  });

  it('the vehicle-service rows use the same lang-conditional placeholder', () => {
    expect(MODAL_SRC).toContain("placeholder={lang === 'my' ? 'ဈေး' : 'Price'}");
    expect(MODAL_SRC).not.toContain('placeholder="ဈေး"');
  });

  it('the split-row placeholder (the reference pattern) is unchanged', () => {
    expect(SPLIT_SRC).toContain("placeholder={lang === 'my' ? 'ဈေး' : 'Price'}");
  });
});
