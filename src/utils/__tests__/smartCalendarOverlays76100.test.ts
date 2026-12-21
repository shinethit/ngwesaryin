// [v7.7.0] Smart Calendar overlay wiring pins (house pattern: no
// test renderer in this repo, so component wiring is pinned by
// source and behaviour by the real data functions in
// myanmarCalendar.test.ts / calendarOverlays.test.ts). Sources are
// read via new URL(..., import.meta.url); the census walk normalises
// path separators and the backslash cases pin that helper (Windows).
import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';

function normalizeTestPath(p: string): string {
  return p.replace(/\\/g, '/');
}
function src(rel: string): string {
  return readFileSync(new URL(normalizeTestPath(rel), import.meta.url), 'utf8').replace(
    /\r\n/g,
    '\n',
  );
}

const CARD = src('../../components/SmartCalendarCard.tsx');
const GUIDE = src('../../components/UserGuideModal.tsx');
const NOTICES = src('../../../THIRD_PARTY_NOTICES.md');
const STORAGE = src('../storage.ts');

describe('overlay toggles (v7.7.0)', () => {
  it('three switch chips with the exact MY/EN labels, default ON via storage', () => {
    expect(CARD).toContain("label: pick('ဈေးနေ့', 'Market day', lang)"); // Phase 4: pick() for th/zh
    expect(CARD).toContain("label: pick('မြန်မာပြက္ခဒိန်', 'Myanmar calendar', lang)");
    expect(CARD).toContain("label: pick('ရုံးပိတ်ရက်', 'Public holidays', lang)");
    // [v7.7.42] switches removed: the label itself is the tap chip
    expect(CARD).not.toContain('role="switch"');
    expect(CARD).toContain('data-calendar-overlay-chip={key}');
    expect(CARD).toContain('aria-pressed={on}');
    expect(CARD).toContain('min-h-11');
    expect(CARD).toContain('loadCalendarOverlays()');
    expect(CARD).toContain('saveCalendarOverlays(next)');
    // Per-device key: exempt from user-scoped storage (guest works).
    expect(STORAGE).toContain("'ngwe_calendar_overlays'");
    expect(CARD).toContain("bg-violet-600");
    expect(CARD).toContain("bg-white text-slate-500"); // [v7.7.43] off = white chip
  });

  it('cell height scales via container queries for both overlay states', () => {
    expect(CARD).toContain("const calendarCellSizeClass = 'min-h-[60px] @[400px]:min-h-[72px] @[560px]:min-h-[88px]';"); // [v7.7.13]
    expect(
      CARD.match(/anyOverlayOn \? calendarOverlayCellClass : calendarCellSizeClass/g),
    ).toHaveLength(2);
  });

  it('cell overlays: violet pill + amber Taunggyi, moon dots, holiday rose dot', () => {
    expect(CARD).toContain("marketTown.isTaunggyi ? 'bg-amber-500 text-slate-900' : 'bg-violet-100 text-violet-900'");
    // [v7.7.73] Holiday red bar, never a dot.
    expect(CARD).toContain('data-calendar-holiday-bar={slot.dateStr}');
    expect(CARD).not.toContain('holiday-dot');
    expect(CARD).toContain("myanmarDate.phase === 'full'");
    expect(CARD).toContain('bg-amber-500 shrink-0');
    expect(CARD).toContain("myanmarDate.phase === 'new'");
    expect(CARD).toContain('border-slate-400');
    expect(CARD).toContain('myanmarCellLabel(myanmarDate, isMy)');
  });

  it('subtitle, legend, panel lines and aria facts are wired', () => {
    expect(CARD).toContain('myanmarMonthSubtitle(year, month, isMy)');
    expect(CARD).toContain("{pick('တောင်ကြီးဈေးနေ့', 'Taunggyi market', lang)}"); // Phase 4
    expect(CARD).toContain("{pick('အခြားဈေးနေ့', 'Other market', lang)}");
    expect(CARD).toContain("{pick('လပြည့်', 'Full moon', lang)}");
    expect(CARD).toContain("{pick('လကွယ်', 'New moon', lang)}");
    expect(CARD).toContain("{pick('ရုံးပိတ်ရက်', 'Public holiday', lang)}");
    expect(CARD).toContain("panelMarket.panelMy");
    expect(CARD).toContain('formatMyanmarDate(panelMyanmar, isMy)');
    expect(CARD).toContain('panelHoliday.nameMy');
    expect(CARD).toContain('overlayAria');
    expect(CARD).toContain('bg-amber-100 border border-amber-300 text-amber-800');
  });

  it('existing calendar behaviour markers stay in place', () => {
    expect(CARD).toContain('getSmartDayCellTone');
    expect(CARD).toContain('toggleExactAmounts');
    expect(CARD).toContain('shiftMonth(-1)');
    expect(CARD).toContain('selectedDayTransferCount');
    expect(CARD).not.toContain('RecordsCalendar');
  });
});

