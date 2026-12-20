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
    expect(DETAIL_SRC).toContain('ပြင်မည်');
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
    expect(CURRENT_APP_VERSION).toBe("v7.7.83");
    expect(CURRENT_BUILD_NUMBER).toBe(492);
    expect(VERSION_JSON.version).toBe("v7.7.83");
    expect(VERSION_JSON.buildNumber).toBe(492);
    const entry = VERSION_HISTORY[0];
    expect(entry.version).toBe("v7.7.83");
    expect(entry.buildNumber).toBe(492);
    expect(entry.releaseDate).toBe('2026-12-20');
    expect(entry.tag).toBe('fix');
    expect(entry.titleMy).toBe("လိုင်းပြန်ရတာနဲ့ ဖျက်ထားတာ တန်းရောက်ပါပြီ");
    expect(entry.titleEn).toBe("Deletes land the moment you are back online");
    expect(entry.changesMy).toEqual(VERSION_JSON.changesMy);
    expect(entry.changesEn).toEqual(VERSION_JSON.changesEn);
    expect(entry.changesMy).toHaveLength(3);
    expect(entry.changesEn).toHaveLength(3);
    expect(entry.changesMy[0]).toBe("ဘာကြောင့် ဖြစ်ရတာလဲ — အင်တာနက် ပြတ်နေတုန်း ဖျက်ထားတဲ့ စာရင်းက လိုင်းပြန်ရပြီးတာတောင် တစ်မိနစ်နီးပါး ကြာမှ Cloud ကို ရောက်ပါသည်။ ဖျက်ဖို့ ကြိုးစားတိုင်း စောင့်ဆိုင်းချိန် တိုးလာပြီး လိုင်းပြန်ရချိန်မှာ အဲဒီစောင့်ဆိုင်းချိန်ကို ဆက်စောင့်နေရလို့ပါ။ ဖျက်ပြီးသား စာရင်းက စာရင်းထဲမှာ မရှိတော့လို့ ပို့ရန်ကျန် အမှတ်အသားလည်း ပြစရာ မရှိပါ။ မျှဝေပိုက်ဆံအိတ် မျှဝေမှု ရပ်တာနဲ့ ဖျက်မှတ်တမ်း ရှင်းတာတွေကလည်း Cloud မှာ လက်ခံမယ့်နေရာ မရှိလို့ ထပ်ခါထပ်ခါ ကြိုးစားပြီး နောက်ဆုံး ရပ်သွားနိုင်ပါသည်။ ကိုယ်တိုင် Sync ဆွဲချိန်မှာ Cloud မရောက်ရင် စက်ထဲက မှတ်တမ်းဟောင်းကိုပဲ ပြန်ပြပြီး အောင်မြင်သလို အချိန်ပါ အသစ်ဖြစ်သွားပါသည်။");
    expect(entry.changesEn[0]).toBe("Root cause — a record deleted while offline took almost a minute to reach Cloud after reconnecting: each failed attempt earned a longer wait, and coming back online still honoured that wait. The deleted record is gone from every list, so no pending badge could show it either. Stopping a shared wallet and clearing deletion markers also had nowhere to land in Cloud, so they retried and could finally give up. And a manual pull that could not reach Cloud quietly showed the device\'s old copy while reporting success and a fresh sync time.");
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

