import { useId, type SVGProps } from "react";

// arrow-left — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function ArrowLeftIcon({ size = 32, hue = 24, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-arrow-left ${className}`}
      style={{ "--h": hue, "--h2": 60, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-arrow-left{overflow:visible}.ki-arrow-left *{transform-box:fill-box;transform-origin:center}.ki-arrow-left [transform]{transform-box:view-box;transform-origin:0 0}.ki-arrow-left .sp{opacity:0}.ki-arrow-left .al{transform-origin:0% 50%}.ki-arrow-left:hover .al,.ki-arrow-left.ki-on .al{animation:ki-arrow-left-dash 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-arrow-left:hover .sp,.ki-arrow-left.ki-on .sp{animation:ki-arrow-left-lines 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-arrow-left:hover .sh,.ki-arrow-left.ki-on .sh{animation:ki-arrow-left-shd 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-arrow-left-dash{0%,100%{transform:none}13%{transform:translateX(5px) scale(.92,1.05)}32%{transform:translateX(-6px) scale(1.12,.9)}44%{transform:translateX(-5px) scale(.9,1.08)}58%{transform:translateX(1.5px) scale(1.02,.98)}72%{transform:translateX(-.6px)}86%{transform:translateX(.2px)}}@keyframes ki-arrow-left-lines{0%,14%{opacity:0;transform:translateX(4px) scaleX(.3)}28%{opacity:1;transform:translateX(-4px) scaleX(1)}52%{opacity:0;transform:translateX(-14px) scaleX(.5)}100%{opacity:0}}@keyframes ki-arrow-left-shd{0%,100%{transform:none}13%{transform:translateX(4px)}32%{transform:translateX(-5px) scaleX(1.06)}58%{transform:translateX(1px)}}@media (prefers-reduced-motion:reduce){.ki-arrow-left *{animation:none!important}}`}</style>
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
      <ellipse cx="34.5" cy="59" rx="22" ry="4" fill={`url(#sh${uid})`}/>
      <ellipse cx="33.8" cy="58.4" rx="11.78" ry="1.9" fill={`url(#sk${uid})`}/>
      </g>
      <g className="sp">
      <path d="M45.7 21h12.6a1.7 1.7 0 0 1 1.7 1.7v0a1.7 1.7 0 0 1 -1.7 1.7h-12.6a1.7 1.7 0 0 1 -1.7 -1.7v0a1.7 1.7 0 0 1 1.7 -1.7Z" fill={`url(#c${uid})`}/>
      <path d="M51.7 29h8.6a1.7 1.7 0 0 1 1.7 1.7v0a1.7 1.7 0 0 1 -1.7 1.7h-8.6a1.7 1.7 0 0 1 -1.7 -1.7v0a1.7 1.7 0 0 1 1.7 -1.7Z" fill={`url(#c${uid})`}/>
      <path d="M45.7 37h12.6a1.7 1.7 0 0 1 1.7 1.7v0a1.7 1.7 0 0 1 -1.7 1.7h-12.6a1.7 1.7 0 0 1 -1.7 -1.7v0a1.7 1.7 0 0 1 1.7 -1.7Z" fill={`url(#c${uid})`}/>
      </g>
      <g className="al">
      <path d="M55.5 32.1Q55.5 25.6 49 25.6L29.3 25.6Q28.5 25.6 28.5 24.8L28.5 16.9Q28.5 15.1 27.23 16.37L12.7 30.9Q11.5 32.1 12.7 33.3L27.23 47.83Q28.5 49.1 28.5 47.3L28.5 39.4Q28.5 38.6 29.3 38.6L49 38.6Q55.5 38.6 55.5 32.1Z" fill={`url(#d${uid})`}/>
      <path d="M55.05 31.47Q55.05 24.97 48.55 24.97L28.85 24.97Q28.05 24.97 28.05 24.17L28.05 16.27Q28.05 14.47 26.78 15.74L12.25 30.27Q11.05 31.47 12.25 32.67L26.78 47.2Q28.05 48.47 28.05 46.67L28.05 38.77Q28.05 37.97 28.85 37.97L48.55 37.97Q55.05 37.97 55.05 31.47Z" fill={`url(#d${uid})`}/>
      <path d="M54.6 30.84Q54.6 24.34 48.1 24.34L28.4 24.34Q27.6 24.34 27.6 23.54L27.6 15.64Q27.6 13.84 26.33 15.11L11.8 29.64Q10.6 30.84 11.8 32.04L26.33 46.57Q27.6 47.84 27.6 46.04L27.6 38.14Q27.6 37.34 28.4 37.34L48.1 37.34Q54.6 37.34 54.6 30.84Z" fill={`url(#d${uid})`}/>
      <path d="M54 30Q54 23.5 47.5 23.5L27.8 23.5Q27 23.5 27 22.7L27 14.8Q27 13 25.73 14.27L11.2 28.8Q10 30 11.2 31.2L25.73 45.73Q27 47 27 45.2L27 37.3Q27 36.5 27.8 36.5L47.5 36.5Q54 36.5 54 30Z" fill={`url(#b${uid})`}/>
      <path d="M54 30Q54 23.5 47.5 23.5L27.8 23.5Q27 23.5 27 22.7L27 14.8Q27 13 25.73 14.27L11.2 28.8Q10 30 11.2 31.2L25.73 45.73Q27 47 27 45.2L27 37.3Q27 36.5 27.8 36.5L47.5 36.5Q54 36.5 54 30Z" fill={`url(#s${uid})`}/>
      <path d="M54 30Q54 23.5 47.5 23.5L27.8 23.5Q27 23.5 27 22.7L27 14.8Q27 13 25.73 14.27L11.2 28.8Q10 30 11.2 31.2L25.73 45.73Q27 47 27 45.2L27 37.3Q27 36.5 27.8 36.5L47.5 36.5Q54 36.5 54 30Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M24.45 18.11A4.5 1.5 -40 1 0 17.55 23.89A4.5 1.5 -40 1 0 24.45 18.11Z" fill="#fff" opacity="0.8"/>
      <path d="M47 26.5A7 1.2 0 1 0 33 26.5A7 1.2 0 1 0 47 26.5Z" fill="#fff" opacity="0.6"/>
      </g>
    </svg>
  );
}

