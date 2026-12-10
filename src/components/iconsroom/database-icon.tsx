import { useId, type SVGProps } from "react";

// database — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function DatabaseIcon({ size = 32, hue = 206, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-database ${className}`}
      style={{ "--h": hue, "--h2": hue, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-database{overflow:visible}.ki-database *{transform-box:fill-box;transform-origin:center}.ki-database [transform]{transform-box:view-box;transform-origin:0 0}.ki-database:hover .top,.ki-database.ki-on .top{animation:ki-database-top 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-database:hover .middle,.ki-database.ki-on .middle{animation:ki-database-middle 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-database-top{0%,100%{transform:none}12%{transform:translate(0px,0.96px)}38%{transform:translate(0px,-6px)}58%{transform:translate(0px,-5.04px)}78%{transform:translate(0px,0.54px)}}@keyframes ki-database-middle{0%,100%{transform:none}12%{transform:translate(0px,0.32px)}38%{transform:translate(0px,-2px)}58%{transform:translate(0px,-1.68px)}78%{transform:translate(0px,0.18px)}}@media (prefers-reduced-motion:reduce){.ki-database *{animation:none!important}}`}</style>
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
      <path d="M11 40c0-9 42-9 42 0v8c0 10-42 10-42 0Z" fill={`url(#d${uid})`}/>
      <path d="M11 40c0-9 42-9 42 0v8c0 10-42 10-42 0Z" fill={`url(#s${uid})`}/>
      <path d="M11 40c0-9 42-9 42 0v8c0 10-42 10-42 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M15 42q17 7 34 0" fill="none" stroke="#ffffffa8" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round"/>
      <g className="middle">
      <path d="M11 28c0-9 42-9 42 0v8c0 10-42 10-42 0Z" fill={`url(#b${uid})`}/>
      <path d="M11 28c0-9 42-9 42 0v8c0 10-42 10-42 0Z" fill={`url(#s${uid})`}/>
      <path d="M11 28c0-9 42-9 42 0v8c0 10-42 10-42 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M15 30q17 7 34 0" fill="none" stroke="#ffffffa8" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round"/>
      </g>
      <g className="top">
      <path d="M11 16c0-9 42-9 42 0v8c0 10-42 10-42 0Z" fill={`url(#b${uid})`}/>
      <path d="M11 16c0-9 42-9 42 0v8c0 10-42 10-42 0Z" fill={`url(#s${uid})`}/>
      <path d="M11 16c0-9 42-9 42 0v8c0 10-42 10-42 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M15 18q17 7 34 0" fill="none" stroke="#ffffffa8" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round"/>
      <path d="M28.94 12.16A6 1.5 -8 1 0 17.06 13.84A6 1.5 -8 1 0 28.94 12.16Z" fill="#fff" opacity="0.75"/>
      </g>
    </svg>
  );
}

