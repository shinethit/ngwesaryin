import { useId, type SVGProps } from "react";

// cloud — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function CloudIcon({ size = 32, hue = 212, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-cloud ${className}`}
      style={{ "--h": hue, "--h2": hue, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-cloud{overflow:visible}.ki-cloud *{transform-box:fill-box;transform-origin:center}.ki-cloud [transform]{transform-box:view-box;transform-origin:0 0}.ki-cloud:hover .cloud,.ki-cloud.ki-on .cloud{animation:ki-cloud-cloud 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-cloud:hover .sh,.ki-cloud.ki-on .sh{animation:ki-cloud-sh 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-cloud-cloud{0%,100%{transform:none}12%{transform:translate(-2px,1px)}38%{transform:translate(4px,-3px) scale(1.04,0.97)}62%{transform:translate(2px,-1px)}81%{transform:translate(-0.6px,0px)}}@keyframes ki-cloud-sh{0%,100%{transform:none}12%{transform:translate(-0.32px,0px)}38%{transform:translate(2px,0px)}58%{transform:translate(1.68px,0px)}78%{transform:translate(-0.18px,0px)}}@media (prefers-reduced-motion:reduce){.ki-cloud *{animation:none!important}}`}</style>
      <defs>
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
      <g className="cloud">
      <path d="M16 47C1 46 1 27 16 25c1-18 25-24 32-5 18-1 20 26 3 27Z" fill={`url(#w${uid})`}/>
      <path d="M16 47C1 46 1 27 16 25c1-18 25-24 32-5 18-1 20 26 3 27Z" fill={`url(#s${uid})`}/>
      <path d="M16 47C1 46 1 27 16 25c1-18 25-24 32-5 18-1 20 26 3 27Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M28.56 15.77A4.2 1.6 -32 1 0 21.44 20.23A4.2 1.6 -32 1 0 28.56 15.77Z" fill="#fff" opacity="0.65"/>
      </g>
    </svg>
  );
}

