import { useId, type SVGProps } from "react";

// calculator — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function CalculatorIcon({ size = 32, hue = 210, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-calculator ${className}`}
      style={{ "--h": hue, "--h2": 66, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-calculator{overflow:visible}.ki-calculator *{transform-box:fill-box;transform-origin:center}.ki-calculator [transform]{transform-box:view-box;transform-origin:0 0}.ki-calculator:hover .equals,.ki-calculator.ki-on .equals{animation:ki-calculator-equals 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-calculator-equals{0%,100%{transform:none}12%{transform:scale(1.06,1.06)}34%{transform:translate(0px,1px) scale(0.85,0.86)}55%{transform:scale(1.03,1.03)}75%{transform:scale(0.98,0.98)}}@media (prefers-reduced-motion:reduce){.ki-calculator *{animation:none!important}}`}</style>
      <defs>
      <radialGradient id={`b${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "oklch(0.97 0.063 var(--h))" }}/>
      <stop offset="0.32" style={{ stopColor: "oklch(0.84 0.144 var(--h))" }}/>
      <stop offset="0.72" style={{ stopColor: "oklch(0.64 0.18 var(--h))" }}/>
      <stop offset="0.9" style={{ stopColor: "oklch(0.55 0.17099999999999999 var(--h))" }}/>
      <stop offset="1" style={{ stopColor: "oklch(0.64 0.153 var(--h))" }}/>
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
      <radialGradient id={`p${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "#fffefb" }}/>
      <stop offset="0.5" style={{ stopColor: "#f6f1e7" }}/>
      <stop offset="0.85" style={{ stopColor: "#ddd5c5" }}/>
      <stop offset="1" style={{ stopColor: "#e8e1d3" }}/>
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
      <path d="M18 5h28a6 6 0 0 1 6 6v40a6 6 0 0 1 -6 6h-28a6 6 0 0 1 -6 -6v-40a6 6 0 0 1 6 -6Z" fill={`url(#q${uid})`}/>
      <path d="M18 5h28a6 6 0 0 1 6 6v40a6 6 0 0 1 -6 6h-28a6 6 0 0 1 -6 -6v-40a6 6 0 0 1 6 -6Z" fill={`url(#s${uid})`}/>
      <path d="M18 5h28a6 6 0 0 1 6 6v40a6 6 0 0 1 -6 6h-28a6 6 0 0 1 -6 -6v-40a6 6 0 0 1 6 -6Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M19 11h26a2 2 0 0 1 2 2v8a2 2 0 0 1 -2 2h-26a2 2 0 0 1 -2 -2v-8a2 2 0 0 1 2 -2Z" fill={`url(#b${uid})`}/>
      <path d="M19 11h26a2 2 0 0 1 2 2v8a2 2 0 0 1 -2 2h-26a2 2 0 0 1 -2 -2v-8a2 2 0 0 1 2 -2Z" fill={`url(#s${uid})`}/>
      <path d="M19 11h26a2 2 0 0 1 2 2v8a2 2 0 0 1 -2 2h-26a2 2 0 0 1 -2 -2v-8a2 2 0 0 1 2 -2Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M31 16h4m4 0h4" fill="none" stroke="#efffff" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round"/>
      <path d="M20.2 30h2.6a1.2 1.2 0 0 1 1.2 1.2v2.6a1.2 1.2 0 0 1 -1.2 1.2h-2.6a1.2 1.2 0 0 1 -1.2 -1.2v-2.6a1.2 1.2 0 0 1 1.2 -1.2Z" fill={`url(#p${uid})`}/>
      <path d="M20.2 30h2.6a1.2 1.2 0 0 1 1.2 1.2v2.6a1.2 1.2 0 0 1 -1.2 1.2h-2.6a1.2 1.2 0 0 1 -1.2 -1.2v-2.6a1.2 1.2 0 0 1 1.2 -1.2Z" fill={`url(#s${uid})`}/>
      <path d="M20.2 30h2.6a1.2 1.2 0 0 1 1.2 1.2v2.6a1.2 1.2 0 0 1 -1.2 1.2h-2.6a1.2 1.2 0 0 1 -1.2 -1.2v-2.6a1.2 1.2 0 0 1 1.2 -1.2Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M28.2 30h2.6a1.2 1.2 0 0 1 1.2 1.2v2.6a1.2 1.2 0 0 1 -1.2 1.2h-2.6a1.2 1.2 0 0 1 -1.2 -1.2v-2.6a1.2 1.2 0 0 1 1.2 -1.2Z" fill={`url(#p${uid})`}/>
      <path d="M28.2 30h2.6a1.2 1.2 0 0 1 1.2 1.2v2.6a1.2 1.2 0 0 1 -1.2 1.2h-2.6a1.2 1.2 0 0 1 -1.2 -1.2v-2.6a1.2 1.2 0 0 1 1.2 -1.2Z" fill={`url(#s${uid})`}/>
      <path d="M28.2 30h2.6a1.2 1.2 0 0 1 1.2 1.2v2.6a1.2 1.2 0 0 1 -1.2 1.2h-2.6a1.2 1.2 0 0 1 -1.2 -1.2v-2.6a1.2 1.2 0 0 1 1.2 -1.2Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M36.2 30h2.6a1.2 1.2 0 0 1 1.2 1.2v2.6a1.2 1.2 0 0 1 -1.2 1.2h-2.6a1.2 1.2 0 0 1 -1.2 -1.2v-2.6a1.2 1.2 0 0 1 1.2 -1.2Z" fill={`url(#p${uid})`}/>
      <path d="M36.2 30h2.6a1.2 1.2 0 0 1 1.2 1.2v2.6a1.2 1.2 0 0 1 -1.2 1.2h-2.6a1.2 1.2 0 0 1 -1.2 -1.2v-2.6a1.2 1.2 0 0 1 1.2 -1.2Z" fill={`url(#s${uid})`}/>
      <path d="M36.2 30h2.6a1.2 1.2 0 0 1 1.2 1.2v2.6a1.2 1.2 0 0 1 -1.2 1.2h-2.6a1.2 1.2 0 0 1 -1.2 -1.2v-2.6a1.2 1.2 0 0 1 1.2 -1.2Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M20.2 38h2.6a1.2 1.2 0 0 1 1.2 1.2v2.6a1.2 1.2 0 0 1 -1.2 1.2h-2.6a1.2 1.2 0 0 1 -1.2 -1.2v-2.6a1.2 1.2 0 0 1 1.2 -1.2Z" fill={`url(#p${uid})`}/>
      <path d="M20.2 38h2.6a1.2 1.2 0 0 1 1.2 1.2v2.6a1.2 1.2 0 0 1 -1.2 1.2h-2.6a1.2 1.2 0 0 1 -1.2 -1.2v-2.6a1.2 1.2 0 0 1 1.2 -1.2Z" fill={`url(#s${uid})`}/>
      <path d="M20.2 38h2.6a1.2 1.2 0 0 1 1.2 1.2v2.6a1.2 1.2 0 0 1 -1.2 1.2h-2.6a1.2 1.2 0 0 1 -1.2 -1.2v-2.6a1.2 1.2 0 0 1 1.2 -1.2Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M28.2 38h2.6a1.2 1.2 0 0 1 1.2 1.2v2.6a1.2 1.2 0 0 1 -1.2 1.2h-2.6a1.2 1.2 0 0 1 -1.2 -1.2v-2.6a1.2 1.2 0 0 1 1.2 -1.2Z" fill={`url(#p${uid})`}/>
      <path d="M28.2 38h2.6a1.2 1.2 0 0 1 1.2 1.2v2.6a1.2 1.2 0 0 1 -1.2 1.2h-2.6a1.2 1.2 0 0 1 -1.2 -1.2v-2.6a1.2 1.2 0 0 1 1.2 -1.2Z" fill={`url(#s${uid})`}/>
      <path d="M28.2 38h2.6a1.2 1.2 0 0 1 1.2 1.2v2.6a1.2 1.2 0 0 1 -1.2 1.2h-2.6a1.2 1.2 0 0 1 -1.2 -1.2v-2.6a1.2 1.2 0 0 1 1.2 -1.2Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M36.2 38h2.6a1.2 1.2 0 0 1 1.2 1.2v2.6a1.2 1.2 0 0 1 -1.2 1.2h-2.6a1.2 1.2 0 0 1 -1.2 -1.2v-2.6a1.2 1.2 0 0 1 1.2 -1.2Z" fill={`url(#p${uid})`}/>
      <path d="M36.2 38h2.6a1.2 1.2 0 0 1 1.2 1.2v2.6a1.2 1.2 0 0 1 -1.2 1.2h-2.6a1.2 1.2 0 0 1 -1.2 -1.2v-2.6a1.2 1.2 0 0 1 1.2 -1.2Z" fill={`url(#s${uid})`}/>
      <path d="M36.2 38h2.6a1.2 1.2 0 0 1 1.2 1.2v2.6a1.2 1.2 0 0 1 -1.2 1.2h-2.6a1.2 1.2 0 0 1 -1.2 -1.2v-2.6a1.2 1.2 0 0 1 1.2 -1.2Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M20.2 46h2.6a1.2 1.2 0 0 1 1.2 1.2v2.6a1.2 1.2 0 0 1 -1.2 1.2h-2.6a1.2 1.2 0 0 1 -1.2 -1.2v-2.6a1.2 1.2 0 0 1 1.2 -1.2Z" fill={`url(#p${uid})`}/>
      <path d="M20.2 46h2.6a1.2 1.2 0 0 1 1.2 1.2v2.6a1.2 1.2 0 0 1 -1.2 1.2h-2.6a1.2 1.2 0 0 1 -1.2 -1.2v-2.6a1.2 1.2 0 0 1 1.2 -1.2Z" fill={`url(#s${uid})`}/>
      <path d="M20.2 46h2.6a1.2 1.2 0 0 1 1.2 1.2v2.6a1.2 1.2 0 0 1 -1.2 1.2h-2.6a1.2 1.2 0 0 1 -1.2 -1.2v-2.6a1.2 1.2 0 0 1 1.2 -1.2Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M28.2 46h2.6a1.2 1.2 0 0 1 1.2 1.2v2.6a1.2 1.2 0 0 1 -1.2 1.2h-2.6a1.2 1.2 0 0 1 -1.2 -1.2v-2.6a1.2 1.2 0 0 1 1.2 -1.2Z" fill={`url(#p${uid})`}/>
      <path d="M28.2 46h2.6a1.2 1.2 0 0 1 1.2 1.2v2.6a1.2 1.2 0 0 1 -1.2 1.2h-2.6a1.2 1.2 0 0 1 -1.2 -1.2v-2.6a1.2 1.2 0 0 1 1.2 -1.2Z" fill={`url(#s${uid})`}/>
      <path d="M28.2 46h2.6a1.2 1.2 0 0 1 1.2 1.2v2.6a1.2 1.2 0 0 1 -1.2 1.2h-2.6a1.2 1.2 0 0 1 -1.2 -1.2v-2.6a1.2 1.2 0 0 1 1.2 -1.2Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M36.2 46h2.6a1.2 1.2 0 0 1 1.2 1.2v2.6a1.2 1.2 0 0 1 -1.2 1.2h-2.6a1.2 1.2 0 0 1 -1.2 -1.2v-2.6a1.2 1.2 0 0 1 1.2 -1.2Z" fill={`url(#p${uid})`}/>
      <path d="M36.2 46h2.6a1.2 1.2 0 0 1 1.2 1.2v2.6a1.2 1.2 0 0 1 -1.2 1.2h-2.6a1.2 1.2 0 0 1 -1.2 -1.2v-2.6a1.2 1.2 0 0 1 1.2 -1.2Z" fill={`url(#s${uid})`}/>
      <path d="M36.2 46h2.6a1.2 1.2 0 0 1 1.2 1.2v2.6a1.2 1.2 0 0 1 -1.2 1.2h-2.6a1.2 1.2 0 0 1 -1.2 -1.2v-2.6a1.2 1.2 0 0 1 1.2 -1.2Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <g className="equals">
      <path d="M44 38h1a2 2 0 0 1 2 2v9a2 2 0 0 1 -2 2h-1a2 2 0 0 1 -2 -2v-9a2 2 0 0 1 2 -2Z" fill={`url(#c${uid})`}/>
      <path d="M44 38h1a2 2 0 0 1 2 2v9a2 2 0 0 1 -2 2h-1a2 2 0 0 1 -2 -2v-9a2 2 0 0 1 2 -2Z" fill={`url(#s${uid})`}/>
      <path d="M44 38h1a2 2 0 0 1 2 2v9a2 2 0 0 1 -2 2h-1a2 2 0 0 1 -2 -2v-9a2 2 0 0 1 2 -2Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M43 43h3m-3 3h3" fill="none" stroke="#fff" strokeWidth="1" strokeLinejoin="round" strokeLinecap="round"/>
      </g>
    </svg>
  );
}

