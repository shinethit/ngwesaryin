// [v7.6.96] Entry-form savings-pot picker: the record shape the
// entry form produces (through App's shared machinery), the
// show/hide conditions, and the wiring chain — modal ->
// onEntryPotTransfer -> handleEntryPotTransfer ->
// handleSendWalletToPot -> buildPotTransferTransaction ->
// withPotContribution. Source pins (no test renderer in this repo;
// layout behaviour is verified by renders). Sources are read via
// new URL(..., import.meta.url) with CRLF normalisation.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import {
  buildPotTransferTransaction,
  getPotTransferCategoryId,
  hasOpenSavingsPot,
  type SavingsPot,
} from '../savingsPots';
import type { Category as CategoryType } from '../../types';

function normalizeTestPath(p: string): string {
  return p.replace(/\\/g, '/');
}

const readSrc = (rel: string): string =>
  readFileSync(new URL(normalizeTestPath(rel), import.meta.url), 'utf8').replace(/\r\n/g, '\n');

function countOcc(text: string, sub: string): number {
  return sub === '' ? 0 : text.split(sub).length - 1;
}

function category(id: string, type: 'income' | 'expense'): CategoryType {
  return { id, name: id, nameEn: id, type, icon: 'Tag', color: '#000000' } as CategoryType;
}

const FULL_CATEGORIES: CategoryType[] = [
  category('cat_expense_other', 'expense'),
  category('cat_food', 'expense'),
  category('cat_income_other', 'income'),
  category('cat_salary', 'income'),
];

describe('entry-form pot-transfer record shape (v7.6.96)', () => {
  it('builds an expense with the pot marker, the pot id, and no split/item/shop/transfer fields', () => {
    const tx = buildPotTransferTransaction({
      potId: 'pot_1',
      potName: 'Test Pot',
      entryType: 'in',
      amount: 50000,
      walletId: 'cash',
      date: '2026-12-11',
      note: 'extra note',
      categories: FULL_CATEGORIES,
    });
    expect(tx.type).toBe('expense');
    expect(tx.amount).toBe(50000);
    expect(tx.category).toBe('cat_expense_other');
    expect(tx.walletId).toBe('cash');
    expect(tx.date).toBe('2026-12-11');
    expect(tx.note).toBe('[စုငွေအိုး: Test Pot] extra note');
    expect(tx.savingsPotId).toBe('pot_1');
    expect('splits' in tx).toBe(false);
    expect('items' in tx).toBe(false);
    expect('unitPrice' in tx).toBe(false);
    expect('shopName' in tx).toBe(false);
    expect('isTransfer' in tx).toBe(false);
    expect('transferToWalletId' in tx).toBe(false);
    expect('transferType' in tx).toBe(false);
    expect('subCategoryId' in tx).toBe(false);
  });

  it('uses the bare pot marker when the form note is empty', () => {
    const tx = buildPotTransferTransaction({
      potId: 'pot_1',
      potName: 'Test Pot',
      entryType: 'in',
      amount: 1000,
      walletId: 'cash',
      date: '2026-12-11',
      categories: FULL_CATEGORIES,
    });
    expect(tx.note).toBe('[စုငွေအိုး: Test Pot]');
  });

  it('never resolves the transfer category, even when cat_transfer exists', () => {
    const withTransfer: CategoryType[] = [
      ...FULL_CATEGORIES,
      category('cat_transfer', 'expense'),
    ];
    expect(getPotTransferCategoryId(withTransfer, 'expense')).toBe('cat_expense_other');
    expect(getPotTransferCategoryId(withTransfer, 'expense')).not.toBe('cat_transfer');
    const noOther: CategoryType[] = [category('cat_food', 'expense'), category('cat_transfer', 'expense')];
    expect(getPotTransferCategoryId(noOther, 'expense')).toBe('cat_food');
  });
});

describe('open-pot gate (v7.6.96)', () => {
  it('hasOpenSavingsPot is false for archived-only and empty lists, true for one open pot', () => {
    const base: SavingsPot = {
      id: 'pot_1',
      name: 'Test Pot',
      targetAmount: 100000,
      createdAt: 1000,
      contributions: [],
    };
    expect(hasOpenSavingsPot([])).toBe(false);
    expect(hasOpenSavingsPot([{ ...base, archived: true }])).toBe(false);
    expect(hasOpenSavingsPot([base])).toBe(true);
    expect(hasOpenSavingsPot([{ ...base, archived: true }, { ...base, id: 'pot_2' }])).toBe(true);
  });
});

