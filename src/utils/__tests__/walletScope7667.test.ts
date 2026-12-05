// [v7.6.67] Wallet-scope follow-through: the entry form opened on
// the wallet picked in Records or on the Dashboard. The two scopes
// were held separately in App and never merged.
// [v7.6.69] SUPERSEDED: the user's order reversed that separation —
// one global wallet pick in App now syncs Dashboard, Records,
// Debts and Analytics, and the edit form opens on the picked
// wallet. The architecture describes below were deleted; the
// helper itself is unchanged and its tests stay. The sync and the
// edit-override rule are covered by walletScope7669.test.ts.
// Source-text assertions (no test renderer in this repo; vitest
// node env). NO path comparisons: sources are read via
// new URL(..., import.meta.url).
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { getSingleSelectedWalletId } from '../../utils/walletSelectionLabel';
import {
  VERSION_HISTORY,
  CURRENT_APP_VERSION,
  CURRENT_BUILD_NUMBER,
} from '../../data/versionHistory';

const VERSION_JSON = JSON.parse(
  readFileSync(new URL('../../../public/version.json', import.meta.url), 'utf8'),
);

describe('getSingleSelectedWalletId helper (v7.6.67)', () => {
  it('exactly one id in the multi-selection wins', () => {
    expect(getSingleSelectedWalletId(['w1'], 'all')).toBe('w1');
    expect(getSingleSelectedWalletId(['w1'], 'w2')).toBe('w1');
  });

  it('the legacy single state wins when the multi-selection is not exactly one', () => {
    expect(getSingleSelectedWalletId([], 'w2')).toBe('w2');
    expect(getSingleSelectedWalletId(['w1', 'w2'], 'w3')).toBe('w3');
  });

  it('all / multi scope with no legacy pick reports null (today\'s fallback)', () => {
    expect(getSingleSelectedWalletId([], 'all')).toBeNull();
    expect(getSingleSelectedWalletId(['w1', 'w2'], 'all')).toBeNull();
  });
});

// ---------- Version bump to v7.6.69 (build 383) ----------

describe('Version bump to v7.6.69 (build 383)', () => {
  it('version constants and history entry match version.json', () => {
    expect(CURRENT_APP_VERSION).toBe('v7.6.81');
    expect(CURRENT_BUILD_NUMBER).toBe(395);
    expect(VERSION_JSON.version).toBe('v7.6.81');
    expect(VERSION_JSON.buildNumber).toBe(395);
    const entry = VERSION_HISTORY[0];
    expect(entry.version).toBe('v7.6.81');
    expect(entry.buildNumber).toBe(395);
    expect(entry.releaseDate).toBe('2026-12-04');
    expect(entry.tag).toBe('fix');
    expect(entry.titleMy).toBe("စုငွေ ကတ်ကို စုငွေအိုး ဖွင့်ထားမှသာ ပြပြီး ရွေးထားတဲ့ ကာလအတွင်း အသားတင်ကိုသာ ပြခြင်း");
    expect(entry.titleEn).toBe("Savings card shows only with an open Savings Pot, with the selected period’s net");
    expect(entry.changesMy).toEqual(VERSION_JSON.changesMy);
    expect(entry.changesEn).toEqual(VERSION_JSON.changesEn);
    expect(entry.changesMy).toHaveLength(1);
    expect(entry.changesEn).toHaveLength(1);
    expect(entry.changesMy[0]).toBe(
      "ဘာကြောင့် ဖြစ်ရတာလဲ — အစီရင်ခံစာ စာမျက်နှာက စုငွေ ကတ်က အချိန်အားလုံးရဲ့ ဝင်ငွေ ထွက်ငွေ အသားတင်ကို ပြခဲ့ပါတယ် — စုငွေအိုး တစ်ခုမှ မဖွင့်ထားရင်တောင် အနုတ်အသားတင် ပေါ်နေခဲ့ပါတယ်။ ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — စုငွေအိုး ဖွင့်ထားတာ တစ်ခုမှ မရှိရင် စုငွေ ကတ်ကို လုံးဝ မပြတော့ပါဘူး — ဖွင့်ထားတဲ့ အိုး ရှိမှသာ ပေါ်ပါတယ် — ပြတဲ့အခါမှာလည်း ရွေးထားတဲ့ ကာလ အတွင်း (ပုံမှန်အားဖြင့် ဒီလ) ဝင်ငွေ ထွက်ငွေ အသားတင်ကိုသာ ပြပါတယ် — စာရင်းရှင်းတမ်း ကာလ ပြောင်းရင် ကတ်ထဲက ပမာဏလည်း လိုက်ပြောင်းပါတယ်။ စာရင်းညှိချက် မှတ်တမ်းတွေကို ထည့်မတွက်တဲ့ စည်းမျဉ်းနဲ့ တခြား ကတ်တွေ၊ စုစုပေါင်းတွေမှာ ဘာမှ မပြောင်းလဲပါဘူး။ စမ်းသပ်စစ်ဆေးမှု ရလဒ် — အိုးမရှိ၊ သိမ်းထားတဲ့ အိုးသာ ရှိ၊ ဖွင့်ထားတဲ့ အိုး ရှိ အခြေအနေတွေနဲ့ မြန်မာ/အင်္ဂလိပ်၊ ဖုန်းအကျယ် နှစ်မျိုးမှာ ကတ် ပေါ်/မပေါ်တာ၊ ဒီလနဲ့ တခြားကာလတွေမှာ ပမာဏ မှန်ကန်တာ စစ်ဆေးအတည်ပြုထားပါတယ်။",
    );
    expect(entry.changesEn[0]).toBe(
      "Root cause — the Reports Savings card showed the all-time income-minus-expense net, so it could show a negative net even with no savings and no Savings Pot open. How it was fixed — the card now renders only when at least one non-archived Savings Pot exists, and its figure is the selected period’s net (the current month by default), following the same statement-period selection as the statement export, so changing the period moves the figure. The reconcile no-count rule, the other cards, totals and the statement output are unchanged. Verification — checked with no pots, only-archived pots and an open pot in Myanmar and English at two phone widths: the card is hidden with no open pot, and with an open pot its figure equals the selected period’s income minus expense, including across period changes.",
    );
  });

  it('change log has no Admin content and releasedAt is present-only', () => {
    expect(VERSION_JSON.changesMy.join(' ')).not.toContain('Admin');
    expect(VERSION_JSON.changesEn.join(' ')).not.toContain('Admin');
    expect(JSON.stringify(VERSION_HISTORY[0])).not.toContain('Admin');
    expect(typeof VERSION_JSON.releasedAt).toBe('string');
    expect(VERSION_JSON.releasedAt.length).toBeGreaterThan(0);
  });
});
