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
    expect(CURRENT_APP_VERSION).toBe("v7.7.10");
    expect(CURRENT_BUILD_NUMBER).toBe(419);
    expect(VERSION_JSON.version).toBe("v7.7.10");
    expect(VERSION_JSON.buildNumber).toBe(419);
    const entry = VERSION_HISTORY[0];
    expect(entry.version).toBe("v7.7.10");
    expect(entry.buildNumber).toBe(419);
    expect(entry.releaseDate).toBe('2026-12-14');
    expect(entry.tag).toBe('feature');
    expect(entry.titleMy).toBe("ကဏ္ဍ အကြံပြုချက်၊ အလေ့အထ ကတ်၊ အရေးပေါ် ရန်ပုံငွေ ခန့်မှန်းချက်နှင့် CSV ကာလ ရွေးချယ်မှု");
    expect(entry.titleEn).toBe("Category suggestions, habit card, emergency-fund estimate and CSV period choice");
    expect(entry.changesMy).toEqual(VERSION_JSON.changesMy);
    expect(entry.changesEn).toEqual(VERSION_JSON.changesEn);
    expect(entry.changesMy).toHaveLength(8);
    expect(entry.changesEn).toHaveLength(8);
    expect(entry.changesMy[0]).toBe("ဘာကြောင့် ဖြစ်ရတာလဲ — ကဏ္ဍကို ကိုယ့်မှတ်တမ်းအရ အကြံပြုတာ မရှိခဲ့ပါ၊ အရေးပေါ် ရန်ပုံငွေ ပစ်မှတ်ကို ကိုယ့်သုံးစွဲမှုအရ ခန့်မှန်းတာ မရှိခဲ့ပါ၊ မှတ်တမ်းတင်တဲ့ အလေ့အထကို အေးအေးဆေးဆေး ပြတာ မရှိခဲ့ပါ၊ CSV ထုတ်ရာမှာ ကာလ ရွေးလို့ မရခဲ့ပါ။");
    expect(entry.changesEn[0]).toBe("Root cause — There was no category suggestion from your own records, no emergency-fund target estimated from your own spending, no calm view of your recording habit, and CSV export could not be limited to a period.");
  });

  it('change log has no Admin content and releasedAt is present-only', () => {
    expect(VERSION_JSON.changesMy.join(' ')).not.toContain('Admin');
    expect(VERSION_JSON.changesEn.join(' ')).not.toContain('Admin');
    expect(JSON.stringify(VERSION_HISTORY[0])).not.toContain('Admin');
    expect(typeof VERSION_JSON.releasedAt).toBe('string');
    expect(VERSION_JSON.releasedAt.length).toBeGreaterThan(0);
  });
});
