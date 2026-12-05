// [v7.6.11] View-first records: tapping a saved record opens a
// read-only view; editing requires the Edit button inside the view.
// The only two direct-edit-on-tap entry points were the
// TransactionsView row tap and the GlobalSearchModal transaction
// hit (via App's onSelectTransaction). Every other surface was
// already view-first or explicit-edit-button-only and is untouched.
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
const DETAIL_SRC = readFileSync(
  new URL('../../components/TransactionDetailModal.tsx', import.meta.url),
  'utf8',
);
const APP_SRC = readFileSync(
  new URL('../../App.tsx', import.meta.url),
  'utf8',
);
const VERSION_JSON = JSON.parse(
  readFileSync(new URL('../../../public/version.json', import.meta.url), 'utf8'),
);

describe('view-first records (v7.6.11)', () => {
  it('the list row tap opens the view, not the edit form', () => {
    expect(TX_VIEW_SRC).toContain('setViewingTx(t)');
    expect(TX_VIEW_SRC).toContain('<TransactionDetailModal');
    expect(TX_VIEW_SRC).toContain('transaction={viewingTx}');
    // The old direct-edit row tap is gone (the pencil button's
    // stopPropagation form below is a different, explicit control).
    expect(TX_VIEW_SRC).not.toContain('onClick={() => onEditTransaction(t)}');
    expect(TX_VIEW_SRC).toContain('Tap to view');
  });

  it('the explicit pencil button still opens the edit form directly', () => {
    expect(TX_VIEW_SRC).toContain(
      'onClick={(e) => { e.stopPropagation(); onEditTransaction(t); }}',
    );
  });

  it('the detail view renders no editable inputs for the record fields', () => {
    expect(DETAIL_SRC).not.toContain('<input');
    expect(DETAIL_SRC).not.toContain('<select');
    expect(DETAIL_SRC).not.toContain('<textarea');
    expect(DETAIL_SRC).not.toContain('contentEditable');
    expect(DETAIL_SRC).not.toContain('onChange');
  });

  it('the detail view has one Edit button that opens the existing edit form', () => {
    expect(DETAIL_SRC).toContain('ပြင်ဆင်မည်');
    expect(DETAIL_SRC).toContain('onEdit(tx)');
    expect(DETAIL_SRC).toContain('onClose()');
    // The view shows the record's fields read-only: amount, date,
    // wallet, note, shop, items and split breakdown.
    expect(DETAIL_SRC).toContain('formatLakhs');
    expect(DETAIL_SRC).toContain('getSplitAttribution');
    expect(DETAIL_SRC).toContain('tx.items');
    expect(DETAIL_SRC).toContain('tx.note');
    expect(DETAIL_SRC).toContain('tx.shopName');
  });

  it('a search hit opens the view, not the edit form', () => {
    expect(APP_SRC).toContain('setViewingTransaction(t)');
    expect(APP_SRC).toContain('<TransactionDetailModal');
    expect(APP_SRC).toContain('transaction={viewingTransaction}');
    // Scope the negative assertion to the onSelectTransaction
    // handler: handleOpenEditTx is still used elsewhere in App
    // (the list's edit prop and the view's Edit button).
    // [v7.6.32] Anchor on the search handler's own comment: a
    // second onSelectTransaction prop (the donut drill-down, in the
    // AnalyticsView JSX above) now precedes it, so a bare indexOf
    // would slice the wrong handler.
    const anchor = APP_SRC.indexOf('[v7.6.11] View-first: a search hit opens');
    expect(anchor).toBeGreaterThan(-1);
    const start = APP_SRC.lastIndexOf('onSelectTransaction=', anchor);
    const end = APP_SRC.indexOf('onSelectWallet=', anchor);
    const handler = APP_SRC.slice(start, end);
    expect(handler).not.toContain('handleOpenEditTx');
    expect(handler).toContain('setViewingTransaction(t)');
  });

  it('already-view-first surfaces keep their explicit edit controls only', () => {
    // Debts, vehicles, shops, wallets, budgets, savings pots and
    // categories have no row-level edit tap: their edit entry
    // points are explicit buttons. Spot-check the debt card: the
    // expand toggle is a button, and edit is the Pencil button.
    const debtsSrc = readFileSync(
      new URL('../../components/DebtsView.tsx', import.meta.url),
      'utf8',
    );
    expect(debtsSrc).toContain('onClick={() => onEditDebt(debt)}');
    expect(debtsSrc).toContain('onClick={() => toggleExpand(debt.id)}');
  });
});

