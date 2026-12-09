// [v7.6.81] Analytics Savings ("စုငွေ") card: visibility gate + period
// scoping. The card renders ONLY when at least one non-archived Savings
// Pot exists, and its figure is the SELECTED period's net (the statement
// period), not all-time. The reconcile no-count rule (v7.6.73) is
// unchanged. Pure-helper tests + source pins here (the house pattern —
// components have no test renderer; layout behaviour is verified by
// renders). The storage backing for loadLocalSavingsPots is mocked with
// the repo-precedented vi.mock pattern (see debtRepaymentCurrency7675);
// the real safeGetItem read path is pinned at source below and proven
// against real localStorage by the render harness.
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import {
  hasOpenSavingsPot,
  loadLocalSavingsPots,
  sanitizeSavingsPots,
  type SavingsPot,
} from '../savingsPots';
import { statementPeriodBounds } from '../statementPeriod';
import { isReconcileTransaction } from '../financialHealth';
import {
  VERSION_HISTORY,
  CURRENT_APP_VERSION,
  CURRENT_BUILD_NUMBER,
} from '../../data/versionHistory';

const store = vi.hoisted(() => ({ values: {} as Record<string, string> }));
vi.mock('../storage', () => ({
  safeGetItem: (key: string): string | null => store.values[key] ?? null,
  safeSetItem: (key: string, value: string): void => {
    store.values[key] = value;
  },
  safeRemoveItem: (key: string): void => {
    delete store.values[key];
  },
  setStorageScope: (): void => {},
}));

const HELPER_SRC = readFileSync(
  new URL('../savingsPots.ts', import.meta.url),
  'utf8',
);
const ANALYTICS_SRC = readFileSync(
  new URL('../../components/AnalyticsView.tsx', import.meta.url),
  'utf8',
);
const STATEMENT_SRC = readFileSync(
  new URL('../statementData.ts', import.meta.url),
  'utf8',
);
const VERSION_JSON = JSON.parse(
  readFileSync(new URL('../../../public/version.json', import.meta.url), 'utf8'),
);

function mkPot(
  id: string,
  archived: boolean | undefined,
  contributions: SavingsPot['contributions'] = [],
): SavingsPot {
  return {
    id,
    name: `Pot ${id}`,
    targetAmount: 100000,
    createdAt: 1700000000000,
    ...(archived === undefined ? {} : { archived }),
    contributions,
  };
}

describe('hasOpenSavingsPot (v7.6.81)', () => {
  it('no pots → no open pot', () => {
    expect(hasOpenSavingsPot([])).toBe(false);
  });

  it('only archived pots → no open pot', () => {
    expect(
      hasOpenSavingsPot([mkPot('a', true), mkPot('b', true)]),
    ).toBe(false);
  });

  it('one active pot with no contributions → open (balance does not matter)', () => {
    expect(hasOpenSavingsPot([mkPot('a', undefined, [])])).toBe(true);
  });

  it('active + archived pots → open', () => {
    expect(
      hasOpenSavingsPot([mkPot('a', true), mkPot('b', undefined)]),
    ).toBe(true);
  });

  it('a completed but unarchived pot is still open', () => {
    const completed = mkPot('a', undefined, [
      { id: 'e1', amount: 120000, type: 'in', date: '2026-12-01' },
    ]);
    expect(hasOpenSavingsPot([completed])).toBe(true);
  });

  it('sanitised pots: archived:false is dropped (open), archived:true stays (closed)', () => {
    const cleaned = sanitizeSavingsPots([
      { id: 'a', name: 'A', targetAmount: 100, createdAt: 1, archived: false, contributions: [] },
      { id: 'b', name: 'B', targetAmount: 100, createdAt: 1, archived: true, contributions: [] },
      { id: '', name: 'Bad', targetAmount: 100, createdAt: 1, contributions: [] },
    ]);
    expect(cleaned.map((p) => p.id)).toEqual(['a', 'b']);
    expect(hasOpenSavingsPot(cleaned)).toBe(true);
    expect(hasOpenSavingsPot(cleaned.filter((p) => p.id === 'b'))).toBe(false);
  });
});

