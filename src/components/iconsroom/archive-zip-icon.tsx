import { useId, type SVGProps } from "react";

// archive-zip — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function ArchiveZipIcon({ size = 32, hue = 75, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-archive-zip ${className}`}
      style={{ "--h": hue, "--h2": hue, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-archive-zip{overflow:visible}.ki-archive-zip *{transform-box:fill-box;transform-origin:center}.ki-archive-zip [transform]{transform-box:view-box;transform-origin:0 0}.ki-archive-zip:hover .pull,.ki-archive-zip.ki-on .pull{animation:ki-archive-zip-pull 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-archive-zip-pull{0%,100%{transform:none}12%{transform:translate(0px,-1.92px)}38%{transform:translate(0px,12px)}58%{transform:translate(0px,10.08px)}78%{transform:translate(0px,-1.08px)}}@media (prefers-reduced-motion:reduce){.ki-archive-zip *{animation:none!important}}`}</style>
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
      <path d="M16 6h22l12 12v35q0 3-4 3H17q-4 0-4-4V10q0-4 3-4Z" fill={`url(#p${uid})`}/>
      <path d="M16 6h22l12 12v35q0 3-4 3H17q-4 0-4-4V10q0-4 3-4Z" fill={`url(#s${uid})`}/>
      <path d="M16 6h22l12 12v35q0 3-4 3H17q-4 0-4-4V10q0-4 3-4Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M37 6v10q0 3 3 3h10Z" fill={`url(#pd${uid})`}/>
      <path d="M37 6v10q0 3 3 3h10Z" fill={`url(#s${uid})`}/>
      <path d="M37 6v10q0 3 3 3h10Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M27 16h4a1 1 0 0 1 1 1v1a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1v-1a1 1 0 0 1 1 -1Z" fill={`url(#m${uid})`}/>
      <path d="M27 16h4a1 1 0 0 1 1 1v1a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1v-1a1 1 0 0 1 1 -1Z" fill={`url(#s${uid})`}/>
      <path d="M27 16h4a1 1 0 0 1 1 1v1a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1v-1a1 1 0 0 1 1 -1Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M31 21h4a1 1 0 0 1 1 1v1a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1v-1a1 1 0 0 1 1 -1Z" fill={`url(#m${uid})`}/>
      <path d="M31 21h4a1 1 0 0 1 1 1v1a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1v-1a1 1 0 0 1 1 -1Z" fill={`url(#s${uid})`}/>
      <path d="M31 21h4a1 1 0 0 1 1 1v1a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1v-1a1 1 0 0 1 1 -1Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M27 26h4a1 1 0 0 1 1 1v1a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1v-1a1 1 0 0 1 1 -1Z" fill={`url(#m${uid})`}/>
      <path d="M27 26h4a1 1 0 0 1 1 1v1a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1v-1a1 1 0 0 1 1 -1Z" fill={`url(#s${uid})`}/>
      <path d="M27 26h4a1 1 0 0 1 1 1v1a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1v-1a1 1 0 0 1 1 -1Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M31 31h4a1 1 0 0 1 1 1v1a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1v-1a1 1 0 0 1 1 -1Z" fill={`url(#m${uid})`}/>
      <path d="M31 31h4a1 1 0 0 1 1 1v1a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1v-1a1 1 0 0 1 1 -1Z" fill={`url(#s${uid})`}/>
      <path d="M31 31h4a1 1 0 0 1 1 1v1a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1v-1a1 1 0 0 1 1 -1Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M27 36h4a1 1 0 0 1 1 1v1a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1v-1a1 1 0 0 1 1 -1Z" fill={`url(#m${uid})`}/>
      <path d="M27 36h4a1 1 0 0 1 1 1v1a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1v-1a1 1 0 0 1 1 -1Z" fill={`url(#s${uid})`}/>
      <path d="M27 36h4a1 1 0 0 1 1 1v1a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1v-1a1 1 0 0 1 1 -1Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M31 41h4a1 1 0 0 1 1 1v1a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1v-1a1 1 0 0 1 1 -1Z" fill={`url(#m${uid})`}/>
      <path d="M31 41h4a1 1 0 0 1 1 1v1a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1v-1a1 1 0 0 1 1 -1Z" fill={`url(#s${uid})`}/>
      <path d="M31 41h4a1 1 0 0 1 1 1v1a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1v-1a1 1 0 0 1 1 -1Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <g className="pull">
      <path d="M27 22h7a3 3 0 0 1 3 3v2a3 3 0 0 1 -3 3h-7a3 3 0 0 1 -3 -3v-2a3 3 0 0 1 3 -3Z" fill={`url(#b${uid})`}/>
      <path d="M27 22h7a3 3 0 0 1 3 3v2a3 3 0 0 1 -3 3h-7a3 3 0 0 1 -3 -3v-2a3 3 0 0 1 3 -3Z" fill={`url(#s${uid})`}/>
      <path d="M27 22h7a3 3 0 0 1 3 3v2a3 3 0 0 1 -3 3h-7a3 3 0 0 1 -3 -3v-2a3 3 0 0 1 3 -3Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M30 27h1a3 3 0 0 1 3 3v4a3 3 0 0 1 -3 3h-1a3 3 0 0 1 -3 -3v-4a3 3 0 0 1 3 -3Z" fill={`url(#m${uid})`}/>
      <path d="M30 27h1a3 3 0 0 1 3 3v4a3 3 0 0 1 -3 3h-1a3 3 0 0 1 -3 -3v-4a3 3 0 0 1 3 -3Z" fill={`url(#s${uid})`}/>
      <path d="M30 27h1a3 3 0 0 1 3 3v4a3 3 0 0 1 -3 3h-1a3 3 0 0 1 -3 -3v-4a3 3 0 0 1 3 -3Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      </g>
    </svg>
  );
}

