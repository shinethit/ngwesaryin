// [v7.6.67] Wallet-scope follow-through: when exactly one wallet
// is picked in Records or on the Dashboard, the entry form opens
// on that wallet (still changeable in the form). The two scopes
// are held separately in App and never merged; edit, transfer,
// reconcile, debt, budget, fuel and maintenance keep their own
// wallets, and TransactionModal itself is untouched (its
// validated initialWalletId path already exists).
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

const TX_VIEW_SRC = readFileSync(
  new URL('../../components/TransactionsView.tsx', import.meta.url),
  'utf8',
);
const DASH_SRC = readFileSync(
  new URL('../../components/Dashboard.tsx', import.meta.url),
  'utf8',
);
const APP_SRC = readFileSync(new URL('../../App.tsx', import.meta.url), 'utf8');
const MODAL_SRC = readFileSync(
  new URL('../../components/TransactionModal.tsx', import.meta.url),
  'utf8',
);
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

describe('Records view reports its exactly-one scope (v7.6.67)', () => {
  it('the calendar, the summary strip and the chip are all gone', () => {
    expect(TX_VIEW_SRC).not.toContain('RecordsCalendar');
    expect(TX_VIEW_SRC).not.toContain('calendarOpen');
    expect(TX_VIEW_SRC).not.toContain('selectedDay');
    expect(TX_VIEW_SRC).not.toContain('showSummaryTable');
    expect(TX_VIEW_SRC).not.toContain('financialSystem');
    expect(TX_VIEW_SRC).not.toContain('FinancialSummaryTable');
    expect(TX_VIEW_SRC).not.toContain('getWalletSelectionLabel');
  });

  it('the month strip scopes card + list', () => {
    expect(TX_VIEW_SRC).toContain("'specific_month'");
    expect(TX_VIEW_SRC).toContain('selectedMonthPrefix');
    expect(TX_VIEW_SRC).toContain('stripMonths');
    expect(TX_VIEW_SRC).toContain('cardTitle');
    expect(TX_VIEW_SRC).toContain('data-strip-pill="all"');
  });

  it('the wallet button is 44px and the scope callback is wired', () => {
    expect(TX_VIEW_SRC).toContain(
      'inline-flex min-w-11 min-h-11 items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/20',
    );
    expect(TX_VIEW_SRC).toContain(
      'onSingleWalletChange?: (walletId: string | null) => void;',
    );
    expect(TX_VIEW_SRC).toContain(
      'getSingleSelectedWalletId(selectedWalletIds, selectedWallet)',
    );
    expect(TX_VIEW_SRC).toContain('onSingleWalletChange?.(singleWalletIdForEntry)');
  });
});

describe('Dashboard reports its exactly-one scope, calendar untouched (v7.6.67)', () => {
  it('the Dashboard scope callback is wired', () => {
    expect(DASH_SRC).toContain(
      'onSingleWalletChange?: (walletId: string | null) => void;',
    );
    expect(DASH_SRC).toContain(
      'getSingleSelectedWalletId(selectedWalletIds, selectedWalletId)',
    );
    expect(DASH_SRC).toContain('onSingleWalletChange?.(dashboardSingleWalletId)');
  });

  it('the Dashboard calendar still renders', () => {
    expect(DASH_SRC).toContain('<SmartCalendarCard');
  });
});

describe('App holds the two scopes separately and passes them to the add paths (v7.6.67)', () => {
  it('two separate states with null-to-undefined handlers, never merged', () => {
    expect(APP_SRC).toContain(
      'const [recordsSingleWalletId, setRecordsSingleWalletId] = useState<string | undefined>(undefined);',
    );
    expect(APP_SRC).toContain(
      'const [dashboardSingleWalletId, setDashboardSingleWalletId] = useState<string | undefined>(undefined);',
    );
    expect(APP_SRC).toContain('setRecordsSingleWalletId(walletId ?? undefined)');
    expect(APP_SRC).toContain('setDashboardSingleWalletId(walletId ?? undefined)');
  });

  it('Dashboard add + Records reporting use their own scope', () => {
    expect(APP_SRC).toContain(
      'onAddTransaction={(type) => handleOpenAddTx(type, dashboardSingleWalletId)}',
    );
    expect(APP_SRC).toContain(
      'onSingleWalletChange={handleDashboardSingleWalletChange}',
    );
    expect(APP_SRC).toContain(
      'onSingleWalletChange={handleRecordsSingleWalletChange}',
    );
  });

  it('the floating + passes the active tab scope, falling back otherwise', () => {
    expect(APP_SRC).toContain(
      "handleOpenAddTx('expense', activeTab === 'transactions' ? recordsSingleWalletId : activeTab === 'dashboard' ? dashboardSingleWalletId : undefined)",
    );
  });

  it('the WalletsView bare passthrough is untouched', () => {
    const passthroughs =
      APP_SRC.split('onAddTransaction={handleOpenAddTx}').length - 1;
    expect(passthroughs).toBe(1);
  });
});

describe('TransactionModal is untouched: no scope prop, validated wallet path kept (v7.6.67)', () => {
  it('the modal takes no scope callback and keeps its wallet precedence', () => {
    expect(MODAL_SRC).not.toContain('onSingleWalletChange');
    expect(MODAL_SRC).toContain('initialWalletId');
    expect(MODAL_SRC).toContain('fortune_last_used_wallet_id');
  });
});

// ---------- Version bump to v7.6.67 (build 381) ----------

describe('Version bump to v7.6.67 (build 381)', () => {
  it('version constants and history entry match version.json', () => {
    expect(CURRENT_APP_VERSION).toBe('v7.6.67');
    expect(CURRENT_BUILD_NUMBER).toBe(381);
    expect(VERSION_JSON.version).toBe('v7.6.67');
    expect(VERSION_JSON.buildNumber).toBe(381);
    const entry = VERSION_HISTORY[0];
    expect(entry.version).toBe('v7.6.67');
    expect(entry.buildNumber).toBe(381);
    expect(entry.releaseDate).toBe('2026-12-01');
    expect(entry.tag).toBe('fix');
    expect(entry.titleMy).toBe('မှတ်တမ်းမျက်နှာ ပြင်ဆင်ခြင်းနှင့် ပိုက်ဆံအိတ် လိုက်ပါမှု');
    expect(entry.titleEn).toBe('Records page redesign and wallet-scope follow-through');
    expect(entry.changesMy).toEqual(VERSION_JSON.changesMy);
    expect(entry.changesEn).toEqual(VERSION_JSON.changesEn);
    expect(entry.changesMy).toHaveLength(5);
    expect(entry.changesEn).toHaveLength(5);
    expect(entry.changesMy[0]).toBe(
      'မှတ်တမ်းကတ်မှာ လ ရွေးတန်း ပါလာပြီး လ တစ်ခုချင်းကို သီးခြားစာမျက်နှာလို ကြည့်လို့ ရပါပြီ — ပြက္ခဒိန်ကိုတော့ ရှေ့စာမျက်နှာ (Main Page) မှာပဲ ကြည့်ပါ',
    );
    expect(entry.changesEn[0]).toBe(
      'The Records card now has a month strip so each month reads as its own page — the calendar lives on the Main Page only',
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
