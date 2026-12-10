import { useId, type SVGProps } from "react";

// expand — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function ExpandIcon({ size = 32, hue = 312, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-expand ${className}`}
      style={{ "--h": hue, "--h2": hue, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-expand{overflow:visible}.ki-expand *{transform-box:fill-box;transform-origin:center}.ki-expand [transform]{transform-box:view-box;transform-origin:0 0}.ki-expand:hover .e1,.ki-expand.ki-on .e1{animation:ki-expand-e1 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-expand:hover .e2,.ki-expand.ki-on .e2{animation:ki-expand-e2 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-expand:hover .e3,.ki-expand.ki-on .e3{animation:ki-expand-e3 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-expand:hover .e4,.ki-expand.ki-on .e4{animation:ki-expand-e4 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-expand:hover .wn,.ki-expand.ki-on .wn{animation:ki-expand-wn 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-expand:hover .sh,.ki-expand.ki-on .sh{animation:ki-expand-shd 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-expand-e1{0%,100%{transform:none}12%{transform:translate(3px,3px)}34%{transform:translate(-3.5px,-3.5px)}50%{transform:translate(1px,1px)}64%{transform:translate(-.4px,-.4px)}}@keyframes ki-expand-e2{0%,100%{transform:none}12%{transform:translate(-3px,3px)}34%{transform:translate(3.5px,-3.5px)}50%{transform:translate(-1px,1px)}64%{transform:translate(.4px,-.4px)}}@keyframes ki-expand-e3{0%,100%{transform:none}12%{transform:translate(3px,-3px)}34%{transform:translate(-3.5px,3.5px)}50%{transform:translate(1px,-1px)}64%{transform:translate(-.4px,.4px)}}@keyframes ki-expand-e4{0%,100%{transform:none}12%{transform:translate(-3px,-3px)}34%{transform:translate(3.5px,3.5px)}50%{transform:translate(-1px,-1px)}64%{transform:translate(.4px,.4px)}}@keyframes ki-expand-wn{0%,100%{transform:none}12%{transform:scale(.8)}34%{transform:scale(1.3)}50%{transform:scale(.93)}64%{transform:scale(1.04)}80%{transform:scale(.99)}}@keyframes ki-expand-shd{0%,100%{transform:none}12%{transform:scaleX(.88)}34%{transform:scaleX(1.14)}50%{transform:scaleX(.97)}}@media (prefers-reduced-motion:reduce){.ki-expand *{animation:none!important}}`}</style>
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
      <ellipse cx="33.5" cy="59" rx="21" ry="4" fill={`url(#sh${uid})`}/>
      <ellipse cx="32.8" cy="58.4" rx="11.16" ry="1.9" fill={`url(#sk${uid})`}/>
      </g>
      <g className="e1">
      <path d="M25.5 25.1Q28.15 22.45 25.5 19.8L20.72 15.01Q20.15 14.45 20.72 13.88L22.59 12.01Q23.86 10.74 22.06 10.69L12.48 10.43Q10.78 10.38 10.83 12.08L11.09 21.66Q11.14 23.46 12.41 22.19L14.28 20.32Q14.85 19.75 15.41 20.32L20.2 25.1Q22.85 27.75 25.5 25.1Z" fill={`url(#d${uid})`}/>
      <path d="M25.05 24.47Q27.7 21.82 25.05 19.17L20.27 14.38Q19.7 13.82 20.27 13.25L22.14 11.38Q23.41 10.11 21.61 10.06L12.03 9.8Q10.33 9.75 10.38 11.45L10.64 21.03Q10.69 22.83 11.96 21.56L13.83 19.69Q14.4 19.12 14.96 19.69L19.75 24.47Q22.4 27.12 25.05 24.47Z" fill={`url(#d${uid})`}/>
      <path d="M24.6 23.84Q27.25 21.19 24.6 18.54L19.82 13.75Q19.25 13.19 19.82 12.62L21.69 10.75Q22.96 9.48 21.16 9.43L11.58 9.17Q9.88 9.12 9.93 10.82L10.19 20.4Q10.24 22.2 11.51 20.93L13.38 19.06Q13.95 18.49 14.51 19.06L19.3 23.84Q21.95 26.49 24.6 23.84Z" fill={`url(#d${uid})`}/>
      <path d="M24 23Q26.65 20.35 24 17.7L19.22 12.91Q18.65 12.35 19.22 11.78L21.09 9.91Q22.36 8.64 20.56 8.59L10.98 8.33Q9.28 8.28 9.33 9.98L9.59 19.56Q9.64 21.36 10.91 20.09L12.78 18.22Q13.35 17.65 13.91 18.22L18.7 23Q21.35 25.65 24 23Z" fill={`url(#b${uid})`}/>
      <path d="M24 23Q26.65 20.35 24 17.7L19.22 12.91Q18.65 12.35 19.22 11.78L21.09 9.91Q22.36 8.64 20.56 8.59L10.98 8.33Q9.28 8.28 9.33 9.98L9.59 19.56Q9.64 21.36 10.91 20.09L12.78 18.22Q13.35 17.65 13.91 18.22L18.7 23Q21.35 25.65 24 23Z" fill={`url(#s${uid})`}/>
      <path d="M24 23Q26.65 20.35 24 17.7L19.22 12.91Q18.65 12.35 19.22 11.78L21.09 9.91Q22.36 8.64 20.56 8.59L10.98 8.33Q9.28 8.28 9.33 9.98L9.59 19.56Q9.64 21.36 10.91 20.09L12.78 18.22Q13.35 17.65 13.91 18.22L18.7 23Q21.35 25.65 24 23Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M14.34 12.16A2.6 1 -45 1 0 10.66 15.84A2.6 1 -45 1 0 14.34 12.16Z" fill="#fff" opacity="0.85"/>
      </g>
      <g className="e2">
      <path d="M41.5 25.1Q44.15 27.75 46.8 25.1L51.59 20.32Q52.15 19.75 52.72 20.32L54.59 22.19Q55.86 23.46 55.91 21.66L56.17 12.08Q56.22 10.38 54.52 10.43L44.94 10.69Q43.14 10.74 44.41 12.01L46.28 13.88Q46.85 14.45 46.28 15.01L41.5 19.8Q38.85 22.45 41.5 25.1Z" fill={`url(#d${uid})`}/>
      <path d="M41.05 24.47Q43.7 27.12 46.35 24.47L51.14 19.69Q51.7 19.12 52.27 19.69L54.14 21.56Q55.41 22.83 55.46 21.03L55.72 11.45Q55.77 9.75 54.07 9.8L44.49 10.06Q42.69 10.11 43.96 11.38L45.83 13.25Q46.4 13.82 45.83 14.38L41.05 19.17Q38.4 21.82 41.05 24.47Z" fill={`url(#d${uid})`}/>
      <path d="M40.6 23.84Q43.25 26.49 45.9 23.84L50.69 19.06Q51.25 18.49 51.82 19.06L53.69 20.93Q54.96 22.2 55.01 20.4L55.27 10.82Q55.32 9.12 53.62 9.17L44.04 9.43Q42.24 9.48 43.51 10.75L45.38 12.62Q45.95 13.19 45.38 13.75L40.6 18.54Q37.95 21.19 40.6 23.84Z" fill={`url(#d${uid})`}/>
      <path d="M40 23Q42.65 25.65 45.3 23L50.09 18.22Q50.65 17.65 51.22 18.22L53.09 20.09Q54.36 21.36 54.41 19.56L54.67 9.98Q54.72 8.28 53.02 8.33L43.44 8.59Q41.64 8.64 42.91 9.91L44.78 11.78Q45.35 12.35 44.78 12.91L40 17.7Q37.35 20.35 40 23Z" fill={`url(#b${uid})`}/>
      <path d="M40 23Q42.65 25.65 45.3 23L50.09 18.22Q50.65 17.65 51.22 18.22L53.09 20.09Q54.36 21.36 54.41 19.56L54.67 9.98Q54.72 8.28 53.02 8.33L43.44 8.59Q41.64 8.64 42.91 9.91L44.78 11.78Q45.35 12.35 44.78 12.91L40 17.7Q37.35 20.35 40 23Z" fill={`url(#s${uid})`}/>
      <path d="M40 23Q42.65 25.65 45.3 23L50.09 18.22Q50.65 17.65 51.22 18.22L53.09 20.09Q54.36 21.36 54.41 19.56L54.67 9.98Q54.72 8.28 53.02 8.33L43.44 8.59Q41.64 8.64 42.91 9.91L44.78 11.78Q45.35 12.35 44.78 12.91L40 17.7Q37.35 20.35 40 23Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M48.2 12.7A2.4 0.9 45 1 0 44.8 9.3A2.4 0.9 45 1 0 48.2 12.7Z" fill="#fff" opacity="0.7"/>
      </g>
      <g className="e3">
      <path d="M25.5 41.1Q22.85 38.45 20.2 41.1L15.41 45.88Q14.85 46.45 14.28 45.88L12.41 44.01Q11.14 42.74 11.09 44.54L10.83 54.12Q10.78 55.82 12.48 55.77L22.06 55.51Q23.86 55.46 22.59 54.19L20.72 52.32Q20.15 51.75 20.72 51.19L25.5 46.4Q28.15 43.75 25.5 41.1Z" fill={`url(#d${uid})`}/>
      <path d="M25.05 40.47Q22.4 37.82 19.75 40.47L14.96 45.25Q14.4 45.82 13.83 45.25L11.96 43.38Q10.69 42.11 10.64 43.91L10.38 53.49Q10.33 55.19 12.03 55.14L21.61 54.88Q23.41 54.83 22.14 53.56L20.27 51.69Q19.7 51.12 20.27 50.56L25.05 45.77Q27.7 43.12 25.05 40.47Z" fill={`url(#d${uid})`}/>
      <path d="M24.6 39.84Q21.95 37.19 19.3 39.84L14.51 44.62Q13.95 45.19 13.38 44.62L11.51 42.75Q10.24 41.48 10.19 43.28L9.93 52.86Q9.88 54.56 11.58 54.51L21.16 54.25Q22.96 54.2 21.69 52.93L19.82 51.06Q19.25 50.49 19.82 49.93L24.6 45.14Q27.25 42.49 24.6 39.84Z" fill={`url(#d${uid})`}/>
      <path d="M24 39Q21.35 36.35 18.7 39L13.91 43.78Q13.35 44.35 12.78 43.78L10.91 41.91Q9.64 40.64 9.59 42.44L9.33 52.02Q9.28 53.72 10.98 53.67L20.56 53.41Q22.36 53.36 21.09 52.09L19.22 50.22Q18.65 49.65 19.22 49.09L24 44.3Q26.65 41.65 24 39Z" fill={`url(#b${uid})`}/>
      <path d="M24 39Q21.35 36.35 18.7 39L13.91 43.78Q13.35 44.35 12.78 43.78L10.91 41.91Q9.64 40.64 9.59 42.44L9.33 52.02Q9.28 53.72 10.98 53.67L20.56 53.41Q22.36 53.36 21.09 52.09L19.22 50.22Q18.65 49.65 19.22 49.09L24 44.3Q26.65 41.65 24 39Z" fill={`url(#s${uid})`}/>
      <path d="M24 39Q21.35 36.35 18.7 39L13.91 43.78Q13.35 44.35 12.78 43.78L10.91 41.91Q9.64 40.64 9.59 42.44L9.33 52.02Q9.28 53.72 10.98 53.67L20.56 53.41Q22.36 53.36 21.09 52.09L19.22 50.22Q18.65 49.65 19.22 49.09L24 44.3Q26.65 41.65 24 39Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M13.56 47.56A2.2 0.8 45 1 0 10.44 44.44A2.2 0.8 45 1 0 13.56 47.56Z" fill="#fff" opacity="0.6"/>
      </g>
      <g className="e4">
      <path d="M41.5 41.1Q38.85 43.75 41.5 46.4L46.28 51.19Q46.85 51.75 46.28 52.32L44.41 54.19Q43.14 55.46 44.94 55.51L54.52 55.77Q56.22 55.82 56.17 54.12L55.91 44.54Q55.86 42.74 54.59 44.01L52.72 45.88Q52.15 46.45 51.59 45.88L46.8 41.1Q44.15 38.45 41.5 41.1Z" fill={`url(#d${uid})`}/>
      <path d="M41.05 40.47Q38.4 43.12 41.05 45.77L45.83 50.56Q46.4 51.12 45.83 51.69L43.96 53.56Q42.69 54.83 44.49 54.88L54.07 55.14Q55.77 55.19 55.72 53.49L55.46 43.91Q55.41 42.11 54.14 43.38L52.27 45.25Q51.7 45.82 51.14 45.25L46.35 40.47Q43.7 37.82 41.05 40.47Z" fill={`url(#d${uid})`}/>
      <path d="M40.6 39.84Q37.95 42.49 40.6 45.14L45.38 49.93Q45.95 50.49 45.38 51.06L43.51 52.93Q42.24 54.2 44.04 54.25L53.62 54.51Q55.32 54.56 55.27 52.86L55.01 43.28Q54.96 41.48 53.69 42.75L51.82 44.62Q51.25 45.19 50.69 44.62L45.9 39.84Q43.25 37.19 40.6 39.84Z" fill={`url(#d${uid})`}/>
      <path d="M40 39Q37.35 41.65 40 44.3L44.78 49.09Q45.35 49.65 44.78 50.22L42.91 52.09Q41.64 53.36 43.44 53.41L53.02 53.67Q54.72 53.72 54.67 52.02L54.41 42.44Q54.36 40.64 53.09 41.91L51.22 43.78Q50.65 44.35 50.09 43.78L45.3 39Q42.65 36.35 40 39Z" fill={`url(#b${uid})`}/>
      <path d="M40 39Q37.35 41.65 40 44.3L44.78 49.09Q45.35 49.65 44.78 50.22L42.91 52.09Q41.64 53.36 43.44 53.41L53.02 53.67Q54.72 53.72 54.67 52.02L54.41 42.44Q54.36 40.64 53.09 41.91L51.22 43.78Q50.65 44.35 50.09 43.78L45.3 39Q42.65 36.35 40 39Z" fill={`url(#s${uid})`}/>
      <path d="M40 39Q37.35 41.65 40 44.3L44.78 49.09Q45.35 49.65 44.78 50.22L42.91 52.09Q41.64 53.36 43.44 53.41L53.02 53.67Q54.72 53.72 54.67 52.02L54.41 42.44Q54.36 40.64 53.09 41.91L51.22 43.78Q50.65 44.35 50.09 43.78L45.3 39Q42.65 36.35 40 39Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      </g>
      <g className="wn">
      <path d="M28.1 22.5h9a6.5 6.5 0 0 1 6.5 6.5v9a6.5 6.5 0 0 1 -6.5 6.5h-9a6.5 6.5 0 0 1 -6.5 -6.5v-9a6.5 6.5 0 0 1 6.5 -6.5Z" fill={`url(#k${uid})`}/>
      <path d="M27.5 20h9a6.5 6.5 0 0 1 6.5 6.5v9a6.5 6.5 0 0 1 -6.5 6.5h-9a6.5 6.5 0 0 1 -6.5 -6.5v-9a6.5 6.5 0 0 1 6.5 -6.5Z" fill={`url(#w${uid})`}/>
      <path d="M27.5 20h9a6.5 6.5 0 0 1 6.5 6.5v9a6.5 6.5 0 0 1 -6.5 6.5h-9a6.5 6.5 0 0 1 -6.5 -6.5v-9a6.5 6.5 0 0 1 6.5 -6.5Z" fill={`url(#s${uid})`}/>
      <path d="M27.5 20h9a6.5 6.5 0 0 1 6.5 6.5v9a6.5 6.5 0 0 1 -6.5 6.5h-9a6.5 6.5 0 0 1 -6.5 -6.5v-9a6.5 6.5 0 0 1 6.5 -6.5Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M29 24.5h6a3.5 3.5 0 0 1 3.5 3.5v6a3.5 3.5 0 0 1 -3.5 3.5h-6a3.5 3.5 0 0 1 -3.5 -3.5v-6a3.5 3.5 0 0 1 3.5 -3.5Z" style={{ fill: "oklch(.88 .06 var(--h))" }}/>
      <path d="M29.5 22.6A3 0.9 0 1 0 23.5 22.6A3 0.9 0 1 0 29.5 22.6Z" fill="#fff" opacity="0.9"/>
      </g>
    </svg>
  );
}

