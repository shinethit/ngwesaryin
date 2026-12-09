// [v7.6.34] PWA offline stability: the shell must open from a
// complete cached build, and a failed cloud fetch must never clear
// existing state or mirrors. Unit tests for the pure pieces
// (pullCollection, mergeById/mergeByKey) plus source-text pins for
// the wired-up paths (pull return shaping, listener fromCache
// guard, atomic service worker, reload-while-editing guard,
// explicit persistent-cache fallback, sync-queue reconnect flush).
// Source-text assertions follow the established pattern (vitest
// node env, no test renderer). NO path comparisons: sources are
// read via new URL(..., import.meta.url).
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { pullCollection } from '../pullResult';
import { mergeById, mergeByKey } from '../mergeById';
import {
  VERSION_HISTORY,
  CURRENT_APP_VERSION,
  CURRENT_BUILD_NUMBER,
} from '../../data/versionHistory';

const AUTH_SRC = readFileSync(
  new URL('../../context/AuthContext.tsx', import.meta.url),
  'utf8',
);
const LISTENERS_SRC = readFileSync(
  new URL('../../hooks/useCloudListeners.ts', import.meta.url),
  'utf8',
);
const SW_SRC = readFileSync(
  new URL('../../../public/sw.js', import.meta.url),
  'utf8',
);
const MAIN_SRC = readFileSync(
  new URL('../../main.tsx', import.meta.url),
  'utf8',
);
const FIREBASE_SRC = readFileSync(
  new URL('../../lib/firebase.ts', import.meta.url),
  'utf8',
);
const QUEUE_SRC = readFileSync(
  new URL('../../lib/syncQueue.ts', import.meta.url),
  'utf8',
);
const VITE_CONFIG_SRC = readFileSync(
  new URL('../../../vite.config.ts', import.meta.url),
  'utf8',
);
const VERSION_JSON = JSON.parse(
  readFileSync(new URL('../../../public/version.json', import.meta.url), 'utf8'),
);

describe('pullCollection: failed fetch vs genuinely empty (v7.6.34)', () => {
  it('a null snapshot (both server + fallback failed) yields undefined', () => {
    expect(pullCollection(null, [{ id: 'a' }])).toBeUndefined();
    expect(pullCollection(undefined, [{ id: 'a' }])).toBeUndefined();
  });

  it('a successful-but-empty fetch still yields [] (genuinely empty)', () => {
    const snap = { docs: [] };
    expect(pullCollection(snap, [])).toEqual([]);
  });

  it('a successful fetch passes its docs through unchanged', () => {
    const snap = { docs: [{ id: 'x' }] };
    const docs = [{ id: 'x', amount: 5 }];
    expect(pullCollection(snap, docs)).toBe(docs);
  });

  it('a failed fetch with docs already merged yields undefined, not the docs', () => {
    // The caller skips undefined collections entirely, so a failed
    // pull can never overwrite state/mirrors with an empty list —
    // even when shared-doc merges produced local docs meanwhile.
    expect(pullCollection(null, [{ id: 'shared_1' }])).toBeUndefined();
  });
});

describe('merge utils never drop local data on an empty cloud result (v7.6.34)', () => {
  it('mergeById with an empty incoming list keeps every local item', () => {
    const prev = [
      { id: 't1', amount: 100 },
      { id: 't2', amount: 200 },
    ];
    expect(mergeById(prev, [])).toEqual(prev);
  });

  it('mergeById unions incoming docs over local ones by id', () => {
    const prev = [{ id: 't1', amount: 100, note: 'local' }];
    const incoming = [
      { id: 't1', amount: 150 },
      { id: 't2', amount: 200 },
    ];
    expect(mergeById(prev, incoming)).toEqual([
      { id: 't1', amount: 150, note: 'local' },
      { id: 't2', amount: 200 },
    ]);
  });

  it('mergeByKey with an empty incoming list keeps every local item', () => {
    const prev = [{ categoryId: 'c1', limit: 10 }];
    expect(mergeByKey(prev, [])).toEqual(prev);
  });
});

