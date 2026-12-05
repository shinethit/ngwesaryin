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
    expect(CURRENT_APP_VERSION).toBe('v7.6.80');
    expect(CURRENT_BUILD_NUMBER).toBe(394);
    expect(VERSION_JSON.version).toBe('v7.6.80');
    expect(VERSION_JSON.buildNumber).toBe(394);
    const entry = VERSION_HISTORY[0];
    expect(entry.version).toBe('v7.6.80');
    expect(entry.buildNumber).toBe(394);
    expect(entry.releaseDate).toBe('2026-12-04');
    expect(entry.tag).toBe('fix');
    expect(entry.titleMy).toBe("မှတ်ချက် ပြန်ပေါ်လာခြင်းနှင့် Premium ဒိုင်ယာလော့ ပြင်ဆင်ခြင်း");
    expect(entry.titleEn).toBe("Saved notes restore in the edit form; Premium dialog traps keyboard focus");
    expect(entry.changesMy).toEqual(VERSION_JSON.changesMy);
    expect(entry.changesEn).toEqual(VERSION_JSON.changesEn);
    expect(entry.changesMy).toHaveLength(2);
    expect(entry.changesEn).toHaveLength(2);
    expect(entry.changesMy[0]).toBe(
      "ဘာကြောင့် ဖြစ်ရတာလဲ — ဈေးဝယ်စာရင်း မပါတဲ့ မှတ်တမ်းကို ပြင်တဲ့အခါ သိမ်းထားတဲ့ မှတ်ချက်ကို ပစ္စည်းအမည်လို့ ဖတ်ပြီး မှတ်ချက်နေရာမှာ ဗလာပြခဲ့ပါတယ် — ပြန်သိမ်းရင် မှတ်ချက်ပါ ပျောက်သွားနိုင်ပါတယ်။ ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — သိမ်းထားတဲ့ မှတ်ချက် အပြည့်အစုံကို မှတ်ချက်နေရာမှာ ပြန်ပြထားပါတယ် — ပစ္စည်းအမည်၊ ခွဲရေး၊ ဆီ၊ ယာဉ်၊ ဝင်ငွေ နေရာတွေမှာ ဘာမှ မပြောင်းလဲပါဘူး။ စမ်းသပ်စစ်ဆေးမှု ရလဒ် — ဈေးဝယ်စာရင်း မပါတဲ့ မှတ်တမ်း၊ ခွဲရေး၊ ဝင်ငွေ၊ ဆီ၊ ယာဉ်ပြုပြင် မှတ်တမ်းတွေနဲ့ မြန်မာ/အင်္ဂလိပ် နှစ်ဘာသာလုံး စစ်ဆေးပြီး မှတ်ချက် အပြည့်အစုံ ပြန်ပေါ်တာ၊ ပြန်သိမ်းလည်း မပျောက်တာ အတည်ပြုထားပါတယ်။",
    );
    expect(entry.changesEn[0]).toBe(
      "Root cause — editing a record with no shopping-list items read its saved note as an item name, so the note field showed empty — and re-saving could drop the note. How it was fixed — the full saved note now loads into the visible note field; item names, splits, fuel, vehicle and income rendering are unchanged. Verification — checked with no-items, split, income, fuel and vehicle-service records in Myanmar and English: the full note shows in the note field and survives an untouched re-save.",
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
