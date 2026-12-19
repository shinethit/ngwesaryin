// [v7.6.87] ONE Analytics period + pinned bars.
// Readout logic is pure (bounds in, string out); the wiring pins
// below are source-level because the period state lives in
// AnalyticsView and the bar fix IS a class string. Sources are
// read via new URL(..., import.meta.url) with CRLF normalised to
// LF before any substring assertion (the r5c CRLF failure class):
// NO path comparisons, so no Windows separator risk.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import {
  statementPeriodBounds,
  statementPeriodReadout,
  type StatementPeriodId,
} from '../statementPeriod';
import { pick } from '../i18nText';
import type { Lang } from '../i18n';

const D = (y: number, m: number, d: number) => new Date(y, m - 1, d);
const CUSTOM = { start: '2026-01-05', end: '2026-02-06' };
// 2026-12-07 is a Monday.
const NOW = D(2026, 12, 7);

function readNorm(url: URL): string {
  return readFileSync(url, 'utf8').replace(/\r\n/g, '\n');
}

const ML_SRC = readNorm(new URL('../../components/MlReportBlock.tsx', import.meta.url));
const ANALYTICS_SRC = readNorm(
  new URL('../../components/AnalyticsView.tsx', import.meta.url),
);
const NAVBAR_SRC = readNorm(new URL('../../components/Navbar.tsx', import.meta.url));
const APP_SRC = readNorm(new URL('../../App.tsx', import.meta.url));

describe('statementPeriodReadout (v7.6.87)', () => {
  it('month presets read "Month Year" in all four languages', () => {
    const bounds = statementPeriodBounds('thisMonth', NOW, CUSTOM);
    expect(bounds).toEqual({ start: '2026-12-01', end: '2026-12-31' });
    expect(statementPeriodReadout('thisMonth', bounds, 'my')).toBe('ဒီဇင်ဘာ 2026');
    expect(statementPeriodReadout('thisMonth', bounds, 'en')).toBe('December 2026');
    expect(statementPeriodReadout('thisMonth', bounds, 'th')).toBe('ธันวาคม 2026');
    expect(statementPeriodReadout('thisMonth', bounds, 'zh')).toBe('2026年十二月');
    const last = statementPeriodBounds('lastMonth', NOW, CUSTOM);
    expect(last).toEqual({ start: '2026-11-01', end: '2026-11-30' });
    expect(statementPeriodReadout('lastMonth', last, 'my')).toBe('နိုဝင်ဘာ 2026');
    expect(statementPeriodReadout('lastMonth', last, 'en')).toBe('November 2026');
    expect(statementPeriodReadout('lastMonth', last, 'th')).toBe('พฤศจิกายน 2026');
    expect(statementPeriodReadout('lastMonth', last, 'zh')).toBe('2026年十一月');
  });

  it('a single-day range reads the one date', () => {
    const bounds = statementPeriodBounds('day', NOW, CUSTOM);
    expect(bounds).toEqual({ start: '2026-12-07', end: '2026-12-07' });
    expect(statementPeriodReadout('day', bounds, 'my')).toBe('2026-12-07');
  });

  it('week / quarter / year / custom read the ISO start – end range', () => {
    expect(
      statementPeriodReadout('week', statementPeriodBounds('week', NOW, CUSTOM), 'en'),
    ).toBe('2026-12-06 – 2026-12-12');
    expect(
      statementPeriodReadout('quarter', statementPeriodBounds('quarter', NOW, CUSTOM), 'en'),
    ).toBe('2026-10-01 – 2026-12-31');
    expect(
      statementPeriodReadout('year', statementPeriodBounds('year', NOW, CUSTOM), 'en'),
    ).toBe('2026-01-01 – 2026-12-31');
    expect(
      statementPeriodReadout('custom', statementPeriodBounds('custom', NOW, CUSTOM), 'en'),
    ).toBe('2026-01-05 – 2026-02-06');
  });

  it("'all' reads All time in all four languages", () => {
    const bounds = statementPeriodBounds('all', NOW, CUSTOM);
    expect(bounds).toEqual({ start: null, end: null });
    expect(statementPeriodReadout('all', bounds, 'my')).toBe('အချိန်အားလုံး');
    expect(statementPeriodReadout('all', bounds, 'en')).toBe('All time');
    expect(statementPeriodReadout('all', bounds, 'th')).toBe('ทุกช่วงเวลา');
    expect(statementPeriodReadout('all', bounds, 'zh')).toBe('全部时间');
  });

  it('every period-card label resolves in th/zh (no English fallback)', () => {
    const pairs: ReadonlyArray<readonly [string, string, string, string]> = [
      ['ဒီနေ့', 'Today', 'วันนี้', '今天'],
      ['ဒီအပတ်', 'This week', 'สัปดาห์นี้', '本周'],
      ['ဒီလ', 'This month', 'เดือนนี้', '本月'],
      ['ပြီးခဲ့တဲ့လ', 'Last month', 'เดือนที่แล้ว', '上个月'],
      ['ဒီသုံးလပတ်', 'This quarter', 'ไตรมาสนี้', '本季度'],
      ['ဒီနှစ်', 'This year', 'ปีนี้', '今年'],
      ['အချိန်အားလုံး', 'All time', 'ทุกช่วงเวลา', '全部时间'],
      ['စိတ်ကြိုက်', 'Custom', 'กำหนดเอง', '自定义'],
      ['ကာလ', 'Period', 'ช่วงเวลา', '期间'],
      ['စာရင်းရှင်းတမ်း', 'Statement', 'ใบแจ้งยอด', '账单'],
    ];
    for (const [my, en, th, zh] of pairs) {
      const lang: Lang = 'th';
      expect(pick(my, en, 'my')).toBe(my);
      expect(pick(my, en, 'en')).toBe(en);
      expect(pick(my, en, lang)).toBe(th);
      expect(pick(my, en, 'zh')).toBe(zh);
    }
  });
});

