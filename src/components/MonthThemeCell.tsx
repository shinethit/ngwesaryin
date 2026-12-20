// [v7.7.85] The twelve creative months (user order 2026-12-20,
// the approved demo): the plain colour gradient and the single
// corner mascot are replaced by real background SHADING art — a
// different watercolour scene for every month behind the whole
// calendar box (weekday band included) — plus the month's
// luck-creature GROUP vignette sitting behind the grid inside
// the month's own empty cells (see utils/monthArt). Everything
// the user asked to keep stays exactly original: holidays and
// their red bar, the Sabbath dot, yat-yaza, the naga arrow, the
// market pill, Myanmar dates, money amounts and tints, planner
// entries, today, the chosen day, cell sizes and rows. The art is
// static DOM images (no canvas, no scroll measurement — the iOS
// jitter lesson), pointer-events none, aria-hidden, one lazy
// chunk per month. Ordinary cells still carry no art of their
// own and a real special day still gets only its small mark.
//
// [v7.7.82] Calendar month theme, whole-calendar edition (user
// order 2026-12-20: a motif in every cell was clutter). The theme
// is now ONE very pale month-tinted background behind the whole
// grid, exactly ONE seasonal mascot in the bottom-right corner
// (our own lucky cat / pyit-taing-htaung doll / owl family, with
// the month's one accessory beside it — a rain
// cloud, a lantern, a balloon, padauk), completely clean ordinary
// cells, and only a SMALL mark on a real special day (Valentine's
// Day, the Thingyan core days, Myanmar New Year, the Thadingyut
// and Tazaungmone full moons from the app's own holiday data, New
// Year's Day; Christmas Day keeps its own small cat mark in
// ChristmasCellAccent). The theme follows the displayed month
// automatically: navigating months changes background and mascot,
// the current month needs no picker.
//
// The backdrop sits behind the grid (the cells are translucent,
// see index.css .month-cal-*), so the mascot reads as a soft
// corner picture under the cells and can never cover a number, a
// chip or a tap; everything here is absolutely positioned and
// pointer-events none. Cell size, rows, the date number, ဥပုသ်
// dot, holiday red bar, planner violet, naga arrow and market
// pill all stay where they were. All artwork is our own mascots
// and original rounded SVG — no copied assets, no emoji.
import React from 'react';
import {
  monthFallbackCss,
  monthThemeForDate,
  specialDayFor,
  type MonthTheme,
  type SpecialDayKind,
} from '../utils/monthThemes';
import {
  loadMonthArt,
  monthArtCached,
  type MonthArt,
} from '../utils/monthArt';

const Drop: React.FC<{ x: number; y: number; s?: number; c: string; o?: number }> = ({ x, y, s = 1, c, o = 0.9 }) => (
  <path
    d={`M${x} ${y} C${x + 2.2 * s} ${y + 3.4 * s} ${x + 2.6 * s} ${y + 5 * s} ${x + 1.2 * s} ${y + 6.4 * s} C${x + 0.2 * s} ${y + 7.4 * s} ${x - 1.6 * s} ${y + 7 * s} ${x - 2 * s} ${y + 5.4 * s} C${x - 2.4 * s} ${y + 3.6 * s} ${x - 1.2 * s} ${y + 1.6 * s} ${x} ${y} Z`}
    fill={c}
    opacity={o}
  />
);

const Heart: React.FC<{ x: number; y: number; s?: number; c: string; o?: number }> = ({ x, y, s = 1, c, o = 1 }) => (
  <g opacity={o}>
    <path
      d={`M${x} ${y + 4.6 * s} C${x - 5.6 * s} ${y - 0.6 * s} ${x - 3.4 * s} ${y - 5.4 * s} ${x - 0.4 * s} ${y - 3.4 * s} C${x + 0.2 * s} ${y - 3 * s} ${x + 0.6 * s} ${y - 3 * s} ${x + 1.2 * s} ${y - 3.4 * s} C${x + 4.2 * s} ${y - 5.4 * s} ${x + 6.4 * s} ${y - 0.6 * s} ${x} ${y + 4.6 * s} Z`}
      fill={c}
    />
    <ellipse cx={x - 2.2 * s} cy={y - 2.2 * s} rx={1.3 * s} ry={0.8 * s} fill="#ffffff" opacity="0.65" transform={`rotate(-30 ${x - 2.2 * s} ${y - 2.2 * s})`} />
  </g>
);

