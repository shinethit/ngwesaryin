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
    expect(CURRENT_APP_VERSION).toBe('v7.6.78');
    expect(CURRENT_BUILD_NUMBER).toBe(392);
    expect(VERSION_JSON.version).toBe('v7.6.78');
    expect(VERSION_JSON.buildNumber).toBe(392);
    const entry = VERSION_HISTORY[0];
    expect(entry.version).toBe('v7.6.78');
    expect(entry.buildNumber).toBe(392);
    expect(entry.releaseDate).toBe('2026-12-04');
    expect(entry.tag).toBe('feature');
    expect(entry.titleMy).toBe("စာရင်းရှင်းတမ်း အသေးစိတ်စာရင်း ခွဲခြားပြခြင်း");
    expect(entry.titleEn).toBe("Statement detail split by type, with item lines");
    expect(entry.changesMy).toEqual(VERSION_JSON.changesMy);
    expect(entry.changesEn).toEqual(VERSION_JSON.changesEn);
    expect(entry.changesMy).toHaveLength(1);
    expect(entry.changesEn).toHaveLength(1);
    expect(entry.changesMy[0]).toBe(
      "စာရင်းရှင်းတမ်း အသေးစိတ်စာရင်းကို ဝင်ငွေစာရင်းနှင့် ထွက်ငွေစာရင်း နှစ်ပိုင်းခွဲပြီး၊ အပိုင်းတစ်ခုစီမှာ စုစုပေါင်းကို သပ်သပ်ပြထားပါပြီ — မှတ်တမ်းတစ်ခုချင်းစီအောက်မှာလည်း ခွဲရေးအပိုင်းများ သို့မဟုတ် ဈေးဝယ်ပစ္စည်းများကို ဈေး × အရေအတွက်နှင့်အတူ အသေးစိတ်လိုင်းအဖြစ် ပြထားပါတယ်။ စုစုပေါင်းပမာဏနှင့် သိမ်းဆည်းထားသော အချက်အလက်များ ပြောင်းလဲမှု မရှိပါ။",
    );
    expect(entry.changesEn[0]).toBe(
      "The statement detail list is now split into Income and Expense sections, each with its own subtotal — and each record shows its split slices or shopping items as detail lines with price × quantity underneath. Totals and stored data are unchanged.",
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
