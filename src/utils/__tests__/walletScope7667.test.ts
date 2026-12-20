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
    expect(CURRENT_APP_VERSION).toBe("v7.7.73");
    expect(CURRENT_BUILD_NUMBER).toBe(482);
    expect(VERSION_JSON.version).toBe("v7.7.73");
    expect(VERSION_JSON.buildNumber).toBe(482);
    const entry = VERSION_HISTORY[0];
    expect(entry.version).toBe("v7.7.73");
    expect(entry.buildNumber).toBe(482);
    expect(entry.releaseDate).toBe('2026-12-20');
    expect(entry.tag).toBe('feature');
    expect(entry.titleMy).toBe("အစီအစဉ် ပြက္ခဒိန်");
    expect(entry.titleEn).toBe("Planner calendar");
    expect(entry.changesMy).toEqual(VERSION_JSON.changesMy);
    expect(entry.changesEn).toEqual(VERSION_JSON.changesEn);
    expect(entry.changesMy).toHaveLength(3);
    expect(entry.changesEn).toHaveLength(3);
    expect(entry.changesMy[0]).toBe("ဘာကြောင့် ဖြစ်ရတာလဲ — အစီအစဉ် (Planner) က စာရင်းပုံစံပဲ ရှိပြီး ပြက္ခဒိန်နဲ့ မကြည့်နိုင်ပါ။ စာရင်းပြက္ခဒိန်ချုပ် (Smart Calendar) မှာလည်း အစီအစဉ်တွေကို မှတ်စုအရေအတွက်ထဲ ရောရေတွက်ထားလို့ ဘောပင်အမှတ်က မှတ်စုလား၊ အစီအစဉ်လား မခွဲနိုင်ဘဲ ရက်အသေးစိတ်မှာလည်း အစီအစဉ် မပေါ်ပါ။ ဥပုသ်က အဖွင့်အပိတ် ခလုတ်တစ်ခု နေရာယူထားပြီး ရုံးပိတ်ရက် အစက်ကလည်း အခြားအမှတ်တွေနဲ့ ရောနေကာ နဂါးခေါင်းက မြှားလေးပဲ ဖြစ်ပါသည်။");
    expect(entry.changesEn[0]).toBe("Root cause — the Planner was a list only, with no calendar to see it on. In the Calendar Summary (Smart Calendar) plans were counted inside the notes count, so the pen marker could mean a note, a plan, or both, and the day detail showed no plans at all. The Sabbath took up a toggle, the public-holiday dot crowded the other markers, and the naga head was only a small arrow.");
  });

  it('change log has no Admin content and releasedAt is present-only', () => {
    expect(VERSION_JSON.changesMy.join(' ')).not.toContain('Admin');
    expect(VERSION_JSON.changesEn.join(' ')).not.toContain('Admin');
    expect(JSON.stringify(VERSION_HISTORY[0])).not.toContain('Admin');
    expect(typeof VERSION_JSON.releasedAt).toBe('string');
    expect(VERSION_JSON.releasedAt.length).toBeGreaterThan(0);
  });
});
