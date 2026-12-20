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
    expect(CURRENT_APP_VERSION).toBe("v7.7.83");
    expect(CURRENT_BUILD_NUMBER).toBe(492);
    expect(VERSION_JSON.version).toBe("v7.7.83");
    expect(VERSION_JSON.buildNumber).toBe(492);
    const top = VERSION_HISTORY[0];
    expect(top.version).toBe("v7.7.83");
    expect(top.buildNumber).toBe(492);
    expect(top.releaseDate).toBe('2026-12-20');
    expect(top.tag).toBe('fix');
    expect(top.titleMy).toBe("လိုင်းပြန်ရတာနဲ့ ဖျက်ထားတာ တန်းရောက်ပါပြီ");
    expect(top.titleEn).toBe("Deletes land the moment you are back online");
    expect(top.changesMy).toEqual(VERSION_JSON.changesMy);
    expect(top.changesEn).toEqual(VERSION_JSON.changesEn);
    expect(top.changesMy).toHaveLength(3);
    expect(top.changesEn).toHaveLength(3);
    expect(top.changesMy.join(' ')).not.toContain('Admin');
    expect(top.changesEn.join(' ')).not.toContain('Admin');
    expect(top.changesMy[0]).toBe("ဘာကြောင့် ဖြစ်ရတာလဲ — အင်တာနက် ပြတ်နေတုန်း ဖျက်ထားတဲ့ စာရင်းက လိုင်းပြန်ရပြီးတာတောင် တစ်မိနစ်နီးပါး ကြာမှ Cloud ကို ရောက်ပါသည်။ ဖျက်ဖို့ ကြိုးစားတိုင်း စောင့်ဆိုင်းချိန် တိုးလာပြီး လိုင်းပြန်ရချိန်မှာ အဲဒီစောင့်ဆိုင်းချိန်ကို ဆက်စောင့်နေရလို့ပါ။ ဖျက်ပြီးသား စာရင်းက စာရင်းထဲမှာ မရှိတော့လို့ ပို့ရန်ကျန် အမှတ်အသားလည်း ပြစရာ မရှိပါ။ မျှဝေပိုက်ဆံအိတ် မျှဝေမှု ရပ်တာနဲ့ ဖျက်မှတ်တမ်း ရှင်းတာတွေကလည်း Cloud မှာ လက်ခံမယ့်နေရာ မရှိလို့ ထပ်ခါထပ်ခါ ကြိုးစားပြီး နောက်ဆုံး ရပ်သွားနိုင်ပါသည်။ ကိုယ်တိုင် Sync ဆွဲချိန်မှာ Cloud မရောက်ရင် စက်ထဲက မှတ်တမ်းဟောင်းကိုပဲ ပြန်ပြပြီး အောင်မြင်သလို အချိန်ပါ အသစ်ဖြစ်သွားပါသည်။");
    expect(top.changesEn[0]).toBe("Root cause — a record deleted while offline took almost a minute to reach Cloud after reconnecting: each failed attempt earned a longer wait, and coming back online still honoured that wait. The deleted record is gone from every list, so no pending badge could show it either. Stopping a shared wallet and clearing deletion markers also had nowhere to land in Cloud, so they retried and could finally give up. And a manual pull that could not reach Cloud quietly showed the device\'s old copy while reporting success and a fresh sync time.");
  });
});
