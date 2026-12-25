// [v7.8.4] Calendar detail = today, selected section = selected
// (user order 2026-12-24: "Calendar အောက်ကပ်လျက်ကကျ ယနေ့
// မှတ်တမ်း / သူ့ အောက်က ရွေးထားသောနေ့ မှတ်တမ်းကမှ
// ရွေးတဲ့နေ့"). The panel directly below the calendar followed
// selectedDayStr, duplicating the selected-day section below it.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';

const normPath = (p: string) => p.replace(/\\/g, '/');
const read = (rel: string) =>
  readFileSync(new URL(normPath(rel), import.meta.url), 'utf8').replace(/\r\n/g, '\n');

const SMARTCAL = read('../../components/SmartCalendarCard.tsx');
const DASH = read('../../components/Dashboard.tsx');

describe('smart calendar today panel vs selected-day section (v7.8.4)', () => {
  it('panel transactions are pinned to today, never the selected day', () => {
    expect(SMARTCAL).toContain('const todayTxs = useMemo');
    expect(SMARTCAL).toContain('t.date === todayStr');
    expect(SMARTCAL).not.toContain('selectedDayTxs');
    expect(SMARTCAL).not.toContain('detailDayStr');
  });

  it('panel below the calendar is labelled today and carries no selected-day wiring', () => {
    const panel = SMARTCAL.slice(SMARTCAL.indexOf('data-calendar-today-detail'));
    expect(panel).toContain('data-calendar-today-detail={todayStr}');
    expect(panel).toContain("pick('ယနေ့ မှတ်တမ်း'");
    expect(panel).not.toContain('selectedDayStr');
    expect(SMARTCAL).toContain('{detailOpen && (');
    expect(SMARTCAL).toContain('setDetailOpen(true)');
  });

  it('selected-day section below still follows the selected day', () => {
    expect(DASH).toContain('data-day-records={selectedDayStr}');
    expect(DASH).toContain('ရွေးထားသောနေ့ မှတ်တမ်းများ');
    expect(DASH).toContain('.filter((t) => t.date === selectedDayStr)');
  });
});
