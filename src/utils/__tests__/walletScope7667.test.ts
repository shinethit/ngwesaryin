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
    expect(CURRENT_APP_VERSION).toBe("v7.7.94");
    expect(CURRENT_BUILD_NUMBER).toBe(503);
    expect(VERSION_JSON.version).toBe("v7.7.94");
    expect(VERSION_JSON.buildNumber).toBe(503);
    const entry = VERSION_HISTORY[0];
    expect(entry.version).toBe("v7.7.94");
    expect(entry.buildNumber).toBe(503);
    expect(entry.releaseDate).toBe('2026-12-21');
    expect(entry.tag).toBe('fix');
    expect(entry.titleMy).toBe("Shared Wallet မှာ ဘယ်သူ ထည့်ထားလဲ နာမည် ပေါ်ပါပြီ");
    expect(entry.titleEn).toBe("Shared wallets now show who added each record");
    expect(entry.changesMy).toEqual(VERSION_JSON.changesMy);
    expect(entry.changesEn).toEqual(VERSION_JSON.changesEn);
    expect(entry.changesMy).toHaveLength(3);
    expect(entry.changesEn).toHaveLength(3);
    expect(entry.changesMy[0]).toBe("ဘာကြောင့် ဖြစ်ရတာလဲ — ထည့်သူနာမည် ပြတဲ့ တံဆိပ်က အက်ပ်ထဲမှာ ရှိပြီးသားဖြစ်ပေမဲ့ Cloud က ထည့်သူနံပါတ်ကိုသာ ပြန်ပေးပြီး နာမည် မပါလာလို့ တခြားသူ ထည့်ထားတဲ့ မှတ်တမ်းတွေမှာ နာမည် လုံးဝ မပေါ်ခဲ့ပါဘူး။ ကိုယ်ပိုင် မျှဝေအိတ်ကို ပိုင်ရှင်ကိုယ်တိုင် ကြည့်တဲ့အခါမှာလည်း မျှဝေထားတယ်လို့ မမှတ်မိတဲ့ အချက်တစ်ခု ရှိခဲ့ပြီး မှတ်တမ်းကို ပြင်လိုက်ရင် မူရင်းထည့်သူနေရာမှာ ပြင်သူ ဖြစ်သွားနိုင်ခဲ့ပါတယ်။");
    expect(entry.changesEn[0]).toBe("Root cause — the name chip already existed in the app, but Cloud returned only the adder identity number and never the name, so entries added by someone else showed no name at all. The owner looking at their own shared wallet was also not recognised as looking at a shared wallet, and editing a record could replace the original adder with the editor.");
  });

  it('change log has no Admin content and releasedAt is present-only', () => {
    expect(VERSION_JSON.changesMy.join(' ')).not.toContain('Admin');
    expect(VERSION_JSON.changesEn.join(' ')).not.toContain('Admin');
    expect(JSON.stringify(VERSION_HISTORY[0])).not.toContain('Admin');
    expect(typeof VERSION_JSON.releasedAt).toBe('string');
    expect(VERSION_JSON.releasedAt.length).toBeGreaterThan(0);
  });
});
