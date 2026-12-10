import { useId, type SVGProps } from "react";

// arrow-up — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function ArrowUpIcon({ size = 32, hue = 72, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-arrow-up ${className}`}
      style={{ "--h": hue, "--h2": hue, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-arrow-up{overflow:visible}.ki-arrow-up *{transform-box:fill-box;transform-origin:center}.ki-arrow-up [transform]{transform-box:view-box;transform-origin:0 0}.ki-arrow-up .au{transform-origin:50% 100%}.ki-arrow-up .pd{transform-origin:50% 100%}.ki-arrow-up:hover .au,.ki-arrow-up.ki-on .au{animation:ki-arrow-up-hop 1200ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-arrow-up:hover .pd,.ki-arrow-up.ki-on .pd{animation:ki-arrow-up-pad 1200ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-arrow-up:hover .sh,.ki-arrow-up.ki-on .sh{animation:ki-arrow-up-shd 1200ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-arrow-up-hop{0%,100%{transform:none}12%{transform:scale(1.1,.84)}32%{transform:translateY(-11px) scale(.9,1.12)}46%{transform:translateY(-12px) scale(.98,1.02)}62%{transform:translateY(0) scale(1.14,.86)}74%{transform:translateY(-2.5px) scale(.97,1.04)}86%{transform:translateY(0) scale(1.02,.98)}}@keyframes ki-arrow-up-pad{0%,100%{transform:none}12%{transform:scale(1.04,.78)}26%{transform:scale(.98,1.08)}40%,56%{transform:none}62%{transform:scale(1.05,.8)}74%{transform:scale(.99,1.04)}}@keyframes ki-arrow-up-shd{0%,100%{transform:none}12%{transform:scaleX(1.06)}40%{transform:scaleX(.88)}62%{transform:scaleX(1.1)}}@media (prefers-reduced-motion:reduce){.ki-arrow-up *{animation:none!important}}`}</style>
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
      <radialGradient id={`mr${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "#ffffff" }}/>
      <stop offset="0.25" style={{ stopColor: "#e3e6ea" }}/>
      <stop offset="0.5" style={{ stopColor: "#9aa0a9" }}/>
      <stop offset="0.7" style={{ stopColor: "#eef0f3" }}/>
      <stop offset="0.88" style={{ stopColor: "#6b717b" }}/>
      <stop offset="1" style={{ stopColor: "#9ca2ab" }}/>
      </radialGradient>
      <linearGradient id={`m${uid}`} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#fbfcfd"/>
      <stop offset=".3" stopColor="#c3c8d0"/>
      <stop offset=".48" stopColor="#f1f3f6"/>
      <stop offset=".78" stopColor="#8d939d"/>
      <stop offset="1" stopColor="#5a606a"/>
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
      <ellipse cx="33.5" cy="59" rx="22" ry="4" fill={`url(#sh${uid})`}/>
      <ellipse cx="32.8" cy="58.4" rx="11.78" ry="1.9" fill={`url(#sk${uid})`}/>
      </g>
      <g className="pd">
      <path d="M15.85 50h33.5a4.25 4.25 0 0 1 4.25 4.25v0a4.25 4.25 0 0 1 -4.25 4.25h-33.5a4.25 4.25 0 0 1 -4.25 -4.25v0a4.25 4.25 0 0 1 4.25 -4.25Z" fill={`url(#m${uid})`}/>
      <path d="M15.85 50h33.5a4.25 4.25 0 0 1 4.25 4.25v0a4.25 4.25 0 0 1 -4.25 4.25h-33.5a4.25 4.25 0 0 1 -4.25 -4.25v0a4.25 4.25 0 0 1 4.25 -4.25Z" fill="#000" opacity="0.1"/>
      <path d="M15.25 47h33.5a4.25 4.25 0 0 1 4.25 4.25v0a4.25 4.25 0 0 1 -4.25 4.25h-33.5a4.25 4.25 0 0 1 -4.25 -4.25v0a4.25 4.25 0 0 1 4.25 -4.25Z" fill={`url(#mr${uid})`}/>
      <path d="M15.25 47h33.5a4.25 4.25 0 0 1 4.25 4.25v0a4.25 4.25 0 0 1 -4.25 4.25h-33.5a4.25 4.25 0 0 1 -4.25 -4.25v0a4.25 4.25 0 0 1 4.25 -4.25Z" fill={`url(#s${uid})`}/>
      <path d="M15.25 47h33.5a4.25 4.25 0 0 1 4.25 4.25v0a4.25 4.25 0 0 1 -4.25 4.25h-33.5a4.25 4.25 0 0 1 -4.25 -4.25v0a4.25 4.25 0 0 1 4.25 -4.25Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M23 49A4 1 0 1 0 15 49A4 1 0 1 0 23 49Z" fill="#fff" opacity="0.8"/>
      </g>
      <g className="au">
      <path d="M33.5 49.1Q40 49.1 40 42.6L40 26.9Q40 26.1 40.8 26.1L48.7 26.1Q50.5 26.1 49.26 24.79L34.67 9.34Q33.5 8.1 32.33 9.34L17.74 24.79Q16.5 26.1 18.3 26.1L26.2 26.1Q27 26.1 27 26.9L27 42.6Q27 49.1 33.5 49.1Z" fill={`url(#d${uid})`}/>
      <path d="M33.05 48.47Q39.55 48.47 39.55 41.97L39.55 26.27Q39.55 25.47 40.35 25.47L48.25 25.47Q50.05 25.47 48.81 24.16L34.22 8.71Q33.05 7.47 31.88 8.71L17.29 24.16Q16.05 25.47 17.85 25.47L25.75 25.47Q26.55 25.47 26.55 26.27L26.55 41.97Q26.55 48.47 33.05 48.47Z" fill={`url(#d${uid})`}/>
      <path d="M32.6 47.84Q39.1 47.84 39.1 41.34L39.1 25.64Q39.1 24.84 39.9 24.84L47.8 24.84Q49.6 24.84 48.36 23.53L33.77 8.08Q32.6 6.84 31.43 8.08L16.84 23.53Q15.6 24.84 17.4 24.84L25.3 24.84Q26.1 24.84 26.1 25.64L26.1 41.34Q26.1 47.84 32.6 47.84Z" fill={`url(#d${uid})`}/>
      <path d="M32 47Q38.5 47 38.5 40.5L38.5 24.8Q38.5 24 39.3 24L47.2 24Q49 24 47.76 22.69L33.17 7.24Q32 6 30.83 7.24L16.24 22.69Q15 24 16.8 24L24.7 24Q25.5 24 25.5 24.8L25.5 40.5Q25.5 47 32 47Z" fill={`url(#b${uid})`}/>
      <path d="M32 47Q38.5 47 38.5 40.5L38.5 24.8Q38.5 24 39.3 24L47.2 24Q49 24 47.76 22.69L33.17 7.24Q32 6 30.83 7.24L16.24 22.69Q15 24 16.8 24L24.7 24Q25.5 24 25.5 24.8L25.5 40.5Q25.5 47 32 47Z" fill={`url(#s${uid})`}/>
      <path d="M32 47Q38.5 47 38.5 40.5L38.5 24.8Q38.5 24 39.3 24L47.2 24Q49 24 47.76 22.69L33.17 7.24Q32 6 30.83 7.24L16.24 22.69Q15 24 16.8 24L24.7 24Q25.5 24 25.5 24.8L25.5 40.5Q25.5 47 32 47Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M31.09 10.69A4.2 1.6 -52 1 0 25.91 17.31A4.2 1.6 -52 1 0 31.09 10.69Z" fill="#fff" opacity="0.8"/>
      <path d="M30.2 34A1.2 4.5 0 1 0 27.8 34A1.2 4.5 0 1 0 30.2 34Z" fill="#fff" opacity="0.55"/>
      </g>
    </svg>
  );
}

