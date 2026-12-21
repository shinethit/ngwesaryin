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
    expect(CURRENT_APP_VERSION).toBe("v7.7.92");
    expect(CURRENT_BUILD_NUMBER).toBe(501);
    expect(VERSION_JSON.version).toBe("v7.7.92");
    expect(VERSION_JSON.buildNumber).toBe(501);
    const top = VERSION_HISTORY[0];
    expect(top.version).toBe("v7.7.92");
    expect(top.buildNumber).toBe(501);
    expect(top.releaseDate).toBe('2026-12-21');
    expect(top.tag).toBe('fix');
    expect(top.titleMy).toBe("Sync Failed ထပ်နေတာတွေ ရှင်းပြီး Cloud အခြေအနေ အမှန်ပြပါပြီ");
    expect(top.titleEn).toBe("Duplicate sync failures cleared, Cloud state shown honestly");
    expect(top.changesMy).toEqual(VERSION_JSON.changesMy);
    expect(top.changesEn).toEqual(VERSION_JSON.changesEn);
    expect(top.changesMy).toHaveLength(4);
    expect(top.changesEn).toHaveLength(4);
    expect(top.changesMy.join(' ')).not.toContain('Admin');
    expect(top.changesEn.join(' ')).not.toContain('Admin');
    expect(top.changesMy[0]).toBe("ဘာကြောင့် ဖြစ်ရတာလဲ — မအောင်မြင်တဲ့ Sync အရာတစ်ခုကို ပြန်ပို့တိုင်း အဟောင်းတွေ မရှင်းဘဲ အသစ်တွေ ထပ်တိုးနေခဲ့လို့ တစ်ခုတည်းက လေးခုအထိ ထပ်ပေါ်နေခဲ့ပါတယ်။ နောက်စက်က အပြောင်းအလဲကို စောင့်ကြည့်တဲ့ ချိတ်ဆက်မှု ပြန်ဆက်တဲ့အခါနဲ့ ပုံမှန် စစ်ဆေးတဲ့အခါမှာလည်း ဒေတာ တကယ် မရသေးခင် ရပြီးလို့ မှတ်လိုက်တာမျိုး ရှိခဲ့ပြီး Cloud ဒေတာ မရလို့ စက်ထဲ သိမ်းထားတာကို ပြနေချိန်မှာလည်း အသစ်ရသလို ထင်ရခဲ့ပါတယ်။ အမှားခေါင်းစဉ်ကလည်း သုံးနေတဲ့ စနစ်နဲ့ မကိုက်ဘဲ အဟောင်းနာမည် ပြနေခဲ့ပါတယ်။");
    expect(top.changesEn[0]).toBe("Root cause — every retry of a failed sync item added another copy instead of clearing the old ones, so one item could show up four times. When the change-watching connection reconnected, and on the regular check, a change could also be marked received before the data had truly arrived, and saved-on-device data shown while Cloud data could not be fetched looked exactly like fresh data. The error heading also named the old system instead of the one actually in use.");
  });
});
