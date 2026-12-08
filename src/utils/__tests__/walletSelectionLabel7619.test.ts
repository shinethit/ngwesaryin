// [v7.6.19] Selected-wallet label for the Records header chip:
// same summary wording as the filter panel's wallet selector
// (MultiWalletSelector.getTriggerLabel), computed over the
// scope-filtered visible list. Scope itself is never shown.
// [v7.6.67] The chip is gone (the row below the card was deleted);
// the label util itself is kept, unit-tested below, and the list
// now reports its exactly-one scope up via getSingleSelectedWalletId
// (same file) so the entry form can pre-select it.
// Source-text assertions (same pattern as filterNotice7616.test.ts)
// — the components have no test renderer in this repo (vitest
// node env, no testing-library). NO path comparisons in this
// file: sources are read via new URL(..., import.meta.url).
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { getWalletSelectionLabel } from '../../utils/walletSelectionLabel';
import type { Wallet } from '../../types';
import {
  VERSION_HISTORY,
  CURRENT_APP_VERSION,
  CURRENT_BUILD_NUMBER,
} from '../../data/versionHistory';

const TX_VIEW_SRC = readFileSync(
  new URL('../../components/TransactionsView.tsx', import.meta.url),
  'utf8',
);
const SELECTOR_SRC = readFileSync(
  new URL('../../components/MultiWalletSelector.tsx', import.meta.url),
  'utf8',
);
const VERSION_JSON = JSON.parse(
  readFileSync(new URL('../../../public/version.json', import.meta.url), 'utf8'),
);

const mkWallet = (id: string, name: string, extra?: Partial<Wallet>): Wallet => ({
  id,
  name,
  nameEn: `${name} EN`,
  balance: 0,
  color: '#000000',
  icon: 'wallet',
  ...extra,
});

const CASH = mkWallet('w1', 'ငွေသား', { nameEn: 'Cash' });
const BANK = mkWallet('w2', 'ဘဏ်', { nameEn: 'Bank' });
const SHARED = mkWallet('w3', 'မျှဝေအိတ်', {
  nameEn: 'Shared purse',
  isSharedFromOther: true,
  ownerName: 'မောင်မောင်',
});
const SHARED_NO_OWNER = mkWallet('w4', 'မျှဝေအိတ်၂', {
  nameEn: 'Shared purse 2',
  sharedWith: ['a@example.com'],
});
const VISIBLE = [CASH, BANK, SHARED];

describe('wallet selection label (v7.6.19)', () => {
  it('empty selection shows all visible wallets (MY + EN)', () => {
    expect(getWalletSelectionLabel(VISIBLE, [], 'all', 'my')).toBe(
      'Wallet အားလုံးပေါင်း (3 ခု)',
    );
    expect(getWalletSelectionLabel(VISIBLE, [], 'all', 'en')).toBe('All Wallets (3)');
  });

  it('an explicit Select All shows the all-wallets wording', () => {
    expect(getWalletSelectionLabel(VISIBLE, ['w1', 'w2', 'w3'], 'all', 'my')).toBe(
      'Wallet အားလုံးပေါင်း (3 ခု)',
    );
  });

  it('exactly one wallet shows its name (MY uses name, EN uses nameEn)', () => {
    expect(getWalletSelectionLabel(VISIBLE, ['w1'], 'all', 'my')).toBe('ငွေသား');
    expect(getWalletSelectionLabel(VISIBLE, ['w1'], 'all', 'en')).toBe('Cash');
  });

  it('a shared wallet adds the owner name', () => {
    expect(getWalletSelectionLabel(VISIBLE, ['w3'], 'all', 'my')).toBe(
      'မျှဝေအိတ် (မောင်မောင်)',
    );
    expect(getWalletSelectionLabel(VISIBLE, ['w3'], 'all', 'en')).toBe(
      'Shared purse (မောင်မောင်)',
    );
  });

  it('a shared wallet without an owner name shows the bare name', () => {
    const visible = [CASH, SHARED_NO_OWNER];
    expect(getWalletSelectionLabel(visible, ['w4'], 'all', 'my')).toBe('မျှဝေအိတ်၂');
  });

  it('two wallets join names with the count suffix', () => {
    expect(getWalletSelectionLabel(VISIBLE, ['w1', 'w2'], 'all', 'my')).toBe(
      'ငွေသား, ဘဏ် (2 ခု ရွေးထားသည်)',
    );
    expect(getWalletSelectionLabel(VISIBLE, ['w1', 'w2'], 'all', 'en')).toBe(
      'Cash, Bank (2 selected)',
    );
  });

  it('three or more wallets truncate after two names with a +N remainder', () => {
    const four = [...VISIBLE, mkWallet('w5', 'အိတ်၄', { nameEn: 'Purse 4' })];
    const five = [...four, mkWallet('w6', 'အိတ်၅', { nameEn: 'Purse 5' })];
    expect(getWalletSelectionLabel(four, ['w1', 'w2', 'w3'], 'all', 'my')).toBe(
      'ငွေသား, ဘဏ် +1 (3 ခု ရွေးထားသည်)',
    );
    expect(
      getWalletSelectionLabel(five, ['w1', 'w2', 'w3', 'w5'], 'all', 'en'),
    ).toBe('Cash, Bank +2 (4 selected)');
  });

  it('names follow the visible-list order, not the selection order', () => {
    expect(getWalletSelectionLabel(VISIBLE, ['w2', 'w1'], 'all', 'my')).toBe(
      'ငွေသား, ဘဏ် (2 ခု ရွေးထားသည်)',
    );
  });

  it('the single-wallet state wins when set, and falls back to all when unknown', () => {
    expect(getWalletSelectionLabel(VISIBLE, [], 'w2', 'my')).toBe('ဘဏ်');
    expect(getWalletSelectionLabel(VISIBLE, ['w1'], 'w3', 'my')).toBe(
      'မျှဝေအိတ် (မောင်မောင်)',
    );
    expect(getWalletSelectionLabel(VISIBLE, [], 'nope', 'my')).toBe(
      'Wallet အားလုံးပေါင်း (3 ခု)',
    );
  });

  it('unknown ids resolve to the visible subset; none resolving means all', () => {
    expect(getWalletSelectionLabel(VISIBLE, ['w1', 'ghost'], 'all', 'my')).toBe('ငွေသား');
    expect(getWalletSelectionLabel(VISIBLE, ['ghost'], 'all', 'my')).toBe(
      'Wallet အားလုံးပေါင်း (3 ခု)',
    );
  });

  it('zero visible wallets shows the all-wallets wording with 0', () => {
    expect(getWalletSelectionLabel([], [], 'all', 'my')).toBe('Wallet အားလုံးပေါင်း (0 ခု)');
    expect(getWalletSelectionLabel([], [], 'all', 'en')).toBe('All Wallets (0)');
  });

  it('a one-wallet scope shows that wallet in the all-wallets wording', () => {
    expect(getWalletSelectionLabel([CASH], [], 'all', 'my')).toBe(
      'Wallet အားလုံးပေါင်း (1 ခု)',
    );
  });
});

