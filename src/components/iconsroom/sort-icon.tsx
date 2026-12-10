import { useId, type SVGProps } from "react";

// sort — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function SortIcon({ size = 32, hue = 262, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-sort ${className}`}
      style={{ "--h": hue, "--h2": 78, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-sort{overflow:visible}.ki-sort *{transform-box:fill-box;transform-origin:center}.ki-sort [transform]{transform-box:view-box;transform-origin:0 0}.ki-sort .su,.ki-sort .sd{transform-origin:50% 50%}.ki-sort:hover .su,.ki-sort.ki-on .su{animation:ki-sort-su 1200ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-sort:hover .sd,.ki-sort.ki-on .sd{animation:ki-sort-sd 1200ms cubic-bezier(.45,0,.25,1) 90ms;animation-fill-mode:both}.ki-sort:hover .sh,.ki-sort.ki-on .sh{animation:ki-sort-shd 1200ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-sort-su{0%,100%{transform:none}12%{transform:translateY(3px) scale(1.06,.92)}34%{transform:translateY(-6px) scale(.92,1.1)}50%{transform:translateY(1.5px) scale(1.04,.97)}64%{transform:translateY(-.6px)}78%{transform:translateY(.2px)}}@keyframes ki-sort-sd{0%,100%{transform:none}12%{transform:translateY(-3px) scale(1.06,.92)}34%{transform:translateY(5px) scale(.92,1.1)}50%{transform:translateY(-1.5px) scale(1.04,.97)}64%{transform:translateY(.6px)}78%{transform:translateY(-.2px)}}@keyframes ki-sort-shd{0%,100%{transform:none}12%{transform:scaleX(.95)}34%{transform:scaleX(1.08)}50%{transform:scaleX(.98)}}@media (prefers-reduced-motion:reduce){.ki-sort *{animation:none!important}}`}</style>
      <defs>
      <radialGradient id={`b${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "oklch(0.97 0.063 var(--h))" }}/>
      <stop offset="0.32" style={{ stopColor: "oklch(0.84 0.144 var(--h))" }}/>
      <stop offset="0.72" style={{ stopColor: "oklch(0.64 0.18 var(--h))" }}/>
      <stop offset="0.9" style={{ stopColor: "oklch(0.55 0.17099999999999999 var(--h))" }}/>
      <stop offset="1" style={{ stopColor: "oklch(0.64 0.153 var(--h))" }}/>
      </radialGradient>
      <radialGradient id={`d${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "oklch(0.82 0.0595 var(--h))" }}/>
      <stop offset="0.32" style={{ stopColor: "oklch(0.66 0.136 var(--h))" }}/>
      <stop offset="0.72" style={{ stopColor: "oklch(0.48 0.17 var(--h))" }}/>
      <stop offset="0.9" style={{ stopColor: "oklch(0.4 0.1615 var(--h))" }}/>
      <stop offset="1" style={{ stopColor: "oklch(0.48 0.14450000000000002 var(--h))" }}/>
      </radialGradient>
      <radialGradient id={`c${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "oklch(0.98 0.0595 var(--h2))" }}/>
      <stop offset="0.32" style={{ stopColor: "oklch(0.87 0.136 var(--h2))" }}/>
      <stop offset="0.72" style={{ stopColor: "oklch(0.68 0.17 var(--h2))" }}/>
      <stop offset="0.9" style={{ stopColor: "oklch(0.6 0.1615 var(--h2))" }}/>
      <stop offset="1" style={{ stopColor: "oklch(0.68 0.14450000000000002 var(--h2))" }}/>
      </radialGradient>
      <radialGradient id={`s${uid}`} cx=".3" cy=".17" r=".42">
      <stop offset="0" stopColor="#fff" stopOpacity=".75"/>
      <stop offset=".6" stopColor="#fff" stopOpacity=".12"/>
      <stop offset="1" stopColor="#fff" stopOpacity="0"/>
      </radialGradient>
      <linearGradient id={`r${uid}`} x1=".15" y1="0" x2=".85" y2="1">
      <stop offset="0" stopColor="#fff" stopOpacity=".95"/>
      <stop offset=".38" stopColor="#fff" stopOpacity="0"/>
      <stop offset=".8" stopColor="#000" stopOpacity="0"/>
      <stop offset="1" stopColor="#000" stopOpacity=".16"/>
      </linearGradient>
      <radialGradient id={`sh${uid}`}>
      <stop offset="0" stopColor="#000" stopOpacity=".22"/>
      <stop offset="1" stopColor="#000" stopOpacity="0"/>
      </radialGradient>
      <radialGradient id={`sk${uid}`}>
      <stop offset="0" stopColor="#000" stopOpacity=".42"/>
      <stop offset=".6" stopColor="#000" stopOpacity=".12"/>
      <stop offset="1" stopColor="#000" stopOpacity="0"/>
      </radialGradient>
      </defs>
      <g className="sh">
      <ellipse cx="33.5" cy="59" rx="23" ry="4" fill={`url(#sh${uid})`}/>
      <ellipse cx="32.8" cy="58.4" rx="12.4" ry="1.9" fill={`url(#sk${uid})`}/>
      </g>
      <g className="sd">
      <path d="M45.5 9.1Q41 9.1 41 13.6L41 40.3Q41 41.1 40.2 41.1L36.8 41.1Q35 41.1 36.13 42.5L44.43 52.78Q45.5 54.1 46.57 52.78L54.87 42.5Q56 41.1 54.2 41.1L50.8 41.1Q50 41.1 50 40.3L50 13.6Q50 9.1 45.5 9.1Z" fill={`url(#c${uid})`}/>
      <path d="M45.5 9.1Q41 9.1 41 13.6L41 40.3Q41 41.1 40.2 41.1L36.8 41.1Q35 41.1 36.13 42.5L44.43 52.78Q45.5 54.1 46.57 52.78L54.87 42.5Q56 41.1 54.2 41.1L50.8 41.1Q50 41.1 50 40.3L50 13.6Q50 9.1 45.5 9.1Z" fill="#000" opacity="0.32"/>
      <path d="M45.05 8.47Q40.55 8.47 40.55 12.97L40.55 39.67Q40.55 40.47 39.75 40.47L36.35 40.47Q34.55 40.47 35.68 41.87L43.98 52.15Q45.05 53.47 46.12 52.15L54.42 41.87Q55.55 40.47 53.75 40.47L50.35 40.47Q49.55 40.47 49.55 39.67L49.55 12.97Q49.55 8.47 45.05 8.47Z" fill={`url(#c${uid})`}/>
      <path d="M45.05 8.47Q40.55 8.47 40.55 12.97L40.55 39.67Q40.55 40.47 39.75 40.47L36.35 40.47Q34.55 40.47 35.68 41.87L43.98 52.15Q45.05 53.47 46.12 52.15L54.42 41.87Q55.55 40.47 53.75 40.47L50.35 40.47Q49.55 40.47 49.55 39.67L49.55 12.97Q49.55 8.47 45.05 8.47Z" fill="#000" opacity="0.32"/>
      <path d="M44.6 7.84Q40.1 7.84 40.1 12.34L40.1 39.04Q40.1 39.84 39.3 39.84L35.9 39.84Q34.1 39.84 35.23 41.24L43.53 51.52Q44.6 52.84 45.67 51.52L53.97 41.24Q55.1 39.84 53.3 39.84L49.9 39.84Q49.1 39.84 49.1 39.04L49.1 12.34Q49.1 7.84 44.6 7.84Z" fill={`url(#c${uid})`}/>
      <path d="M44.6 7.84Q40.1 7.84 40.1 12.34L40.1 39.04Q40.1 39.84 39.3 39.84L35.9 39.84Q34.1 39.84 35.23 41.24L43.53 51.52Q44.6 52.84 45.67 51.52L53.97 41.24Q55.1 39.84 53.3 39.84L49.9 39.84Q49.1 39.84 49.1 39.04L49.1 12.34Q49.1 7.84 44.6 7.84Z" fill="#000" opacity="0.32"/>
      <path d="M44 7Q39.5 7 39.5 11.5L39.5 38.2Q39.5 39 38.7 39L35.3 39Q33.5 39 34.63 40.4L42.93 50.68Q44 52 45.07 50.68L53.37 40.4Q54.5 39 52.7 39L49.3 39Q48.5 39 48.5 38.2L48.5 11.5Q48.5 7 44 7Z" fill={`url(#c${uid})`}/>
      <path d="M44 7Q39.5 7 39.5 11.5L39.5 38.2Q39.5 39 38.7 39L35.3 39Q33.5 39 34.63 40.4L42.93 50.68Q44 52 45.07 50.68L53.37 40.4Q54.5 39 52.7 39L49.3 39Q48.5 39 48.5 38.2L48.5 11.5Q48.5 7 44 7Z" fill={`url(#s${uid})`}/>
      <path d="M44 7Q39.5 7 39.5 11.5L39.5 38.2Q39.5 39 38.7 39L35.3 39Q33.5 39 34.63 40.4L42.93 50.68Q44 52 45.07 50.68L53.37 40.4Q54.5 39 52.7 39L49.3 39Q48.5 39 48.5 38.2L48.5 11.5Q48.5 7 44 7Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M42.6 18A1 5 0 1 0 40.6 18A1 5 0 1 0 42.6 18Z" fill="#fff" opacity="0.7"/>
      <path d="M39.42 41.11A2.5 0.9 40 1 0 35.58 37.89A2.5 0.9 40 1 0 39.42 41.11Z" fill="#fff" opacity="0.6"/>
      </g>
      <g className="su">
      <path d="M21.5 54.1Q26 54.1 26 49.6L26 22.9Q26 22.1 26.8 22.1L30.2 22.1Q32 22.1 30.87 20.7L22.57 10.42Q21.5 9.1 20.43 10.42L12.13 20.7Q11 22.1 12.8 22.1L16.2 22.1Q17 22.1 17 22.9L17 49.6Q17 54.1 21.5 54.1Z" fill={`url(#d${uid})`}/>
      <path d="M21.05 53.47Q25.55 53.47 25.55 48.97L25.55 22.27Q25.55 21.47 26.35 21.47L29.75 21.47Q31.55 21.47 30.42 20.07L22.12 9.79Q21.05 8.47 19.98 9.79L11.68 20.07Q10.55 21.47 12.35 21.47L15.75 21.47Q16.55 21.47 16.55 22.27L16.55 48.97Q16.55 53.47 21.05 53.47Z" fill={`url(#d${uid})`}/>
      <path d="M20.6 52.84Q25.1 52.84 25.1 48.34L25.1 21.64Q25.1 20.84 25.9 20.84L29.3 20.84Q31.1 20.84 29.97 19.44L21.67 9.16Q20.6 7.84 19.53 9.16L11.23 19.44Q10.1 20.84 11.9 20.84L15.3 20.84Q16.1 20.84 16.1 21.64L16.1 48.34Q16.1 52.84 20.6 52.84Z" fill={`url(#d${uid})`}/>
      <path d="M20 52Q24.5 52 24.5 47.5L24.5 20.8Q24.5 20 25.3 20L28.7 20Q30.5 20 29.37 18.6L21.07 8.32Q20 7 18.93 8.32L10.63 18.6Q9.5 20 11.3 20L14.7 20Q15.5 20 15.5 20.8L15.5 47.5Q15.5 52 20 52Z" fill={`url(#b${uid})`}/>
      <path d="M20 52Q24.5 52 24.5 47.5L24.5 20.8Q24.5 20 25.3 20L28.7 20Q30.5 20 29.37 18.6L21.07 8.32Q20 7 18.93 8.32L10.63 18.6Q9.5 20 11.3 20L14.7 20Q15.5 20 15.5 20.8L15.5 47.5Q15.5 52 20 52Z" fill={`url(#s${uid})`}/>
      <path d="M20 52Q24.5 52 24.5 47.5L24.5 20.8Q24.5 20 25.3 20L28.7 20Q30.5 20 29.37 18.6L21.07 8.32Q20 7 18.93 8.32L10.63 18.6Q9.5 20 11.3 20L14.7 20Q15.5 20 15.5 20.8L15.5 47.5Q15.5 52 20 52Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M18.25 12.32A3.5 1.2 -50 1 0 13.75 17.68A3.5 1.2 -50 1 0 18.25 12.32Z" fill="#fff" opacity="0.85"/>
      <path d="M18.6 33A1 5 0 1 0 16.6 33A1 5 0 1 0 18.6 33Z" fill="#fff" opacity="0.6"/>
      </g>
    </svg>
  );
}

