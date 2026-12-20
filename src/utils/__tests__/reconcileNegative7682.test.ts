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
    expect(CURRENT_APP_VERSION).toBe("v7.7.86");
    expect(CURRENT_BUILD_NUMBER).toBe(495);
    expect(VERSION_JSON.version).toBe("v7.7.86");
    expect(VERSION_JSON.buildNumber).toBe(495);
    const top = VERSION_HISTORY[0];
    expect(top.version).toBe("v7.7.86");
    expect(top.buildNumber).toBe(495);
    expect(top.releaseDate).toBe('2026-12-20');
    expect(top.tag).toBe('fix');
    expect(top.titleMy).toBe("ပြက္ခဒိန် ပုံတွေကို အတည်ပြုထားတဲ့ စမ်းသပ်ပုံအတိုင်း ပြန်ပြင်ထားပါပြီ");
    expect(top.titleEn).toBe("The calendar pictures now match the approved demo");
    expect(top.changesMy).toEqual(VERSION_JSON.changesMy);
    expect(top.changesEn).toEqual(VERSION_JSON.changesEn);
    expect(top.changesMy).toHaveLength(3);
    expect(top.changesEn).toHaveLength(3);
    expect(top.changesMy.join(' ')).not.toContain('Admin');
    expect(top.changesEn.join(' ')).not.toContain('Admin');
    expect(top.changesMy[0]).toBe("ဘာကြောင့် ဖြစ်ရတာလဲ — အရင်ဗားရှင်းမှာ နောက်ခံပုံကို အကွက်တွေအောက်မှာပဲ ဆွဲဆန့်ထားပြီး အကွက်တွေက ကပ်လျက် ဖောက်ထွင်းမြင်ရလို့ လူပုံတွေ အကွက်တွေထဲ ပြတ်တောက်နေကာ လာဘ်ကောင်အဖွဲ့ကလည်း အကွက်လွတ်ထဲ ညှပ်ထားလို့ ဒီဇင်ဘာမှာ တံဆိပ်လေးလို သေးသွားခဲ့ပါတယ်။ အတည်ပြုထားတဲ့ စမ်းသပ်ပုံနဲ့ မတူတာ မှန်ပါတယ်။");
    expect(top.changesEn[0]).toBe("Root cause — the previous version stretched the scene under the grid only, the edge-to-edge translucent cells sliced the figures across the dates, and the luck-creature group was squeezed into the empty cells, so December showed a tiny stamp. It truly did not match the approved demo.");
  });
});
