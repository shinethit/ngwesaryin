import { useId, type SVGProps } from "react";

// sliders — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function SlidersIcon({ size = 32, hue = 240, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-sliders ${className}`}
      style={{ "--h": hue, "--h2": 320, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-sliders{overflow:visible}.ki-sliders *{transform-box:fill-box;transform-origin:center}.ki-sliders [transform]{transform-box:view-box;transform-origin:0 0}.ki-sliders:hover .high,.ki-sliders.ki-on .high{animation:ki-sliders-high 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-sliders:hover .mid,.ki-sliders.ki-on .mid{animation:ki-sliders-mid 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-sliders:hover .low,.ki-sliders.ki-on .low{animation:ki-sliders-low 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-sliders-high{0%,100%{transform:none}12%{transform:translate(-2.88px,0px)}38%{transform:translate(18px,0px)}58%{transform:translate(15.12px,0px)}78%{transform:translate(-1.62px,0px)}}@keyframes ki-sliders-mid{0%,100%{transform:none}12%{transform:translate(2.4px,0px)}38%{transform:translate(-15px,0px)}58%{transform:translate(-12.6px,0px)}78%{transform:translate(1.35px,0px)}}@keyframes ki-sliders-low{0%,100%{transform:none}22%{transform:translate(-2px,0px)}48%{transform:translate(11px,0px)}78%{transform:translate(-1px,0px)}}@media (prefers-reduced-motion:reduce){.ki-sliders *{animation:none!important}}`}</style>
      <defs>
      <radialGradient id={`b${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "oklch(0.97 0.063 var(--h))" }}/>
      <stop offset="0.32" style={{ stopColor: "oklch(0.84 0.144 var(--h))" }}/>
      <stop offset="0.72" style={{ stopColor: "oklch(0.64 0.18 var(--h))" }}/>
      <stop offset="0.9" style={{ stopColor: "oklch(0.55 0.17099999999999999 var(--h))" }}/>
      <stop offset="1" style={{ stopColor: "oklch(0.64 0.153 var(--h))" }}/>
      </radialGradient>
      <radialGradient id={`c${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "oklch(0.98 0.0595 var(--h2))" }}/>
      <stop offset="0.32" style={{ stopColor: "oklch(0.87 0.136 var(--h2))" }}/>
      <stop offset="0.72" style={{ stopColor: "oklch(0.68 0.17 var(--h2))" }}/>
      <stop offset="0.9" style={{ stopColor: "oklch(0.6 0.1615 var(--h2))" }}/>
      <stop offset="1" style={{ stopColor: "oklch(0.68 0.14450000000000002 var(--h2))" }}/>
      </radialGradient>
      <radialGradient id={`k${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "#f4f4f6" }}/>
      <stop offset="0.4" style={{ stopColor: "#d9dadf" }}/>
      <stop offset="0.78" style={{ stopColor: "#b3b5bd" }}/>
      <stop offset="0.92" style={{ stopColor: "#a2a4ad" }}/>
      <stop offset="1" style={{ stopColor: "#b8bac2" }}/>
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
      <path d="M12 12h40a4 4 0 0 1 4 4v0a4 4 0 0 1 -4 4h-40a4 4 0 0 1 -4 -4v0a4 4 0 0 1 4 -4Z" fill={`url(#k${uid})`}/>
      <path d="M12 12h40a4 4 0 0 1 4 4v0a4 4 0 0 1 -4 4h-40a4 4 0 0 1 -4 -4v0a4 4 0 0 1 4 -4Z" fill={`url(#s${uid})`}/>
      <path d="M12 12h40a4 4 0 0 1 4 4v0a4 4 0 0 1 -4 4h-40a4 4 0 0 1 -4 -4v0a4 4 0 0 1 4 -4Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M12 28h40a4 4 0 0 1 4 4v0a4 4 0 0 1 -4 4h-40a4 4 0 0 1 -4 -4v0a4 4 0 0 1 4 -4Z" fill={`url(#k${uid})`}/>
      <path d="M12 28h40a4 4 0 0 1 4 4v0a4 4 0 0 1 -4 4h-40a4 4 0 0 1 -4 -4v0a4 4 0 0 1 4 -4Z" fill={`url(#s${uid})`}/>
      <path d="M12 28h40a4 4 0 0 1 4 4v0a4 4 0 0 1 -4 4h-40a4 4 0 0 1 -4 -4v0a4 4 0 0 1 4 -4Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M12 44h40a4 4 0 0 1 4 4v0a4 4 0 0 1 -4 4h-40a4 4 0 0 1 -4 -4v0a4 4 0 0 1 4 -4Z" fill={`url(#k${uid})`}/>
      <path d="M12 44h40a4 4 0 0 1 4 4v0a4 4 0 0 1 -4 4h-40a4 4 0 0 1 -4 -4v0a4 4 0 0 1 4 -4Z" fill={`url(#s${uid})`}/>
      <path d="M12 44h40a4 4 0 0 1 4 4v0a4 4 0 0 1 -4 4h-40a4 4 0 0 1 -4 -4v0a4 4 0 0 1 4 -4Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <g className="high">
      <path d="M13 16a7 7 0 1 0 14 0a7 7 0 1 0 -14 0Z" fill={`url(#b${uid})`}/>
      <path d="M13 16a7 7 0 1 0 14 0a7 7 0 1 0 -14 0Z" fill={`url(#s${uid})`}/>
      <path d="M13 16a7 7 0 1 0 14 0a7 7 0 1 0 -14 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      </g>
      <g className="mid">
      <path d="M36 32a7 7 0 1 0 14 0a7 7 0 1 0 -14 0Z" fill={`url(#c${uid})`}/>
      <path d="M36 32a7 7 0 1 0 14 0a7 7 0 1 0 -14 0Z" fill={`url(#s${uid})`}/>
      <path d="M36 32a7 7 0 1 0 14 0a7 7 0 1 0 -14 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      </g>
      <g className="low">
      <path d="M18 48a7 7 0 1 0 14 0a7 7 0 1 0 -14 0Z" fill={`url(#b${uid})`}/>
      <path d="M18 48a7 7 0 1 0 14 0a7 7 0 1 0 -14 0Z" fill={`url(#s${uid})`}/>
      <path d="M18 48a7 7 0 1 0 14 0a7 7 0 1 0 -14 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      </g>
    </svg>
  );
}

