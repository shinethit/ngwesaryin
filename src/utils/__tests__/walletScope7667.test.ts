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
    expect(CURRENT_APP_VERSION).toBe("v7.8.1");
    expect(CURRENT_BUILD_NUMBER).toBe(510);
    expect(VERSION_JSON.version).toBe("v7.8.1");
    expect(VERSION_JSON.buildNumber).toBe(510);
    const entry = VERSION_HISTORY[0];
    expect(entry.version).toBe("v7.8.1");
    expect(entry.buildNumber).toBe(510);
    expect(entry.releaseDate).toBe('2026-12-23');
    expect(entry.tag).toBe('fix');
    expect(entry.titleMy).toBe("ရက်စွဲအဟောင်း စာရင်း မပျောက်တော့ပါ၊ လှုပ်ခါတင်ပြမှု အလုပ်လုပ်ပါပြီ");
    expect(entry.titleEn).toBe("Backdated records stay safe, shake report works");
    expect(entry.changesMy).toEqual(VERSION_JSON.changesMy);
    expect(entry.changesEn).toEqual(VERSION_JSON.changesEn);
    expect(entry.changesMy).toHaveLength(3);
    expect(entry.changesEn).toHaveLength(3);
    expect(entry.changesMy[0]).toBe("ဘာကြောင့် ဖြစ်ရတာလဲ — ၂၀၂၆ မတိုင်ခင် ရက်စွဲ (ဥပမာ ၂၀၂၅-၀၇-၀၃) နဲ့ စာရင်းထည့်ရင် စနစ်ဘက်က သိမ်းဆည်းနေရာကို မှားရှာမိလို့ FORBIDDEN ဖြစ်ပြီး စာရင်း မတက်ခဲ့ပါ။ အဲဒီစာရင်းကို လက်ဖြင့် Sync ဆွဲချရင် ဖုန်းထဲကပါ ပျောက်သွားနိုင်ခဲ့ပြီး iPhone မှာ လှုပ်ခါတင်ပြမှုကလည်း ခွင့်ပြုချက် မတောင်းမိလို့ အလုပ်မလုပ်ခဲ့ပါ။ အင်တာနက် မရှိရင် ဝင်ထားပြီးသား အကောင့်ကိုပါ စက်က မမှတ်မိလို့ Login မျက်နှာပြင်မှာပဲ ရပ်နေခဲ့ပါတယ်။ ပင်မမျက်နှာ Hero မှာလည်း လက်ကျန်အနှုတ် ပြနေရင် ကာလရွေးချယ်မှုနဲ့ မျက်လုံးခလုတ် ထပ်နေခဲ့ပါတယ်။");
    expect(entry.changesEn[0]).toBe("Root cause — a record dated before 2026 (for example 2025-07-03) failed with FORBIDDEN and never reached the system, because the system looked for the wrong storage partition for old dates. A manual sync-down could then erase that record from the phone as well. On iPhone, shake to report never asked for motion permission, so it silently did nothing. With no internet, the device did not remember the signed-in account, so the app stopped at the login screen. On the home Hero, a negative balance made the period picker and eye button overlap.");
  });

  it('change log has no Admin content and releasedAt is present-only', () => {
    expect(VERSION_JSON.changesMy.join(' ')).not.toContain('Admin');
    expect(VERSION_JSON.changesEn.join(' ')).not.toContain('Admin');
    expect(JSON.stringify(VERSION_HISTORY[0])).not.toContain('Admin');
    expect(typeof VERSION_JSON.releasedAt).toBe('string');
    expect(VERSION_JSON.releasedAt.length).toBeGreaterThan(0);
  });
});
