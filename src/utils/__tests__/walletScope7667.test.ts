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
    expect(CURRENT_APP_VERSION).toBe('v7.6.82');
    expect(CURRENT_BUILD_NUMBER).toBe(396);
    expect(VERSION_JSON.version).toBe('v7.6.82');
    expect(VERSION_JSON.buildNumber).toBe(396);
    const entry = VERSION_HISTORY[0];
    expect(entry.version).toBe('v7.6.82');
    expect(entry.buildNumber).toBe(396);
    expect(entry.releaseDate).toBe('2026-12-05');
    expect(entry.tag).toBe('fix');
    expect(entry.titleMy).toBe("အနှုတ် လက်ကျန်ငွေနဲ့လည်း စာရင်းညှိနိုင်အောင် ပြင်ဆင်ခြင်း");
    expect(entry.titleEn).toBe("Reconcile works with a negative actual balance");
    expect(entry.changesMy).toEqual(VERSION_JSON.changesMy);
    expect(entry.changesEn).toEqual(VERSION_JSON.changesEn);
    expect(entry.changesMy).toHaveLength(1);
    expect(entry.changesEn).toHaveLength(1);
    expect(entry.changesMy[0]).toBe(
      "ဘာကြောင့် ဖြစ်ရတာလဲ — စာရင်းညှိတဲ့အခါ လက်ကျန်ငွေ အမှန်က အနှုတ်ဖြစ်နေရင် (ဥပမာ -၅၀၀၀၀) အတည်ပြုခလုတ်က နှိပ်၍မရဘဲ ညှိ၍မရခဲ့ပါ။ ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — အနှုတ် လက်ကျန်ငွေကိုလည်း ညှိနိုင်အောင် ပြင်ပေးထားပါတယ် — အနှုတ်ရိုက်ထည့်လိုက်တာနဲ့ အတည်ပြုခလုတ် ပွင့်ပြီး ညှိပြီးရင် လက်ကျန်ငွေက အနှုတ်အတိုင်း သိမ်းပါတယ် — လိုအပ်ရင် စာရင်းညှိချက် စာကြောင်းလည်း ပုံမှန်အတိုင်း ထွက်ပါတယ်။ တခြားအရာ ဘာမှ မပြောင်းလဲပါ။ စမ်းသပ်စစ်ဆေးမှု ရလဒ် — အနှုတ်လက်ကျန်နဲ့ ညှိတာ၊ အပေါင်းကနေ အနှုတ်ကို ညှိတာ၊ အနှုတ်ကနေ အပေါင်းကို ညှိတာ၊ မြန်မာဂဏန်းနဲ့ အနှုတ်ရိုက်တာတွေကို မြန်မာ/အင်္ဂလိပ်၊ ဖုန်းအကျယ် နှစ်မျိုးမှာ စစ်ဆေးအတည်ပြုထားပါတယ်။",
    );
    expect(entry.changesEn[0]).toBe(
      "Root cause — when reconciling, a negative actual balance (for example -50000) could not be reconciled: the Confirm button stayed disabled and the submit was blocked. How it was fixed — a negative actual balance can now be reconciled: typing a negative value enables the Confirm button, and after reconciling the balance is saved as the negative value, with the usual reconcile adjustment line when one is needed. Nothing else changed. Verification — reconciling with a negative balance, from positive to negative, from negative to positive, and typing a negative Myanmar-digit value were checked in Myanmar and English at two phone widths.",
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
