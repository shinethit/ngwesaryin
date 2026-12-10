import { useId, type SVGProps } from "react";

// grid — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function GridIcon({ size = 32, hue = 273, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-grid ${className}`}
      style={{ "--h": hue, "--h2": 239, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-grid{overflow:visible}.ki-grid *{transform-box:fill-box;transform-origin:center}.ki-grid [transform]{transform-box:view-box;transform-origin:0 0}.ki-grid:hover .left,.ki-grid.ki-on .left{animation:ki-grid-left 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-grid:hover .right,.ki-grid.ki-on .right{animation:ki-grid-right 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-grid-left{0%,100%{transform:none}12%{transform:translate(0px,-0.64px)}38%{transform:translate(0px,4px)}58%{transform:translate(0px,3.36px)}78%{transform:translate(0px,-0.36px)}}@keyframes ki-grid-right{0%,100%{transform:none}12%{transform:translate(0px,0.64px)}38%{transform:translate(0px,-4px)}58%{transform:translate(0px,-3.36px)}78%{transform:translate(0px,0.36px)}}@media (prefers-reduced-motion:reduce){.ki-grid *{animation:none!important}}`}</style>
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
      <g className="left">
      <path d="M14 8h9a6 6 0 0 1 6 6v9a6 6 0 0 1 -6 6h-9a6 6 0 0 1 -6 -6v-9a6 6 0 0 1 6 -6Z" fill={`url(#b${uid})`}/>
      <path d="M14 8h9a6 6 0 0 1 6 6v9a6 6 0 0 1 -6 6h-9a6 6 0 0 1 -6 -6v-9a6 6 0 0 1 6 -6Z" fill={`url(#s${uid})`}/>
      <path d="M14 8h9a6 6 0 0 1 6 6v9a6 6 0 0 1 -6 6h-9a6 6 0 0 1 -6 -6v-9a6 6 0 0 1 6 -6Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M14 35h9a6 6 0 0 1 6 6v9a6 6 0 0 1 -6 6h-9a6 6 0 0 1 -6 -6v-9a6 6 0 0 1 6 -6Z" fill={`url(#c${uid})`}/>
      <path d="M14 35h9a6 6 0 0 1 6 6v9a6 6 0 0 1 -6 6h-9a6 6 0 0 1 -6 -6v-9a6 6 0 0 1 6 -6Z" fill={`url(#s${uid})`}/>
      <path d="M14 35h9a6 6 0 0 1 6 6v9a6 6 0 0 1 -6 6h-9a6 6 0 0 1 -6 -6v-9a6 6 0 0 1 6 -6Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      </g>
      <g className="right">
      <path d="M41 8h9a6 6 0 0 1 6 6v9a6 6 0 0 1 -6 6h-9a6 6 0 0 1 -6 -6v-9a6 6 0 0 1 6 -6Z" fill={`url(#c${uid})`}/>
      <path d="M41 8h9a6 6 0 0 1 6 6v9a6 6 0 0 1 -6 6h-9a6 6 0 0 1 -6 -6v-9a6 6 0 0 1 6 -6Z" fill={`url(#s${uid})`}/>
      <path d="M41 8h9a6 6 0 0 1 6 6v9a6 6 0 0 1 -6 6h-9a6 6 0 0 1 -6 -6v-9a6 6 0 0 1 6 -6Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M41 35h9a6 6 0 0 1 6 6v9a6 6 0 0 1 -6 6h-9a6 6 0 0 1 -6 -6v-9a6 6 0 0 1 6 -6Z" fill={`url(#b${uid})`}/>
      <path d="M41 35h9a6 6 0 0 1 6 6v9a6 6 0 0 1 -6 6h-9a6 6 0 0 1 -6 -6v-9a6 6 0 0 1 6 -6Z" fill={`url(#s${uid})`}/>
      <path d="M41 35h9a6 6 0 0 1 6 6v9a6 6 0 0 1 -6 6h-9a6 6 0 0 1 -6 -6v-9a6 6 0 0 1 6 -6Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      </g>
    </svg>
  );
}

