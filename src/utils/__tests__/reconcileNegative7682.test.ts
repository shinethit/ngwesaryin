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
    expect(CURRENT_APP_VERSION).toBe('v7.6.86');
    expect(CURRENT_BUILD_NUMBER).toBe(400);
    expect(VERSION_JSON.version).toBe('v7.6.86');
    expect(VERSION_JSON.buildNumber).toBe(400);
    const top = VERSION_HISTORY[0];
    expect(top.version).toBe('v7.6.86');
    expect(top.buildNumber).toBe(400);
    expect(top.releaseDate).toBe('2026-12-06');
    expect(top.tag).toBe('feature');
    expect(top.titleMy).toBe(
      'နာမည်ရှိရင် Menu Update လုပ်လို့ရပါပြီ',
    );
    expect(top.titleEn).toBe(
      'Menu updates now work with just a shop name',
    );
    expect(top.changesMy).toEqual(VERSION_JSON.changesMy);
    expect(top.changesEn).toEqual(VERSION_JSON.changesEn);
    expect(top.changesMy).toHaveLength(1);
    expect(top.changesEn).toHaveLength(1);
    expect(top.changesMy.join(' ')).not.toContain('Admin');
    expect(top.changesEn.join(' ')).not.toContain('Admin');
    expect(top.changesMy[0]).toBe(
      'ဘာကြောင့် ဖြစ်ရတာလဲ — ဆိုင်နာမည်သက်သက် ရိုက်ထည့်ထားတဲ့ စာရင်းမှာ Menu Update လုပ်ဖို့ ဆိုင်အသေးစိတ် (ဖုန်း/လိပ်စာ) ဖြည့်ပြီးမှ ရခဲ့တာမို့၊ အသေးစိတ်မဖြည့်သေးတဲ့ ဆိုင်တွေရဲ့ Menu က အပ်ဒိတ်မဖြစ်ခဲ့ပါဘူး။ ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — နာမည်ရှိရင် Menu Update လုပ်လို့ရပါပြီ — အတည်ပြုလိုက်ရင် နာမည်သက်သက် ကိုယ်ပိုင်ဆိုင်မှတ်တမ်း အသစ် အလိုအလျောက် ဖန်တီးပြီး Menu ရေးပေးပါတယ် — အသေးစိတ်ဖြည့်ဖို့ သတိပေးချက် (အဝါရောင် အမှတ်အသား) ကတော့ အရင်အတိုင်း ကျန်ပါတယ်။ စမ်းသပ်စစ်ဆေးမှု ရလဒ် — ဆိုင်အသစ်၊ ဆိုင်ဟောင်း၊ သတိပေးချက် ငြင်းထားတဲ့ ဆိုင်နဲ့ အများပြင်ဆိုင်တို့ကို မြန်မာ/အင်္ဂလိပ်၊ ဖုန်းအကျယ် နှစ်မျိုးမှာ စစ်ဆေးအတည်ပြုထားပါတယ်။',
    );
    expect(top.changesEn[0]).toBe(
      'Root cause — a menu update for a typed shop name needed the shop details (phone/address) filled first, so shops without details never got their menu updated. How it was fixed — a name alone is now enough: confirming creates a new name-only private shop record and writes the menu — the fill-in-details reminder (amber badge) stays exactly as before. Verification — a brand-new shop, an existing shop, a dismissed shop and a public shop were checked in Myanmar and English at two phone widths.',
    );
  });
});
