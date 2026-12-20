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
  vignettePlacement,
  VIGNETTE_ROW_FRACTION,
  type EmptyRuns,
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

/** The month's watercolour shading behind the WHOLE calendar box,
 *  weekday band included (the parent box is `relative`; the band
 *  and the translucent grid render after it). Stretched to the
 *  box exactly as the approved demo, never cropped, so the scene
 *  at the edges always survives; a single week row is too short
 *  to stretch without squashing the scene flat, so that one case
 *  shows a centred band of it instead. */
export const MonthThemeBackdrop: React.FC<{ theme: MonthTheme; rows: number }> = ({ theme, rows }) => {
  const art = useMonthArt(theme.month);
  return (
    <span
      data-month-backdrop={theme.key}
      aria-hidden
      className="pointer-events-none absolute inset-0 overflow-hidden"
      style={{ background: monthFallbackCss(theme) }}
    >
      {art && (
        <img
          data-month-shading={theme.key}
          src={art.shading}
          alt=""
          draggable={false}
          className={`month-cal-shading absolute inset-0 h-full w-full ${rows <= 1 ? 'object-cover object-center' : 'object-fill'}`}
        />
      )}
    </span>
  );
};

/** The luck-creature group for this month, BEHIND the grid and
 *  ENTIRELY inside the month's own empty run (utils/monthArt
 *  vignettePlacement: the box is exactly that run, six-row
 *  months at the top, a tie at the top) — so the whole group
 *  always shows complete, no real day can paint over it, and it
 *  can cover no date number, amount, pill, plan bar or tap, in
 *  any month, year or row count. The box is 84% of one nominal
 *  row, centred in that row, and the picture is contained
 *  inside it, so it is never clipped by the calendar box or
 *  spilled into the next row when a busy row grows taller.
 *  Blank Smart cells are transparent, so the group paints crisp
 *  there; the Planner's muted adjacent days veil it softly and
 *  their numbers and plans stay on top. */
export const MonthThemeVignette: React.FC<{ theme: MonthTheme; runs: EmptyRuns }> = ({ theme, runs }) => {
  const art = useMonthArt(theme.month);
  const place = vignettePlacement(runs);
  if (!art) return null;
  return (
    <span
      data-month-vignette={theme.key}
      data-month-vignette-side={place.side}
      data-month-vignette-cells={place.cells}
      aria-hidden
      className="pointer-events-none absolute flex items-center justify-center overflow-hidden px-[3px]"
      style={{
        width: `${(place.cells / 7) * 100}%`,
        height: `${(VIGNETTE_ROW_FRACTION * 100) / place.rows}%`,
        ...(place.side === 'trailing'
          ? { right: 0, bottom: `${((1 - VIGNETTE_ROW_FRACTION) * 50) / place.rows}%` }
          : { left: 0, top: `${((1 - VIGNETTE_ROW_FRACTION) * 50) / place.rows}%` }),
      }}
    >
      <img
        src={art.vignette}
        alt=""
        draggable={false}
        className="month-cal-vignette max-h-full max-w-full object-contain"
        style={{ filter: 'drop-shadow(0 2px 3px rgba(60,40,10,0.18))' }}
      />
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
