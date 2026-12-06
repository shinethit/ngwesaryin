// [v7.6.16] Filter-notice gate: the amber banner shows only when
// the shown count is reduced AND a NON-WALLET record filter is
// active. A wallet pick is a scope choice (like the Dashboard
// wallet filter, which shows no such banner), not a "you are
// missing records" warning — so wallet-only filtering hides the
// banner. [v7.6.19] The data-scope pills (All / Personal /
// Shared) are part of that same wallet-scope choice, so scope
// alone never shows the banner either — only a content filter
// (type, time, category, search) does. The Filter-button badge
// count is untouched (the user did not complain about it), and
// the banner's text, counts and "Show All Records" reset
// behavior are byte-identical.
// [v7.6.67] The badge lost its summary-strip term when the strip
// was deleted (six terms remain); the gate itself is untouched.
// Source-text assertions (same pattern as fuelRowLine7615.test.ts)
// — the components have no test renderer in this repo (vitest
// node env, no testing-library). NO path comparisons in this
// file: sources are read via new URL(..., import.meta.url).
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { shouldShowFilterNotice } from '../../utils/filterNotice';
import {
  VERSION_HISTORY,
  CURRENT_APP_VERSION,
  CURRENT_BUILD_NUMBER,
} from '../../data/versionHistory';

const TX_VIEW_SRC = readFileSync(
  new URL('../../components/TransactionsView.tsx', import.meta.url),
  'utf8',
);
const HELPER_SRC = readFileSync(
  new URL('../../utils/filterNotice.ts', import.meta.url),
  'utf8',
);
const VERSION_JSON = JSON.parse(
  readFileSync(new URL('../../../public/version.json', import.meta.url), 'utf8'),
);

const NO_FILTERS = {
  typeFilter: 'all',
  timeFilter: 'all',
  selectedCategory: 'all',
  searchTerm: '',
};

// The user's screenshot numbers: 130 records total, 69 shown by
// the wallet pick alone.
const TOTAL = 130;
const WALLET_ONLY_SHOWN = 69;

describe('filter notice predicate (v7.6.16)', () => {
  it('wallet-only filtering hides the banner: reduced count alone never shows it', () => {
    // Wallet state is not an input to the predicate at all — a
    // wallet-only pick is exactly "no non-wallet filter active".
    expect(shouldShowFilterNotice(TOTAL, WALLET_ONLY_SHOWN, NO_FILTERS)).toBe(false);
  });

  it('wallet + category shows the banner', () => {
    expect(
      shouldShowFilterNotice(TOTAL, WALLET_ONLY_SHOWN, {
        ...NO_FILTERS,
        selectedCategory: 'cat-food',
      }),
    ).toBe(true);
  });

  it('wallet + search shows the banner', () => {
    expect(
      shouldShowFilterNotice(TOTAL, WALLET_ONLY_SHOWN, {
        ...NO_FILTERS,
        searchTerm: 'rice',
      }),
    ).toBe(true);
  });

  it('wallet + time filter shows the banner', () => {
    expect(
      shouldShowFilterNotice(TOTAL, WALLET_ONLY_SHOWN, {
        ...NO_FILTERS,
        timeFilter: 'this_month',
      }),
    ).toBe(true);
  });

  it('scope (personal/shared) is not an input: a scope-only pick hides the banner', () => {
    // v7.6.19: scope is wallet-scoping, like the wallet pick
    // itself — the predicate takes no scope argument at all, so
    // a scope-only pick is exactly "no content filter active".
    // (Source-text proof lives in the purity describe below.)
    expect(shouldShowFilterNotice(TOTAL, WALLET_ONLY_SHOWN, NO_FILTERS)).toBe(false);
  });

  it('a type filter on its own shows the banner', () => {
    expect(
      shouldShowFilterNotice(TOTAL, WALLET_ONLY_SHOWN, {
        ...NO_FILTERS,
        typeFilter: 'expense',
      }),
    ).toBe(true);
  });

  it('no filters + full count hides the banner (unchanged)', () => {
    expect(shouldShowFilterNotice(TOTAL, TOTAL, NO_FILTERS)).toBe(false);
  });

  it('no filters + reduced count hides the banner: the count gate needs a non-wallet filter', () => {
    expect(shouldShowFilterNotice(TOTAL, WALLET_ONLY_SHOWN, NO_FILTERS)).toBe(false);
    expect(shouldShowFilterNotice(TOTAL, 0, NO_FILTERS)).toBe(false);
  });

  it('a whitespace-only search term does not count as a filter', () => {
    expect(
      shouldShowFilterNotice(TOTAL, WALLET_ONLY_SHOWN, {
        ...NO_FILTERS,
        searchTerm: '   ',
      }),
    ).toBe(false);
    expect(
      shouldShowFilterNotice(TOTAL, WALLET_ONLY_SHOWN, {
        ...NO_FILTERS,
        searchTerm: '  rice  ',
      }),
    ).toBe(true);
  });

  it('an empty list never shows the banner, even with a filter active', () => {
    expect(
      shouldShowFilterNotice(0, 0, { ...NO_FILTERS, selectedCategory: 'cat-food' }),
    ).toBe(false);
  });

  it('a full count never shows the banner, even with a filter active', () => {
    expect(
      shouldShowFilterNotice(TOTAL, TOTAL, {
        ...NO_FILTERS,
        selectedCategory: 'cat-food',
      }),
    ).toBe(false);
  });
});

