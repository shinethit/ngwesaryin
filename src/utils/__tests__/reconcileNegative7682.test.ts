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

describe('Version pins roll to v7.6.83 / build 397', () => {
  it('constants, version.json and the top history entry agree, with one honest change and no Admin strings', () => {
    expect(CURRENT_APP_VERSION).toBe('v7.6.83');
    expect(CURRENT_BUILD_NUMBER).toBe(397);
    expect(VERSION_JSON.version).toBe('v7.6.83');
    expect(VERSION_JSON.buildNumber).toBe(397);
    const top = VERSION_HISTORY[0];
    expect(top.version).toBe('v7.6.83');
    expect(top.buildNumber).toBe(397);
    expect(top.releaseDate).toBe('2026-12-05');
    expect(top.tag).toBe('fix');
    expect(top.titleMy).toBe(
      'တူညီတဲ့ Unit ရှိနှင့်ပြီးသားဆို သတိပေးပြီး ထပ်မထည့်ခြင်း',
    );
    expect(top.titleEn).toBe(
      'Duplicate units are blocked with an alert instead of being added again',
    );
    expect(top.changesMy).toEqual(VERSION_JSON.changesMy);
    expect(top.changesEn).toEqual(VERSION_JSON.changesEn);
    expect(top.changesMy).toHaveLength(1);
    expect(top.changesEn).toHaveLength(1);
    expect(top.changesMy.join(' ')).not.toContain('Admin');
    expect(top.changesEn.join(' ')).not.toContain('Admin');
    expect(top.changesMy[0]).toBe(
      'ဘာကြောင့် ဖြစ်ရတာလဲ — ဆိုင်ကတ်မှာ ဈေးနှုန်းထည့်တဲ့အခါ ရှိနှင့်ပြီးသား Unit ကို ထပ်ရိုက်ထည့်မိရင် သတိပေးချက် မပြဘဲ Unit စာရင်းထဲမှာ ထပ်တိုးသွားခဲ့ပါတယ်။ ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — ရိုက်ထည့်တဲ့ Unit က ရှိနှင့်ပြီးသား Unit နဲ့ တူနေရင် အဲဒီ Unit နာမည်နဲ့ သတိပေးချက် ပြပြီး ထပ်မထည့်တော့ပါဘူး — ဈေးနှုန်းကိုတော့ ရှိနှင့်ပြီးသား Unit နဲ့ပဲ ပုံမှန်အတိုင်း သိမ်းပါတယ် — စာရင်းထဲက ရွေးချယ်တဲ့ Unit ကိုတော့ သတိပေးချက် မပြပါဘူး။ စမ်းသပ်စစ်ဆေးမှု ရလဒ် — ရှိနှင့်ပြီးသား Unit၊ အသစ် Unit၊ ရွေးချယ်တဲ့ Unit၊ ဂဏန်းစကားလုံးပါတဲ့ Unit တွေကို မြန်မာ/အင်္ဂလိပ်၊ ဖုန်းအကျယ် နှစ်မျိုးမှာ စစ်ဆေးအတည်ပြုထားပါတယ်။',
    );
    expect(top.changesEn[0]).toBe(
      'Root cause — when adding a price on a shop card, typing a unit that already existed added it to the unit list again silently, with no warning. How it was fixed — a typed unit that matches an existing unit now shows an alert naming that unit and is not added again — the price itself still saves with the existing unit — and picking a unit from the dropdown never shows the alert. Verification — existing-unit, new-unit, dropdown-selection and number-word unit cases were checked in Myanmar and English at two phone widths.',
    );
  });
});
