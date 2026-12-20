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
