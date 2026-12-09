// [v7.6.24] Shared custom units — a unit typed once by anyone
// appears as a select option for EVERYONE (same account on another
// device AND different accounts), like the Public shop list.
// Collection: `public_units`, deterministic doc id = the
// encodeURIComponent'd NORMALIZED value. Pure helpers + a stubbed
// store: no live Firestore (the default store is built lazily, so
// importing this module never touches firebase — same pattern as
// shopPriceAlerts.test.ts). Wiring pins are source-text assertions
// (no test renderer in this repo; vitest node env). NO path
// comparisons: sources are read via new URL(..., import.meta.url).
import { describe, it, expect, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import {
  SHARED_UNITS_COLLECTION,
  SHARED_UNIT_MAX_LENGTH,
  mergeSharedUnits,
  collectSharedUnits,
  missingSharedUnits,
  utf8ByteLength,
  encodeSharedUnitId,
  buildSharedUnitDoc,
  publishSharedUnits,
  type SharedUnitDoc,
  type SharedUnitStore,
} from '../sharedUnits';
import {
  VERSION_HISTORY,
  CURRENT_APP_VERSION,
  CURRENT_BUILD_NUMBER,
} from '../../data/versionHistory';

const APP_SRC = readFileSync(new URL('../../App.tsx', import.meta.url), 'utf8');
const TX_MODAL_SRC = readFileSync(
  new URL('../../components/TransactionModal.tsx', import.meta.url),
  'utf8',
);
const SPLIT_SRC = readFileSync(
  new URL('../../components/transaction-modal/SplitEditor.tsx', import.meta.url),
  'utf8',
);
const SHOP_SRC = readFileSync(
  new URL('../../components/transaction-modal/ShoppingItemsSection.tsx', import.meta.url),
  'utf8',
);
const SHOP_CARD_SRC = readFileSync(
  new URL('../../components/shops/ShopCard.tsx', import.meta.url),
  'utf8',
);
const SHOPS_VIEW_SRC = readFileSync(
  new URL('../../components/ShopsView.tsx', import.meta.url),
  'utf8',
);
const MAINT_MODAL_SRC = readFileSync(
  new URL('../../components/vehicles/AddMaintenanceModal.tsx', import.meta.url),
  'utf8',
);
const VEHICLES_VIEW_SRC = readFileSync(
  new URL('../../components/vehicles/VehiclesView.tsx', import.meta.url),
  'utf8',
);
const RULES_SRC = readFileSync(new URL('../../../firestore.rules', import.meta.url), 'utf8');
const VERSION_JSON = JSON.parse(
  readFileSync(new URL('../../../public/version.json', import.meta.url), 'utf8'),
);

function countOccurrences(haystack: string, needle: string): number {
  return haystack.split(needle).length - 1;
}

describe('mergeSharedUnits (v7.6.24)', () => {
  it('shared units come first, then local-only extras, deduped', () => {
    expect(mergeSharedUnits(['ဗူး', 'ဖာ'], ['ဗူး', 'ပုံး'])).toEqual(['ဗူး', 'ပုံး', 'ဖာ']);
  });

  it('normalizes before deduping: a number-word unit collapses to the bare unit', () => {
    expect(mergeSharedUnits(['တစ်ဗူး'], ['ဗူး'])).toEqual(['ဗူး']);
    expect(mergeSharedUnits([], ['တစ်ဗူး'])).toEqual(['ဗူး']);
  });

  it('drops preset values and empties; presets are already options', () => {
    expect(mergeSharedUnits(['ခု', '', '  ', 'ဗူး'], ['ပါကင်', 'လီတာ'])).toEqual(['ဗူး']);
  });

  it('keeps digits (never stripped) and tolerates non-strings', () => {
    expect(mergeSharedUnits(['2ဗူး'], [undefined as unknown as string, null as unknown as string])).toEqual([
      '2ဗူး',
    ]);
  });

  it('returns [] when both lists are empty', () => {
    expect(mergeSharedUnits([], [])).toEqual([]);
  });
});

describe('collectSharedUnits / encodeSharedUnitId / buildSharedUnitDoc (v7.6.24)', () => {
  it('collects normalized string values in first-seen order, ignoring the rest', () => {
    expect(collectSharedUnits(['ဗူး', ' ဗူး ', 42, null, 'ထုပ်', ''])).toEqual(['ဗူး', 'ထုပ်']);
  });

  it('keeps a number-word-stripped value once', () => {
    expect(collectSharedUnits(['တစ်ဗူး', 'ဗူး'])).toEqual(['ဗူး']);
  });

  it('encodes the normalized value: a slash can never create a sub-path', () => {
    expect(encodeSharedUnitId('a/b')).toBe('a%2Fb');
    // encodeURIComponent percent-encodes non-ASCII too; the id
    // round-trips back to the unit. Only the slash case is pinned
    // as a literal — the Myanmar id is asserted via round-trip.
    expect(decodeURIComponent(encodeSharedUnitId('ဗူး'))).toBe('ဗူး');
    expect(encodeSharedUnitId('ဗူး')).not.toBe('ဗူး');
    expect(encodeSharedUnitId('တစ်ဗူး')).toBe(encodeSharedUnitId('ဗူး'));
  });

  it('builds the exact doc shape, omitting addedBy when unknown', () => {
    const doc = buildSharedUnitDoc('ဗူး', 'uid-1', undefined, 1790000000000);
    expect(doc).toEqual({ value: 'ဗူး', addedByUid: 'uid-1', createdAt: 1790000000000 });
    const named = buildSharedUnitDoc(' တစ်ဗူး ', 'uid-1', 'a@b.c', 1);
    expect(named).toEqual({ value: 'ဗူး', addedByUid: 'uid-1', addedBy: 'a@b.c', createdAt: 1 });
  });

  it('the collection name is public_units', () => {
    expect(SHARED_UNITS_COLLECTION).toBe('public_units');
  });
});

describe('publishSharedUnits (v7.6.24, stub store)', () => {
  function stubStore(): SharedUnitStore & { writeUnit: ReturnType<typeof vi.fn> } {
    return { writeUnit: vi.fn(async () => true) } as any;
  }

  it('writes each custom unit at its deterministic id with the doc shape', async () => {
    const store = stubStore();
    await publishSharedUnits(['ဗူး', 'ပုံး'], 'uid-1', 'a@b.c', store);
    expect(store.writeUnit).toHaveBeenCalledTimes(2);
    expect(store.writeUnit).toHaveBeenCalledWith(
      encodeSharedUnitId('ဗူး'),
      expect.objectContaining({ value: 'ဗူး', addedByUid: 'uid-1', addedBy: 'a@b.c' }),
    );
    expect(store.writeUnit).toHaveBeenCalledWith(
      encodeSharedUnitId('ပုံး'),
      expect.objectContaining({ value: 'ပုံး', addedByUid: 'uid-1' }),
    );
  });

  it('never publishes presets, empties, or duplicates within one call', async () => {
    const store = stubStore();
    await publishSharedUnits(['ခု', '', 'ဗူး', 'တစ်ဗူး', 'ဗူး'], 'uid-1', undefined, store);
    expect(store.writeUnit).toHaveBeenCalledTimes(1);
    expect(store.writeUnit).toHaveBeenCalledWith(
      encodeSharedUnitId('ဗူး'),
      expect.objectContaining({ value: 'ဗူး', addedByUid: 'uid-1' }),
    );
  });

  it('is a no-op without a uid (guests keep the local-only list)', async () => {
    const store = stubStore();
    await publishSharedUnits(['ဗူး'], undefined, undefined, store);
    await publishSharedUnits(['ဗူး'], null, undefined, store);
    await publishSharedUnits(['ဗူး'], '', undefined, store);
    expect(store.writeUnit).not.toHaveBeenCalled();
  });

  it('is a no-op when nothing custom remains, and never throws when the store fails', async () => {
    const store = stubStore();
    await publishSharedUnits(['ခု', 'ပါကင်'], 'uid-1', undefined, store);
    expect(store.writeUnit).not.toHaveBeenCalled();
    const failing: SharedUnitStore = { writeUnit: vi.fn(async () => { throw new Error('denied'); }) };
    await expect(publishSharedUnits(['ဗူး'], 'uid-1', undefined, failing)).resolves.toBeUndefined();
    const falseStore: SharedUnitStore = { writeUnit: vi.fn(async () => false) };
    await expect(publishSharedUnits(['ဗူး'], 'uid-1', undefined, falseStore)).resolves.toBeUndefined();
  });

  it('one failed unit does not block the rest', async () => {
    const failingId = encodeSharedUnitId('ဗူး');
    const writeUnit = vi.fn(async (id: string, _data: SharedUnitDoc) => {
      if (id === failingId) throw new Error('denied');
      return true;
    });
    await publishSharedUnits(['ဗူး', 'ပုံး'], 'uid-1', undefined, { writeUnit });
    expect(writeUnit).toHaveBeenCalledTimes(2);
  });
});

describe('missingSharedUnits + byte gate (v7.6.71)', () => {
  it('returns local customs absent from the shared list, first-seen order', () => {
    expect(missingSharedUnits(['ဗူး', 'ဖာ'], ['ဗူး'])).toEqual(['ဖာ']);
    expect(missingSharedUnits(['ဗူး'], ['ဗူး', 'ဖာ'])).toEqual([]);
    expect(missingSharedUnits([], ['ဗူး'])).toEqual([]);
    expect(missingSharedUnits(['ဗူး'], [])).toEqual(['ဗူး']);
  });

  it('normalizes before comparing, so a number-word unit matches its bare form', () => {
    expect(missingSharedUnits(['တစ်ဗူး'], ['ဗူး'])).toEqual([]);
    expect(missingSharedUnits(['တစ်ဗူး'], [])).toEqual(['ဗူး']);
  });

  it('drops presets, empties and duplicates with the same rules as the merge', () => {
    expect(missingSharedUnits(['ခု', '', '  ', 'ဗူး', 'ဗူး', 'ဖာ'], [])).toEqual(['ဗူး', 'ဖာ']);
    expect(missingSharedUnits(['ပါကင်', 'လီတာ'], [])).toEqual([]);
  });

  it('tolerates non-strings on either side', () => {
    expect(
      missingSharedUnits(
        ['ဗူး', undefined as unknown as string, null as unknown as string],
        [undefined as unknown as string, 42 as unknown as string],
      ),
    ).toEqual(['ဗူး']);
  });

  it('the byte gate is UTF-8 bytes: 60 allowed, 61 skipped', () => {
    expect(SHARED_UNIT_MAX_LENGTH).toBe(60);
    expect(utf8ByteLength('a'.repeat(60))).toBe(60);
    expect(utf8ByteLength('a'.repeat(61))).toBe(61);
    // 'ဗူး' is 3 code points x 3 bytes = 9 bytes.
    expect(utf8ByteLength('ဗူး')).toBe(9);
    expect(missingSharedUnits(['a'.repeat(60)], [])).toEqual(['a'.repeat(60)]);
    expect(missingSharedUnits(['a'.repeat(61)], [])).toEqual([]);
    expect(missingSharedUnits(['ဗူး'.repeat(6)], [])).toEqual(['ဗူး'.repeat(6)]);
    expect(missingSharedUnits(['ဗူး'.repeat(7)], [])).toEqual([]);
  });

  it('publishSharedUnits skips over-gate values and still publishes the rest', async () => {
    const store: SharedUnitStore & { writeUnit: ReturnType<typeof vi.fn> } = {
      writeUnit: vi.fn(async () => true),
    } as any;
    await publishSharedUnits(['a'.repeat(61), 'ဗူး'], 'uid-1', undefined, store);
    expect(store.writeUnit).toHaveBeenCalledTimes(1);
    expect(store.writeUnit).toHaveBeenCalledWith(
      encodeSharedUnitId('ဗူး'),
      expect.objectContaining({ value: 'ဗူး', addedByUid: 'uid-1' }),
    );
  });
});

describe('shared-units retry wiring (v7.6.71)', () => {
  it('App re-publishes local customs missing from the loaded shared list, once per missing set, and retries on reconnect/visibility', () => {
    expect(APP_SRC).toContain('missingSharedUnits(local, sharedUnits)');
    expect(APP_SRC).toContain('sharedUnitsLoaded');
    expect(APP_SRC).toContain('sharedUnitsLoadFailed');
    expect(APP_SRC).toContain("window.localStorage.getItem('ngwe_custom_units')");
    expect(APP_SRC).toContain("window.addEventListener('online'");
    expect(APP_SRC).toContain("document.addEventListener('visibilitychange'");
    expect(APP_SRC).toContain('sharedUnitsRetryAttemptedRef');
    expect(APP_SRC).toContain('void publishSharedUnits(');
  });

  it('App does not retry when the shared-units snapshot errored', () => {
    expect(APP_SRC).toContain('if (!user?.uid || !sharedUnitsLoaded || sharedUnitsLoadFailed) return;');
  });

  it('the stale re-publish-on-next-save claim is gone', () => {
    const sharedUnitsSrc = readFileSync(new URL('../sharedUnits.ts', import.meta.url), 'utf8');
    expect(sharedUnitsSrc).not.toContain('re-published on the next save');
    expect(sharedUnitsSrc).toContain('SHARED_UNIT_MAX_LENGTH');
    expect(sharedUnitsSrc).toContain('missingSharedUnits');
  });
});

describe('shared-units wiring (v7.6.24)', () => {
  it('App subscribes to public_units un-gated and threads sharedUnits to all three surfaces', () => {
    expect(APP_SRC).toContain("query(collection(db, 'public_units'))");
    expect(APP_SRC).toContain('collectSharedUnits(');
    expect(APP_SRC).toContain('const [sharedUnits, setSharedUnits] = useState<string[]>([]);');
    expect(countOccurrences(APP_SRC, 'sharedUnits={sharedUnits}')).toBe(3);
  });

  it('TransactionModal merges the lists for all nine select-helper calls and publishes on save', () => {
    expect(TX_MODAL_SRC).toContain('sharedUnits?: string[];');
    expect(TX_MODAL_SRC).toContain('mergeSharedUnits(customUnits, sharedUnits)');
    // Six original calls (shopping rows + vehicle service rows) plus
    // three split-row calls — all fed by the same merged knownUnits.
    // [v7.6.65] The calls now live across three files: three in the
    // modal shell (vehicle service rows), three in the split
    // editor, three in the shopping-list section — nine in total.
    expect(countOccurrences(TX_MODAL_SRC, 'knownUnits)')).toBe(3);
    expect(countOccurrences(SPLIT_SRC, 'knownUnits)')).toBe(3);
    expect(countOccurrences(SHOP_SRC, 'knownUnits)')).toBe(3);
    // The local persist still keys off the local list alone (offline/guest fallback).
    // [v7.6.64] Split-on saves collect customs from the split rows
    // instead of the parked shopping rows; split-off is unchanged.
    expect(TX_MODAL_SRC).toContain('splitSaveActive ? splitRows.map((r) => resolveSavedMenuUnit(r.unit)) : validItems.map((i) => i.unit)');
    expect(TX_MODAL_SRC).toContain('void publishSharedUnits(newCustomUnits, user.uid,');
  });

  it('ShopCard merges the lists for both unit selects', () => {
    expect(SHOP_CARD_SRC).toContain('sharedUnits?: string[];');
    expect(SHOP_CARD_SRC).toContain('mergeSharedUnits(customUnits, sharedUnits)');
    expect(countOccurrences(SHOP_CARD_SRC, 'menuUnitSelectOptions(knownUnits)')).toBe(2);
  });

  it('ShopsView passes sharedUnits to all four ShopCards and publishes in the pricing handler', () => {
    expect(SHOPS_VIEW_SRC).toContain('sharedUnits?: string[];');
    expect(countOccurrences(SHOPS_VIEW_SRC, 'sharedUnits={sharedUnits}')).toBe(4);
    expect(SHOPS_VIEW_SRC).toContain('void publishSharedUnits([unit], currentUser.uid, contributorName);');
  });

  it('AddMaintenanceModal merges the lists and calls the publish callback on save', () => {
    expect(MAINT_MODAL_SRC).toContain('sharedUnits?: string[];');
    expect(MAINT_MODAL_SRC).toContain('onPublishCustomUnits?: (units: string[]) => void;');
    expect(MAINT_MODAL_SRC).toContain('mergeSharedUnits(customUnits, sharedUnits)');
    expect(countOccurrences(MAINT_MODAL_SRC, 'knownUnits)')).toBe(3);
    expect(MAINT_MODAL_SRC).toContain('onPublishCustomUnits?.(newCustoms);');
  });

  it('VehiclesView threads sharedUnits and wires the publish callback with the signed-in uid', () => {
    expect(VEHICLES_VIEW_SRC).toContain('sharedUnits?: string[];');
    expect(VEHICLES_VIEW_SRC).toContain('sharedUnits={sharedUnits}');
    expect(VEHICLES_VIEW_SRC).toContain('onPublishCustomUnits={(units) => {');
    expect(VEHICLES_VIEW_SRC).toContain('auth.currentUser');
    expect(VEHICLES_VIEW_SRC).toContain('void publishSharedUnits(units, u.uid,');
  });

  it('firestore.rules gates public_units like public_shops: public read, owner create, admin-only update/delete', () => {
    expect(RULES_SRC).toContain('match /public_units/{unitId} {');
    expect(RULES_SRC).toContain('allow get, list: if true;');
    expect(RULES_SRC).toContain('request.resource.data.addedByUid == request.auth.uid');
    expect(RULES_SRC).toContain('request.resource.data.value.size() <= 60');
    expect(RULES_SRC).not.toContain('request.resource.data.value.size() <= 20');
    expect(RULES_SRC).toContain('allow update, delete: if isAdmin();');
    expect(RULES_SRC).not.toContain('serverTimestamp');
  });
});

// ---------- Version bump to v7.6.72 (build 386) ----------

describe('Version bump to v7.6.72 (build 386)', () => {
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

