// [v7.6.82] Reconcile with a negative actual balance: the modal's
// submit guard and Confirm-button disabled expression used to reject
// any negative actual balance (`actualBalance < 0`), so a wallet that
// is overdrawn — or must be reconciled TO a negative balance — could
// never be reconciled, even though the parser already parses negatives
// and the save handler already handles them arithmetically. The fix
// removes ONLY the `< 0` clause from both guards; the isNaN guard
// stays, so a bare "-" (which parses to NaN) still disables Confirm.
// Source pins here (the house pattern); behaviour is proven by the
// render harness against the real modal + handler path.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { parseMyanmarNumber } from '../myanmarDigits';
import {
  VERSION_HISTORY,
  CURRENT_APP_VERSION,
  CURRENT_BUILD_NUMBER,
} from '../../data/versionHistory';

const MODAL_SRC = readFileSync(
  new URL('../../components/ReconcileBalanceModal.tsx', import.meta.url),
  'utf8',
);
const HANDLER_SRC = readFileSync(
  new URL('../../hooks/useWalletHandlers.ts', import.meta.url),
  'utf8',
);
const VERSION_JSON = JSON.parse(
  readFileSync(new URL('../../../public/version.json', import.meta.url), 'utf8'),
);

describe('reconcile negative actual balance (v7.6.82)', () => {
  it('the modal has no actualBalance < 0 check in either guard', () => {
    expect(MODAL_SRC).not.toContain('actualBalance < 0');
    expect(MODAL_SRC).not.toContain('actualBalance <= 0');
  });

  it('the isNaN guard is still present in the submit guard and the disabled expression', () => {
    expect(MODAL_SRC).toContain('if (isNaN(actualBalance)) return;');
    expect(MODAL_SRC).toContain('disabled={isNaN(actualBalance)}');
  });

  it('the save handler has no negativity rejection for the actual balance', () => {
    expect(HANDLER_SRC).not.toContain('actualBalance < 0');
    expect(HANDLER_SRC).not.toContain('actualBalance <= 0');
    // The save path itself is intact: difference and balance still
    // come straight from the actual balance.
    expect(HANDLER_SRC).toContain('const difference = actualBalance - prevBalance;');
    expect(HANDLER_SRC).toContain('balance: actualBalance,');
  });

  it('the parser already parses negative values, Latin and Myanmar digits', () => {
    expect(parseMyanmarNumber('-50000')).toBe(-50000);
    expect(parseMyanmarNumber('-၅၀၀၀၀')).toBe(-50000);
    expect(parseMyanmarNumber('-')).toBeNaN();
    expect(parseMyanmarNumber('')).toBeNaN();
  });
});

describe('Version pins roll to v7.6.84 / build 398', () => {
  it('constants, version.json and the top history entry agree, with one honest change and no Admin strings', () => {
    expect(CURRENT_APP_VERSION).toBe("v7.7.89");
    expect(CURRENT_BUILD_NUMBER).toBe(498);
    expect(VERSION_JSON.version).toBe("v7.7.89");
    expect(VERSION_JSON.buildNumber).toBe(498);
    const top = VERSION_HISTORY[0];
    expect(top.version).toBe("v7.7.89");
    expect(top.buildNumber).toBe(498);
    expect(top.releaseDate).toBe('2026-12-21');
    expect(top.tag).toBe('fix');
    expect(top.titleMy).toBe("ပုံလေးတွေ မပျောက်တော့ပါ၊ အပြာရောင် ? မပေါ်တော့ပါ");
    expect(top.titleEn).toBe("Category pictures stay, no more blue question marks");
    expect(top.changesMy).toEqual(VERSION_JSON.changesMy);
    expect(top.changesEn).toEqual(VERSION_JSON.changesEn);
    expect(top.changesMy).toHaveLength(3);
    expect(top.changesEn).toHaveLength(3);
    expect(top.changesMy.join(' ')).not.toContain('Admin');
    expect(top.changesEn.join(' ')).not.toContain('Admin');
    expect(top.changesMy[0]).toBe("ဘာကြောင့် ဖြစ်ရတာလဲ — ပုံဖိုင်တွေ အွန်လိုင်းမှာ အကောင်းအတိုင်း ရှိနေခဲ့ပါတယ်။ ပြဿနာက အက်ပ်ထဲမှာပါ — Version အသစ် တင်တိုင်း အဟောင်း Cache တစ်ခုလုံး ဖျက်ပစ်ခဲ့လို့ ဖုန်းက ဒေါင်းထားပြီးသား အမျိုးအစားခွဲပုံလေးတွေ (ပုံ ၄၆၃ ပုံထဲက အများစု) အကုန်ပျောက်ပြီး ပြန်ဒေါင်းရပါတယ်။ တစ်ရက်အတွင်း Update ၄ ခါ ဖြစ်ပြီး ဖုန်းလိုင်း နှေးနေချိန်မှာ ပုံတွေ ပြန်မရတော့ အပြာရောင် ? တွေ ပေါ်လာတာပါ။");
    expect(top.changesEn[0]).toBe("Root cause — the picture files online were fine the whole time. The fault was in the app: every update deleted the whole old cache, so the subcategory pictures the phone had already downloaded (most of 463 pictures) were thrown away and had to be fetched again. Four updates in about a day, then a slow phone connection, and the pictures that could not come back showed as blue question marks.");
  });
});
