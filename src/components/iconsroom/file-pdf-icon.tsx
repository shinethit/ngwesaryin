import { useId, type SVGProps } from "react";

// file-pdf — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function FilePdfIcon({ size = 32, hue = 20, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-file-pdf ${className}`}
      style={{ "--h": hue, "--h2": hue, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-file-pdf{overflow:visible}.ki-file-pdf *{transform-box:fill-box;transform-origin:center}.ki-file-pdf [transform]{transform-box:view-box;transform-origin:0 0}.ki-file-pdf:hover .label,.ki-file-pdf.ki-on .label{animation:ki-file-pdf-label 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-file-pdf-label{0%,100%{transform:none}12%{transform:translate(-1px,0px)}38%{transform:translate(3px,-2px) rotate(-4deg)}67%{transform:rotate(1deg)}}@media (prefers-reduced-motion:reduce){.ki-file-pdf *{animation:none!important}}`}</style>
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
      <g className="label">
      <path d="M10 31h39a4 4 0 0 1 4 4v10a4 4 0 0 1 -4 4h-39a4 4 0 0 1 -4 -4v-10a4 4 0 0 1 4 -4Z" fill={`url(#b${uid})`}/>
      <path d="M10 31h39a4 4 0 0 1 4 4v10a4 4 0 0 1 -4 4h-39a4 4 0 0 1 -4 -4v-10a4 4 0 0 1 4 -4Z" fill={`url(#s${uid})`}/>
      <path d="M10 31h39a4 4 0 0 1 4 4v10a4 4 0 0 1 -4 4h-39a4 4 0 0 1 -4 -4v-10a4 4 0 0 1 4 -4Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M14 44v-9h4q5 0 4 3 0 3-4 3h-4M27 44v-9h3q6 0 6 4.5T30 44ZM41 44v-9h7m-7 4h5" fill="none" stroke="#fff" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round"/>
      </g>
    </svg>
  );
}

