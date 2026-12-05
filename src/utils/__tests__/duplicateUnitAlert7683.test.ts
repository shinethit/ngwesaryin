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

describe('Version pins roll to v7.6.83 / build 397', () => {
  it('constants, version.json and the top history entry agree, with one honest change and no Admin strings', () => {
    expect(CURRENT_APP_VERSION).toBe('v7.6.83');
    expect(CURRENT_BUILD_NUMBER).toBe(397);
    expect(VERSION_JSON.version).toBe('v7.6.83');
    expect(VERSION_JSON.buildNumber).toBe(397);
    const top = VERSION_HISTORY[0];
    expect(top.version).toBe('v7.6.83');
    expect(top.buildNumber).toBe(397);
    expect(top.releaseDate).toBe('2026-12-05');
    expect(top.tag).toBe('fix');
    expect(top.titleMy).toBe(
      'တူညီတဲ့ Unit ရှိနှင့်ပြီးသားဆို သတိပေးပြီး ထပ်မထည့်ခြင်း',
    );
    expect(top.titleEn).toBe(
      'Duplicate units are blocked with an alert instead of being added again',
    );
    expect(top.changesMy).toEqual(VERSION_JSON.changesMy);
    expect(top.changesEn).toEqual(VERSION_JSON.changesEn);
    expect(top.changesMy).toHaveLength(1);
    expect(top.changesEn).toHaveLength(1);
    expect(top.changesMy.join(' ')).not.toContain('Admin');
    expect(top.changesEn.join(' ')).not.toContain('Admin');
    expect(top.changesMy[0]).toBe(
      'ဘာကြောင့် ဖြစ်ရတာလဲ — ဆိုင်ကတ်မှာ ဈေးနှုန်းထည့်တဲ့အခါ ရှိနှင့်ပြီးသား Unit ကို ထပ်ရိုက်ထည့်မိရင် သတိပေးချက် မပြဘဲ Unit စာရင်းထဲမှာ ထပ်တိုးသွားခဲ့ပါတယ်။ ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — ရိုက်ထည့်တဲ့ Unit က ရှိနှင့်ပြီးသား Unit နဲ့ တူနေရင် အဲဒီ Unit နာမည်နဲ့ သတိပေးချက် ပြပြီး ထပ်မထည့်တော့ပါဘူး — ဈေးနှုန်းကိုတော့ ရှိနှင့်ပြီးသား Unit နဲ့ပဲ ပုံမှန်အတိုင်း သိမ်းပါတယ် — စာရင်းထဲက ရွေးချယ်တဲ့ Unit ကိုတော့ သတိပေးချက် မပြပါဘူး။ စမ်းသပ်စစ်ဆေးမှု ရလဒ် — ရှိနှင့်ပြီးသား Unit၊ အသစ် Unit၊ ရွေးချယ်တဲ့ Unit၊ ဂဏန်းစကားလုံးပါတဲ့ Unit တွေကို မြန်မာ/အင်္ဂလိပ်၊ ဖုန်းအကျယ် နှစ်မျိုးမှာ စစ်ဆေးအတည်ပြုထားပါတယ်။',
    );
    expect(top.changesEn[0]).toBe(
      'Root cause — when adding a price on a shop card, typing a unit that already existed added it to the unit list again silently, with no warning. How it was fixed — a typed unit that matches an existing unit now shows an alert naming that unit and is not added again — the price itself still saves with the existing unit — and picking a unit from the dropdown never shows the alert. Verification — existing-unit, new-unit, dropdown-selection and number-word unit cases were checked in Myanmar and English at two phone widths.',
    );
  });
});
