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
    expect(CURRENT_APP_VERSION).toBe("v7.7.95");
    expect(CURRENT_BUILD_NUMBER).toBe(504);
    expect(VERSION_JSON.version).toBe("v7.7.95");
    expect(VERSION_JSON.buildNumber).toBe(504);
    const entry = VERSION_HISTORY[0];
    expect(entry.version).toBe("v7.7.95");
    expect(entry.buildNumber).toBe(504);
    expect(entry.releaseDate).toBe('2026-12-22');
    expect(entry.tag).toBe('fix');
    expect(entry.titleMy).toBe("မှတ်တမ်း ခေါင်းစဉ် ဒေါင်လိုက် ကွဲမနေတော့ပါ");
    expect(entry.titleEn).toBe("Record titles no longer stack letter by letter");
    expect(entry.changesMy).toEqual(VERSION_JSON.changesMy);
    expect(entry.changesEn).toEqual(VERSION_JSON.changesEn);
    expect(entry.changesMy).toHaveLength(3);
    expect(entry.changesEn).toHaveLength(3);
    expect(entry.changesMy[0]).toBe("ဘာကြောင့် ဖြစ်ရတာလဲ — မှတ်တမ်းတစ်ကြောင်းမှာ ကဏ္ဍခေါင်းစဉ်နဲ့ ကဏ္ဍခွဲတံဆိပ်က တစ်တန်းတည်း ရှိနေပြီး တံဆိပ်နာမည် ရှည်တဲ့အခါ (ဥပမာ စက်သုံးဆီ (ဓာတ်ဆီ/ဒီဇယ်)) ခေါင်းစဉ်နေရာကို အလွန်ကျဉ်းသွားအောင် ညှစ်ပစ်လို့ ယာဉ်စီမံခန့်ခွဲမှု ဆိုတဲ့ စာက ဒေါင်လိုက် တစ်လုံးချင်း ကွဲပြီး ဖတ်မရဖြစ်ခဲ့ပါတယ်။ တံဆိပ်က အရမ်းရှည်ရင် ခလုတ်တွေအောက်ထိ ကျော်ထွက်နိုင်တဲ့ အချက်လည်း ရှိခဲ့ပါတယ်။");
    expect(entry.changesEn[0]).toBe("Root cause — the category title and the sub-category chip share one line in a record row, and when the chip name is long (for example Fuel (Petrol/Diesel)) it squeezed the title column almost shut, so a title like Vehicle Management broke into a vertical letter-by-letter stack that could not be read. A very long chip could also spill under the action buttons.");
  });

  it('change log has no Admin content and releasedAt is present-only', () => {
    expect(VERSION_JSON.changesMy.join(' ')).not.toContain('Admin');
    expect(VERSION_JSON.changesEn.join(' ')).not.toContain('Admin');
    expect(JSON.stringify(VERSION_HISTORY[0])).not.toContain('Admin');
    expect(typeof VERSION_JSON.releasedAt).toBe('string');
    expect(VERSION_JSON.releasedAt.length).toBeGreaterThan(0);
  });
});
