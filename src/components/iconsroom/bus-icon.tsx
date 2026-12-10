import { useId, type SVGProps } from "react";

// bus — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function BusIcon({ size = 32, hue = 84, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-bus ${className}`}
      style={{ "--h": hue, "--h2": hue, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-bus{overflow:visible}.ki-bus *{transform-box:fill-box;transform-origin:center}.ki-bus [transform]{transform-box:view-box;transform-origin:0 0}.ki-bus:hover .body,.ki-bus.ki-on .body{animation:ki-bus-body 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-bus-body{0%,100%{transform:none}12%{transform:translate(-2px,0px)}35%{transform:translate(2px,-2px)}50%{transform:translate(1px,1px) rotate(2deg)}68%{transform:rotate(-1deg)}85%{transform:translate(0px,0.3px)}}@media (prefers-reduced-motion:reduce){.ki-bus *{animation:none!important}}`}</style>
      <defs>
      <radialGradient id={`b${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "oklch(0.97 0.063 var(--h))" }}/>
      <stop offset="0.32" style={{ stopColor: "oklch(0.84 0.144 var(--h))" }}/>
      <stop offset="0.72" style={{ stopColor: "oklch(0.64 0.18 var(--h))" }}/>
      <stop offset="0.9" style={{ stopColor: "oklch(0.55 0.17099999999999999 var(--h))" }}/>
      <stop offset="1" style={{ stopColor: "oklch(0.64 0.153 var(--h))" }}/>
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
      <path d="M11 48a6 6 0 1 0 12 0a6 6 0 1 0 -12 0Z" fill={`url(#q${uid})`}/>
      <path d="M11 48a6 6 0 1 0 12 0a6 6 0 1 0 -12 0Z" fill={`url(#s${uid})`}/>
      <path d="M11 48a6 6 0 1 0 12 0a6 6 0 1 0 -12 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M14.42 48a2.58 2.58 0 1 0 5.16 0a2.58 2.58 0 1 0 -5.16 0Z" fill={`url(#mr${uid})`}/>
      <path d="M14.42 48a2.58 2.58 0 1 0 5.16 0a2.58 2.58 0 1 0 -5.16 0Z" fill={`url(#s${uid})`}/>
      <path d="M14.42 48a2.58 2.58 0 1 0 5.16 0a2.58 2.58 0 1 0 -5.16 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M41 48a6 6 0 1 0 12 0a6 6 0 1 0 -12 0Z" fill={`url(#q${uid})`}/>
      <path d="M41 48a6 6 0 1 0 12 0a6 6 0 1 0 -12 0Z" fill={`url(#s${uid})`}/>
      <path d="M41 48a6 6 0 1 0 12 0a6 6 0 1 0 -12 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M44.42 48a2.58 2.58 0 1 0 5.16 0a2.58 2.58 0 1 0 -5.16 0Z" fill={`url(#mr${uid})`}/>
      <path d="M44.42 48a2.58 2.58 0 1 0 5.16 0a2.58 2.58 0 1 0 -5.16 0Z" fill={`url(#s${uid})`}/>
      <path d="M44.42 48a2.58 2.58 0 1 0 5.16 0a2.58 2.58 0 1 0 -5.16 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <g className="body">
      <path d="M11 14h42a6 6 0 0 1 6 6v21a6 6 0 0 1 -6 6h-42a6 6 0 0 1 -6 -6v-21a6 6 0 0 1 6 -6Z" fill={`url(#b${uid})`}/>
      <path d="M11 14h42a6 6 0 0 1 6 6v21a6 6 0 0 1 -6 6h-42a6 6 0 0 1 -6 -6v-21a6 6 0 0 1 6 -6Z" fill={`url(#s${uid})`}/>
      <path d="M11 14h42a6 6 0 0 1 6 6v21a6 6 0 0 1 -6 6h-42a6 6 0 0 1 -6 -6v-21a6 6 0 0 1 6 -6Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M10.5 19h7a1.5 1.5 0 0 1 1.5 1.5v9a1.5 1.5 0 0 1 -1.5 1.5h-7a1.5 1.5 0 0 1 -1.5 -1.5v-9a1.5 1.5 0 0 1 1.5 -1.5Z" fill={`url(#q${uid})`}/>
      <path d="M10.5 19h7a1.5 1.5 0 0 1 1.5 1.5v9a1.5 1.5 0 0 1 -1.5 1.5h-7a1.5 1.5 0 0 1 -1.5 -1.5v-9a1.5 1.5 0 0 1 1.5 -1.5Z" fill={`url(#s${uid})`}/>
      <path d="M10.5 19h7a1.5 1.5 0 0 1 1.5 1.5v9a1.5 1.5 0 0 1 -1.5 1.5h-7a1.5 1.5 0 0 1 -1.5 -1.5v-9a1.5 1.5 0 0 1 1.5 -1.5Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M23.5 19h7a1.5 1.5 0 0 1 1.5 1.5v9a1.5 1.5 0 0 1 -1.5 1.5h-7a1.5 1.5 0 0 1 -1.5 -1.5v-9a1.5 1.5 0 0 1 1.5 -1.5Z" fill={`url(#q${uid})`}/>
      <path d="M23.5 19h7a1.5 1.5 0 0 1 1.5 1.5v9a1.5 1.5 0 0 1 -1.5 1.5h-7a1.5 1.5 0 0 1 -1.5 -1.5v-9a1.5 1.5 0 0 1 1.5 -1.5Z" fill={`url(#s${uid})`}/>
      <path d="M23.5 19h7a1.5 1.5 0 0 1 1.5 1.5v9a1.5 1.5 0 0 1 -1.5 1.5h-7a1.5 1.5 0 0 1 -1.5 -1.5v-9a1.5 1.5 0 0 1 1.5 -1.5Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M36.5 19h7a1.5 1.5 0 0 1 1.5 1.5v9a1.5 1.5 0 0 1 -1.5 1.5h-7a1.5 1.5 0 0 1 -1.5 -1.5v-9a1.5 1.5 0 0 1 1.5 -1.5Z" fill={`url(#q${uid})`}/>
      <path d="M36.5 19h7a1.5 1.5 0 0 1 1.5 1.5v9a1.5 1.5 0 0 1 -1.5 1.5h-7a1.5 1.5 0 0 1 -1.5 -1.5v-9a1.5 1.5 0 0 1 1.5 -1.5Z" fill={`url(#s${uid})`}/>
      <path d="M36.5 19h7a1.5 1.5 0 0 1 1.5 1.5v9a1.5 1.5 0 0 1 -1.5 1.5h-7a1.5 1.5 0 0 1 -1.5 -1.5v-9a1.5 1.5 0 0 1 1.5 -1.5Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M50 20h3a2 2 0 0 1 2 2v17a2 2 0 0 1 -2 2h-3a2 2 0 0 1 -2 -2v-17a2 2 0 0 1 2 -2Z" fill={`url(#q${uid})`}/>
      <path d="M50 20h3a2 2 0 0 1 2 2v17a2 2 0 0 1 -2 2h-3a2 2 0 0 1 -2 -2v-17a2 2 0 0 1 2 -2Z" fill={`url(#s${uid})`}/>
      <path d="M50 20h3a2 2 0 0 1 2 2v17a2 2 0 0 1 -2 2h-3a2 2 0 0 1 -2 -2v-17a2 2 0 0 1 2 -2Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M10 38h32" fill="none" stroke="#fff9" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round"/>
      </g>
    </svg>
  );
}

