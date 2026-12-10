import { useId, type SVGProps } from "react";

// clock — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function ClockIcon({ size = 32, hue = 207, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-clock ${className}`}
      style={{ "--h": hue, "--h2": hue, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-clock{overflow:visible}.ki-clock *{transform-box:fill-box;transform-origin:center}.ki-clock [transform]{transform-box:view-box;transform-origin:0 0}.ki-clock .minute{transform-box:view-box;transform-origin:32px 32px}.ki-clock:hover .minute,.ki-clock.ki-on .minute{animation:ki-clock-minute 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-clock-minute{0%,100%{transform:none}12%{transform:rotate(-9deg)}40%{transform:rotate(88deg)}52%{transform:rotate(84deg)}72%{transform:rotate(44deg)}88%{transform:rotate(-3deg)}}@media (prefers-reduced-motion:reduce){.ki-clock *{animation:none!important}}`}</style>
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
      <radialGradient id={`q${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "#5b5d66" }}/>
      <stop offset="0.4" style={{ stopColor: "#34363d" }}/>
      <stop offset="0.8" style={{ stopColor: "#1d1e23" }}/>
      <stop offset="1" style={{ stopColor: "#2c2d33" }}/>
      </radialGradient>
      <radialGradient id={`mr${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "#ffffff" }}/>
      <stop offset="0.25" style={{ stopColor: "#e3e6ea" }}/>
      <stop offset="0.5" style={{ stopColor: "#9aa0a9" }}/>
      <stop offset="0.7" style={{ stopColor: "#eef0f3" }}/>
      <stop offset="0.88" style={{ stopColor: "#6b717b" }}/>
      <stop offset="1" style={{ stopColor: "#9ca2ab" }}/>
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
      <path d="M8 32a24 24 0 1 0 48 0a24 24 0 1 0 -48 0Z" fill={`url(#b${uid})`}/>
      <path d="M8 32a24 24 0 1 0 48 0a24 24 0 1 0 -48 0Z" fill={`url(#s${uid})`}/>
      <path d="M8 32a24 24 0 1 0 48 0a24 24 0 1 0 -48 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M13 32a19 19 0 1 0 38 0a19 19 0 1 0 -38 0Z" fill={`url(#p${uid})`}/>
      <path d="M13 32a19 19 0 1 0 38 0a19 19 0 1 0 -38 0Z" fill={`url(#s${uid})`}/>
      <path d="M13 32a19 19 0 1 0 38 0a19 19 0 1 0 -38 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M32 15v3M49 32h-3M32 49v-3M15 32h3" fill="none" stroke="#8e8177" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round"/>
      <path d="M33.25 29.5L25.25 25.5A2.8 2.8 0 0 0 22.75 30.5L30.75 34.5A2.8 2.8 0 0 0 33.25 29.5Z" fill={`url(#q${uid})`}/>
      <path d="M33.25 29.5L25.25 25.5A2.8 2.8 0 0 0 22.75 30.5L30.75 34.5A2.8 2.8 0 0 0 33.25 29.5Z" fill={`url(#s${uid})`}/>
      <path d="M33.25 29.5L25.25 25.5A2.8 2.8 0 0 0 22.75 30.5L30.75 34.5A2.8 2.8 0 0 0 33.25 29.5Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <g className="minute">
      <path d="M33.91 32.59L37.91 19.59A2 2 0 0 0 34.09 18.41L30.09 31.41A2 2 0 0 0 33.91 32.59Z" fill={`url(#d${uid})`}/>
      <path d="M33.91 32.59L37.91 19.59A2 2 0 0 0 34.09 18.41L30.09 31.41A2 2 0 0 0 33.91 32.59Z" fill={`url(#s${uid})`}/>
      <path d="M33.91 32.59L37.91 19.59A2 2 0 0 0 34.09 18.41L30.09 31.41A2 2 0 0 0 33.91 32.59Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      </g>
      <path d="M29.3 32a2.7 2.7 0 1 0 5.4 0a2.7 2.7 0 1 0 -5.4 0Z" fill={`url(#mr${uid})`}/>
      <path d="M29.3 32a2.7 2.7 0 1 0 5.4 0a2.7 2.7 0 1 0 -5.4 0Z" fill={`url(#s${uid})`}/>
      <path d="M29.3 32a2.7 2.7 0 1 0 5.4 0a2.7 2.7 0 1 0 -5.4 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
    </svg>
  );
}