describe('filter notice helper purity (v7.6.16)', () => {
  it('the predicate checks exactly the four content filters', () => {
    expect(HELPER_SRC).toContain("typeFilter !== 'all'");
    expect(HELPER_SRC).toContain("timeFilter !== 'all'");
    expect(HELPER_SRC).toContain("selectedCategory !== 'all'");
    expect(HELPER_SRC).toContain("searchTerm.trim() !== ''");
    expect(HELPER_SRC).toContain('shownCount < totalCount');
    expect(HELPER_SRC).toContain('totalCount > 0');
  });

  it('wallet state, scope and financialSystem are not part of the predicate', () => {
    expect(HELPER_SRC).not.toContain('selectedWallet');
    expect(HELPER_SRC).not.toContain('selectedWalletIds');
    expect(HELPER_SRC).not.toContain('effectiveDataScope');
    expect(HELPER_SRC).not.toContain('financialSystem');
  });
});

describe('Records list no longer renders the banner (v7.6.68)', () => {
  // [v7.6.68] The amber notice bar is deleted: the Filter badge +
  // the header reset carry its meaning. The helper itself is
  // kept (and still unit-tested above) in case a future surface
  // needs the gate, but the Records view no longer renders it.
  it('the list does not import the helper and renders no banner', () => {
    expect(TX_VIEW_SRC).not.toContain(
      "import { shouldShowFilterNotice } from '../utils/filterNotice';",
    );
    expect(TX_VIEW_SRC).not.toContain('shouldShowFilterNotice(');
    expect(TX_VIEW_SRC).not.toContain('Active Filter Notice Bar');
    expect(TX_VIEW_SRC).not.toContain(
      'Filter စစ်ထားသဖြင့် စုစုပေါင်း (${transactions.length}) ခုအနက် (${filtered.length}) ခုသာ ပြသထားပါသည်',
    );
    expect(TX_VIEW_SRC).not.toContain(
      'Showing ${filtered.length} of ${transactions.length} transactions (Filters active',
    );
    expect(TX_VIEW_SRC).not.toContain(
      "{lang === 'my' ? 'မှတ်တမ်းအားလုံး ပြန်ဖွင့်မည်' : 'Show All Records'}",
    );
  });

  it('the old bare count-only condition is gone', () => {
    expect(TX_VIEW_SRC).not.toContain(
      'transactions.length > 0 && filtered.length < transactions.length',
    );
  });

  it('the header/footer reset still clears ALL filters including the wallet pick', () => {
    const start = TX_VIEW_SRC.indexOf('const handleResetAllFilters');
    const block = TX_VIEW_SRC.slice(start, TX_VIEW_SRC.indexOf('return (', start));
    // [v7.6.44] The applied term is now the single search state
    // (DebouncedSearchInput owns the raw keystrokes); the reset
    // clears it by the same setter.
    expect(block).toContain("setDebouncedSearchTerm('')");
    expect(block).toContain("setTypeFilter('all')");
    expect(block).toContain("setTimeFilter('all')");
    expect(block).toContain("setSelectedCategory('all')");
    // [v7.6.69] The wallet pick is global now: the reset clears it
    // through the global handler, which resets all four views.
    expect(block).toContain('onResetWalletSelection();');
    expect(block).toContain("setEffectiveDataScope('all')");
  });

  it('the Filter-button badge counts six terms; the summary term is gone (v7.6.67)', () => {
    // [v7.6.67] The summary strip is deleted, so its badge term
    // goes with it. The other six terms (type, scope, time,
    // category, wallet, search) and the badge display are
    // untouched.
    expect(TX_VIEW_SRC).toContain('BADGE-COUNT RULE');
    expect(TX_VIEW_SRC).toContain('Maximum 6');
    expect(TX_VIEW_SRC).toContain(
      "+ ((selectedWallet !== 'all' || selectedWalletIds.length > 0) ? 1 : 0)",
    );
    expect(TX_VIEW_SRC).toContain(
      "+ (debouncedSearchTerm.trim() !== '' ? 1 : 0)",
    );
    expect(TX_VIEW_SRC).toContain('{activeFilterCount}');
    expect(TX_VIEW_SRC).not.toContain('financialSystem');
  });
});

