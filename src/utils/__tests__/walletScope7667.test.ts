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
    expect(CURRENT_APP_VERSION).toBe("v7.7.14");
    expect(CURRENT_BUILD_NUMBER).toBe(423);
    expect(VERSION_JSON.version).toBe("v7.7.14");
    expect(VERSION_JSON.buildNumber).toBe(423);
    const entry = VERSION_HISTORY[0];
    expect(entry.version).toBe("v7.7.14");
    expect(entry.buildNumber).toBe(423);
    expect(entry.releaseDate).toBe('2026-12-15');
    expect(entry.tag).toBe('fix');
    expect(entry.titleMy).toBe("အင်တာနက်မရှိဘဲ ဖွင့်နိုင်မှုနှင့် ဆာဗာချိတ်မရချိန် အသိပေးချက်");
    expect(entry.titleEn).toBe("Opens offline and a clear notice when the server is unreachable");
    expect(entry.changesMy).toEqual(VERSION_JSON.changesMy);
    expect(entry.changesEn).toEqual(VERSION_JSON.changesEn);
    expect(entry.changesMy).toHaveLength(5);
    expect(entry.changesEn).toHaveLength(5);
    expect(entry.changesMy[0]).toBe("ဘာကြောင့် ဖြစ်ရတာလဲ — အင်တာနက် မရှိချိန် သို့မဟုတ် ဆာဗာနဲ့ ချိတ်မရချိန်တွင် App မပွင့်ခဲ့ပါ။ App ဖိုင်များ ကြိုသိမ်းရာတွင် ဖိုင်တစ်ခု ပျက်ကွက်/ကြာမြင့်လျှင် သိမ်းဆည်းမှုတစ်ခုလုံး ပျက်ပြီး offline ပုံစံ မရှိတော့ဘဲ၊ စတင်ချိန်တွင်လည်း ကွန်ရက်ကို စောင့်နေရသဖြင့် စက်ထဲက ဒေတာ ရှိပါလျက် မျက်နှာပြင် မပေါ်ခဲ့ပါ။");
    expect(entry.changesEn[0]).toBe("Root cause — The app would not open offline or when the server could not be reached. Pre-caching the app files was all-or-nothing, so one failed or hanging file destroyed the whole offline copy, and startup waited on the network even though your data was already on the device.");
  });

  it('change log has no Admin content and releasedAt is present-only', () => {
    expect(VERSION_JSON.changesMy.join(' ')).not.toContain('Admin');
    expect(VERSION_JSON.changesEn.join(' ')).not.toContain('Admin');
    expect(JSON.stringify(VERSION_HISTORY[0])).not.toContain('Admin');
    expect(typeof VERSION_JSON.releasedAt).toBe('string');
    expect(VERSION_JSON.releasedAt.length).toBeGreaterThan(0);
  });
});
