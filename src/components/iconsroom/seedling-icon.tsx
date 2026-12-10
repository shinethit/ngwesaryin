import { useId, type SVGProps } from "react";

// seedling — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function SeedlingIcon({ size = 32, hue = 148, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-seedling ${className}`}
      style={{ "--h": hue, "--h2": 126, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-seedling{overflow:visible}.ki-seedling *{transform-box:fill-box;transform-origin:center}.ki-seedling [transform]{transform-box:view-box;transform-origin:0 0}.ki-seedling .shoot{transform-box:view-box;transform-origin:32px 45px}.ki-seedling:hover .shoot,.ki-seedling.ki-on .shoot{animation:ki-seedling-shoot 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-seedling-shoot{0%,100%{transform:none}12%{transform:scale(1.04,0.85)}40%{transform:scale(0.96,1.13) rotate(4deg)}62%{transform:rotate(-3deg)}80%{transform:rotate(1deg)}}@media (prefers-reduced-motion:reduce){.ki-seedling *{animation:none!important}}`}</style>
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
      <ellipse cx="33.5" cy="59" rx="21" ry="4" fill={`url(#sh${uid})`}/>
      <ellipse cx="32.8" cy="58.4" rx="11.16" ry="1.9" fill={`url(#sk${uid})`}/>
      </g>
      <path d="M10 54q5-14 17-12 9-6 18 0 8 2 10 12Z" fill={`url(#o${uid})`}/>
      <path d="M10 54q5-14 17-12 9-6 18 0 8 2 10 12Z" fill={`url(#s${uid})`}/>
      <path d="M10 54q5-14 17-12 9-6 18 0 8 2 10 12Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <g className="shoot">
      <path d="M30 23L30 46A2 2 0 0 0 34 46L34 23A2 2 0 0 0 30 23Z" fill={`url(#d${uid})`}/>
      <path d="M30 23L30 46A2 2 0 0 0 34 46L34 23A2 2 0 0 0 30 23Z" fill={`url(#s${uid})`}/>
      <path d="M30 23L30 46A2 2 0 0 0 34 46L34 23A2 2 0 0 0 30 23Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M32 34Q8 34 9 17q18-3 23 17Z" fill={`url(#b${uid})`}/>
      <path d="M32 34Q8 34 9 17q18-3 23 17Z" fill={`url(#s${uid})`}/>
      <path d="M32 34Q8 34 9 17q18-3 23 17Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M32 26Q34 8 55 9q-2 17-23 17Z" fill={`url(#c${uid})`}/>
      <path d="M32 26Q34 8 55 9q-2 17-23 17Z" fill={`url(#s${uid})`}/>
      <path d="M32 26Q34 8 55 9q-2 17-23 17Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      </g>
    </svg>
  );
}

