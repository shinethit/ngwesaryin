import { useId, type SVGProps } from "react";

// wall-outlet — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function WallOutletIcon({ size = 32, hue = 77, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-wall-outlet ${className}`}
      style={{ "--h": hue, "--h2": hue, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-wall-outlet{overflow:visible}.ki-wall-outlet *{transform-box:fill-box;transform-origin:center}.ki-wall-outlet [transform]{transform-box:view-box;transform-origin:0 0}.ki-wall-outlet:hover .face,.ki-wall-outlet.ki-on .face{animation:ki-wall-outlet-face 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-wall-outlet-face{0%,100%{transform:none}12%{transform:scale(1.03,1.03)}36%{transform:scale(0.87,0.87)}60%{transform:scale(1.04,1.04)}82%{transform:scale(0.99,0.99)}}@media (prefers-reduced-motion:reduce){.ki-wall-outlet *{animation:none!important}}`}</style>
      <defs>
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
      <path d="M18 6h28a6 6 0 0 1 6 6v38a6 6 0 0 1 -6 6h-28a6 6 0 0 1 -6 -6v-38a6 6 0 0 1 6 -6Z" fill={`url(#p${uid})`}/>
      <path d="M18 6h28a6 6 0 0 1 6 6v38a6 6 0 0 1 -6 6h-28a6 6 0 0 1 -6 -6v-38a6 6 0 0 1 6 -6Z" fill={`url(#s${uid})`}/>
      <path d="M18 6h28a6 6 0 0 1 6 6v38a6 6 0 0 1 -6 6h-28a6 6 0 0 1 -6 -6v-38a6 6 0 0 1 6 -6Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M17 31a15 15 0 1 0 30 0a15 15 0 1 0 -30 0Z" fill={`url(#k${uid})`}/>
      <path d="M17 31a15 15 0 1 0 30 0a15 15 0 1 0 -30 0Z" fill={`url(#s${uid})`}/>
      <path d="M17 31a15 15 0 1 0 30 0a15 15 0 1 0 -30 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <g className="face">
      <path d="M20 31a12 12 0 1 0 24 0a12 12 0 1 0 -24 0Z" fill={`url(#w${uid})`}/>
      <path d="M20 31a12 12 0 1 0 24 0a12 12 0 1 0 -24 0Z" fill={`url(#s${uid})`}/>
      <path d="M20 31a12 12 0 1 0 24 0a12 12 0 1 0 -24 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M26 26h1a1 1 0 0 1 1 1v5a1 1 0 0 1 -1 1h-1a1 1 0 0 1 -1 -1v-5a1 1 0 0 1 1 -1Z" fill={`url(#q${uid})`}/>
      <path d="M26 26h1a1 1 0 0 1 1 1v5a1 1 0 0 1 -1 1h-1a1 1 0 0 1 -1 -1v-5a1 1 0 0 1 1 -1Z" fill={`url(#s${uid})`}/>
      <path d="M26 26h1a1 1 0 0 1 1 1v5a1 1 0 0 1 -1 1h-1a1 1 0 0 1 -1 -1v-5a1 1 0 0 1 1 -1Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M37 26h1a1 1 0 0 1 1 1v5a1 1 0 0 1 -1 1h-1a1 1 0 0 1 -1 -1v-5a1 1 0 0 1 1 -1Z" fill={`url(#q${uid})`}/>
      <path d="M37 26h1a1 1 0 0 1 1 1v5a1 1 0 0 1 -1 1h-1a1 1 0 0 1 -1 -1v-5a1 1 0 0 1 1 -1Z" fill={`url(#s${uid})`}/>
      <path d="M37 26h1a1 1 0 0 1 1 1v5a1 1 0 0 1 -1 1h-1a1 1 0 0 1 -1 -1v-5a1 1 0 0 1 1 -1Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M30 37a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z" fill={`url(#q${uid})`}/>
      <path d="M30 37a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z" fill={`url(#s${uid})`}/>
      <path d="M30 37a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      </g>
      <path d="M30.5 11a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0 -3 0Z" fill={`url(#mr${uid})`}/>
      <path d="M30.5 11a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0 -3 0Z" fill={`url(#s${uid})`}/>
      <path d="M30.5 11a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0 -3 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M30.5 50a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0 -3 0Z" fill={`url(#mr${uid})`}/>
      <path d="M30.5 50a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0 -3 0Z" fill={`url(#s${uid})`}/>
      <path d="M30.5 50a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0 -3 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
    </svg>
  );
}

