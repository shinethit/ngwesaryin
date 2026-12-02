// [v7.6.71] Custom shop parent type + the save shapes that carry
// it. A shop whose type fits none of the 6 presets (e.g. a gold
// shop) can now be typed in at the parent level; the grouping id
// stays 'other' and the typed label rides alongside, is shown on
// the card, is searchable, and is offered again next time.
// Behaviour via module imports; form/card/list wiring via
// source-text pins (no test renderer in this repo; vitest node
// env). Sources are read via new URL(..., import.meta.url): NO
// path comparisons, so no Windows separator risk.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import {
  SHOP_CATEGORIES,
  collectCustomCategoryLabels,
  customCategoryLabel,
  resolveShopTaxonomy,
} from '../../components/shops/shopConstants';
import {
  buildCounterpartUpdateFields,
  buildPrivateShopFields,
  buildPublicShopFields,
  type ShopFormFields,
} from '../shopSave';

const MODAL_SRC = readFileSync(
  new URL('../../components/shops/ShopModal.tsx', import.meta.url),
  'utf8',
);
const CARD_SRC = readFileSync(
  new URL('../../components/shops/ShopCard.tsx', import.meta.url),
  'utf8',
);
const LIST_SRC = readFileSync(
  new URL('../../components/ShopsView.tsx', import.meta.url),
  'utf8',
);
const SAVE_SRC = readFileSync(new URL('../shopSave.ts', import.meta.url), 'utf8');

function countOccurrences(haystack: string, needle: string): number {
  return haystack.split(needle).length - 1;
}

describe('customCategoryLabel (v7.6.71)', () => {
  it('returns the trimmed label, and empty for missing/blank values', () => {
    expect(customCategoryLabel({ customCategory: 'ရွှေဆိုင်' })).toBe('ရွှေဆိုင်');
    expect(customCategoryLabel({ customCategory: '  ရွှေဆိုင်  ' })).toBe('ရွှေဆိုင်');
    expect(customCategoryLabel({ customCategory: '' })).toBe('');
    expect(customCategoryLabel({ customCategory: '   ' })).toBe('');
    expect(customCategoryLabel({})).toBe('');
  });
});

describe('collectCustomCategoryLabels (v7.6.71)', () => {
  it('collects distinct trimmed labels in first-seen order', () => {
    expect(
      collectCustomCategoryLabels([
        { customCategory: 'ရွှေဆိုင်' },
        { customCategory: 'ရွှေဆိုင်' },
        { customCategory: ' ပန်းဆိုင် ' },
        { customCategory: 'ရွှေဆိုင်' },
      ]),
    ).toEqual(['ရွှေဆိုင်', 'ပန်းဆိုင်']);
  });

  it('drops empties, generic values and preset repeats', () => {
    expect(
      collectCustomCategoryLabels([
        { customCategory: '' },
        { customCategory: '   ' },
        {},
        { customCategory: 'other' },
        { customCategory: 'unknown' },
        { customCategory: 'အခြား' },
        { customCategory: 'Other' },
        { customCategory: 'food' },
        { customCategory: 'စားသောက်ကုန်' },
        { customCategory: 'Food & Grocery' },
        { customCategory: 'ရွှေဆိုင်' },
      ]),
    ).toEqual(['ရွှေဆိုင်']);
  });

  it('tolerates an empty list', () => {
    expect(collectCustomCategoryLabels([])).toEqual([]);
  });

  it('the preset list itself is unchanged: 6 presets + other', () => {
    expect(SHOP_CATEGORIES.map((c) => c.id)).toEqual([
      'food',
      'health',
      'vehicle',
      'jobs',
      'services',
      'other',
    ]);
  });
});

describe('grouping with a custom parent (v7.6.71)', () => {
  it('a custom-parent shop still groups under other', () => {
    const taxonomy = resolveShopTaxonomy({
      name: 'ရွှေဆိုင်',
      note: 'other',
      shopCategory: 'other',
      customCategory: 'ရွှေဆိုင်',
    } as any);
    expect(taxonomy.categoryId).toBe('other');
    expect(taxonomy.subType).toBe('other');
  });

  it('resolveShopTaxonomy never trusts the label as an id', () => {
    const taxonomy = resolveShopTaxonomy({
      name: 'X',
      note: 'other',
      shopCategory: 'ရွှေဆိုင်',
      customCategory: 'ရွှေဆိုင်',
    } as any);
    expect(taxonomy.categoryId).toBe('other');
  });
});

