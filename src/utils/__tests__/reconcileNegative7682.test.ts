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
    expect(CURRENT_APP_VERSION).toBe("v7.7.33");
    expect(CURRENT_BUILD_NUMBER).toBe(442);
    expect(VERSION_JSON.version).toBe("v7.7.33");
    expect(VERSION_JSON.buildNumber).toBe(442);
    const top = VERSION_HISTORY[0];
    expect(top.version).toBe("v7.7.33");
    expect(top.buildNumber).toBe(442);
    expect(top.releaseDate).toBe('2026-12-16');
    expect(top.tag).toBe('fix');
    expect(top.titleMy).toBe("မှတ်စု ပုံစံများ ပေါင်းရေးနိုင်၊ #အမှတ်အသား အကွက်သီးသန့်");
    expect(top.titleEn).toBe("Combinable journal templates, separate #tags field");
    expect(top.changesMy).toEqual(VERSION_JSON.changesMy);
    expect(top.changesEn).toEqual(VERSION_JSON.changesEn);
    expect(top.changesMy).toHaveLength(6);
    expect(top.changesEn).toHaveLength(6);
    expect(top.changesMy.join(' ')).not.toContain('Admin');
    expect(top.changesEn.join(' ')).not.toContain('Admin');
    expect(top.changesMy[0]).toBe("ဘာကြောင့် ဖြစ်ရတာလဲ — ခရီးသွား မှတ်စု ရေးထားပြီး အလုပ် မှတ်တမ်း ပုံစံကို နှိပ်လိုက်ရင် ခရီးသွား အကွက်တွေ ပျောက်သွားသလို ဖြစ်ခဲ့ပါတယ် — စာတွေ လုံးဝ မပျက်ပေမယ့် အလုပ်ပုံစံရဲ့ ပထမအကွက်ထဲ အကုန် စုပြုံရောက်သွားပြီး အကွက်ခေါင်းစဉ်တွေ ပျောက်ခဲ့ပါတယ်။ မှတ်စုဟောင်း ပြင်တဲ့အခါမှာလည်း ပုံစံရွေးစရာ မပေါ်ခဲ့ပါ။");
    expect(top.changesEn[0]).toBe("Root cause — Writing a travel log and then tapping the work template made the travel boxes seem to vanish: the words were not deleted, but they were all collapsed into the work template's first box and their box headings were lost. The template picker also did not appear at all when editing an existing note.");
  });
});
