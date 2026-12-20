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
  monthBackdropCss,
  monthThemeForDate,
  specialDayFor,
  type MonthTheme,
  type SpecialDayKind,
} from '../utils/monthThemes';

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

const Leaf: React.FC<{ x: number; y: number; s?: number; c: string; r?: number }> = ({ x, y, s = 1, c, r = 0 }) => (
  <g transform={`rotate(${r} ${x} ${y})`}>
    <path d={`M${x} ${y - 7 * s} C${x + 5.4 * s} ${y - 3 * s} ${x + 5 * s} ${y + 3.4 * s} ${x} ${y + 7 * s} C${x - 5 * s} ${y + 3.4 * s} ${x - 5.4 * s} ${y - 3 * s} ${x} ${y - 7 * s} Z`} fill={c} />
    <path d={`M${x} ${y - 5.6 * s} L${x} ${y + 8.4 * s}`} stroke="rgba(90,50,10,0.45)" strokeWidth={0.9 * s} strokeLinecap="round" />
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

/** The month's one seasonal accessory, drawn once beside the
 *  corner mascot — never repeated in cells. `day` is a fixed
 *  variant pick (December's is the tree). */
const Motif: React.FC<{ t: MonthTheme; day: number }> = ({ t, day }) => {
  switch (t.motif) {
    case 'snowflake':
      return (
        <g stroke={t.accent} strokeWidth="1.3" strokeLinecap="round" opacity="0.85">
          {[0, 60, 120].map((a) => (
            <path key={a} d="M12 3.5 L12 20.5 M12 3.5 L9.2 6.6 M12 3.5 L14.8 6.6 M12 20.5 L9.2 17.4 M12 20.5 L14.8 17.4" transform={`rotate(${a + (day % 3) * 10} 12 12)`} fill="none" />
          ))}
          <circle cx="12" cy="12" r="1.6" fill={t.accent2} stroke="none" />
        </g>
      );
    case 'heart':
      return (
        <g>
          <Heart x={10} y={13} s={1.05} c={day % 2 ? t.accent : t.accent2} />
          <Heart x={18.5} y={7.5} s={0.55} c={t.accent2} o={0.8} />
        </g>
      );
    case 'sun':
      return (
        <g>
          <g stroke={t.accent2} strokeWidth="1.8" strokeLinecap="round">
            {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
              <path key={a} d="M12 2.6 L12 5.4" transform={`rotate(${a + (day % 4) * 8} 12 12)`} />
            ))}
          </g>
          <circle cx="12" cy="12" r="5.6" fill={t.accent3} />
          <circle cx="12" cy="12" r="4.4" fill={t.accent2} />
          <ellipse cx="10.2" cy="10.2" rx="1.7" ry="1.1" fill="#fff7d6" opacity="0.9" transform="rotate(-30 10.2 10.2)" />
        </g>
      );
    case 'thingyan':
      return (
        <g>
          <Drop x={6.5} y={4} c={t.accent2} />
          <Drop x={12.5} y={9} s={0.8} c={t.accent} o={0.8} />
          <Padauk x={16.5} y={15} s={0.85} />
        </g>
      );
    case 'mango':
      return (
        <g>
          <path d="M13.5 5.5 C17.5 2.5 21 3.5 22 4.5 C20.5 8 17 9 13.8 8 C12.8 7 12.7 6.2 13.5 5.5 Z" fill={t.accent3} />
          <path d="M12 5 C16.6 5 19.4 9 18.6 13.6 C17.8 18.6 14 21.6 10.2 21 C6.2 20.4 4.2 16.6 5.2 12.4 C6.2 8.2 8.6 5 12 5 Z" fill={t.accent2} />
          <path d="M12 5 C16.6 5 19.4 9 18.6 13.6 C18.2 16 16.8 18 14.8 19.4 C17.4 14.6 16 8.6 12 5 Z" fill={t.accent} opacity="0.75" />
          <ellipse cx="9" cy="10.5" rx="2" ry="3.2" fill="#ffe3a3" opacity="0.85" transform="rotate(-18 9 10.5)" />
          <path d="M12 5.2 C12.2 3.8 13 2.8 14.2 2.4" stroke="#7c4a2d" strokeWidth="1.2" strokeLinecap="round" fill="none" />
        </g>
      );
    case 'rain-light':
      return (
        <g>
          <path d="M6 9.5 C4 9.5 2.8 8 3.4 6.4 C4 4.8 5.8 4.2 7.2 4.8 C8.2 2.8 11 1.8 13.2 2.8 C15.6 2 18.4 3.6 18.8 6 C20.6 6.4 21.4 8 20.6 9.2 C20 10.2 18.8 9.5 17.4 9.5 Z" fill={t.accent3} />
          <Drop x={8} y={12.5} s={0.9} c={t.accent} />
          <Drop x={15.5} y={14.5} s={0.75} c={t.accent2} o={0.85} />
        </g>
      );
    case 'rain-heavy':
      return (
        <g>
          <path d="M6 8.5 C3.8 8.5 2.4 6.8 3.2 5 C3.9 3.4 5.8 2.8 7.4 3.4 C8.6 1.4 11.6 0.6 13.8 1.8 C16.4 1 19.2 2.8 19.4 5.4 C21.2 5.8 22 7.4 21.2 8.6 C20.6 9.6 19.2 8.5 17.6 8.5 Z" fill={t.accent2} />
          <g stroke={t.accent} strokeWidth="1.7" strokeLinecap="round">
            <path d="M6.5 11.5 L5 16" /><path d="M11 12.5 L9.5 17.5" /><path d="M15.5 11.5 L14 16" /><path d="M19.5 12.5 L18.2 16.8" />
          </g>
          <ellipse cx="8" cy="20.6" rx="3.4" ry="1.1" fill="none" stroke={t.accent2} strokeWidth="1" />
          <ellipse cx="16.5" cy="21.4" rx="2.6" ry="0.9" fill="none" stroke={t.accent2} strokeWidth="1" />
        </g>
      );
    case 'rain-leaf':
      return (
        <g>
          <Drop x={6} y={5} s={0.9} c={t.accent2} />
          <Drop x={11} y={11} s={0.75} c={t.accent2} o={0.8} />
          <Leaf x={17} y={13} s={0.95} c={t.accent} r={24} />
        </g>
      );
    case 'leaf-drop':
      return (
        <g>
          <Leaf x={9.5} y={12} s={1.05} c={day % 2 ? t.accent2 : t.accent3} r={-22} />
          <Drop x={18} y={6} s={0.8} c={t.accent} o={0.85} />
        </g>
      );
    case 'lantern':
      return <Lantern x={12} y={12.5} s={1} c={day % 3 === 0 ? '#dc2626' : day % 3 === 1 ? '#f59e0b' : '#7c3aed'} />;
    case 'balloon':
      return <Balloon x={12} y={11.5} s={1.05} t={t} />;
    case 'christmas':
      if (day % 3 === 0) {
        return (
          <g>
            <path d="M12 3 L14.2 8.6 L20.2 9.2 L15.6 13 L17.2 18.8 L12 15.4 L6.8 18.8 L8.4 13 L3.8 9.2 L9.8 8.6 Z" fill={t.accent3} stroke="#ca8a04" strokeWidth="0.7" strokeLinejoin="round" />
            <circle cx="12" cy="11.6" r="1.7" fill="#fef08a" />
          </g>
        );
      }
      if (day % 3 === 1) {
        return (
          <g>
            <path d="M12 1.8 L12 5" stroke="#8a6a3b" strokeWidth="0.9" strokeLinecap="round" />
            <rect x="9.8" y="4.6" width="4.4" height="2.6" rx="1" fill="#ca8a04" />
            <circle cx="12" cy="13.6" r="7" fill={t.accent2} />
            <path d="M5.4 11.4 C8.6 13.4 15.4 13.4 18.6 11.4 C18.9 13 18.8 14.4 18.4 15.8 C15.2 17.6 8.8 17.6 5.6 15.8 C5.2 14.4 5.1 13 5.4 11.4 Z" fill="#facc15" opacity="0.9" />
            <ellipse cx="9.2" cy="9.8" rx="1.8" ry="1.1" fill="#ffffff" opacity="0.8" transform="rotate(-30 9.2 9.8)" />
          </g>
        );
      }
      return (
        <g>
          <path d="M12 2.5 C14.5 6 16.5 8.4 19 10.5 C16.8 11.4 15.2 11 14 10.2 C15.8 12.6 17.6 14.4 20 16 C16.8 17.6 14 17.2 12 15.8 C10 17.2 7.2 17.6 4 16 C6.4 14.4 8.2 12.6 10 10.2 C8.8 11 7.2 11.4 5 10.5 C7.5 8.4 9.5 6 12 2.5 Z" fill={t.accent} />
          <rect x="10.6" y="16.6" width="2.8" height="3.6" rx="0.8" fill="#7c4a2d" />
          <circle cx="10" cy="10.6" r="1.2" fill="#dc2626" />
          <circle cx="14.6" cy="13.6" r="1.2" fill="#facc15" />
          <circle cx="9" cy="14.8" r="1" fill="#38bdf8" />
        </g>
      );
  }
};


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

