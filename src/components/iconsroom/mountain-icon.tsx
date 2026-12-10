import { useId, type SVGProps } from "react";

// mountain — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function MountainIcon({ size = 32, hue = 215, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-mountain ${className}`}
      style={{ "--h": hue, "--h2": hue, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-mountain{overflow:visible}.ki-mountain *{transform-box:fill-box;transform-origin:center}.ki-mountain [transform]{transform-box:view-box;transform-origin:0 0}.ki-mountain:hover .back,.ki-mountain.ki-on .back{animation:ki-mountain-back 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-mountain:hover .peak,.ki-mountain.ki-on .peak{animation:ki-mountain-peak 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-mountain-back{0%,100%{transform:none}12%{transform:translate(-0.48px,0.16px)}38%{transform:translate(3px,-1px)}58%{transform:translate(2.52px,-0.84px)}78%{transform:translate(-0.27px,0.09px)}}@keyframes ki-mountain-peak{0%,100%{transform:none}12%{transform:translate(0px,1px)}38%{transform:translate(0px,-4px)}62%{transform:translate(0px,0.6px)}}@media (prefers-reduced-motion:reduce){.ki-mountain *{animation:none!important}}`}</style>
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
      <radialGradient id={`w${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "#fff" }}/>
      <stop offset="0.4" style={{ stopColor: "oklch(.97 .008 var(--h))" }}/>
      <stop offset="0.78" style={{ stopColor: "oklch(.82 .025 var(--h))" }}/>
      <stop offset="0.92" style={{ stopColor: "oklch(.76 .03 var(--h))" }}/>
      <stop offset="1" style={{ stopColor: "oklch(.84 .025 var(--h))" }}/>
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
      <g className="back">
      <path d="M28 52 45 18q1-2 3 0l15 34Z" fill={`url(#d${uid})`}/>
      <path d="M28 52 45 18q1-2 3 0l15 34Z" fill={`url(#s${uid})`}/>
      <path d="M28 52 45 18q1-2 3 0l15 34Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      </g>
      <g className="peak">
      <path d="M3 53 27 10q2-5 5 0l23 43Z" fill={`url(#b${uid})`}/>
      <path d="M3 53 27 10q2-5 5 0l23 43Z" fill={`url(#s${uid})`}/>
      <path d="M3 53 27 10q2-5 5 0l23 43Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M19 26l8-16q2-5 5 0l9 17-8-3-4 4-4-5Z" fill={`url(#w${uid})`}/>
      <path d="M19 26l8-16q2-5 5 0l9 17-8-3-4 4-4-5Z" fill={`url(#s${uid})`}/>
      <path d="M19 26l8-16q2-5 5 0l9 17-8-3-4 4-4-5Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      </g>
    </svg>
  );
}

