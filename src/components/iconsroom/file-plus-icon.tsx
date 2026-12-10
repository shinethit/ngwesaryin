import { useId, type SVGProps } from "react";

// file-plus — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function FilePlusIcon({ size = 32, hue = 154, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-file-plus ${className}`}
      style={{ "--h": hue, "--h2": hue, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-file-plus{overflow:visible}.ki-file-plus *{transform-box:fill-box;transform-origin:center}.ki-file-plus [transform]{transform-box:view-box;transform-origin:0 0}.ki-file-plus:hover .badge,.ki-file-plus.ki-on .badge{animation:ki-file-plus-badge 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-file-plus-badge{0%,100%{transform:none}12%{transform:scale(0.92,0.92)}34%{transform:scale(1.22,1.22)}52%{transform:scale(0.96,0.96)}72%{transform:scale(1.03,1.03)}}@media (prefers-reduced-motion:reduce){.ki-file-plus *{animation:none!important}}`}</style>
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
      <g className="badge">
      <path d="M32 43a13 13 0 1 0 26 0a13 13 0 1 0 -26 0Z" fill={`url(#b${uid})`}/>
      <path d="M32 43a13 13 0 1 0 26 0a13 13 0 1 0 -26 0Z" fill={`url(#s${uid})`}/>
      <path d="M32 43a13 13 0 1 0 26 0a13 13 0 1 0 -26 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M38 43h14M45 36v14" fill="none" stroke="white" strokeWidth="3.5" strokeLinejoin="round" strokeLinecap="round"/>
      </g>
    </svg>
  );
}

