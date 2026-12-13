// [v7.6.83] Duplicate custom units: typing a unit that already exists
// in Units must NOT add it again — an alert names the existing unit
// instead. The pure predicate lives next to collectNewCustomUnits and
// the ONLY wired call site is the ShopCard add-price form, where the
// free-text input has its own state (newItemCustomUnit) apart from the
// select state (newItemUnit), so typed text can be told apart from a
// dropdown selection. The TransactionModal and AddMaintenanceModal row
// halves are STOPPED (their row state stores one `unit` string written
// by both the select and the free-text input, so a save-time check
// could not tell typing from selecting) — see spec-7683.md. Source
// pins here (the house pattern); the alert behaviour itself is proven
// by the render harness against the real ShopCard.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import {
  collectDuplicateCustomUnits,
  collectNewCustomUnits,
} from '../shopMenuUpdate';
import {
  VERSION_HISTORY,
  CURRENT_APP_VERSION,
  CURRENT_BUILD_NUMBER,
} from '../../data/versionHistory';

const SHOPCARD_SRC = readFileSync(
  new URL('../../components/shops/ShopCard.tsx', import.meta.url),
  'utf8',
);
const MODAL_SRC = readFileSync(
  new URL('../../components/TransactionModal.tsx', import.meta.url),
  'utf8',
);
const SPLIT_EDITOR_SRC = readFileSync(
  new URL('../../components/transaction-modal/SplitEditor.tsx', import.meta.url),
  'utf8',
);
const MAINT_SRC = readFileSync(
  new URL('../../components/vehicles/AddMaintenanceModal.tsx', import.meta.url),
  'utf8',
);
const VERSION_JSON = JSON.parse(
  readFileSync(new URL('../../../public/version.json', import.meta.url), 'utf8'),
);

describe('collectDuplicateCustomUnits (v7.6.83)', () => {
  it('reports a typed unit already in the local custom list', () => {
    expect(collectDuplicateCustomUnits(['ဗူး'], ['ဗူး'])).toEqual(['ဗူး']);
  });

  it('reports a typed unit already in the shared list (same merged shape)', () => {
    expect(collectDuplicateCustomUnits(['ပုံး'], ['ခု', 'ပုံး'])).toEqual(['ပုံး']);
  });

  it('strips one leading Myanmar number word before matching', () => {
    expect(collectDuplicateCustomUnits(['တစ်ဗူး'], ['ဗူး'])).toEqual(['ဗူး']);
    expect(collectDuplicateCustomUnits(['နှစ်ဗူး'], ['ဗူး'])).toEqual(['ဗူး']);
  });

  it('trims whitespace before matching', () => {
    expect(collectDuplicateCustomUnits(['  ဗူး  '], ['ဗူး'])).toEqual(['ဗူး']);
  });

  it('passes a genuinely new unit through', () => {
    expect(collectDuplicateCustomUnits(['ပုံး'], ['ဗူး'])).toEqual([]);
    expect(collectDuplicateCustomUnits(['ဗူး'], [])).toEqual([]);
  });

  it('never reports presets, preset forms, or empty text', () => {
    expect(collectDuplicateCustomUnits(['ခု'], ['ခု'])).toEqual([]);
    expect(collectDuplicateCustomUnits(['တစ်ခု'], ['ခု'])).toEqual([]);
    expect(collectDuplicateCustomUnits([''], ['ဗူး'])).toEqual([]);
    expect(collectDuplicateCustomUnits(['   '], ['ဗူး'])).toEqual([]);
    expect(collectDuplicateCustomUnits([undefined], ['ဗူး'])).toEqual([]);
  });

  it('is case-sensitive: KG vs kg is NOT a duplicate, like every other unit match', () => {
    expect(collectDuplicateCustomUnits(['KG'], ['kg'])).toEqual([]);
    expect(collectDuplicateCustomUnits(['kg'], ['KG'])).toEqual([]);
  });

  it('dedupes repeated typed values, first-seen order', () => {
    expect(
      collectDuplicateCustomUnits(['ပုံး', 'ဗူး', 'ပုံး'], ['ဗူး', 'ပုံး']),
    ).toEqual(['ပုံး', 'ဗူး']);
  });

  it('does not change what collectNewCustomUnits appends', () => {
    expect(collectNewCustomUnits(['ပုံး'], ['ဗူး'])).toEqual(['ပုံး']);
    expect(collectNewCustomUnits(['ဗူး'], ['ဗူး'])).toEqual([]);
  });
});

