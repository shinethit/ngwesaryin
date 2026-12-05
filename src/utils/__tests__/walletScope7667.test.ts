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
    expect(CURRENT_APP_VERSION).toBe('v7.6.79');
    expect(CURRENT_BUILD_NUMBER).toBe(393);
    expect(VERSION_JSON.version).toBe('v7.6.79');
    expect(VERSION_JSON.buildNumber).toBe(393);
    const entry = VERSION_HISTORY[0];
    expect(entry.version).toBe('v7.6.79');
    expect(entry.buildNumber).toBe(393);
    expect(entry.releaseDate).toBe('2026-12-04');
    expect(entry.tag).toBe('fix');
    expect(entry.titleMy).toBe("ခွဲရေးပစ္စည်းများ ဈေးနှိုင်းယှဉ်မှာ ပေါ်လာခြင်း");
    expect(entry.titleEn).toBe("Split slices now appear in Price Compare");
    expect(entry.changesMy).toEqual(VERSION_JSON.changesMy);
    expect(entry.changesEn).toEqual(VERSION_JSON.changesEn);
    expect(entry.changesMy).toHaveLength(1);
    expect(entry.changesEn).toHaveLength(1);
    expect(entry.changesMy[0]).toBe(
      "ဘာကြောင့် ဖြစ်ရတာလဲ — ခွဲရေးဖွင့်ထားတဲ့ မှတ်တမ်းမှာ ဈေးဝယ်စာရင်းမပါတော့ ဈေးနှိုင်းယှဉ်က ပစ္စည်းတစ်ခုမှ မတွေ့ခဲ့ပါဘူး။ ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — အမည်ပါတဲ့ ခွဲရေးအပိုင်းတိုင်းကို ဈေးဝယ်ပစ္စည်းတစ်ခုလို ဖတ်ပြီး ဈေးနှိုင်းယှဉ်မှာ ပြထားပါတယ် — ဈေး၊ အရေအတွက်၊ ဆိုင်၊ ကဏ္ဍအတိုင်း၊ တခြားဆိုင်တွေရဲ့ဈေးနဲ့လည်း ယှဉ်ပြပါတယ်။ ပစ္စည်းရော ခွဲရေးရော ပါတဲ့ မှတ်တမ်းဆိုရင် ခွဲရေးအပိုင်းတွေကိုပဲ ပြပြီး နှစ်ခါ မတွက်ပါဘူး။ အမည်မပါတဲ့ အပိုင်းကတော့ ပစ္စည်းအဖြစ် မပေါ်ပါဘူး။ စမ်းသပ်စစ်ဆေးမှု ရလဒ် — ခွဲရေးမှတ်တမ်း၊ နှစ်မျိုးလုံးပါတဲ့ မှတ်တမ်း၊ အမည်မပါတဲ့ အပိုင်း၊ ခရီးစဉ်စုစုပေါင်း မှတ်တမ်းတွေနဲ့ စစ်ဆေးပြီး ဈေးနှိုင်းယှဉ် မျက်နှာပြင်မှာ မှန်ကန်စွာ ပေါ်တာ အတည်ပြုထားပါတယ်။ စုစုပေါင်းပမာဏနှင့် သိမ်းဆည်းထားသော အချက်အလက်များ ပြောင်းလဲမှု မရှိပါ။",
    );
    expect(entry.changesEn[0]).toBe(
      "Root cause — a split-first record has no shopping-list items, so Price Compare found nothing to show. How it was fixed — every named split slice is now read as a catalog item, with its own price, quantity, shop and category, and compared against other shops’ menu prices; a record with both items and splits shows the slices only, never double-counted, and unnamed slices never become items. Verification — checked with split-first, both-items-and-splits, unnamed-slice and trip-total records on the Price Compare screen. Totals and stored data are unchanged.",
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
