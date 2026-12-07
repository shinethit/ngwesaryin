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
    expect(CURRENT_APP_VERSION).toBe('v7.6.86');
    expect(CURRENT_BUILD_NUMBER).toBe(400);
    expect(VERSION_JSON.version).toBe('v7.6.86');
    expect(VERSION_JSON.buildNumber).toBe(400);
    const entry = VERSION_HISTORY[0];
    expect(entry.version).toBe('v7.6.86');
    expect(entry.buildNumber).toBe(400);
    expect(entry.releaseDate).toBe('2026-12-06');
    expect(entry.tag).toBe('feature');
    expect(entry.titleMy).toBe("နာမည်ရှိရင် Menu Update လုပ်လို့ရပါပြီ");
    expect(entry.titleEn).toBe("Menu updates now work with just a shop name");
    expect(entry.changesMy).toEqual(VERSION_JSON.changesMy);
    expect(entry.changesEn).toEqual(VERSION_JSON.changesEn);
    expect(entry.changesMy).toHaveLength(1);
    expect(entry.changesEn).toHaveLength(1);
    expect(entry.changesMy[0]).toBe(
      "ဘာကြောင့် ဖြစ်ရတာလဲ — ဆိုင်နာမည်သက်သက် ရိုက်ထည့်ထားတဲ့ စာရင်းမှာ Menu Update လုပ်ဖို့ ဆိုင်အသေးစိတ် (ဖုန်း/လိပ်စာ) ဖြည့်ပြီးမှ ရခဲ့တာမို့၊ အသေးစိတ်မဖြည့်သေးတဲ့ ဆိုင်တွေရဲ့ Menu က အပ်ဒိတ်မဖြစ်ခဲ့ပါဘူး။ ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — နာမည်ရှိရင် Menu Update လုပ်လို့ရပါပြီ — အတည်ပြုလိုက်ရင် နာမည်သက်သက် ကိုယ်ပိုင်ဆိုင်မှတ်တမ်း အသစ် အလိုအလျောက် ဖန်တီးပြီး Menu ရေးပေးပါတယ် — အသေးစိတ်ဖြည့်ဖို့ သတိပေးချက် (အဝါရောင် အမှတ်အသား) ကတော့ အရင်အတိုင်း ကျန်ပါတယ်။ စမ်းသပ်စစ်ဆေးမှု ရလဒ် — ဆိုင်အသစ်၊ ဆိုင်ဟောင်း၊ သတိပေးချက် ငြင်းထားတဲ့ ဆိုင်နဲ့ အများပြင်ဆိုင်တို့ကို မြန်မာ/အင်္ဂလိပ်၊ ဖုန်းအကျယ် နှစ်မျိုးမှာ စစ်ဆေးအတည်ပြုထားပါတယ်။",
    );
    expect(entry.changesEn[0]).toBe(
      "Root cause — a menu update for a typed shop name needed the shop details (phone/address) filled first, so shops without details never got their menu updated. How it was fixed — a name alone is now enough: confirming creates a new name-only private shop record and writes the menu — the fill-in-details reminder (amber badge) stays exactly as before. Verification — a brand-new shop, an existing shop, a dismissed shop and a public shop were checked in Myanmar and English at two phone widths.",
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
