import { useId, type SVGProps } from "react";

// bell-off — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function BellOffIcon({ size = 32, hue = 78, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-bell-off ${className}`}
      style={{ "--h": hue, "--h2": hue, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-bell-off{overflow:visible}.ki-bell-off *{transform-box:fill-box;transform-origin:center}.ki-bell-off [transform]{transform-box:view-box;transform-origin:0 0}.ki-bell-off:hover .slash,.ki-bell-off.ki-on .slash{animation:ki-bell-off-slash 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-bell-off-slash{0%,100%{transform:none}12%{transform:translate(-1px,-1px)}34%{transform:translate(2px,2px) scale(1.08,1.08)}60%{transform:scale(0.98,0.98)}}@media (prefers-reduced-motion:reduce){.ki-bell-off *{animation:none!important}}`}</style>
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
      <path d="M27 49a5 5 0 1 0 10 0a5 5 0 1 0 -10 0Z" fill={`url(#m${uid})`}/>
      <path d="M27 49a5 5 0 1 0 10 0a5 5 0 1 0 -10 0Z" fill={`url(#s${uid})`}/>
      <path d="M27 49a5 5 0 1 0 10 0a5 5 0 1 0 -10 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M11 43q5-5 5-14 0-16 13-18 0-7 6-5l1 5q13 3 13 18 0 10 5 14v3H11Z" fill={`url(#b${uid})`}/>
      <path d="M11 43q5-5 5-14 0-16 13-18 0-7 6-5l1 5q13 3 13 18 0 10 5 14v3H11Z" fill={`url(#s${uid})`}/>
      <path d="M11 43q5-5 5-14 0-16 13-18 0-7 6-5l1 5q13 3 13 18 0 10 5 14v3H11Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <g className="slash">
      <path d="M7.62 12.43L51.62 55.43A3.4 3.4 0 0 0 56.38 50.57L12.38 7.57A3.4 3.4 0 0 0 7.62 12.43Z" fill={`url(#q${uid})`}/>
      <path d="M7.62 12.43L51.62 55.43A3.4 3.4 0 0 0 56.38 50.57L12.38 7.57A3.4 3.4 0 0 0 7.62 12.43Z" fill={`url(#s${uid})`}/>
      <path d="M7.62 12.43L51.62 55.43A3.4 3.4 0 0 0 56.38 50.57L12.38 7.57A3.4 3.4 0 0 0 7.62 12.43Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      </g>
    </svg>
  );
}

