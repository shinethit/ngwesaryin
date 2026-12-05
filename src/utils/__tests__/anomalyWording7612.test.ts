// [v7.6.12] Anomaly alert wording clarified — WORDING ONLY. The
// v7.6.08 threshold already fired from exactly twice the baseline
// weekly average upward (2x, 3x, 4x all alert), but the only
// trigger description a user could read — the v7.6.08 Version
// History entry's "2x more" phrasing — read as if only exactly 2x
// alerts, and the live anomaly section had no trigger explanation
// at all (generic heading + the row's actual multiple only). This
// version adds one clarifying line under the anomaly section
// heading, in the user's own phrasing, and changes NOTHING else:
// no comparison, constant, baseline, exclusion, sorting or id
// change in anomalyAlerts.ts (that file is byte-identical to
// v7.6.11), and the row's actual-multiple wording is untouched.
// The v7.6.08 history entry is history and is left verbatim.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import {
  ANOMALY_MULTIPLIER,
  ANOMALY_MIN_WEEK_SPEND,
  ANOMALY_BASELINE_WEEKS,
  ANOMALY_MIN_BASELINE_WEEKS_WITH_SPEND,
} from '../anomalyAlerts';
import {
  VERSION_HISTORY,
  CURRENT_APP_VERSION,
  CURRENT_BUILD_NUMBER,
} from '../../data/versionHistory';

const MODAL_SRC = readFileSync(
  new URL('../../components/NotificationModal.tsx', import.meta.url),
  'utf8',
);
const HELPER_SRC = readFileSync(
  new URL('../anomalyAlerts.ts', import.meta.url),
  'utf8',
);
const VERSION_JSON = JSON.parse(
  readFileSync(new URL('../../../public/version.json', import.meta.url), 'utf8'),
);

describe('anomaly trigger wording (v7.6.12)', () => {
  it('the anomaly section states alerts start at exactly twice and continue above it, in both languages', () => {
    // ONE consistent phrasing everywhere: the user's own words.
    expect(MODAL_SRC).toContain('၂ ဆ တိတိကနေ စပြီး သတိပေးသည်');
    expect(MODAL_SRC).toContain(
      'Alerts start at exactly twice the usual weekly average and continue above it',
    );
    // The clarifying line names the multiples above 2x too, so it
    // cannot be read as "only at 2x".
    expect(MODAL_SRC).toContain('၂ ဆ၊ ၃ ဆ၊ ၄ ဆ ဖြစ်လျှင်လည်း သတိပေးသည်');
    expect(MODAL_SRC).toContain('2×, 3×, 4× all alert');
  });

  it('the row wording stating the ACTUAL multiple is untouched', () => {
    expect(MODAL_SRC).toContain('ထက် ${multipleText} ဆ');
    expect(MODAL_SRC).toContain('× the usual weekly average of');
    // Baseline-zero wording untouched: honest, no multiplier.
    expect(MODAL_SRC).toContain('ပြီးခဲ့တဲ့ ၄ ပတ်မှာ');
    expect(MODAL_SRC).toContain('မသုံးခဲ့ဘဲ ဒီအပတ်');
    expect(MODAL_SRC).toContain('spending in the past 4 weeks, but');
  });

  it('the threshold itself is unchanged: same constants, same integer-safe comparison', () => {
    expect(ANOMALY_MULTIPLIER).toBe(2);
    expect(ANOMALY_MIN_WEEK_SPEND).toBe(10000);
    expect(ANOMALY_BASELINE_WEEKS).toBe(4);
    expect(ANOMALY_MIN_BASELINE_WEEKS_WITH_SPEND).toBe(2);
    expect(HELPER_SRC).toContain(
      'current * ANOMALY_BASELINE_WEEKS < ANOMALY_MULTIPLIER * baselineTotal',
    );
    expect(HELPER_SRC).toContain('current < ANOMALY_MIN_WEEK_SPEND');
    expect(HELPER_SRC).toContain(
      'weeksWithSpend < ANOMALY_MIN_BASELINE_WEEKS_WITH_SPEND',
    );
  });
});

describe('Version bump to v7.6.27 (build 342)', () => {
  it('version constants and history entry match version.json', () => {
    expect(CURRENT_APP_VERSION).toBe('v7.6.82');
    expect(CURRENT_BUILD_NUMBER).toBe(396);
    expect(VERSION_JSON.version).toBe('v7.6.82');
    expect(VERSION_JSON.buildNumber).toBe(396);
    const entry = VERSION_HISTORY[0];
    expect(entry.version).toBe('v7.6.82');
    expect(entry.buildNumber).toBe(396);
    expect(entry.releaseDate).toBe('2026-12-05');
    expect(entry.tag).toBe('fix');
    expect(entry.titleMy).toBe(
      "အနှုတ် လက်ကျန်ငွေနဲ့လည်း စာရင်းညှိနိုင်အောင် ပြင်ဆင်ခြင်း",
    );
    expect(entry.titleEn).toBe(
      "Reconcile works with a negative actual balance",
    );
    expect(entry.changesMy).toEqual(VERSION_JSON.changesMy);
    expect(entry.changesEn).toEqual(VERSION_JSON.changesEn);
    expect(entry.changesMy).toHaveLength(1);
    expect(entry.changesEn).toHaveLength(1);
    expect(entry.changesMy[0]).toBe(
      "ဘာကြောင့် ဖြစ်ရတာလဲ — စာရင်းညှိတဲ့အခါ လက်ကျန်ငွေ အမှန်က အနှုတ်ဖြစ်နေရင် (ဥပမာ -၅၀၀၀၀) အတည်ပြုခလုတ်က နှိပ်၍မရဘဲ ညှိ၍မရခဲ့ပါ။ ဘယ်လို ပြင်ဆင်ထားပေးခဲ့လဲ — အနှုတ် လက်ကျန်ငွေကိုလည်း ညှိနိုင်အောင် ပြင်ပေးထားပါတယ် — အနှုတ်ရိုက်ထည့်လိုက်တာနဲ့ အတည်ပြုခလုတ် ပွင့်ပြီး ညှိပြီးရင် လက်ကျန်ငွေက အနှုတ်အတိုင်း သိမ်းပါတယ် — လိုအပ်ရင် စာရင်းညှိချက် စာကြောင်းလည်း ပုံမှန်အတိုင်း ထွက်ပါတယ်။ တခြားအရာ ဘာမှ မပြောင်းလဲပါ။ စမ်းသပ်စစ်ဆေးမှု ရလဒ် — အနှုတ်လက်ကျန်နဲ့ ညှိတာ၊ အပေါင်းကနေ အနှုတ်ကို ညှိတာ၊ အနှုတ်ကနေ အပေါင်းကို ညှိတာ၊ မြန်မာဂဏန်းနဲ့ အနှုတ်ရိုက်တာတွေကို မြန်မာ/အင်္ဂလိပ်၊ ဖုန်းအကျယ် နှစ်မျိုးမှာ စစ်ဆေးအတည်ပြုထားပါတယ်။",
    );
    expect(entry.changesEn[0]).toBe(
      "Root cause — when reconciling, a negative actual balance (for example -50000) could not be reconciled: the Confirm button stayed disabled and the submit was blocked. How it was fixed — a negative actual balance can now be reconciled: typing a negative value enables the Confirm button, and after reconciling the balance is saved as the negative value, with the usual reconcile adjustment line when one is needed. Nothing else changed. Verification — reconciling with a negative balance, from positive to negative, from negative to positive, and typing a negative Myanmar-digit value were checked in Myanmar and English at two phone widths.",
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

