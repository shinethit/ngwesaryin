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
    expect(CURRENT_APP_VERSION).toBe("v7.7.33");
    expect(CURRENT_BUILD_NUMBER).toBe(442);
    expect(VERSION_JSON.version).toBe("v7.7.33");
    expect(VERSION_JSON.buildNumber).toBe(442);
    const entry = VERSION_HISTORY[0];
    expect(entry.version).toBe("v7.7.33");
    expect(entry.buildNumber).toBe(442);
    expect(entry.releaseDate).toBe('2026-12-16');
    expect(entry.tag).toBe('fix');
    expect(entry.titleMy).toBe("မှတ်စု ပုံစံများ ပေါင်းရေးနိုင်၊ #အမှတ်အသား အကွက်သီးသန့်");
    expect(entry.titleEn).toBe("Combinable journal templates, separate #tags field");
    expect(entry.changesMy).toEqual(VERSION_JSON.changesMy);
    expect(entry.changesEn).toEqual(VERSION_JSON.changesEn);
    expect(entry.changesMy).toHaveLength(6);
    expect(entry.changesEn).toHaveLength(6);
    expect(entry.changesMy[0]).toBe("ဘာကြောင့် ဖြစ်ရတာလဲ — ခရီးသွား မှတ်စု ရေးထားပြီး အလုပ် မှတ်တမ်း ပုံစံကို နှိပ်လိုက်ရင် ခရီးသွား အကွက်တွေ ပျောက်သွားသလို ဖြစ်ခဲ့ပါတယ် — စာတွေ လုံးဝ မပျက်ပေမယ့် အလုပ်ပုံစံရဲ့ ပထမအကွက်ထဲ အကုန် စုပြုံရောက်သွားပြီး အကွက်ခေါင်းစဉ်တွေ ပျောက်ခဲ့ပါတယ်။ မှတ်စုဟောင်း ပြင်တဲ့အခါမှာလည်း ပုံစံရွေးစရာ မပေါ်ခဲ့ပါ။");
    expect(entry.changesEn[0]).toBe("Root cause — Writing a travel log and then tapping the work template made the travel boxes seem to vanish: the words were not deleted, but they were all collapsed into the work template's first box and their box headings were lost. The template picker also did not appear at all when editing an existing note.");
  });

  it('change log has no Admin content and releasedAt is present-only', () => {
    expect(VERSION_JSON.changesMy.join(' ')).not.toContain('Admin');
    expect(VERSION_JSON.changesEn.join(' ')).not.toContain('Admin');
    expect(JSON.stringify(VERSION_HISTORY[0])).not.toContain('Admin');
    expect(typeof VERSION_JSON.releasedAt).toBe('string');
    expect(VERSION_JSON.releasedAt.length).toBeGreaterThan(0);
  });
});