/** The one pale background + one corner mascot behind a whole
 *  calendar grid. The parent wrapper is `relative`; the grid
 *  itself renders after this, translucent, so this is truly
 *  behind every cell and word. */
export const MonthThemeBackdrop: React.FC<{ theme: MonthTheme }> = ({ theme }) => (
  <span
    data-month-backdrop={theme.key}
    aria-hidden
    className="pointer-events-none absolute inset-0 overflow-hidden"
  >
    <span
      data-month-backdrop-wash={theme.key}
      className="month-cal-wash absolute inset-0"
      style={{ background: monthBackdropCss(theme) }}
    />
    <span
      data-month-mascot={theme.mascot}
      data-month-mascot-theme={theme.key}
      className="month-cal-mascot absolute bottom-[2px] right-[2px] block h-[84px] w-[100px] sm:h-[110px] sm:w-[130px]"
    >
      <svg
        viewBox="0 0 24 24"
        role="presentation"
        data-month-accessory={theme.motif}
        className="absolute left-0 top-0 h-[38px] w-[38px] sm:h-[50px] sm:w-[50px]"
        style={{ filter: 'drop-shadow(0 1px 1.5px rgba(60,40,10,0.20))' }}
      >
        <Motif t={theme} day={2} />
      </svg>
      <img
        src={`/mascots/${theme.mascot}.png`}
        alt=""
        draggable={false}
        className="absolute bottom-0 right-0 h-[78px] w-[84px] object-contain object-bottom sm:h-[102px] sm:w-[108px]"
        style={{ filter: 'drop-shadow(0 2px 3px rgba(60,40,10,0.18))' }}
      />
    </span>
  </span>
);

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
