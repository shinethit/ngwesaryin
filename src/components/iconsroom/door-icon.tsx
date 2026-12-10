import { useId, type SVGProps } from "react";

// door — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function DoorIcon({ size = 32, hue = 35, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-door ${className}`}
      style={{ "--h": hue, "--h2": hue, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-door{overflow:visible}.ki-door *{transform-box:fill-box;transform-origin:center}.ki-door [transform]{transform-box:view-box;transform-origin:0 0}.ki-door .panel{transform-box:view-box;transform-origin:15px 32px}.ki-door:hover .panel,.ki-door.ki-on .panel{animation:ki-door-panel 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-door-panel{0%,100%{transform:none}12%{transform:scale(1.02,1)}39%{transform:scale(0.38,0.98) skewY(-8deg)}62%{transform:scale(0.43,0.98) skewY(-7deg)}86%{transform:scale(1.02,1)}}@media (prefers-reduced-motion:reduce){.ki-door *{animation:none!important}}`}</style>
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
      <path d="M14 6h35a4 4 0 0 1 4 4v42a4 4 0 0 1 -4 4h-35a4 4 0 0 1 -4 -4v-42a4 4 0 0 1 4 -4Z" fill={`url(#o${uid})`}/>
      <path d="M14 6h35a4 4 0 0 1 4 4v42a4 4 0 0 1 -4 4h-35a4 4 0 0 1 -4 -4v-42a4 4 0 0 1 4 -4Z" fill={`url(#s${uid})`}/>
      <path d="M14 6h35a4 4 0 0 1 4 4v42a4 4 0 0 1 -4 4h-35a4 4 0 0 1 -4 -4v-42a4 4 0 0 1 4 -4Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M16 10h31a2 2 0 0 1 2 2v40a2 2 0 0 1 -2 2h-31a2 2 0 0 1 -2 -2v-40a2 2 0 0 1 2 -2Z" fill={`url(#q${uid})`}/>
      <path d="M16 10h31a2 2 0 0 1 2 2v40a2 2 0 0 1 -2 2h-31a2 2 0 0 1 -2 -2v-40a2 2 0 0 1 2 -2Z" fill={`url(#s${uid})`}/>
      <path d="M16 10h31a2 2 0 0 1 2 2v40a2 2 0 0 1 -2 2h-31a2 2 0 0 1 -2 -2v-40a2 2 0 0 1 2 -2Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <g className="panel">
      <path d="M17 10h29a2 2 0 0 1 2 2v40a2 2 0 0 1 -2 2h-29a2 2 0 0 1 -2 -2v-40a2 2 0 0 1 2 -2Z" fill={`url(#b${uid})`}/>
      <path d="M17 10h29a2 2 0 0 1 2 2v40a2 2 0 0 1 -2 2h-29a2 2 0 0 1 -2 -2v-40a2 2 0 0 1 2 -2Z" fill={`url(#s${uid})`}/>
      <path d="M17 10h29a2 2 0 0 1 2 2v40a2 2 0 0 1 -2 2h-29a2 2 0 0 1 -2 -2v-40a2 2 0 0 1 2 -2Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M22 15h18a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-18a2 2 0 0 1 -2 -2v-12a2 2 0 0 1 2 -2Z" fill={`url(#d${uid})`}/>
      <path d="M22 15h18a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-18a2 2 0 0 1 -2 -2v-12a2 2 0 0 1 2 -2Z" fill={`url(#s${uid})`}/>
      <path d="M22 15h18a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-18a2 2 0 0 1 -2 -2v-12a2 2 0 0 1 2 -2Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M38.4 36a2.6 2.6 0 1 0 5.2 0a2.6 2.6 0 1 0 -5.2 0Z" fill={`url(#mr${uid})`}/>
      <path d="M38.4 36a2.6 2.6 0 1 0 5.2 0a2.6 2.6 0 1 0 -5.2 0Z" fill={`url(#s${uid})`}/>
      <path d="M38.4 36a2.6 2.6 0 1 0 5.2 0a2.6 2.6 0 1 0 -5.2 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      </g>
    </svg>
  );
}

