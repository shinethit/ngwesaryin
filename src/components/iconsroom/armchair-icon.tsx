import { useId, type SVGProps } from "react";

// armchair — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function ArmchairIcon({ size = 32, hue = 176, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-armchair ${className}`}
      style={{ "--h": hue, "--h2": hue, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-armchair{overflow:visible}.ki-armchair *{transform-box:fill-box;transform-origin:center}.ki-armchair [transform]{transform-box:view-box;transform-origin:0 0}.ki-armchair:hover .seat,.ki-armchair.ki-on .seat{animation:ki-armchair-seat 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-armchair-seat{0%,100%{transform:none}12%{transform:translate(0px,-1px)}38%{transform:translate(0px,4px) scale(1.04,0.8)}59%{transform:translate(0px,-1.3px)}78%{transform:translate(0px,0.5px)}}@media (prefers-reduced-motion:reduce){.ki-armchair *{animation:none!important}}`}</style>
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
      <path d="M13.71 43.77L12.71 53.77A2.3 2.3 0 0 0 17.29 54.23L18.29 44.23A2.3 2.3 0 0 0 13.71 43.77Z" fill={`url(#o${uid})`}/>
      <path d="M13.71 43.77L12.71 53.77A2.3 2.3 0 0 0 17.29 54.23L18.29 44.23A2.3 2.3 0 0 0 13.71 43.77Z" fill={`url(#s${uid})`}/>
      <path d="M13.71 43.77L12.71 53.77A2.3 2.3 0 0 0 17.29 54.23L18.29 44.23A2.3 2.3 0 0 0 13.71 43.77Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M45.71 44.23L46.71 54.23A2.3 2.3 0 0 0 51.29 53.77L50.29 43.77A2.3 2.3 0 0 0 45.71 44.23Z" fill={`url(#o${uid})`}/>
      <path d="M45.71 44.23L46.71 54.23A2.3 2.3 0 0 0 51.29 53.77L50.29 43.77A2.3 2.3 0 0 0 45.71 44.23Z" fill={`url(#s${uid})`}/>
      <path d="M45.71 44.23L46.71 54.23A2.3 2.3 0 0 0 51.29 53.77L50.29 43.77A2.3 2.3 0 0 0 45.71 44.23Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M22 10h20a9 9 0 0 1 9 9v15a9 9 0 0 1 -9 9h-20a9 9 0 0 1 -9 -9v-15a9 9 0 0 1 9 -9Z" fill={`url(#b${uid})`}/>
      <path d="M22 10h20a9 9 0 0 1 9 9v15a9 9 0 0 1 -9 9h-20a9 9 0 0 1 -9 -9v-15a9 9 0 0 1 9 -9Z" fill={`url(#s${uid})`}/>
      <path d="M22 10h20a9 9 0 0 1 9 9v15a9 9 0 0 1 -9 9h-20a9 9 0 0 1 -9 -9v-15a9 9 0 0 1 9 -9Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <g className="seat">
      <path d="M18 34h28a5 5 0 0 1 5 5v3a5 5 0 0 1 -5 5h-28a5 5 0 0 1 -5 -5v-3a5 5 0 0 1 5 -5Z" fill={`url(#d${uid})`}/>
      <path d="M18 34h28a5 5 0 0 1 5 5v3a5 5 0 0 1 -5 5h-28a5 5 0 0 1 -5 -5v-3a5 5 0 0 1 5 -5Z" fill={`url(#s${uid})`}/>
      <path d="M18 34h28a5 5 0 0 1 5 5v3a5 5 0 0 1 -5 5h-28a5 5 0 0 1 -5 -5v-3a5 5 0 0 1 5 -5Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      </g>
      <path d="M12 29h0a5 5 0 0 1 5 5v10a5 5 0 0 1 -5 5h0a5 5 0 0 1 -5 -5v-10a5 5 0 0 1 5 -5Z" fill={`url(#b${uid})`}/>
      <path d="M12 29h0a5 5 0 0 1 5 5v10a5 5 0 0 1 -5 5h0a5 5 0 0 1 -5 -5v-10a5 5 0 0 1 5 -5Z" fill={`url(#s${uid})`}/>
      <path d="M12 29h0a5 5 0 0 1 5 5v10a5 5 0 0 1 -5 5h0a5 5 0 0 1 -5 -5v-10a5 5 0 0 1 5 -5Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M52 29h0a5 5 0 0 1 5 5v10a5 5 0 0 1 -5 5h0a5 5 0 0 1 -5 -5v-10a5 5 0 0 1 5 -5Z" fill={`url(#b${uid})`}/>
      <path d="M52 29h0a5 5 0 0 1 5 5v10a5 5 0 0 1 -5 5h0a5 5 0 0 1 -5 -5v-10a5 5 0 0 1 5 -5Z" fill={`url(#s${uid})`}/>
      <path d="M52 29h0a5 5 0 0 1 5 5v10a5 5 0 0 1 -5 5h0a5 5 0 0 1 -5 -5v-10a5 5 0 0 1 5 -5Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
    </svg>
  );
}