const Padauk: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g>
    {[[0, 0], [-3.4, 1.6], [3.4, 1.4], [-1.8, 4.4], [2, 4.6], [0.4, -3]].map(([dx, dy], i) => (
      <circle key={i} cx={x + dx * s} cy={y + dy * s} r={(i === 0 ? 2.6 : 2.1) * s} fill={i % 2 ? '#facc15' : '#eab308'} />
    ))}
    <circle cx={x} cy={y + 0.6 * s} r={1.1 * s} fill="#fef08a" />
    <path d={`M${x + 3 * s} ${y + 5 * s} C${x + 7 * s} ${y + 3 * s} ${x + 8 * s} ${y + 6 * s} ${x + 8.4 * s} ${y + 8.4 * s} C${x + 5 * s} ${y + 8.6 * s} ${x + 3.4 * s} ${y + 7.4 * s} ${x + 3 * s} ${y + 5 * s} Z`} fill="#3f9a4d" />
  </g>
);

const Lantern: React.FC<{ x: number; y: number; s?: number; c: string }> = ({ x, y, s = 1, c }) => (
  <g>
    <path d={`M${x} ${y - 9 * s} L${x} ${y - 6 * s}`} stroke="#8a6a3b" strokeWidth={0.8 * s} strokeLinecap="round" />
    <ellipse cx={x} cy={y} rx={5.4 * s} ry={6.4 * s} fill={c} />
    <ellipse cx={x} cy={y} rx={2.6 * s} ry={6.4 * s} fill="#fde68a" opacity="0.85" />
    <ellipse cx={x} cy={y} rx={5.4 * s} ry={6.4 * s} fill="none" stroke="rgba(146,64,14,0.5)" strokeWidth={0.7 * s} />
    <rect x={x - 2.4 * s} y={y - 7.4 * s} width={4.8 * s} height={1.8 * s} rx={0.9 * s} fill="#92400e" />
    <path d={`M${x} ${y + 6.4 * s} L${x} ${y + 9.4 * s}`} stroke="#dc2626" strokeWidth={1.1 * s} strokeLinecap="round" />
    <circle cx={x} cy={y + 1 * s} r={1.5 * s} fill="#fff7d6" />
  </g>
);

const Balloon: React.FC<{ x: number; y: number; s?: number; t: MonthTheme }> = ({ x, y, s = 1, t }) => (
  <g>
    <path d={`M${x} ${y - 9 * s} C${x + 6.4 * s} ${y - 9 * s} ${x + 8 * s} ${y - 2 * s} ${x + 5 * s} ${y + 3.4 * s} C${x + 3.4 * s} ${y + 6 * s} ${x + 2 * s} ${y + 7 * s} ${x + 1.8 * s} ${y + 8.4 * s} L${x - 1.8 * s} ${y + 8.4 * s} C${x - 2 * s} ${y + 7 * s} ${x - 3.4 * s} ${y + 6 * s} ${x - 5 * s} ${y + 3.4 * s} C${x - 8 * s} ${y - 2 * s} ${x - 6.4 * s} ${y - 9 * s} ${x} ${y - 9 * s} Z`} fill={t.accent} />
    <path d={`M${x} ${y - 9 * s} C${x + 2.6 * s} ${y - 6 * s} ${x + 2.6 * s} ${y + 3 * s} ${x + 1.2 * s} ${y + 8.4 * s} L${x - 1.2 * s} ${y + 8.4 * s} C${x - 2.6 * s} ${y + 3 * s} ${x - 2.6 * s} ${y - 6 * s} ${x} ${y - 9 * s} Z`} fill={t.accent2} />
    <circle cx={x} cy={y + 9.6 * s} r={1.4 * s} fill="#fde68a" />
    <circle cx={x - 4.6 * s} cy={y + 6.4 * s} r={0.9 * s} fill="#fbbf24" />
    <circle cx={x + 4.6 * s} cy={y + 6.4 * s} r={0.9 * s} fill="#fbbf24" />
  </g>
);

