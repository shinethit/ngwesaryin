// [v7.7.85] The twelve creative calendar months (user order
// 2026-12-20, the approved demo, "ပိတ်ရက်တို့ ဘာတို့က
// သူ့နဂိုအတိုင်း ဆက်ရှိမှာမလား / ထည့်လိုက်တော့"): real
// watercolour shading plus the luck-creature group, and NOTHING
// else changed. These tests prove the placement for every month
// layout that can exist, the lazy per-month chunks and their
// sizes, and that the calendars' own logic was not touched.
import { describe, it, expect } from 'vitest';
import { readFileSync, statSync } from 'node:fs';
import { emptyRuns, vignettePlacement, VIGNETTE_FALLBACK_CELLS, VIGNETTE_ROW_FRACTION, loadMonthArt } from '../monthArt';

const read = (p: string) => readFileSync(new URL(p, import.meta.url), 'utf8');

/** Smart Calendar slots: leading blanks + the days, no trailing
 *  cells rendered at all. Planner: whole weeks, adjacent muted. */
const smartSlots = (leading: number, days: number) =>
  [...Array(leading).fill(false), ...Array(days).fill(true)];
const plannerSlots = (leading: number, days: number) => {
  const s = smartSlots(leading, days);
  while (s.length % 7) s.push(false);
  return s;
};

