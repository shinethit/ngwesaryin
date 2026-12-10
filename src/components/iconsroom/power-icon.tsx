import { useId, type SVGProps } from "react";

// power — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function PowerIcon({ size = 32, hue = 152, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-power ${className}`}
      style={{ "--h": hue, "--h2": hue, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-power{overflow:visible}.ki-power *{transform-box:fill-box;transform-origin:center}.ki-power [transform]{transform-box:view-box;transform-origin:0 0}.ki-power:hover .switch,.ki-power.ki-on .switch{animation:ki-power-switch 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-power-switch{0%,100%{transform:none}12%{transform:scale(1.04,1.04)}34%{transform:scale(0.83,0.83)}52%{transform:scale(1.06,1.06)}72%{transform:scale(0.99,0.99)}}@media (prefers-reduced-motion:reduce){.ki-power *{animation:none!important}}`}</style>
      <defs>
      <radialGradient id={`q${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "#5b5d66" }}/>
      <stop offset="0.4" style={{ stopColor: "#34363d" }}/>
      <stop offset="0.8" style={{ stopColor: "#1d1e23" }}/>
      <stop offset="1" style={{ stopColor: "#2c2d33" }}/>
      </radialGradient>
      <linearGradient id={`bu${uid}`} gradientUnits="userSpaceOnUse" x1="14" y1="6" x2="50" y2="58">
      <stop offset="0" style={{ stopColor: "oklch(.95 .08 var(--h))" }}/>
      <stop offset=".5" style={{ stopColor: "oklch(.8 .16 var(--h))" }}/>
      <stop offset="1" style={{ stopColor: "oklch(.58 .18 var(--h))" }}/>
      </linearGradient>
      <linearGradient id={`du${uid}`} gradientUnits="userSpaceOnUse" x1="14" y1="6" x2="50" y2="58">
      <stop offset="0" style={{ stopColor: "oklch(.78 .15 var(--h))" }}/>
      <stop offset="1" style={{ stopColor: "oklch(.48 .17 var(--h))" }}/>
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
      <path d="M8 32a24 24 0 1 0 48 0a24 24 0 1 0 -48 0Z" fill={`url(#q${uid})`}/>
      <path d="M8 32a24 24 0 1 0 48 0a24 24 0 1 0 -48 0Z" fill={`url(#s${uid})`}/>
      <path d="M8 32a24 24 0 1 0 48 0a24 24 0 1 0 -48 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <g className="switch">
      <path d="M21 20a17 17 0 1 0 22 0M32 11v18" fill="none" stroke={`url(#du${uid})`} strokeWidth="6" strokeLinejoin="round" strokeLinecap="round"/>
      <path d="M21 20a17 17 0 1 0 22 0M32 11v18" fill="none" stroke={`url(#bu${uid})`} strokeWidth="4.5" strokeLinejoin="round" strokeLinecap="round"/>
      </g>
    </svg>
  );
}

