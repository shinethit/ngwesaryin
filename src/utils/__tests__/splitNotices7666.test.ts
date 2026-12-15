// [v7.6.66] Wiring pins for the two split notices and the
// update fallback (source-text assertions — no test renderer in
// this repo; vitest node env). Sources are read via
// new URL(..., import.meta.url): NO path comparisons, so no
// Windows separator risk. Exact user-approved strings are
// pinned: Notice A from the approved design note, B2-red from
// the note with the RED confirm the user ordered.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';

const read = (rel: string) =>
  readFileSync(new URL(rel, import.meta.url), 'utf8').replace(/\r\n/g, '\n');

const SPLIT_EDITOR = read('../../components/transaction-modal/SplitEditor.tsx');
const MODAL = read('../../components/TransactionModal.tsx');
const UPDATE_LIB = read('../../lib/applyAppUpdate.ts');
const HISTORY_MODAL = read('../../components/VersionHistoryModal.tsx');
const APP = read('../../App.tsx');

const NOTICE_A_MY =
  'အမည်မထည့်ထားသော တန်းသည် စုစုပေါင်းငွေတွင် ပါဝင်ပြီး ကဏ္ဍခွဲရေးအဖြစ် သိမ်းဆည်းပါသည်။ သို့သော် ပစ္စည်းအမည် မပါသဖြင့် ဆိုင်မီနူးနှင့် ဈေးနှိုင်းယှဉ်တို့တွင် ပါဝင်မည် မဟုတ်ပါ။';
const NOTICE_A_EN =
  'An unnamed row still counts in the record total and is saved as part of the split. But without an item name it will not appear on a shop menu or in price comparison.';

describe('Notice A — unnamed split rows (v7.6.66)', () => {
  it('reuses the v7.6.64 HeadingInfo button + per-heading state, beside the split heading only', () => {
    expect(SPLIT_EDITOR).toContain("import { HeadingInfoButton, useHeadingInfo } from '../HeadingInfo';");
    expect(SPLIT_EDITOR).toContain('const splitInfo = useHeadingInfo();');
    expect(SPLIT_EDITOR).toContain('<HeadingInfoButton info={splitInfo} lang={lang} />');
    expect(SPLIT_EDITOR.split('HeadingInfoButton').length - 1).toBe(2);
  });

  it('shows the explanation only when the icon is tapped, under the heading row', () => {
    expect(SPLIT_EDITOR).toContain('{splitInfo.open && (');
    expect(SPLIT_EDITOR).toContain('<p className="text-xs text-slate-500 font-normal">');
  });

  it('carries the exact approved Myanmar + English strings', () => {
    expect(SPLIT_EDITOR).toContain(NOTICE_A_MY);
    expect(SPLIT_EDITOR).toContain(NOTICE_A_EN);
  });

  it('the heading row is a plain div (no button nested in a button) with the switch as its own button', () => {
    expect(SPLIT_EDITOR).toContain(
      '<div className="w-full flex items-center justify-between gap-2 min-h-[44px] text-left">',
    );
    expect(SPLIT_EDITOR).toContain('aria-pressed={splitEnabled}');
  });
});

describe('Notice B2-red — split-off confirm at Save (v7.6.66)', () => {
  it('gates the save on the three conditions, after validation and before any side effect', () => {
    expect(MODAL).toContain(
      'if (editTransaction?.splits && editTransaction.splits.length > 0 && !splitEnabled) {',
    );
    expect(MODAL).toContain('const loss = splitOffWarningAmounts(splitRows);');
    expect(MODAL).toContain('const proceed = await askSplitOff(loss.unnamed, loss.named);');
  });

  it('cancelling aborts the save and keeps the modal open', () => {
    expect(MODAL).toContain('if (!proceed) {');
    expect(MODAL).toContain('splitOffPrompt.resolve(false); setSplitOffPrompt(null);');
  });

  it('reuses the backfill dialog stacking with a RED confirm button', () => {
    expect(MODAL).toContain('absolute inset-0 z-10 bg-slate-900/50 flex items-center justify-center p-4');
    expect(MODAL).toContain('bg-rose-700 hover:bg-rose-800 text-white font-bold text-xs cursor-pointer');
  });

  it('carries the exact approved title, body and button strings', () => {
    expect(MODAL).toContain('ခွဲရေးခြင်းကို ပိတ်ပြီး သိမ်းမလား?');
    expect(MODAL).toContain('Save with splits switched off?');
    expect(MODAL).toContain('အမည်မပါသော တန်း၏ ငွေ {0}');
    expect(MODAL).toContain('The {0} of the unnamed row will not be saved and will be lost.');
    expect(MODAL).toContain('မသိမ်းသေးပါ');
    expect(MODAL).toContain("Don\\'t save yet");
    expect(MODAL).toContain('သိမ်းမည်');
    expect(MODAL).toContain('Save anyway');
  });

  it('does NOT build B1 (no inline split-off warning box)', () => {
    expect(MODAL).not.toContain('သတိပေးချက် — ခွဲရေးခြင်းကို ပိတ်ပြီး သိမ်းလိုက်လျှင်');
  });

  it('clears the prompt when the form resets', () => {
    expect(MODAL).toContain('setSplitOffPrompt(null);');
  });
});

describe('Update fallback wiring (v7.6.66)', () => {
  it('the shared fallback unregisters, clears caches and reloads, bounded by a timeout', () => {
    expect(UPDATE_LIB).toContain('export async function applyUpdateFallback');
    expect(UPDATE_LIB).toContain('getRegistrations');
    expect(UPDATE_LIB).toContain('caches.delete');
    expect(UPDATE_LIB).toContain('window.location.reload()');
    expect(UPDATE_LIB).toContain('onFallback');
  });

  it('the Version History modal Reload path uses the shared fallback, never a plain reload', () => {
    expect(HISTORY_MODAL).toContain('applyUpdateFallback');
    expect(HISTORY_MODAL).not.toContain('window.location.reload()');
  });

  it('the App update modal routes failed Reload through the fallback and keeps plain reload for ready', () => {
    expect(APP).toContain('handleUpdateFallbackReload');
    // Failed Retry: offline re-runs the apply, other failures run
    // the bounded fallback reload — Retry is always visible.
    expect(APP).toContain(
      "updatePhase === 'ready' ? handleUpdateReload : updatePhase === 'failed' && updateFailReason === 'offline' ? handleUpdateNow : updatePhase === 'failed' ? handleUpdateFallbackReload : handleUpdateNow",
    );
    expect(APP.split('window.location.reload()').length - 1).toBe(1);
  });
});
