import { useId, type SVGProps } from "react";

// guitar — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function GuitarIcon({ size = 32, hue = 15, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-guitar ${className}`}
      style={{ "--h": hue, "--h2": 48, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-guitar{overflow:visible}.ki-guitar *{transform-box:fill-box;transform-origin:center}.ki-guitar [transform]{transform-box:view-box;transform-origin:0 0}.ki-guitar .gt{transform-origin:30% 85%}.ki-guitar .n1,.ki-guitar .n2{opacity:0}.ki-guitar:hover .gt,.ki-guitar.ki-on .gt{animation:ki-guitar-gt 1200ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-guitar:hover .sg,.ki-guitar.ki-on .sg{animation:ki-guitar-vib 550ms linear 300ms;animation-fill-mode:both}.ki-guitar:hover .n1,.ki-guitar.ki-on .n1{animation:ki-guitar-nt 750ms cubic-bezier(.22,1,.36,1) 320ms;animation-fill-mode:both}.ki-guitar:hover .n2,.ki-guitar.ki-on .n2{animation:ki-guitar-nt 750ms cubic-bezier(.22,1,.36,1) 440ms;animation-fill-mode:both}.ki-guitar:hover .sh,.ki-guitar.ki-on .sh{animation:ki-guitar-shd 1200ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-guitar-gt{0%,100%{transform:none}12%{transform:rotate(-6deg) scale(.97)}26%{transform:rotate(5deg) scale(1.04,.97)}40%{transform:rotate(-3deg)}54%{transform:rotate(2deg)}68%{transform:rotate(-.8deg)}82%{transform:none}}@keyframes ki-guitar-vib{0%,100%{transform:none}8%,40%,72%{transform:translate(.6px,-.5px)}16%,48%,80%{transform:translate(-.6px,.5px)}24%,56%{transform:translate(.45px,-.4px)}32%,64%{transform:translate(-.45px,.4px)}}@keyframes ki-guitar-nt{0%{opacity:0;transform:translate(6px,10px) scale(.4)}25%{opacity:1}100%{opacity:0;transform:translate(-2px,-8px) scale(1.05) rotate(-12deg)}}@keyframes ki-guitar-shd{0%,100%{transform:none}12%{transform:scaleX(.94)}26%{transform:scaleX(1.06)}}@media (prefers-reduced-motion:reduce){.ki-guitar *{animation:none!important}}`}</style>
      <defs>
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
      <radialGradient id={`q${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "#5b5d66" }}/>
      <stop offset="0.4" style={{ stopColor: "#34363d" }}/>
      <stop offset="0.8" style={{ stopColor: "#1d1e23" }}/>
      <stop offset="1" style={{ stopColor: "#2c2d33" }}/>
      </radialGradient>
      <radialGradient id={`mr${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "#ffffff" }}/>
      <stop offset="0.25" style={{ stopColor: "#e3e6ea" }}/>
      <stop offset="0.5" style={{ stopColor: "#9aa0a9" }}/>
      <stop offset="0.7" style={{ stopColor: "#eef0f3" }}/>
      <stop offset="0.88" style={{ stopColor: "#6b717b" }}/>
      <stop offset="1" style={{ stopColor: "#9ca2ab" }}/>
      </radialGradient>
      <linearGradient id={`mx${uid}`} x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor="#6d737d"/>
      <stop offset=".22" stopColor="#eef0f3"/>
      <stop offset=".42" stopColor="#a4aab3"/>
      <stop offset=".66" stopColor="#fafbfc"/>
      <stop offset="1" stopColor="#5e646e"/>
      </linearGradient>
      <linearGradient id={`o${uid}`} x1="0" y1="0" x2="1" y2=".3">
      <stop offset="0" stopColor="#d9a46c"/>
      <stop offset=".5" stopColor="#b47640"/>
      <stop offset="1" stopColor="#7f4c24"/>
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
      <ellipse cx="25.5" cy="59" rx="18" ry="4" fill={`url(#sh${uid})`}/>
      <ellipse cx="24.8" cy="58.4" rx="9.3" ry="1.9" fill={`url(#sk${uid})`}/>
      </g>
      <g className="n1">
      <path d="M11.7 18a2.3 2.3 0 1 0 4.6 0a2.3 2.3 0 1 0 -4.6 0Z" fill={`url(#c${uid})`}/>
      <path d="M11.7 18a2.3 2.3 0 1 0 4.6 0a2.3 2.3 0 1 0 -4.6 0Z" fill={`url(#s${uid})`}/>
      <path d="M11.7 18a2.3 2.3 0 1 0 4.6 0a2.3 2.3 0 1 0 -4.6 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M16 18V10.5l3 1.4" style={{ stroke: "oklch(.7 .16 var(--h2))" }} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      </g>
      <g className="n2">
      <path d="M7.1 27a1.9 1.9 0 1 0 3.8 0a1.9 1.9 0 1 0 -3.8 0Z" fill={`url(#c${uid})`}/>
      <path d="M7.1 27a1.9 1.9 0 1 0 3.8 0a1.9 1.9 0 1 0 -3.8 0Z" fill={`url(#s${uid})`}/>
      <path d="M7.1 27a1.9 1.9 0 1 0 3.8 0a1.9 1.9 0 1 0 -3.8 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M10.7 27v-6" style={{ stroke: "oklch(.7 .16 var(--h2))" }} strokeWidth="1.3" strokeLinecap="round"/>
      </g>
      <g className="gt">
      <path d="M42.98 7.01a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0 -2.8 0Z" fill={`url(#mr${uid})`}/>
      <path d="M42.98 7.01a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0 -2.8 0Z" fill={`url(#s${uid})`}/>
      <path d="M42.98 7.01a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0 -2.8 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M50.64 13.43a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0 -2.8 0Z" fill={`url(#mr${uid})`}/>
      <path d="M50.64 13.43a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0 -2.8 0Z" fill={`url(#s${uid})`}/>
      <path d="M50.64 13.43a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0 -2.8 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M45.55 3.94a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0 -2.8 0Z" fill={`url(#mr${uid})`}/>
      <path d="M45.55 3.94a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0 -2.8 0Z" fill={`url(#s${uid})`}/>
      <path d="M45.55 3.94a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0 -2.8 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M53.21 10.37a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0 -2.8 0Z" fill={`url(#mr${uid})`}/>
      <path d="M53.21 10.37a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0 -2.8 0Z" fill={`url(#s${uid})`}/>
      <path d="M53.21 10.37a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0 -2.8 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M44.31 10.21L48.9 14.06L55.45 7.81L49.33 2.67Z" fill={`url(#o${uid})`}/>
      <path d="M44.31 10.21L48.9 14.06L55.45 7.81L49.33 2.67Z" fill={`url(#s${uid})`}/>
      <path d="M44.31 10.21L48.9 14.06L55.45 7.81L49.33 2.67Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M32.29 39.28L32.63 40.97L32.71 42.68L32.54 44.39L32.12 46.06L31.45 47.64L30.55 49.11L29.45 50.43L28.16 51.56L26.71 52.49L25.15 53.2L23.49 53.67L21.79 53.88L20.07 53.84L18.38 53.54L16.75 52.99L15.22 52.21L13.82 51.2L12.59 50L11.55 48.63L10.73 47.12L10.14 45.51L9.8 43.83L9.72 42.11L9.89 40.4L10.31 38.73L10.98 37.15L11.88 35.68L12.98 34.37L14.27 33.23L15.71 32.3L17.28 31.59L18.93 31.12L20.64 30.91L22.36 30.95L22.36 30.95L22.48 29.47L22.86 28.03L23.48 26.68L24.33 25.46L25.37 24.41L26.59 23.55L27.93 22.92L29.36 22.54L30.84 22.4L32.32 22.53L33.76 22.91L35.1 23.54L36.32 24.39L37.37 25.44L38.22 26.66L38.85 28.01L39.23 29.44L39.36 30.92L39.22 32.4L38.84 33.83L38.2 35.18L37.35 36.39L36.29 37.44L35.07 38.28L33.73 38.91L32.29 39.28Z" fill={`url(#d${uid})`}/>
      <path d="M32.29 39.28L32.63 40.97L32.71 42.68L32.54 44.39L32.12 46.06L31.45 47.64L30.55 49.11L29.45 50.43L28.16 51.56L26.71 52.49L25.15 53.2L23.49 53.67L21.79 53.88L20.07 53.84L18.38 53.54L16.75 52.99L15.22 52.21L13.82 51.2L12.59 50L11.55 48.63L10.73 47.12L10.14 45.51L9.8 43.83L9.72 42.11L9.89 40.4L10.31 38.73L10.98 37.15L11.88 35.68L12.98 34.37L14.27 33.23L15.71 32.3L17.28 31.59L18.93 31.12L20.64 30.91L22.36 30.95L22.36 30.95L22.48 29.47L22.86 28.03L23.48 26.68L24.33 25.46L25.37 24.41L26.59 23.55L27.93 22.92L29.36 22.54L30.84 22.4L32.32 22.53L33.76 22.91L35.1 23.54L36.32 24.39L37.37 25.44L38.22 26.66L38.85 28.01L39.23 29.44L39.36 30.92L39.22 32.4L38.84 33.83L38.2 35.18L37.35 36.39L36.29 37.44L35.07 38.28L33.73 38.91L32.29 39.28Z" fill={`url(#s${uid})`}/>
      <path d="M32.29 39.28L32.63 40.97L32.71 42.68L32.54 44.39L32.12 46.06L31.45 47.64L30.55 49.11L29.45 50.43L28.16 51.56L26.71 52.49L25.15 53.2L23.49 53.67L21.79 53.88L20.07 53.84L18.38 53.54L16.75 52.99L15.22 52.21L13.82 51.2L12.59 50L11.55 48.63L10.73 47.12L10.14 45.51L9.8 43.83L9.72 42.11L9.89 40.4L10.31 38.73L10.98 37.15L11.88 35.68L12.98 34.37L14.27 33.23L15.71 32.3L17.28 31.59L18.93 31.12L20.64 30.91L22.36 30.95L22.36 30.95L22.48 29.47L22.86 28.03L23.48 26.68L24.33 25.46L25.37 24.41L26.59 23.55L27.93 22.92L29.36 22.54L30.84 22.4L32.32 22.53L33.76 22.91L35.1 23.54L36.32 24.39L37.37 25.44L38.22 26.66L38.85 28.01L39.23 29.44L39.36 30.92L39.22 32.4L38.84 33.83L38.2 35.18L37.35 36.39L36.29 37.44L35.07 38.28L33.73 38.91L32.29 39.28Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M22.53 30.71A3.8 1.6 -50 1 0 17.65 36.53A3.8 1.6 -50 1 0 22.53 30.71Z" fill="#fff" opacity="0.7"/>
      <path d="M31.52 23.11A2.4 1 -50 1 0 28.44 26.79A2.4 1 -50 1 0 31.52 23.11Z" fill="#fff" opacity="0.6"/>
      <path d="M25.51 31.67a4.7 4.7 0 1 0 9.4 0a4.7 4.7 0 1 0 -9.4 0Z" fill={`url(#mr${uid})`}/>
      <path d="M25.51 31.67a4.7 4.7 0 1 0 9.4 0a4.7 4.7 0 1 0 -9.4 0Z" fill={`url(#s${uid})`}/>
      <path d="M25.51 31.67a4.7 4.7 0 1 0 9.4 0a4.7 4.7 0 1 0 -9.4 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M26.61 31.67a3.6 3.6 0 1 0 7.2 0a3.6 3.6 0 1 0 -7.2 0Z" fill={`url(#q${uid})`}/>
      <path d="M32.16 25.47L35.99 28.68L48.84 13.36L45.01 10.15Z" fill={`url(#q${uid})`}/>
      <path d="M32.16 25.47L35.99 28.68L48.84 13.36L45.01 10.15Z" fill={`url(#s${uid})`}/>
      <path d="M32.16 25.47L35.99 28.68L48.84 13.36L45.01 10.15Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M34.41 22.79L38.24 26M36.66 20.1L40.49 23.32M38.9 17.42L42.74 20.64M40.83 15.12L44.66 18.34M42.76 12.83L46.59 16.04" stroke={`url(#mx${uid})`} strokeWidth=".8"/>
      <path d="M15.39 40.77L23.82 47.84L22.21 49.76L13.79 42.69Z" fill={`url(#q${uid})`}/>
      <path d="M15.39 40.77L23.82 47.84L22.21 49.76L13.79 42.69Z" fill={`url(#s${uid})`}/>
      <path d="M15.39 40.77L23.82 47.84L22.21 49.76L13.79 42.69Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <g className="sg">
      <path d="M17.78 44.47L45.61 11.3M18.77 45.31L46.61 12.14M19.77 46.14L47.6 12.97" stroke="#fff" strokeOpacity=".85" strokeWidth=".55"/>
      </g>
      <path d="M44.31 10.21L48.9 14.06" stroke="#f4efe4" strokeWidth="1.1"/>
      </g>
    </svg>
  );
}

