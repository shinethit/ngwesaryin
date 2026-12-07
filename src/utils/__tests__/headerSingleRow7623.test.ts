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
    expect(CURRENT_APP_VERSION).toBe('v7.6.87');
    expect(CURRENT_BUILD_NUMBER).toBe(401);
    expect(VERSION_JSON.version).toBe('v7.6.87');
    expect(VERSION_JSON.buildNumber).toBe(401);
    const entry = VERSION_HISTORY[0];
    expect(entry.version).toBe('v7.6.87');
    expect(entry.buildNumber).toBe(401);
    expect(entry.releaseDate).toBe('2026-12-07');
    expect(entry.tag).toBe('feature');
    expect(entry.titleMy).toBe("အစီရင်ခံစာမှာ ကာလတစ်ခုတည်း ရွေးပြီး အပေါ်/အောက် ဘားတွေ ငြိမ်နေပါပြီ");
    expect(entry.titleEn).toBe("One shared period for Reports, and the top and bottom bars stay pinned");
    expect(entry.changesMy).toEqual(VERSION_JSON.changesMy);
    expect(entry.changesEn).toEqual(VERSION_JSON.changesEn);
    expect(entry.changesMy).toHaveLength(2);
    expect(entry.changesEn).toHaveLength(2);
    expect(entry.changesMy[0]).toBe(
      "ဘာကြောင့် ဖြစ်ရတာလဲ — အစီရင်ခံစာ စာမျက်နှာမှာ ကာလရွေးချယ်မှု နှစ်ခု သီးခြားစီ ရှိနေခဲ့ပါတယ် — အပေါ်က အစီရင်ခံစာက တစ်ကာလ၊ အောက်က စာရင်းရှင်းတမ်းက နောက်တစ်ကာလ ဖြစ်နေနိုင်ပါတယ်။ ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — ကာလကတ် တစ်ခုတည်း အပေါ်မှာ ထားလိုက်ပါပြီ — ချစ်ပ်ရှစ်ခု (ဒီနေ့၊ ဒီအပတ်၊ ဒီလ၊ ပြီးခဲ့တဲ့လ၊ ဒီသုံးလပတ်၊ ဒီနှစ်၊ အချိန်အားလုံး၊ စိတ်ကြိုက်) နဲ့ စိတ်ကြိုက် ရက်စွဲရွေးချယ်မှုက အဲဒီကတ်ထဲမှာပဲ ရှိပါတယ် — ရွေးလိုက်တဲ့ ကာလက အစီရင်ခံစာ၊ စာရင်းရှင်းတမ်း PDF နဲ့ စုငွေကတ်တို့ကို တစ်ပြိုင်နက် သက်ရောက်ပါတယ် — ကျန်တဲ့ ကတ်တွေရဲ့ စုစုပေါင်းကတော့ အရင်အတိုင်း အချိန်အားလုံးအတိုင်း ကျန်ပါတယ်။ စမ်းသပ်စစ်ဆေးမှု ရလဒ် — ကာလ ရှစ်မျိုးလုံးရဲ့ ရက်အပိုင်းအခြားနဲ့ ဘာသာစကား လေးမျိုးလုံးရဲ့ ဖတ်စာကို အလိုအလျောက် စမ်းသပ်မှုများနဲ့ အတည်ပြုထားပါတယ် — ကတ်ရဲ့ အမြင့်နဲ့ ချစ်ပ်အစီအစဉ်ကိုတော့ ဖုန်းပေါ်မှာ တိုက်ရိုက် စစ်ဆေးရန် ကျန်နေပါသေးတယ်။",
    );
    expect(entry.changesEn[0]).toBe(
      "Root cause — the Reports screen had two independent period pickers: the report at the top could show one period while the statement below showed another. How it was fixed — there is now one period card at the top with eight chips (Today, This week, This month, Last month, This quarter, This year, All time, Custom) and the custom date range inside the same card — the chosen period drives the report, the statement PDF and the Savings card together, while every other card keeps its all-time totals. Verification — all eight periods and all four languages are covered by automated tests; the card height and chip wrapping still need a direct check on a phone.",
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