describe('MlReportBlock is controlled (v7.6.87)', () => {
  it('takes the shared period as props and has no period state of its own', () => {
    expect(ML_SRC).toContain('period: StatementPeriodId;');
    expect(ML_SRC).toContain('periodStart: string;');
    expect(ML_SRC).toContain('periodEnd: string;');
    expect(ML_SRC).toContain('statementPeriodBounds(period, now, {');
    expect(ML_SRC).not.toContain('reportPeriod');
    expect(ML_SRC).not.toContain('setReportPeriod');
    expect(ML_SRC).not.toContain('PERIOD_TO_STATEMENT');
    expect(ML_SRC).not.toContain('periodLabel');
    expect(ML_SRC).not.toContain('ReportPeriod');
  });

  it('keeps the month/non-month opening and closing labels on the shared period', () => {
    expect(ML_SRC).toContain("period === 'thisMonth'");
    expect(ML_SRC).toContain("pick('လအစလက်ကျန်', 'Opening balance', lang)");
    expect(ML_SRC).toContain("pick('ကာလအစလက်ကျန်', 'Opening balance', lang)");
    expect(ML_SRC).toContain("pick('လအဆုံးလက်ကျန်', 'Closing balance', lang)");
    expect(ML_SRC).toContain("pick('ကာလအဆုံးလက်ကျန်', 'Closing balance', lang)");
  });
});

describe('AnalyticsView: one period card, statement heading + PDF only (v7.6.87)', () => {
  it('renders the readout from the shared bounds and owns the only period state', () => {
    expect(ANALYTICS_SRC).toContain(
      'statementPeriodReadout(statementPeriod, statementBounds, lang)',
    );
    expect(ANALYTICS_SRC).toContain("pick('ကာလ', 'Period', lang)");
    expect(ANALYTICS_SRC).toContain('{periodReadout}');
    expect(ANALYTICS_SRC).not.toContain('reportPeriod');
  });

  it('the period card carries all eight statement presets and one setStatementPeriod call site', () => {
    const ids: StatementPeriodId[] = [
      'day',
      'week',
      'thisMonth',
      'lastMonth',
      'quarter',
      'year',
      'all',
      'custom',
    ];
    for (const id of ids) expect(ANALYTICS_SRC).toContain(`['${id}',`);
    expect(ANALYTICS_SRC.split('setStatementPeriod(value)').length - 1).toBe(1);
  });

  it('the report block receives the shared period and the statement card has no chips or inputs', () => {
    expect(ANALYTICS_SRC).toContain('period={statementPeriod}');
    expect(ANALYTICS_SRC).toContain('periodStart={statementStart}');
    expect(ANALYTICS_SRC).toContain('periodEnd={statementEnd}');
    expect(ANALYTICS_SRC).not.toContain(
      "pick('စာရင်းရှင်းတမ်း ကာလ', 'Statement period', lang)",
    );
    expect(ANALYTICS_SRC).toContain('data-report-pdf-top'); // [v7.7.65] PDF at top, no statement card
    expect(ANALYTICS_SRC).toContain("pick('🖨️ PDF ထုတ်ယူမည်', '🖨️ Export PDF', lang)");
  });
});

describe('top and bottom bars: solid surface, no blur, pinning unchanged (v7.6.87; header fixed in v7.6.97)', () => {
  function barLine(src: string, marker: string): string {
    const line = src.split('\n').find((l) => l.includes(marker));
    expect(line, `no line containing ${marker}`).toBeTruthy();
    return line!;
  }

  // [v7.6.97] The header is fixed (WebKit root-overflow root fix);
  // the solid surface, z-index and no-blur assertions are unchanged.
  it('the Navbar header is fixed with a solid white surface and no backdrop blur', () => {
    const line = barLine(NAVBAR_SRC, 'fixed top-0 left-0 right-0 z-50');
    expect(line).toContain('bg-white border-b');
    expect(line).not.toContain('bg-white/95');
    expect(line).not.toContain('backdrop-blur');
    expect(line).not.toContain('will-change');
    expect(line).not.toContain('translateZ');
  });

  // [Motion Phase B] Playful pill nav: fixed pinning unchanged, bar
  // surface is now the black pill in PlayfulBottomNav.
  it('the bottom bar is fixed with a solid black pill surface and no backdrop blur', () => {
    const outer = barLine(
      APP_SRC,
      'fixed bottom-[max(1rem,env(safe-area-inset-bottom))]',
    );
    expect(outer).toContain('left-1/2 -translate-x-1/2 z-40 w-[94%] max-w-md');
    const nav = readFileSync(new URL('../../components/motion/PlayfulBottomNav.tsx', import.meta.url), 'utf8');
    const inner = barLine(nav, 'rounded-full border border-slate-800 bg-slate-950');
    expect(inner).not.toContain('backdrop-blur');
    expect(inner).not.toContain('will-change');
    expect(inner).not.toContain('translateZ');
  });
});
