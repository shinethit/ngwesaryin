import { useId, type SVGProps } from "react";

// mail-open — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function MailOpenIcon({ size = 32, hue = 81, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-mail-open ${className}`}
      style={{ "--h": hue, "--h2": hue, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-mail-open{overflow:visible}.ki-mail-open *{transform-box:fill-box;transform-origin:center}.ki-mail-open [transform]{transform-box:view-box;transform-origin:0 0}.ki-mail-open:hover .letter,.ki-mail-open.ki-on .letter{animation:ki-mail-open-letter 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-mail-open-letter{0%,100%{transform:none}12%{transform:translate(0px,2px)}38%{transform:translate(0px,-8px) rotate(-4deg)}58%{transform:translate(0px,-6px)}82%{transform:translate(0px,1px)}}@media (prefers-reduced-motion:reduce){.ki-mail-open *{animation:none!important}}`}</style>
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
      <path d="M6 27 29 9q3-3 6 0l23 18v23H6Z" fill={`url(#d${uid})`}/>
      <path d="M6 27 29 9q3-3 6 0l23 18v23H6Z" fill={`url(#s${uid})`}/>
      <path d="M6 27 29 9q3-3 6 0l23 18v23H6Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <g className="letter">
      <path d="M18 16h28a4 4 0 0 1 4 4v24a4 4 0 0 1 -4 4h-28a4 4 0 0 1 -4 -4v-24a4 4 0 0 1 4 -4Z" fill={`url(#p${uid})`}/>
      <path d="M18 16h28a4 4 0 0 1 4 4v24a4 4 0 0 1 -4 4h-28a4 4 0 0 1 -4 -4v-24a4 4 0 0 1 4 -4Z" fill={`url(#s${uid})`}/>
      <path d="M18 16h28a4 4 0 0 1 4 4v24a4 4 0 0 1 -4 4h-28a4 4 0 0 1 -4 -4v-24a4 4 0 0 1 4 -4Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M20 23h23M20 29h18" fill="none" stroke="#a1a7a8" strokeWidth="2.3" strokeLinejoin="round" strokeLinecap="round"/>
      </g>
      <path d="M6 26l24 14q2 2 5 0l23-14v23q0 5-6 5H12q-6 0-6-5Z" fill={`url(#b${uid})`}/>
      <path d="M6 26l24 14q2 2 5 0l23-14v23q0 5-6 5H12q-6 0-6-5Z" fill={`url(#s${uid})`}/>
      <path d="M6 26l24 14q2 2 5 0l23-14v23q0 5-6 5H12q-6 0-6-5Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M9 50l15-12m31 12L41 38" fill="none" stroke="#a57d47" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round"/>
    </svg>
  );
}

