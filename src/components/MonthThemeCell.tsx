// [v7.7.80] Calendar month decoration (user order 2026-12-20):
// every month its own quiet theme — a translucent wash over the
// cell, one small original smooth-SVG motif tucked at the side,
// and a larger piece of art on the real special day (Valentine's
// Day, the Thingyan core days, the Thadingyut and Tazaungmone
// full moons from the app's own holiday data). Christmas Day
// keeps its cat and snowman exactly (ChristmasCellAccent paints
// over this wash; no second motif fights it).
//
// The layer sits at -z-10 inside the cell's own stacking
// context (the cells are `isolate`), so it paints over the cell
// background but UNDER every word and number. Everything here
// is absolutely positioned and pointer-events
// none: cell size, rows, the date number, ဥပုသ် dot, holiday red
// bar, planner violet, naga arrow and market pill all stay where
// they were, and nothing can block a tap. All artwork is original
// rounded SVG — no copied assets, no emoji, no blocky pixels.
import React from 'react';
import {
  monthThemeForDate,
  monthWashCss,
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

/** One small motif per cell; the day number varies it gently. */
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

/** The larger art for a real special day (never Christmas: the
 *  cat and snowman already live there). */
const SpecialArt: React.FC<{ kind: SpecialDayKind; t: MonthTheme }> = ({ kind, t }) => {
  if (kind === 'valentine') {
    return (
      <g>
        <Heart x={22} y={19} s={2.3} c="#e11d63" />
        <Heart x={37} y={11} s={1.1} c="#f472a0" />
        <Heart x={8} y={9} s={0.85} c="#f9a8c0" />
        <Heart x={40} y={27} s={0.7} c="#f9a8c0" />
        <g fill="#fbbf24">
          <circle cx="13" cy="28" r="1.3" /><circle cx="44" cy="18" r="1.1" /><circle cx="30" cy="4.5" r="1.2" />
        </g>
      </g>
    );
  }
  if (kind === 'thingyan') {
    return (
      <g>
        <Drop x={10} y={2} c="#38bdf8" />
        <Drop x={20} y={5} s={0.85} c="#0284c7" />
        <Drop x={31} y={1.5} s={0.9} c="#38bdf8" />
        <g stroke="#7dd3fc" strokeWidth="1.6" strokeLinecap="round" fill="none">
          <path d="M8 15 C6 12 4 11 2 11" /><path d="M36 15 C38 12 40 11 42 11" />
        </g>
        {/* silver water bowl */}
        <path d="M6 17 L38 17 C37.4 25.5 31 30.5 22 30.5 C13 30.5 6.6 25.5 6 17 Z" fill="#cbd5e1" />
        <path d="M6 17 L38 17 C37.8 20 36.6 22.6 34.6 24.8 C27 27.4 17 27.4 9.4 24.8 C7.4 22.6 6.2 20 6 17 Z" fill="#e2e8f0" />
        <ellipse cx="22" cy="17" rx="16" ry="2.6" fill="#38bdf8" />
        <ellipse cx="22" cy="16.6" rx="12.5" ry="1.7" fill="#7dd3fc" />
        <rect x="16.5" y="30.5" width="11" height="2.2" rx="1.1" fill="#94a3b8" />
        <Padauk x={40} y={22} s={1.05} />
      </g>
    );
  }
  if (kind === 'myanmar-new-year') {
    return (
      <g>
        <g stroke="#f59e0b" strokeWidth="1.8" strokeLinecap="round">
          {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
            <path key={a} d="M14 3 L14 6.4" transform={`rotate(${a} 14 14)`} />
          ))}
        </g>
        <circle cx="14" cy="14" r="6.4" fill="#fbbf24" />
        <circle cx="14" cy="14" r="4.8" fill="#f59e0b" />
        <Padauk x={31} y={18} s={1.5} />
        <Padauk x={40} y={9} s={0.95} />
        <Drop x={8} y={25} s={0.85} c="#38bdf8" />
      </g>
    );
  }
  if (kind === 'thadingyut') {
    return (
      <g>
        <path d="M1 3 C14 8.5 34 8.5 47 3" fill="none" stroke="#8a6a3b" strokeWidth="1" />
        <Lantern x={10} y={15} s={1.05} c="#dc2626" />
        <Lantern x={24} y={18} s={1.25} c="#f59e0b" />
        <Lantern x={38} y={15} s={1.05} c="#7c3aed" />
        <g fill="#fde68a">
          <circle cx="17" cy="30" r="1.4" /><circle cx="31" cy="31.5" r="1.2" /><circle cx="24" cy="33" r="1" />
        </g>
      </g>
    );
  }
  if (kind === 'tazaungdaing') {
    return (
      <g>
        <Balloon x={20} y={16} s={1.55} t={t} />
        <Balloon x={39} y={11} s={0.9} t={{ ...t, accent: '#2563eb', accent2: '#f472a0' }} />
        <g fill="#fbbf24">
          <circle cx="6" cy="8" r="1.3" /><circle cx="10" cy="28" r="1.1" /><circle cx="34" cy="29" r="1.3" /><circle cx="45" cy="24" r="1" />
        </g>
        <g stroke="#fbbf24" strokeWidth="1" strokeLinecap="round">
          <path d="M14 30 L14 33" /><path d="M20 31.5 L20 34.5" /><path d="M26 30 L26 33" />
        </g>
      </g>
    );
  }
  // New Year's Day fireworks.
  return (
    <g strokeLinecap="round" fill="none">
      <g stroke="#e11d63" strokeWidth="1.7">
        {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
          <path key={a} d="M16 8.5 L16 3.5" transform={`rotate(${a} 16 15)`} />
        ))}
      </g>
      <g stroke="#f59e0b" strokeWidth="1.6">
        {[20, 80, 140, 200, 260, 320].map((a) => (
          <path key={a} d="M36 15.5 L36 11" transform={`rotate(${a} 36 21)`} />
        ))}
      </g>
      <circle cx="16" cy="15" r="2.2" fill="#fbbf24" stroke="none" />
      <circle cx="36" cy="21" r="1.9" fill="#38bdf8" stroke="none" />
      <g fill="#7c3aed" stroke="none">
        <circle cx="8" cy="29" r="1.4" /><circle cx="27" cy="32" r="1.2" /><circle cx="44" cy="8" r="1.3" />
      </g>
    </g>
  );
};

