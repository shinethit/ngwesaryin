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
    expect(CURRENT_APP_VERSION).toBe('v7.6.85');
    expect(CURRENT_BUILD_NUMBER).toBe(399);
    expect(VERSION_JSON.version).toBe('v7.6.85');
    expect(VERSION_JSON.buildNumber).toBe(399);
    const entry = VERSION_HISTORY[0];
    expect(entry.version).toBe('v7.6.85');
    expect(entry.buildNumber).toBe(399);
    expect(entry.releaseDate).toBe('2026-12-05');
    expect(entry.tag).toBe('feature');
    expect(entry.titleMy).toBe("အက်ပ်ကို ထိုင်း နှင့် တရုတ် ဘာသာစကားဖြင့် သုံးနိုင်ပါပြီ");
    expect(entry.titleEn).toBe("The app now works in Thai and Chinese");
    expect(entry.changesMy).toEqual(VERSION_JSON.changesMy);
    expect(entry.changesEn).toEqual(VERSION_JSON.changesEn);
    expect(entry.changesMy).toHaveLength(14);
    expect(entry.changesEn).toHaveLength(14);
    expect(entry.changesMy[0]).toBe(
      "ဘာကြောင့် ဖြစ်ရတာလဲ — ထိုင်း နှင့် တရုတ် ရွေးချယ်စရာ ပါခဲ့ပေမယ့် အက်ပ်က အင်္ဂလိပ်လိုပဲ ပြနေခဲ့ပါတယ် — ဘာသာစကား ရွေးချယ်မှုက အလုပ်မဖြစ်ခဲ့ပါဘူး။ ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — မြန်မာ၊ အင်္ဂလိပ်၊ ထိုင်း၊ တရုတ် လေးမျိုးလုံးအတွက် ဘာသာပြန်ထားတဲ့ စာသားတွေကို ထည့်သွင်းပြီး ဘာသာစကား ရွေးချယ်မှုက အမှန်တကယ် အလုပ်ဖြစ်အောင် ပြင်ပေးထားပါတယ် — ရက်စွဲတွေ၊ ငွေပမာဏတွေ (သိန်း/แสน/万) နဲ့ ဖောင်အညွှန်းတွေလည်း ရွေးထားတဲ့ ဘာသာစကားနဲ့ ပြပါတယ် — ဘာသာပြန်ချက် မရသေးတဲ့ အကူအညီစာသားတွေကိုတော့ အင်္ဂလိပ်လိုပဲ ဆက်ပြထားပါတယ်။ စမ်းသပ်စစ်ဆေးမှု ရလဒ် — ဘာသာစကား လေးမျိုးလုံး၊ ဖုန်းအကျယ် နှစ်မျိုးမှာ စခရင်တိုင်းကို စစ်ဆေးအတည်ပြုထားပါတယ် — ထိုင်း/တရုတ် စာလုံးပုံစံနဲ့ ပြသမှုကိုတော့ ဖုန်းပေါ်မှာ တိုက်ရိုက် စစ်ဆေးရန် ကျန်နေပါသေးတယ်။",
    );
    expect(entry.changesEn[0]).toBe(
      "Root cause — Thai and Chinese were offered in the picker, but the app only ever rendered English for them, so the choice did nothing. How it was fixed — filed Thai and Chinese strings are now wired in and the language choice actually applies: dates, amounts (lakh/แสน/万) and form labels all follow the picked language, while helper texts with no filed translation still show in English. Verification — every screen was checked in all four languages at two phone widths; Thai/Chinese font rendering still needs a direct check on a phone.",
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