describe('loadLocalSavingsPots (v7.6.81)', () => {
  beforeEach(() => {
    store.values = {};
  });

  it('empty store → []', () => {
    expect(loadLocalSavingsPots()).toEqual([]);
  });

  it('reads the stored list through the sanitiser (malformed pots dropped, archived kept only when true)', () => {
    store.values['ngwe_savings_pots'] = JSON.stringify([
      { id: 'a', name: 'A', targetAmount: 100, createdAt: 1, contributions: [] },
      { id: 'b', name: 'B', targetAmount: 100, createdAt: 1, archived: true, contributions: [] },
      { id: '', name: 'Bad', targetAmount: 100, createdAt: 1, contributions: [] },
    ]);
    const pots = loadLocalSavingsPots();
    expect(pots.map((p) => p.id)).toEqual(['a', 'b']);
    expect(pots[1].archived).toBe(true);
    expect(pots[0].archived).toBeUndefined();
  });

  it('malformed JSON → [] (never throws)', () => {
    store.values['ngwe_savings_pots'] = '{not json';
    expect(loadLocalSavingsPots()).toEqual([]);
  });

  it('non-array JSON → []', () => {
    store.values['ngwe_savings_pots'] = '{"id":"a"}';
    expect(loadLocalSavingsPots()).toEqual([]);
  });
});

describe('statementPeriodBounds — the card’s period source (v7.6.81)', () => {
  const D = (y: number, m: number, d: number) => new Date(y, m - 1, d);
  const CUSTOM = { start: '2026-01-05', end: '2026-02-06' };

  it('thisMonth (default) is the current calendar month', () => {
    expect(statementPeriodBounds('thisMonth', D(2026, 12, 4), CUSTOM)).toEqual({
      start: '2026-12-01',
      end: '2026-12-31',
    });
  });

  it('lastMonth is the previous calendar month', () => {
    expect(statementPeriodBounds('lastMonth', D(2026, 12, 4), CUSTOM)).toEqual({
      start: '2026-11-01',
      end: '2026-11-30',
    });
  });

  it('all is unbounded', () => {
    expect(statementPeriodBounds('all', D(2026, 12, 4), CUSTOM)).toEqual({
      start: null,
      end: null,
    });
  });

  it('custom uses the caller’s dates verbatim', () => {
    expect(statementPeriodBounds('custom', D(2026, 12, 4), CUSTOM)).toEqual({
      start: '2026-01-05',
      end: '2026-02-06',
    });
  });

  it('year bounds differ from month bounds, so the figure moves with the period', () => {
    expect(statementPeriodBounds('year', D(2026, 12, 4), CUSTOM)).toEqual({
      start: '2026-01-01',
      end: '2026-12-31',
    });
  });
});

describe('period net from bounds (v7.6.81, bounds level)', () => {
  // Mirrors the card’s filters except the transfer exclusion, which is
  // pinned at source below: type + reconcile exclusion + date in bounds.
  // Out-of-period and reconcile records must not move the figure; the
  // component-level proof (period change moves the rendered figure) is
  // the render harness.
  type FixtureTx = { type: 'income' | 'expense'; amount: number; date: string; category: string };
  const txs: FixtureTx[] = [
    { type: 'income', amount: 500000, date: '2026-12-03', category: 'cat_income_other' },
    { type: 'expense', amount: 200000, date: '2026-12-10', category: 'cat_expense_other' },
    { type: 'income', amount: 1000000, date: '2026-11-15', category: 'cat_income_other' },
    { type: 'expense', amount: 100000, date: '2026-11-20', category: 'cat_expense_other' },
    { type: 'expense', amount: 50000, date: '2026-12-05', category: 'cat_reconcile' },
  ];
  const periodNet = (bounds: { start: string | null; end: string | null }) => {
    const inPeriod = (date: string) => {
      if (!date) return bounds.start === null && bounds.end === null;
      if (bounds.start !== null && date < bounds.start) return false;
      if (bounds.end !== null && date > bounds.end) return false;
      return true;
    };
    const income = txs
      .filter((t) => t.type === 'income' && !isReconcileTransaction(t) && inPeriod(t.date))
      .reduce((s, t) => s + t.amount, 0);
    const expense = txs
      .filter((t) => t.type === 'expense' && !isReconcileTransaction(t) && inPeriod(t.date))
      .reduce((s, t) => s + t.amount, 0);
    return income - expense;
  };

  it('thisMonth counts December only and excludes the reconcile line', () => {
    expect(periodNet({ start: '2026-12-01', end: '2026-12-31' })).toBe(300000);
  });

  it('lastMonth counts November only', () => {
    expect(periodNet({ start: '2026-11-01', end: '2026-11-30' })).toBe(900000);
  });

  it('all counts everything except the reconcile line', () => {
    expect(periodNet({ start: null, end: null })).toBe(1200000);
  });

  it('bounds are inclusive on both ends', () => {
    expect(periodNet({ start: '2026-12-03', end: '2026-12-03' })).toBe(500000);
  });
});