/** One small mark for a real special day — a single icon in a soft
 *  badge, never art covering the cell (Christmas has its own). */
const SpecialMark: React.FC<{ kind: SpecialDayKind; t: MonthTheme }> = ({ kind, t }) => {
  switch (kind) {
    case 'valentine':
      return <Heart x={12} y={12.5} s={1.35} c="#e11d63" />;
    case 'thingyan':
      return (
        <g>
          <Drop x={7.5} y={3.5} c="#0284c7" />
          <Padauk x={15.5} y={13.5} s={0.95} />
        </g>
      );
    case 'myanmar-new-year':
      return (
        <g>
          <g stroke="#f59e0b" strokeWidth="1.6" strokeLinecap="round">
            {[0, 60, 120, 180, 240, 300].map((a) => (
              <path key={a} d="M9 2.6 L9 5" transform={`rotate(${a} 9 9)`} />
            ))}
          </g>
          <circle cx="9" cy="9" r="3.6" fill="#f59e0b" />
          <Padauk x={16.5} y={15.5} s={0.8} />
        </g>
      );
    case 'thadingyut':
      return <Lantern x={12} y={12.5} s={1.05} c="#f59e0b" />;
    case 'tazaungdaing':
      return <Balloon x={12} y={11.5} s={1.1} t={t} />;
    default:
      // New Year's Day: one small firework.
      return (
        <g strokeLinecap="round" fill="none">
          <g stroke="#e11d63" strokeWidth="1.7">
            {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
              <path key={a} d="M12 7.5 L12 3" transform={`rotate(${a} 12 12)`} />
            ))}
          </g>
          <circle cx="12" cy="12" r="2.1" fill="#f59e0b" stroke="none" />
          <g fill="#2563eb" stroke="none">
            <circle cx="4.5" cy="19.5" r="1.2" /><circle cx="19.5" cy="19.5" r="1.2" />
          </g>
        </g>
      );
  }
};

/** One month's art, loaded lazily and cached across both
 *  calendars. Until the chunk arrives (or if it ever fails) the
 *  pale seasonal fallback ground shows — the calendar itself
 *  never waits for a picture. */
function useMonthArt(month: number): MonthArt | null {
  const [art, setArt] = React.useState<MonthArt | null>(() => monthArtCached(month));
  React.useEffect(() => {
    const hit = monthArtCached(month);
    setArt(hit);
    if (hit) return;
    let alive = true;
    void loadMonthArt(month).then((loaded) => {
      if (alive && loaded) setArt(loaded);
    });
    return () => {
      alive = false;
    };
  }, [month]);
  return art;
}

/** [v7.7.86] The month's watercolour shading behind the WHOLE
 *  calendar card — heading, month selector, toggle chips, weekday
 *  band, grid and legend — exactly as the approved demo3 card
 *  (user 2026-12-20: the v7.7.85 live pictures did not match the
 *  demo). The demo card is almost the picture's own shape
 *  (370x~460 vs 720x960), but the real card is far taller because
 *  every cell keeps its market pill, Myanmar date, money and
 *  markers, so neither demo stretch (object-fill pulled Santa and
 *  the children ~1.7x taller) nor object-cover (it would crop
 *  ~40% of the sides, reindeer included) can be right. This is a
 *  three-slice ground instead: the top of the scene at its natural
 *  shape behind the heading, the bottom at its natural shape
 *  behind the last rows and legend, and only the pale middle of
 *  the picture stretched between them. No figure is distorted or
 *  cropped away, in any row count, week view included, and the
 *  slices are static DOM (no canvas, no scroll measurement). */
