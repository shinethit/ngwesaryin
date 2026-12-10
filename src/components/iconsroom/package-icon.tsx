import { useId, type SVGProps } from "react";

// package — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function PackageIcon({ size = 32, hue = 63, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-package ${className}`}
      style={{ "--h": hue, "--h2": hue, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-package{overflow:visible}.ki-package *{transform-box:fill-box;transform-origin:center}.ki-package [transform]{transform-box:view-box;transform-origin:0 0}.ki-package .tape{transform-box:view-box;transform-origin:20px 14px}.ki-package:hover .tape,.ki-package.ki-on .tape{animation:ki-package-tape 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-package-tape{0%,100%{transform:none}12%{transform:scale(1,0.96)}38%{transform:translate(2px,-4px) rotate(6deg)}58%{transform:translate(1px,-3px)}82%{transform:translate(0px,0.5px)}}@media (prefers-reduced-motion:reduce){.ki-package *{animation:none!important}}`}</style>
      <defs>
      <radialGradient id={`b${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "oklch(0.97 0.063 var(--h))" }}/>
      <stop offset="0.32" style={{ stopColor: "oklch(0.84 0.144 var(--h))" }}/>
      <stop offset="0.72" style={{ stopColor: "oklch(0.64 0.18 var(--h))" }}/>
      <stop offset="0.9" style={{ stopColor: "oklch(0.55 0.17099999999999999 var(--h))" }}/>
      <stop offset="1" style={{ stopColor: "oklch(0.64 0.153 var(--h))" }}/>
      </radialGradient>
      <radialGradient id={`p${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "#fffefb" }}/>
      <stop offset="0.5" style={{ stopColor: "#f6f1e7" }}/>
      <stop offset="0.85" style={{ stopColor: "#ddd5c5" }}/>
      <stop offset="1" style={{ stopColor: "#e8e1d3" }}/>
      </radialGradient>
      <linearGradient id={`pd${uid}`} x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="#e9e2d3"/>
      <stop offset="1" stopColor="#c9bfab"/>
      </linearGradient>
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
      <path d="M8 19 32 7l24 12-24 13Z" fill={`url(#p${uid})`}/>
      <path d="M8 19 32 7l24 12-24 13Z" fill={`url(#s${uid})`}/>
      <path d="M8 19 32 7l24 12-24 13Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M8 19l24 13v24L8 42Z" fill={`url(#o${uid})`}/>
      <path d="M8 19l24 13v24L8 42Z" fill={`url(#s${uid})`}/>
      <path d="M8 19l24 13v24L8 42Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M32 32l24-13v24L32 56Z" fill={`url(#b${uid})`}/>
      <path d="M32 32l24-13v24L32 56Z" fill={`url(#s${uid})`}/>
      <path d="M32 32l24-13v24L32 56Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <g className="tape">
      <path d="M18 14l7-3 24 13-7 4Z" fill={`url(#pd${uid})`}/>
      <path d="M18 14l7-3 24 13-7 4Z" fill={`url(#s${uid})`}/>
      <path d="M18 14l7-3 24 13-7 4Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M42 28l7-4v10l-7 4Z" fill={`url(#p${uid})`}/>
      <path d="M42 28l7-4v10l-7 4Z" fill={`url(#s${uid})`}/>
      <path d="M42 28l7-4v10l-7 4Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      </g>
      <path d="M13 36l9 5" fill="none" stroke="#edd8bf" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round"/>
    </svg>
  );
}