describe('AnalyticsView Savings card — source pins (v7.6.81)', () => {
  it('imports the gate helpers from the pots util (same stored list, no new storage)', () => {
    expect(ANALYTICS_SRC).toContain(
      "import { hasOpenSavingsPot, loadLocalSavingsPots } from '../utils/savingsPots';",
    );
    expect(ANALYTICS_SRC).not.toContain('localStorage');
    expect(ANALYTICS_SRC).not.toContain('ngwe_savings_pots');
  });

  it('the helper reads through safeGetItem + the sanitiser, with the open predicate', () => {
    expect(HELPER_SRC).toContain("import { safeGetItem } from './storage';");
    expect(HELPER_SRC).toContain('export function hasOpenSavingsPot(pots: SavingsPot[]): boolean {');
    expect(HELPER_SRC).toContain('return pots.some((p) => p.archived !== true);');
    expect(HELPER_SRC).toContain('export function loadLocalSavingsPots(): SavingsPot[] {');
    expect(HELPER_SRC).toContain('safeGetItem(SAVINGS_POTS_STORAGE_KEY)');
    expect(HELPER_SRC).toContain('sanitizeSavingsPots(JSON.parse(raw))');
  });

  it('the gate is a fresh read on every render, and only the Savings card is wrapped', () => {
    expect(ANALYTICS_SRC).toContain(
      'const showSavingsCard = hasOpenSavingsPot(loadLocalSavingsPots());',
    );
    expect(ANALYTICS_SRC.match(/\{showSavingsCard && \(/g)?.length).toBe(1);
    const gateIdx = ANALYTICS_SRC.indexOf('{showSavingsCard && (');
    const debtsIdx = ANALYTICS_SRC.indexOf("title={pick('အကြွေး', 'Debts', lang)}");
    expect(gateIdx).toBeGreaterThan(-1);
    expect(debtsIdx).toBeGreaterThan(gateIdx);
    const gated = ANALYTICS_SRC.slice(gateIdx, debtsIdx);
    expect(gated).toContain("title={pick('စုငွေ', 'Savings', lang)}");
    expect(gated).toContain('badge="Net"');
    const rest = ANALYTICS_SRC.slice(debtsIdx);
    expect(rest).toContain('badge="Debts"');
    expect(rest).toContain('badge="Total"');
    expect(rest).not.toContain('showSavingsCard');
  });

  it('the grid definition is unchanged (three columns, third cell stays empty with no open pot)', () => {
    expect(ANALYTICS_SRC.match(/grid grid-cols-3 gap-2\.5/g)?.length).toBe(1);
  });

  it('the card figure is the selected-period net, and the all-time variable is gone', () => {
    expect(ANALYTICS_SRC).toContain('subtitle={formatLakhs(periodNetSavings, lang)}');
    expect(ANALYTICS_SRC).toContain('subtitleTitle={formatMMK(periodNetSavings)}');
    expect(ANALYTICS_SRC).toContain('const periodNetSavings = periodIncome - periodExpense;');
    expect(ANALYTICS_SRC).not.toContain('const netSavings = totalIncome - totalExpense;');
    expect(ANALYTICS_SRC).not.toContain('formatLakhs(netSavings');
  });

  it('period sums read statementBounds with the statement predicate and the reconcile exclusion', () => {
    expect(ANALYTICS_SRC).toContain(
      'statementPeriodBounds(statementPeriod, now, { start: statementStart, end: statementEnd })',
    );
    expect(ANALYTICS_SRC).toContain('inStatementPeriod(t.date)');
    expect(ANALYTICS_SRC).toContain(
      'if (!date) return statementBounds.start === null && statementBounds.end === null;',
    );
    expect(ANALYTICS_SRC).toContain(
      'if (statementBounds.start !== null && date < statementBounds.start) return false;',
    );
    expect(ANALYTICS_SRC).toContain(
      'if (statementBounds.end !== null && date > statementBounds.end) return false;',
    );
    const periodBlock = ANALYTICS_SRC.slice(
      ANALYTICS_SRC.indexOf('const periodIncome'),
      ANALYTICS_SRC.indexOf('const periodNetSavings'),
    );
    expect(periodBlock).toContain('!isTransferTransaction(t)');
    expect(periodBlock).toContain('!isReconcileTransaction(t)');
    // The statement predicate itself is unchanged (parity reference).
    expect(STATEMENT_SRC).toContain(
      'if (!tx.date) return start === null && end === null;',
    );
    expect(STATEMENT_SRC).toContain('if (start !== null && tx.date < start) return false;');
    expect(STATEMENT_SRC).toContain('if (end !== null && tx.date > end) return false;');
  });

  it('all-time totals, health inputs, Debts/Total cards and the statement are untouched', () => {
    const totalsBlock = ANALYTICS_SRC.slice(
      ANALYTICS_SRC.indexOf('const totalIncome'),
      ANALYTICS_SRC.indexOf('// [v7.6.81] Savings card ONLY'),
    );
    expect(totalsBlock).not.toContain('inStatementPeriod');
    expect(totalsBlock).toContain('!isReconcileTransaction(t)');
    expect(ANALYTICS_SRC).toContain('calculateFinancialHealth(healthIncome, healthExpense, totalPayable, totalReceivable, totalWalletBalance)');
    expect(ANALYTICS_SRC).toContain(
      "subtitle={activeDebts.length + ' ' + (pick('ခု', 'items', lang))}",
    );
    expect(ANALYTICS_SRC).toContain(
      "subtitle={scopedTransactions.length + ' ' + (pick('ခု', 'entries', lang))}",
    );
    expect(ANALYTICS_SRC).toContain('buildStatementData({');
    expect(ANALYTICS_SRC).toContain('start: statementBounds.start,');
    expect(ANALYTICS_SRC).toContain('end: statementBounds.end,');
    expect(ANALYTICS_SRC).toContain(
      '<SavingsPots lang={lang} wallets={wallets} categories={categories} onCreatePotTransfer={onCreatePotTransfer} />',
    );
  });
});

describe('Version pins roll to v7.6.84 / build 398', () => {
  it('constants, version.json and the top history entry agree, with one honest change and no Admin strings', () => {
    expect(CURRENT_APP_VERSION).toBe('v7.6.89');
    expect(CURRENT_BUILD_NUMBER).toBe(403);
    expect(VERSION_JSON.version).toBe('v7.6.89');
    expect(VERSION_JSON.buildNumber).toBe(403);
    const top = VERSION_HISTORY[0];
    expect(top.version).toBe('v7.6.89');
    expect(top.buildNumber).toBe(403);
    expect(top.releaseDate).toBe('2026-12-08');
    expect(top.tag).toBe('feature');
    expect(top.titleMy).toBe(
      'စုငွေအိုးထဲ ပိုက်ဆံအိတ်ကနေ တိုက်ရိုက် ပို့နိုင်ပြီ၊ ကဏ္ဍခွဲ ပျောက်တာ ပြင်ပြီး၊ ဆိုင်စုံ အားလုံး တစ်ခါတည်း ပေါင်းနိုင်ပြီ',
    );
    expect(top.titleEn).toBe(
      'Send to a savings pot straight from a wallet, lost sub-categories fixed, and merge all duplicate shops at once',
    );
    expect(top.changesMy).toEqual(VERSION_JSON.changesMy);
    expect(top.changesEn).toEqual(VERSION_JSON.changesEn);
    expect(top.changesMy).toHaveLength(1);
    expect(top.changesEn).toHaveLength(1);
    expect(top.changesMy.join(' ')).not.toContain('Admin');
    expect(top.changesEn.join(' ')).not.toContain('Admin');
    expect(top.changesMy[0]).toBe(
      'ဘာကြောင့် ဖြစ်ရတာလဲ — စုငွေအိုးထဲ ငွေပို့တဲ့ ရွေးစရာက အိုးကတ်ထဲမှာသာ ရှိပြီး ပိုက်ဆံအိတ်ဘက်ကနေ ပို့လို့ မရခဲ့သလို၊ ခေါင်းစဉ်ဘေးက ရှင်းပြချက်စာကလည်း ပိုက်ဆံအိတ်လက်ကျန်ကို လုံးဝ မထိဘူးလို့ မှားယွင်းစွာ ရေးထားခဲ့ပါတယ်။ ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — ပိုက်ဆံအိတ် ကတ်တိုင်းမှာ "အိုးထဲ ပို့မည်" ခလုတ် ထည့်လိုက်ပါပြီ — အိုးရွေး၊ ပမာဏထည့်၊ ပို့လိုက်ရုံနဲ့ အရင်က အိုးကတ်ထဲက လမ်းကြောင်းအတိုင်း မှတ်တမ်းအစစ်နဲ့ အိုးလက်ကျန် နှစ်ခုလုံး တက်ပါတယ် — အိုးဖောင်မှာလည်း "ခြေရာခံခြင်းသာ (ပိုက်ဆံအိတ် မထိပါ)" နဲ့ "ပိုက်ဆံအိတ်မှ လွှဲမည်" ဆိုတဲ့ ရွေးချယ်မှု နှစ်ခုကို သိမ်းခင်မှာ ရှင်းရှင်းလင်းလင်း ပြပြီး ပုံသေကတော့ ခြေရာခံခြင်းသာ အတိုင်း ကျန်ပါတယ် — ခေါင်းစဉ်စာကိုလည်း ပိုက်ဆံအိတ် ရွေးရင် ငွေ တကယ် ရွေ့တယ်လို့ ပြင်လိုက်ပါတယ်။ စမ်းသပ်စစ်ဆေးမှု ရလဒ် — ပိုက်ဆံအိတ်ကနေ ပို့တဲ့ လမ်းကြောင်းကို အလိုအလျောက် စမ်းသပ်မှုများနဲ့ အတည်ပြုထားပါတယ် — ဖုန်းအစစ်မှာ ပိုက်ဆံအိတ်ကနေ အိုးထဲ တိုက်ရိုက် ပို့တာ စစ်ဆေးရန် ကျန်နေပါသေးတယ်။ ဘာကြောင့် ဖြစ်ရတာလဲ — Premium နဲ့ ကဏ္ဍခွဲ အသစ်ထည့်ပြီးမှ Cloud က ဟောင်းနေတဲ့ ကဏ္ဍမှတ်တမ်း ရောက်လာရင် ပေါင်းစည်းမှုက ကဏ္ဍခွဲစာရင်း အလုံးလိုက် အစားထိုးပစ်လို့ အသစ်ထည့်ထားတဲ့ ကဏ္ဍခွဲ ပျောက်သွားခဲ့ပါတယ် — ခေတ္တစောင့်ဆိုင်းနေတဲ့ ပေးပို့မှုရှိရှိ၊ မရှိရှိ အတူတူ ဖြစ်ခဲ့ပါတယ်။ ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — ကဏ္ဍပေါင်းစည်းမှု နှစ်နေရာလုံးမှာ ကဏ္ဍခွဲတွေကို id အလိုက် ပေါင်းစည်းလိုက်ပါပြီ (ပြည်တွင်း ∪ Cloud) — စာသားကွက်တွေ ကွဲရင် အသစ်ဆုံး မှတ်တမ်းကို ယူပါတယ် — တခြား အရာတွေရဲ့ ပေါင်းစည်းမှုကို လုံးဝ မထိပါ — ပြီးတော့ ကဏ္ဍရွေးတဲ့ နေရာမှာ Premium မဟုတ်သူတွေအတွက်လည်း "ကဏ္ဍခွဲ ထည် (Premium)" ဆိုတဲ့ သော့ခတ်ထားတဲ့ အတန်းကို ပြပေးလို့ နှိပ်ရင် အဆင့်မြှင့်တဲ့ ဝင်းဒိုး ပွင့်ပါတယ် (ကန့်သတ်ချက် အဓိပ္ပာယ် လုံးဝ မပြောင်းပါ)။ စမ်းသပ်စစ်ဆေးမှု ရလဒ် — ပေါင်းစည်းမှု စည်းမျဉ်းအသစ်ကို ပေးပို့မှု အခြေအနေ သုံးမျိုးလုံး၊ Cloud ဟောင်း/အသစ်၊ cache မှ ရောက်လာတဲ့ အခြေအနေတွေနဲ့ အလိုအလျောက် စမ်းသပ်မှုများနဲ့ အတည်ပြုထားပါတယ် — အသုံးပြုသူရဲ့ ဖုန်းမှာ Cloud ဟောင်းကြောင့် ပျောက်ခဲ့တဲ့ ဖြစ်ရပ် အတည်ပြုရန် ကျန်နေပါသေးတယ်။ ဘာကြောင့် ဖြစ်ရတာလဲ — အသေးစိတ်ဖြည့်ဖို့ "အခု ဖြည့်မည်" နှိပ်လိုက်ရင် ဆိုင်များစာမျက်နှာကို ဖွင့်တဲ့ အချက်ပြမှုက ဆိုင်များမြင်ကွင်း ပထမဆုံး ဖွင့်တဲ့ အချိန်မှာ နားထောင်သူ မရှိသေးလို့ ဆုံးရှုံးသွားပြီး ဆိုင်စာရင်း အကုန်လုံးပေါ်တဲ့ စာမျက်နှာမှာသာ ရပ်နေခဲ့ပါတယ်။ ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — ဖြည့်ရမယ့် ဆိုင်နာမည်ကို မျက်နှာပြင် အခြေအနေအဖြစ် သယ်သွားပြီး ဆိုင်များမြင်ကွင်း ဖွင့်လာတာနဲ့ အဲဒီဆိုင်ရဲ့ အသေးစိတ်ဖောင်ကို တိုက်ရိုက် ဖွင့်ပေးပါတယ် — ရှိပြီးသား ဆိုင်မှတ်တမ်းဆို အဲဒီမှတ်တမ်းကို ပြင်ဖို့ ဖွင့်ပြီး၊ မရှိသေးရင် နာမည်ဖြည့်ပြီးသား ဖောင်အသစ် ဖွင့်ပါတယ် — သတိပေးချက်စနစ်ကိုယ်တိုင် လုံးဝ မပြောင်းပါ။ စမ်းသပ်စစ်ဆေးမှု ရလဒ် — ဆိုင်များ tab ကို တစ်ခါမှ မဖွင့်ဖူးတဲ့ အခြေအနေကနေ "အခု ဖြည့်မည်" နှိပ်တာ အဲဒီဆိုင်ရဲ့ ဖောင်ကို ဖွင့်ကြောင်း အလိုအလျောက် စမ်းသပ်မှုနဲ့ အတည်ပြုထားပါတယ်။ ဘာကြောင့် ဖြစ်ရတာလဲ — ထပ်နေတဲ့ ဆိုင်တွေကို တစ်စုံချင်းသာ ပေါင်းလို့ ရခဲ့လို့ ဆိုင်စုံများများ ထပ်နေရင် တစ်စုံချင်း အကြိမ်ကြိမ် လုပ်ရပါတယ်။ ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — "အားလုံး ပေါင်းမည်" ခလုတ် အသစ် ထည့်လိုက်ပါပြီ — စကင်ဖတ်ပြီး ပေါင်းလို့ရတဲ့ စုံတစ်ခု တွေ့မှ ဖွင့်ပါတယ် — ပေါင်းမယ့် စုံအားလုံးနဲ့ ပေါင်း၍ မရတဲ့ စုံတွေကို အကြောင်းပြချက်နဲ့တကွ တစ်စုတည်း ပြပြီး အရေအတွက်ပါတဲ့ အတည်ပြုချက်တစ်ခု တောင်းပြီးမှ ပေါင်းပါတယ် — ဖုန်း တူတာ ဒါမှမဟုတ် မြို့နယ် တူတာ မရှိတဲ့ စုံကို ဘယ်တော့မှ မပေါင်းပါ — သုံးဆိုင်ထပ်နေတဲ့ အုပ်စုတွေကို တစ်စုံချင်း အစဉ်လိုက် ပေါင်းပြီး အုပ်စုတိုင်းကြားမှာ အချက်အလက်ကို ပြန်ဖတ်ပါတယ် — ပေါင်းပြီး / ပေါင်း၍ မရ ဘယ်နှစ်စုံဆိုတာ အကျဉ်းချုပ် ပြပါတယ် — စကင်ဖတ်ခြင်းက တောင်းဆိုမှသာ ဖြစ်ပြီး အလိုအလျောက် စကင်ဖတ်/ပေါင်းခြင်း လုံးဝ မရှိပါ။ စမ်းသပ်စစ်ဆေးမှု ရလဒ် — အားလုံးပေါင်းတဲ့ အစီအစဉ်၊ ထောက်ခံချက် စစ်ဆေးမှုနဲ့ သုံးဆိုင်အုပ်စု ပေါင်းစည်းမှုတို့ကို အလိုအလျောက် စမ်းသပ်မှုများနဲ့ အတည်ပြုထားပါတယ် — အစစ်အမှန် ထပ်နေတဲ့ ဆိုင်စုံတွေနဲ့ ဖုန်းပေါ်မှာ တိုက်ရိုက် စစ်ဆေးရန် ကျန်နေပါသေးတယ်။',
    );
    expect(top.changesEn[0]).toBe(
      'Root cause — the only way to send money to a savings pot lived inside the pot card, with no path from a wallet, and the heading text wrongly said wallet balances are untouched. How it was fixed — every wallet card now has a "Send to pot" button: pick a pot, enter an amount, and the same real-transaction + pot-balance path the pot card uses runs — the pot entry form now also shows the choice plainly before saving, "Tracking only (no wallet)" versus "Send from a wallet", keeping tracking-only as the default, and the heading text now says picking a wallet really moves the money. Verification — the wallet-side path is covered by automated tests; sending to a pot from a wallet on a real phone is still owed. Root cause — on Premium, a newly added sub-category vanished when a stale cloud category doc arrived, because the merge replaced the whole sub-category list — in every sync-queue state, pending, dead-letter or none. How it was fixed — both category merges now union sub-categories by id (local ∪ cloud), with the newer (updatedAt, version) doc winning scalar fields; no other entity\'s merge is touched — and the category picker now shows non-Premium users a locked "Add sub (Premium)" row that opens the upsell modal (the limits contract is unchanged). Verification — the new merge rules are covered by automated tests across all three queue states, stale and fresh cloud docs, and cached snapshots; confirming the stale-cloud occurrence on the user\'s phone is still owed. Root cause — tapping "Fill now" fired the open-form event in the same tick as the tab switch, before the lazily mounted Shops view had any listener, so the tap landed on the all-shops list. How it was fixed — the shop name to fill is now carried in state and the Shops view opens THAT shop\'s form the moment it mounts: the existing record for editing, or a pre-filled new form when no record exists — the fill-details prompt system itself is unchanged. Verification — a Fill-now tap from a never-visited Shops tab opening that shop\'s form is covered by an automated test. Root cause — duplicate shops could only be merged one pair at a time, so many duplicates meant many repeated rounds. How it was fixed — a new "Merge all" action, enabled only after a scan found at least one mergeable pair, shows ONE summary list of every pair to merge plus refused pairs with their reasons, takes ONE confirmation carrying the counts, never merges a pair without a shared phone or matching township, merges groups of 3+ pairwise in order with a rescan between groups, and reports merged / refused counts — scanning stays on-demand, with no auto-scan and no auto-merge. Verification — the merge-all plan, the safeguard and 3-shop chaining are covered by automated tests; checking real duplicate pairs on a phone is still owed.',
    );
  });
});
