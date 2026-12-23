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
    expect(CURRENT_APP_VERSION).toBe("v7.8.1");
    expect(CURRENT_BUILD_NUMBER).toBe(510);
    expect(VERSION_JSON.version).toBe("v7.8.1");
    expect(VERSION_JSON.buildNumber).toBe(510);
    const top = VERSION_HISTORY[0];
    expect(top.version).toBe("v7.8.1");
    expect(top.buildNumber).toBe(510);
    expect(top.releaseDate).toBe('2026-12-23');
    expect(top.tag).toBe('fix');
    expect(top.titleMy).toBe("ရက်စွဲအဟောင်း စာရင်း မပျောက်တော့ပါ၊ လှုပ်ခါတင်ပြမှု အလုပ်လုပ်ပါပြီ");
    expect(top.titleEn).toBe("Backdated records stay safe, shake report works");
    expect(top.changesMy).toEqual(VERSION_JSON.changesMy);
    expect(top.changesEn).toEqual(VERSION_JSON.changesEn);
    expect(top.changesMy).toHaveLength(3);
    expect(top.changesEn).toHaveLength(3);
    expect(top.changesMy.join(' ')).not.toContain('Admin');
    expect(top.changesEn.join(' ')).not.toContain('Admin');
    expect(top.changesMy[0]).toBe("ဘာကြောင့် ဖြစ်ရတာလဲ — ၂၀၂၆ မတိုင်ခင် ရက်စွဲ (ဥပမာ ၂၀၂၅-၀၇-၀၃) နဲ့ စာရင်းထည့်ရင် စနစ်ဘက်က သိမ်းဆည်းနေရာကို မှားရှာမိလို့ FORBIDDEN ဖြစ်ပြီး စာရင်း မတက်ခဲ့ပါ။ အဲဒီစာရင်းကို လက်ဖြင့် Sync ဆွဲချရင် ဖုန်းထဲကပါ ပျောက်သွားနိုင်ခဲ့ပြီး iPhone မှာ လှုပ်ခါတင်ပြမှုကလည်း ခွင့်ပြုချက် မတောင်းမိလို့ အလုပ်မလုပ်ခဲ့ပါ။ အင်တာနက် မရှိရင် ဝင်ထားပြီးသား အကောင့်ကိုပါ စက်က မမှတ်မိလို့ Login မျက်နှာပြင်မှာပဲ ရပ်နေခဲ့ပါတယ်။ ပင်မမျက်နှာ Hero မှာလည်း လက်ကျန်အနှုတ် ပြနေရင် ကာလရွေးချယ်မှုနဲ့ မျက်လုံးခလုတ် ထပ်နေခဲ့ပါတယ်။");
    expect(top.changesEn[0]).toBe("Root cause — a record dated before 2026 (for example 2025-07-03) failed with FORBIDDEN and never reached the system, because the system looked for the wrong storage partition for old dates. A manual sync-down could then erase that record from the phone as well. On iPhone, shake to report never asked for motion permission, so it silently did nothing. With no internet, the device did not remember the signed-in account, so the app stopped at the login screen. On the home Hero, a negative balance made the period picker and eye button overlap.");
  });
});
