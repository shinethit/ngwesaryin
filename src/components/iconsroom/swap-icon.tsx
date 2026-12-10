import { useId, type SVGProps } from "react";

// swap — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function SwapIcon({ size = 32, hue = 6, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-swap ${className}`}
      style={{ "--h": hue, "--h2": 205, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-swap{overflow:visible}.ki-swap *{transform-box:fill-box;transform-origin:center}.ki-swap [transform]{transform-box:view-box;transform-origin:0 0}.ki-swap:hover .ta,.ki-swap.ki-on .ta{animation:ki-swap-ta 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-swap:hover .tb,.ki-swap.ki-on .tb{animation:ki-swap-tb 1100ms cubic-bezier(.45,0,.25,1) 80ms;animation-fill-mode:both}.ki-swap:hover .sh,.ki-swap.ki-on .sh{animation:ki-swap-shd 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-swap-ta{0%,100%{transform:none}12%{transform:translateX(-4px) scale(.95,1.04)}34%{transform:translate(7px,2px) scale(1.1,.9)}50%{transform:translateX(-2px)}64%{transform:translateX(1px)}78%{transform:translateX(-.3px)}}@keyframes ki-swap-tb{0%,100%{transform:none}12%{transform:translateX(4px) scale(.95,1.04)}34%{transform:translate(-7px,-2px) scale(1.1,.9)}50%{transform:translateX(2px)}64%{transform:translateX(-1px)}78%{transform:translateX(.3px)}}@keyframes ki-swap-shd{0%,100%{transform:none}34%{transform:scaleX(1.1)}50%{transform:scaleX(.97)}}@media (prefers-reduced-motion:reduce){.ki-swap *{animation:none!important}}`}</style>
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
      <ellipse cx="33.5" cy="59" rx="24" ry="4" fill={`url(#sh${uid})`}/>
      <ellipse cx="32.8" cy="58.4" rx="13.02" ry="1.9" fill={`url(#sk${uid})`}/>
      </g>
      <g className="tb">
      <path d="M54.5 43.1Q54.5 38.85 50.25 38.85L24.3 38.85Q23.5 38.85 23.5 38.05L23.5 34.4Q23.5 32.6 22.15 33.79L12.78 41.98Q11.5 43.1 12.78 44.22L22.15 52.41Q23.5 53.6 23.5 51.8L23.5 48.15Q23.5 47.35 24.3 47.35L50.25 47.35Q54.5 47.35 54.5 43.1Z" fill={`url(#c${uid})`}/>
      <path d="M54.5 43.1Q54.5 38.85 50.25 38.85L24.3 38.85Q23.5 38.85 23.5 38.05L23.5 34.4Q23.5 32.6 22.15 33.79L12.78 41.98Q11.5 43.1 12.78 44.22L22.15 52.41Q23.5 53.6 23.5 51.8L23.5 48.15Q23.5 47.35 24.3 47.35L50.25 47.35Q54.5 47.35 54.5 43.1Z" fill="#000" opacity="0.32"/>
      <path d="M54.05 42.47Q54.05 38.22 49.8 38.22L23.85 38.22Q23.05 38.22 23.05 37.42L23.05 33.77Q23.05 31.97 21.7 33.16L12.33 41.35Q11.05 42.47 12.33 43.59L21.7 51.78Q23.05 52.97 23.05 51.17L23.05 47.52Q23.05 46.72 23.85 46.72L49.8 46.72Q54.05 46.72 54.05 42.47Z" fill={`url(#c${uid})`}/>
      <path d="M54.05 42.47Q54.05 38.22 49.8 38.22L23.85 38.22Q23.05 38.22 23.05 37.42L23.05 33.77Q23.05 31.97 21.7 33.16L12.33 41.35Q11.05 42.47 12.33 43.59L21.7 51.78Q23.05 52.97 23.05 51.17L23.05 47.52Q23.05 46.72 23.85 46.72L49.8 46.72Q54.05 46.72 54.05 42.47Z" fill="#000" opacity="0.32"/>
      <path d="M53.6 41.84Q53.6 37.59 49.35 37.59L23.4 37.59Q22.6 37.59 22.6 36.79L22.6 33.14Q22.6 31.34 21.25 32.53L11.88 40.72Q10.6 41.84 11.88 42.96L21.25 51.15Q22.6 52.34 22.6 50.54L22.6 46.89Q22.6 46.09 23.4 46.09L49.35 46.09Q53.6 46.09 53.6 41.84Z" fill={`url(#c${uid})`}/>
      <path d="M53.6 41.84Q53.6 37.59 49.35 37.59L23.4 37.59Q22.6 37.59 22.6 36.79L22.6 33.14Q22.6 31.34 21.25 32.53L11.88 40.72Q10.6 41.84 11.88 42.96L21.25 51.15Q22.6 52.34 22.6 50.54L22.6 46.89Q22.6 46.09 23.4 46.09L49.35 46.09Q53.6 46.09 53.6 41.84Z" fill="#000" opacity="0.32"/>
      <path d="M53 41Q53 36.75 48.75 36.75L22.8 36.75Q22 36.75 22 35.95L22 32.3Q22 30.5 20.65 31.69L11.28 39.88Q10 41 11.28 42.12L20.65 50.31Q22 51.5 22 49.7L22 46.05Q22 45.25 22.8 45.25L48.75 45.25Q53 45.25 53 41Z" fill={`url(#c${uid})`}/>
      <path d="M53 41Q53 36.75 48.75 36.75L22.8 36.75Q22 36.75 22 35.95L22 32.3Q22 30.5 20.65 31.69L11.28 39.88Q10 41 11.28 42.12L20.65 50.31Q22 51.5 22 49.7L22 46.05Q22 45.25 22.8 45.25L48.75 45.25Q53 45.25 53 41Z" fill={`url(#s${uid})`}/>
      <path d="M53 41Q53 36.75 48.75 36.75L22.8 36.75Q22 36.75 22 35.95L22 32.3Q22 30.5 20.65 31.69L11.28 39.88Q10 41 11.28 42.12L20.65 50.31Q22 51.5 22 49.7L22 46.05Q22 45.25 22.8 45.25L48.75 45.25Q53 45.25 53 41Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M35 38.6A5 0.9 0 1 0 25 38.6A5 0.9 0 1 0 35 38.6Z" fill="#fff" opacity="0.55"/>
      <path d="M15.92 34.39A2.5 1 -40 1 0 12.08 37.61A2.5 1 -40 1 0 15.92 34.39Z" fill="#fff" opacity="0.7"/>
      </g>
      <g className="ta">
      <path d="M12.5 23.1Q12.5 27.35 16.75 27.35L42.7 27.35Q43.5 27.35 43.5 28.15L43.5 31.8Q43.5 33.6 44.85 32.41L54.22 24.22Q55.5 23.1 54.22 21.98L44.85 13.79Q43.5 12.6 43.5 14.4L43.5 18.05Q43.5 18.85 42.7 18.85L16.75 18.85Q12.5 18.85 12.5 23.1Z" fill={`url(#d${uid})`}/>
      <path d="M12.05 22.47Q12.05 26.72 16.3 26.72L42.25 26.72Q43.05 26.72 43.05 27.52L43.05 31.17Q43.05 32.97 44.4 31.78L53.77 23.59Q55.05 22.47 53.77 21.35L44.4 13.16Q43.05 11.97 43.05 13.77L43.05 17.42Q43.05 18.22 42.25 18.22L16.3 18.22Q12.05 18.22 12.05 22.47Z" fill={`url(#d${uid})`}/>
      <path d="M11.6 21.84Q11.6 26.09 15.85 26.09L41.8 26.09Q42.6 26.09 42.6 26.89L42.6 30.54Q42.6 32.34 43.95 31.15L53.32 22.96Q54.6 21.84 53.32 20.72L43.95 12.53Q42.6 11.34 42.6 13.14L42.6 16.79Q42.6 17.59 41.8 17.59L15.85 17.59Q11.6 17.59 11.6 21.84Z" fill={`url(#d${uid})`}/>
      <path d="M11 21Q11 25.25 15.25 25.25L41.2 25.25Q42 25.25 42 26.05L42 29.7Q42 31.5 43.35 30.31L52.72 22.12Q54 21 52.72 19.88L43.35 11.69Q42 10.5 42 12.3L42 15.95Q42 16.75 41.2 16.75L15.25 16.75Q11 16.75 11 21Z" fill={`url(#b${uid})`}/>
      <path d="M11 21Q11 25.25 15.25 25.25L41.2 25.25Q42 25.25 42 26.05L42 29.7Q42 31.5 43.35 30.31L52.72 22.12Q54 21 52.72 19.88L43.35 11.69Q42 10.5 42 12.3L42 15.95Q42 16.75 41.2 16.75L15.25 16.75Q11 16.75 11 21Z" fill={`url(#s${uid})`}/>
      <path d="M11 21Q11 25.25 15.25 25.25L41.2 25.25Q42 25.25 42 26.05L42 29.7Q42 31.5 43.35 30.31L52.72 22.12Q54 21 52.72 19.88L43.35 11.69Q42 10.5 42 12.3L42 15.95Q42 16.75 41.2 16.75L15.25 16.75Q11 16.75 11 21Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M24 18.6A5 1 0 1 0 14 18.6A5 1 0 1 0 24 18.6Z" fill="#fff" opacity="0.75"/>
      <path d="M44.88 12.53A2.4 1 -55 1 0 42.12 16.47A2.4 1 -55 1 0 44.88 12.53Z" fill="#fff" opacity="0.85"/>
      </g>
    </svg>
  );
}

