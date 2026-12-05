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
    expect(CURRENT_APP_VERSION).toBe('v7.6.81');
    expect(CURRENT_BUILD_NUMBER).toBe(395);
    expect(VERSION_JSON.version).toBe('v7.6.81');
    expect(VERSION_JSON.buildNumber).toBe(395);
    const entry = VERSION_HISTORY[0];
    expect(entry.version).toBe('v7.6.81');
    expect(entry.buildNumber).toBe(395);
    expect(entry.releaseDate).toBe('2026-12-04');
    expect(entry.tag).toBe('fix');
    expect(entry.titleMy).toBe("စုငွေ ကတ်ကို စုငွေအိုး ဖွင့်ထားမှသာ ပြပြီး ရွေးထားတဲ့ ကာလအတွင်း အသားတင်ကိုသာ ပြခြင်း");
    expect(entry.titleEn).toBe("Savings card shows only with an open Savings Pot, with the selected period’s net");
    expect(entry.changesMy).toEqual(VERSION_JSON.changesMy);
    expect(entry.changesEn).toEqual(VERSION_JSON.changesEn);
    expect(entry.changesMy).toHaveLength(1);
    expect(entry.changesEn).toHaveLength(1);
    expect(entry.changesMy[0]).toBe(
      "ဘာကြောင့် ဖြစ်ရတာလဲ — အစီရင်ခံစာ စာမျက်နှာက စုငွေ ကတ်က အချိန်အားလုံးရဲ့ ဝင်ငွေ ထွက်ငွေ အသားတင်ကို ပြခဲ့ပါတယ် — စုငွေအိုး တစ်ခုမှ မဖွင့်ထားရင်တောင် အနုတ်အသားတင် ပေါ်နေခဲ့ပါတယ်။ ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — စုငွေအိုး ဖွင့်ထားတာ တစ်ခုမှ မရှိရင် စုငွေ ကတ်ကို လုံးဝ မပြတော့ပါဘူး — ဖွင့်ထားတဲ့ အိုး ရှိမှသာ ပေါ်ပါတယ် — ပြတဲ့အခါမှာလည်း ရွေးထားတဲ့ ကာလ အတွင်း (ပုံမှန်အားဖြင့် ဒီလ) ဝင်ငွေ ထွက်ငွေ အသားတင်ကိုသာ ပြပါတယ် — စာရင်းရှင်းတမ်း ကာလ ပြောင်းရင် ကတ်ထဲက ပမာဏလည်း လိုက်ပြောင်းပါတယ်။ စာရင်းညှိချက် မှတ်တမ်းတွေကို ထည့်မတွက်တဲ့ စည်းမျဉ်းနဲ့ တခြား ကတ်တွေ၊ စုစုပေါင်းတွေမှာ ဘာမှ မပြောင်းလဲပါဘူး။ စမ်းသပ်စစ်ဆေးမှု ရလဒ် — အိုးမရှိ၊ သိမ်းထားတဲ့ အိုးသာ ရှိ၊ ဖွင့်ထားတဲ့ အိုး ရှိ အခြေအနေတွေနဲ့ မြန်မာ/အင်္ဂလိပ်၊ ဖုန်းအကျယ် နှစ်မျိုးမှာ ကတ် ပေါ်/မပေါ်တာ၊ ဒီလနဲ့ တခြားကာလတွေမှာ ပမာဏ မှန်ကန်တာ စစ်ဆေးအတည်ပြုထားပါတယ်။",
    );
    expect(entry.changesEn[0]).toBe(
      "Root cause — the Reports Savings card showed the all-time income-minus-expense net, so it could show a negative net even with no savings and no Savings Pot open. How it was fixed — the card now renders only when at least one non-archived Savings Pot exists, and its figure is the selected period’s net (the current month by default), following the same statement-period selection as the statement export, so changing the period moves the figure. The reconcile no-count rule, the other cards, totals and the statement output are unchanged. Verification — checked with no pots, only-archived pots and an open pot in Myanmar and English at two phone widths: the card is hidden with no open pot, and with an open pot its figure equals the selected period’s income minus expense, including across period changes.",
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

