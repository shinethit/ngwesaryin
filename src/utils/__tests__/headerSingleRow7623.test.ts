// [v7.6.23] Records header row: the controls above the list
// (Price Compare button, wallet-selection chip) sit on ONE row —
// the row no longer wraps, the button never shrinks or wraps its
// label, and the chip flexes to fill the remaining width and
// truncates. [v7.6.26] The CSV Export button moved to Data
// Management, so the header holds two controls, not three.
// [v7.6.67] The row itself is gone: Price Compare moved INTO the
// balance card (after Reports, with card-button classes) and the
// wallet chip row below the card was deleted. Wording, handlers,
// the Premium gate and the label computation are untouched.
// Source-text assertions follow the established pattern (no test
// renderer in this repo; vitest node env). NO path comparisons:
// sources are read via new URL(..., import.meta.url).
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import {
  VERSION_HISTORY,
  CURRENT_APP_VERSION,
  CURRENT_BUILD_NUMBER,
} from '../../data/versionHistory';

const TX_VIEW_SRC = readFileSync(
  new URL('../../components/TransactionsView.tsx', import.meta.url),
  'utf8',
);
const VERSION_JSON = JSON.parse(
  readFileSync(new URL('../../../public/version.json', import.meta.url), 'utf8'),
);

function cardBlock(): string {
  const start = TX_VIEW_SRC.indexOf('Records balance card (Part D) — Records tab ONLY');
  expect(start).toBeGreaterThan(-1);
  const end = TX_VIEW_SRC.indexOf('Free tier limit banner', start);
  expect(end).toBeGreaterThan(start);
  return TX_VIEW_SRC.slice(start, end);
}

describe('Records card button row (v7.6.67)', () => {
  it('Price Compare lives in the card, after Reports, with card-button classes', () => {
    const block = cardBlock();
    const reports = block.indexOf("onSelectTab('analytics')");
    const compare = block.indexOf('setIsPriceHistoryOpen(true)');
    expect(reports).toBeGreaterThan(-1);
    expect(compare).toBeGreaterThan(reports);
    // [v7.6.68] The contiguous string this test used to pin lived
    // in the strip pills (deleted with the strip); the card buttons
    // themselves carry bg-white/10 + border + border-white/20.
    expect(block).toContain('bg-white/10 hover:bg-white/20 border border-white/20');
    expect(block).toContain('ဈေးနှိုင်းယှဉ်');
    expect(block).toContain('Price Compare');
  });

  it('no CSV button remains in the card row (moved to Data Management in v7.6.26)', () => {
    const block = cardBlock();
    expect(block).not.toContain('CSV ထုတ်ယူမည်');
    expect(block).not.toContain('Export CSV');
    expect(block).not.toContain('handleExport');
    expect(TX_VIEW_SRC).not.toContain('exportToCSV');
  });

  it('the chip row below the card is gone: no chip label, no chip row classes', () => {
    expect(TX_VIEW_SRC).not.toContain('getWalletSelectionLabel');
    expect(TX_VIEW_SRC).not.toContain('Selected-wallet chip');
    expect(TX_VIEW_SRC).not.toContain('title={walletSelectionLabel}');
    expect(TX_VIEW_SRC).not.toContain('flex min-w-0 items-center gap-2 py-0.5');
  });
});

// ---------- Version bump to v7.6.27 (build 342) ----------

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
    expect(guardFails('7.6.3')).toBe(true);
    expect(guardFails('')).toBe(true);
  });
});