describe('save shapes carry customCategory (v7.6.71)', () => {
  function formFields(overrides: Partial<ShopFormFields> = {}): ShopFormFields {
    return {
      name: 'ရွှေဆိုင်',
      note: 'other',
      shopCategory: 'other',
      customCategory: 'ရွှေဆိုင်',
      phones: ['09123456789'],
      addresses: ['Taunggyi'],
      stateRegion: 'ရှမ်းပြည်နယ်',
      township: 'တောင်ကြီး',
      city: '',
      ward: '',
      kpayNumber: '',
      generalNotes: '',
      subCategory: '',
      ...overrides,
    };
  }

  it('buildPublicShopFields stores the label', () => {
    const fields = buildPublicShopFields(formFields(), 'me@x.com', 'u1', 'pub-1', []);
    expect(fields.shopCategory).toBe('other');
    expect(fields.customCategory).toBe('ရွှေဆိုင်');
  });

  it('buildPrivateShopFields stores the label', () => {
    const fields = buildPrivateShopFields(formFields(), []);
    expect(fields.shopCategory).toBe('other');
    expect(fields.customCategory).toBe('ရွှေဆိုင်');
  });

  it('buildCounterpartUpdateFields stores the label', () => {
    const fields = buildCounterpartUpdateFields(formFields());
    expect(fields.shopCategory).toBe('other');
    expect(fields.customCategory).toBe('ရွှေဆိုင်');
  });

  it('a preset pick stores an empty label in every shape (a stale label can never survive a switch)', () => {
    const preset = formFields({ shopCategory: 'food', customCategory: '' });
    expect(buildPublicShopFields(preset, 'me@x.com', 'u1', 'pub-1', []).customCategory).toBe('');
    expect(buildPrivateShopFields(preset, []).customCategory).toBe('');
    expect(buildCounterpartUpdateFields(preset).customCategory).toBe('');
  });

  it('ShopFormFields declares the label', () => {
    expect(SAVE_SRC).toContain('customCategory: string;');
  });
});

describe('custom parent form + display wiring (v7.6.71)', () => {
  it('ShopModal has a custom chip + required input at the parent level, mirroring Step 2', () => {
    expect(MODAL_SRC).toContain("data-testid=\"shop-custom-category\"");
    expect(MODAL_SRC).toContain("placeholder={lang === 'my' ? 'ဥပမာ - ရွှေဆိုင်' : 'e.g. Gold shop'}");
    expect(MODAL_SRC).toContain('collectCustomCategoryLabels(existingShops');
    expect(MODAL_SRC).toContain('formCategory === \'custom\'');
    expect(MODAL_SRC).toContain('formCustomCategory');
    expect(MODAL_SRC).toContain('data-field="custom-category"');
  });

  it('ShopModal blocks an empty custom parent instead of swallowing it into Other', () => {
    expect(MODAL_SRC).toContain('စိတ်ကြိုက် ဆိုင်အမျိုးအစားကို ထည့်သွင်းပေးပါ');
    expect(MODAL_SRC).toContain('Please enter a custom shop type');
    expect(MODAL_SRC).toContain("scrollToField('custom-category')");
  });

  it('ShopModal saves a custom parent as shopCategory other + the typed label, and restores it on edit', () => {
    expect(MODAL_SRC).toContain("shopCategory: formCategory === 'custom' ? 'other' : formCategory,");
    expect(MODAL_SRC).toContain('customCategory: finalCustomCategory,');
    expect(MODAL_SRC).toContain('storedCustomLabel');
    expect(MODAL_SRC).toContain('customCategory: string;');
  });

  it('ShopModal Step 2 behaves as Other when the custom parent is picked', () => {
    expect(MODAL_SRC).toContain("c.id === (formCategory === 'custom' ? 'other' : formCategory)");
  });

  it('ShopCard shows the custom label when the subcategory carries no display text', () => {
    expect(CARD_SRC).toContain('customCategoryLabel(shop)');
    expect(CARD_SRC).toContain('genericNote');
    expect(CARD_SRC).toContain('customParentLabel && genericNote');
  });

  it('ShopsView persists the label at every inline write site and makes it searchable', () => {
    expect(countOccurrences(LIST_SRC, 'customCategory: data.customCategory,')).toBe(5);
    expect(LIST_SRC).toContain("(shop.customCategory || '').toLowerCase().includes(queryStr)");
  });
});
