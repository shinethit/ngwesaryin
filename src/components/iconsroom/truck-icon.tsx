import { useId, type SVGProps } from "react";

// truck — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function TruckIcon({ size = 32, hue = 85, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-truck ${className}`}
      style={{ "--h": hue, "--h2": 226, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-truck{overflow:visible}.ki-truck *{transform-box:fill-box;transform-origin:center}.ki-truck [transform]{transform-box:view-box;transform-origin:0 0}.ki-truck .body{transform-box:view-box;transform-origin:32px 44px}.ki-truck:hover .body,.ki-truck.ki-on .body{animation:ki-truck-body 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-truck-body{0%,100%{transform:none}12%{transform:translate(-2px,1px)}34%{transform:translate(2px,-3px) rotate(-2deg)}48%{transform:translate(1px,1px)}65%{transform:translate(0px,-1px)}80%{transform:translate(0px,0.3px)}}@media (prefers-reduced-motion:reduce){.ki-truck *{animation:none!important}}`}</style>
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
      <radialGradient id={`w${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "#fff" }}/>
      <stop offset="0.4" style={{ stopColor: "oklch(.97 .008 var(--h))" }}/>
      <stop offset="0.78" style={{ stopColor: "oklch(.82 .025 var(--h))" }}/>
      <stop offset="0.92" style={{ stopColor: "oklch(.76 .03 var(--h))" }}/>
      <stop offset="1" style={{ stopColor: "oklch(.84 .025 var(--h))" }}/>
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
      <ellipse cx="33.5" cy="59" rx="21" ry="4" fill={`url(#sh${uid})`}/>
      <ellipse cx="32.8" cy="58.4" rx="11.16" ry="1.9" fill={`url(#sk${uid})`}/>
      </g>
      <path d="M11 47a7 7 0 1 0 14 0a7 7 0 1 0 -14 0Z" fill={`url(#q${uid})`}/>
      <path d="M11 47a7 7 0 1 0 14 0a7 7 0 1 0 -14 0Z" fill={`url(#s${uid})`}/>
      <path d="M11 47a7 7 0 1 0 14 0a7 7 0 1 0 -14 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M14.99 47a3.01 3.01 0 1 0 6.02 0a3.01 3.01 0 1 0 -6.02 0Z" fill={`url(#mr${uid})`}/>
      <path d="M14.99 47a3.01 3.01 0 1 0 6.02 0a3.01 3.01 0 1 0 -6.02 0Z" fill={`url(#s${uid})`}/>
      <path d="M14.99 47a3.01 3.01 0 1 0 6.02 0a3.01 3.01 0 1 0 -6.02 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M41 47a7 7 0 1 0 14 0a7 7 0 1 0 -14 0Z" fill={`url(#q${uid})`}/>
      <path d="M41 47a7 7 0 1 0 14 0a7 7 0 1 0 -14 0Z" fill={`url(#s${uid})`}/>
      <path d="M41 47a7 7 0 1 0 14 0a7 7 0 1 0 -14 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M44.99 47a3.01 3.01 0 1 0 6.02 0a3.01 3.01 0 1 0 -6.02 0Z" fill={`url(#mr${uid})`}/>
      <path d="M44.99 47a3.01 3.01 0 1 0 6.02 0a3.01 3.01 0 1 0 -6.02 0Z" fill={`url(#s${uid})`}/>
      <path d="M44.99 47a3.01 3.01 0 1 0 6.02 0a3.01 3.01 0 1 0 -6.02 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <g className="body">
      <path d="M8 14h25a4 4 0 0 1 4 4v20a4 4 0 0 1 -4 4h-25a4 4 0 0 1 -4 -4v-20a4 4 0 0 1 4 -4Z" fill={`url(#b${uid})`}/>
      <path d="M8 14h25a4 4 0 0 1 4 4v20a4 4 0 0 1 -4 4h-25a4 4 0 0 1 -4 -4v-20a4 4 0 0 1 4 -4Z" fill={`url(#s${uid})`}/>
      <path d="M8 14h25a4 4 0 0 1 4 4v20a4 4 0 0 1 -4 4h-25a4 4 0 0 1 -4 -4v-20a4 4 0 0 1 4 -4Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M37 22h10l11 12v9H36Z" fill={`url(#c${uid})`}/>
      <path d="M37 22h10l11 12v9H36Z" fill={`url(#s${uid})`}/>
      <path d="M37 22h10l11 12v9H36Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M41 25h5l7 8H41Z" fill={`url(#w${uid})`}/>
      <path d="M41 25h5l7 8H41Z" fill={`url(#s${uid})`}/>
      <path d="M41 25h5l7 8H41Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M7 40h48a2 2 0 0 1 2 2v1a2 2 0 0 1 -2 2h-48a2 2 0 0 1 -2 -2v-1a2 2 0 0 1 2 -2Z" fill={`url(#m${uid})`}/>
      <path d="M7 40h48a2 2 0 0 1 2 2v1a2 2 0 0 1 -2 2h-48a2 2 0 0 1 -2 -2v-1a2 2 0 0 1 2 -2Z" fill={`url(#s${uid})`}/>
      <path d="M7 40h48a2 2 0 0 1 2 2v1a2 2 0 0 1 -2 2h-48a2 2 0 0 1 -2 -2v-1a2 2 0 0 1 2 -2Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M11 22h15m-15 6h9" fill="none" stroke="#fff9" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round"/>
      </g>
    </svg>
  );
}