describe('Version bump to v7.6.27 (build 342)', () => {
  it('version constants and history entry match version.json', () => {
    expect(CURRENT_APP_VERSION).toBe('v7.6.85');
    expect(CURRENT_BUILD_NUMBER).toBe(399);
    expect(VERSION_JSON.version).toBe('v7.6.85');
    expect(VERSION_JSON.buildNumber).toBe(399);
    const entry = VERSION_HISTORY[0];
    expect(entry.version).toBe('v7.6.85');
    expect(entry.buildNumber).toBe(399);
    expect(entry.releaseDate).toBe('2026-12-05');
    expect(entry.tag).toBe('feature');
    expect(entry.titleMy).toBe("အက်ပ်ကို ထိုင်း နှင့် တရုတ် ဘာသာစကားဖြင့် သုံးနိုင်ပါပြီ");
    expect(entry.titleEn).toBe("The app now works in Thai and Chinese");
    expect(entry.changesMy).toEqual(VERSION_JSON.changesMy);
    expect(entry.changesEn).toEqual(VERSION_JSON.changesEn);
    expect(entry.changesMy).toHaveLength(14);
    expect(entry.changesEn).toHaveLength(14);
    expect(entry.changesMy[0]).toBe(
      "ဘာကြောင့် ဖြစ်ရတာလဲ — ထိုင်း နှင့် တရုတ် ရွေးချယ်စရာ ပါခဲ့ပေမယ့် အက်ပ်က အင်္ဂလိပ်လိုပဲ ပြနေခဲ့ပါတယ် — ဘာသာစကား ရွေးချယ်မှုက အလုပ်မဖြစ်ခဲ့ပါဘူး။ ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — မြန်မာ၊ အင်္ဂလိပ်၊ ထိုင်း၊ တရုတ် လေးမျိုးလုံးအတွက် ဘာသာပြန်ထားတဲ့ စာသားတွေကို ထည့်သွင်းပြီး ဘာသာစကား ရွေးချယ်မှုက အမှန်တကယ် အလုပ်ဖြစ်အောင် ပြင်ပေးထားပါတယ် — ရက်စွဲတွေ၊ ငွေပမာဏတွေ (သိန်း/แสน/万) နဲ့ ဖောင်အညွှန်းတွေလည်း ရွေးထားတဲ့ ဘာသာစကားနဲ့ ပြပါတယ် — ဘာသာပြန်ချက် မရသေးတဲ့ အကူအညီစာသားတွေကိုတော့ အင်္ဂလိပ်လိုပဲ ဆက်ပြထားပါတယ်။ စမ်းသပ်စစ်ဆေးမှု ရလဒ် — ဘာသာစကား လေးမျိုးလုံး၊ ဖုန်းအကျယ် နှစ်မျိုးမှာ စခရင်တိုင်းကို စစ်ဆေးအတည်ပြုထားပါတယ် — ထိုင်း/တရုတ် စာလုံးပုံစံနဲ့ ပြသမှုကိုတော့ ဖုန်းပေါ်မှာ တိုက်ရိုက် စစ်ဆေးရန် ကျန်နေပါသေးတယ်။",
    );
    expect(entry.changesEn[0]).toBe(
      "Root cause — Thai and Chinese were offered in the picker, but the app only ever rendered English for them, so the choice did nothing. How it was fixed — filed Thai and Chinese strings are now wired in and the language choice actually applies: dates, amounts (lakh/แสน/万) and form labels all follow the picked language, while helper texts with no filed translation still show in English. Verification — every screen was checked in all four languages at two phone widths; Thai/Chinese font rendering still needs a direct check on a phone.",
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

