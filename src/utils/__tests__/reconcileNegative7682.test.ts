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

describe('Version pins roll to v7.6.82 / build 396', () => {
  it('constants, version.json and the top history entry agree, with one honest change and no Admin strings', () => {
    expect(CURRENT_APP_VERSION).toBe('v7.6.82');
    expect(CURRENT_BUILD_NUMBER).toBe(396);
    expect(VERSION_JSON.version).toBe('v7.6.82');
    expect(VERSION_JSON.buildNumber).toBe(396);
    const top = VERSION_HISTORY[0];
    expect(top.version).toBe('v7.6.82');
    expect(top.buildNumber).toBe(396);
    expect(top.releaseDate).toBe('2026-12-05');
    expect(top.tag).toBe('fix');
    expect(top.titleMy).toBe(
      'အနှုတ် လက်ကျန်ငွေနဲ့လည်း စာရင်းညှိနိုင်အောင် ပြင်ဆင်ခြင်း',
    );
    expect(top.titleEn).toBe(
      'Reconcile works with a negative actual balance',
    );
    expect(top.changesMy).toEqual(VERSION_JSON.changesMy);
    expect(top.changesEn).toEqual(VERSION_JSON.changesEn);
    expect(top.changesMy).toHaveLength(1);
    expect(top.changesEn).toHaveLength(1);
    expect(top.changesMy.join(' ')).not.toContain('Admin');
    expect(top.changesEn.join(' ')).not.toContain('Admin');
    expect(top.changesMy[0]).toBe(
      'ဘာကြောင့် ဖြစ်ရတာလဲ — စာရင်းညှိတဲ့အခါ လက်ကျန်ငွေ အမှန်က အနှုတ်ဖြစ်နေရင် (ဥပမာ -၅၀၀၀၀) အတည်ပြုခလုတ်က နှိပ်၍မရဘဲ ညှိ၍မရခဲ့ပါ။ ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — အနှုတ် လက်ကျန်ငွေကိုလည်း ညှိနိုင်အောင် ပြင်ပေးထားပါတယ် — အနှုတ်ရိုက်ထည့်လိုက်တာနဲ့ အတည်ပြုခလုတ် ပွင့်ပြီး ညှိပြီးရင် လက်ကျန်ငွေက အနှုတ်အတိုင်း သိမ်းပါတယ် — လိုအပ်ရင် စာရင်းညှိချက် စာကြောင်းလည်း ပုံမှန်အတိုင်း ထွက်ပါတယ်။ တခြားအရာ ဘာမှ မပြောင်းလဲပါ။ စမ်းသပ်စစ်ဆေးမှု ရလဒ် — အနှုတ်လက်ကျန်နဲ့ ညှိတာ၊ အပေါင်းကနေ အနှုတ်ကို ညှိတာ၊ အနှုတ်ကနေ အပေါင်းကို ညှိတာ၊ မြန်မာဂဏန်းနဲ့ အနှုတ်ရိုက်တာတွေကို မြန်မာ/အင်္ဂလိပ်၊ ဖုန်းအကျယ် နှစ်မျိုးမှာ စစ်ဆေးအတည်ပြုထားပါတယ်။',
    );
    expect(top.changesEn[0]).toBe(
      'Root cause — when reconciling, a negative actual balance (for example -50000) could not be reconciled: the Confirm button stayed disabled and the submit was blocked. How it was fixed — a negative actual balance can now be reconciled: typing a negative value enables the Confirm button, and after reconciling the balance is saved as the negative value, with the usual reconcile adjustment line when one is needed. Nothing else changed. Verification — reconciling with a negative balance, from positive to negative, from negative to positive, and typing a negative Myanmar-digit value were checked in Myanmar and English at two phone widths.',
    );
  });
});
