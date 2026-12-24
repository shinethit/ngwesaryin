// [v7.8.2] Smart Calendar day tap (user 2026-12-24: selecting any
// day showed the current day, records below never changed). The
// income/expense/net amount spans inside a day cell stopped
// propagation and only toggled lakh/exact, so tapping the centre
// of a day with records never selected it. Amounts are plain
// spans now; the whole cell selects, and the lakh/exact toggle
// stays in the detail panel.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';

const normPath = (p: string) => p.replace(/\\/g, '/');
const read = (rel: string) =>
  readFileSync(new URL(normPath(rel), import.meta.url), 'utf8').replace(/\r\n/g, '\n');

const SMARTCAL = read('../../components/SmartCalendarCard.tsx');

describe('smart calendar cell tap selects the day (v7.8.2)', () => {
  it('no amount span stops propagation inside the day cell', () => {
    expect(SMARTCAL).not.toContain('e.stopPropagation(); toggleExactAmounts()');
  });

  it('cell button selects the tapped day', () => {
    expect(SMARTCAL).toContain(
      'onClick={() => { setSelectedDayStr(slot.dateStr); setDetailDayStr(slot.dateStr); }}',
    );
  });

  it('lakh/exact toggle remains in the detail panel', () => {
    const detail = SMARTCAL.slice(SMARTCAL.indexOf('detailDayStr && detailDayStr === selectedDayStr'));
    expect(detail).toContain('onClick={toggleExactAmounts}');
  });
});