describe('Version bump to v7.6.27 (build 342)', () => {
  it('version constants and history entry match version.json', () => {
    expect(CURRENT_APP_VERSION).toBe('v7.6.84');
    expect(CURRENT_BUILD_NUMBER).toBe(398);
    expect(VERSION_JSON.version).toBe('v7.6.84');
    expect(VERSION_JSON.buildNumber).toBe(398);
    const entry = VERSION_HISTORY[0];
    expect(entry.version).toBe('v7.6.84');
    expect(entry.buildNumber).toBe(398);
    expect(entry.releaseDate).toBe('2026-12-05');
    expect(entry.tag).toBe('fix');
    expect(entry.titleMy).toBe("လက်ကျန်ပြောင်းတိုင်း ရက်စွဲပါတဲ့ ညှိချက်စာကြောင်း ကျန်အောင် ပြင်ဆင်ခြင်း");
    expect(entry.titleEn).toBe("Balance changes now leave a visible, dated adjustment line");
    expect(entry.changesMy).toEqual(VERSION_JSON.changesMy);
    expect(entry.changesEn).toEqual(VERSION_JSON.changesEn);
    expect(entry.changesMy).toHaveLength(1);
    expect(entry.changesEn).toHaveLength(1);
    expect(entry.changesMy[0]).toBe(
      "ဘာကြောင့် ဖြစ်ရတာလဲ — ပိုက်ဆံအိတ် ပြင်တဲ့ဖောင်က လက်ကျန်ငွေ ပြောင်းတိုင်း ရက်စွဲနဲ့ ခြေရာခံစာကြောင်း ဘာမှ မကျန်ခဲ့သလို၊ စာရင်းညှိတဲ့ဖောင်ကလည်း စာကြောင်းရဲ့ ရက်စွဲကို UTC နေ့နဲ့ အလိုအလျောက် သတ်မှတ်ခဲ့တာမို့ မြန်မာအချိန် မနက်စောစော (၀၀:၀၀–၀၆:၂၉) ညှိရင် မနေ့က ရက်စွဲ ဖြစ်သွားပါတယ်။ ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — ဖောင်နှစ်ခုလုံးမှာ ရက်စွဲ ရွေးလို့ ရပါပြီ (ပုံမှန်အားဖြင့် ဒီနေ့၊ ဒေသရက်စွဲ — အတိတ်ရက်စွဲ ရွေးနိုင်ပြီး အနာဂတ် ရက်စွဲ ရွေးလို့ မရပါ) — လက်ကျန် ပြောင်းတိုင်း ရက်စွဲပါတဲ့ ညှိချက်စာကြောင်း တစ်ကြောင်း မြင်ရပြီး ဘယ်စုစုပေါင်းမှာမှ ထည့်မတွက်ပါ — ဂဏန်း အတူတူ ပြန်ရိုက်ရင် စာကြောင်း မရေးပါ — အနှုတ် လက်ကျန်ကိုတော့ ပြင်တဲ့ဖောင်နဲ့ မဟုတ်ဘဲ စာရင်းညှိတဲ့ လမ်းကြောင်းကပဲ သတ်မှတ်ရပါမယ်။ စမ်းသပ်စစ်ဆေးမှု ရလဒ် — ရက်စွဲ ရွေးတာ၊ အနာဂတ် ရက်စွဲ ငြင်းတာ၊ အတိတ်ရက်စွဲ စာကြောင်း စုစုပေါင်း မပြောင်းတာ၊ ဂဏန်း အတူတူ ပြန်ရိုက်တာ၊ ကန့်သတ်ချက် ရောက်နေချိန် ပိတ်တာတွေကို မြန်မာ/အင်္ဂလိပ်၊ ဖုန်းအကျယ် နှစ်မျိုးမှာ စစ်ဆေးအတည်ပြုထားပါတယ် — အတိတ်ရက်စွဲ စာကြောင်းက ကန့်သတ်ချက် ရေတွက်မှုထဲ နောက်ပိုင်း မပါတာနဲ့ မျှဝေထားတဲ့ ပိုက်ဆံအိတ်မှာ တခြားသူ ညှိတဲ့ စာကြောင်းက ပိုင်ရှင်ဘက် လက်ကျန်ကို မရွှေ့တာတို့က အရင်အတိုင်း ကန့်သတ်ချက်အဖြစ် ကျန်နေပါတယ်။",
    );
    expect(entry.changesEn[0]).toBe(
      "Root cause — editing a wallet balance left no date and no trace, and the reconcile form dated its line with the UTC day, so reconciles in the early morning in Myanmar time (00:00–06:29 MMT) were dated yesterday. How it was fixed — both forms now carry a date (default today, local calendar date; earlier dates allowed; future dates blocked) — every balance change now leaves a visible, dated adjustment line that is never counted in any total — saving the same value writes no line — and a negative balance still goes through Reconcile, not the edit form. Verification — picking a date, future-date rejection, backdated lines leaving every total unchanged, same-value saves, and blocking at the plan limit were checked in Myanmar and English at two phone widths — the known limits stand: a backdated line is not counted in later plan-limit tallies, and a collaborator’s line on a shared wallet does not move the owner’s stored balance.",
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
    expect(CURRENT_APP_VERSION).not.toBe('v7.6.1');
    expect(VERSION_JSON.version).not.toBe('v7.6.1');
  });

  it('the fix-script guard is raw string equality: accepts exactly 7.6.10/7.6.11, rejects the mangled form', () => {
    const FROM_VERSION = '7.6.10';
    const TO_VERSION = '7.6.11';
    const guardFails = (pkgVersion: string): boolean =>
      pkgVersion !== FROM_VERSION && pkgVersion !== TO_VERSION;
    // '7.6.11' has no leading zero to mangle by Number(), so the
    // mangled form here is the trailing-digit drop a loose guard
    // would accept — built from TO_VERSION, never written as a
    // literal, so the shipped identity can never be confused with
    // it by a grep or by the guard.
    const mangled = TO_VERSION.replace(/1$/, '');
    expect(mangled).not.toBe(TO_VERSION);
    expect(TO_VERSION).toBe('7.6.11');
    expect(guardFails('7.6.10')).toBe(false);
    expect(guardFails('7.6.11')).toBe(false);
    expect(guardFails(mangled)).toBe(true);
    expect(guardFails('7.6.1')).toBe(true);
    expect(guardFails('')).toBe(true);
  });
});

