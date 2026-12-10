import { useId, type SVGProps } from "react";

// folder-open — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function FolderOpenIcon({ size = 32, hue = 80, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-folder-open ${className}`}
      style={{ "--h": hue, "--h2": hue, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-folder-open{overflow:visible}.ki-folder-open *{transform-box:fill-box;transform-origin:center}.ki-folder-open [transform]{transform-box:view-box;transform-origin:0 0}.ki-folder-open .flap{transform-box:view-box;transform-origin:30px 52px}.ki-folder-open:hover .flap,.ki-folder-open.ki-on .flap{animation:ki-folder-open-flap 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-folder-open:hover .sheet,.ki-folder-open.ki-on .sheet{animation:ki-folder-open-sheet 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-folder-open-flap{0%,100%{transform:none}12%{transform:scale(1,1.05)}38%{transform:scale(1.05,0.55)}62%{transform:scale(1.04,0.65)}84%{transform:scale(1,1.02)}}@keyframes ki-folder-open-sheet{0%,100%{transform:none}12%{transform:translate(-0.16px,0.96px)}38%{transform:translate(1px,-6px)}58%{transform:translate(0.84px,-5.04px)}78%{transform:translate(-0.09px,0.54px)}}@media (prefers-reduced-motion:reduce){.ki-folder-open *{animation:none!important}}`}</style>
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
      <path d="M6 18q0-4 4-4h13l5 5h23q4 0 4 4v25H6Z" fill={`url(#d${uid})`}/>
      <path d="M6 18q0-4 4-4h13l5 5h23q4 0 4 4v25H6Z" fill={`url(#s${uid})`}/>
      <path d="M6 18q0-4 4-4h13l5 5h23q4 0 4 4v25H6Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <g className="sheet">
      <path d="M17 20h28a3 3 0 0 1 3 3v19a3 3 0 0 1 -3 3h-28a3 3 0 0 1 -3 -3v-19a3 3 0 0 1 3 -3Z" fill={`url(#p${uid})`}/>
      <path d="M17 20h28a3 3 0 0 1 3 3v19a3 3 0 0 1 -3 3h-28a3 3 0 0 1 -3 -3v-19a3 3 0 0 1 3 -3Z" fill={`url(#s${uid})`}/>
      <path d="M17 20h28a3 3 0 0 1 3 3v19a3 3 0 0 1 -3 3h-28a3 3 0 0 1 -3 -3v-19a3 3 0 0 1 3 -3Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M20 25h15" fill="none" stroke="#bdad9d" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round"/>
      </g>
      <g className="flap">
      <path d="M10 29h45q3 0 2 4l-6 18q-1 3-5 3H12q-3 0-4-4L5 33q-1-4 5-4Z" fill={`url(#b${uid})`}/>
      <path d="M10 29h45q3 0 2 4l-6 18q-1 3-5 3H12q-3 0-4-4L5 33q-1-4 5-4Z" fill={`url(#s${uid})`}/>
      <path d="M10 29h45q3 0 2 4l-6 18q-1 3-5 3H12q-3 0-4-4L5 33q-1-4 5-4Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      </g>
    </svg>
  );
}

