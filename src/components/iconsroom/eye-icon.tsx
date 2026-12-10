import { useId, type SVGProps } from "react";

// eye — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function EyeIcon({ size = 32, hue = 212, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-eye ${className}`}
      style={{ "--h": hue, "--h2": hue, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-eye{overflow:visible}.ki-eye *{transform-box:fill-box;transform-origin:center}.ki-eye [transform]{transform-box:view-box;transform-origin:0 0}.ki-eye:hover .iris,.ki-eye.ki-on .iris{animation:ki-eye-iris 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-eye:hover .lid,.ki-eye.ki-on .lid{animation:ki-eye-lid 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-eye-iris{0%,100%{transform:none}12%{transform:translate(-0.8px,0.16px)}38%{transform:translate(5px,-1px)}58%{transform:translate(4.2px,-0.84px)}78%{transform:translate(-0.45px,0.09px)}}@keyframes ki-eye-lid{0%,100%{transform:none}12%{transform:scale(1,1.04)}54%{transform:scale(1,1)}64%{transform:scale(1,0.09)}76%{transform:scale(1,1.04)}}@media (prefers-reduced-motion:reduce){.ki-eye *{animation:none!important}}`}</style>
      <defs>
      <radialGradient id={`b${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "oklch(0.97 0.063 var(--h))" }}/>
      <stop offset="0.32" style={{ stopColor: "oklch(0.84 0.144 var(--h))" }}/>
      <stop offset="0.72" style={{ stopColor: "oklch(0.64 0.18 var(--h))" }}/>
      <stop offset="0.9" style={{ stopColor: "oklch(0.55 0.17099999999999999 var(--h))" }}/>
      <stop offset="1" style={{ stopColor: "oklch(0.64 0.153 var(--h))" }}/>
      </radialGradient>
      <radialGradient id={`w${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "#fff" }}/>
      <stop offset="0.4" style={{ stopColor: "oklch(.97 .008 var(--h))" }}/>
      <stop offset="0.78" style={{ stopColor: "oklch(.82 .025 var(--h))" }}/>
      <stop offset="0.92" style={{ stopColor: "oklch(.76 .03 var(--h))" }}/>
      <stop offset="1" style={{ stopColor: "oklch(.84 .025 var(--h))" }}/>
      </radialGradient>
      <radialGradient id={`q${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "#5b5d66" }}/>
      <stop offset="0.4" style={{ stopColor: "#34363d" }}/>
      <stop offset="0.8" style={{ stopColor: "#1d1e23" }}/>
      <stop offset="1" style={{ stopColor: "#2c2d33" }}/>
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
      <g className="lid">
      <path d="M5 32Q16 13 32 13t27 19Q48 51 32 51T5 32Z" fill={`url(#w${uid})`}/>
      <path d="M5 32Q16 13 32 13t27 19Q48 51 32 51T5 32Z" fill={`url(#s${uid})`}/>
      <path d="M5 32Q16 13 32 13t27 19Q48 51 32 51T5 32Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <g className="iris">
      <path d="M19 32a13 13 0 1 0 26 0a13 13 0 1 0 -26 0Z" fill={`url(#b${uid})`}/>
      <path d="M19 32a13 13 0 1 0 26 0a13 13 0 1 0 -26 0Z" fill={`url(#s${uid})`}/>
      <path d="M19 32a13 13 0 1 0 26 0a13 13 0 1 0 -26 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M26 32a6 6 0 1 0 12 0a6 6 0 1 0 -12 0Z" fill={`url(#q${uid})`}/>
      <path d="M26 32a6 6 0 1 0 12 0a6 6 0 1 0 -12 0Z" fill={`url(#s${uid})`}/>
      <path d="M26 32a6 6 0 1 0 12 0a6 6 0 1 0 -12 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M30.37 25.52A2.8 2 -32 1 0 25.63 28.48A2.8 2 -32 1 0 30.37 25.52Z" fill="#fff" opacity="0.95"/>
      </g>
      </g>
    </svg>
  );
}

