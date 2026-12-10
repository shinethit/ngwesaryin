import { useId, type SVGProps } from "react";

// map — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function MapIcon({ size = 32, hue = 165, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-map ${className}`}
      style={{ "--h": hue, "--h2": 203, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-map{overflow:visible}.ki-map *{transform-box:fill-box;transform-origin:center}.ki-map [transform]{transform-box:view-box;transform-origin:0 0}.ki-map .left{transform-box:view-box;transform-origin:23px 32px}.ki-map .right{transform-box:view-box;transform-origin:41px 32px}.ki-map:hover .left,.ki-map.ki-on .left{animation:ki-map-left 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-map:hover .right,.ki-map.ki-on .right{animation:ki-map-right 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-map-left{0%,100%{transform:none}12%{transform:scale(1.03,1)}38%{transform:scale(0.56,1)}65%{transform:scale(0.9,1)}82%{transform:scale(1.03,1)}}@keyframes ki-map-right{0%,100%{transform:none}16%{transform:scale(1.03,1)}44%{transform:scale(0.63,1)}68%{transform:scale(0.93,1)}85%{transform:scale(1.02,1)}}@media (prefers-reduced-motion:reduce){.ki-map *{animation:none!important}}`}</style>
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
      <g className="left">
      <path d="M6 16l17-7v40L6 56Z" fill={`url(#b${uid})`}/>
      <path d="M6 16l17-7v40L6 56Z" fill={`url(#s${uid})`}/>
      <path d="M6 16l17-7v40L6 56Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M9 32l10-4" fill="none" stroke="#fff" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round"/>
      </g>
      <path d="M23 9l18 7v40l-18-7Z" fill={`url(#p${uid})`}/>
      <path d="M23 9l18 7v40l-18-7Z" fill={`url(#s${uid})`}/>
      <path d="M23 9l18 7v40l-18-7Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M26 26l12 13" fill="none" stroke="#e2ac61" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round"/>
      <g className="right">
      <path d="M41 16l17-7v40l-17 7Z" fill={`url(#c${uid})`}/>
      <path d="M41 16l17-7v40l-17 7Z" fill={`url(#s${uid})`}/>
      <path d="M41 16l17-7v40l-17 7Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M44 40l11-9" fill="none" stroke="#fff" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round"/>
      </g>
    </svg>
  );
}

