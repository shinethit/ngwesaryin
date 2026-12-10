import { useId, type SVGProps } from "react";

// moon — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function MoonIcon({ size = 32, hue = 262, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-moon ${className}`}
      style={{ "--h": hue, "--h2": 85, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-moon{overflow:visible}.ki-moon *{transform-box:fill-box;transform-origin:center}.ki-moon [transform]{transform-box:view-box;transform-origin:0 0}.ki-moon:hover .mn,.ki-moon.ki-on .mn{animation:ki-moon-rock 1300ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-moon:hover .s1,.ki-moon.ki-on .s1{animation:ki-moon-tw 1000ms cubic-bezier(.22,1,.36,1) 200ms;animation-fill-mode:both}.ki-moon:hover .s2,.ki-moon.ki-on .s2{animation:ki-moon-tw 1000ms cubic-bezier(.22,1,.36,1) 400ms;animation-fill-mode:both}@keyframes ki-moon-rock{0%,100%{transform:none}14%{transform:rotate(9deg)}46%{transform:rotate(-17deg) translateY(-2px)}70%{transform:rotate(5deg)}86%{transform:rotate(-1.5deg)}}@keyframes ki-moon-tw{0%,100%{transform:none}30%{transform:scale(0) rotate(-40deg)}60%{transform:scale(1.4) rotate(15deg)}}@media (prefers-reduced-motion:reduce){.ki-moon *{animation:none!important}}`}</style>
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
      <ellipse cx="31.5" cy="59" rx="17" ry="4" fill={`url(#sh${uid})`}/>
      <ellipse cx="30.8" cy="58.4" rx="8.68" ry="1.9" fill={`url(#sk${uid})`}/>
      </g>
      <g className="s1">
      <path d="M50 7Q50.8 11.2 55 12Q50.8 12.8 50 17Q49.2 12.8 45 12Q49.2 11.2 50 7Z" fill={`url(#c${uid})`}/>
      </g>
      <g className="s2">
      <path d="M56 23Q56.48 25.52 59 26Q56.48 26.48 56 29Q55.52 26.48 53 26Q55.52 25.52 56 23Z" fill={`url(#c${uid})`}/>
      </g>
      <g className="mn">
      <path d="M36.5 7.5a23.5 23.5 0 1 0 19 33.6A19.5 19.5 0 0 1 36.5 7.5z" fill={`url(#b${uid})`}/>
      <path d="M36.5 7.5a23.5 23.5 0 1 0 19 33.6A19.5 19.5 0 0 1 36.5 7.5z" fill={`url(#s${uid})`}/>
      <path d="M36.5 7.5a23.5 23.5 0 1 0 19 33.6A19.5 19.5 0 0 1 36.5 7.5z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M18.8 40a3.2 3.2 0 1 0 6.4 0a3.2 3.2 0 1 0 -6.4 0Z" fill={`url(#d${uid})`} opacity=".55"/>
      <path d="M18.8 40a3.2 3.2 0 1 0 6.4 0a3.2 3.2 0 1 0 -6.4 0Z" fill={`url(#s${uid})`} opacity=".55"/>
      <path d="M18.8 40a3.2 3.2 0 1 0 6.4 0a3.2 3.2 0 1 0 -6.4 0Z" stroke={`url(#r${uid})`} strokeWidth="1" opacity=".55"/>
      <path d="M28 47.5a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z" fill={`url(#d${uid})`} opacity=".5"/>
      <path d="M28 47.5a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z" fill={`url(#s${uid})`} opacity=".5"/>
      <path d="M28 47.5a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z" stroke={`url(#r${uid})`} strokeWidth="1" opacity=".5"/>
      <path d="M16.2 29a1.8 1.8 0 1 0 3.6 0a1.8 1.8 0 1 0 -3.6 0Z" fill={`url(#d${uid})`} opacity=".5"/>
      <path d="M16.2 29a1.8 1.8 0 1 0 3.6 0a1.8 1.8 0 1 0 -3.6 0Z" fill={`url(#s${uid})`} opacity=".5"/>
      <path d="M16.2 29a1.8 1.8 0 1 0 3.6 0a1.8 1.8 0 1 0 -3.6 0Z" stroke={`url(#r${uid})`} strokeWidth="1" opacity=".5"/>
      <path d="M21.89 15.55A4.5 2 -50 1 0 16.11 22.45A4.5 2 -50 1 0 21.89 15.55Z" fill="#fff" opacity="0.75"/>
      </g>
    </svg>
  );
}