describe('ShopCard duplicate-unit alert wiring (v7.6.83)', () => {
  it('imports the helper and checks ONLY free-text-typed text', () => {
    expect(SHOPCARD_SRC).toContain('collectDuplicateCustomUnits');
    // Typed ⟺ the select sits on 'အခြား' with custom text: the call
    // is gated on OTHER_MENU_UNIT, so a dropdown selection of an
    // existing custom can never reach the check.
    expect(SHOPCARD_SRC).toContain(
      'collectDuplicateCustomUnits([newItemCustomUnit], knownUnits)',
    );
    expect(SHOPCARD_SRC).toContain('newItemUnit === OTHER_MENU_UNIT');
  });

  it('alerts with the specified wording, naming the normalized unit', () => {
    expect(SHOPCARD_SRC).toContain('window.alert(');
    expect(SHOPCARD_SRC).toContain(
      'ဆိုတဲ့ Unit က ရှိနှင့်ပြီးသားမို့ ထပ်ထည့်လို့ မရပါ။',
    );
    expect(SHOPCARD_SRC).toContain(
      'already exists, so it was not added again.',
    );
  });

  it('the pricing item still saves with the existing unit', () => {
    expect(SHOPCARD_SRC).toContain(
      'onAddPricingItem(shop, newItemName.trim(), priceNum, effectiveUnit)',
    );
  });

  it('the entry-form and maintenance-form halves are untouched (open question)', () => {
    expect(MODAL_SRC).not.toContain('collectDuplicateCustomUnits');
    expect(SPLIT_EDITOR_SRC).not.toContain('collectDuplicateCustomUnits');
    expect(MAINT_SRC).not.toContain('collectDuplicateCustomUnits');
  });
});

describe('Version pins roll to v7.6.84 / build 398', () => {
  it('constants, version.json and the top history entry agree, with one honest change and no Admin strings', () => {
    expect(CURRENT_APP_VERSION).toBe("v7.6.99");
    expect(CURRENT_BUILD_NUMBER).toBe(413);
    expect(VERSION_JSON.version).toBe("v7.6.99");
    expect(VERSION_JSON.buildNumber).toBe(413);
    const top = VERSION_HISTORY[0];
    expect(top.version).toBe("v7.6.99");
    expect(top.buildNumber).toBe(413);
    expect(top.releaseDate).toBe('2026-12-13');
    expect(top.tag).toBe('feature');
    expect(top.titleMy).toBe("ရွှေနှင့်ခရမ်း အဓိကအရောင်၊ အကြွေးအဝါရောင်၊ လမ်းညွှန်အသစ်နှင့် လက်ကျန်အနှုတ် ပြင်ဆင်မှု");
    expect(top.titleEn).toBe("Gold + purple main colours, yellow debts, new guide topics and the negative-balance edit fix");
    expect(top.changesMy).toEqual(VERSION_JSON.changesMy);
    expect(top.changesEn).toEqual(VERSION_JSON.changesEn);
    expect(top.changesMy).toHaveLength(6);
    expect(top.changesEn).toHaveLength(6);
    expect(top.changesMy.join(' ')).not.toContain('Admin');
    expect(top.changesEn.join(' ')).not.toContain('Admin');
    expect(top.changesMy[0]).toBe("ဘာကြောင့် ဖြစ်ရတာလဲ — အဓိကအရောင်မှာ အစိမ်းရောင် ကျန်နေခဲ့ပြီး၊ အကြွေးကလည်း ဝင်ငွေနဲ့ အရောင်တူနေခဲ့ပါတယ် — ရရန်ရှိနဲ့ ပေးရန်ရှိကို အရောင်နဲ့ ခွဲမရခဲ့ပါ။ လက်ကျန်အနှုတ်ဖြစ်နေတဲ့ ပိုက်ဆံအိတ်ကိုလည်း ကဏ္ဍပြင်တာတောင် ပြင်မရခဲ့ပါ။");
    expect(top.changesEn[0]).toBe("Root cause — Green still read as the brand colour, debts shared income's colour so receivable and payable could not be told apart by colour, and a negative-balance wallet could not be edited even for its categories.");
  });
});