describe('entry-form picker wiring pins (v7.6.96)', () => {
  it('the modal defaults the switch OFF and gates the section on all six conditions', () => {
    const src = readSrc('../../components/TransactionModal.tsx');
    expect(src).toContain('const [potTransferOn, setPotTransferOn] = useState(false);');
    expect(src).toContain("type === 'expense'");
    expect(src).toContain("entryModel === 'general'");
    expect(src).toContain('!isEditing');
    expect(src).toContain('!potTransferLike');
    expect(src).toContain('hasOpenSavingsPot(openPots)');
    expect(src).toContain('onEntryPotTransfer !== undefined');
    expect(src).toContain('!(splitEnabled && splitRows.length > 0)');
    expect(src).toContain('const potSaveActive = potPickerAvailable && potTransferOn && effectivePotId !== \'\';');
  });

  it('the picker sits below the category picker and above the split editor', () => {
    const src = readSrc('../../components/TransactionModal.tsx');
    const picker = src.indexOf('<CategoryPickerSection');
    const section = src.indexOf('data-pot-transfer-section');
    const split = src.indexOf('<SplitEditor');
    expect(picker).toBeGreaterThan(-1);
    expect(section).toBeGreaterThan(picker);
    expect(split).toBeGreaterThan(section);
  });

  it('the switch label, the open-pots-only select and the auto-category note are present', () => {
    const src = readSrc('../../components/TransactionModal.tsx');
    expect(src).toContain("pick('စုငွေအိုးထဲ ထည့်မည်', 'Add to a savings pot', lang)");
    expect(src).toContain('data-pot-toggle');
    expect(src).toContain('data-pot-select');
    expect(src).toContain('loadLocalSavingsPots().filter((p) => p.archived !== true)');
    expect(src).toContain('openPots.map((p) => (');
    expect(src).toContain('ကဏ္ဍကို အလိုအလျောက် သတ်မှတ်ထားသည်');
    expect(src).toContain('{potTransferOn && potPickerAvailable ? (');
    expect(src).toContain('onEntryPotTransfer?: (input: WalletToPotInput) => boolean;');
  });

  it('the pot section carries no transfer category, no withdraw path and no new-pot creation', () => {
    const src = readSrc('../../components/TransactionModal.tsx');
    const section = src.slice(
      src.indexOf('data-pot-transfer-section'),
      src.indexOf('<SplitEditor'),
    );
    expect(section).not.toContain('cat_transfer');
    expect(section).not.toContain("'out'");
    expect(src).not.toContain('newSavingsPotId');
    expect(src).not.toContain('onCreatePotTransfer');
  });

  it('items, shop and price comparison hide while the pot switch is on', () => {
    const src = readSrc('../../components/TransactionModal.tsx');
    expect(src).toContain('!isIncomeForm && !potTransferOn && (');
    expect(src).toContain('!isTransferCategory && !potTransferOn && (');
    expect(src).toContain('!splitEnabled && !potTransferOn && latestPreviousPurchase');
  });

  it('a blocked creation keeps the modal open with an error; success closes it', () => {
    const src = readSrc('../../components/TransactionModal.tsx');
    expect(src).toContain('if (potSaveActive) {');
    expect(src).toContain('onEntryPotTransfer({');
    expect(src).toContain('if (!potOk) {');
    expect(src).toContain(
      "pick('ပိုက်ဆံအိတ်မှတ်တမ်း ထည့်သွင်း၍ မရပါ — ထပ်ကြိုးစားပါ', 'Could not record the wallet transaction — please try again', lang)",
    );
    expect(countOcc(src, 'onEntryPotTransfer({')).toBe(1);
  });

  it('App wires the entry form to the one shared pot machinery by delegation', () => {
    const src = readSrc('../../App.tsx');
    expect(src).toContain('onEntryPotTransfer={handleEntryPotTransfer}');
    expect(src).toContain(
      'const handleEntryPotTransfer = (input: WalletToPotInput): boolean =>\n    handleSendWalletToPot(input);',
    );
    expect(src).toContain('onSendToPot={handleSendWalletToPot}');
  });

  it('Windows backslash paths normalise to slash paths', () => {
    expect(normalizeTestPath('src\\components\\TransactionModal.tsx')).toBe(
      'src/components/TransactionModal.tsx',
    );
  });
});
