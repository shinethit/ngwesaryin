import { useId, type SVGProps } from "react";

// external-link — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function ExternalLinkIcon({ size = 32, hue = 252, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-external-link ${className}`}
      style={{ "--h": hue, "--h2": hue, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-external-link{overflow:visible}.ki-external-link *{transform-box:fill-box;transform-origin:center}.ki-external-link [transform]{transform-box:view-box;transform-origin:0 0}.ki-external-link .bx{transform-origin:50% 100%}.ki-external-link:hover .ar,.ki-external-link.ki-on .ar{animation:ki-external-link-shoot 1200ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-external-link:hover .bx,.ki-external-link.ki-on .bx{animation:ki-external-link-box 1200ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-external-link:hover .sh,.ki-external-link.ki-on .sh{animation:ki-external-link-shd 1200ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-external-link-shoot{0%,100%{transform:none}12%{transform:translate(-3px,3px) scale(.93)}32%{transform:translate(9px,-9px) scale(1.06,.94)}46%{transform:translate(7px,-7px) scale(1)}64%{transform:translate(-1.8px,1.8px) scale(.97)}78%{transform:translate(.6px,-.6px)}90%{transform:none}}@keyframes ki-external-link-box{0%,100%{transform:none}12%{transform:scale(1.03,.95)}30%{transform:scale(.98,1.03)}44%,58%{transform:none}64%{transform:scale(1.04,.94)}78%{transform:scale(.99,1.02)}}@keyframes ki-external-link-shd{0%,100%{transform:none}12%{transform:scaleX(1.04)}32%{transform:translateX(3px) scaleX(1.05)}64%{transform:scaleX(1.06)}}@media (prefers-reduced-motion:reduce){.ki-external-link *{animation:none!important}}`}</style>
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
      <ellipse cx="29.5" cy="59" rx="21" ry="4" fill={`url(#sh${uid})`}/>
      <ellipse cx="28.8" cy="58.4" rx="11.16" ry="1.9" fill={`url(#sk${uid})`}/>
      </g>
      <g className="bx">
      <path d="M17.6 20.5h17a10 10 0 0 1 10 10v17a10 10 0 0 1 -10 10h-17a10 10 0 0 1 -10 -10v-17a10 10 0 0 1 10 -10Z" fill={`url(#k${uid})`}/>
      <path d="M17 17h17a10 10 0 0 1 10 10v17a10 10 0 0 1 -10 10h-17a10 10 0 0 1 -10 -10v-17a10 10 0 0 1 10 -10Z" fill={`url(#w${uid})`}/>
      <path d="M17 17h17a10 10 0 0 1 10 10v17a10 10 0 0 1 -10 10h-17a10 10 0 0 1 -10 -10v-17a10 10 0 0 1 10 -10Z" fill={`url(#s${uid})`}/>
      <path d="M17 17h17a10 10 0 0 1 10 10v17a10 10 0 0 1 -10 10h-17a10 10 0 0 1 -10 -10v-17a10 10 0 0 1 10 -10Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M19 23h13a6 6 0 0 1 6 6v13a6 6 0 0 1 -6 6h-13a6 6 0 0 1 -6 -6v-13a6 6 0 0 1 6 -6Z" style={{ fill: "oklch(.9 .03 var(--h))" }}/>
      <path d="M13.5 29a6 6 0 0 1 6-6h12" style={{ stroke: "oklch(.8 .05 var(--h))" }} strokeWidth="1.4" strokeLinecap="round"/>
      <path d="M19.5 20.6A4.5 1 0 1 0 10.5 20.6A4.5 1 0 1 0 19.5 20.6Z" fill="#fff" opacity="0.9"/>
      </g>
      <g className="ar">
      <path d="M23.5 43.1Q26.51 46.11 29.51 43.1L45.94 26.67Q46.51 26.11 47.07 26.67L50.01 29.61Q51.28 30.88 51.43 29.08L52.55 15.6Q52.69 13.91 51 14.05L37.52 15.17Q35.72 15.32 36.99 16.59L39.93 19.53Q40.49 20.09 39.93 20.66L23.5 37.09Q20.49 40.09 23.5 43.1Z" fill={`url(#d${uid})`}/>
      <path d="M23.05 42.47Q26.06 45.48 29.06 42.47L45.49 26.04Q46.06 25.48 46.62 26.04L49.56 28.98Q50.83 30.25 50.98 28.45L52.1 14.97Q52.24 13.28 50.55 13.42L37.07 14.54Q35.27 14.69 36.54 15.96L39.48 18.9Q40.04 19.46 39.48 20.03L23.05 36.46Q20.04 39.46 23.05 42.47Z" fill={`url(#d${uid})`}/>
      <path d="M22.6 41.84Q25.61 44.85 28.61 41.84L45.04 25.41Q45.61 24.85 46.17 25.41L49.11 28.35Q50.38 29.62 50.53 27.82L51.65 14.34Q51.79 12.65 50.1 12.79L36.62 13.91Q34.82 14.06 36.09 15.33L39.03 18.27Q39.59 18.83 39.03 19.4L22.6 35.83Q19.59 38.83 22.6 41.84Z" fill={`url(#d${uid})`}/>
      <path d="M22 41Q25.01 44.01 28.01 41L44.44 24.57Q45.01 24.01 45.57 24.57L48.51 27.51Q49.78 28.78 49.93 26.98L51.05 13.5Q51.19 11.81 49.5 11.95L36.02 13.07Q34.22 13.22 35.49 14.49L38.43 17.43Q38.99 17.99 38.43 18.56L22 34.99Q18.99 37.99 22 41Z" fill={`url(#b${uid})`}/>
      <path d="M22 41Q25.01 44.01 28.01 41L44.44 24.57Q45.01 24.01 45.57 24.57L48.51 27.51Q49.78 28.78 49.93 26.98L51.05 13.5Q51.19 11.81 49.5 11.95L36.02 13.07Q34.22 13.22 35.49 14.49L38.43 17.43Q38.99 17.99 38.43 18.56L22 34.99Q18.99 37.99 22 41Z" fill={`url(#s${uid})`}/>
      <path d="M22 41Q25.01 44.01 28.01 41L44.44 24.57Q45.01 24.01 45.57 24.57L48.51 27.51Q49.78 28.78 49.93 26.98L51.05 13.5Q51.19 11.81 49.5 11.95L36.02 13.07Q34.22 13.22 35.49 14.49L38.43 17.43Q38.99 17.99 38.43 18.56L22 34.99Q18.99 37.99 22 41Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M43.26 12.24A3.2 1.3 -45 1 0 38.74 16.76A3.2 1.3 -45 1 0 43.26 12.24Z" fill="#fff" opacity="0.85"/>
      <path d="M28.71 33.21A1 4 45 1 0 27.29 31.79A1 4 45 1 0 28.71 33.21Z" fill="#fff" opacity="0.55"/>
      </g>
    </svg>
  );
}

