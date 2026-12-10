import { useId, type SVGProps } from "react";

// file-search — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function FileSearchIcon({ size = 32, hue = 214, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-file-search ${className}`}
      style={{ "--h": hue, "--h2": hue, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-file-search{overflow:visible}.ki-file-search *{transform-box:fill-box;transform-origin:center}.ki-file-search [transform]{transform-box:view-box;transform-origin:0 0}.ki-file-search:hover .lens,.ki-file-search.ki-on .lens{animation:ki-file-search-lens 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-file-search-lens{0%,100%{transform:none}12%{transform:translate(2px,0px)}36%{transform:translate(-8px,-6px)}58%{transform:translate(-8px,1px)}80%{transform:translate(1px,1px)}}@media (prefers-reduced-motion:reduce){.ki-file-search *{animation:none!important}}`}</style>
      <defs>
      <radialGradient id={`b${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "oklch(0.97 0.063 var(--h))" }}/>
      <stop offset="0.32" style={{ stopColor: "oklch(0.84 0.144 var(--h))" }}/>
      <stop offset="0.72" style={{ stopColor: "oklch(0.64 0.18 var(--h))" }}/>
      <stop offset="0.9" style={{ stopColor: "oklch(0.55 0.17099999999999999 var(--h))" }}/>
      <stop offset="1" style={{ stopColor: "oklch(0.64 0.153 var(--h))" }}/>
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
      <path d="M16 6h22l12 12v35q0 3-4 3H17q-4 0-4-4V10q0-4 3-4Z" fill={`url(#p${uid})`}/>
      <path d="M16 6h22l12 12v35q0 3-4 3H17q-4 0-4-4V10q0-4 3-4Z" fill={`url(#s${uid})`}/>
      <path d="M16 6h22l12 12v35q0 3-4 3H17q-4 0-4-4V10q0-4 3-4Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M37 6v10q0 3 3 3h10Z" fill={`url(#pd${uid})`}/>
      <path d="M37 6v10q0 3 3 3h10Z" fill={`url(#s${uid})`}/>
      <path d="M37 6v10q0 3 3 3h10Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M21 24h13M21 31h21M21 38h15" fill="none" stroke="#a6aba9" strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round"/>
      <g className="lens">
      <path d="M41.19 44.56L51.19 55.56A3.8 3.8 0 0 0 56.81 50.44L46.81 39.44A3.8 3.8 0 0 0 41.19 44.56Z" fill={`url(#q${uid})`}/>
      <path d="M41.19 44.56L51.19 55.56A3.8 3.8 0 0 0 56.81 50.44L46.81 39.44A3.8 3.8 0 0 0 41.19 44.56Z" fill={`url(#s${uid})`}/>
      <path d="M41.19 44.56L51.19 55.56A3.8 3.8 0 0 0 56.81 50.44L46.81 39.44A3.8 3.8 0 0 0 41.19 44.56Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M27 36a12 12 0 1 0 24 0a12 12 0 1 0 -24 0Z" fill={`url(#b${uid})`}/>
      <path d="M27 36a12 12 0 1 0 24 0a12 12 0 1 0 -24 0Z" fill={`url(#s${uid})`}/>
      <path d="M27 36a12 12 0 1 0 24 0a12 12 0 1 0 -24 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M31 36a8 8 0 1 0 16 0a8 8 0 1 0 -16 0Z" fill={`url(#w${uid})`}/>
      <path d="M31 36a8 8 0 1 0 16 0a8 8 0 1 0 -16 0Z" fill={`url(#s${uid})`}/>
      <path d="M31 36a8 8 0 1 0 16 0a8 8 0 1 0 -16 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M38.46 31.28A3 1.2 -35 1 0 33.54 34.72A3 1.2 -35 1 0 38.46 31.28Z" fill="#fff" opacity="0.75"/>
      </g>
    </svg>
  );
}