describe('twelve creative months (v7.7.85)', () => {
  it('placement is safe for EVERY month layout: 28-31 days, every starting weekday, both calendars', () => {
    let layouts = 0;
    for (const days of [28, 29, 30, 31]) {
      for (let leading = 0; leading < 7; leading++) {
        for (const slots of [smartSlots(leading, days), plannerSlots(leading, days)]) {
          layouts += 1;
          const runs = emptyRuns(slots);
          expect(runs.rows).toBe(Math.ceil((leading + days) / 7));
          expect(runs.leading).toBe(leading);
          expect(runs.trailing).toBe(runs.rows * 7 - leading - days);
          const p = vignettePlacement(runs);
          // Whole and unclipped (parent render review): whenever
          // an empty run exists the box is EXACTLY that run, so
          // no real day can paint over any part of the group.
          expect(p.rows).toBe(runs.rows);
          expect(p.cells).toBeLessThanOrEqual(7);
          if (runs.leading === 0 && runs.trailing === 0) {
            expect(p).toEqual({ side: 'trailing', cells: VIGNETTE_FALLBACK_CELLS, rows: runs.rows, behindCells: true });
          } else {
            expect(p.behindCells).toBe(false);
            expect(p.cells).toBe(p.side === 'leading' ? runs.leading : runs.trailing);
            expect(p.cells).toBeGreaterThan(0);
            // Six rows: always the top blanks, never a sixth row
            // hiding under the pinned bottom bar.
            if (runs.rows >= 6) { expect(p.side).toBe('leading'); expect(runs.leading).toBeGreaterThanOrEqual(5); }
            // Otherwise the larger run, a tie to the top.
            else if (runs.leading >= runs.trailing) expect(p.side).toBe('leading');
            else expect(p.side).toBe('trailing');
            // Every real month gives the group at least two cells.
            expect(p.cells).toBeGreaterThanOrEqual(2);
          }
        }
      }
    }
    // The box fits inside its row with breathing room.
    expect(VIGNETTE_ROW_FRACTION).toBeLessThan(1);
    expect(VIGNETTE_ROW_FRACTION).toBeGreaterThan(0.75);
    expect(layouts).toBe(56);
  });

  it('the hard cases by name: no empty cell, one empty cell, six rows, a week row', () => {
    // February 2026: 28 days from Sunday, four rows, NO empty cell.
    const feb = vignettePlacement(emptyRuns(smartSlots(0, 28)));
    expect(feb).toEqual({ side: 'trailing', cells: 3.4, rows: 4, behindCells: true });
    // 31 days from Thursday: trailing 0, leading 4 -> leading.
    expect(vignettePlacement(emptyRuns(smartSlots(4, 31))).side).toBe('leading');
    // 31 days from Saturday: six rows -> the TOP blanks (the
    // sixth row hides under the pinned bottom bar).
    const six = emptyRuns(smartSlots(6, 31));
    expect(six.rows).toBe(6);
    expect(vignettePlacement(six)).toEqual({ side: 'leading', cells: 6, rows: 6, behindCells: false });
    // January / October 2027 shape: 31 from Friday, six rows,
    // five leading blanks beat six trailing ones.
    expect(vignettePlacement(emptyRuns(smartSlots(5, 31))))
      .toEqual({ side: 'leading', cells: 5, rows: 6, behindCells: false });
    // May 2027 shape: 31 from Saturday is above; a larger
    // trailing run in five rows still wins (February 2027).
    expect(vignettePlacement(emptyRuns(smartSlots(1, 28))))
      .toEqual({ side: 'trailing', cells: 6, rows: 5, behindCells: false });
    // A full week row (week view): behind the veiled cells.
    expect(vignettePlacement(emptyRuns(Array(7).fill(true))))
      .toEqual({ side: 'trailing', cells: 3.4, rows: 1, behindCells: true });
    // December 2026: two blanks each end. The first cut stretched
    // the group 3.4 cells over the bottom two and the opaque
    // money cells of the 30th/31st ate the cat — owl heads only.
    // Now the tie goes to the top and the box is exactly the two
    // blank cells: a smaller COMPLETE group, never decapitated.
    expect(vignettePlacement(emptyRuns(smartSlots(2, 31))))
      .toEqual({ side: 'leading', cells: 2, rows: 5, behindCells: false });
    expect(vignettePlacement(emptyRuns(plannerSlots(2, 31))))
      .toEqual({ side: 'leading', cells: 2, rows: 5, behindCells: false });
  });

  it('one lazy chunk per month, every month under 100 KB of pictures, none in the boot path', async () => {
    const loader = read('../monthArt.ts');
    for (let m = 1; m <= 12; m++) {
      expect(loader).toContain(`import('../data/monthArt/m${String(m).padStart(2, '0')}')`);
    }
    // No static import of the art anywhere in the boot path.
    for (const f of ['../monthArt.ts', '../../components/MonthThemeCell.tsx',
      '../../components/SmartCalendarCard.tsx', '../../components/PlannerCalendarView.tsx']) {
      expect(read(f), f).not.toMatch(/from '\.\.?\/(?:\.\.\/)?data\/monthArt/);
      expect(read(f), f).not.toContain('data:image/webp;base64,');
    }
    let total = 0;
    const seen = new Set<string>();
    for (let m = 1; m <= 12; m++) {
      const art = await loadMonthArt(m);
      expect(art, `month ${m}`).not.toBeNull();
      const bytes = (u: string) => Math.floor((u.split(',')[1].length * 3) / 4);
      expect(art!.shading.startsWith('data:image/webp;base64,')).toBe(true);
      expect(art!.vignette.startsWith('data:image/webp;base64,')).toBe(true);
      const sum = bytes(art!.shading) + bytes(art!.vignette);
      expect(sum, `month ${m} bytes`).toBeLessThan(102_400);
      expect(bytes(art!.shading)).toBeGreaterThan(10_000);
      total += sum;
      seen.add(art!.shading.slice(0, 200));
      seen.add(art!.vignette.slice(0, 200));
      const file = new URL(`../../data/monthArt/m${String(m).padStart(2, '0')}.ts`, import.meta.url);
      expect(statSync(file).size).toBeLessThan(145_000);
    }
    expect(seen.size).toBe(24); // twelve different scenes, twelve groups
    expect(total).toBeLessThan(1_050_000);
  });

  it('static images behind the grid, weekday band included, week row never squashed', () => {
    const c = read('../../components/MonthThemeCell.tsx');
    expect(c).toContain('data-month-shading={theme.key}');
    expect(c).toContain('data-month-vignette={theme.key}');
    expect(c).toContain("rows <= 1 ? 'object-cover object-center' : 'object-fill'");
    expect(c).toContain('items-center justify-center');
    expect(c).toContain('VIGNETTE_ROW_FRACTION * 100');
    expect(c).toContain('max-h-full max-w-full object-contain');
    expect(c).toContain('pointer-events-none');
    expect(c).toContain('draggable={false}');
    // The old single mascot + accessory are gone, mascots elsewhere
    // in the app are not this change's business.
    expect(c).not.toContain('/mascots/');
    const smart = read('../../components/SmartCalendarCard.tsx');
    const planner = read('../../components/PlannerCalendarView.tsx');
    // Backdrop inside the calendar box, before the weekday band.
    expect(smart.indexOf('<MonthThemeBackdrop')).toBeLessThan(smart.indexOf('data-calendar-weekdays'));
    expect(planner.indexOf('<MonthThemeBackdrop')).toBeLessThan(planner.indexOf('data-planner-calendar-weekdays'));
    expect(smart).toContain('emptyRuns(visibleSlots.map((slot) => !!slot.dayNum))');
    expect(planner).toContain('emptyRuns(grid.map((slot) => slot.inMonth))');
  });

  it('holidays and every original marker path untouched', () => {
    const smart = read('../../components/SmartCalendarCard.tsx');
    for (const kept of [
      'const holiday = overlays.holidays ? holidayOn(slot.dateStr) : null;',
      'const dayInfo = myanmarDayInfoForIso(slot.dateStr);',
      'const marketTown = overlays.market ? marketTownFor(slot.dateStr) : null;',
      'const isToday = slot.dateStr === todayStr;',
      'const isSelected = selectedDayStr === slot.dateStr;',
      'getSmartDayCellTone(metrics?.net ?? 0, !!metrics)',
      'h-[3px] bg-rose-600',
      '<ChristmasCellAccent dateStr={slot.dateStr} />',
    ]) expect(smart, kept).toContain(kept);
    const planner = read('../../components/PlannerCalendarView.tsx');
    for (const kept of [
      'const holiday = holidayOn(slot.dateStr);',
      'const isToday = slot.dateStr === todayStr;',
      'plannerCellPlans(plans, 3)',
      'data-planner-calendar-sabbath',
    ]) expect(planner, kept).toContain(kept);
    // Service worker: version stamp only, no new precache rules,
    // and every chunk (art included) is precached by the manifest.
    const sw = read('../../../public/sw.js');
    expect(sw).toContain("const APP_VERSION = 'v7.7.85';");
    expect(sw).toContain('/asset-manifest.json');
    expect(sw).not.toContain('monthArt');
  });

  it('backslash paths read the same files (Windows)', () => {
    const p = '..\\monthArt.ts'.replace(/\\/g, '/');
    expect(read(p)).toContain('vignettePlacement');
    const q = '..\\..\\data\\monthArt\\m12.ts'.replace(/\\/g, '/');
    expect(read(q)).toContain('December Christmas');
  });

  it('version 7.7.85 / 494, bullets, no admin or server', () => {
    const v = JSON.parse(read('../../../public/version.json'));
    expect(v.version).toBe('v7.7.85');
    expect(v.buildNumber).toBe(494);
    expect(v.releasedAt).toBe('2026-12-20T03:00:00.000Z');
    expect(v.changesMy).toHaveLength(3);
    expect(v.changesEn).toHaveLength(3);
    expect(JSON.stringify(v).toLowerCase()).not.toContain('admin');
    expect(JSON.stringify(v).toLowerCase()).not.toContain('server');
  });
});
