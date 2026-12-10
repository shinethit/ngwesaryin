import { useId, type SVGProps } from "react";

// waves — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function WavesIcon({ size = 32, hue = 204, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-waves ${className}`}
      style={{ "--h": hue, "--h2": hue, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-waves{overflow:visible}.ki-waves *{transform-box:fill-box;transform-origin:center}.ki-waves [transform]{transform-box:view-box;transform-origin:0 0}.ki-waves:hover .back,.ki-waves.ki-on .back{animation:ki-waves-back 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-waves:hover .front,.ki-waves.ki-on .front{animation:ki-waves-front 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-waves-back{0%,100%{transform:none}12%{transform:translate(-0.48px,0.32px)}38%{transform:translate(3px,-2px)}58%{transform:translate(2.52px,-1.68px)}78%{transform:translate(-0.27px,0.18px)}}@keyframes ki-waves-front{0%,100%{transform:none}12%{transform:translate(-2px,1px)}36%{transform:translate(3px,-4px)}57%{transform:translate(1px,2px)}78%{transform:translate(-1px,0px)}}@media (prefers-reduced-motion:reduce){.ki-waves *{animation:none!important}}`}</style>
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
      <path d="M4 31q8-11 17-3t17 0q12-8 22-1v12H4Z" fill={`url(#d${uid})`}/>
      <path d="M4 31q8-11 17-3t17 0q12-8 22-1v12H4Z" fill={`url(#s${uid})`}/>
      <path d="M4 31q8-11 17-3t17 0q12-8 22-1v12H4Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      </g>
      <g className="front">
      <path d="M4 39q9-12 20-4t19-1q8-5 17-2v12q-9-4-16 2-11 9-22 0-9-6-18 3Z" fill={`url(#b${uid})`}/>
      <path d="M4 39q9-12 20-4t19-1q8-5 17-2v12q-9-4-16 2-11 9-22 0-9-6-18 3Z" fill={`url(#s${uid})`}/>
      <path d="M4 39q9-12 20-4t19-1q8-5 17-2v12q-9-4-16 2-11 9-22 0-9-6-18 3Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M8 39q7-7 14-3" fill="none" stroke="#d6f9ff" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round"/>
      </g>
    </svg>
  );
}

