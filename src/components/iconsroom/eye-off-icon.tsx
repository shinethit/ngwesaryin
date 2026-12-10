import { useId, type SVGProps } from "react";

// eye-off — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function EyeOffIcon({ size = 32, hue = 276, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-eye-off ${className}`}
      style={{ "--h": hue, "--h2": hue, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-eye-off{overflow:visible}.ki-eye-off *{transform-box:fill-box;transform-origin:center}.ki-eye-off [transform]{transform-box:view-box;transform-origin:0 0}.ki-eye-off .slash{transform-box:view-box;transform-origin:32px 32px}.ki-eye-off:hover .iris,.ki-eye-off.ki-on .iris{animation:ki-eye-off-iris 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-eye-off:hover .slash,.ki-eye-off.ki-on .slash{animation:ki-eye-off-slash 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-eye-off-iris{0%,100%{transform:none}16%{transform:scale(1.04,1.04)}40%{transform:scale(0.58,0.58)}70%{transform:scale(0.88,0.88)}}@keyframes ki-eye-off-slash{0%,100%{transform:none}12%{transform:rotate(2.1deg)}36%{transform:rotate(-14deg)}54%{transform:rotate(-9.52deg)}74%{transform:rotate(1.68deg)}88%{transform:rotate(-0.56deg)}}@media (prefers-reduced-motion:reduce){.ki-eye-off *{animation:none!important}}`}</style>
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
      <g className="slash">
      <path d="M8.28 12.66L50.28 55.66A3.8 3.8 0 0 0 55.72 50.34L13.72 7.34A3.8 3.8 0 0 0 8.28 12.66Z" fill={`url(#d${uid})`}/>
      <path d="M8.28 12.66L50.28 55.66A3.8 3.8 0 0 0 55.72 50.34L13.72 7.34A3.8 3.8 0 0 0 8.28 12.66Z" fill={`url(#s${uid})`}/>
      <path d="M8.28 12.66L50.28 55.66A3.8 3.8 0 0 0 55.72 50.34L13.72 7.34A3.8 3.8 0 0 0 8.28 12.66Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      </g>
    </svg>
  );
}

