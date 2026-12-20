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
    expect(CURRENT_APP_VERSION).toBe("v7.7.79");
    expect(CURRENT_BUILD_NUMBER).toBe(488);
    expect(VERSION_JSON.version).toBe("v7.7.79");
    expect(VERSION_JSON.buildNumber).toBe(488);
    const entry = VERSION_HISTORY[0];
    expect(entry.version).toBe("v7.7.79");
    expect(entry.buildNumber).toBe(488);
    expect(entry.releaseDate).toBe('2026-12-20');
    expect(entry.tag).toBe('fix');
    expect(entry.titleMy).toBe("Cloud သို့ တကယ်ရောက်မှ အောင်မြင်ပြမည်");
    expect(entry.titleEn).toBe("Synced only when the cloud confirms");
    expect(entry.changesMy).toEqual(VERSION_JSON.changesMy);
    expect(entry.changesEn).toEqual(VERSION_JSON.changesEn);
    expect(entry.changesMy).toHaveLength(3);
    expect(entry.changesEn).toHaveLength(3);
    expect(entry.changesMy[0]).toBe("ဘာကြောင့် ဖြစ်ရတာလဲ — အင်တာနက်မရချိန် (offline) စာရင်းသိမ်းရင် ဒီစက်ထဲမှာပဲ လက်ခံထားတာကို Cloud ရောက်ပြီလို့ မှားပြနိုင်ပါသည်။ ပို့ဆောင်ရန် ကျန်စာရင်း (queue) ထဲက စာရင်းအချို့သာ ရောက်ရင်လည်း အကုန်ရောက်ပြီလို့ ထင်နိုင်ပြီး ဆက်တင် အချို့ကလည်း Cloud မှာ သိမ်းစရာနေရာ မရှိသေးဘဲ အောင်မြင်ပြီလို့ ပြနိုင်ပါသည်။");
    expect(entry.changesEn[0]).toBe("Root cause — when you saved a record offline, the app could show it as synced while it had only been accepted on this device. If only some queued records reached the cloud, it could still look as if everything had arrived, and some settings could read as saved even though the cloud had nowhere to store them yet.");
  });

  it('change log has no Admin content and releasedAt is present-only', () => {
    expect(VERSION_JSON.changesMy.join(' ')).not.toContain('Admin');
    expect(VERSION_JSON.changesEn.join(' ')).not.toContain('Admin');
    expect(JSON.stringify(VERSION_HISTORY[0])).not.toContain('Admin');
    expect(typeof VERSION_JSON.releasedAt).toBe('string');
    expect(VERSION_JSON.releasedAt.length).toBeGreaterThan(0);
  });
});
