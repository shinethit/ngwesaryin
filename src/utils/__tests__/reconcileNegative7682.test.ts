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
    expect(CURRENT_APP_VERSION).toBe("v7.7.14");
    expect(CURRENT_BUILD_NUMBER).toBe(423);
    expect(VERSION_JSON.version).toBe("v7.7.14");
    expect(VERSION_JSON.buildNumber).toBe(423);
    const top = VERSION_HISTORY[0];
    expect(top.version).toBe("v7.7.14");
    expect(top.buildNumber).toBe(423);
    expect(top.releaseDate).toBe('2026-12-15');
    expect(top.tag).toBe('fix');
    expect(top.titleMy).toBe("အင်တာနက်မရှိဘဲ ဖွင့်နိုင်မှုနှင့် ဆာဗာချိတ်မရချိန် အသိပေးချက်");
    expect(top.titleEn).toBe("Opens offline and a clear notice when the server is unreachable");
    expect(top.changesMy).toEqual(VERSION_JSON.changesMy);
    expect(top.changesEn).toEqual(VERSION_JSON.changesEn);
    expect(top.changesMy).toHaveLength(5);
    expect(top.changesEn).toHaveLength(5);
    expect(top.changesMy.join(' ')).not.toContain('Admin');
    expect(top.changesEn.join(' ')).not.toContain('Admin');
    expect(top.changesMy[0]).toBe("ဘာကြောင့် ဖြစ်ရတာလဲ — အင်တာနက် မရှိချိန် သို့မဟုတ် ဆာဗာနဲ့ ချိတ်မရချိန်တွင် App မပွင့်ခဲ့ပါ။ App ဖိုင်များ ကြိုသိမ်းရာတွင် ဖိုင်တစ်ခု ပျက်ကွက်/ကြာမြင့်လျှင် သိမ်းဆည်းမှုတစ်ခုလုံး ပျက်ပြီး offline ပုံစံ မရှိတော့ဘဲ၊ စတင်ချိန်တွင်လည်း ကွန်ရက်ကို စောင့်နေရသဖြင့် စက်ထဲက ဒေတာ ရှိပါလျက် မျက်နှာပြင် မပေါ်ခဲ့ပါ။");
    expect(top.changesEn[0]).toBe("Root cause — The app would not open offline or when the server could not be reached. Pre-caching the app files was all-or-nothing, so one failed or hanging file destroyed the whole offline copy, and startup waited on the network even though your data was already on the device.");
  });
});