/** Wash only, for the blank leading/trailing slots. */
export const MonthThemeWash: React.FC<{ theme: MonthTheme }> = ({ theme }) => (
  <span
    data-month-theme-wash={theme.key}
    aria-hidden
    className="pointer-events-none absolute inset-0 -z-10"
    style={{ background: monthWashCss(theme) }}
  />
);

export const MonthThemeCell: React.FC<{
  dateStr: string;
  variant: 'smart' | 'planner';
}> = ({ dateStr, variant }) => {
  const theme = monthThemeForDate(dateStr);
  const day = parseInt(dateStr.slice(8, 10), 10);
  const special = specialDayFor(dateStr);
  const showArt = special && special !== 'christmas';
  return (
    <span
      data-month-theme-cell={theme.key}
      data-month-theme-date={dateStr}
      {...(special ? { 'data-month-special': special } : {})}
      aria-hidden
      className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      style={{ background: monthWashCss(theme) }}
    >
      {showArt ? (
        <svg
          viewBox="0 0 48 36"
          role="presentation"
          className={
            variant === 'smart'
              ? 'absolute left-1/2 top-[30%] h-[36px] w-[48px] -translate-x-1/2 sm:h-[42px] sm:w-[56px]'
              : 'absolute bottom-0 right-0 h-[27px] w-[36px] sm:h-[33px] sm:w-[44px]'
          }
          style={{ filter: 'drop-shadow(0 1px 1.5px rgba(60,40,10,0.22))' }}
        >
          <SpecialArt kind={special} t={theme} />
        </svg>
      ) : special === 'christmas' ? null : (
        <svg
          viewBox="0 0 24 24"
          role="presentation"
          className={
            variant === 'smart'
              ? 'absolute right-[2px] top-[38%] h-[19px] w-[19px] opacity-80 sm:h-[23px] sm:w-[23px]'
              : 'absolute bottom-[2px] right-[2px] h-[14px] w-[14px] opacity-75 sm:h-[18px] sm:w-[18px]'
          }
        >
          <Motif t={theme} day={day} />
        </svg>
      )}
    </span>
  );
};
