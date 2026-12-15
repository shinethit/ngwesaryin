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
    expect(CURRENT_APP_VERSION).toBe("v7.7.10");
    expect(CURRENT_BUILD_NUMBER).toBe(419);
    expect(VERSION_JSON.version).toBe("v7.7.10");
    expect(VERSION_JSON.buildNumber).toBe(419);
    const top = VERSION_HISTORY[0];
    expect(top.version).toBe("v7.7.10");
    expect(top.buildNumber).toBe(419);
    expect(top.releaseDate).toBe('2026-12-14');
    expect(top.tag).toBe('feature');
    expect(top.titleMy).toBe("ကဏ္ဍ အကြံပြုချက်၊ အလေ့အထ ကတ်၊ အရေးပေါ် ရန်ပုံငွေ ခန့်မှန်းချက်နှင့် CSV ကာလ ရွေးချယ်မှု");
    expect(top.titleEn).toBe("Category suggestions, habit card, emergency-fund estimate and CSV period choice");
    expect(top.changesMy).toEqual(VERSION_JSON.changesMy);
    expect(top.changesEn).toEqual(VERSION_JSON.changesEn);
    expect(top.changesMy).toHaveLength(8);
    expect(top.changesEn).toHaveLength(8);
    expect(top.changesMy.join(' ')).not.toContain('Admin');
    expect(top.changesEn.join(' ')).not.toContain('Admin');
    expect(top.changesMy[0]).toBe("ဘာကြောင့် ဖြစ်ရတာလဲ — ကဏ္ဍကို ကိုယ့်မှတ်တမ်းအရ အကြံပြုတာ မရှိခဲ့ပါ၊ အရေးပေါ် ရန်ပုံငွေ ပစ်မှတ်ကို ကိုယ့်သုံးစွဲမှုအရ ခန့်မှန်းတာ မရှိခဲ့ပါ၊ မှတ်တမ်းတင်တဲ့ အလေ့အထကို အေးအေးဆေးဆေး ပြတာ မရှိခဲ့ပါ၊ CSV ထုတ်ရာမှာ ကာလ ရွေးလို့ မရခဲ့ပါ။");
    expect(top.changesEn[0]).toBe("Root cause — There was no category suggestion from your own records, no emergency-fund target estimated from your own spending, no calm view of your recording habit, and CSV export could not be limited to a period.");
  });
});