export const MonthThemeBackdrop: React.FC<{ theme: MonthTheme }> = ({ theme }) => {
  const art = useMonthArt(theme.month);
  return (
    <span
      data-month-backdrop={theme.key}
      aria-hidden
      className="pointer-events-none absolute inset-0 flex flex-col overflow-hidden"
      style={{ background: monthFallbackCss(theme) }}
    >
      {art && (
        <>
          <span className="relative block w-full min-h-0 shrink" style={{ aspectRatio: '720 / 340' }}>
            <img
              data-month-shading={theme.key}
              src={art.shading}
              alt=""
              draggable={false}
              className="month-cal-shading absolute inset-0 h-full w-full object-cover object-top"
            />
          </span>
          {/* Only the pale middle (340..620 of 960) ever stretches:
              background height 960/280, centred on that slice.
              [v7.7.86 refinement] The natural slices grow from
              280 to 340 so the heading figures reach the weekday
              band and first row and the bottom figures reach the
              last row, instead of hiding behind the chips and
              legend alone; no control moves. */}
          <span
            data-month-shading-middle={theme.key}
            className="month-cal-shading block w-full min-h-0 flex-1"
            style={{
              backgroundImage: `url(${art.shading})`,
              backgroundSize: '100% 342.857%',
              backgroundPosition: '50% 50%',
              backgroundRepeat: 'no-repeat',
            }}
          />
          <span className="relative block w-full min-h-0 shrink" style={{ aspectRatio: '720 / 340' }}>
            <img
              data-month-shading-bottom={theme.key}
              src={art.shading}
              alt=""
              draggable={false}
              className="month-cal-shading absolute inset-0 h-full w-full object-cover object-bottom"
            />
          </span>
        </>
      )}
    </span>
  );
};

/** [v7.7.86] The luck-creature group exactly as demo3 presents it:
 *  LARGE, in FRONT, bottom-right of the card, the same generous
 *  size every month (demo: 158px wide on a 370px card). v7.7.85
 *  hid it behind the grid inside the month's empty cells, so
 *  December 2026 showed an 89x34px stamp and other months moved
 *  it to the top or softened it under the veil — the user was
 *  right that it was not the demo picture. It now stands in the
 *  card's own bottom row beside the legend (the demo's bottom
 *  padding, shared with the legend so almost no height is added),
 *  so it covers no date number, amount, market pill, plan or
 *  legend word in ANY month — December 2026 and a February with
 *  no empty cell included — and pointer-events none keeps every
 *  tap exactly as before. The box is reserved before the lazy
 *  chunk lands, so the card never jumps. */
export const MonthThemeVignette: React.FC<{ theme: MonthTheme; wide?: boolean }> = ({ theme, wide }) => {
  const art = useMonthArt(theme.month);
  return (
    <span
      data-month-vignette={theme.key}
      aria-hidden
      className={`pointer-events-none relative z-[2] flex min-h-[62px] w-[176px] shrink-0 items-end justify-end self-end ${wide ? 'max-w-[50%]' : 'max-w-[45%]'}`}
    >
      {art && (
        <img
          src={art.vignette}
          alt=""
          draggable={false}
          className="month-cal-vignette max-h-[88px] w-auto max-w-full object-contain"
          style={{ filter: 'drop-shadow(0 2px 3px rgba(60,40,10,0.18))' }}
        />
      )}
    </span>
  );
};

/** Ordinary days render NOTHING (completely clean cells); a real
 *  special day gets one small badge mark, clear of the date
 *  number row. Christmas Day is ChristmasCellAccent's own mark. */
export const MonthThemeCell: React.FC<{
  dateStr: string;
  variant: 'smart' | 'planner';
}> = ({ dateStr, variant }) => {
  const special = specialDayFor(dateStr);
  if (!special || special === 'christmas') return null;
  const theme = monthThemeForDate(dateStr);
  return (
    <span
      data-month-special={special}
      data-month-theme-date={dateStr}
      aria-hidden
      className={`pointer-events-none absolute z-[1] flex h-[21px] w-[21px] items-center justify-center rounded-full bg-white/90 shadow-sm ring-1 ring-slate-900/10 sm:h-[24px] sm:w-[24px] ${
        variant === 'smart' ? 'right-[2px] top-[43px]' : 'bottom-[2px] right-[2px]'
      }`}
    >
      <svg viewBox="0 0 24 24" role="presentation" className="h-[17px] w-[17px] sm:h-[20px] sm:w-[20px]">
        <SpecialMark kind={special} t={theme} />
      </svg>
    </span>
  );
};
