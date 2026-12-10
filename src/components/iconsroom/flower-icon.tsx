import { useId, type SVGProps } from "react";

// flower — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function FlowerIcon({ size = 32, hue = 348, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-flower ${className}`}
      style={{ "--h": hue, "--h2": 145, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-flower{overflow:visible}.ki-flower *{transform-box:fill-box;transform-origin:center}.ki-flower [transform]{transform-box:view-box;transform-origin:0 0}.ki-flower .bloom{transform-box:view-box;transform-origin:32px 34px}.ki-flower:hover .bloom,.ki-flower.ki-on .bloom{animation:ki-flower-bloom 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-flower-bloom{0%,100%{transform:none}12%{transform:rotate(-2.25deg)}36%{transform:rotate(15deg)}54%{transform:rotate(10.2deg)}74%{transform:rotate(-1.8deg)}88%{transform:rotate(0.6deg)}}@media (prefers-reduced-motion:reduce){.ki-flower *{animation:none!important}}`}</style>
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
      <path d="M29.4 27L29.4 54A2.6 2.6 0 0 0 34.6 54L34.6 27A2.6 2.6 0 0 0 29.4 27Z" fill={`url(#c${uid})`}/>
      <path d="M29.4 27L29.4 54A2.6 2.6 0 0 0 34.6 54L34.6 27A2.6 2.6 0 0 0 29.4 27Z" fill={`url(#s${uid})`}/>
      <path d="M29.4 27L29.4 54A2.6 2.6 0 0 0 34.6 54L34.6 27A2.6 2.6 0 0 0 29.4 27Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M31 48q-13-1-14-12 12 0 14 12Z" fill={`url(#c${uid})`}/>
      <path d="M31 48q-13-1-14-12 12 0 14 12Z" fill={`url(#s${uid})`}/>
      <path d="M31 48q-13-1-14-12 12 0 14 12Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <g className="bloom">
      <path d="M23.6 14a8.4 8.4 0 1 0 16.8 0a8.4 8.4 0 1 0 -16.8 0Z" fill={`url(#b${uid})`}/>
      <path d="M23.6 14a8.4 8.4 0 1 0 16.8 0a8.4 8.4 0 1 0 -16.8 0Z" fill={`url(#s${uid})`}/>
      <path d="M23.6 14a8.4 8.4 0 1 0 16.8 0a8.4 8.4 0 1 0 -16.8 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M33.6 22a8.4 8.4 0 1 0 16.8 0a8.4 8.4 0 1 0 -16.8 0Z" fill={`url(#b${uid})`}/>
      <path d="M33.6 22a8.4 8.4 0 1 0 16.8 0a8.4 8.4 0 1 0 -16.8 0Z" fill={`url(#s${uid})`}/>
      <path d="M33.6 22a8.4 8.4 0 1 0 16.8 0a8.4 8.4 0 1 0 -16.8 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M29.6 33a8.4 8.4 0 1 0 16.8 0a8.4 8.4 0 1 0 -16.8 0Z" fill={`url(#b${uid})`}/>
      <path d="M29.6 33a8.4 8.4 0 1 0 16.8 0a8.4 8.4 0 1 0 -16.8 0Z" fill={`url(#s${uid})`}/>
      <path d="M29.6 33a8.4 8.4 0 1 0 16.8 0a8.4 8.4 0 1 0 -16.8 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M17.6 33a8.4 8.4 0 1 0 16.8 0a8.4 8.4 0 1 0 -16.8 0Z" fill={`url(#b${uid})`}/>
      <path d="M17.6 33a8.4 8.4 0 1 0 16.8 0a8.4 8.4 0 1 0 -16.8 0Z" fill={`url(#s${uid})`}/>
      <path d="M17.6 33a8.4 8.4 0 1 0 16.8 0a8.4 8.4 0 1 0 -16.8 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M13.6 22a8.4 8.4 0 1 0 16.8 0a8.4 8.4 0 1 0 -16.8 0Z" fill={`url(#b${uid})`}/>
      <path d="M13.6 22a8.4 8.4 0 1 0 16.8 0a8.4 8.4 0 1 0 -16.8 0Z" fill={`url(#s${uid})`}/>
      <path d="M13.6 22a8.4 8.4 0 1 0 16.8 0a8.4 8.4 0 1 0 -16.8 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M26 24a6 6 0 1 0 12 0a6 6 0 1 0 -12 0Z" fill={`url(#p${uid})`}/>
      <path d="M26 24a6 6 0 1 0 12 0a6 6 0 1 0 -12 0Z" fill={`url(#s${uid})`}/>
      <path d="M26 24a6 6 0 1 0 12 0a6 6 0 1 0 -12 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      </g>
    </svg>
  );
}