describe('pull return shaping uses pullCollection for every collection (v7.6.34)', () => {
  it('AuthContext shapes all six unguarded collections through pullCollection', () => {
    expect(AUTH_SRC).toContain('pullCollection(txSnap, visibleTransactions)');
    expect(AUTH_SRC).toContain('pullCollection(debtsSnap, debts)');
    expect(AUTH_SRC).toContain('pullCollection(shopsSnap, shops)');
    expect(AUTH_SRC).toContain('pullCollection(vehiclesSnap, vehicles)');
    expect(AUTH_SRC).toContain('pullCollection(fuelLogsSnap, fuelLogs)');
    expect(AUTH_SRC).toContain('pullCollection(maintSnap, maintenanceLogs)');
    expect(AUTH_SRC).toContain('pullCollection(tiresSnap, tireLogs)');
  });

  it('safeFetch returns null when both server and fallback fail', () => {
    const start = AUTH_SRC.indexOf('async function safeFetch');
    expect(start).toBeGreaterThan(-1);
    const body = AUTH_SRC.slice(start, start + 600);
    expect(body).toContain('return null');
  });
});

describe('cloud listeners never drop on a cached snapshot (v7.6.34)', () => {
  it('a confirmed tx is dropped only from a server snapshot', () => {
    expect(LISTENERS_SRC).toContain(
      'wasConfirmed && !confirmedServerTxIds.has(t.id) && !snap.metadata.fromCache',
    );
  });

  it('the reconcile guard keeps confirmed docs on cached snapshots', () => {
    expect(LISTENERS_SRC).toContain('isFromCache');
    expect(LISTENERS_SRC).toContain('if (!inCloud && wasConfirmed && isFromCache)');
  });
});

describe('service worker: atomic generations (v7.6.34)', () => {
  it('uses a bumped per-release cache name', () => {
    expect(SW_SRC).toContain("const CACHE_NAME = 'ngwesaryin-live-' + APP_VERSION;");
    expect(SW_SRC).toContain('bump CACHE_NAME on EVERY release');
  });

  it('precaches the full build at install time before activating', () => {
    expect(SW_SRC).toContain("fetch('/index.html'");
    expect(SW_SRC).toContain('cache.addAll');
    expect(SW_SRC).toContain('skipWaiting');
  });

  it('precaches every chunk via the build-time asset manifest (lazy views included)', () => {
    expect(SW_SRC).toContain('asset-manifest.json');
    expect(VITE_CONFIG_SRC).toContain('asset-manifest.json');
    expect(VITE_CONFIG_SRC).toContain('generateBundle');
    expect(VITE_CONFIG_SRC).toContain('swAssetManifest');
  });

  it('has no network-first timeout race for shell assets', () => {
    expect(SW_SRC).not.toContain('fetchWithTimeout');
    expect(SW_SRC).not.toContain('1500');
  });

  it('never overwrites the cached index.html from the fetch handler', () => {
    expect(SW_SRC).toContain('!isHtml');
    expect(SW_SRC).toContain("caches.match('/index.html')");
  });

  it('still bypasses /version.json (v7.5.69 regression pin)', () => {
    expect(SW_SRC).toContain('[v7.5.69]');
    expect(SW_SRC).toContain("if (url.pathname === '/version.json')");
  });

  it('still bypasses Firebase/Google hostnames', () => {
    expect(SW_SRC).toContain('firestore.googleapis.com');
    expect(SW_SRC).toContain('identitytoolkit.googleapis.com');
  });
});

describe('update reload waits while the user is editing (v7.6.34)', () => {
  it('main.tsx defers the controllerchange reload on a focused field', () => {
    expect(MAIN_SRC).toContain('reloadForUpdate');
    expect(MAIN_SRC).toContain('focusout');
    expect(MAIN_SRC).toContain("el.tagName === 'INPUT'");
    expect(MAIN_SRC).toContain("el.tagName === 'TEXTAREA'");
  });
});

describe('Firestore cache fallback stays persistent (v7.6.34)', () => {
  it('the fallback retries with an explicit persistent single-tab cache', () => {
    expect(FIREBASE_SRC).toContain('persistent single-tab cache (fallback)');
    expect(FIREBASE_SRC).not.toContain('initializeFirestore(app, {})');
  });
});

describe('offline writes queue and flush on reconnect (v7.6.34)', () => {
  it('the queue processes on online/focus and skips while offline', () => {
    expect(QUEUE_SRC).toContain("window.addEventListener('online'");
    expect(QUEUE_SRC).toContain('triggerImmediateProcess');
    expect(QUEUE_SRC).toContain(
      "if (typeof navigator !== 'undefined' && !navigator.onLine) return;",
    );
  });
});

// ---------- Version bump to v7.6.41 (build 355) ----------

