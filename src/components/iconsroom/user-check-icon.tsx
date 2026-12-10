import { useId, type SVGProps } from "react";

// user-check — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function UserCheckIcon({ size = 32, hue = 278, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-user-check ${className}`}
      style={{ "--h": hue, "--h2": 159, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-user-check{overflow:visible}.ki-user-check *{transform-box:fill-box;transform-origin:center}.ki-user-check [transform]{transform-box:view-box;transform-origin:0 0}.ki-user-check:hover .badge,.ki-user-check.ki-on .badge{animation:ki-user-check-badge 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-user-check-badge{0%,100%{transform:none}12%{transform:rotate(-8deg) scale(0.94,0.94)}36%{transform:rotate(4deg) scale(1.19,1.19)}62%{transform:rotate(-2deg)}}@media (prefers-reduced-motion:reduce){.ki-user-check *{animation:none!important}}`}</style>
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
      <path d="M14 20a10 10 0 1 0 20 0a10 10 0 1 0 -20 0Z" fill={`url(#b${uid})`}/>
      <path d="M14 20a10 10 0 1 0 20 0a10 10 0 1 0 -20 0Z" fill={`url(#s${uid})`}/>
      <path d="M14 20a10 10 0 1 0 20 0a10 10 0 1 0 -20 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M7.5 47q0-15.5 16.5-15.5t16.5 15.5q-16.5 5-33 0Z" fill={`url(#b${uid})`}/>
      <path d="M7.5 47q0-15.5 16.5-15.5t16.5 15.5q-16.5 5-33 0Z" fill={`url(#s${uid})`}/>
      <path d="M7.5 47q0-15.5 16.5-15.5t16.5 15.5q-16.5 5-33 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <g className="badge">
      <path d="M36 42a11 11 0 1 0 22 0a11 11 0 1 0 -22 0Z" fill={`url(#c${uid})`}/>
      <path d="M36 42a11 11 0 1 0 22 0a11 11 0 1 0 -22 0Z" fill={`url(#s${uid})`}/>
      <path d="M36 42a11 11 0 1 0 22 0a11 11 0 1 0 -22 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M41 42l4 4 8-9" fill="none" stroke="white" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round"/>
      </g>
    </svg>
  );
}

