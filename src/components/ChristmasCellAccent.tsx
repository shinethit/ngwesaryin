// [v7.7.75] Christmas Day cell (user orders 2026-12-20 08:42-08:57:
// beautiful, SMOOTH, our own mascot). The app's own lucky cat
// (/mascots/cat.png, already shipped in the repo) wears an original
// smooth-gradient Santa hat, beside an original snowman and
// snowflakes — no copied artwork, no hotlink, no blocky pixels:
// the cat is the polished raster mascot and everything added is
// rounded bezier SVG. Absolutely positioned mid-cell, so the cell
// keeps its exact size and rows and the date, today circle, holiday
// red bar and markers stay readable; pointer events pass through.
// Shared by the Smart Calendar and the Planner calendar.
import React from 'react';

export const isChristmasDay = (dateStr: string): boolean =>
  /^\d{4}-12-25$/.test(dateStr);

export const ChristmasCellAccent: React.FC<{ dateStr: string }> = ({ dateStr }) => {
  if (!isChristmasDay(dateStr)) return null;
  return (
    <span
      data-christmas-cell={dateStr}
      aria-hidden
      className="pointer-events-none absolute inset-0 overflow-hidden"
      style={{
        background:
          'linear-gradient(165deg, rgba(5,120,80,0.16) 0%, rgba(186,230,253,0.20) 52%, rgba(190,30,45,0.12) 100%)',
      }}
    >
      <span className="absolute left-1/2 top-[27%] block h-[38px] w-[45px] -translate-x-1/2 sm:h-[44px] sm:w-[54px]">
        {/* snowflakes */}
        <svg viewBox="0 0 42 30" className="absolute inset-0 h-full w-full" role="presentation">
          <g stroke="#38bdf8" strokeWidth="0.8" strokeLinecap="round" opacity="0.95">
            <path d="M3 0.5v4M1.3 1.5l3.4 2M4.7 1.5l-3.4 2" />
            <path d="M39 3v3.4M37.6 3.9l2.8 1.7M40.4 3.9l-2.8 1.7" />
          </g>
          <circle cx="21" cy="1.2" r="0.7" fill="#7dd3fc" />
          <circle cx="9" cy="6.5" r="0.55" fill="#bae6fd" />
        </svg>
        {/* our own lucky cat */}
        <img
          data-christmas-cat="true"
          src="/mascots/cat.png"
          alt=""
          draggable={false}
          className="absolute bottom-0 left-0 h-[35px] w-[35px] object-contain sm:h-[42px] sm:w-[42px]"
          style={{ filter: 'drop-shadow(0 1.5px 1.5px rgba(15,60,45,0.28))' }}
        />
        {/* Santa hat (original, smooth gradients). [v7.7.80] It
            floated beside the cat's head; now the brim sits ON the
            head between the ears, tilted, pompom over one ear.
            The cat picture's head centre is ~52% across and its
            forehead ~18% down, and the brim centre is 46% across
            the hat — the offsets below line those two up at both
            cell sizes, rotating about the brim itself. */}
        <svg
          data-christmas-santa-hat="true"
          viewBox="0 0 40 28"
          className="absolute left-[8px] top-[-2px] h-[15px] w-[21px] sm:left-[10px] sm:top-[-3px] sm:h-[18px] sm:w-[25px]"
          style={{ transform: 'rotate(-11deg)', transformOrigin: '46% 86%' }}
          role="presentation"
        >
          <defs>
            <linearGradient id="ngwe-xmas-hat" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#f87171" />
              <stop offset="0.55" stopColor="#dc2626" />
              <stop offset="1" stopColor="#991b1b" />
            </linearGradient>
          </defs>
          <path d="M6 22 C7 10 14 4 22 3 C29 2 34 5 35 9 C31 8 28.5 10 28 14 C27.6 17 29 19.5 31 22 Z" fill="url(#ngwe-xmas-hat)" />
          <path d="M9 20 C11 12 16 8 21 7" stroke="#fca5a5" strokeWidth="2.4" strokeLinecap="round" fill="none" opacity="0.7" />
          <rect x="3.5" y="20" width="30" height="6.4" rx="3.2" fill="#ffffff" stroke="#e2e8f0" strokeWidth="0.6" />
          <circle cx="35.5" cy="10.5" r="4.2" fill="#ffffff" stroke="#e2e8f0" strokeWidth="0.6" />
        </svg>
        {/* snowman (original, smooth shading) */}
        <svg
          data-christmas-snowman="true"
          viewBox="0 0 24 30"
          className="absolute bottom-0 right-0 h-[24px] w-[19px] sm:h-[28px] sm:w-[22px]"
          role="presentation"
        >
          <defs>
            <radialGradient id="ngwe-xmas-snow" cx="0.35" cy="0.3" r="0.9">
              <stop offset="0" stopColor="#ffffff" />
              <stop offset="0.7" stopColor="#eef6ff" />
              <stop offset="1" stopColor="#c7ddf2" />
            </radialGradient>
          </defs>
          <ellipse cx="12" cy="28.6" rx="8" ry="1.4" fill="rgba(15,60,45,0.18)" />
          <circle cx="12" cy="21.5" r="7" fill="url(#ngwe-xmas-snow)" />
          <circle cx="12" cy="11.5" r="5.6" fill="url(#ngwe-xmas-snow)" />
          <path d="M7.6 7.4 C7.6 3.8 9.4 2 12 2 C14.6 2 16.4 3.8 16.4 7.4 Z" fill="#334155" />
          <rect x="5.4" y="6.8" width="13.2" height="1.9" rx="0.95" fill="#1e293b" />
          <path d="M7.6 6.2 L16.4 6.2 L16.4 7.4 L7.6 7.4 Z" fill="#dc2626" />
          <circle cx="10.2" cy="11" r="0.85" fill="#1e293b" />
          <circle cx="13.8" cy="11" r="0.85" fill="#1e293b" />
          <circle cx="10.5" cy="10.7" r="0.28" fill="#ffffff" />
          <circle cx="14.1" cy="10.7" r="0.28" fill="#ffffff" />
          <path d="M12 11.8 Q16.5 12.4 18.4 13 Q15 14 12 13.6 Z" fill="#f97316" />
          <ellipse cx="8.4" cy="13.4" rx="1.4" ry="0.9" fill="#fda4af" opacity="0.85" />
          <path d="M6.8 15.6 Q12 18 17.2 15.6 Q17.6 18.4 15.4 19 Q12 20 8.6 19 Q6.4 18.4 6.8 15.6 Z" fill="#dc2626" />
          <path d="M14.8 18.6 Q16.6 18.2 17 19 Q17.4 22.4 16.2 24.6 L13.8 24 Q14.6 21 14.8 18.6 Z" fill="#b91c1c" />
          <circle cx="11" cy="21.6" r="0.8" fill="#334155" />
          <circle cx="11" cy="24.6" r="0.8" fill="#334155" />
          <path d="M5.8 19.5 Q3 17.5 1.2 14.8 M2.6 16.4 L0.8 16.2" stroke="#92600e" strokeWidth="1.1" strokeLinecap="round" fill="none" />
        </svg>
      </span>
    </span>
  );
};
