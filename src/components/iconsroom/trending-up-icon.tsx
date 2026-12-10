import { useId, type SVGProps } from "react";

// trending-up — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function TrendingUpIcon({ size = 32, hue = 148, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-trending-up ${className}`}
      style={{ "--h": hue, "--h2": hue, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-trending-up{overflow:visible}.ki-trending-up *{transform-box:fill-box;transform-origin:center}.ki-trending-up [transform]{transform-box:view-box;transform-origin:0 0}.ki-trending-up .ln{stroke-dasharray:1}.ki-trending-up .lg{transform-origin:0% 100%}.ki-trending-up:hover .ln,.ki-trending-up.ki-on .ln{animation:ki-trending-up-draw 500ms cubic-bezier(.5,0,.3,1) 100ms;animation-fill-mode:both}.ki-trending-up:hover .hd,.ki-trending-up.ki-on .hd{animation:ki-trending-up-pop 1200ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-trending-up:hover .pt,.ki-trending-up.ki-on .pt{animation:ki-trending-up-plate 1200ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-trending-up:hover .lg,.ki-trending-up.ki-on .lg{animation:ki-trending-up-lg 1200ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-trending-up-draw{0%{stroke-dashoffset:1}100%{stroke-dashoffset:0}}@keyframes ki-trending-up-pop{0%,42%{transform:translate(-11px,12px) scale(0)}56%{transform:translate(1.5px,-1.5px) scale(1.4)}68%{transform:scale(.88)}80%{transform:scale(1.06)}90%{transform:scale(.98)}100%{transform:none}}@keyframes ki-trending-up-plate{0%,100%{transform:none}8%{transform:scale(1.02,.96)}20%{transform:none}56%{transform:scale(.99,1.02)}70%{transform:none}}@keyframes ki-trending-up-lg{0%,100%{transform:none}56%{transform:translate(.6px,-.8px)}70%{transform:none}}@media (prefers-reduced-motion:reduce){.ki-trending-up *{animation:none!important}}`}</style>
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
      <radialGradient id={`w${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "#fff" }}/>
      <stop offset="0.4" style={{ stopColor: "oklch(.97 .008 var(--h))" }}/>
      <stop offset="0.78" style={{ stopColor: "oklch(.82 .025 var(--h))" }}/>
      <stop offset="0.92" style={{ stopColor: "oklch(.76 .03 var(--h))" }}/>
      <stop offset="1" style={{ stopColor: "oklch(.84 .025 var(--h))" }}/>
      </radialGradient>
      <radialGradient id={`k${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "#f4f4f6" }}/>
      <stop offset="0.4" style={{ stopColor: "#d9dadf" }}/>
      <stop offset="0.78" style={{ stopColor: "#b3b5bd" }}/>
      <stop offset="0.92" style={{ stopColor: "#a2a4ad" }}/>
      <stop offset="1" style={{ stopColor: "#b8bac2" }}/>
      </radialGradient>
      <linearGradient id={`bu${uid}`} gradientUnits="userSpaceOnUse" x1="14" y1="6" x2="50" y2="58">
      <stop offset="0" style={{ stopColor: "oklch(.95 .08 var(--h))" }}/>
      <stop offset=".5" style={{ stopColor: "oklch(.8 .16 var(--h))" }}/>
      <stop offset="1" style={{ stopColor: "oklch(.58 .18 var(--h))" }}/>
      </linearGradient>
      <linearGradient id={`du${uid}`} gradientUnits="userSpaceOnUse" x1="14" y1="6" x2="50" y2="58">
      <stop offset="0" style={{ stopColor: "oklch(.78 .15 var(--h))" }}/>
      <stop offset="1" style={{ stopColor: "oklch(.48 .17 var(--h))" }}/>
      </linearGradient>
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
      <ellipse cx="33.5" cy="59" rx="25" ry="4" fill={`url(#sh${uid})`}/>
      <ellipse cx="32.8" cy="58.4" rx="13.64" ry="1.9" fill={`url(#sk${uid})`}/>
      </g>
      <g className="pt">
      <path d="M17.6 14.5h30a11 11 0 0 1 11 11v22a11 11 0 0 1 -11 11h-30a11 11 0 0 1 -11 -11v-22a11 11 0 0 1 11 -11Z" fill={`url(#k${uid})`}/>
      <path d="M17 11h30a11 11 0 0 1 11 11v22a11 11 0 0 1 -11 11h-30a11 11 0 0 1 -11 -11v-22a11 11 0 0 1 11 -11Z" fill={`url(#w${uid})`}/>
      <path d="M17 11h30a11 11 0 0 1 11 11v22a11 11 0 0 1 -11 11h-30a11 11 0 0 1 -11 -11v-22a11 11 0 0 1 11 -11Z" fill={`url(#s${uid})`}/>
      <path d="M17 11h30a11 11 0 0 1 11 11v22a11 11 0 0 1 -11 11h-30a11 11 0 0 1 -11 -11v-22a11 11 0 0 1 11 -11Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M13 23.5h38M13 33.5h38M13 43.5h38" style={{ stroke: "oklch(.9 .025 var(--h))" }} strokeWidth="1.3" strokeLinecap="round"/>
      <path d="M22 14.6A6 1.1 0 1 0 10 14.6A6 1.1 0 1 0 22 14.6Z" fill="#fff" opacity="0.9"/>
      </g>
      <g className="lg">
      <path className="ln" pathLength="1" d="M14.2 46.8L25.2 34.8L33.2 40.8L46.2 26.8" stroke={`url(#du${uid})`} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round"/>
      <path className="ln" pathLength="1" d="M13 45L24 33L32 39L45 25" stroke={`url(#bu${uid})`} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round"/>
      <path className="ln" pathLength="1" d="M12.1 43.9L23.1 31.9L31.1 37.9L44.1 23.9" stroke="#fff" strokeOpacity=".55" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      </g>
      <g className="hd">
      <path d="M50.12 33.19Q51.73 34.69 52.12 32.52L54.35 20.08Q54.67 18.31 52.92 18.75L40.67 21.89Q38.54 22.44 40.16 23.94Z" fill={`url(#d${uid})`}/>
      <path d="M49.67 32.56Q51.28 34.06 51.67 31.89L53.9 19.45Q54.22 17.68 52.47 18.12L40.22 21.26Q38.09 21.81 39.71 23.31Z" fill={`url(#d${uid})`}/>
      <path d="M49.22 31.93Q50.83 33.43 51.22 31.26L53.45 18.82Q53.77 17.05 52.02 17.49L39.77 20.63Q37.64 21.18 39.26 22.68Z" fill={`url(#d${uid})`}/>
      <path d="M48.62 31.09Q50.23 32.59 50.62 30.42L52.85 17.98Q53.17 16.21 51.42 16.65L39.17 19.79Q37.04 20.34 38.66 21.84Z" fill={`url(#b${uid})`}/>
      <path d="M48.62 31.09Q50.23 32.59 50.62 30.42L52.85 17.98Q53.17 16.21 51.42 16.65L39.17 19.79Q37.04 20.34 38.66 21.84Z" fill={`url(#s${uid})`}/>
      <path d="M48.62 31.09Q50.23 32.59 50.62 30.42L52.85 17.98Q53.17 16.21 51.42 16.65L39.17 19.79Q37.04 20.34 38.66 21.84Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M48.06 19.94A2.2 1 -45 1 0 44.94 23.06A2.2 1 -45 1 0 48.06 19.94Z" fill="#fff" opacity="0.85"/>
      </g>
    </svg>
  );
}