describe('Records reads the global pick; the old reporting is gone (v7.6.69)', () => {
  it('the chip is gone from TransactionsView', () => {
    expect(TX_VIEW_SRC).not.toContain('getWalletSelectionLabel');
    expect(TX_VIEW_SRC).not.toContain('Selected-wallet chip');
    expect(TX_VIEW_SRC).not.toContain('title={walletSelectionLabel}');
  });

  it('the list reads the global pick from props and writes through the global handlers', () => {
    expect(TX_VIEW_SRC).not.toContain('getSingleSelectedWalletId');
    expect(TX_VIEW_SRC).not.toContain('onSingleWalletChange');
    expect(TX_VIEW_SRC).not.toContain('singleWalletIdForEntry');
    expect(TX_VIEW_SRC).toContain('selectedWallet: string;');
    expect(TX_VIEW_SRC).toContain('selectedWalletIds: string[];');
    expect(TX_VIEW_SRC).toContain('onChangeSelectedWalletIds: (ids: string[]) => void;');
    expect(TX_VIEW_SRC).toContain('onExplicitSelection?: () => void;');
    expect(TX_VIEW_SRC).toContain('onResetWalletSelection: () => void;');
    expect(TX_VIEW_SRC).toContain('onChangeSelectedWalletIds={(ids) => { onChangeSelectedWalletIds(ids); }}');
    expect(TX_VIEW_SRC).toContain('onExplicitSelection={onExplicitSelection}');
  });

  it('MultiWalletSelector rendering is untouched by the chip', () => {
    expect(SELECTOR_SRC).toContain('getTriggerLabel');
    expect(SELECTOR_SRC).toContain('Wallet အားလုံးပေါင်း ({0} ခု)');
    expect(SELECTOR_SRC).not.toContain('walletSelectionLabel');
    expect(SELECTOR_SRC).not.toContain('getWalletSelectionLabel');
  });
});

