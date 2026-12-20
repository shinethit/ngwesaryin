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
    expect(CURRENT_APP_VERSION).toBe("v7.7.86");
    expect(CURRENT_BUILD_NUMBER).toBe(495);
    expect(VERSION_JSON.version).toBe("v7.7.86");
    expect(VERSION_JSON.buildNumber).toBe(495);
    const entry = VERSION_HISTORY[0];
    expect(entry.version).toBe("v7.7.86");
    expect(entry.buildNumber).toBe(495);
    expect(entry.releaseDate).toBe('2026-12-20');
    expect(entry.tag).toBe('fix');
    expect(entry.titleMy).toBe("ပြက္ခဒိန် ပုံတွေကို အတည်ပြုထားတဲ့ စမ်းသပ်ပုံအတိုင်း ပြန်ပြင်ထားပါပြီ");
    expect(entry.titleEn).toBe("The calendar pictures now match the approved demo");
    expect(entry.changesMy).toEqual(VERSION_JSON.changesMy);
    expect(entry.changesEn).toEqual(VERSION_JSON.changesEn);
    expect(entry.changesMy).toHaveLength(3);
    expect(entry.changesEn).toHaveLength(3);
    expect(entry.changesMy[0]).toBe("ဘာကြောင့် ဖြစ်ရတာလဲ — အရင်ဗားရှင်းမှာ နောက်ခံပုံကို အကွက်တွေအောက်မှာပဲ ဆွဲဆန့်ထားပြီး အကွက်တွေက ကပ်လျက် ဖောက်ထွင်းမြင်ရလို့ လူပုံတွေ အကွက်တွေထဲ ပြတ်တောက်နေကာ လာဘ်ကောင်အဖွဲ့ကလည်း အကွက်လွတ်ထဲ ညှပ်ထားလို့ ဒီဇင်ဘာမှာ တံဆိပ်လေးလို သေးသွားခဲ့ပါတယ်။ အတည်ပြုထားတဲ့ စမ်းသပ်ပုံနဲ့ မတူတာ မှန်ပါတယ်။");
    expect(entry.changesEn[0]).toBe("Root cause — the previous version stretched the scene under the grid only, the edge-to-edge translucent cells sliced the figures across the dates, and the luck-creature group was squeezed into the empty cells, so December showed a tiny stamp. It truly did not match the approved demo.");
  });

  it('change log has no Admin content and releasedAt is present-only', () => {
    expect(VERSION_JSON.changesMy.join(' ')).not.toContain('Admin');
    expect(VERSION_JSON.changesEn.join(' ')).not.toContain('Admin');
    expect(JSON.stringify(VERSION_HISTORY[0])).not.toContain('Admin');
    expect(typeof VERSION_JSON.releasedAt).toBe('string');
    expect(VERSION_JSON.releasedAt.length).toBeGreaterThan(0);
  });
});
