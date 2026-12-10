import { useId, type SVGProps } from "react";

// minus — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function MinusIcon({ size = 32, hue = 18, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-minus ${className}`}
      style={{ "--h": hue, "--h2": hue, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-minus{overflow:visible}.ki-minus *{transform-box:fill-box;transform-origin:center}.ki-minus [transform]{transform-box:view-box;transform-origin:0 0}.ki-minus:hover .bar,.ki-minus.ki-on .bar{animation:ki-minus-bar 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-minus-bar{0%,100%{transform:none}12%{transform:scale(1.07,0.94)}38%{transform:scale(0.62,1.12)}62%{transform:scale(1.06,0.97)}80%{transform:scale(0.98,0.98)}}@media (prefers-reduced-motion:reduce){.ki-minus *{animation:none!important}}`}</style>
      <defs>
      <radialGradient id={`b${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "oklch(0.97 0.063 var(--h))" }}/>
      <stop offset="0.32" style={{ stopColor: "oklch(0.84 0.144 var(--h))" }}/>
      <stop offset="0.72" style={{ stopColor: "oklch(0.64 0.18 var(--h))" }}/>
      <stop offset="0.9" style={{ stopColor: "oklch(0.55 0.17099999999999999 var(--h))" }}/>
      <stop offset="1" style={{ stopColor: "oklch(0.64 0.153 var(--h))" }}/>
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
      <g className="bar">
      <path d="M14 25h36a7 7 0 0 1 7 7v0a7 7 0 0 1 -7 7h-36a7 7 0 0 1 -7 -7v0a7 7 0 0 1 7 -7Z" fill={`url(#b${uid})`}/>
      <path d="M14 25h36a7 7 0 0 1 7 7v0a7 7 0 0 1 -7 7h-36a7 7 0 0 1 -7 -7v0a7 7 0 0 1 7 -7Z" fill={`url(#s${uid})`}/>
      <path d="M14 25h36a7 7 0 0 1 7 7v0a7 7 0 0 1 -7 7h-36a7 7 0 0 1 -7 -7v0a7 7 0 0 1 7 -7Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      </g>
    </svg>
  );
}