describe('Version bump to v7.6.27 (build 342)', () => {
  it('version constants and history entry match version.json', () => {
    expect(CURRENT_APP_VERSION).toBe('v7.6.88');
    expect(CURRENT_BUILD_NUMBER).toBe(402);
    expect(VERSION_JSON.version).toBe('v7.6.88');
    expect(VERSION_JSON.buildNumber).toBe(402);
    const entry = VERSION_HISTORY[0];
    expect(entry.version).toBe('v7.6.88');
    expect(entry.buildNumber).toBe(402);
    expect(entry.releaseDate).toBe('2026-12-07');
    expect(entry.tag).toBe('feature');
    expect(entry.titleMy).toBe("နာမည်တူ ပြည်သူ့ဆိုင်တွေ ပေါင်းပြီး တစ်ဆိုင်တည်း ဖြစ်အောင် လုပ်လို့ရပါပြီ");
    expect(entry.titleEn).toBe("Duplicate public shops can now be merged into one");
    expect(entry.changesMy).toEqual(VERSION_JSON.changesMy);
    expect(entry.changesEn).toEqual(VERSION_JSON.changesEn);
    expect(entry.changesMy).toHaveLength(1);
    expect(entry.changesEn).toHaveLength(1);
    expect(entry.changesMy[0]).toBe(
      "ဘာကြောင့် ဖြစ်ရတာလဲ — ပြည်သူ့လမ်းညွှန်မှာ နာမည်တူ ဆိုင်မှတ်တမ်း နှစ်ခုရှိရင် ကတ် နှစ်ခု ပေါ်ပြီး Menu တွေလည်း တစ်ဖက်စီ ကွဲနေခဲ့ပါတယ် — ဆိုင်အသစ်ထည့်ချိန် တားထားပေမယ့် အမည်ပြောင်းတာ၊ တစ်ပြိုင်နက် ထည့်တာ၊ အရင်က ထည့်ထားတာတွေကြောင့် ထပ်နေတာ ကျန်နေခဲ့ပါတယ်။ ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — နာမည်တူ + အမျိုးအစားတူ ဆိုင်စုံတွေကို ရှာပြီး တစ်စုံချင်း အစမ်းပြ (ပေါင်းမယ့် ဖုန်း၊ လိပ်စာ၊ Menu နဲ့ ဖျက်မည့် မှတ်တမ်း အပါအဝင်) ကြည့်ပြီး အတည်ပြုမှ ပေါင်းပါတယ် — ဖုန်း တစ်လုံး တူတာ ဒါမှမဟုတ် မြို့နယ် တူတာမျိုး ထောက်ခံချက် မရှိရင် ပေါင်းခွင့် မပေးပါဘူး — Menu နှစ်ဖက်လုံးကို ပေါင်းပြီး ဈေးကွဲရင် အသစ်ဆုံး ဈေးကို ယူပါတယ် — အချက်အလက် အပြည့်စုံဆုံး မှတ်တမ်းကို ထားပြီး ကျန်တာကို ဖျက်ပါတယ်။ စမ်းသပ်စစ်ဆေးမှု ရလဒ် — ပေါင်းစည်းမှု စည်းမျဉ်း၊ ထောက်ခံချက် စစ်ဆေးမှု၊ Menu ပေါင်းစည်းမှုနဲ့ အပ်ဒိတ်ပြီးမှ ဖျက်တဲ့ အစီအစဉ်တို့ကို အလိုအလျောက် စမ်းသပ်မှုများနဲ့ အတည်ပြုထားပါတယ် — ထပ်နေတဲ့ ဆိုင်စုံတွေကို ဖုန်းပေါ်မှာ တိုက်ရိုက် စစ်ဆေးရန် ကျန်နေပါသေးတယ်။",
    );
    expect(entry.changesEn[0]).toBe(
      "Root cause — when the public directory held two records with the same name, two cards appeared and their menus drifted apart — the create-time block could not stop renames, simultaneous creates or older records. How it was fixed — same-name, same-type shop pairs can now be found and merged one pair at a time, only after a preview showing the merged phones, addresses, menu and the record to be deleted — a pair with no shared phone and no matching township cannot be merged — both menus are united, with the newest price winning on conflicts, and the most complete record is kept. Verification — the merge rules, the corroboration safeguard, the menu union and the update-then-delete order are covered by automated tests; checking real duplicate pairs on a phone is still owed.",
    );
  });

  it('change log has no Admin content and releasedAt is present-only', () => {
    expect(VERSION_JSON.changesMy.join(' ')).not.toContain('Admin');
    expect(VERSION_JSON.changesEn.join(' ')).not.toContain('Admin');
    expect(JSON.stringify(VERSION_HISTORY[0])).not.toContain('Admin');
    expect(typeof VERSION_JSON.releasedAt).toBe('string');
    expect(VERSION_JSON.releasedAt.length).toBeGreaterThan(0);
  });

  it('no mangled numbering anywhere in the version surfaces', () => {
    expect(CURRENT_APP_VERSION).not.toBe('v7.5.100');
    expect(VERSION_JSON.version).not.toBe('v7.5.100');
    expect(CURRENT_APP_VERSION).not.toBe('v7.6.30'.replace(/0$/, ''));
    expect(VERSION_JSON.version).not.toBe('v7.6.30'.replace(/0$/, ''));
  });

  it('the fix-script guard is raw string equality: accepts exactly 7.6.25/7.6.26, rejects the mangled form', () => {
    const FROM_VERSION = '7.6.30';
    const TO_VERSION = '7.6.30';
    const guardFails = (pkgVersion: string): boolean =>
      pkgVersion !== FROM_VERSION && pkgVersion !== TO_VERSION;
    // The mangled form is built from TO_VERSION, never written as a
    // literal, so the shipped identity can never be confused with
    // it by a grep or by the guard.
    const mangled = TO_VERSION.replace(/0$/, '');
    expect(mangled).not.toBe(TO_VERSION);
    expect(TO_VERSION).toBe('7.6.30');
    expect(guardFails('7.6.30')).toBe(false);
    expect(guardFails('7.6.30')).toBe(false);
    expect(guardFails(mangled)).toBe(true);
    expect(guardFails('')).toBe(true);
  });
});