describe('Version bump to v7.6.41 (build 355)', () => {
  it('version constants and history entry match version.json', () => {
    expect(CURRENT_APP_VERSION).toBe('v7.6.89');
    expect(CURRENT_BUILD_NUMBER).toBe(403);
    expect(VERSION_JSON.version).toBe('v7.6.89');
    expect(VERSION_JSON.buildNumber).toBe(403);
    const entry = VERSION_HISTORY[0];
    expect(entry.version).toBe('v7.6.89');
    expect(entry.buildNumber).toBe(403);
    expect(entry.releaseDate).toBe('2026-12-08');
    expect(entry.tag).toBe('feature');
    expect(entry.titleMy).toBe("စုငွေအိုးထဲ ပိုက်ဆံအိတ်ကနေ တိုက်ရိုက် ပို့နိုင်ပြီ၊ ကဏ္ဍခွဲ ပျောက်တာ ပြင်ပြီး၊ ဆိုင်စုံ အားလုံး တစ်ခါတည်း ပေါင်းနိုင်ပြီ");
    expect(entry.titleEn).toBe("Send to a savings pot straight from a wallet, lost sub-categories fixed, and merge all duplicate shops at once");
    expect(entry.changesMy).toEqual(VERSION_JSON.changesMy);
    expect(entry.changesEn).toEqual(VERSION_JSON.changesEn);
    expect(entry.changesMy).toHaveLength(1);
    expect(entry.changesEn).toHaveLength(1);
    expect(entry.changesMy[0]).toBe(
      "ဘာကြောင့် ဖြစ်ရတာလဲ — စုငွေအိုးထဲ ငွေပို့တဲ့ ရွေးစရာက အိုးကတ်ထဲမှာသာ ရှိပြီး ပိုက်ဆံအိတ်ဘက်ကနေ ပို့လို့ မရခဲ့သလို၊ ခေါင်းစဉ်ဘေးက ရှင်းပြချက်စာကလည်း ပိုက်ဆံအိတ်လက်ကျန်ကို လုံးဝ မထိဘူးလို့ မှားယွင်းစွာ ရေးထားခဲ့ပါတယ်။ ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — ပိုက်ဆံအိတ် ကတ်တိုင်းမှာ \"အိုးထဲ ပို့မည်\" ခလုတ် ထည့်လိုက်ပါပြီ — အိုးရွေး၊ ပမာဏထည့်၊ ပို့လိုက်ရုံနဲ့ အရင်က အိုးကတ်ထဲက လမ်းကြောင်းအတိုင်း မှတ်တမ်းအစစ်နဲ့ အိုးလက်ကျန် နှစ်ခုလုံး တက်ပါတယ် — အိုးဖောင်မှာလည်း \"ခြေရာခံခြင်းသာ (ပိုက်ဆံအိတ် မထိပါ)\" နဲ့ \"ပိုက်ဆံအိတ်မှ လွှဲမည်\" ဆိုတဲ့ ရွေးချယ်မှု နှစ်ခုကို သိမ်းခင်မှာ ရှင်းရှင်းလင်းလင်း ပြပြီး ပုံသေကတော့ ခြေရာခံခြင်းသာ အတိုင်း ကျန်ပါတယ် — ခေါင်းစဉ်စာကိုလည်း ပိုက်ဆံအိတ် ရွေးရင် ငွေ တကယ် ရွေ့တယ်လို့ ပြင်လိုက်ပါတယ်။ စမ်းသပ်စစ်ဆေးမှု ရလဒ် — ပိုက်ဆံအိတ်ကနေ ပို့တဲ့ လမ်းကြောင်းကို အလိုအလျောက် စမ်းသပ်မှုများနဲ့ အတည်ပြုထားပါတယ် — ဖုန်းအစစ်မှာ ပိုက်ဆံအိတ်ကနေ အိုးထဲ တိုက်ရိုက် ပို့တာ စစ်ဆေးရန် ကျန်နေပါသေးတယ်။ ဘာကြောင့် ဖြစ်ရတာလဲ — Premium နဲ့ ကဏ္ဍခွဲ အသစ်ထည့်ပြီးမှ Cloud က ဟောင်းနေတဲ့ ကဏ္ဍမှတ်တမ်း ရောက်လာရင် ပေါင်းစည်းမှုက ကဏ္ဍခွဲစာရင်း အလုံးလိုက် အစားထိုးပစ်လို့ အသစ်ထည့်ထားတဲ့ ကဏ္ဍခွဲ ပျောက်သွားခဲ့ပါတယ် — ခေတ္တစောင့်ဆိုင်းနေတဲ့ ပေးပို့မှုရှိရှိ၊ မရှိရှိ အတူတူ ဖြစ်ခဲ့ပါတယ်။ ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — ကဏ္ဍပေါင်းစည်းမှု နှစ်နေရာလုံးမှာ ကဏ္ဍခွဲတွေကို id အလိုက် ပေါင်းစည်းလိုက်ပါပြီ (ပြည်တွင်း ∪ Cloud) — စာသားကွက်တွေ ကွဲရင် အသစ်ဆုံး မှတ်တမ်းကို ယူပါတယ် — တခြား အရာတွေရဲ့ ပေါင်းစည်းမှုကို လုံးဝ မထိပါ — ပြီးတော့ ကဏ္ဍရွေးတဲ့ နေရာမှာ Premium မဟုတ်သူတွေအတွက်လည်း \"ကဏ္ဍခွဲ ထည် (Premium)\" ဆိုတဲ့ သော့ခတ်ထားတဲ့ အတန်းကို ပြပေးလို့ နှိပ်ရင် အဆင့်မြှင့်တဲ့ ဝင်းဒိုး ပွင့်ပါတယ် (ကန့်သတ်ချက် အဓိပ္ပာယ် လုံးဝ မပြောင်းပါ)။ စမ်းသပ်စစ်ဆေးမှု ရလဒ် — ပေါင်းစည်းမှု စည်းမျဉ်းအသစ်ကို ပေးပို့မှု အခြေအနေ သုံးမျိုးလုံး၊ Cloud ဟောင်း/အသစ်၊ cache မှ ရောက်လာတဲ့ အခြေအနေတွေနဲ့ အလိုအလျောက် စမ်းသပ်မှုများနဲ့ အတည်ပြုထားပါတယ် — အသုံးပြုသူရဲ့ ဖုန်းမှာ Cloud ဟောင်းကြောင့် ပျောက်ခဲ့တဲ့ ဖြစ်ရပ် အတည်ပြုရန် ကျန်နေပါသေးတယ်။ ဘာကြောင့် ဖြစ်ရတာလဲ — အသေးစိတ်ဖြည့်ဖို့ \"အခု ဖြည့်မည်\" နှိပ်လိုက်ရင် ဆိုင်များစာမျက်နှာကို ဖွင့်တဲ့ အချက်ပြမှုက ဆိုင်များမြင်ကွင်း ပထမဆုံး ဖွင့်တဲ့ အချိန်မှာ နားထောင်သူ မရှိသေးလို့ ဆုံးရှုံးသွားပြီး ဆိုင်စာရင်း အကုန်လုံးပေါ်တဲ့ စာမျက်နှာမှာသာ ရပ်နေခဲ့ပါတယ်။ ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — ဖြည့်ရမယ့် ဆိုင်နာမည်ကို မျက်နှာပြင် အခြေအနေအဖြစ် သယ်သွားပြီး ဆိုင်များမြင်ကွင်း ဖွင့်လာတာနဲ့ အဲဒီဆိုင်ရဲ့ အသေးစိတ်ဖောင်ကို တိုက်ရိုက် ဖွင့်ပေးပါတယ် — ရှိပြီးသား ဆိုင်မှတ်တမ်းဆို အဲဒီမှတ်တမ်းကို ပြင်ဖို့ ဖွင့်ပြီး၊ မရှိသေးရင် နာမည်ဖြည့်ပြီးသား ဖောင်အသစ် ဖွင့်ပါတယ် — သတိပေးချက်စနစ်ကိုယ်တိုင် လုံးဝ မပြောင်းပါ။ စမ်းသပ်စစ်ဆေးမှု ရလဒ် — ဆိုင်များ tab ကို တစ်ခါမှ မဖွင့်ဖူးတဲ့ အခြေအနေကနေ \"အခု ဖြည့်မည်\" နှိပ်တာ အဲဒီဆိုင်ရဲ့ ဖောင်ကို ဖွင့်ကြောင်း အလိုအလျောက် စမ်းသပ်မှုနဲ့ အတည်ပြုထားပါတယ်။ ဘာကြောင့် ဖြစ်ရတာလဲ — ထပ်နေတဲ့ ဆိုင်တွေကို တစ်စုံချင်းသာ ပေါင်းလို့ ရခဲ့လို့ ဆိုင်စုံများများ ထပ်နေရင် တစ်စုံချင်း အကြိမ်ကြိမ် လုပ်ရပါတယ်။ ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — \"အားလုံး ပေါင်းမည်\" ခလုတ် အသစ် ထည့်လိုက်ပါပြီ — စကင်ဖတ်ပြီး ပေါင်းလို့ရတဲ့ စုံတစ်ခု တွေ့မှ ဖွင့်ပါတယ် — ပေါင်းမယ့် စုံအားလုံးနဲ့ ပေါင်း၍ မရတဲ့ စုံတွေကို အကြောင်းပြချက်နဲ့တကွ တစ်စုတည်း ပြပြီး အရေအတွက်ပါတဲ့ အတည်ပြုချက်တစ်ခု တောင်းပြီးမှ ပေါင်းပါတယ် — ဖုန်း တူတာ ဒါမှမဟုတ် မြို့နယ် တူတာ မရှိတဲ့ စုံကို ဘယ်တော့မှ မပေါင်းပါ — သုံးဆိုင်ထပ်နေတဲ့ အုပ်စုတွေကို တစ်စုံချင်း အစဉ်လိုက် ပေါင်းပြီး အုပ်စုတိုင်းကြားမှာ အချက်အလက်ကို ပြန်ဖတ်ပါတယ် — ပေါင်းပြီး / ပေါင်း၍ မရ ဘယ်နှစ်စုံဆိုတာ အကျဉ်းချုပ် ပြပါတယ် — စကင်ဖတ်ခြင်းက တောင်းဆိုမှသာ ဖြစ်ပြီး အလိုအလျောက် စကင်ဖတ်/ပေါင်းခြင်း လုံးဝ မရှိပါ။ စမ်းသပ်စစ်ဆေးမှု ရလဒ် — အားလုံးပေါင်းတဲ့ အစီအစဉ်၊ ထောက်ခံချက် စစ်ဆေးမှုနဲ့ သုံးဆိုင်အုပ်စု ပေါင်းစည်းမှုတို့ကို အလိုအလျောက် စမ်းသပ်မှုများနဲ့ အတည်ပြုထားပါတယ် — အစစ်အမှန် ထပ်နေတဲ့ ဆိုင်စုံတွေနဲ့ ဖုန်းပေါ်မှာ တိုက်ရိုက် စစ်ဆေးရန် ကျန်နေပါသေးတယ်။",
    );
    expect(entry.changesEn[0]).toBe(
      "Root cause — the only way to send money to a savings pot lived inside the pot card, with no path from a wallet, and the heading text wrongly said wallet balances are untouched. How it was fixed — every wallet card now has a \"Send to pot\" button: pick a pot, enter an amount, and the same real-transaction + pot-balance path the pot card uses runs — the pot entry form now also shows the choice plainly before saving, \"Tracking only (no wallet)\" versus \"Send from a wallet\", keeping tracking-only as the default, and the heading text now says picking a wallet really moves the money. Verification — the wallet-side path is covered by automated tests; sending to a pot from a wallet on a real phone is still owed. Root cause — on Premium, a newly added sub-category vanished when a stale cloud category doc arrived, because the merge replaced the whole sub-category list — in every sync-queue state, pending, dead-letter or none. How it was fixed — both category merges now union sub-categories by id (local ∪ cloud), with the newer (updatedAt, version) doc winning scalar fields; no other entity's merge is touched — and the category picker now shows non-Premium users a locked \"Add sub (Premium)\" row that opens the upsell modal (the limits contract is unchanged). Verification — the new merge rules are covered by automated tests across all three queue states, stale and fresh cloud docs, and cached snapshots; confirming the stale-cloud occurrence on the user's phone is still owed. Root cause — tapping \"Fill now\" fired the open-form event in the same tick as the tab switch, before the lazily mounted Shops view had any listener, so the tap landed on the all-shops list. How it was fixed — the shop name to fill is now carried in state and the Shops view opens THAT shop's form the moment it mounts: the existing record for editing, or a pre-filled new form when no record exists — the fill-details prompt system itself is unchanged. Verification — a Fill-now tap from a never-visited Shops tab opening that shop's form is covered by an automated test. Root cause — duplicate shops could only be merged one pair at a time, so many duplicates meant many repeated rounds. How it was fixed — a new \"Merge all\" action, enabled only after a scan found at least one mergeable pair, shows ONE summary list of every pair to merge plus refused pairs with their reasons, takes ONE confirmation carrying the counts, never merges a pair without a shared phone or matching township, merges groups of 3+ pairwise in order with a rescan between groups, and reports merged / refused counts — scanning stays on-demand, with no auto-scan and no auto-merge. Verification — the merge-all plan, the safeguard and 3-shop chaining are covered by automated tests; checking real duplicate pairs on a phone is still owed.",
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