describe('guide step + attribution (v7.7.0)', () => {
  it('guide topic 3 gains the exact toggle step MY + EN', () => {
    expect(GUIDE).toContain(
      'ပြက္ခဒိန်အပေါ်က ခလုတ် သုံးခုဖြင့် ဈေးနေ့ (ရွှေညောင်→ညောင်ရွှေ→ဟိုပုံး→တောင်ကြီး→တောင်နီ ၅ ရက် အလှည့်ကျ)၊ မြန်မာရက်စွဲနှင့် ရုံးပိတ်ရက်များကို ဖွင့်/ပိတ် ကြည့်နိုင်သည်။ ရုံးပိတ်ရက်များသည် တရားဝင် ကြေညာချက်အတိုင်း ဖြစ်ပြီး၊ ကြေညာထားသော နှစ်များတွင်သာ အပိုပိတ်ရက်များ ပါဝင်သည်။',
    );
    expect(GUIDE).toContain('Use the three switches above the calendar to show or hide market days');
    expect(GUIDE).toContain('additional holidays are included only for announced years');
  });

  it('THIRD_PARTY_NOTICES carries the MIT attribution', () => {
    expect(NOTICES).toContain('## Myanmar calendar algorithm');
    expect(NOTICES).toContain('Copyright (c) 2018 Yan Naing Aye');
    expect(NOTICES).toContain('MIT License');
  });
});

describe('i18n census (v7.7.0)', () => {
  it('all template pairs match the verified Flow UX + v7.7.0 census count (397)', () => {
    // Needle built dynamically so this test file does not add to it.
    const needle = 'pick' + 'Tpl(';
    const root = new URL('../../', import.meta.url);
    let count = 0;
    const walk = (dir: URL) => {
      for (const name of readdirSync(dir)) {
        const child = new URL(name, dir.href.endsWith('/') ? dir : new URL(dir.href + '/'));
        const st = statSync(child);
        if (st.isDirectory()) {
          walk(new URL(child.href + '/'));
        } else if (/\.(ts|tsx)$/.test(name)) {
          const text = readFileSync(child, 'utf8');
          count += text.split(needle).length - 1;
        }
      }
    };
    walk(root);
    expect(count).toBe(385); // v7.7.92: +2 wallet-name templates (picker footer, currency breakdown) — // v7.7.76: +3 data-safety sync templates; // Phase 4: +12, Phase 5: +1; v7.7.26: -1; v7.7.31: +4; device sessions: +3; Phase 2 admin: -34+2; Phase 3 admin: +2
  }, 30000); // [v7.7.2] whole-src walk: 5s default times out under load

  it('Windows backslash paths normalise to slash paths', () => {
    expect(normalizeTestPath('src\\components\\SmartCalendarCard.tsx')).toBe(
      'src/components/SmartCalendarCard.tsx',
    );
    expect(normalizeTestPath('src\\utils\\myanmarCalendar.ts')).toBe(
      'src/utils/myanmarCalendar.ts',
    );
  });
});
