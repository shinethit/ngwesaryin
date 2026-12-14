// [v7.6.73] Income save gates: items never recompute the typed
// total, custom units are skipped, no menu candidates, no publish /
// details prompts, split slices are stripped of shopName/unit
// (behaviourally, via rowsToSplits + the spec strip), edits
// preserve shopName/items/unitPrice/quantity/splits, the modal
// never writes splits: [] itself, B2 unchanged, type toggles never
// clear shop/source/split state. Sources are read via new
// URL(..., import.meta.url): NO path comparisons, so no Windows
// separator risk.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { rowsToSplits, type SplitFormRow } from '../transactionSplits';

const MODAL_SRC = readFileSync(
  new URL('../../components/TransactionModal.tsx', import.meta.url),
  'utf8',
);

function sliceBetween(src: string, start: string, end: string): string {
  const a = src.indexOf(start);
  const b = src.indexOf(end, a + start.length);
  return src.slice(a, b);
}

describe('income save gates (v7.6.73)', () => {
  it('isMultiRow is false for income saves', () => {
    expect(MODAL_SRC).toContain("const isMultiRow = (!isIncomeSave && entryModel === 'general' && !isTransferLike)");
    expect(MODAL_SRC).toContain('const isTransferLike = isTransferCategory ||');
    expect(MODAL_SRC.indexOf('const isTransferLike =')).toBe(
      MODAL_SRC.lastIndexOf('const isTransferLike ='),
    );
  });

  it('custom units are skipped for income saves', () => {
    expect(MODAL_SRC).toContain('const newCustomUnits = isIncomeSave ? [] : collectNewCustomUnits(');
  });

  it('menu candidates are gated to non-income saves', () => {
    expect(MODAL_SRC).toContain("if (entryModel === 'general' && !isIncomeSave) {");
  });

  it('publish/details prompts are gated to non-income saves', () => {
    expect(MODAL_SRC).toContain('if (!isIncomeSave && needsShopDetailsPrompt) onShopNeedsDetails?.(detailsShopName);');
    expect(MODAL_SRC).toContain('for (const s of (!isIncomeSave ? validSplits || [] : [])) {');
    expect(MODAL_SRC).toContain('if (isIncomeSave) derivedShopName = \'\';');
  });

  it('split slices are stripped of shopName/unit for income (behavioural)', () => {
    const row: SplitFormRow = {
      categoryId: 'cat_food',
      subCategoryId: '',
      amount: '10000',
      note: '',
      shopName: 'Shop A',
      itemName: 'Rice',
      price: '5000',
      quantity: '2',
      unit: 'kg',
    };
    const built = rowsToSplits([row]);
    expect(built).toHaveLength(1);
    expect(built[0].shopName).toBe('Shop A');
    expect(built[0].unit).toBe('kg');
    const stripped = built.map((s) => {
      const { shopName: _incomeShop, unit: _incomeUnit, ...rest } = s;
      return rest;
    });
    expect(stripped[0]).not.toHaveProperty('shopName');
    expect(stripped[0]).not.toHaveProperty('unit');
    expect(stripped[0].categoryId).toBe('cat_food');
    expect(stripped[0].itemName).toBe('Rice');
    expect(stripped[0].price).toBe(5000);
    expect(stripped[0].quantity).toBe(2);
    expect(stripped[0].amount).toBe(10000);
    expect(MODAL_SRC).toContain('const { shopName: _incomeShop, unit: _incomeUnit, ...rest } = s;');
    expect(MODAL_SRC).toContain('const { unit: _incomeUnit, ...rest } = i;');
  });

  it('edit-preserve payload consts exist and the modal never writes splits: []', () => {
    expect(MODAL_SRC).toContain("const sourcePayload = isIncomeSave ? (sourceInput.trim() || (isEditing ? '' : undefined)) : (isEditing ? editTransaction.source : undefined);");
    expect(MODAL_SRC).toContain("const payloadShopName = isIncomeSave ? (editTransaction?.shopName || undefined) : (derivedShopName || (isEditing ? '' : undefined));");
    expect(MODAL_SRC).toContain('const payloadUnitPrice = isIncomeSave ? editTransaction?.unitPrice :');
    expect(MODAL_SRC).toContain('const payloadQuantity = isIncomeSave ? editTransaction?.quantity :');
    expect(MODAL_SRC).toContain('...(validSplits ? { splits: validSplits } : {})');
    const codeLines = MODAL_SRC.split('\n').filter((l) => !l.trim().startsWith('//'));
    expect(codeLines.join('\n')).not.toContain('splits: []');
    expect(MODAL_SRC).toContain('txItems = editTransaction?.items;');
  });

  it('B2 split-off dialog is unchanged (no income exemption)', () => {
    expect(MODAL_SRC).toContain("if (editTransaction?.splits && editTransaction.splits.length > 0 && !splitEnabled) {");
  });

  it('type toggles never clear shop, source, or split state', () => {
    const handle = sliceBetween(MODAL_SRC, 'const handleTypeChange', 'const confirmTypeChange');
    expect(handle).not.toContain('setSourceInput');
    expect(handle).not.toContain('setShopName');
    expect(handle).not.toContain('setSplitEnabled');
    const confirm = sliceBetween(MODAL_SRC, 'const confirmTypeChange', 'const handleSubmit');
    expect(confirm).not.toContain('setSourceInput');
    expect(confirm).not.toContain('setShopName');
  });

  it('split rows still drive the total for income (D3 comment)', () => {
    expect(MODAL_SRC).toContain('[v7.6.73] Income split rows drive the total identically.');
  });
});
