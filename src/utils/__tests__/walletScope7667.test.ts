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
    expect(CURRENT_APP_VERSION).toBe("v7.7.92");
    expect(CURRENT_BUILD_NUMBER).toBe(501);
    expect(VERSION_JSON.version).toBe("v7.7.92");
    expect(VERSION_JSON.buildNumber).toBe(501);
    const entry = VERSION_HISTORY[0];
    expect(entry.version).toBe("v7.7.92");
    expect(entry.buildNumber).toBe(501);
    expect(entry.releaseDate).toBe('2026-12-21');
    expect(entry.tag).toBe('fix');
    expect(entry.titleMy).toBe("Sync Failed ထပ်နေတာတွေ ရှင်းပြီး Cloud အခြေအနေ အမှန်ပြပါပြီ");
    expect(entry.titleEn).toBe("Duplicate sync failures cleared, Cloud state shown honestly");
    expect(entry.changesMy).toEqual(VERSION_JSON.changesMy);
    expect(entry.changesEn).toEqual(VERSION_JSON.changesEn);
    expect(entry.changesMy).toHaveLength(4);
    expect(entry.changesEn).toHaveLength(4);
    expect(entry.changesMy[0]).toBe("ဘာကြောင့် ဖြစ်ရတာလဲ — မအောင်မြင်တဲ့ Sync အရာတစ်ခုကို ပြန်ပို့တိုင်း အဟောင်းတွေ မရှင်းဘဲ အသစ်တွေ ထပ်တိုးနေခဲ့လို့ တစ်ခုတည်းက လေးခုအထိ ထပ်ပေါ်နေခဲ့ပါတယ်။ နောက်စက်က အပြောင်းအလဲကို စောင့်ကြည့်တဲ့ ချိတ်ဆက်မှု ပြန်ဆက်တဲ့အခါနဲ့ ပုံမှန် စစ်ဆေးတဲ့အခါမှာလည်း ဒေတာ တကယ် မရသေးခင် ရပြီးလို့ မှတ်လိုက်တာမျိုး ရှိခဲ့ပြီး Cloud ဒေတာ မရလို့ စက်ထဲ သိမ်းထားတာကို ပြနေချိန်မှာလည်း အသစ်ရသလို ထင်ရခဲ့ပါတယ်။ အမှားခေါင်းစဉ်ကလည်း သုံးနေတဲ့ စနစ်နဲ့ မကိုက်ဘဲ အဟောင်းနာမည် ပြနေခဲ့ပါတယ်။");
    expect(entry.changesEn[0]).toBe("Root cause — every retry of a failed sync item added another copy instead of clearing the old ones, so one item could show up four times. When the change-watching connection reconnected, and on the regular check, a change could also be marked received before the data had truly arrived, and saved-on-device data shown while Cloud data could not be fetched looked exactly like fresh data. The error heading also named the old system instead of the one actually in use.");
  });

  it('change log has no Admin content and releasedAt is present-only', () => {
    expect(VERSION_JSON.changesMy.join(' ')).not.toContain('Admin');
    expect(VERSION_JSON.changesEn.join(' ')).not.toContain('Admin');
    expect(JSON.stringify(VERSION_HISTORY[0])).not.toContain('Admin');
    expect(typeof VERSION_JSON.releasedAt).toBe('string');
    expect(VERSION_JSON.releasedAt.length).toBeGreaterThan(0);
  });
});
