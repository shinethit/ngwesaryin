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
    expect(CURRENT_APP_VERSION).toBe("v7.7.74");
    expect(CURRENT_BUILD_NUMBER).toBe(483);
    expect(VERSION_JSON.version).toBe("v7.7.74");
    expect(VERSION_JSON.buildNumber).toBe(483);
    const entry = VERSION_HISTORY[0];
    expect(entry.version).toBe("v7.7.74");
    expect(entry.buildNumber).toBe(483);
    expect(entry.releaseDate).toBe('2026-12-20');
    expect(entry.tag).toBe('feature');
    expect(entry.titleMy).toBe("လုပ်စရာအသေး (Sub To Do) + နဂါးခေါင်း + အရောင်စုံ icon");
    expect(entry.titleEn).toBe("Subtasks, naga chip and coloured quick icons");
    expect(entry.changesMy).toEqual(VERSION_JSON.changesMy);
    expect(entry.changesEn).toEqual(VERSION_JSON.changesEn);
    expect(entry.changesMy).toHaveLength(3);
    expect(entry.changesEn).toHaveLength(3);
    expect(entry.changesMy[0]).toBe("ဘာကြောင့် ဖြစ်ရတာလဲ — နဂါးခေါင်းပုံကို ပြက္ခဒိန်ရက်ကွက်တိုင်းထဲ ထည့်ထားမိလို့ နေရာမှားနေပြီး အရပ်မျက်နှာလည်း မရှင်းပါ။ အစီအစဉ် (Planner) မှာလည်း လုပ်စရာတစ်ခုအောက်က လုပ်စရာအသေးတွေ (Sub To Do) ခွဲထည့်၍ မရဘဲ တိုးတက်မှုလည်း မမြင်ရပါ။ ပင်မစာမျက်နှာ အမြန်ဝင်ရောက်ရန် (Quick Access) icon ၆ ခုကလည်း ခရမ်းရောင် တစ်ခုတည်းဖြင့် မှိုင်းနေပါသည်။");
    expect(entry.changesEn[0]).toBe("Root cause — the naga head picture had been put inside every calendar day cell, the wrong place for it, and the direction was unclear. A plan also could not carry subtasks (Sub To Do), so progress on a bigger task was invisible, and the six Quick Access icons on Home were all one dull violet.");
  });

  it('change log has no Admin content and releasedAt is present-only', () => {
    expect(VERSION_JSON.changesMy.join(' ')).not.toContain('Admin');
    expect(VERSION_JSON.changesEn.join(' ')).not.toContain('Admin');
    expect(JSON.stringify(VERSION_HISTORY[0])).not.toContain('Admin');
    expect(typeof VERSION_JSON.releasedAt).toBe('string');
    expect(VERSION_JSON.releasedAt.length).toBeGreaterThan(0);
  });
});
